import { createContext, useState, useEffect, useContext } from 'react';
import axios from 'axios';

const AuthContext = createContext();

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Set axios defaults
axios.defaults.withCredentials = true;

// Helper to set authorization header dynamically
const setAuthToken = (token) => {
    if (token) {
        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    } else {
        delete axios.defaults.headers.common['Authorization'];
    }
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (token) {
            setAuthToken(token);
        }
        checkUserLoggedIn();
    }, []);

    const checkUserLoggedIn = async () => {
        const token = localStorage.getItem('token');
        if (!token) {
            setUser(null);
            setLoading(false);
            return;
        }
        try {
            const res = await axios.get(`${API_URL}/auth/me`);
            setUser(res.data.user || res.data.data);
        } catch (err) {
            localStorage.removeItem('token');
            setAuthToken(null);
            setUser(null);
        } finally {
            setLoading(false);
        }
    };

    const login = async (email, password) => {
        const res = await axios.post(`${API_URL}/auth/login`, { email, password });
        if (res.data.token) {
            localStorage.setItem('token', res.data.token);
            setAuthToken(res.data.token);
        }
        setUser(res.data.user);
        return res.data;
    };

    const register = async (userData) => {
        const res = await axios.post(`${API_URL}/auth/register`, userData);
        if (res.data.token) {
            localStorage.setItem('token', res.data.token);
            setAuthToken(res.data.token);
        }
        setUser(res.data.user);
        return res.data;
    };

    const updateProfile = async (formData) => {
        const res = await axios.put(`${API_URL}/auth/update-profile`, formData, {
            headers: {
                'Content-Type': 'multipart/form-data'
            }
        });
        setUser(res.data.user);
        return res.data;
    };

    const logout = async () => {
        try {
            await axios.get(`${API_URL}/auth/logout`);
        } catch (err) {
            console.error('Logout request failed:', err);
        }
        localStorage.removeItem('token');
        setAuthToken(null);
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, loading, login, register, logout, setUser, updateProfile }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
