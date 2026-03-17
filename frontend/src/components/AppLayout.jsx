import { Outlet, Navigate } from "react-router-dom";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { useAuth } from "@/context/AuthContext";
import { Wallet, LayoutDashboard, Plus, FileText, ScanLine, MessageSquare, Download } from "lucide-react";
import { useEffect, useState } from "react";
import { NavLink } from "@/components/NavLink";
import { Button } from "@/components/ui/button";
export default function AppLayout() {
    const { user, loading } = useAuth();
    const [isPwa, setIsPwa] = useState(false);
    const [canInstall, setCanInstall] = useState(false);
    const [installPrompt, setInstallPrompt] = useState(null);
    const [showPwaDebug, setShowPwaDebug] = useState(false);
    const [pwaInfo, setPwaInfo] = useState({
        https: false,
        manifest: false,
        serviceWorker: false,
        controller: false,
        displayMode: "browser",
    });
    useEffect(() => {
        const mq = window.matchMedia("(display-mode: standalone)");
        const check = () => setIsPwa(mq.matches || window.navigator.standalone === true);
        check();
        mq.addEventListener?.("change", check);
        return () => mq.removeEventListener?.("change", check);
    }, []);
    useEffect(() => {
        const handleBeforeInstall = (e) => {
            e.preventDefault();
            setInstallPrompt(e);
            setCanInstall(true);
        };
        const handleInstalled = () => {
            setInstallPrompt(null);
            setCanInstall(false);
        };
        window.addEventListener("beforeinstallprompt", handleBeforeInstall);
        window.addEventListener("appinstalled", handleInstalled);
        const updateInfo = async () => {
            const manifest = !!document.querySelector('link[rel="manifest"]');
            const https = window.location.protocol === "https:";
            let serviceWorker = false;
            let controller = false;
            if ("serviceWorker" in navigator) {
                const reg = await navigator.serviceWorker.getRegistration();
                serviceWorker = !!reg;
                controller = !!navigator.serviceWorker.controller;
            }
            const mode = window.matchMedia("(display-mode: standalone)").matches ? "standalone" : "browser";
            setPwaInfo({ https, manifest, serviceWorker, controller, displayMode: mode });
        };
        updateInfo();
        return () => {
            window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
            window.removeEventListener("appinstalled", handleInstalled);
        };
    }, []);
    const triggerInstall = async () => {
        if (!installPrompt) return;
        await installPrompt.prompt();
    };
    if (loading) {
        return (<div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>);
    }
    if (!user)
        return <Navigate to="/login" replace/>;
    return (<SidebarProvider>
      <div className="min-h-screen flex w-full">
        <AppSidebar />
        <div className="flex-1 flex flex-col min-h-screen">
          <header className="h-14 flex items-center border-b border-border/60 bg-card/80 backdrop-blur px-3 sm:px-4 sticky top-0 z-10">
            <SidebarTrigger className="mr-3"/>
            <div className="flex items-center gap-2">
              <Wallet className="h-5 w-5 text-primary"/>
              <span className="font-bold text-base sm:text-lg">ExpenseTracker</span>
            </div>
            <div className="ml-auto flex items-center gap-2">
              {canInstall && !isPwa && (<Button variant="outline" size="sm" onClick={triggerInstall} className="h-7">
                  <Download className="h-3.5 w-3.5 mr-1"/> Install
                </Button>)}
            </div>
          </header>
          {showPwaDebug && (<div className="px-3 sm:px-4 pt-3">
              <div className="rounded-lg border border-border/60 bg-card/70 p-3 text-xs text-muted-foreground">
                <div>PWA Debug</div>
                <div>HTTPS: {pwaInfo.https ? "yes" : "no"}</div>
                <div>Manifest: {pwaInfo.manifest ? "yes" : "no"}</div>
                <div>Service Worker: {pwaInfo.serviceWorker ? "yes" : "no"}</div>
                <div>SW Controller: {pwaInfo.controller ? "yes" : "no"}</div>
                <div>Display Mode: {pwaInfo.displayMode}</div>
              </div>
            </div>)}
          <main className="flex-1 p-3 sm:p-4 md:p-6 pb-20 sm:pb-6 overflow-auto">
            <Outlet />
          </main>
        </div>
      </div>
      {/* Mobile Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 z-20 border-t border-border/60 bg-card/85 backdrop-blur sm:hidden">
        <div className="grid grid-cols-5">
          <NavLink to="/" end className="flex flex-col items-center justify-center gap-1 py-2 text-xs text-muted-foreground"
            activeClassName="text-primary">
            <LayoutDashboard className="h-5 w-5"/>
            Home
          </NavLink>
          <NavLink to="/add" className="flex flex-col items-center justify-center gap-1 py-2 text-xs text-muted-foreground"
            activeClassName="text-primary">
            <Plus className="h-5 w-5"/>
            Add
          </NavLink>
          <NavLink to="/reports" className="flex flex-col items-center justify-center gap-1 py-2 text-xs text-muted-foreground"
            activeClassName="text-primary">
            <FileText className="h-5 w-5"/>
            Reports
          </NavLink>
          <NavLink to="/scanner" className="flex flex-col items-center justify-center gap-1 py-2 text-xs text-muted-foreground"
            activeClassName="text-primary">
            <ScanLine className="h-5 w-5"/>
            Scan
          </NavLink>
          <NavLink to="/sms-tracking" className="flex flex-col items-center justify-center gap-1 py-2 text-xs text-muted-foreground"
            activeClassName="text-primary">
            <MessageSquare className="h-5 w-5"/>
            SMS
          </NavLink>
        </div>
      </nav>
    </SidebarProvider>);
}
