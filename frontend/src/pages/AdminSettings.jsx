import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { IconChevronRight } from '../components/icons';

const AdminSettings = () => {
    const { user } = useAuth();

    const settingsSections = [
        {
            title: 'Account',
            items: [
                { label: 'Profile', desc: 'View and manage your admin profile', to: '/admin/profile' },
                { label: 'Change Password', desc: 'Update your login credentials', to: '/change-password' },
            ],
        },
        {
            title: 'Store Management',
            items: [
                { label: 'Camera Inventory', desc: 'Add, edit, or remove products', to: '/admin/cameras' },
                { label: 'Order Processing', desc: 'Approve, reject, and fulfill orders', to: '/admin/orders' },
                { label: 'Categories', desc: 'Manage product categories', to: '/admin/categories' },
            ],
        },
        {
            title: 'Support',
            items: [
                { label: 'Contact Phone', desc: '0795708460', to: null },
                { label: 'WhatsApp', desc: '0795708460', to: null },
            ],
        },
    ];

    return (
        <div className="space-y-6">
            <div>
                <h2 className="page-header">Settings</h2>
                <p className="page-subtitle">Manage your admin account and store preferences</p>
            </div>

            <div className="card p-6">
                <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center text-xl font-bold">
                        {user?.name?.charAt(0).toUpperCase()}
                    </div>
                    <div>
                        <h3 className="font-semibold text-slate-900">{user?.name}</h3>
                        <p className="text-sm text-slate-500">{user?.email}</p>
                        <span className="badge badge-success mt-1 capitalize">{user?.role}</span>
                    </div>
                </div>
            </div>

            {settingsSections.map(section => (
                <div key={section.title} className="card overflow-hidden">
                    <div className="px-5 py-3 bg-slate-50 border-b border-slate-100">
                        <h3 className="font-semibold text-slate-800 text-sm">{section.title}</h3>
                    </div>
                    <div className="divide-y divide-slate-100">
                        {section.items.map(item => (
                            item.to ? (
                                <Link key={item.label} to={item.to} className="flex items-center justify-between px-5 py-4 hover:bg-slate-50 transition-colors">
                                    <div>
                                        <p className="font-medium text-slate-900">{item.label}</p>
                                        <p className="text-sm text-slate-500">{item.desc}</p>
                                    </div>
                                    <IconChevronRight className="w-4 h-4 text-emerald-600" />
                                </Link>
                            ) : (
                                <div key={item.label} className="flex items-center justify-between px-5 py-4">
                                    <div>
                                        <p className="font-medium text-slate-900">{item.label}</p>
                                        <p className="text-sm text-slate-500">{item.desc}</p>
                                    </div>
                                </div>
                            )
                        ))}
                    </div>
                </div>
            ))}
        </div>
    );
};

export default AdminSettings;
