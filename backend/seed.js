const { promise: db } = require('./db');

async function seed() {
    try {
        console.log('Starting database seeding...');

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
            ['Indoor Cameras', 'High-definition indoor monitoring.'],
            ['Outdoor Cameras', 'Weatherproof property protection.'],
            ['Wireless Cameras', 'Wi-Fi enabled wire-free cameras.'],
            ['Smart Home', 'Integrated smart security solutions.']
        ];
        
        for (const [name, desc] of categories) {
            await db.query('INSERT INTO categories (name, description) VALUES (?, ?)', [name, desc]);
        }
        console.log('Inserted categories.');

        // 3. Insert Cameras
        const cameras = [
            {
                category_id: 1,
                name: 'Bonfils Indoor 360',
                sku: 'BF-IN-360',
                brand: 'Bonfils',
                description: 'Panoramic 360-degree indoor camera with night vision and two-way audio.',
                price: 79.99,
                stock: 25,
                image: 'download.jpg'
            },
            {
                category_id: 1,
                name: 'Bonfils Mini Lite',
                sku: 'BF-IN-MINI',
                brand: 'Bonfils',
                description: 'Compact 1080p camera for discreet indoor monitoring.',
                price: 49.99,
                stock: 40,
                image: 'download (1).jpg'
            },
            {
                category_id: 2,
                name: 'Bonfils Outdoor Ultra',
                sku: 'BF-OUT-ULTRA',
                brand: 'Bonfils',
                description: 'Heavy-duty weatherproof 4K camera with color night vision.',
                price: 149.99,
                stock: 15,
                image: 'download (2).jpg'
            },
            {
                category_id: 3,
                name: 'Bonfils Wireless Solo',
                sku: 'BF-WLR-SOLO',
                brand: 'Bonfils',
                description: 'Battery-powered wireless camera with 6-month battery life.',
                price: 129.99,
                stock: 20,
                image: 'download (3).jpg'
            },
            {
                category_id: 4,
                name: 'Bonfils Smart Hub Cam',
                sku: 'BF-SM-HUB',
                brand: 'Bonfils',
                description: 'Smart home integrated camera with AI person detection.',
                price: 99.99,
                stock: 30,
                image: 'download (4).jpg'
            }
        ];

        for (const cam of cameras) {
            const [result] = await db.query(`
                INSERT INTO cameras (category_id, name, sku, brand, description, price, stock, status) 
                VALUES (?, ?, ?, ?, ?, ?, ?, 'active')
            `, [cam.category_id, cam.name, cam.sku, cam.brand, cam.description, cam.price, cam.stock]);
            
            const camera_id = result.insertId;
            const imageUrl = `http://localhost:5000/public/cameras/${cam.image}`;
            
            await db.query('INSERT INTO camera_images (camera_id, image_url, is_main) VALUES (?, ?, ?)', [camera_id, imageUrl, 1]);
        }
        
        console.log('Inserted cameras and linked images.');
        console.log('Database seeding completed successfully!');
        process.exit(0);
    } catch (error) {
        console.error('Seeding failed:', error);
        process.exit(1);
    }
}

seed();
