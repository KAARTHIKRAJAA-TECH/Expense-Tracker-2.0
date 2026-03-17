import { useState, useMemo } from "react";
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useExpenses } from "@/hooks/useExpenses";
import { formatDate, formatCurrency, formatDateShort } from "@/utils/dateFormatter";
import { Constants } from "@/integrations/supabase/types";
import { Download, Search } from "lucide-react";
const categories = Constants.public.Enums.expense_category;
const CHART_COLORS = ["#0F766E", "#1D4ED8", "#D97706", "#DC2626", "#0E7490", "#A16207", "#6B7280"];
export default function Reports() {
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");
    const [category, setCategory] = useState("all");
    const [type, setType] = useState("all");
    const [search, setSearch] = useState("");
    const { data: expenses = [], isLoading } = useExpenses({
        startDate: startDate || undefined,
        endDate: endDate || undefined,
        category: category !== "all" ? category : undefined,
        type: type !== "all" ? type : undefined,
        search: search || undefined,
    });
    const summary = useMemo(() => {
        const total = expenses.reduce((s, e) => s + e.amount, 0);
        const catTotals = {};
        expenses.forEach((e) => {
            catTotals[e.category] = (catTotals[e.category] || 0) + e.amount;
        });
        return { total, catTotals, count: expenses.length };
    }, [expenses]);
    const chartData = useMemo(() => {
        const categoryData = Object.entries(summary.catTotals).map(([cat, total]) => ({
            name: cat,
            value: total,
        }));
        const dailyTotals = {};
        expenses.forEach((e) => {
            dailyTotals[e.date] = (dailyTotals[e.date] || 0) + e.amount;
        });
        const dailyData = Object.entries(dailyTotals)
            .sort(([a], [b]) => a.localeCompare(b))
            .map(([date, total]) => ({
            date,
            label: formatDateShort(date),
            total,
        }));
        return { categoryData, dailyData };
    }, [expenses, summary.catTotals]);
    const exportCSV = () => {
        const headers = "Date,Category,Merchant,Type,Amount,Payment Method,Source,Notes\n";
        const rows = expenses
            .map((e) => `${e.date},${e.category},"${e.merchant || ""}",${e.type || "expense"},${e.amount},${e.payment_method || ""},${e.source},"${e.notes || ""}"`)
            .join("\n");
        const blob = new Blob([headers + rows], { type: "text/csv" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `expenses-report-${new Date().toISOString().split("T")[0]}.csv`;
        a.click();
        URL.revokeObjectURL(url);
    };
    return (<div className="mx-auto w-full max-w-6xl space-y-6 animate-in fade-in-0 duration-300">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold">Reports</h1>
        <Button onClick={exportCSV} variant="outline" disabled={expenses.length === 0} className="w-full sm:w-auto">
          <Download className="h-4 w-4 mr-2"/> Export CSV
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="space-y-1.5">
              <Label>Start Date</Label>
              <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)}/>
            </div>
            <div className="space-y-1.5">
              <Label>End Date</Label>
              <Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)}/>
            </div>
            <div className="space-y-1.5">
              <Label>Category</Label>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {categories.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Type</Label>
              <Select value={type} onValueChange={setType}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="expense">Expense</SelectItem>
                  <SelectItem value="income">Income</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Search</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground"/>
                <Input className="pl-9" placeholder="Search merchant..." value={search} onChange={(e) => setSearch(e.target.value)}/>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-sm text-muted-foreground">Total</p>
            <p className="text-xl font-bold">{formatCurrency(summary.total)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-sm text-muted-foreground">Transactions</p>
            <p className="text-xl font-bold">{summary.count}</p>
          </CardContent>
        </Card>
        {Object.entries(summary.catTotals).slice(0, 2).map(([cat, total]) => (<Card key={cat}>
            <CardContent className="p-4 text-center">
              <p className="text-sm text-muted-foreground">{cat}</p>
              <p className="text-xl font-bold">{formatCurrency(total)}</p>
            </CardContent>
          </Card>))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader><CardTitle className="text-lg">Spend by Category</CardTitle></CardHeader>
          <CardContent className="h-80">
            {chartData.categoryData.length === 0 ? (<p className="text-center py-8 text-muted-foreground">No data to display.</p>) : (<ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={chartData.categoryData} dataKey="value" nameKey="name" innerRadius={60} outerRadius={110} paddingAngle={2}>
                    {chartData.categoryData.map((_, index) => (<Cell key={`cat-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]}/>))}
                  </Pie>
                  <Tooltip formatter={(value) => formatCurrency(value)}/>
                </PieChart>
              </ResponsiveContainer>)}
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-lg">Daily Spending</CardTitle></CardHeader>
          <CardContent className="h-80">
            {chartData.dailyData.length === 0 ? (<p className="text-center py-8 text-muted-foreground">No data to display.</p>) : (<ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData.dailyData} margin={{ top: 8, right: 8, left: -12, bottom: 8 }}>
                  <CartesianGrid strokeDasharray="3 3"/>
                  <XAxis dataKey="label" interval="preserveStartEnd"/>
                  <YAxis tickFormatter={(v) => `₹${v}`}/>
                  <Tooltip formatter={(value) => formatCurrency(value)}/>
                  <Bar dataKey="total" radius={[6, 6, 0, 0]} fill="#1D4ED8"/>
                </BarChart>
              </ResponsiveContainer>)}
          </CardContent>
        </Card>
      </div>

      {/* Table */}
      <Card>
        <CardHeader><CardTitle className="text-lg">Expenses</CardTitle></CardHeader>
        <CardContent>
          {isLoading ? (<p className="text-center py-8 text-muted-foreground">Loading...</p>) : expenses.length > 0 ? (<>
              <div className="hidden sm:block overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Merchant</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead className="text-right">Amount</TableHead>
                      <TableHead>Payment</TableHead>
                      <TableHead>Source</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {expenses.map((e) => (<TableRow key={e.id}>
                        <TableCell>{formatDate(e.date)}</TableCell>
                        <TableCell>{e.category}</TableCell>
                        <TableCell>{e.merchant || "—"}</TableCell>
                        <TableCell>{e.type || "expense"}</TableCell>
                        <TableCell className="text-right font-medium">{formatCurrency(e.amount)}</TableCell>
                        <TableCell>{e.payment_method || "—"}</TableCell>
                        <TableCell>{e.source}</TableCell>
                      </TableRow>))}
                  </TableBody>
                </Table>
              </div>
              <div className="sm:hidden space-y-3">
                {expenses.map((e) => (<div key={e.id} className="rounded-lg border border-border/60 bg-card/70 p-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-semibold truncate">{e.merchant || e.category}</p>
                        <p className="text-xs text-muted-foreground">{formatDate(e.date)}</p>
                      </div>
                      <p className="font-bold whitespace-nowrap">{formatCurrency(e.amount)}</p>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-2 text-xs text-muted-foreground">
                      <span className="rounded-full bg-muted px-2 py-0.5">{e.category}</span>
                      <span className="rounded-full bg-muted px-2 py-0.5">{e.type || "expense"}</span>
                      <span className="rounded-full bg-muted px-2 py-0.5">{e.payment_method || "—"}</span>
                      <span className="rounded-full bg-muted px-2 py-0.5">{e.source}</span>
                    </div>
                  </div>))}
              </div>
            </>) : (<p className="text-center py-8 text-muted-foreground">No expenses found for the selected filters.</p>)}
        </CardContent>
      </Card>
    </div>);
}
