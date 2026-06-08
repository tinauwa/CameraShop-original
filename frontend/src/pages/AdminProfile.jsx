import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import {
    IconCamera, IconOrders, IconShield, IconLogout, IconChevronRight,
    IconDashboard, IconUser, IconUsers, IconChart, IconAlert, IconSettings,
} from '../components/icons';
import { HiEnvelope, HiKey, HiShieldCheck } from 'react-icons/hi2';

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

const AdminProfile = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        axios.get('/admin/stats')
            .then((res) => setStats(res.data))
            .catch(() => setStats(null))
            .finally(() => setLoading(false));
    }, []);

    const initials = user?.name
        ?.split(' ')
        .map((n) => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase() || '?';

    const handleLogout = async () => {
        await logout();
        navigate('/admin/login');
    };

    if (!user) return null;

    const orderStats = stats?.orders;
    const cameraStats = stats?.cameras;
    const recentOrders = stats?.recentOrders?.slice(0, 4) || [];
    const lowStockCount = cameraStats?.low_stock_count ?? 0;

    const shortcuts = [
        { to: '/admin', label: 'Dashboard', desc: 'Store overview & KPIs', icon: IconDashboard, tint: 'from-slate-700 to-slate-900' },
        { to: '/admin/orders', label: 'Orders', desc: 'Approve & manage deliveries', icon: IconOrders, tint: 'from-amber-500 to-orange-600' },
        { to: '/admin/cameras', label: 'Cameras', desc: 'Product inventory', icon: IconCamera, tint: 'from-emerald-500 to-teal-600' },
        { to: '/admin/reports', label: 'Reports', desc: 'Analytics & print reports', icon: IconChart, tint: 'from-violet-500 to-purple-600' },
    ];

    return (
        <div className="space-y-8 max-w-6xl mx-auto">
            {/* Hero */}
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white shadow-lg">
                <div className="absolute inset-0 opacity-10">
                    <div className="absolute -right-16 -top-16 w-64 h-64 rounded-full bg-white" />
                    <div className="absolute -left-10 bottom-0 w-48 h-48 rounded-full bg-white" />
                </div>

                <div className="relative p-6 sm:p-8 lg:p-10">
                    <div className="flex flex-col lg:flex-row lg:items-center gap-6 lg:gap-8">
                        <div className="flex items-center gap-5">
                            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-white/10 backdrop-blur border border-white/20 flex items-center justify-center text-2xl sm:text-3xl font-extrabold tracking-tight shadow-inner">
                                {initials}
                            </div>
                            <div>
                                <div className="flex flex-wrap items-center gap-2 mb-1">
                                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-200 text-xs font-semibold border border-emerald-400/30">
                                        <HiShieldCheck className="w-3.5 h-3.5" />
                                        Administrator
                                    </span>
                                </div>
                                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">{user.name}</h1>
                                <p className="mt-1 text-slate-300 flex items-center gap-2 text-sm sm:text-base">
                                    <HiEnvelope className="w-4 h-4 flex-shrink-0 opacity-80" />
                                    {user.email}
                                </p>
                                <p className="mt-1 text-xs text-slate-400">Admin ID · #{user.id}</p>
                            </div>
                        </div>

                        <div className="lg:ml-auto flex flex-wrap gap-3">
                            <Link
                                to="/change-password"
                                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-sm font-semibold transition-colors"
                            >
                                <HiKey className="w-4 h-4" />
                                Change Password
                            </Link>
                            <button
                                type="button"
                                onClick={handleLogout}
                                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-slate-900 hover:bg-slate-100 text-sm font-semibold transition-colors"
                            >
                                <IconLogout className="w-4 h-4" />
                                Sign Out
                            </button>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mt-8">
                        {[
                            { label: 'Pending Orders', value: loading ? '—' : orderStats?.pending_orders ?? 0, icon: IconOrders },
                            { label: 'To Deliver', value: loading ? '—' : orderStats?.to_deliver ?? 0, icon: IconDashboard },
                            { label: 'Active Products', value: loading ? '—' : cameraStats?.total_cameras ?? 0, icon: IconCamera },
                            { label: 'Low Stock', value: loading ? '—' : lowStockCount, icon: IconAlert },
                        ].map(({ label, value, icon: Icon }) => (
                            <div
                                key={label}
                                className="rounded-xl bg-white/10 backdrop-blur border border-white/10 px-4 py-3.5"
                            >
                                <div className="flex items-center gap-2 text-slate-300 text-xs font-medium mb-1">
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
                <div className="lg:col-span-2 space-y-6">
                    {/* Account details */}
                    <section className="card overflow-hidden">
                        <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-3">
                            <div className="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center">
                                <IconUser className="w-5 h-5 text-slate-700" />
                            </div>
                            <div>
                                <h2 className="font-bold text-slate-900">Admin Account</h2>
                                <p className="text-xs text-slate-500">Your administrator credentials & access level</p>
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
                                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Role</p>
                                <p className="mt-1 font-semibold text-slate-900">Administrator</p>
                            </div>
                            <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
                                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Access Level</p>
                                <p className="mt-1 font-semibold text-slate-900">Full store management</p>
                            </div>
                        </div>
                    </section>

                    {/* Recent store orders */}
                    <section className="card overflow-hidden">
                        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="w-9 h-9 rounded-lg bg-amber-100 flex items-center justify-center">
                                    <IconOrders className="w-5 h-5 text-amber-600" />
                                </div>
                                <div>
                                    <h2 className="font-bold text-slate-900">Recent Store Orders</h2>
                                    <p className="text-xs text-slate-500">Latest customer orders across the store</p>
                                </div>
                            </div>
                            <Link to="/admin/orders" className="text-sm font-semibold text-emerald-600 hover:text-emerald-700 flex items-center gap-1">
                                Manage all <IconChevronRight className="w-4 h-4" />
                            </Link>
                        </div>

                        {loading ? (
                            <div className="flex justify-center py-14">
                                <div className="w-8 h-8 border-3 border-slate-600 border-t-transparent rounded-full animate-spin" />
                            </div>
                        ) : recentOrders.length === 0 ? (
                            <div className="p-10 text-center">
                                <div className="w-14 h-14 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto mb-4">
                                    <IconOrders className="w-7 h-7 text-slate-400" />
                                </div>
                                <p className="font-semibold text-slate-900">No orders yet</p>
                                <p className="text-sm text-slate-500 mt-1">Customer orders will appear here as they come in.</p>
                            </div>
                        ) : (
                            <div className="divide-y divide-slate-100">
                                {recentOrders.map((order) => (
                                    <div key={order.order_id} className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/80 transition-colors">
                                        <div>
                                            <p className="font-bold text-slate-900">
                                                Order #{order.order_id}
                                                <span className="font-normal text-slate-500 text-sm ml-2">
                                                    · {order.first_name} {order.last_name}
                                                </span>
                                            </p>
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
                    <section className="card p-6">
                        <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center mb-4">
                            <IconShield className="w-5 h-5 text-slate-700" />
                        </div>
                        <h2 className="font-bold text-slate-900">Security</h2>
                        <p className="text-sm text-slate-500 mt-1 leading-relaxed">
                            Keep your admin account secure. Use a strong password and change it regularly.
                        </p>
                        <Link to="/change-password" className="btn bg-slate-900 text-white hover:bg-slate-800 w-full mt-5 text-sm shadow-sm">
                            <HiKey className="w-4 h-4 mr-2" />
                            Change Password
                        </Link>
                    </section>

                    <section className="card p-6 bg-gradient-to-br from-emerald-600 to-teal-700 text-white">
                        <h2 className="font-bold text-lg">Store Snapshot</h2>
                        <p className="text-emerald-100 text-sm mt-2 leading-relaxed">
                            Live metrics from your store at a glance.
                        </p>
                        <div className="mt-5 space-y-3">
                            {[
                                { label: 'Total Revenue', value: loading ? '—' : `$${Number(orderStats?.total_revenue ?? 0).toFixed(2)}` },
                                { label: 'Registered Users', value: loading ? '—' : stats?.users?.total_users ?? 0 },
                                { label: 'Total Stock Units', value: loading ? '—' : cameraStats?.total_stock ?? 0 },
                            ].map(({ label, value }) => (
                                <div key={label} className="flex justify-between items-center p-3 rounded-xl bg-white/10 border border-white/10">
                                    <span className="text-sm text-emerald-100">{label}</span>
                                    <span className="font-bold">{value}</span>
                                </div>
                            ))}
                        </div>
                    </section>

                    {lowStockCount > 0 && (
                        <section className="card p-6 border-amber-200 bg-amber-50/60">
                            <div className="flex items-center gap-3 mb-3">
                                <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center">
                                    <IconAlert className="w-5 h-5 text-amber-600" />
                                </div>
                                <div>
                                    <p className="font-bold text-slate-900">{lowStockCount} low-stock alert{lowStockCount !== 1 ? 's' : ''}</p>
                                    <p className="text-sm text-amber-700">Products need restocking</p>
                                </div>
                            </div>
                            <Link to="/admin/inventory" className="btn bg-amber-600 text-white hover:bg-amber-700 w-full text-sm">
                                View Inventory Alerts
                            </Link>
                        </section>
                    )}

                    <section className="card p-6">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center">
                                <IconSettings className="w-5 h-5 text-slate-600" />
                            </div>
                            <div>
                                <p className="font-bold text-slate-900">Settings</p>
                                <p className="text-xs text-slate-500">Store configuration</p>
                            </div>
                        </div>
                        <Link to="/admin/settings" className="btn btn-secondary w-full text-sm">
                            Open Settings
                        </Link>
                    </section>
                </div>
            </div>

            {/* Shortcuts */}
            <section>
                <h2 className="text-lg font-bold text-slate-900 mb-4">Admin Shortcuts</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {shortcuts.map(({ to, label, desc, icon: Icon, tint }) => (
                        <Link
                            key={to}
                            to={to}
                            className="group card p-5 hover:shadow-md hover:border-slate-300 transition-all overflow-hidden relative"
                        >
                            <div className={`absolute top-0 right-0 w-20 h-20 rounded-bl-full bg-gradient-to-br ${tint} opacity-[0.08] group-hover:opacity-[0.14] transition-opacity`} />
                            <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${tint} flex items-center justify-center mb-4 shadow-sm`}>
                                <Icon className="w-5 h-5 text-white" />
                            </div>
                            <h3 className="font-semibold text-slate-900 group-hover:text-slate-700 transition-colors flex items-center gap-1">
                                {label}
                                <IconChevronRight className="w-4 h-4 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
                            </h3>
                            <p className="text-sm text-slate-500 mt-1">{desc}</p>
                        </Link>
                    ))}
                </div>
            </section>

            {/* Extra row: customers link */}
            <section className="card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                    <div className="w-11 h-11 rounded-xl bg-sky-100 flex items-center justify-center">
                        <IconUsers className="w-5 h-5 text-sky-600" />
                    </div>
                    <div>
                        <p className="font-semibold text-slate-900">Customer Management</p>
                        <p className="text-sm text-slate-500">View registered customers and order history</p>
                    </div>
                </div>
                <Link to="/admin/customers" className="btn btn-secondary text-sm whitespace-nowrap">
                    View Customers
                </Link>
            </section>
        </div>
    );
};

export default AdminProfile;
