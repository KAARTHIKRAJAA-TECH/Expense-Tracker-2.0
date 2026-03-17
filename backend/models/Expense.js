import mongoose from 'mongoose';

const CATEGORIES = ['Food', 'Transport', 'Shopping', 'Bills', 'Entertainment', 'Others'];
const SOURCES = ['manual', 'sms', 'ocr'];
const TYPES = ['expense', 'income'];

const expenseSchema = new mongoose.Schema(
  {
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    amount: { type: Number, required: true, min: 0 },
    category: { type: String, enum: CATEGORIES, default: 'Others' },
    merchant: { type: String, trim: true, default: '' },
    date: { type: String, required: true }, // stored as YYYY-MM-DD string
    payment_method: { type: String, default: 'Cash' },
    notes: { type: String, default: '' },
    source: { type: String, enum: SOURCES, default: 'manual' },
    type: { type: String, enum: TYPES, default: 'expense' },
  },
  { timestamps: true }
);

// Expose _id as id
expenseSchema.virtual('id').get(function () {
  return this._id.toHexString();
});
expenseSchema.set('toJSON', { virtuals: true, transform: (_doc, ret) => { delete ret.__v; return ret; } });

export default mongoose.model('Expense', expenseSchema);
