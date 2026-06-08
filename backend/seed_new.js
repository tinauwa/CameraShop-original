const { promise: db } = require('./db');

async function seedNewCameras() {
    try {
        console.log('Starting new database seeding with WhatsApp images...');

        // 1. Clear existing data
        await db.query('SET FOREIGN_KEY_CHECKS = 0');
        await db.query('TRUNCATE TABLE order_items');
        await db.query('TRUNCATE TABLE orders');
        await db.query('TRUNCATE TABLE camera_images');
        await db.query('TRUNCATE TABLE cameras');
        await db.query('TRUNCATE TABLE categories');
        await db.query('SET FOREIGN_KEY_CHECKS = 1');
        console.log('Cleared existing data.');

        // 2. Insert Categories
        const categories = [
            ['Security Cameras', 'All-around protection for home and business.'],
            ['Wireless Tech', 'High-tech wireless security solutions.'],
            ['Night Vision', 'Advanced infrared and color night vision.'],
            ['Smart Monitoring', 'AI-powered smart security cameras.']
        ];
        
        for (const [name, desc] of categories) {
            await db.query('INSERT INTO categories (name, description) VALUES (?, ?)', [name, desc]);
        }
        console.log('Inserted categories.');

        // 3. New Cameras based on WhatsApp images
        const newCameras = [
            {
                category_id: 1,
                name: 'Bonfils Pro Vision X1',
                sku: 'BF-PRO-X1',
                brand: 'Bonfils',
                description: 'Professional high-definition security camera for 24/7 monitoring.',
                price: 95.00,
                stock: 20,
                image: 'WhatsApp Image 2026-06-05 at 9.52.24 AM (1).jpeg'
            },
            {
                category_id: 1,
                name: 'Bonfils Smart Eye 360',
                sku: 'BF-SM-360',
                brand: 'Bonfils',
                description: 'Full 360-degree rotation with motion tracking and alerts.',
                price: 85.50,
                stock: 30,
                image: 'WhatsApp Image 2026-06-05 at 9.52.24 AM.jpeg'
            },
            {
                category_id: 2,
                name: 'Bonfils Wireless Ultra',
                sku: 'BF-WLR-ULT',
                brand: 'Bonfils',
                description: 'Wire-free installation with long-lasting battery life.',
                price: 110.00,
                stock: 15,
                image: 'WhatsApp Image 2026-06-05 at 9.52.25 AM (1).jpeg'
            },
            {
                category_id: 2,
                name: 'Bonfils Compact Guard',
                sku: 'BF-CMP-GD',
                brand: 'Bonfils',
                description: 'Small but powerful security for any corner of your home.',
                price: 55.00,
                stock: 50,
                image: 'WhatsApp Image 2026-06-05 at 9.52.25 AM (2).jpeg'
            },
            {
                category_id: 3,
                name: 'Bonfils Night Owl 4K',
                sku: 'BF-OWL-4K',
                brand: 'Bonfils',
                description: 'Crystal clear 4K resolution even in total darkness.',
                price: 150.00,
                stock: 10,
                image: 'WhatsApp Image 2026-06-05 at 9.52.25 AM (3).jpeg'
            },
            {
                category_id: 3,
                name: 'Bonfils Color Vision Pro',
                sku: 'BF-COL-PRO',
                brand: 'Bonfils',
                description: 'Full color night vision for superior identification.',
                price: 135.00,
                stock: 12,
                image: 'WhatsApp Image 2026-06-05 at 9.52.25 AM.jpeg'
            },
            {
                category_id: 4,
                name: 'Bonfils AI Defender',
                sku: 'BF-AI-DEF',
                brand: 'Bonfils',
                description: 'AI-powered person and vehicle detection to reduce false alarms.',
                price: 120.00,
                stock: 25,
                image: 'WhatsApp Image 2026-06-05 at 9.52.26 AM.jpeg'
            },
            {
                category_id: 4,
                name: 'Bonfils Smart PTZ Dome',
                sku: 'BF-PTZ-DOME',
                brand: 'Bonfils',
                description: 'Pan-Tilt-Zoom capability with smart home integration.',
                price: 180.00,
                stock: 8,
                image: 'WhatsApp Image 2026-06-05 at 9.52.27 AM (1).jpeg'
            }
        ];

        for (const cam of newCameras) {
            const [result] = await db.query(`
                INSERT INTO cameras (category_id, name, sku, brand, description, price, stock, status) 
                VALUES (?, ?, ?, ?, ?, ?, ?, 'active')
            `, [cam.category_id, cam.name, cam.sku, cam.brand, cam.description, cam.price, cam.stock]);
            
            const camera_id = result.insertId;
            const imageUrl = `http://localhost:5000/public/cameras/${encodeURIComponent(cam.image)}`;
            
            await db.query('INSERT INTO camera_images (camera_id, image_url, is_main) VALUES (?, ?, ?)', [camera_id, imageUrl, 1]);
        }
        
        console.log('Inserted new cameras and linked WhatsApp images.');
        console.log('Database seeding completed successfully!');
        process.exit(0);
    } catch (error) {
        console.error('Seeding failed:', error);
        process.exit(1);
    }
}

seedNewCameras();
