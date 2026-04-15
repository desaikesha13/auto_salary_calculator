import { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/axios';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Check if user is already logged in
        const token = localStorage.getItem('access_token');
        const role = localStorage.getItem('user_role');
        const username = localStorage.getItem('username');

        if (token && role && username) {
            setUser({ username, role });
        }
        setLoading(false);
    }, []);

    const login = async (username, password) => {
        try {
            // FastAPI expects form data for OAuth2PasswordRequestForm
            const formData = new URLSearchParams();
            formData.append('username', username);
            formData.append('password', password);

            const response = await api.post('/login', formData, {
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
            });

            const { access_token, token_type } = response.data;

            // Store token and user info
            localStorage.setItem('access_token', access_token);
            localStorage.setItem('username', username);

            // Decode JWT to get role (simple base64 decode of payload)
            const payload = JSON.parse(atob(access_token.split('.')[1]));
            const role = payload.role;

            localStorage.setItem('user_role', role);
            setUser({ username, role });

            return { success: true };
        } catch (error) {
            console.error('Login error:', error);
            return {
                success: false,
                error: error.response?.data?.detail || 'Login failed. Please check your credentials.'
            };
        }
    };

    const logout = () => {
        localStorage.removeItem('access_token');
        localStorage.removeItem('user_role');
        localStorage.removeItem('username');
        setUser(null);
        // Redirect to login page
        window.location.href = '/login';
    };

    const isAuthenticated = () => {
        return !!localStorage.getItem('access_token');
    };

    const value = {
        user,
        login,
        logout,
        isAuthenticated,
        loading,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
