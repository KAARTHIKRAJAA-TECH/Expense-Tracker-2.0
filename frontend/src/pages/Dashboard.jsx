import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useExpenses } from "@/hooks/useExpenses";
import { getMonthRange, getTodayRange, formatCurrency } from "@/utils/dateFormatter";
import { TrendingDown, Calendar, DollarSign, PieChart as PieIcon } from "lucide-react";
import ExpenseCard from "@/components/ExpenseCard";
import { Pie, Line } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, PointElement, LineElement, Filler, } from "chart.js";
ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, PointElement, LineElement, Filler);
const CATEGORY_COLORS = ["#f97316", "#3b82f6", "#ec4899", "#22c55e", "#a855f7", "#6b7280"];
export default function Dashboard() {
    const monthRange = getMonthRange();
    const todayRange = getTodayRange();
    const { data: allExpenses = [], isLoading } = useExpenses();
    const stats = useMemo(() => {
        const monthExpenses = allExpenses.filter((e) => e.date >= monthRange.start && e.date <= monthRange.end);
        const todayExpenses = allExpenses.filter((e) => e.date >= todayRange.start && e.date <= todayRange.end);
        const totalMonth = monthExpenses.reduce((s, e) => s + e.amount, 0);
        const totalToday = todayExpenses.reduce((s, e) => s + e.amount, 0);
        // Category distribution
        const catMap = {};
        monthExpenses.forEach((e) => {
            catMap[e.category] = (catMap[e.category] || 0) + e.amount;
        });
        // Monthly trend (last 6 months)
        const trendData = [];
        for (let i = 5; i >= 0; i--) {
            const d = new Date();
            d.setMonth(d.getMonth() - i);
            const label = d.toLocaleString("default", { month: "short" });
            const y = d.getFullYear();
            const m = d.getMonth();
            const total = allExpenses
                .filter((e) => {
                const ed = new Date(e.date);
                return ed.getFullYear() === y && ed.getMonth() === m;
            })
                .reduce((s, e) => s + e.amount, 0);
            trendData.push({ label, total });
        }
        return { totalMonth, totalToday, catMap, trendData, recentExpenses: allExpenses.slice(0, 5) };
    }, [allExpenses, monthRange, todayRange]);
    const pieData = {
        labels: Object.keys(stats.catMap),
        datasets: [{
                data: Object.values(stats.catMap),
                backgroundColor: CATEGORY_COLORS.slice(0, Object.keys(stats.catMap).length),
                borderWidth: 0,
            }],
    };
    const lineData = {
        labels: stats.trendData.map((d) => d.label),
            datasets: [{
                label: "Monthly Spending",
                data: stats.trendData.map((d) => d.total),
                borderColor: "hsl(167, 68%, 36%)",
                backgroundColor: "hsla(167, 68%, 36%, 0.12)",
                fill: true,
                tension: 0.4,
            }],
    };
    if (isLoading) {
        return <div className="flex items-center justify-center h-64 text-muted-foreground">Loading dashboard...</div>;
    }
    return (<div className="mx-auto w-full max-w-6xl space-y-6 animate-in fade-in-0 duration-300">
      <h1 className="text-2xl font-bold">Dashboard</h1>

      {/* Stats cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center">
              <DollarSign className="h-6 w-6 text-primary"/>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">This Month</p>
              <p className="text-xl font-bold">{formatCurrency(stats.totalMonth)}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-destructive/10 flex items-center justify-center">
              <TrendingDown className="h-6 w-6 text-destructive"/>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Today</p>
              <p className="text-xl font-bold">{formatCurrency(stats.totalToday)}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-success/10 flex items-center justify-center">
              <Calendar className="h-6 w-6 text-success"/>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Transactions</p>
              <p className="text-xl font-bold">{allExpenses.length}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-warning/10 flex items-center justify-center">
              <PieIcon className="h-6 w-6 text-warning"/>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Categories</p>
              <p className="text-xl font-bold">{Object.keys(stats.catMap).length}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle className="text-lg">Category Breakdown</CardTitle></CardHeader>
          <CardContent className="flex justify-center">
            {Object.keys(stats.catMap).length > 0 ? (<div className="w-56 h-56 sm:w-64 sm:h-64">
                <Pie data={pieData} options={{ plugins: { legend: { position: "bottom" } }, maintainAspectRatio: false }}/>
              </div>) : (<p className="text-muted-foreground py-10">No expenses yet</p>)}
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-lg">Monthly Trend</CardTitle></CardHeader>
          <CardContent>
            <div className="h-64">
              <Line data={lineData} options={{
            maintainAspectRatio: false,
            scales: { y: { beginAtZero: true } },
            plugins: { legend: { display: false } },
        }}/>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent transactions */}
      <Card>
        <CardHeader><CardTitle className="text-lg">Recent Transactions</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          {stats.recentExpenses.length > 0 ? (stats.recentExpenses.map((e) => <ExpenseCard key={e.id} expense={e}/>)) : (<p className="text-muted-foreground text-center py-8">No expenses recorded yet. Start by adding one!</p>)}
        </CardContent>
      </Card>
    </div>);
}
