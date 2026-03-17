import { Router } from 'express';
import multer from 'multer';
import Tesseract from 'tesseract.js';
import Expense from '../models/Expense.js';
import { protect } from '../middleware/auth.js';

const router = Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 8 * 1024 * 1024 },
});

function normalizeDate(raw) {
  if (!raw) return null;
  const clean = raw.trim();

  // YYYY-MM-DD
  if (/^\d{4}-\d{1,2}-\d{1,2}$/.test(clean)) {
    const [y, m, d] = clean.split('-');
    return `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
  }

  // DD/MM/YYYY or MM/DD/YYYY or DD-MM-YYYY
  const match = clean.match(/^(\d{1,2})[\/-](\d{1,2})[\/-](\d{2,4})$/);
  if (!match) return null;
  let day = parseInt(match[1], 10);
  let month = parseInt(match[2], 10);
  let year = parseInt(match[3], 10);

  if (year < 100) year += 2000;

  // Heuristic: if month > 12, swap
  if (month > 12 && day <= 12) {
    const tmp = day;
    day = month;
    month = tmp;
  }

  return `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function parseReceiptText(text) {
  const amountLineKeywords =
    /(grand\s*total|total\s*amount|amount\s*due|balance\s*due|net\s*total|total|sum|balance)/i;

  const extractAmounts = (str) => {
    const matches = [...str.matchAll(/[$₹]?\s*([\d,]+(?:\.\d{1,2})?)/g)];
    return matches
      .map((m) => m[1].replace(/,/g, ''))
      .map((v) => parseFloat(v))
      .filter((v) => Number.isFinite(v));
  };

  const lines = text
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  // Prefer amounts from lines that contain Total/Amount Due/etc.
  let amount = null;
  for (const line of lines) {
    if (!amountLineKeywords.test(line)) continue;
    const nums = extractAmounts(line);
    if (nums.length > 0) {
      amount = nums[nums.length - 1];
      break;
    }
  }

  // Fallback: pick the largest number found in the whole text (often the total).
  if (amount == null) {
    const allNums = extractAmounts(text);
    if (allNums.length > 0) {
      amount = Math.max(...allNums);
    }
  }

  const dateMatch = text.match(/(\d{1,4}[\/-]\d{1,2}[\/-]\d{1,4})/);
  const normalizedDate = dateMatch ? normalizeDate(dateMatch[1]) : null;
  const merchant = lines[0]?.substring(0, 50) || '';

  return {
    amount: amount != null ? amount.toString() : null,
    date: normalizedDate,
    merchant,
  };
}

router.use(protect);

// POST /api/ocr/receipt
router.post('/receipt', upload.single('receipt'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'Receipt image is required.' });

    const result = await Tesseract.recognize(req.file.buffer, 'eng');
    const text = result.data.text || '';
    const parsed = parseReceiptText(text);

    if (!parsed.amount) {
      return res.status(422).json({
        message: 'Could not detect amount on the receipt. Please try a clearer photo.',
      });
    }

    const expense = await Expense.create({
      user_id: req.user._id,
      amount: parseFloat(parsed.amount),
      category: req.body.category || 'Others',
      merchant: parsed.merchant,
      date: parsed.date || new Date().toISOString().split('T')[0],
      payment_method: req.body.payment_method || 'Cash',
      notes: req.body.notes || '',
      source: 'ocr',
      type: 'expense',
    });

    res.status(201).json({
      expense,
      extractedText: text,
      parsedData: {
        amount: parsed.amount,
        merchant: parsed.merchant,
        date: parsed.date || expense.date,
      },
    });
  } catch (err) {
    res.status(500).json({ message: err.message || 'OCR processing failed.' });
  }
});

export default router;
