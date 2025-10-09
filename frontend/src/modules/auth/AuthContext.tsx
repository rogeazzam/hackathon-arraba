import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';

interface AuthContextType {
    isAuthenticated: boolean;
    token: string | null;
    login: (token: string) => void;
    logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [token, setToken] = useState<string | null>(null);

    useEffect(() => {
        const storedToken = sessionStorage.getItem('jwt');
        if (storedToken) {
            setToken(storedToken);
        }
    }, []);

    const login = useCallback((newToken: string) => {
        setToken(newToken);
        sessionStorage.setItem('jwt', newToken);
    }, []);

    const logout = useCallback(() => {
        setToken(null);
        sessionStorage.removeItem('jwt');
    }, []);

    const value = useMemo(() => ({
        isAuthenticated: !!token,
        token,
        login,
        logout
    }), [token, login, logout]);

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within AuthProvider');
    }
    return context;
};
