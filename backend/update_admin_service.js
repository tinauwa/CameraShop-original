const { promise: db } = require('./db');
async function update() {
    try {
        await db.query("UPDATE users SET role = 'admin' WHERE email = 'uwamahoroalbertine680@gmail.com'");
        console.log('User role updated to admin');
        
        try {
            await db.query("ALTER TABLE orders ADD COLUMN service_type ENUM('purchase', 'installation') DEFAULT 'purchase' AFTER status");
            console.log('Orders table updated with service_type');
        } catch (err) {
            if (err.code === 'ER_DUP_FIELDNAME') {
                console.log('Column service_type already exists');
            } else {
                throw err;
            }
        }
        
        process.exit(0);
    } catch (e) {
        console.error(e);
        process.exit(1);
    }
}
update();
