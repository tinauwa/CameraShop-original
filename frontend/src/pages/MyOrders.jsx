import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { IconOrders, IconCamera } from '../components/icons';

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

const MyOrders = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        axios.get('/orders/my-orders')
            .then(res => setOrders(res.data))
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

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h2 className="page-header">My Orders</h2>
                    <p className="page-subtitle">Track your checkout history and delivery status</p>
                </div>
                <Link to="/catalog" className="btn btn-primary text-sm">
                    <IconCamera className="w-4 h-4 mr-1.5" />
                    Shop More
                </Link>
            </div>

            {orders.length === 0 ? (
                <div className="card p-16 text-center">
                    <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-4">
                        <IconOrders className="w-8 h-8 text-slate-400" />
                    </div>
                    <h3 className="font-semibold text-slate-900 text-lg">No orders yet</h3>
                    <p className="text-slate-500 mt-1">Add cameras to your cart and checkout to place your first order.</p>
                    <Link to="/catalog" className="btn btn-primary mt-6">Browse Cameras</Link>
                </div>
            ) : (
                <div className="space-y-4">
                    {orders.map(order => (
                        <div key={order.order_id} className="card p-5">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                <div>
                                    <p className="font-bold text-emerald-600">Order #{order.order_id}</p>
                                    <p className="text-sm text-slate-500 mt-0.5">
                                        {new Date(order.order_date).toLocaleDateString('en-US', {
                                            year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit'
                                        })}
                                    </p>
                                </div>
                                <div className="flex items-center gap-3">
                                    <span className={`badge ${statusClass(order.status)}`}>{order.status}</span>
                                    <span className="font-bold text-slate-900 text-lg">${order.total_amount}</span>
                                </div>
                            </div>
                            <div className="mt-4 pt-4 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-slate-600">
                                <p><span className="font-medium text-slate-800">Delivery:</span> {order.location}</p>
                                <p><span className="font-medium text-slate-800">Phone:</span> {order.phone_number}</p>
                                {order.service_type === 'installation' && (
                                    <p className="sm:col-span-2">
                                        <span className="badge bg-violet-100 text-violet-700">Buy & Installation</span>
                                    </p>
                                )}
                                {order.status === 'DENIED' && order.denial_reason && (
                                    <p className="sm:col-span-2 text-red-600">
                                        <span className="font-medium">Reason:</span> {order.denial_reason}
                                    </p>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default MyOrders;
