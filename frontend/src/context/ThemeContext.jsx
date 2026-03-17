import { createContext, useContext, useEffect, useState } from "react";
const ThemeContext = createContext({ theme: "light", toggleTheme: () => { } });
export const useTheme = () => useContext(ThemeContext);
export function ThemeProvider({ children }) {
    const [theme, setTheme] = useState(() => {
        const stored = localStorage.getItem("theme");
        return (stored === "dark" ? "dark" : "light");
    });
    useEffect(() => {
        document.documentElement.classList.toggle("dark", theme === "dark");
        localStorage.setItem("theme", theme);
    }, [theme]);
    const toggleTheme = () => setTheme((t) => (t === "light" ? "dark" : "light"));
    return (<ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>);
}
