import { Trash2, Edit, Utensils, Car, ShoppingBag, Receipt, Film, MoreHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatDate, formatCurrency } from "@/utils/dateFormatter";
const categoryIcons = {
    Food: Utensils, Transport: Car, Shopping: ShoppingBag,
    Bills: Receipt, Entertainment: Film, Others: MoreHorizontal,
};
const categoryColors = {
    Food: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
    Transport: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
    Shopping: "bg-pink-100 text-pink-700 dark:bg-pink-900/30 dark:text-pink-400",
    Bills: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
    Entertainment: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
    Others: "bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-400",
};
export default function ExpenseCard({ expense, onEdit, onDelete }) {
    const Icon = categoryIcons[expense.category] || MoreHorizontal;
    const isIncome = expense.type === "income";
    return (<Card className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 p-4 hover:shadow-md transition-shadow">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${categoryColors[expense.category]}`}>
        <Icon className="h-5 w-5"/>
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-medium truncate">{expense.merchant || expense.category}</p>
        <p className="text-sm text-muted-foreground">{formatDate(expense.date)}</p>
      </div>
      <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
        <Badge variant="secondary" className="text-xs">{isIncome ? "income" : "expense"}</Badge>
        <Badge variant="outline" className="text-xs">{expense.source}</Badge>
        <span className={`font-bold whitespace-nowrap ${isIncome ? "text-emerald-600" : "text-destructive"}`}>
          {isIncome ? "+" : "-"}{formatCurrency(expense.amount)}
        </span>
        {onEdit && (<Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => onEdit(expense)}>
            <Edit className="h-4 w-4"/>
          </Button>)}
        {onDelete && (<Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive" onClick={() => onDelete(expense.id)}>
            <Trash2 className="h-4 w-4"/>
          </Button>)}
      </div>
    </Card>);
}
