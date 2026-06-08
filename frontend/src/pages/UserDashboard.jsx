import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { IconCamera, IconCart, IconOrders, IconUser } from '../components/icons';

const UserDashboard = () => {
    const { user } = useAuth();
    const { cartCount, cartTotal } = useCart();
    const [recentOrders, setRecentOrders] = useState([]);

    useEffect(() => {
        axios.get('/orders/my-orders')
            .then(res => setRecentOrders(res.data.slice(0, 3)))
            .catch(() => {});
    }, []);

    const quickActions = [
        { to: '/catalog', label: 'Browse Cameras', desc: 'Shop security cameras', icon: IconCamera, color: 'bg-emerald-100 text-emerald-700' },
        { to: '/cart', label: 'My Cart', desc: cartCount > 0 ? `${cartCount} item(s) — $${cartTotal.toFixed(2)}` : 'Cart is empty', icon: IconCart, color: 'bg-sky-100 text-sky-700' },
        { to: '/my-orders', label: 'My Orders', desc: 'View order history', icon: IconOrders, color: 'bg-violet-100 text-violet-700' },
        { to: '/profile', label: 'My Profile', desc: 'Account settings', icon: IconUser, color: 'bg-amber-100 text-amber-700' },
    ];

    return (
        <div className="space-y-6">
            <div className="card p-6 bg-gradient-to-r from-emerald-600 to-emerald-500 text-white">
                <h2 className="text-2xl font-bold">Welcome, {user?.name?.split(' ')[0]}!</h2>
                <p className="text-emerald-100 mt-1">Your customer panel — browse, checkout, and track deliveries.</p>
                {cartCount > 0 && (
                    <Link to="/checkout" className="btn bg-white text-emerald-700 hover:bg-emerald-50 mt-4 text-sm">
                        Proceed to Checkout (${cartTotal.toFixed(2)})
                    </Link>
                )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {quickActions.map(({ to, label, desc, icon: Icon, color }) => (
                    <Link key={to} to={to} className="card p-5 hover:shadow-md hover:border-emerald-200 transition-all group">
                        <div className={`w-11 h-11 rounded-xl ${color} flex items-center justify-center mb-3`}>
                            <Icon className="w-5 h-5" />
                        </div>
                        <h4 className="font-semibold text-slate-900 group-hover:text-emerald-700">{label}</h4>
                        <p className="text-sm text-slate-500 mt-1">{desc}</p>
                    </Link>
                ))}
            </div>

            <div className="card">
                <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                    <h3 className="font-semibold text-slate-900">Recent Orders</h3>
                    <Link to="/my-orders" className="text-sm text-emerald-600 hover:text-emerald-700 font-medium">View all</Link>
                </div>
                {recentOrders.length === 0 ? (
                    <div className="p-8 text-center text-slate-500">
                        <p>No orders yet. Add products to your cart and checkout when ready.</p>
                        <Link to="/catalog" className="btn btn-primary mt-4 text-sm">Start Shopping</Link>
                    </div>
                ) : (
                    <div className="divide-y divide-slate-100">
                        {recentOrders.map(order => (
                            <div key={order.order_id} className="px-5 py-4 flex items-center justify-between">
                                <div>
                                    <p className="font-semibold text-slate-900">Order #{order.order_id}</p>
                                    <p className="text-xs text-slate-500">{new Date(order.order_date).toLocaleDateString()}</p>
                                </div>
                                <div className="text-right">
                                    <p className="font-bold text-slate-900">${order.total_amount}</p>
                                    <p className="text-xs text-slate-500 capitalize">{order.status.toLowerCase()}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default UserDashboard;
