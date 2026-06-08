import { useState, useEffect } from 'react';
import axios from 'axios';

const AdminCategories = () => {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [form, setForm] = useState({ name: '', description: '' });

    const fetchCategories = async () => {
        try {
            const res = await axios.get('/categories');
            setCategories(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchCategories(); }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await axios.post('/categories', form);
            setForm({ name: '', description: '' });
            setShowForm(false);
            fetchCategories();
        } catch {
            alert('Failed to add category');
        }
    };

    if (loading) return <div className="text-center py-16 text-slate-500">Loading categories...</div>;

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h2 className="page-header">Categories</h2>
                    <p className="page-subtitle">Organize cameras into product categories</p>
                </div>
                <button onClick={() => setShowForm(!showForm)} className="btn btn-primary text-sm">
                    {showForm ? 'Cancel' : '+ Add Category'}
                </button>
            </div>

            {showForm && (
                <div className="card p-6">
                    <form onSubmit={handleSubmit} className="space-y-4 max-w-lg">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Category Name</label>
                            <input className="input" required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="e.g. Indoor Cameras" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
                            <textarea className="input" rows="3" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Brief description..." />
                        </div>
                        <button type="submit" className="btn btn-primary">Create Category</button>
                    </form>
                </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {categories.length === 0 ? (
                    <div className="col-span-full card p-12 text-center text-slate-400">No categories yet. Create your first one above.</div>
                ) : categories.map(cat => (
                    <div key={cat.category_id} className="card p-5 hover:border-emerald-200 transition-colors">
                        <div className="w-10 h-10 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-sm mb-3">
                            {cat.name.charAt(0)}
                        </div>
                        <h3 className="font-semibold text-slate-900">{cat.name}</h3>
                        <p className="text-sm text-slate-500 mt-1">{cat.description || 'No description'}</p>
                        <p className="text-xs text-slate-400 mt-3">ID: #{cat.category_id}</p>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default AdminCategories;
