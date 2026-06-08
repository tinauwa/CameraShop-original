const express = require('express');
const router = express.Router();
const { promise: db } = require('../db');

const isAdmin = (req, res, next) => {
    if (req.session.role === 'admin') {
        next();
    } else {
        res.status(403).json({ message: 'Admin access required' });
    }
};

router.get('/stats', isAdmin, async (req, res) => {
    try {
        const [[orderStats]] = await db.query(`
            SELECT 
                COUNT(*) as total_orders,
                COALESCE(SUM(total_amount), 0) as total_revenue,
                SUM(CASE WHEN status = 'PENDING' THEN 1 ELSE 0 END) as pending_orders,
                SUM(CASE WHEN status = 'APPROVED' THEN 1 ELSE 0 END) as approved_orders,
                SUM(CASE WHEN status IN ('APPROVED', 'PREPARING', 'SHIPPED') THEN 1 ELSE 0 END) as to_deliver,
                SUM(CASE WHEN status = 'DELIVERED' THEN 1 ELSE 0 END) as delivered_orders,
                SUM(CASE WHEN status = 'DENIED' THEN 1 ELSE 0 END) as denied_orders
            FROM orders
        `);

        const [[cameraStats]] = await db.query(`
            SELECT 
                COUNT(*) as total_cameras,
                COALESCE(SUM(stock), 0) as total_stock,
                SUM(CASE WHEN stock <= 5 AND status = 'active' THEN 1 ELSE 0 END) as low_stock_count
            FROM cameras WHERE status = 'active'
        `);

        const [[customerStats]] = await db.query(`
            SELECT COUNT(DISTINCT email) as total_customers FROM orders
        `);

        const [[userStats]] = await db.query(`
            SELECT COUNT(*) as total_users FROM users
        `);

        const [recentOrders] = await db.query(`
            SELECT order_id, first_name, last_name, email, total_amount, status, order_date, location, phone_number, service_type
            FROM orders ORDER BY order_date DESC LIMIT 8
        `);

        const [ordersToDeliver] = await db.query(`
            SELECT order_id, first_name, last_name, email, total_amount, status, order_date, location, phone_number, service_type
            FROM orders
            WHERE status IN ('PENDING', 'APPROVED', 'PREPARING', 'SHIPPED')
            ORDER BY 
                CASE status WHEN 'PENDING' THEN 1 WHEN 'APPROVED' THEN 2 WHEN 'PREPARING' THEN 3 ELSE 4 END,
                order_date ASC
            LIMIT 10
        `);

        const [lowStockCameras] = await db.query(`
            SELECT camera_id, name, brand, stock, price
            FROM cameras WHERE status = 'active' AND stock <= 5
            ORDER BY stock ASC LIMIT 6
        `);

        const [monthlyRevenue] = await db.query(`
            SELECT DATE_FORMAT(order_date, '%Y-%m') as month,
                   COUNT(*) as order_count,
                   COALESCE(SUM(total_amount), 0) as revenue
            FROM orders
            WHERE order_date >= DATE_SUB(NOW(), INTERVAL 6 MONTH)
            GROUP BY DATE_FORMAT(order_date, '%Y-%m')
            ORDER BY month ASC
        `);

        res.json({
            orders: orderStats,
            cameras: cameraStats,
            customers: customerStats,
            users: userStats,
            recentOrders,
            ordersToDeliver,
            lowStockCameras,
            monthlyRevenue,
        });
    } catch (error) {
        console.error('Admin stats error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

router.get('/customers', isAdmin, async (req, res) => {
    try {
        const [customers] = await db.query(`
            SELECT 
                email,
                MAX(CONCAT(first_name, ' ', last_name)) as name,
                MAX(phone_number) as phone,
                MAX(location) as location,
                COUNT(*) as order_count,
                COALESCE(SUM(total_amount), 0) as total_spent,
                MAX(order_date) as last_order_date
            FROM orders
            GROUP BY email
            ORDER BY last_order_date DESC
        `);
        res.json(customers);
    } catch (error) {
        console.error('Customers fetch error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
