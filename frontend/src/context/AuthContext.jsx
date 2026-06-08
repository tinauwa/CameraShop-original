import { createContext, useState, useEffect, useContext } from 'react';
import axios from 'axios';

const AuthContext = createContext();

axios.defaults.withCredentials = true;
axios.defaults.baseURL = 'http://localhost:5000/api';

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        checkAuth();
    }, []);

    const checkAuth = async () => {
        try {
            const res = await axios.get('/auth/me');
            if (res.data.loggedIn) {
                setUser(res.data.user);
            } else {
                setUser(null);
            }
        } catch (error) {
            console.error('CheckAuth failed:', error.message);
            if (error.response) {
                console.error('Response data:', error.response.data);
                console.error('Response status:', error.response.status);
            }
            setUser(null);
        } finally {
            setLoading(false);
        }
    };

    const login = async (email, password) => {
        const res = await axios.post('/auth/login', { email, password });
        setUser(res.data.user);
        return res.data;
    };

    const register = async (name, email, password) => {
        const res = await axios.post('/auth/register', { name, email, password });
        return res.data;
    };

    const logout = async () => {
        await axios.post('/auth/logout');
        setUser(null);
    };

    const changePassword = async ({ email, currentPassword, newPassword, confirmPassword }) => {
        const res = await axios.post('/auth/change-password', {
            email,
            currentPassword,
            newPassword,
            confirmPassword,
        });
        return res.data;
    };

    return (
        <AuthContext.Provider value={{ user, loading, login, register, logout, changePassword, checkAuth }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
