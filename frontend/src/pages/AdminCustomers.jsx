import { useState, useEffect } from 'react';
import axios from 'axios';

const AdminCustomers = () => {
    const [customers, setCustomers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');

    useEffect(() => {
        axios.get('/admin/customers')
            .then(res => setCustomers(res.data))
            .catch(err => console.error(err))
            .finally(() => setLoading(false));
    }, []);

    const filtered = customers.filter(c =>
        c.name?.toLowerCase().includes(search.toLowerCase()) ||
        c.email?.toLowerCase().includes(search.toLowerCase())
    );

    if (loading) return <div className="text-center py-16 text-slate-500">Loading customers...</div>;

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h2 className="page-header">Customers</h2>
                    <p className="page-subtitle">{customers.length} unique customers from order history</p>
                </div>
                <input
                    type="search"
                    placeholder="Search by name or email..."
                    className="input max-w-xs"
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                />
            </div>

            <div className="card overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="bg-slate-50 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                                <th className="px-5 py-3">Customer</th>
                                <th className="px-5 py-3">Contact</th>
                                <th className="px-5 py-3">Orders</th>
                                <th className="px-5 py-3">Total Spent</th>
                                <th className="px-5 py-3">Last Order</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {filtered.length === 0 ? (
                                <tr><td colSpan="5" className="px-5 py-16 text-center text-slate-400">No customers found</td></tr>
                            ) : filtered.map(customer => (
                                <tr key={customer.email} className="hover:bg-slate-50">
                                    <td className="px-5 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-9 h-9 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-sm">
                                                {customer.name?.charAt(0).toUpperCase()}
                                            </div>
                                            <div>
                                                <p className="font-semibold text-slate-900">{customer.name}</p>
                                                <p className="text-xs text-slate-400">{customer.email}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-5 py-4">
                                        <p className="text-slate-700">{customer.phone || '—'}</p>
                                        <p className="text-xs text-slate-400 truncate max-w-[200px]">{customer.location || '—'}</p>
                                    </td>
                                    <td className="px-5 py-4">
                                        <span className="badge badge-info">{customer.order_count} orders</span>
                                    </td>
                                    <td className="px-5 py-4 font-semibold text-slate-900">
                                        ${Number(customer.total_spent).toLocaleString()}
                                    </td>
                                    <td className="px-5 py-4 text-slate-500">
                                        {customer.last_order_date
                                            ? new Date(customer.last_order_date).toLocaleDateString()
                                            : '—'}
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

export default AdminCustomers;
