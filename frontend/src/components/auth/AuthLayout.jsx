import { Link } from 'react-router-dom';
import { IconShield, IconCamera, IconCheck } from '../icons';

const TRUST_POINTS = [
    'Secure checkout & order tracking',
    'Genuine security cameras & warranty',
    'Expert support across Rwanda',
];

const AuthLayout = ({
    variant = 'customer',
    title,
    subtitle,
    children,
    footer,
    backTo = '/',
    backLabel = 'Back to store',
}) => {
    const isAdmin = variant === 'admin';

    return (
        <div className="min-h-screen flex">
            {/* Brand panel */}
            <div
                className={`hidden lg:flex lg:w-[44%] xl:w-[42%] flex-col justify-between p-10 xl:p-14 relative overflow-hidden ${
                    isAdmin
                        ? 'bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900'
                        : 'bg-gradient-to-br from-emerald-700 via-emerald-600 to-teal-700'
                }`}
            >
                <div className="absolute inset-0 opacity-[0.07]">
                    <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-white" />
                    <div className="absolute bottom-0 left-0 w-80 h-80 rounded-full bg-white" />
                </div>

                <div className="relative">
                    <Link to="/" className="inline-flex items-center gap-3 text-white">
                        <div className={`w-11 h-11 rounded-xl flex items-center justify-center shadow-lg ${
                            isAdmin ? 'bg-white/10 backdrop-blur' : 'bg-white/20 backdrop-blur'
                        }`}>
                            {isAdmin ? <IconShield className="w-6 h-6 text-white" /> : <IconCamera className="w-6 h-6 text-white" />}
                        </div>
                        <div>
                            <p className="font-bold text-lg leading-tight">Bonfils Camera</p>
                            <p className="text-xs text-white/70">{isAdmin ? 'Administration' : 'Security Solutions'}</p>
                        </div>
                    </Link>
                </div>

                <div className="relative space-y-8">
                    <div>
                        <h1 className="text-3xl xl:text-4xl font-extrabold text-white leading-tight tracking-tight">
                            {isAdmin ? 'Manage your store with confidence' : 'Protect what matters most'}
                        </h1>
                        <p className="mt-4 text-white/80 text-base leading-relaxed max-w-md">
                            {isAdmin
                                ? 'Full control over products, orders, inventory, and customer deliveries from one professional dashboard.'
                                : 'Shop professional security cameras, track orders, and get expert installation across Rwanda.'}
                        </p>
                    </div>

                    <ul className="space-y-3">
                        {TRUST_POINTS.map((point) => (
                            <li key={point} className="flex items-center gap-3 text-white/90 text-sm">
                                <span className="w-6 h-6 rounded-full bg-white/15 flex items-center justify-center flex-shrink-0">
                                    <IconCheck className="w-3.5 h-3.5 text-white" />
                                </span>
                                {point}
                            </li>
                        ))}
                    </ul>
                </div>

                <p className="relative text-xs text-white/50">
                    &copy; {new Date().getFullYear()} Bonfils Camera. All rights reserved.
                </p>
            </div>

            {/* Form panel */}
            <div className="flex-1 flex flex-col min-h-screen bg-slate-50">
                <div className="lg:hidden px-6 pt-8 pb-4">
                    <Link to="/" className="inline-flex items-center gap-2.5">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                            isAdmin ? 'bg-slate-800' : 'bg-emerald-600'
                        }`}>
                            <IconShield className="w-5 h-5 text-white" />
                        </div>
                        <span className="font-bold text-slate-900">Bonfils Camera</span>
                    </Link>
                </div>

                <div className="flex-1 flex items-center justify-center px-4 sm:px-8 py-8 lg:py-12">
                    <div className="w-full max-w-[420px]">
                        <div className="mb-8">
                            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">{title}</h2>
                            {subtitle && <p className="mt-2 text-sm text-slate-500 leading-relaxed">{subtitle}</p>}
                        </div>

                        <div className="auth-card">{children}</div>

                        {footer && <div className="mt-6">{footer}</div>}

                        <p className="mt-8 text-center">
                            <Link to={backTo} className="text-sm text-slate-500 hover:text-emerald-600 transition-colors">
                                &larr; {backLabel}
                            </Link>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AuthLayout;
