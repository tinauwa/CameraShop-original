require('dotenv').config();
const bcrypt = require('bcryptjs');
const { promise: db } = require('./db');

const ADMIN_NAME = process.env.ADMIN_NAME || 'Bonfils Admin';
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@bonfilscamera.com';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'Admin@12345';

async function seedAdmin() {
    try {
        console.log('Seeding admin user...');

        const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, 10);

        const [existing] = await db.query('SELECT user_id, role FROM users WHERE email = ?', [ADMIN_EMAIL]);

        if (existing.length > 0) {
            await db.query(
                'UPDATE users SET name = ?, password = ?, role = ? WHERE email = ?',
                [ADMIN_NAME, hashedPassword, 'admin', ADMIN_EMAIL]
            );
            console.log(`Updated existing user to admin: ${ADMIN_EMAIL}`);
        } else {
            await db.query(
                'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
                [ADMIN_NAME, ADMIN_EMAIL, hashedPassword, 'admin']
            );
            console.log(`Created admin user: ${ADMIN_EMAIL}`);
        }

        console.log('\nAdmin login credentials:');
        console.log(`  Email:    ${ADMIN_EMAIL}`);
        console.log(`  Password: ${ADMIN_PASSWORD}`);
        console.log(`  Login at: http://localhost:5173/admin/login`);
        console.log('\nAdmin seed completed successfully!');
        process.exit(0);
    } catch (error) {
        console.error('Admin seed failed:', error.message);
        process.exit(1);
    }
}

seedAdmin();
