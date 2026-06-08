import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { IconAlert } from '../components/icons';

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

const AdminOverview = () => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        axios.get('/admin/stats')
            .then(res => setStats(res.data))
            .catch(err => console.error(err))
            .finally(() => setLoading(false));
    }, []);

    if (loading) {
        return (
            <div className="flex items-center justify-center py-20">
                <div className="w-8 h-8 border-3 border-emerald-600 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    if (!stats) {
        return <div className="card p-8 text-center text-slate-500">Failed to load dashboard data.</div>;
    }

    const { orders, cameras, customers, users, recentOrders, ordersToDeliver, lowStockCameras, monthlyRevenue } = stats;
    const maxRevenue = Math.max(...monthlyRevenue.map(m => Number(m.revenue)), 1);

    const statCards = [
        { label: 'Total Revenue', value: `$${Number(orders.total_revenue).toLocaleString()}`, sub: 'All time earnings', color: 'from-emerald-500 to-emerald-600', link: '/admin/reports' },
        { label: 'Checkouts & Orders', value: orders.total_orders, sub: `${orders.pending_orders} pending · ${orders.to_deliver || 0} to deliver`, color: 'from-sky-500 to-sky-600', link: '/admin/orders' },
        { label: 'Products', value: cameras.total_cameras, sub: `${cameras.total_stock} units in stock`, color: 'from-violet-500 to-violet-600', link: '/admin/cameras' },
        { label: 'Customers', value: customers.total_customers, sub: `${users.total_users} registered users`, color: 'from-amber-500 to-amber-600', link: '/admin/customers' },
    ];

    const orderBreakdown = [
        { label: 'Pending', count: orders.pending_orders, color: 'bg-amber-500' },
        { label: 'Approved', count: orders.approved_orders, color: 'bg-emerald-500' },
        { label: 'Delivered', count: orders.delivered_orders, color: 'bg-slate-400' },
        { label: 'Denied', count: orders.denied_orders, color: 'bg-red-500' },
    ];

    const totalBreakdown = orderBreakdown.reduce((s, o) => s + Number(o.count), 0) || 1;

    return (
        <div className="space-y-6">
            <div>
                <h2 className="page-header">Dashboard Overview</h2>
                <p className="page-subtitle">Real-time snapshot of your camera store performance</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                {statCards.map(card => (
                    <Link key={card.label} to={card.link} className="card overflow-hidden hover:shadow-md transition-shadow group">
                        <div className={`h-1 bg-gradient-to-r ${card.color}`} />
                        <div className="p-5">
                            <p className="text-sm font-medium text-slate-500">{card.label}</p>
                            <p className="text-3xl font-bold text-slate-900 mt-1 group-hover:text-emerald-700 transition-colors">{card.value}</p>
                            <p className="text-xs text-slate-400 mt-1">{card.sub}</p>
                        </div>
                    </Link>
                ))}
            </div>

            {(ordersToDeliver?.length > 0 || Number(orders.pending_orders) > 0) && (
                <div className="card overflow-hidden border-emerald-200">
                    <div className="px-5 py-4 bg-emerald-50 border-b border-emerald-100 flex items-center justify-between">
                        <div>
                            <h3 className="font-semibold text-emerald-900">Orders to Process & Deliver</h3>
                            <p className="text-sm text-emerald-700">{ordersToDeliver?.length || 0} orders need your attention</p>
                        </div>
                        <Link to="/admin/orders" className="btn btn-primary text-sm">Manage All Orders</Link>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="text-left text-xs font-semibold text-slate-500 uppercase bg-slate-50">
                                    <th className="px-5 py-3">Order</th>
                                    <th className="px-5 py-3">Customer</th>
                                    <th className="px-5 py-3">Delivery Address</th>
                                    <th className="px-5 py-3">Amount</th>
                                    <th className="px-5 py-3">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {ordersToDeliver?.map(order => (
                                    <tr key={order.order_id} className="hover:bg-slate-50">
                                        <td className="px-5 py-3 font-semibold text-emerald-600">#{order.order_id}</td>
                                        <td className="px-5 py-3">
                                            <p className="font-medium">{order.first_name} {order.last_name}</p>
                                            <p className="text-xs text-slate-400">{order.phone_number}</p>
                                        </td>
                                        <td className="px-5 py-3 text-slate-600 max-w-[200px] truncate">{order.location}</td>
                                        <td className="px-5 py-3 font-semibold">${order.total_amount}</td>
                                        <td className="px-5 py-3">
                                            <span className={`badge ${statusBadge(order.status)}`}>{order.status}</span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {Number(cameras.low_stock_count) > 0 && (
                <div className="card p-4 border-amber-200 bg-amber-50 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center text-amber-600">
                            <IconAlert className="w-5 h-5" />
                        </div>
                        <div>
                            <p className="font-semibold text-amber-900">{cameras.low_stock_count} products low on stock</p>
                            <p className="text-sm text-amber-700">Items with 5 or fewer units remaining</p>
                        </div>
                    </div>
                    <Link to="/admin/inventory" className="btn btn-primary text-sm">View Alerts</Link>
                </div>
            )}

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                <div className="xl:col-span-2 card">
                    <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                        <h3 className="font-semibold text-slate-900">Recent Orders</h3>
                        <Link to="/admin/orders" className="text-sm text-emerald-600 hover:text-emerald-700 font-medium">View all</Link>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                                    <th className="px-5 py-3">Order</th>
                                    <th className="px-5 py-3">Customer</th>
                                    <th className="px-5 py-3">Amount</th>
                                    <th className="px-5 py-3">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {recentOrders.length === 0 ? (
                                    <tr><td colSpan="4" className="px-5 py-10 text-center text-slate-400">No orders yet</td></tr>
                                ) : recentOrders.map(order => (
                                    <tr key={order.order_id} className="hover:bg-slate-50">
                                        <td className="px-5 py-3 font-semibold text-emerald-600">#{order.order_id}</td>
                                        <td className="px-5 py-3">
                                            <p className="font-medium text-slate-900">{order.first_name} {order.last_name}</p>
                                            <p className="text-xs text-slate-400">{order.email}</p>
                                        </td>
                                        <td className="px-5 py-3 font-semibold">${order.total_amount}</td>
                                        <td className="px-5 py-3">
                                            <span className={`badge ${statusBadge(order.status)}`}>{order.status}</span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                <div className="space-y-6">
                    <div className="card p-5">
                        <h3 className="font-semibold text-slate-900 mb-4">Order Status</h3>
                        <div className="space-y-3">
                            {orderBreakdown.map(item => (
                                <div key={item.label}>
                                    <div className="flex justify-between text-sm mb-1">
                                        <span className="text-slate-600">{item.label}</span>
                                        <span className="font-semibold">{item.count}</span>
                                    </div>
                                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                                        <div
                                            className={`h-full ${item.color} rounded-full transition-all`}
                                            style={{ width: `${(Number(item.count) / totalBreakdown) * 100}%` }}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {lowStockCameras.length > 0 && (
                        <div className="card p-5">
                            <h3 className="font-semibold text-slate-900 mb-4">Low Stock</h3>
                            <div className="space-y-3">
                                {lowStockCameras.map(cam => (
                                    <div key={cam.camera_id} className="flex justify-between items-center text-sm">
                                        <div>
                                            <p className="font-medium text-slate-800 truncate max-w-[160px]">{cam.name}</p>
                                            <p className="text-xs text-slate-400">{cam.brand}</p>
                                        </div>
                                        <span className={`badge ${cam.stock === 0 ? 'badge-danger' : 'badge-warning'}`}>
                                            {cam.stock} left
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {monthlyRevenue.length > 0 && (
                <div className="card p-5">
                    <h3 className="font-semibold text-slate-900 mb-6">Revenue (Last 6 Months)</h3>
                    <div className="flex items-end gap-3 h-40">
                        {monthlyRevenue.map(month => (
                            <div key={month.month} className="flex-1 flex flex-col items-center gap-2">
                                <span className="text-xs font-semibold text-slate-600">${Number(month.revenue).toLocaleString()}</span>
                                <div
                                    className="w-full bg-emerald-500 rounded-t-md transition-all hover:bg-emerald-600"
                                    style={{ height: `${(Number(month.revenue) / maxRevenue) * 100}%`, minHeight: '4px' }}
                                />
                                <span className="text-[10px] text-slate-400 font-medium">{month.month.slice(5)}</span>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                    { to: '/admin/cameras/add', label: 'Add Camera' },
                    { to: '/admin/orders', label: 'Review Orders' },
                    { to: '/admin/customers', label: 'View Customers' },
                    { to: '/admin/categories', label: 'Categories' },
                ].map(action => (
                    <Link key={action.to} to={action.to} className="card p-4 text-center hover:border-emerald-300 hover:shadow-sm transition-all">
                        <span className="text-sm font-semibold text-emerald-700">{action.label}</span>
                    </Link>
                ))}
            </div>
        </div>
    );
};

export default AdminOverview;
