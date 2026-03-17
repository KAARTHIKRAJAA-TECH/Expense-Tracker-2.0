export function parseBankSMS(message) {
    const result = { amount: null, merchant: null, date: null, isDebit: false };
    // Detect debit
    const debitPatterns = /(?:debited|spent|paid|withdrawn|debit|purchase|txn|transaction)/i;
    result.isDebit = debitPatterns.test(message);
    // Extract amount
    const amountPatterns = [
        /(?:Rs\.?|INR|₹)\s*([\d,]+(?:\.\d{2})?)/i,
        /(?:amount|amt)\s*(?:of\s*)?(?:Rs\.?|INR|₹)?\s*([\d,]+(?:\.\d{2})?)/i,
    ];
    for (const pat of amountPatterns) {
        const match = message.match(pat);
        if (match) {
            result.amount = parseFloat(match[1].replace(/,/g, ""));
            break;
        }
    }
    // Extract merchant
    const merchantPatterns = [
        /(?:at|to|towards|for)\s+([A-Za-z0-9\s&'.-]+?)(?:\s+on|\s+ref|\s*$)/i,
        /(?:at|to)\s+([A-Za-z0-9\s&'.-]+)/i,
    ];
    for (const pat of merchantPatterns) {
        const match = message.match(pat);
        if (match) {
            result.merchant = match[1].trim().substring(0, 50);
            break;
        }
    }
    // Extract date
    const datePatterns = [
        /(\d{1,2}[-\/]\w{3}[-\/]?\d{0,4})/i,
        /(\d{1,2}[-\/]\d{1,2}[-\/]\d{2,4})/,
    ];
    for (const pat of datePatterns) {
        const match = message.match(pat);
        if (match) {
            result.date = match[1];
            break;
        }
    }
    return result;
}
