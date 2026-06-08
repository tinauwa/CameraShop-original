import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import {
    IconHome, IconCamera, IconCart, IconUser, IconDashboard,
    IconLogout, IconShield, IconStore, IconOrders, IconUsers,
    IconCategory, IconSettings, IconChart, IconAlert
} from './icons';

const Sidebar = ({ variant = 'store' }) => {
    const { user, logout } = useAuth();
    const { cartCount } = useCart();
    const location = useLocation();
    const navigate = useNavigate();

    const isActive = (path) => {
        if (path === '/') return location.pathname === '/';
        if (path === '/admin') return location.pathname === '/admin' || location.pathname === '/admin/';
        if (path === '/admin/cameras') return location.pathname === '/admin/cameras';
        return location.pathname.startsWith(path);
    };

    const linkClass = (path) =>
        `sidebar-link ${isActive(path) ? 'sidebar-link-active' : ''}`;

    const handleLogout = async () => {
        await logout();
        navigate('/login');
    };

    const isCustomer = user && user.role !== 'admin';

    const storeLinks = [
        { to: '/', label: 'Home', icon: IconHome },
        { to: '/catalog', label: 'Cameras', icon: IconCamera },
        { to: '/cart', label: 'Cart', icon: IconCart, badge: cartCount },
    ];

    const customerLinks = [
        { to: '/dashboard', label: 'My Dashboard', icon: IconDashboard },
        { to: '/my-orders', label: 'My Orders', icon: IconOrders },
        { to: '/profile', label: 'My Profile', icon: IconUser },
    ];

    return (
        <aside className="fixed inset-y-0 left-0 z-40 w-64 bg-white border-r border-slate-200 flex flex-col">
            <div className="h-16 flex items-center px-5 border-b border-slate-100">
                <Link to="/" className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-lg bg-emerald-600 flex items-center justify-center">
                        <IconShield className="w-5 h-5 text-white" />
                    </div>
                    <div>
                        <span className="font-bold text-slate-900 text-sm leading-tight block">BONFILS</span>
                        <span className="text-[10px] font-semibold text-emerald-600 tracking-widest uppercase">Camera</span>
                    </div>
                </Link>
            </div>

            <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
                {variant === 'store' && (
                    <>
                        <p className="px-3 mb-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Shop</p>
                        {storeLinks.map(({ to, label, icon: Icon, badge }) => (
                            <Link key={to} to={to} className={linkClass(to)}>
                                <Icon />
                                <span className="flex-1">{label}</span>
                                {badge > 0 && (
                                    <span className="bg-emerald-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center">
                                        {badge}
                                    </span>
                                )}
                            </Link>
                        ))}

                        {cartCount > 0 && (
                            <Link to="/checkout" className={linkClass('/checkout')}>
                                <IconOrders />
                                <span>Checkout</span>
                            </Link>
                        )}

                        {isCustomer && (
                            <>
                                <div className="my-4 border-t border-slate-100" />
                                <p className="px-3 mb-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">My Account</p>
                                {customerLinks.map(({ to, label, icon: Icon }) => (
                                    <Link key={to} to={to} className={linkClass(to)}>
                                        <Icon />
                                        <span>{label}</span>
                                    </Link>
                                ))}
                            </>
                        )}

                        {user?.role === 'admin' && (
                            <>
                                <div className="my-4 border-t border-slate-100" />
                                <Link to="/admin" className={`${linkClass('/admin')} border border-emerald-200`}>
                                    <IconDashboard />
                                    <span>Admin Panel</span>
                                </Link>
                            </>
                        )}
                    </>
                )}

                {variant === 'admin' && (
                    <>
                        <Link to="/" className="sidebar-link text-emerald-600 hover:bg-emerald-50 mb-2">
                            <IconStore />
                            <span>Back to Store</span>
                        </Link>
                        <div className="my-2 border-t border-slate-100" />
                        <p className="px-3 mb-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Administration</p>
                        <Link to="/admin" className={linkClass('/admin')}>
                            <IconDashboard />
                            <span>Dashboard</span>
                        </Link>
                        <Link to="/admin/orders" className={linkClass('/admin/orders')}>
                            <IconOrders />
                            <span>Orders & Deliveries</span>
                        </Link>
                        <Link to="/admin/cameras" className={linkClass('/admin/cameras')}>
                            <IconCamera />
                            <span>All Cameras</span>
                        </Link>
                        <Link to="/admin/cameras/add" className={linkClass('/admin/cameras/add')}>
                            <IconCamera />
                            <span>Add Camera</span>
                        </Link>
                        <Link to="/admin/customers" className={linkClass('/admin/customers')}>
                            <IconUsers />
                            <span>Customers</span>
                        </Link>
                        <Link to="/admin/categories" className={linkClass('/admin/categories')}>
                            <IconCategory />
                            <span>Categories</span>
                        </Link>
                        <Link to="/admin/inventory" className={linkClass('/admin/inventory')}>
                            <IconAlert />
                            <span>Inventory Alerts</span>
                        </Link>
                        <Link to="/admin/reports" className={linkClass('/admin/reports')}>
                            <IconChart />
                            <span>Reports</span>
                        </Link>
                        <Link to="/admin/profile" className={linkClass('/admin/profile')}>
                            <IconUser />
                            <span>My Profile</span>
                        </Link>
                        <Link to="/admin/settings" className={linkClass('/admin/settings')}>
                            <IconSettings />
                            <span>Settings</span>
                        </Link>
                    </>
                )}
            </nav>

            <div className="p-3 border-t border-slate-100">
                {user ? (
                    <div className="space-y-2">
                        <Link
                            to={user.role === 'admin' ? '/admin/profile' : '/profile'}
                            className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-slate-50 transition-colors"
                        >
                            <div className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm ${user.role === 'admin' ? 'bg-slate-800 text-white' : 'bg-emerald-100 text-emerald-700'}`}>
                                {user.name?.charAt(0).toUpperCase()}
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-semibold text-slate-900 truncate">{user.name}</p>
                                <p className="text-[11px] text-slate-500 capitalize">{user.role === 'admin' ? 'Administrator' : 'Customer'}</p>
                            </div>
                        </Link>
                        <button onClick={handleLogout} className="sidebar-link w-full text-red-600 hover:bg-red-50 hover:text-red-700">
                            <IconLogout />
                            <span>Sign Out</span>
                        </button>
                    </div>
                ) : (
                    <div className="space-y-2">
                        <Link to="/login" className="btn btn-primary w-full text-sm">Sign In</Link>
                        <Link to="/register" className="btn btn-secondary w-full text-sm">Create Account</Link>
                        <Link to="/admin/login" className="block text-center text-[11px] text-slate-400 hover:text-slate-600 pt-1">
                            Admin login →
                        </Link>
                    </div>
                )}
            </div>
        </aside>
    );
};

export default Sidebar;
