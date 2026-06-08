# Bonfils Camera

Full-stack e-commerce platform for selling and managing security cameras. Customers can browse products, manage a cart, and checkout (with or without an account). Administrators manage inventory, orders, customers, and business reports from a dedicated admin panel.

## Features

### Customer storefront
- Browse camera catalog with stock availability
- Product detail pages (specs, gallery, related products)
- Shopping cart with stock limits and hold-to-repeat quantity controls
- Guest and registered checkout
- Customer dashboard, order history, and profile
- Secure sign-in, registration, and password change (current + new password)

### Admin panel
- Dashboard with KPIs and recent activity
- Order management (approve, deny, fulfillment statuses)
- **Stock restoration** when an order is denied
- Camera inventory (add, edit, upload images, soft delete)
- Customer list, categories, low-stock alerts
- Printable business reports
- Admin profile and settings

## Tech stack

| Layer    | Technologies |
|----------|----------------|
| Frontend | React 19, Vite, Tailwind CSS 4, React Router 7, Axios, react-icons |
| Backend  | Node.js, Express 5, MySQL, express-session, bcryptjs, multer |
| Tooling  | concurrently (run frontend + backend together) |

## Prerequisites

- [Node.js](https://nodejs.org/) 18+ (LTS recommended)
- [MySQL](https://www.mysql.com/) 8+
- npm

## Getting started

### 1. Clone and install dependencies

```bash
git clone <repository-url>
cd uwamahoro
npm run install-all
```

### 2. Create the database

Import the schema into MySQL:

```bash
mysql -u root -p < backend/schema.sql
```

Optional — seed sample cameras:

```bash
cd backend
node seed.js
# or
node seed_new.js
```

### 3. Configure environment variables

Create `backend/.env`:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=camera_store
PORT=5000

# Optional — used by seed:admin
ADMIN_NAME=Bonfils Admin
ADMIN_EMAIL=admin@bonfilscamera.com
ADMIN_PASSWORD=Admin@12345
```

> Do not commit `.env` files or real credentials to version control.

### 4. Seed the admin user

```bash
cd backend
npm run seed:admin
```

Default admin login (if you did not override env vars):

| Field    | Value |
|----------|-------|
| URL      | http://localhost:5173/admin/login |
| Email    | admin@bonfilscamera.com |
| Password | Admin@12345 |

Change the admin password after first login via **Change Password**.

### 5. Run the application

From the project root:

```bash
npm run dev
```

| Service  | URL |
|----------|-----|
| Frontend | http://localhost:5173 |
| Backend  | http://localhost:5000 |
| API base | http://localhost:5000/api |

Run services separately if needed:

```bash
# Terminal 1 — backend
cd backend && npm run dev

# Terminal 2 — frontend
cd frontend && npm run dev
```

### 6. Production build (frontend)

```bash
cd frontend
npm run build
npm run preview
```

## Project structure

```
uwamahoro/
├── backend/
│   ├── routes/          # API routes (auth, cameras, orders, admin, categories)
│   ├── public/cameras/  # Uploaded product images
│   ├── schema.sql       # Database schema
│   ├── seed_admin.js    # Admin user seeder
│   ├── server.js        # Express entry point
│   └── db.js            # MySQL connection pool
├── frontend/
│   └── src/
│       ├── components/  # Layout, Sidebar, auth UI, icons
│       ├── context/     # Auth & cart state
│       ├── hooks/       # useHoldRepeat, etc.
│       └── pages/       # Store, admin, and auth pages
├── package.json         # Root scripts (dev, install-all)
└── README.md
```

## Main routes

### Store (customer)
| Path | Description |
|------|-------------|
| `/` | Home |
| `/catalog` | Product catalog |
| `/camera/:id` | Product details |
| `/cart` | Shopping cart |
| `/checkout` | Checkout |
| `/login` | Customer sign in |
| `/register` | Create account |
| `/dashboard` | Customer dashboard |
| `/my-orders` | Order history |
| `/profile` | Customer profile |
| `/change-password` | Change password |

### Admin
| Path | Description |
|------|-------------|
| `/admin/login` | Admin sign in |
| `/admin` | Overview dashboard |
| `/admin/orders` | Manage orders |
| `/admin/cameras` | Camera inventory |
| `/admin/cameras/add` | Add product |
| `/admin/customers` | Customers |
| `/admin/inventory` | Low-stock alerts |
| `/admin/reports` | Reports & print |
| `/admin/profile` | Admin profile |
| `/admin/settings` | Settings |

## API overview

All API routes are prefixed with `/api`.

| Prefix | Purpose |
|--------|---------|
| `/api/auth` | Register, login, logout, session, change password |
| `/api/cameras` | Products CRUD, image upload |
| `/api/categories` | Product categories |
| `/api/orders` | Place orders, my orders, admin status updates |
| `/api/admin` | Stats, customers |

Sessions use HTTP-only cookies (`withCredentials: true` on the frontend).

## Order & stock behavior

1. **Placing an order** — stock is reduced immediately for each line item.
2. **Denying an order** — quantities from that order are returned to inventory (only on the first denial).
3. **Cart** — quantities are capped by available stock; hold buttons on quantity controls repeat quickly.

## Scripts reference

| Command | Location | Description |
|---------|----------|-------------|
| `npm run dev` | root | Start backend + frontend |
| `npm run install-all` | root | Install all dependencies |
| `npm run dev` | backend | Backend with nodemon |
| `npm run start` | backend | Backend production start |
| `npm run seed:admin` | backend | Create/update admin user |
| `npm run dev` | frontend | Vite dev server |
| `npm run build` | frontend | Production build |

## Support

**Bonfils Camera** — Phone / WhatsApp: **0795708460**

## License

ISC
