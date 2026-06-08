import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AuthLayout from '../components/auth/AuthLayout';
import AuthField from '../components/auth/AuthField';
import PasswordField from '../components/auth/PasswordField';
import AuthAlert from '../components/auth/AuthAlert';

const ChangePassword = () => {
    const { user, changePassword } = useAuth();
    const navigate = useNavigate();
    const isLoggedIn = !!user;

    const [email, setEmail] = useState(user?.email || '');
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const loginPath = user?.role === 'admin' ? '/admin/login' : '/login';
    const successRedirect = user?.role === 'admin' ? '/admin/profile' : user ? '/profile' : loginPath;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setMessage('');

        if (newPassword.length < 8) {
            setError('New password must be at least 8 characters long.');
            return;
        }
        if (newPassword !== confirmPassword) {
            setError('New passwords do not match.');
            return;
        }
        if (currentPassword === newPassword) {
            setError('New password must be different from your current password.');
            return;
        }

        setLoading(true);
        try {
            await changePassword({
                email: isLoggedIn ? undefined : email,
                currentPassword,
                newPassword,
                confirmPassword,
            });
            setMessage('Password changed successfully. Redirecting...');
            setCurrentPassword('');
            setNewPassword('');
            setConfirmPassword('');
            setTimeout(() => navigate(successRedirect), 2000);
        } catch (err) {
            setError(err.response?.data?.message || 'Could not change password. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <AuthLayout
            variant={user?.role === 'admin' ? 'admin' : 'customer'}
            title="Change password"
            subtitle={
                isLoggedIn
                    ? `Update the password for ${user.email}. You will need your current password to continue.`
                    : 'Enter your account email and current password, then choose a new secure password.'
            }
            backTo={isLoggedIn ? (user?.role === 'admin' ? '/admin/profile' : '/profile') : loginPath}
            backLabel={isLoggedIn ? 'Back to profile' : 'Back to sign in'}
            footer={
                !isLoggedIn && (
                    <p className="text-center text-sm text-slate-600">
                        Remember your password?{' '}
                        <Link to="/login" className="font-semibold text-emerald-600 hover:text-emerald-700">
                            Sign in
                        </Link>
                    </p>
                )
            }
        >
            {message && <div className="mb-5"><AuthAlert type="success">{message}</AuthAlert></div>}
            {error && <div className="mb-5"><AuthAlert>{error}</AuthAlert></div>}

            <form className="space-y-5" onSubmit={handleSubmit} noValidate>
                {!isLoggedIn && (
                    <AuthField
                        id="change-email"
                        label="Email address"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        autoComplete="email"
                    />
                )}

                {isLoggedIn && (
                    <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
                        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Account</p>
                        <p className="mt-1 font-semibold text-slate-900">{user.email}</p>
                    </div>
                )}

                <PasswordField
                    id="current-password"
                    label="Current password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Enter your current password"
                    autoComplete="current-password"
                />
                <PasswordField
                    id="new-password"
                    label="New password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="At least 8 characters"
                    autoComplete="new-password"
                    hint="Use a strong password you have not used before on this account."
                />
                <PasswordField
                    id="confirm-new-password"
                    label="Confirm new password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter new password"
                    autoComplete="new-password"
                />

                <button type="submit" disabled={loading} className="auth-submit auth-submit-primary">
                    {loading ? (
                        <>
                            <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                            Updating password...
                        </>
                    ) : (
                        'Update password'
                    )}
                </button>
            </form>
        </AuthLayout>
    );
};

export default ChangePassword;
