import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { IconCheck } from '../components/icons';

const AdminInventory = () => {
    const [cameras, setCameras] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        axios.get('/admin/stats')
            .then(res => setCameras(res.data.lowStockCameras || []))
            .catch(() => axios.get('/cameras').then(r => setCameras(r.data.filter(c => c.stock <= 5))))
            .finally(() => setLoading(false));
    }, []);

    if (loading) return <div className="text-center py-16 text-slate-500">Loading inventory alerts...</div>;

    const outOfStock = cameras.filter(c => c.stock === 0);
    const lowStock = cameras.filter(c => c.stock > 0 && c.stock <= 5);

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h2 className="page-header">Inventory Alerts</h2>
                    <p className="page-subtitle">Products that need restocking attention</p>
                </div>
                <Link to="/admin/cameras" className="btn btn-primary text-sm">Manage Inventory</Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="card p-5 border-red-200">
                    <p className="text-sm font-medium text-red-600">Out of Stock</p>
                    <p className="text-3xl font-bold text-red-700 mt-1">{outOfStock.length}</p>
                </div>
                <div className="card p-5 border-amber-200">
                    <p className="text-sm font-medium text-amber-600">Low Stock (≤5)</p>
                    <p className="text-3xl font-bold text-amber-700 mt-1">{lowStock.length}</p>
                </div>
            </div>

            {cameras.length === 0 ? (
                <div className="card p-12 text-center">
                    <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-4">
                        <IconCheck className="w-8 h-8" />
                    </div>
                    <h3 className="font-semibold text-slate-900">All stock levels healthy</h3>
                    <p className="text-slate-500 mt-1">No products are running low at the moment.</p>
                </div>
            ) : (
                <div className="card overflow-hidden">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="bg-slate-50 text-left text-xs font-semibold text-slate-500 uppercase">
                                <th className="px-5 py-3">Product</th>
                                <th className="px-5 py-3">Brand</th>
                                <th className="px-5 py-3">Price</th>
                                <th className="px-5 py-3">Stock</th>
                                <th className="px-5 py-3">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {cameras.map(cam => (
                                <tr key={cam.camera_id} className="hover:bg-slate-50">
                                    <td className="px-5 py-4 font-semibold text-slate-900">{cam.name}</td>
                                    <td className="px-5 py-4 text-slate-500">{cam.brand}</td>
                                    <td className="px-5 py-4 font-medium">${cam.price}</td>
                                    <td className="px-5 py-4">
                                        <span className={`badge ${cam.stock === 0 ? 'badge-danger' : 'badge-warning'}`}>
                                            {cam.stock} units
                                        </span>
                                    </td>
                                    <td className="px-5 py-4 text-slate-500">
                                        {cam.stock === 0 ? 'Restock urgently' : 'Monitor closely'}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default AdminInventory;
