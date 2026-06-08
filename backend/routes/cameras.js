const express = require('express');
const multer = require('multer');
const fs = require('fs');
const path = require('path');
const router = express.Router();
const { promise: db, pool } = require('../db');

const uploadDir = path.join(__dirname, '..', 'public', 'cameras');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
    destination: uploadDir,
    filename: (req, file, cb) => {
        const ext = path.extname(file.originalname).toLowerCase() || '.jpg';
        const safeName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;
        cb(null, safeName);
    },
});

const upload = multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        if (file.mimetype.startsWith('image/')) {
            cb(null, true);
        } else {
            cb(new Error('Only image files (JPG, PNG, WEBP, GIF) are allowed'));
        }
    },
});

const buildImageUrl = (req, filename) =>
    `${req.protocol}://${req.get('host')}/public/cameras/${filename}`;

const saveCameraImages = async (connection, cameraId, images, fallbackUrl) => {
    const imageList = images?.filter(img => img?.url?.trim()) || [];
    if (imageList.length === 0 && fallbackUrl?.trim()) {
        imageList.push({ url: fallbackUrl.trim(), is_main: true });
    }
    let hasMain = imageList.some(img => img.is_main);
    for (let i = 0; i < imageList.length; i++) {
        const isMain = imageList[i].is_main || (!hasMain && i === 0);
        await connection.query(
            'INSERT INTO camera_images (camera_id, image_url, is_main) VALUES (?, ?, ?)',
            [cameraId, imageList[i].url.trim(), isMain ? 1 : 0]
        );
        if (isMain) hasMain = true;
    }
};

// Middleware to check if user is admin
const isAdmin = (req, res, next) => {
    if (req.session.role === 'admin') {
        next();
    } else {
        res.status(403).json({ message: 'Admin access required' });
    }
};

// Get all cameras
router.get('/', async (req, res) => {
    try {
        const [cameras] = await db.query(`
            SELECT c.*, cat.name as category_name, 
            (SELECT image_url FROM camera_images WHERE camera_id = c.camera_id AND is_main = 1 LIMIT 1) as main_image
            FROM cameras c
            LEFT JOIN categories cat ON c.category_id = cat.category_id
            WHERE c.status = 'active'
        `);
        res.json(cameras);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Upload product images (Admin only)
router.post('/upload', isAdmin, (req, res) => {
    upload.single('image')(req, res, (err) => {
        if (err) {
            return res.status(400).json({ message: err.message || 'Upload failed' });
        }
        if (!req.file) {
            return res.status(400).json({ message: 'No image file provided' });
        }
        res.status(201).json({
            url: buildImageUrl(req, req.file.filename),
            filename: req.file.filename,
        });
    });
});

router.post('/upload-multiple', isAdmin, (req, res) => {
    upload.array('images', 10)(req, res, (err) => {
        if (err) {
            return res.status(400).json({ message: err.message || 'Upload failed' });
        }
        if (!req.files?.length) {
            return res.status(400).json({ message: 'No image files provided' });
        }
        res.status(201).json({
            images: req.files.map(file => ({
                url: buildImageUrl(req, file.filename),
                filename: file.filename,
            })),
        });
    });
});

// Get camera by ID
router.get('/:id', async (req, res) => {
    try {
        const [cameras] = await db.query(`
            SELECT c.*, cat.name as category_name,
            (SELECT image_url FROM camera_images WHERE camera_id = c.camera_id AND is_main = 1 LIMIT 1) as main_image
            FROM cameras c
            LEFT JOIN categories cat ON c.category_id = cat.category_id
            WHERE c.camera_id = ? AND c.status = 'active'
        `, [req.params.id]);
        if (cameras.length === 0) {
            return res.status(404).json({ message: 'Camera not found' });
        }
        
        const [images] = await db.query('SELECT * FROM camera_images WHERE camera_id = ?', [req.params.id]);
        
        res.json({ ...cameras[0], images });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Add camera (Admin only)
router.post('/', isAdmin, async (req, res) => {
    const {
        category_id, name, sku, brand, description, price, stock,
        resolution, night_vision, storage_type, connectivity, power_source, field_of_view,
        images, image_url
    } = req.body;

    const connection = await pool.promise().getConnection();
    try {
        await connection.beginTransaction();

        const [result] = await connection.query(`
            INSERT INTO cameras 
            (category_id, name, sku, brand, description, price, stock, resolution, night_vision, storage_type, connectivity, power_source, field_of_view) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `, [category_id, name, sku, brand, description, price, stock, resolution, night_vision ? 1 : 0, storage_type, connectivity, power_source, field_of_view]);

        const cameraId = result.insertId;
        await saveCameraImages(connection, cameraId, images, image_url);

        await connection.commit();
        res.status(201).json({ message: 'Camera added successfully', camera_id: cameraId });
    } catch (error) {
        await connection.rollback();
        console.error(error);
        res.status(500).json({ message: error.code === 'ER_DUP_ENTRY' ? 'SKU already exists' : 'Server error' });
    } finally {
        connection.release();
    }
});

// Update camera (Admin only)
router.put('/:id', isAdmin, async (req, res) => {
    const {
        category_id, name, sku, brand, description, price, stock, status,
        resolution, night_vision, storage_type, connectivity, power_source, field_of_view,
        images, image_url
    } = req.body;

    const connection = await pool.promise().getConnection();
    try {
        await connection.beginTransaction();

        await connection.query(`
            UPDATE cameras SET 
            category_id = ?, name = ?, sku = ?, brand = ?, description = ?, price = ?, stock = ?, status = ?,
            resolution = ?, night_vision = ?, storage_type = ?, connectivity = ?, power_source = ?, field_of_view = ?
            WHERE camera_id = ?
        `, [category_id, name, sku, brand, description, price, stock, status || 'active', resolution, night_vision ? 1 : 0, storage_type, connectivity, power_source, field_of_view, req.params.id]);

        if (images !== undefined || image_url) {
            await connection.query('DELETE FROM camera_images WHERE camera_id = ?', [req.params.id]);
            await saveCameraImages(connection, req.params.id, images, image_url);
        }

        await connection.commit();
        res.json({ message: 'Camera updated successfully' });
    } catch (error) {
        await connection.rollback();
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    } finally {
        connection.release();
    }
});

// Delete camera (Admin only - soft delete by setting status to inactive)
router.delete('/:id', isAdmin, async (req, res) => {
    try {
        await db.query('UPDATE cameras SET status = "inactive" WHERE camera_id = ?', [req.params.id]);
        res.json({ message: 'Camera deactivated successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
