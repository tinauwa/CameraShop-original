import { useAuth } from '../context/AuthContext';

const formatDate = (d) => d.toLocaleDateString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
});

const formatShortDate = (d) => d.toLocaleDateString('en-US', {
    year: 'numeric', month: 'short', day: 'numeric',
});

const ReportTable = ({ title, columns, rows }) => (
    <div className="print-section">
        <h3 className="print-section-title">{title}</h3>
        <table className="print-table">
            <thead>
                <tr>
                    {columns.map(col => (
                        <th key={col.key} style={col.width ? { width: col.width } : undefined}>{col.label}</th>
                    ))}
                </tr>
            </thead>
            <tbody>
                {rows.length === 0 ? (
                    <tr><td colSpan={columns.length} className="print-empty">No data available</td></tr>
                ) : rows.map((row, i) => (
                    <tr key={i}>
                        {columns.map(col => (
                            <td key={col.key}>{col.render ? col.render(row) : row[col.key]}</td>
                        ))}
                    </tr>
                ))}
            </tbody>
        </table>
    </div>
);

const PrintBusinessReport = ({ stats }) => {
    const { user } = useAuth();
    const generatedAt = new Date();
    const { orders, cameras, customers, users, monthlyRevenue, recentOrders, lowStockCameras } = stats;

    const avgOrderValue = orders.total_orders > 0
        ? (Number(orders.total_revenue) / Number(orders.total_orders)).toFixed(2)
        : '0.00';

    const kpis = [
        { label: 'Total Revenue', value: `$${Number(orders.total_revenue).toLocaleString(undefined, { minimumFractionDigits: 2 })}` },
        { label: 'Total Orders', value: orders.total_orders },
        { label: 'Avg. Order Value', value: `$${avgOrderValue}` },
        { label: 'Customers', value: customers.total_customers },
        { label: 'Active Products', value: cameras.total_cameras },
        { label: 'Stock Units', value: cameras.total_stock },
    ];

    return (
        <div className="print-report-document">
            {/* Header */}
            <header className="print-report-header">
                <div className="print-report-brand">
                    <div className="print-report-logo">BC</div>
                    <div>
                        <h1 className="print-report-company">BONFILS CAMERA</h1>
                        <p className="print-report-tagline">Security Solutions — Rwanda</p>
                    </div>
                </div>
                <div className="print-report-meta">
                    <p className="print-report-doc-type">Business Performance Report</p>
                    <p>Generated: {formatDate(generatedAt)}</p>
                    <p>Prepared by: {user?.name || 'Administrator'}</p>
                    <p>Report ID: RPT-{generatedAt.getTime().toString(36).toUpperCase()}</p>
                </div>
            </header>

            <div className="print-report-divider" />

            {/* KPI Summary */}
            <section className="print-section">
                <h3 className="print-section-title">Executive Summary</h3>
                <div className="print-kpi-grid">
                    {kpis.map(kpi => (
                        <div key={kpi.label} className="print-kpi-card">
                            <span className="print-kpi-label">{kpi.label}</span>
                            <span className="print-kpi-value">{kpi.value}</span>
                        </div>
                    ))}
                </div>
            </section>

            <div className="print-two-col">
                <ReportTable
                    title="Order Status Breakdown"
                    columns={[
                        { key: 'label', label: 'Status' },
                        { key: 'value', label: 'Count', width: '80px' },
                        { key: 'pct', label: '%', width: '60px' },
                    ]}
                    rows={[
                        { label: 'Total Orders', value: orders.total_orders, pct: '100%' },
                        { label: 'Pending', value: orders.pending_orders, pct: pct(orders.pending_orders, orders.total_orders) },
                        { label: 'Approved', value: orders.approved_orders, pct: pct(orders.approved_orders, orders.total_orders) },
                        { label: 'To Deliver', value: orders.to_deliver || 0, pct: pct(orders.to_deliver, orders.total_orders) },
                        { label: 'Delivered', value: orders.delivered_orders, pct: pct(orders.delivered_orders, orders.total_orders) },
                        { label: 'Denied', value: orders.denied_orders, pct: pct(orders.denied_orders, orders.total_orders) },
                    ]}
                />
                <ReportTable
                    title="Inventory Overview"
                    columns={[
                        { key: 'label', label: 'Metric' },
                        { key: 'value', label: 'Value', width: '100px' },
                    ]}
                    rows={[
                        { label: 'Active Products', value: cameras.total_cameras },
                        { label: 'Total Stock Units', value: cameras.total_stock },
                        { label: 'Low Stock Alerts', value: cameras.low_stock_count },
                        { label: 'Unique Customers', value: customers.total_customers },
                        { label: 'Registered Users', value: users.total_users },
                    ]}
                />
            </div>

            {monthlyRevenue?.length > 0 && (
                <ReportTable
                    title="Monthly Revenue (Last 6 Months)"
                    columns={[
                        { key: 'month', label: 'Month' },
                        { key: 'order_count', label: 'Orders', width: '80px' },
                        { key: 'revenue', label: 'Revenue', width: '120px', render: r => `$${Number(r.revenue).toLocaleString(undefined, { minimumFractionDigits: 2 })}` },
                    ]}
                    rows={monthlyRevenue}
                />
            )}

            {recentOrders?.length > 0 && (
                <ReportTable
                    title="Recent Orders"
                    columns={[
                        { key: 'order_id', label: '#', width: '40px', render: r => `#${r.order_id}` },
                        { key: 'customer', label: 'Customer', render: r => `${r.first_name} ${r.last_name}` },
                        { key: 'email', label: 'Email' },
                        { key: 'status', label: 'Status', width: '80px' },
                        { key: 'total', label: 'Amount', width: '80px', render: r => `$${r.total_amount}` },
                        { key: 'date', label: 'Date', width: '90px', render: r => formatShortDate(new Date(r.order_date)) },
                    ]}
                    rows={recentOrders}
                />
            )}

            {lowStockCameras?.length > 0 && (
                <ReportTable
                    title="Low Stock Alert"
                    columns={[
                        { key: 'name', label: 'Product' },
                        { key: 'brand', label: 'Brand', width: '100px' },
                        { key: 'stock', label: 'Stock', width: '60px' },
                        { key: 'price', label: 'Price', width: '80px', render: r => `$${r.price}` },
                    ]}
                    rows={lowStockCameras}
                />
            )}

            <footer className="print-report-footer">
                <div>
                    <p className="print-footer-bold">Bonfils Camera Store</p>
                    <p>Phone / WhatsApp: 0795708460</p>
                </div>
                <div className="print-footer-right">
                    <p>Confidential — Internal use only</p>
                    <p>Page 1 of 1 · {formatShortDate(generatedAt)}</p>
                </div>
            </footer>
        </div>
    );
};

const pct = (part, total) => {
    if (!total || Number(total) === 0) return '0%';
    return `${Math.round((Number(part) / Number(total)) * 100)}%`;
};

export default PrintBusinessReport;
