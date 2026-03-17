import { Router } from 'express';
import Expense from '../models/Expense.js';
import User from '../models/User.js';

const router = Router();

function normalizeDate(raw) {
  if (!raw) return null;
  const clean = raw.trim();
  if (/^\d{4}-\d{1,2}-\d{1,2}$/.test(clean)) {
    const [y, m, d] = clean.split('-');
    return `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
  }
  const match = clean.match(/^(\d{1,2})[\/-](\d{1,2})[\/-](\d{2,4})$/);
  if (!match) return null;
  let day = parseInt(match[1], 10);
  let month = parseInt(match[2], 10);
  let year = parseInt(match[3], 10);
  if (year < 100) year += 2000;
  if (month > 12 && day <= 12) {
    const tmp = day;
    day = month;
    month = tmp;
  }
  return `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function parseSms(text = '') {
  const clean = text.replace(/\s+/g, ' ').trim();

  const isIncome = /(credited|received|cr\b|refund|reversal|deposit)/i.test(clean);
  const isExpense = /(debited|spent|purchase|paid|dr\b|withdrawn|debit)/i.test(clean);

  const isBalanceContext = (snippet) => /(avail\.?\s*bal|balance|bal\.?)/i.test(snippet);

  const amountMatches = [...clean.matchAll(/(?:rs\.?|inr|₹|\$)\s*([\d,]+(?:\.\d{1,2})?)/gi)].map((m) => ({
    value: parseFloat(m[1].replace(/,/g, '')),
    index: m.index || 0,
  }));

  let amount = null;
  if (amountMatches.length > 0) {
    // Prefer amounts near debit/credit/paid keywords and not near balance
    const scored = amountMatches
      .map((m) => {
        const window = clean.slice(Math.max(0, m.index - 30), m.index + 30);
        const score =
          (/(debited|credited|paid|spent|purchase|withdrawn|deposit)/i.test(window) ? 2 : 0) +
          (isBalanceContext(window) ? -2 : 0);
        return { ...m, score };
      })
      .sort((a, b) => b.score - a.score);
    const best = scored[0];
    if (best && Number.isFinite(best.value)) amount = best.value;
    // Fallback: largest non-balance amount
    if (amount == null) {
      const nonBalance = scored.filter((m) => !isBalanceContext(clean.slice(Math.max(0, m.index - 30), m.index + 30)));
      const pool = nonBalance.length > 0 ? nonBalance : scored;
      amount = Math.max(...pool.map((m) => m.value));
    }
  }
  // Fallback: any number with decimals (avoid long IDs/phone numbers)
  if (amount == null) {
    const looseAmounts = [...clean.matchAll(/(\d{1,7}(?:\.\d{1,2})?)/g)]
      .map((m) => parseFloat(m[1]))
      .filter((v) => Number.isFinite(v) && v > 0 && v < 100000000);
    if (looseAmounts.length > 0) {
      amount = Math.max(...looseAmounts);
    }
  }

  let merchant = '';
  const toMatch = clean.match(/\bto\s+([^,]+?)(?:,|\s+upi\b|\s+ref\b|\.|$)/i);
  if (toMatch) merchant = toMatch[1].trim();
  if (!merchant) {
    const fromMatch = clean.match(/\bfrom\s+([^,]+?)(?:,|\s+upi\b|\s+ref\b|\.|$)/i);
    if (fromMatch) merchant = fromMatch[1].trim();
  }

  let date = null;
  const dateMatch = clean.match(/\b(\d{1,2}[\/-]\d{1,2}[\/-]\d{2,4})\b/);
  if (dateMatch) {
    date = normalizeDate(dateMatch[1]);
  }

  return {
    amount,
    type: isIncome && !isExpense ? 'income' : 'expense',
    merchant,
    date,
  };
}

const handleIncoming = async (req, res, payload) => {
  try {
    const token = req.header('x-sms-token') || req.query.token;
    const expectedToken = process.env.SMS_WEBHOOK_TOKEN;
    if (!token) {
      return res.status(401).json({ message: 'Missing SMS token.' });
    }

    let user = await User.findOne({ sms_token: token });
    if (!user && expectedToken && token === expectedToken) {
      const userId = process.env.SMS_USER_ID;
      const userEmail = process.env.SMS_USER_EMAIL;
      if (userId) {
        user = await User.findById(userId);
      } else if (userEmail) {
        user = await User.findOne({ email: userEmail.toLowerCase() });
      }
    }
    if (!user) {
      return res.status(401).json({ message: 'Invalid SMS token.' });
    }

    const sender = payload.sender || payload.from || payload.phone || payload.origin || '';
    const message =
      payload.message ||
      payload.body ||
      payload.sms ||
      payload.text ||
      payload.msg ||
      payload.content ||
      payload.title ||
      payload.notification ||
      payload.sms_body ||
      '';
    const rawDate = payload.date || payload.timestamp || payload.time || payload.received || '';
    const rawAmount = payload.amount || payload.amt || payload.value || payload.total || '';
    let parsed = parseSms(message);
    const normalizedDate =
      normalizeDate(rawDate) ||
      parsed.date ||
      new Date().toISOString().split('T')[0];
    if (!parsed.amount && rawAmount) {
      const amt = parseFloat(String(rawAmount).replace(/,/g, ''));
      if (Number.isFinite(amt)) {
        parsed = { ...parsed, amount: amt };
      }
    }
    if (!parsed.amount && !message && Object.keys(payload).length > 0) {
      parsed = parseSms(JSON.stringify(payload));
    }
    if (!parsed.amount) {
      return res.status(422).json({ message: 'Could not detect amount in SMS.' });
    }

    const expense = await Expense.create({
      user_id: user._id,
      amount: parsed.amount,
      category: payload.category || 'Others',
      merchant: parsed.merchant || sender || 'SMS',
      date: normalizedDate,
      payment_method: payload.payment_method || 'SMS',
      notes: message,
      source: 'sms',
      type: parsed.type,
    });

    return res.status(201).json({
      expense,
      parsedData: {
        amount: parsed.amount,
        type: parsed.type,
        date: normalizedDate,
        sender,
      },
    });
  } catch (err) {
    return res.status(500).json({ message: err.message || 'SMS processing failed.' });
  }
};

// POST /api/sms/incoming
router.post('/incoming', async (req, res) => handleIncoming(req, res, req.body));

// GET /api/sms/incoming (some SMS forwarders only support GET)
router.get('/incoming', async (req, res) => handleIncoming(req, res, req.query));

export default router;
