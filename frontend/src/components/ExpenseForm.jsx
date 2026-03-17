import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Constants } from "@/integrations/supabase/types";
const categories = Constants.public.Enums.expense_category;
const paymentMethods = ["Cash", "UPI", "Credit Card", "Debit Card", "Net Banking", "Wallet"];
export default function ExpenseForm({ initialData, onSubmit, loading, submitLabel = "Save Expense" }) {
    const [amount, setAmount] = useState(initialData?.amount?.toString() || "");
    const [category, setCategory] = useState(initialData?.category || "Others");
    const [merchant, setMerchant] = useState(initialData?.merchant || "");
    const [date, setDate] = useState(initialData?.date || new Date().toISOString().split("T")[0]);
    const [paymentMethod, setPaymentMethod] = useState(initialData?.payment_method || "Cash");
    const [notes, setNotes] = useState(initialData?.notes || "");
    const [source] = useState(initialData?.source || "manual");
    const type = initialData?.type || "expense";
    useEffect(() => {
        if (initialData) {
            if (initialData.amount)
                setAmount(initialData.amount.toString());
            if (initialData.category)
                setCategory(initialData.category);
            if (initialData.merchant)
                setMerchant(initialData.merchant);
            if (initialData.date)
                setDate(initialData.date);
            if (initialData.payment_method)
                setPaymentMethod(initialData.payment_method);
            if (initialData.notes)
                setNotes(initialData.notes);
        }
    }, [initialData]);
    const handleSubmit = (e) => {
        e.preventDefault();
        onSubmit({
            amount: parseFloat(amount),
            category: category,
            merchant,
            date,
            payment_method: paymentMethod,
            notes,
            source: source,
            type: type,
        });
    };
    return (<form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="amount">Amount (₹)</Label>
          <Input id="amount" type="number" step="0.01" min="0" placeholder="0.00" value={amount} onChange={(e) => setAmount(e.target.value)} required/>
        </div>
        <div className="space-y-2">
          <Label htmlFor="category">Category</Label>
          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {categories.map((c) => (<SelectItem key={c} value={c}>{c}</SelectItem>))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="merchant">Merchant</Label>
          <Input id="merchant" placeholder="Store name" value={merchant} onChange={(e) => setMerchant(e.target.value)}/>
        </div>
        <div className="space-y-2">
          <Label htmlFor="date">Date</Label>
          <Input id="date" type="date" value={date} onChange={(e) => setDate(e.target.value)} required/>
        </div>
        <div className="space-y-2">
          <Label htmlFor="payment">Payment Method</Label>
          <Select value={paymentMethod} onValueChange={setPaymentMethod}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {paymentMethods.map((m) => (<SelectItem key={m} value={m}>{m}</SelectItem>))}
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="notes">Notes</Label>
        <Textarea id="notes" placeholder="Optional notes..." value={notes} onChange={(e) => setNotes(e.target.value)} rows={3}/>
      </div>
      <Button type="submit" disabled={loading || !amount} className="w-full md:w-auto">
        {loading ? "Saving..." : submitLabel}
      </Button>
    </form>);
}
