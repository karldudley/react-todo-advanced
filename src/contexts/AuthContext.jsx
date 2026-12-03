import { createContext, useContext, useEffect, useState } from 'react';
import * as api from '../lib/api';

const AuthContext = createContext({});

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

export const AuthProvider = ({ children }) => {
    const [signedIn, setSignedIn] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Check for a session cookie from an earlier sign in
        api.getSession()
            .then((data) => setSignedIn(Boolean(data?.signedIn)))
            .catch(() => setSignedIn(false))
            .finally(() => setLoading(false));
    }, []);

    // Sign in with the app password
    const signIn = async (password) => {
        try {
            await api.signIn(password);
            setSignedIn(true);
            return { error: null };
        } catch (error) {
            return { error };
        }
    };

    // Sign out
    const signOut = async () => {
        try {
            await api.signOut();
            setSignedIn(false);
            return { error: null };
        } catch (error) {
            return { error };
        }
    };

    const value = {
        signedIn,
        loading,
        signIn,
        signOut,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
