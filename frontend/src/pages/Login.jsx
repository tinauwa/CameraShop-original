import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AuthLayout from '../components/auth/AuthLayout';
import AuthField from '../components/auth/AuthField';
import PasswordField from '../components/auth/PasswordField';
import AuthAlert from '../components/auth/AuthAlert';

const Login = () => {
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
            if (res.user.role === 'admin') {
                navigate('/admin');
            } else {
                navigate('/dashboard');
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Invalid email or password. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <AuthLayout
            variant="customer"
            title="Welcome back"
            subtitle="Sign in to your customer account to track orders, manage your profile, and checkout faster."
            footer={
                <div className="space-y-4 text-center text-sm">
                    <p className="text-slate-600">
                        Don&apos;t have an account?{' '}
                        <Link to="/register" className="font-semibold text-emerald-600 hover:text-emerald-700">
                            Create one free
                        </Link>
                    </p>
                    <p className="text-slate-500">
                        <Link to="/catalog" className="hover:text-emerald-600 transition-colors">
                            Continue shopping without an account
                        </Link>
                    </p>
                    <div className="auth-divider"><span>or</span></div>
                    <p>
                        <Link to="/admin/login" className="text-slate-400 hover:text-slate-600 transition-colors">
                            Administrator sign in
                        </Link>
                    </p>
                </div>
            }
        >
            {error && <div className="mb-5"><AuthAlert>{error}</AuthAlert></div>}

            <form className="space-y-5" onSubmit={handleSubmit} noValidate>
                <AuthField
                    id="login-email"
                    label="Email address"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    autoComplete="email"
                />
                <div>
                    <div className="flex items-center justify-between mb-1.5">
                        <label htmlFor="login-password" className="auth-label mb-0">Password</label>
                        <Link
                            to="/change-password"
                            className="text-xs font-semibold text-emerald-600 hover:text-emerald-700"
                        >
                            Change password
                        </Link>
                    </div>
                    <PasswordField
                        id="login-password"
                        label=""
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter your password"
                        autoComplete="current-password"
                    />
                </div>

                <button
                    type="submit"
                    disabled={loading}
                    className="auth-submit auth-submit-primary"
                >
                    {loading ? (
                        <>
                            <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                            Signing in...
                        </>
                    ) : (
                        'Sign in'
                    )}
                </button>
            </form>
        </AuthLayout>
    );
};

export default Login;
