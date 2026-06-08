import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AuthLayout from '../components/auth/AuthLayout';
import AuthField from '../components/auth/AuthField';
import PasswordField from '../components/auth/PasswordField';
import AuthAlert from '../components/auth/AuthAlert';

const AdminLogin = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            const res = await login(email, password);
            if (res.user.role !== 'admin') {
                setError('This portal is for administrators only. Please use customer sign in.');
                return;
            }
            navigate('/admin');
        } catch (err) {
            setError(err.response?.data?.message || 'Invalid email or password. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <AuthLayout
            variant="admin"
            title="Admin sign in"
            subtitle="Secure access to orders, inventory, reports, and store management."
            backTo="/"
            backLabel="Back to storefront"
            footer={
                <div className="space-y-3 text-center text-sm">
                    <p>
                        <Link to="/change-password" className="text-slate-500 hover:text-emerald-600 transition-colors">
                            Change your password
                        </Link>
                    </p>
                    <p className="text-slate-600">
                        Shopping as a customer?{' '}
                        <Link to="/login" className="font-semibold text-emerald-600 hover:text-emerald-700">
                            Customer sign in
                        </Link>
                    </p>
                </div>
            }
        >
            {error && <div className="mb-5"><AuthAlert>{error}</AuthAlert></div>}

            <form className="space-y-5" onSubmit={handleSubmit} noValidate>
                <AuthField
                    id="admin-email"
                    label="Admin email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@bonfilscamera.com"
                    autoComplete="email"
                />
                <PasswordField
                    id="admin-password"
                    label="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your admin password"
                    autoComplete="current-password"
                />

                <button type="submit" disabled={loading} className="auth-submit auth-submit-admin">
                    {loading ? (
                        <>
                            <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                            Signing in...
                        </>
                    ) : (
                        'Sign in to admin panel'
                    )}
                </button>
            </form>
        </AuthLayout>
    );
};

export default AdminLogin;
