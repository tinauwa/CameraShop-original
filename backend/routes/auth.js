const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const { promise: db } = require('../db');

// Register
router.post('/register', async (req, res) => {
    const { name, email, password } = req.body;
    try {
        const [existingUser] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
        if (existingUser.length > 0) {
            return res.status(400).json({ message: 'User already exists' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        await db.query('INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)', [name, email, hashedPassword, 'customer']);

        res.status(201).json({ message: 'User registered successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Login
router.post('/login', async (req, res) => {
    const { email, password } = req.body;
    try {
        const [users] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
        if (users.length === 0) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        const user = users[0];
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        req.session.userId = user.user_id;
        req.session.role = user.role;
        req.session.name = user.name;
        req.session.email = user.email;

        res.json({
            message: 'Login successful',
            user: {
                id: user.user_id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Logout
router.post('/logout', (req, res) => {
    req.session.destroy(err => {
        if (err) {
            return res.status(500).json({ message: 'Could not log out' });
        }
        res.clearCookie('session_cookie_name');
        res.json({ message: 'Logged out successfully' });
    });
});

// Get current user
router.get('/me', async (req, res) => {
    if (req.session.userId) {
        let email = req.session.email;
        if (!email) {
            const [users] = await db.query('SELECT email FROM users WHERE user_id = ?', [req.session.userId]);
            if (users.length > 0) email = users[0].email;
        }
        res.json({
            loggedIn: true,
            user: {
                id: req.session.userId,
                role: req.session.role,
                name: req.session.name,
                email
            }
        });
    } else {
        res.json({ loggedIn: false });
    }
});

// Change password (current + new password)
router.post('/change-password', async (req, res) => {
    const { email, currentPassword, newPassword, confirmPassword } = req.body;

    if (!currentPassword || !newPassword || !confirmPassword) {
        return res.status(400).json({ message: 'All password fields are required' });
    }
    if (newPassword !== confirmPassword) {
        return res.status(400).json({ message: 'New passwords do not match' });
    }
    if (newPassword.length < 8) {
        return res.status(400).json({ message: 'New password must be at least 8 characters' });
    }
    if (currentPassword === newPassword) {
        return res.status(400).json({ message: 'New password must be different from your current password' });
    }

    const targetEmail = req.session.email || email;
    if (!targetEmail) {
        return res.status(400).json({ message: 'Email address is required' });
    }
    if (req.session.email && email && email !== req.session.email) {
        return res.status(403).json({ message: 'You can only change your own password' });
    }

    try {
        const [users] = await db.query('SELECT * FROM users WHERE email = ?', [targetEmail]);
        if (users.length === 0) {
            return res.status(404).json({ message: 'Account not found' });
        }

        const user = users[0];
        const isMatch = await bcrypt.compare(currentPassword, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: 'Current password is incorrect' });
        }

        const hashedPassword = await bcrypt.hash(newPassword, 10);
        await db.query('UPDATE users SET password = ? WHERE user_id = ?', [hashedPassword, user.user_id]);

        res.json({ message: 'Password changed successfully' });
    } catch (error) {
        console.error('Password change error:', error);
        res.status(500).json({ message: 'Server error while changing password' });
    }
});

module.exports = router;
