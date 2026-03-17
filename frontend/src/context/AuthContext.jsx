import { createContext, useContext, useEffect, useState } from "react";
import { api } from "@/lib/api";
const AuthContext = createContext({
    user: null,
    loading: true,
    signIn: async () => {},
    signUp: async () => {},
    signOut: async () => {},
});
export const useAuth = () => useContext(AuthContext);
export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    useEffect(() => {
        const token = localStorage.getItem('auth_token');
        if (!token) { setLoading(false); return; }
        api.get('/auth/me')
            .then(({ user }) => setUser(user))
            .catch(() => localStorage.removeItem('auth_token'))
            .finally(() => setLoading(false));
    }, []);
    const signIn = async (email, password) => {
        const { token, user } = await api.post('/auth/login', { email, password });
        localStorage.setItem('auth_token', token);
        setUser(user);
    };
    const signUp = async (name, email, password) => {
        const { token, user } = await api.post('/auth/register', { name, email, password });
        localStorage.setItem('auth_token', token);
        setUser(user);
    };
    const signOut = async () => {
        localStorage.removeItem('auth_token');
        setUser(null);
    };
    return (<AuthContext.Provider value={{ user, loading, signIn, signUp, signOut }}>
      {children}
    </AuthContext.Provider>);
}
