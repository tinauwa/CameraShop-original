import { useState, useEffect } from 'react';
import axios from 'axios';
import { IconRefresh } from '../components/icons';

const statusClass = (status) => {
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

const FILTERS = [
    { id: 'all', label: 'All Orders' },
    { id: 'pending', label: 'Pending Review' },
    { id: 'deliver', label: 'To Deliver' },
    { id: 'delivered', label: 'Delivered' },
];

const AdminOrderList = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [filter, setFilter] = useState('all');

    useEffect(() => { fetchOrders(); }, []);

    const fetchOrders = async () => {
        setLoading(true);
        try {
            const res = await axios.get('/orders/all');
            setOrders(res.data);
            setError('');
        } catch {
            setError('Failed to fetch orders. Please check your admin privileges.');
        } finally {
            setLoading(false);
        }
    };

    const handleUpdateStatus = async (id, status) => {
        let reason = null;
        if (status === 'DENIED') {
            reason = prompt('Please enter the reason for rejection:');
            if (reason === null) return;
        }
        try {
            await axios.put(`/orders/${id}/status`, { status, denial_reason: reason });
            fetchOrders();
        } catch {
            alert('Failed to update order status');
        }
    };

    const filtered = orders.filter(order => {
        if (filter === 'pending') return order.status === 'PENDING';
        if (filter === 'deliver') return ['APPROVED', 'PREPARING', 'SHIPPED'].includes(order.status);
        if (filter === 'delivered') return order.status === 'DELIVERED';
        return true;
    });

    const counts = {
        pending: orders.filter(o => o.status === 'PENDING').length,
        deliver: orders.filter(o => ['APPROVED', 'PREPARING', 'SHIPPED'].includes(o.status)).length,
    };

    if (loading) return <div className="text-center py-16 text-slate-500">Loading orders...</div>;

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h2 className="page-header">Orders & Deliveries</h2>
                    <p className="page-subtitle">
                        {orders.length} total checkouts · {counts.pending} pending · {counts.deliver} awaiting delivery
                    </p>
                </div>
                <button onClick={fetchOrders} className="btn btn-secondary text-sm">
                    <IconRefresh className="w-4 h-4 mr-1.5" />
                    Refresh
                </button>
            </div>

            <div className="flex flex-wrap gap-2">
                {FILTERS.map(f => (
                    <button
                        key={f.id}
                        onClick={() => setFilter(f.id)}
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                            filter === f.id
                                ? 'bg-emerald-600 text-white'
                                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                    >
                        {f.label}
                        {f.id === 'pending' && counts.pending > 0 && ` (${counts.pending})`}
                        {f.id === 'deliver' && counts.deliver > 0 && ` (${counts.deliver})`}
                    </button>
                ))}
            </div>

            {error && (
                <div className="p-4 bg-red-50 text-red-700 rounded-lg border border-red-100 text-sm">{error}</div>
            )}

            <div className="card overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="bg-slate-50 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                                <th className="px-5 py-3">Order ID</th>
                                <th className="px-5 py-3">Customer</th>
                                <th className="px-5 py-3">Delivery</th>
                                <th className="px-5 py-3">Status</th>
                                <th className="px-5 py-3">Total</th>
                                <th className="px-5 py-3 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {filtered.length === 0 ? (
                                <tr><td colSpan="6" className="px-5 py-16 text-center text-slate-400">No orders in this category.</td></tr>
                            ) : filtered.map((order) => (
                                <tr key={order.order_id} className="hover:bg-emerald-50/30 transition-colors">
                                    <td className="px-5 py-4 font-semibold text-emerald-600">#{order.order_id}</td>
                                    <td className="px-5 py-4">
                                        <p className="font-semibold text-slate-900">{order.first_name} {order.last_name}</p>
                                        <p className="text-xs text-slate-500">{order.email}</p>
                                        <p className="text-[11px] text-slate-400 mt-0.5">{order.phone_number}</p>
                                    </td>
                                    <td className="px-5 py-4 text-slate-600 max-w-[180px]">
                                        <p className="truncate">{order.location}</p>
                                    </td>
                                    <td className="px-5 py-4">
                                        <div className="flex flex-col gap-1">
                                            <span className={`badge ${statusClass(order.status)}`}>{order.status}</span>
                                            {order.service_type === 'installation' && (
                                                <span className="badge bg-violet-100 text-violet-700">Installation</span>
                                            )}
                                        </div>
                                    </td>
                                    <td className="px-5 py-4 font-semibold text-slate-900">${order.total_amount}</td>
                                    <td className="px-5 py-4 text-right space-x-1">
                                        {order.status === 'PENDING' && (
                                            <>
                                                <button onClick={() => handleUpdateStatus(order.order_id, 'APPROVED')} className="btn btn-primary text-xs py-1.5 px-3">Approve</button>
                                                <button onClick={() => handleUpdateStatus(order.order_id, 'DENIED')} className="btn btn-secondary text-xs py-1.5 px-3 text-red-600 border-red-200">Reject</button>
                                            </>
                                        )}
                                        {order.status === 'APPROVED' && (
                                            <>
                                                <button onClick={() => handleUpdateStatus(order.order_id, 'PREPARING')} className="btn btn-secondary text-xs py-1.5 px-2">Prepare</button>
                                                <button onClick={() => handleUpdateStatus(order.order_id, 'DELIVERED')} className="btn btn-primary text-xs py-1.5 px-2">Delivered</button>
                                            </>
                                        )}
                                        {order.status === 'PREPARING' && (
                                            <button onClick={() => handleUpdateStatus(order.order_id, 'SHIPPED')} className="btn btn-secondary text-xs py-1.5 px-2">Ship</button>
                                        )}
                                        {order.status === 'SHIPPED' && (
                                            <button onClick={() => handleUpdateStatus(order.order_id, 'DELIVERED')} className="btn btn-primary text-xs py-1.5 px-2">Delivered</button>
                                        )}
                                        {order.status === 'DELIVERED' && (
                                            <span className="text-slate-400 text-xs">Completed</span>
                                        )}
                                        {order.status === 'DENIED' && (
                                            <span className="text-red-400 text-xs">Rejected</span>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default AdminOrderList;
