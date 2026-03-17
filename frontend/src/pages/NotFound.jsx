import { useLocation } from "react-router-dom";
import { useEffect } from "react";
const NotFound = () => {
    const location = useLocation();
    useEffect(() => {
        console.error("404 Error: User attempted to access non-existent route:", location.pathname);
    }, [location.pathname]);
    return (<div className="flex min-h-screen items-center justify-center bg-background/70 p-6">
      <div className="text-center space-y-3 animate-in fade-in-0 duration-300">
        <p className="text-sm uppercase tracking-[0.2em] text-muted-foreground">Lost in the Ledger</p>
        <h1 className="text-5xl font-bold">404</h1>
        <p className="text-base sm:text-lg text-muted-foreground">We couldn’t find that page.</p>
        <a href="/" className="text-primary font-semibold hover:text-primary/90">
          Return to Home
        </a>
      </div>
    </div>);
};
export default NotFound;
