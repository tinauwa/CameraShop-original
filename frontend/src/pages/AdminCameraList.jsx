import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { IconImage } from '../components/icons';
import { HiPlus } from 'react-icons/hi2';

const AdminCameraList = () => {
    const [cameras, setCameras] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => { fetchCameras(); }, []);

    const fetchCameras = async () => {
        try {
            const res = await axios.get('/cameras');
            setCameras(res.data);
        } catch (error) {
            console.error('Error fetching cameras:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to remove this camera from the store?')) {
            try {
                await axios.delete(`/cameras/${id}`);
                fetchCameras();
            } catch {
                alert('Failed to delete camera');
            }
        }
    };

    if (loading) return <div className="text-center py-10 text-slate-500">Loading inventory...</div>;

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h2 className="page-header">Camera Inventory</h2>
                    <p className="page-subtitle">{cameras.length} products in your catalog</p>
                </div>
                <Link to="/admin/cameras/add" className="btn btn-primary text-sm">
                    <HiPlus className="w-4 h-4 mr-1.5" />
                    Add New Camera
                </Link>
            </div>

            <div className="card overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full text-sm">
                        <thead className="bg-slate-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase">ID</th>
                                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Camera Details</th>
                                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Price</th>
                                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Stock</th>
                                <th className="px-6 py-3 text-right text-xs font-semibold text-slate-500 uppercase">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {cameras.length === 0 ? (
                                <tr>
                                    <td colSpan="5" className="px-6 py-16 text-center">
                                        <p className="text-slate-400 mb-4">No cameras in inventory yet.</p>
                                        <Link to="/admin/cameras/add" className="btn btn-primary text-sm">Add Your First Camera</Link>
                                    </td>
                                </tr>
                            ) : cameras.map(camera => (
                                <tr key={camera.camera_id} className="hover:bg-emerald-50/50 transition-colors">
                                    <td className="px-6 py-4 font-bold text-slate-400">#{camera.camera_id}</td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-lg bg-slate-100 border border-slate-200 overflow-hidden flex-shrink-0">
                                                {camera.main_image ? (
                                                    <img src={camera.main_image} alt="" className="w-full h-full object-cover" />
                                                ) : (
                                                    <div className="w-full h-full flex items-center justify-center">
                                                        <IconImage className="w-5 h-5 text-slate-400" />
                                                    </div>
                                                )}
                                            </div>
                                            <div>
                                                <p className="font-semibold text-slate-900">{camera.name}</p>
                                                <p className="text-xs text-slate-500">{camera.brand} · {camera.sku}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 font-semibold">${camera.price}</td>
                                    <td className="px-6 py-4">
                                        <span className={`badge ${camera.stock > 5 ? 'badge-success' : 'badge-danger'}`}>
                                            {camera.stock} units
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-right space-x-3">
                                        <Link to={`/admin/cameras/edit/${camera.camera_id}`}
                                            className="text-emerald-600 hover:text-emerald-800 font-semibold text-sm">
                                            Edit
                                        </Link>
                                        <button onClick={() => handleDelete(camera.camera_id)}
                                            className="text-red-500 hover:text-red-700 font-semibold text-sm">
                                            Delete
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default AdminCameraList;
