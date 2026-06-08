-- Seed Data for Camera Store

USE camera_store;

-- Clear existing data to avoid conflicts
DELETE FROM order_items;
DELETE FROM orders;
DELETE FROM camera_images;
DELETE FROM cameras;
DELETE FROM categories;

-- Categories
INSERT INTO categories (category_id, name, description) VALUES 
(1, 'Indoor Cameras', 'Cameras designed for indoor home and office monitoring.'),
(2, 'Outdoor Cameras', 'Weatherproof cameras for property perimeter security.'),
(3, 'Wireless Cameras', 'Battery or solar-powered cameras with Wi-Fi connectivity.'),
(4, 'PTZ Cameras', 'Pan-Tilt-Zoom cameras for wide area coverage.');

-- Cameras
INSERT INTO cameras (camera_id, category_id, name, sku, brand, description, price, stock, resolution, night_vision, storage_type, connectivity, power_source, field_of_view) VALUES 
(1, 1, 'HomeGuard Pro 360', 'HG-360-001', 'HomeGuard', '360-degree indoor camera with motion tracking and two-way audio.', 89.99, 50, '2K HD', 1, 'MicroSD, Cloud', 'Wi-Fi 2.4GHz/5GHz', 'Plug-in', '360° Horizontal'),
(2, 1, 'MiniView Compact', 'MV-CMP-002', 'MiniView', 'Discreet indoor camera perfect for shelf or wall mounting.', 45.00, 100, '1080p', 1, 'MicroSD', 'Wi-Fi 2.4GHz', 'Plug-in', '110° Fixed'),
(3, 2, 'Outdoor Sentinel X', 'OS-X-001', 'Sentinel', 'Rugged outdoor camera with spotlight and siren alarm.', 129.99, 30, '4K Ultra HD', 1, 'Local NVR, Cloud', 'PoE / Wi-Fi', 'Hardwired / PoE', '130° Wide Angle'),
(4, 3, 'SolarEye Wireless', 'SE-WLR-005', 'SolarEye', '100% wire-free camera with integrated solar panel for continuous charging.', 159.00, 20, '2K HD', 1, 'MicroSD', 'Wi-Fi', 'Solar / Battery', '140° Wide Angle'),
(5, 4, 'PTZ Master Dome', 'PTZ-MD-001', 'MasterView', 'Professional PTZ camera with 10x optical zoom and auto-patrol.', 249.99, 15, '4K HD', 1, 'NVR, MicroSD', 'Wi-Fi / Ethernet', 'Hardwired', '360° Pan, 90° Tilt');

-- Camera Images
INSERT INTO camera_images (camera_id, image_url, is_main) VALUES 
(1, 'http://localhost:5000/public/cameras/download.jpg', 1),
(2, 'http://localhost:5000/public/cameras/download (1).jpg', 1),
(3, 'http://localhost:5000/public/cameras/download (2).jpg', 1),
(4, 'http://localhost:5000/public/cameras/download (3).jpg', 1),
(5, 'http://localhost:5000/public/cameras/download (4).jpg', 1);
