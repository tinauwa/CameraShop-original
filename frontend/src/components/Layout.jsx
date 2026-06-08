import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import { IconMenu } from './icons';

const AUTH_PATHS = ['/login', '/admin/login', '/register', '/change-password', '/forgot-password'];

const Layout = ({ children }) => {
    const location = useLocation();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const isAuthPage = AUTH_PATHS.includes(location.pathname);
    const isAdminPage = location.pathname.startsWith('/admin');

    if (isAuthPage) {
        return <div className="min-h-screen bg-slate-50">{children}</div>;
    }

    return (
        <div className="min-h-screen bg-slate-50">
            {sidebarOpen && (
                <div
                    className="fixed inset-0 bg-black/30 z-30 lg:hidden"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            <div className={`fixed inset-y-0 left-0 z-40 transform transition-transform duration-200 lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
                <Sidebar variant={isAdminPage ? 'admin' : 'store'} />
            </div>

            <div className="lg:pl-64">
                <header className="sticky top-0 z-20 h-16 bg-white/80 backdrop-blur-md border-b border-slate-200 flex items-center px-4 lg:px-8">
                    <button
                        onClick={() => setSidebarOpen(true)}
                        className="lg:hidden p-2 rounded-lg hover:bg-slate-100 mr-3"
                    >
                        <IconMenu />
                    </button>
                    <div className="flex-1">
                        <h1 className="text-lg font-semibold text-slate-900">
                            {getPageTitle(location.pathname)}
                        </h1>
                    </div>
                </header>

                <main className="p-4 lg:p-8">
                    {children}
                </main>
            </div>
        </div>
    );
};

const getPageTitle = (path) => {
    const titles = {
        '/': 'Home',
        '/catalog': 'Camera Catalog',
        '/cart': 'Shopping Cart',
        '/checkout': 'Checkout',
        '/profile': 'My Profile',
        '/dashboard': 'My Dashboard',
        '/my-orders': 'My Orders',
        '/admin/login': 'Admin Sign In',
        '/admin': 'Admin Dashboard',
        '/admin/cameras': 'Camera Inventory',
        '/admin/cameras/add': 'Add New Camera',
        '/admin/orders': 'Manage Orders',
        '/admin/customers': 'Customers',
        '/admin/categories': 'Categories',
        '/admin/inventory': 'Inventory Alerts',
        '/admin/reports': 'Reports & Analytics',
        '/admin/settings': 'Settings',
        '/admin/profile': 'Admin Profile',
    };
    if (path.startsWith('/admin/cameras/edit/')) return 'Edit Camera';
    if (path.startsWith('/camera/')) return 'Product Details';
    return titles[path] || 'Bonfils Camera';
};

export default Layout;
