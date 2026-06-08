import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AuthLayout from '../components/auth/AuthLayout';
import AuthField from '../components/auth/AuthField';
import PasswordField from '../components/auth/PasswordField';
import AuthAlert from '../components/auth/AuthAlert';

const Register = () => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { register } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (password.length < 8) {
            setError('Password must be at least 8 characters long.');
            return;
        }
        if (password !== confirmPassword) {
            setError('Passwords do not match.');
            return;
        }

        setLoading(true);
        try {
            await register(name, email, password);
            navigate('/login', { state: { registered: true } });
        } catch (err) {
            setError(err.response?.data?.message || 'Could not create your account. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <AuthLayout
            variant="customer"
            title="Create your account"
            subtitle="Join Bonfils Camera to shop security products, save your details, and track every order."
            footer={
                <p className="text-center text-sm text-slate-600">
                    Already registered?{' '}
                    <Link to="/login" className="font-semibold text-emerald-600 hover:text-emerald-700">
                        Sign in instead
                    </Link>
                </p>
            }
        >
            {error && <div className="mb-5"><AuthAlert>{error}</AuthAlert></div>}

            <form className="space-y-5" onSubmit={handleSubmit} noValidate>
                <AuthField
                    id="register-name"
                    label="Full name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Jean Baptiste"
                    autoComplete="name"
                />
                <AuthField
                    id="register-email"
                    label="Email address"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    autoComplete="email"
                />
                <PasswordField
                    id="register-password"
                    label="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 8 characters"
                    autoComplete="new-password"
                    hint="Use 8+ characters with letters and numbers for a strong password."
                />
                <PasswordField
                    id="register-confirm"
                    label="Confirm password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter your password"
                    autoComplete="new-password"
                />

                <button type="submit" disabled={loading} className="auth-submit auth-submit-primary">
                    {loading ? (
                        <>
                            <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                            Creating account...
                        </>
                    ) : (
                        'Create account'
                    )}
                </button>
            </form>
        </AuthLayout>
    );
};

export default Register;
