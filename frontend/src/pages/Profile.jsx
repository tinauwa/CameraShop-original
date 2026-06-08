import { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import {
    IconCamera, IconCart, IconOrders, IconShield, IconLogout,
    IconPhone, IconChevronRight, IconClock, IconWhatsApp,
    IconDashboard, IconUser,
} from '../components/icons';
import { HiEnvelope, HiKey, HiCheckBadge } from 'react-icons/hi2';

const statusBadge = (status) => {
    const map = {
        PENDING: 'badge-warning',
        APPROVED: 'badge-success',
        DENIED: 'badge-danger',
        DELIVERED: 'badge-neutral',
        PREPARING: 'badge-info',
        SHIPPED: 'badge-info',
    };
    return map[status] || 'badge-neutral';
};

const Profile = () => {
    const { user, logout } = useAuth();
    const { cartCount, cartTotal } = useCart();
    const navigate = useNavigate();
    const [orders, setOrders] = useState([]);
    const [loadingOrders, setLoadingOrders] = useState(true);

    useEffect(() => {
        axios.get('/orders/my-orders')
            .then((res) => setOrders(res.data))
            .catch(() => setOrders([]))
            .finally(() => setLoadingOrders(false));
    }, []);

    const stats = useMemo(() => ({
        total: orders.length,
        pending: orders.filter((o) => ['PENDING', 'APPROVED', 'PREPARING', 'SHIPPED'].includes(o.status)).length,
        delivered: orders.filter((o) => o.status === 'DELIVERED').length,
    }), [orders]);

    const recentOrders = orders.slice(0, 4);
    const initials = user?.name
        ?.split(' ')
        .map((n) => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase() || '?';

    const handleLogout = async () => {
        await logout();
        navigate('/login');
    };

    if (!user) return null;

    const shortcuts = [
        { to: '/dashboard', label: 'Dashboard', desc: 'Overview & shortcuts', icon: IconDashboard, tint: 'from-violet-500 to-purple-600' },
        { to: '/catalog', label: 'Shop Cameras', desc: 'Browse our collection', icon: IconCamera, tint: 'from-emerald-500 to-teal-600' },
        { to: '/cart', label: 'My Cart', desc: cartCount ? `${cartCount} item(s) · $${cartTotal.toFixed(2)}` : 'Your cart is empty', icon: IconCart, tint: 'from-sky-500 to-blue-600' },
        { to: '/my-orders', label: 'All Orders', desc: 'Full order history', icon: IconOrders, tint: 'from-amber-500 to-orange-600' },
    ];

    return (
        <div className="space-y-8 max-w-6xl mx-auto">
            {/* Hero */}
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-600 via-emerald-600 to-teal-700 text-white shadow-lg">
                <div className="absolute inset-0 opacity-10">
                    <div className="absolute -right-16 -top-16 w-64 h-64 rounded-full bg-white" />
                    <div className="absolute -left-10 bottom-0 w-48 h-48 rounded-full bg-white" />
                </div>

                <div className="relative p-6 sm:p-8 lg:p-10">
                    <div className="flex flex-col lg:flex-row lg:items-center gap-6 lg:gap-8">
                        <div className="flex items-center gap-5">
                            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-white/15 backdrop-blur border border-white/25 flex items-center justify-center text-2xl sm:text-3xl font-extrabold tracking-tight shadow-inner">
                                {initials}
                            </div>
                            <div>
                                <div className="flex flex-wrap items-center gap-2 mb-1">
                                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/15 text-xs font-semibold border border-white/20">
                                        <HiCheckBadge className="w-3.5 h-3.5" />
                                        Verified Customer
                                    </span>
                                </div>
                                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">{user.name}</h1>
                                <p className="mt-1 text-emerald-100 flex items-center gap-2 text-sm sm:text-base">
                                    <HiEnvelope className="w-4 h-4 flex-shrink-0 opacity-80" />
                                    {user.email}
                                </p>
                                <p className="mt-1 text-xs text-emerald-200/80">Member ID · #{user.id}</p>
                            </div>
                        </div>

                        <div className="lg:ml-auto flex flex-wrap gap-3">
                            <Link
                                to="/change-password"
                                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 text-sm font-semibold transition-colors"
                            >
                                <HiKey className="w-4 h-4" />
                                Change Password
                            </Link>
                            <button
                                type="button"
                                onClick={handleLogout}
                                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-emerald-800 hover:bg-emerald-50 text-sm font-semibold transition-colors"
                            >
                                <IconLogout className="w-4 h-4" />
                                Sign Out
                            </button>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mt-8">
                        {[
                            { label: 'Total Orders', value: loadingOrders ? '—' : stats.total, icon: IconOrders },
                            { label: 'In Progress', value: loadingOrders ? '—' : stats.pending, icon: IconClock },
                            { label: 'Delivered', value: loadingOrders ? '—' : stats.delivered, icon: IconShield },
                            { label: 'Cart Items', value: cartCount, icon: IconCart },
                        ].map(({ label, value, icon: Icon }) => (
                            <div
                                key={label}
                                className="rounded-xl bg-white/10 backdrop-blur border border-white/15 px-4 py-3.5"
                            >
                                <div className="flex items-center gap-2 text-emerald-100 text-xs font-medium mb-1">
                                    <Icon className="w-3.5 h-3.5" />
                                    {label}
                                </div>
                                <p className="text-2xl font-extrabold">{value}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Main column */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Account details */}
                    <section className="card overflow-hidden">
                        <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-3">
                            <div className="w-9 h-9 rounded-lg bg-emerald-100 flex items-center justify-center">
                                <IconUser className="w-5 h-5 text-emerald-600" />
                            </div>
                            <div>
                                <h2 className="font-bold text-slate-900">Account Details</h2>
                                <p className="text-xs text-slate-500">Your personal information on file</p>
                            </div>
                        </div>
                        <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-5">
                            <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
                                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Full Name</p>
                                <p className="mt-1 font-semibold text-slate-900">{user.name}</p>
                            </div>
                            <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
                                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Email</p>
                                <p className="mt-1 font-semibold text-slate-900 break-all">{user.email}</p>
                            </div>
                            <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
                                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Account Type</p>
                                <p className="mt-1 font-semibold text-slate-900 capitalize">Customer</p>
                            </div>
                            <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
                                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Customer ID</p>
                                <p className="mt-1 font-semibold text-slate-900">#{user.id}</p>
                            </div>
                        </div>
                    </section>

                    {/* Recent orders */}
                    <section className="card overflow-hidden">
                        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="w-9 h-9 rounded-lg bg-amber-100 flex items-center justify-center">
                                    <IconOrders className="w-5 h-5 text-amber-600" />
                                </div>
                                <div>
                                    <h2 className="font-bold text-slate-900">Recent Orders</h2>
                                    <p className="text-xs text-slate-500">Latest purchases & delivery status</p>
                                </div>
                            </div>
                            <Link to="/my-orders" className="text-sm font-semibold text-emerald-600 hover:text-emerald-700 flex items-center gap-1">
                                View all <IconChevronRight className="w-4 h-4" />
                            </Link>
                        </div>

                        {loadingOrders ? (
                            <div className="flex justify-center py-14">
                                <div className="w-8 h-8 border-3 border-emerald-600 border-t-transparent rounded-full animate-spin" />
                            </div>
                        ) : recentOrders.length === 0 ? (
                            <div className="p-10 text-center">
                                <div className="w-14 h-14 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto mb-4">
                                    <IconOrders className="w-7 h-7 text-slate-400" />
                                </div>
                                <p className="font-semibold text-slate-900">No orders yet</p>
                                <p className="text-sm text-slate-500 mt-1 max-w-sm mx-auto">
                                    When you place an order, it will appear here with live status updates.
                                </p>
                                <Link to="/catalog" className="btn btn-primary mt-5 text-sm">
                                    Start Shopping
                                </Link>
                            </div>
                        ) : (
                            <div className="divide-y divide-slate-100">
                                {recentOrders.map((order) => (
                                    <div key={order.order_id} className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/80 transition-colors">
                                        <div>
                                            <p className="font-bold text-slate-900">Order #{order.order_id}</p>
                                            <p className="text-xs text-slate-500 mt-0.5">
                                                {new Date(order.order_date).toLocaleDateString('en-US', {
                                                    year: 'numeric', month: 'short', day: 'numeric',
                                                })}
                                                {order.location && ` · ${order.location}`}
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-3 sm:text-right">
                                            <span className={`badge ${statusBadge(order.status)}`}>{order.status}</span>
                                            <span className="font-bold text-slate-900">${Number(order.total_amount).toFixed(2)}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </section>
                </div>

                {/* Sidebar */}
                <div className="space-y-6">
                    {/* Security */}
                    <section className="card p-6">
                        <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center mb-4">
                            <IconShield className="w-5 h-5 text-emerald-600" />
                        </div>
                        <h2 className="font-bold text-slate-900">Security</h2>
                        <p className="text-sm text-slate-500 mt-1 leading-relaxed">
                            Protect your account with a strong, unique password and update it regularly.
                        </p>
                        <Link to="/change-password" className="btn btn-primary w-full mt-5 text-sm">
                            <HiKey className="w-4 h-4 mr-2" />
                            Change Password
                        </Link>
                    </section>

                    {/* Support */}
                    <section className="card p-6 bg-gradient-to-br from-slate-900 to-slate-800 text-white">
                        <h2 className="font-bold text-lg">Need Help?</h2>
                        <p className="text-slate-300 text-sm mt-2 leading-relaxed">
                            Our team is ready to assist with orders, installation, and product advice.
                        </p>
                        <div className="mt-5 space-y-3">
                            <a
                                href="tel:0795708460"
                                className="flex items-center gap-3 p-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 transition-colors"
                            >
                                <IconPhone className="w-5 h-5 text-emerald-400" />
                                <div>
                                    <p className="text-xs text-slate-400">Call us</p>
                                    <p className="font-semibold">0795708460</p>
                                </div>
                            </a>
                            <a
                                href="https://wa.me/250795708460"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-3 p-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 transition-colors"
                            >
                                <IconWhatsApp className="w-5 h-5 text-emerald-400" />
                                <div>
                                    <p className="text-xs text-slate-400">WhatsApp</p>
                                    <p className="font-semibold">Chat with support</p>
                                </div>
                            </a>
                        </div>
                    </section>

                    {/* Cart summary */}
                    {cartCount > 0 && (
                        <section className="card p-6 border-emerald-200 bg-emerald-50/50">
                            <div className="flex items-center gap-3 mb-3">
                                <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center">
                                    <IconCart className="w-5 h-5 text-emerald-600" />
                                </div>
                                <div>
                                    <p className="font-bold text-slate-900">{cartCount} item{cartCount !== 1 ? 's' : ''} in cart</p>
                                    <p className="text-sm text-emerald-700 font-semibold">${cartTotal.toFixed(2)}</p>
                                </div>
                            </div>
                            <Link to="/checkout" className="btn btn-primary w-full text-sm">
                                Proceed to Checkout
                            </Link>
                        </section>
                    )}
                </div>
            </div>

            {/* Shortcuts */}
            <section>
                <h2 className="text-lg font-bold text-slate-900 mb-4">Quick Shortcuts</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {shortcuts.map(({ to, label, desc, icon: Icon, tint }) => (
                        <Link
                            key={to}
                            to={to}
                            className="group card p-5 hover:shadow-md hover:border-emerald-200 transition-all overflow-hidden relative"
                        >
                            <div className={`absolute top-0 right-0 w-20 h-20 rounded-bl-full bg-gradient-to-br ${tint} opacity-[0.08] group-hover:opacity-[0.14] transition-opacity`} />
                            <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${tint} flex items-center justify-center mb-4 shadow-sm`}>
                                <Icon className="w-5 h-5 text-white" />
                            </div>
                            <h3 className="font-semibold text-slate-900 group-hover:text-emerald-700 transition-colors flex items-center gap-1">
                                {label}
                                <IconChevronRight className="w-4 h-4 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
                            </h3>
                            <p className="text-sm text-slate-500 mt-1">{desc}</p>
                        </Link>
                    ))}
                </div>
            </section>
        </div>
    );
};

export default Profile;
