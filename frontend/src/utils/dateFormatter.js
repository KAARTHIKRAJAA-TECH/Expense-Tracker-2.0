import { format, parseISO, startOfMonth, endOfMonth, startOfDay, endOfDay } from "date-fns";
export const formatDate = (date) => {
    const d = typeof date === "string" ? parseISO(date) : date;
    return format(d, "MMM dd, yyyy");
};
export const formatDateShort = (date) => {
    const d = typeof date === "string" ? parseISO(date) : date;
    return format(d, "dd MMM");
};
export const getMonthRange = (date = new Date()) => ({
    start: format(startOfMonth(date), "yyyy-MM-dd"),
    end: format(endOfMonth(date), "yyyy-MM-dd"),
});
export const getTodayRange = () => ({
    start: format(startOfDay(new Date()), "yyyy-MM-dd"),
    end: format(endOfDay(new Date()), "yyyy-MM-dd"),
});
export const formatCurrency = (amount) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(amount);
