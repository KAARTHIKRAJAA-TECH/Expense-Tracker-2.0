import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import ExpenseForm from "@/components/ExpenseForm";
import ExpenseCard from "@/components/ExpenseCard";
import { useExpenses, useAddExpense, useUpdateExpense, useDeleteExpense } from "@/hooks/useExpenses";
export default function AddExpense() {
    const navigate = useNavigate();
    const location = useLocation();
    const ocrData = location.state?.ocrData;
    const [entryType, setEntryType] = useState("expense");
    const { data: expenses = [], isLoading } = useExpenses({ type: entryType });
    const addExpense = useAddExpense();
    const updateExpense = useUpdateExpense();
    const deleteExpense = useDeleteExpense();
    const [editingExpense, setEditingExpense] = useState(null);
    const formInitialData = {
        ...ocrData,
        type: ocrData?.type || entryType,
    };
    return (<div className="mx-auto w-full max-w-6xl space-y-6 animate-in fade-in-0 duration-300">
      <h1 className="text-2xl font-bold">Add Expense</h1>

      <div className="flex flex-wrap gap-2">
        <Button className="w-full sm:w-auto" variant={entryType === "expense" ? "default" : "outline"} onClick={() => setEntryType("expense")}>
          Expense
        </Button>
        <Button className="w-full sm:w-auto" variant={entryType === "income" ? "default" : "outline"} onClick={() => setEntryType("income")}>
          Income
        </Button>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-lg">New {entryType === "income" ? "Income" : "Expense"}</CardTitle></CardHeader>
        <CardContent>
          <ExpenseForm initialData={formInitialData} loading={addExpense.isPending} onSubmit={(data) => {
            addExpense.mutate(data);
        }}/>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-lg">{entryType === "income" ? "All Income" : "All Expenses"}</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          {isLoading ? (<p className="text-muted-foreground text-center py-8">Loading...</p>) : expenses.length > 0 ? (expenses.map((e) => (<ExpenseCard key={e.id} expense={e} onEdit={setEditingExpense} onDelete={(id) => deleteExpense.mutate(id)}/>))) : (<p className="text-muted-foreground text-center py-8">No {entryType} entries yet.</p>)}
        </CardContent>
      </Card>

      {/* Edit dialog */}
      <Dialog open={!!editingExpense} onOpenChange={() => setEditingExpense(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>Edit Expense</DialogTitle></DialogHeader>
          {editingExpense && (<ExpenseForm initialData={editingExpense} loading={updateExpense.isPending} submitLabel="Update Expense" onSubmit={(data) => {
                updateExpense.mutate({ id: editingExpense.id, ...data });
                setEditingExpense(null);
            }}/>)}
        </DialogContent>
      </Dialog>
    </div>);
}
