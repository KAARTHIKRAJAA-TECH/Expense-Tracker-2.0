import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/hooks/use-toast";
export function useExpenses(filters) {
    const { user } = useAuth();
    return useQuery({
        queryKey: ["expenses", user?.id, filters],
        queryFn: async () => {
            const params = new URLSearchParams();
            if (filters?.startDate) params.set('startDate', filters.startDate);
            if (filters?.endDate) params.set('endDate', filters.endDate);
            if (filters?.category) params.set('category', filters.category);
            if (filters?.type) params.set('type', filters.type);
            if (filters?.search) params.set('search', filters.search);
            const qs = params.toString();
            return api.get(`/expenses${qs ? `?${qs}` : ''}`);
        },
        enabled: !!user,
    });
}
export function useAddExpense() {
    const qc = useQueryClient();
    const { toast } = useToast();
    return useMutation({
        mutationFn: (expense) => api.post('/expenses', expense),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ["expenses"] });
            toast({ title: "Expense added" });
        },
        onError: (e) => toast({ title: "Error", description: e.message, variant: "destructive" }),
    });
}
export function useUpdateExpense() {
    const qc = useQueryClient();
    const { toast } = useToast();
    return useMutation({
        mutationFn: ({ id, ...updates }) => api.put(`/expenses/${id}`, updates),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ["expenses"] });
            toast({ title: "Expense updated" });
        },
        onError: (e) => toast({ title: "Error", description: e.message, variant: "destructive" }),
    });
}
export function useDeleteExpense() {
    const qc = useQueryClient();
    const { toast } = useToast();
    return useMutation({
        mutationFn: (id) => api.delete(`/expenses/${id}`),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ["expenses"] });
            toast({ title: "Expense deleted" });
        },
        onError: (e) => toast({ title: "Error", description: e.message, variant: "destructive" }),
    });
}
