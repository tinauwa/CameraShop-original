const express = require('express');
const router = express.Router();
const { promise: db } = require('../db');

// Get all categories
router.get('/', async (req, res) => {
    try {
        const [categories] = await db.query('SELECT * FROM categories');
        res.json(categories);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Add category (Admin only)
router.post('/', async (req, res) => {
    if (req.session.role !== 'admin') {
        return res.status(403).json({ message: 'Admin access required' });
    }
    const { name, description } = req.body;
    try {
        await db.query('INSERT INTO categories (name, description) VALUES (?, ?)', [name, description]);
        res.status(201).json({ message: 'Category added successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
