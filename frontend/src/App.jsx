import "./App.css";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/context/AuthContext";
import { ThemeProvider } from "@/context/ThemeContext";
import AppLayout from "@/components/AppLayout";
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import Dashboard from "@/pages/Dashboard";
import AddExpense from "@/pages/AddExpense";
import Reports from "@/pages/Reports";
import OCRScanner from "@/pages/OCRScanner";
import SMSTracking from "@/pages/SMSTracking";
import NotFound from "@/pages/NotFound";
const queryClient = new QueryClient();
const App = () => (<QueryClientProvider client={queryClient}>
    <ThemeProvider>
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
            <Routes>
              <Route path="/login" element={<Login />}/>
              <Route path="/register" element={<Register />}/>
              <Route element={<AppLayout />}>
                <Route path="/" element={<Dashboard />}/>
                <Route path="/add" element={<AddExpense />}/>
                <Route path="/reports" element={<Reports />}/>
                <Route path="/scanner" element={<OCRScanner />}/>
                <Route path="/sms-tracking" element={<SMSTracking />}/>
              </Route>
              <Route path="*" element={<NotFound />}/>
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </AuthProvider>
    </ThemeProvider>
  </QueryClientProvider>);
export default App;
