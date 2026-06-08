const express = require('express');
const router = express.Router();
const { promise: db, pool } = require('../db');

// Middleware to check if user is admin
const isAdmin = (req, res, next) => {
    if (req.session.role === 'admin') {
        next();
    } else {
        res.status(403).json({ message: 'Admin access required' });
    }
};

// Get all orders (Admin only)
router.get('/all', isAdmin, async (req, res) => {
    try {
        const [orders] = await db.query(`
            SELECT * FROM orders 
            ORDER BY order_date DESC
        `);
        res.json(orders);
    } catch (error) {
        console.error('Error fetching all orders:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Get user orders (For logged in admins to see their own if any, though customers are guests now)
router.get('/my-orders', async (req, res) => {
    if (!req.session.userId) return res.status(401).json({ message: 'Unauthorized' });
    try {
        const [orders] = await db.query(`
            SELECT * FROM orders 
            WHERE user_id = ? OR email = (SELECT email FROM users WHERE user_id = ?)
            ORDER BY order_date DESC
        `, [req.session.userId, req.session.userId]);
        res.json(orders);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Update order status (Admin only: Approve/Deny)
router.put('/:id/status', isAdmin, async (req, res) => {
    const { status, denial_reason } = req.body;
    const orderId = req.params.id;

    if (!['APPROVED', 'DENIED', 'PREPARING', 'SHIPPED', 'DELIVERED'].includes(status)) {
        return res.status(400).json({ message: 'Invalid status' });
    }

    const connection = await pool.promise().getConnection();
    try {
        await connection.beginTransaction();

        const [current] = await connection.query(
            'SELECT status, user_id, email FROM orders WHERE order_id = ?',
            [orderId]
        );
        if (current.length === 0) {
            await connection.rollback();
            return res.status(404).json({ message: 'Order not found' });
        }

        const previousStatus = current[0].status;
        const order = current[0];

        await connection.query(`
            UPDATE orders 
            SET status = ?, denial_reason = ? 
            WHERE order_id = ?
        `, [status, denial_reason || null, orderId]);

        // Return reserved stock when an order is denied (only on first denial)
        if (status === 'DENIED' && previousStatus !== 'DENIED') {
            const [items] = await connection.query(
                'SELECT camera_id, quantity FROM order_items WHERE order_id = ?',
                [orderId]
            );
            for (const item of items) {
                await connection.query(
                    'UPDATE cameras SET stock = stock + ? WHERE camera_id = ?',
                    [item.quantity, item.camera_id]
                );
            }
        }

        const message = `Your order #${orderId} has been ${status.toLowerCase()}${status === 'DENIED' ? ': ' + denial_reason : ''}.`;

        if (order.user_id) {
            await connection.query(
                'INSERT INTO notifications (user_id, message) VALUES (?, ?)',
                [order.user_id, message]
            );
        }

        console.log(`Notification for ${order.email}: ${message}`);

        await connection.commit();
        res.json({
            message: `Order ${status.toLowerCase()} successfully`,
            stockRestored: status === 'DENIED' && previousStatus !== 'DENIED',
        });
    } catch (error) {
        await connection.rollback();
        console.error('Error updating order status:', error);
        res.status(500).json({ message: 'Server error' });
    } finally {
        connection.release();
    }
});

// Place order (Public/Guest access)
router.post('/', async (req, res) => {
    const { total_amount, first_name, last_name, email, location, phone_number, items, service_type } = req.body;
    
    if (!items || items.length === 0) {
        return res.status(400).json({ message: 'No items in order' });
    }

    const connection = await pool.promise().getConnection();
    try {
        await connection.beginTransaction();

        const userId = req.session.userId || null;

        const [orderResult] = await connection.query(`
            INSERT INTO orders (user_id, first_name, last_name, email, location, phone_number, total_amount, status, service_type)
            VALUES (?, ?, ?, ?, ?, ?, ?, 'PENDING', ?)
        `, [userId, first_name, last_name, email, location, phone_number, total_amount, service_type || 'purchase']);

        const orderId = orderResult.insertId;

        for (const item of items) {
            await connection.query(`
                INSERT INTO order_items (order_id, camera_id, quantity, price)
                VALUES (?, ?, ?, ?)
            `, [orderId, item.camera_id, item.quantity, item.price]);
            
            await connection.query(`
                UPDATE cameras SET stock = stock - ? WHERE camera_id = ?
            `, [item.quantity, item.camera_id]);
        }

        await connection.commit();
        res.status(201).json({ message: 'Order placed successfully', orderId });
    } catch (error) {
        await connection.rollback();
        console.error('Order placement error:', error);
        res.status(500).json({ message: 'Server error during order placement' });
    } finally {
        connection.release();
    }
});

module.exports = router;
