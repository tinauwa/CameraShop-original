import { useState, useEffect } from 'react';
import axios from 'axios';
import PrintBusinessReport from '../components/PrintBusinessReport';
import { IconRefresh } from '../components/icons';
import { HiPrinter } from 'react-icons/hi2';

const AdminReports = () => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        axios.get('/admin/stats')
            .then(res => setStats(res.data))
            .catch(err => console.error(err))
            .finally(() => setLoading(false));
    }, []);

    const handlePrint = () => window.print();

    if (loading) return <div className="text-center py-16 text-slate-500">Loading reports...</div>;
    if (!stats) return <div className="card p-8 text-center text-slate-500">Failed to load reports.</div>;

    const { orders, cameras, customers, monthlyRevenue } = stats;
    const avgOrderValue = orders.total_orders > 0
        ? (Number(orders.total_revenue) / Number(orders.total_orders)).toFixed(2)
        : '0.00';

    return (
        <>
            {/* Screen view — hidden when printing */}
            <div className="print-hidden space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <h2 className="page-header">Reports & Analytics</h2>
                        <p className="page-subtitle">Business performance insights and metrics</p>
                    </div>
                    <div className="flex gap-2">
                        <button onClick={() => window.location.reload()} className="btn btn-secondary text-sm">
                            <IconRefresh className="w-4 h-4 mr-1.5" />
                            Refresh
                        </button>
                        <button onClick={handlePrint} className="btn btn-primary text-sm">
                            <HiPrinter className="w-4 h-4 mr-1.5" />
                            Print Report
                        </button>
                    </div>
                </div>

                <div className="card p-4 bg-emerald-50 border-emerald-100 flex items-center justify-between gap-4">
                    <div>
                        <p className="font-semibold text-emerald-900">Professional PDF-ready report</p>
                        <p className="text-sm text-emerald-700">Click Print Report for a formatted document — not a screenshot of this page.</p>
                    </div>
                    <button onClick={handlePrint} className="btn btn-primary text-sm whitespace-nowrap">
                        <HiPrinter className="w-4 h-4 mr-1.5" />
                        Print
                    </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {[
                        { label: 'Total Revenue', value: `$${Number(orders.total_revenue).toLocaleString()}` },
                        { label: 'Avg. Order Value', value: `$${avgOrderValue}` },
                        { label: 'Customers', value: customers.total_customers },
                        { label: 'Inventory', value: `${cameras.total_stock} units` },
                    ].map(item => (
                        <div key={item.label} className="stat-card">
                            <p className="text-sm text-slate-500">{item.label}</p>
                            <p className="text-2xl font-bold text-slate-900 mt-1">{item.value}</p>
                        </div>
                    ))}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="card p-6">
                        <h3 className="font-semibold text-slate-900 mb-4">Order Summary</h3>
                        <div className="space-y-3">
                            {[
                                { label: 'Total Orders', value: orders.total_orders },
                                { label: 'Pending', value: orders.pending_orders },
                                { label: 'Approved', value: orders.approved_orders },
                                { label: 'Delivered', value: orders.delivered_orders },
                                { label: 'Denied', value: orders.denied_orders },
                            ].map(row => (
                                <div key={row.label} className="flex justify-between py-2 border-b border-slate-100 last:border-0">
                                    <span className="text-slate-600">{row.label}</span>
                                    <span className="font-semibold text-slate-900">{row.value}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="card p-6">
                        <h3 className="font-semibold text-slate-900 mb-4">Product Summary</h3>
                        <div className="space-y-3">
                            {[
                                { label: 'Active Products', value: cameras.total_cameras },
                                { label: 'Total Stock Units', value: cameras.total_stock },
                                { label: 'Low Stock Items', value: cameras.low_stock_count },
                                { label: 'Unique Customers', value: customers.total_customers },
                            ].map(row => (
                                <div key={row.label} className="flex justify-between py-2 border-b border-slate-100 last:border-0">
                                    <span className="text-slate-600">{row.label}</span>
                                    <span className="font-semibold text-slate-900">{row.value}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {monthlyRevenue.length > 0 && (
                    <div className="card p-6">
                        <h3 className="font-semibold text-slate-900 mb-4">Monthly Revenue Breakdown</h3>
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="text-left text-xs font-semibold text-slate-500 uppercase">
                                        <th className="pb-3">Month</th>
                                        <th className="pb-3">Orders</th>
                                        <th className="pb-3">Revenue</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {monthlyRevenue.map(m => (
                                        <tr key={m.month}>
                                            <td className="py-3 font-medium">{m.month}</td>
                                            <td className="py-3">{m.order_count}</td>
                                            <td className="py-3 font-semibold text-emerald-700">${Number(m.revenue).toLocaleString()}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>

            {/* Print-only professional report */}
            <div className="print-only">
                <PrintBusinessReport stats={stats} />
            </div>
        </>
    );
};

export default AdminReports;
