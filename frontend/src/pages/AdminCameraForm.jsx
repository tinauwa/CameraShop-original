import { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import axios from 'axios';
import {
    IconCamera, IconImage, IconCheck, IconChevronRight
} from '../components/icons';
import { HiPlus, HiTrash, HiStar, HiArrowLeft, HiCloudArrowUp, HiLink } from 'react-icons/hi2';

const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const MAX_FILE_SIZE = 5 * 1024 * 1024;

const emptyForm = {
    name: '',
    brand: 'Bonfils',
    sku: '',
    category_id: '',
    price: '',
    stock: '',
    description: '',
    resolution: '',
    night_vision: true,
    storage_type: '',
    connectivity: '',
    power_source: '',
    field_of_view: '',
};

const Section = ({ title, subtitle, children }) => (
    <div className="card overflow-hidden">
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-100">
            <h3 className="font-semibold text-slate-900">{title}</h3>
            {subtitle && <p className="text-sm text-slate-500 mt-0.5">{subtitle}</p>}
        </div>
        <div className="p-6">{children}</div>
    </div>
);

const AdminCameraForm = () => {
    const { id } = useParams();
    const isEdit = Boolean(id);
    const navigate = useNavigate();

    const [categories, setCategories] = useState([]);
    const [form, setForm] = useState(emptyForm);
    const [images, setImages] = useState([{ url: '', is_main: true, preview: null, uploading: false }]);
    const [loading, setLoading] = useState(isEdit);
    const [saving, setSaving] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [dragOver, setDragOver] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);

    useEffect(() => {
        axios.get('/categories').then(res => {
            setCategories(res.data);
            if (!isEdit && res.data.length > 0) {
                setForm(prev => ({ ...prev, category_id: String(res.data[0].category_id) }));
            }
        });
    }, [isEdit]);

    useEffect(() => {
        if (!isEdit) return;
        axios.get(`/cameras/${id}`)
            .then(res => {
                const cam = res.data;
                setForm({
                    name: cam.name || '',
                    brand: cam.brand || '',
                    sku: cam.sku || '',
                    category_id: String(cam.category_id || ''),
                    price: cam.price || '',
                    stock: cam.stock ?? '',
                    description: cam.description || '',
                    resolution: cam.resolution || '',
                    night_vision: Boolean(cam.night_vision),
                    storage_type: cam.storage_type || '',
                    connectivity: cam.connectivity || '',
                    power_source: cam.power_source || '',
                    field_of_view: cam.field_of_view || '',
                });
                if (cam.images?.length) {
                    setImages(cam.images.map(img => ({
                        url: img.image_url,
                        is_main: Boolean(img.is_main),
                        preview: null,
                        uploading: false,
                    })));
                } else if (cam.main_image) {
                    setImages([{ url: cam.main_image, is_main: true, preview: null, uploading: false }]);
                }
            })
            .catch(() => setError('Failed to load camera data.'))
            .finally(() => setLoading(false));
    }, [id, isEdit]);

    const update = (field, value) => setForm(prev => ({ ...prev, [field]: value }));

    const addImageField = () => setImages(prev => [...prev, { url: '', is_main: false, preview: null, uploading: false }]);

    const removeImage = (index) => {
        setImages(prev => {
            const removed = prev[index];
            if (removed?.preview) URL.revokeObjectURL(removed.preview);
            const next = prev.filter((_, i) => i !== index);
            if (next.length && !next.some(img => img.is_main)) next[0].is_main = true;
            return next.length ? next : [{ url: '', is_main: true, preview: null, uploading: false }];
        });
    };

    const updateImage = (index, url) => {
        setImages(prev => prev.map((img, i) => i === index ? { ...img, url, preview: null } : img));
    };

    const setMainImage = (index) => {
        setImages(prev => prev.map((img, i) => ({ ...img, is_main: i === index })));
    };

    const validateFiles = (files) => {
        const valid = [];
        for (const file of files) {
            if (!ACCEPTED_TYPES.includes(file.type)) {
                setError(`${file.name}: only JPG, PNG, WEBP, and GIF are allowed`);
                continue;
            }
            if (file.size > MAX_FILE_SIZE) {
                setError(`${file.name}: file must be under 5MB`);
                continue;
            }
            valid.push(file);
        }
        return valid;
    };

    const uploadFiles = async (files) => {
        const validFiles = validateFiles(files);
        if (!validFiles.length) return;

        setUploading(true);
        setError('');

        setImages(prev => {
            const hasMain = prev.some(img => img.is_main && (img.url || img.preview));
            const cleaned = prev.filter(img => img.url || img.preview || img.uploading);
            const newPlaceholders = validFiles.map((file, i) => ({
                url: '',
                is_main: !hasMain && cleaned.length === 0 && i === 0,
                preview: URL.createObjectURL(file),
                uploading: true,
            }));
            return [...cleaned, ...newPlaceholders];
        });

        try {
            const formData = new FormData();
            validFiles.forEach(file => formData.append('images', file));

            const res = await axios.post('/cameras/upload-multiple', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });

            setImages(prev => {
                const uploaded = res.data.images;
                let uploadIdx = 0;
                const updated = prev.map(img => {
                    if (!img.uploading) return img;
                    const result = uploaded[uploadIdx++];
                    if (img.preview) URL.revokeObjectURL(img.preview);
                    return result
                        ? { url: result.url, is_main: img.is_main, preview: null, uploading: false }
                        : img;
                });
                if (!updated.some(img => img.is_main) && updated.length) {
                    updated[0].is_main = true;
                }
                return updated;
            });
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to upload image(s)');
            setImages(prev => prev.filter(img => !img.uploading));
        } finally {
            setUploading(false);
        }
    };

    const handleFileInput = (e) => {
        uploadFiles(Array.from(e.target.files || []));
        e.target.value = '';
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setDragOver(false);
        uploadFiles(Array.from(e.dataTransfer.files || []));
    };

    const displaySrc = (img) => img.url || img.preview;
    const mainPreview = images.find(img => img.is_main && displaySrc(img))?.url
        || images.find(img => img.is_main && displaySrc(img))?.preview
        || images.find(img => displaySrc(img))?.url
        || images.find(img => displaySrc(img))?.preview;

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (uploading || images.some(img => img.uploading)) {
            setError('Please wait for images to finish uploading.');
            return;
        }
        setSaving(true);
        setError('');
        try {
            const payload = {
                ...form,
                category_id: Number(form.category_id),
                price: Number(form.price),
                stock: Number(form.stock),
                images: images.filter(img => img.url?.trim()),
            };
            if (isEdit) {
                await axios.put(`/cameras/${id}`, { ...payload, status: 'active' });
            } else {
                await axios.post('/cameras', payload);
            }
            setSuccess(true);
            setTimeout(() => navigate('/admin/cameras'), 1500);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to save camera. Please check all fields.');
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center py-24">
                <div className="w-8 h-8 border-3 border-emerald-600 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    return (
        <div className="space-y-6 max-w-5xl">
            <nav className="flex items-center gap-2 text-sm text-slate-500">
                <Link to="/admin" className="hover:text-emerald-600">Dashboard</Link>
                <IconChevronRight className="w-3 h-3" />
                <Link to="/admin/cameras" className="hover:text-emerald-600">Cameras</Link>
                <IconChevronRight className="w-3 h-3" />
                <span className="text-slate-900 font-medium">{isEdit ? 'Edit Camera' : 'Add Camera'}</span>
            </nav>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h2 className="page-header">{isEdit ? 'Edit Camera' : 'Add New Camera'}</h2>
                    <p className="page-subtitle">
                        {isEdit ? 'Update product details, stock and images' : 'Fill in product details to list a new security camera'}
                    </p>
                </div>
                <Link to="/admin/cameras" className="btn btn-secondary text-sm">
                    <HiArrowLeft className="w-4 h-4 mr-1.5" />
                    Back to Inventory
                </Link>
            </div>

            {error && (
                <div className="p-4 bg-red-50 text-red-700 rounded-lg border border-red-100 text-sm">{error}</div>
            )}
            {success && (
                <div className="p-4 bg-emerald-50 text-emerald-700 rounded-lg border border-emerald-100 text-sm flex items-center gap-2">
                    <IconCheck className="w-5 h-5" />
                    Camera saved successfully! Redirecting...
                </div>
            )}

            <form onSubmit={handleSubmit} className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                <div className="xl:col-span-2 space-y-6">
                    <Section title="Basic Information" subtitle="Product name, brand and category">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="sm:col-span-2">
                                <label className="block text-sm font-medium text-slate-700 mb-1">Camera Name *</label>
                                <input className="input" required placeholder="e.g. Bonfils Pro Vision 4K"
                                    value={form.name} onChange={e => update('name', e.target.value)} />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Brand *</label>
                                <input className="input" required placeholder="e.g. Bonfils"
                                    value={form.brand} onChange={e => update('brand', e.target.value)} />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">SKU Code *</label>
                                <input className="input" required placeholder="e.g. BF-PRO-4K-001"
                                    value={form.sku} onChange={e => update('sku', e.target.value)} />
                            </div>
                            <div className="sm:col-span-2">
                                <label className="block text-sm font-medium text-slate-700 mb-1">Category *</label>
                                <select className="input" required value={form.category_id}
                                    onChange={e => update('category_id', e.target.value)}>
                                    <option value="">Select category</option>
                                    {categories.map(cat => (
                                        <option key={cat.category_id} value={cat.category_id}>{cat.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="sm:col-span-2">
                                <label className="block text-sm font-medium text-slate-700 mb-1">Description *</label>
                                <textarea className="input" required rows={4}
                                    placeholder="Describe features, use cases, and what makes this camera special..."
                                    value={form.description} onChange={e => update('description', e.target.value)} />
                            </div>
                        </div>
                    </Section>

                    <Section title="Pricing & Inventory" subtitle="Set price and available stock quantity">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Price (USD) *</label>
                                <div className="relative">
                                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-medium">$</span>
                                    <input className="input pl-7" type="number" step="0.01" min="0" required placeholder="0.00"
                                        value={form.price} onChange={e => update('price', e.target.value)} />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Stock Quantity *</label>
                                <input className="input" type="number" min="0" required placeholder="e.g. 50"
                                    value={form.stock} onChange={e => update('stock', e.target.value)} />
                                <p className="text-xs text-slate-400 mt-1">Number of units available for sale</p>
                            </div>
                        </div>
                    </Section>

                    <Section title="Product Images" subtitle="Upload photos from your device or paste an image URL">
                        <div className="space-y-4">
                            {/* Local upload zone */}
                            <label
                                onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                                onDragLeave={() => setDragOver(false)}
                                onDrop={handleDrop}
                                className={`flex flex-col items-center justify-center gap-3 p-8 rounded-xl border-2 border-dashed cursor-pointer transition-all ${
                                    dragOver
                                        ? 'border-emerald-500 bg-emerald-50'
                                        : 'border-slate-200 bg-slate-50 hover:border-emerald-400 hover:bg-emerald-50/50'
                                }`}
                            >
                                <input
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp,image/gif"
                                    multiple
                                    className="hidden"
                                    onChange={handleFileInput}
                                    disabled={uploading}
                                />
                                <div className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center">
                                    {uploading ? (
                                        <div className="w-5 h-5 border-2 border-emerald-600 border-t-transparent rounded-full animate-spin" />
                                    ) : (
                                        <HiCloudArrowUp className="w-6 h-6 text-emerald-600" />
                                    )}
                                </div>
                                <div className="text-center">
                                    <p className="font-semibold text-slate-800">
                                        {uploading ? 'Uploading...' : 'Click to upload or drag & drop'}
                                    </p>
                                    <p className="text-xs text-slate-500 mt-1">JPG, PNG, WEBP, GIF — max 5MB each</p>
                                </div>
                            </label>

                            {/* Image list */}
                            {images.some(img => displaySrc(img) || img.uploading) && (
                                <div className="space-y-3">
                                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                                        {images.filter(img => img.url).length} image(s) added
                                    </p>
                                    {images.map((img, index) => {
                                        const src = displaySrc(img);
                                        if (!src && !img.uploading) return null;
                                        return (
                                            <div key={index} className="flex gap-3 items-start p-3 rounded-lg border border-slate-100 bg-white">
                                                <div className="w-20 h-20 rounded-lg bg-slate-100 border border-slate-200 flex-shrink-0 overflow-hidden flex items-center justify-center relative">
                                                    {src ? (
                                                        <img src={src} alt="" className="w-full h-full object-cover" />
                                                    ) : (
                                                        <IconImage className="w-6 h-6 text-slate-300" />
                                                    )}
                                                    {img.uploading && (
                                                        <div className="absolute inset-0 bg-white/70 flex items-center justify-center">
                                                            <div className="w-5 h-5 border-2 border-emerald-600 border-t-transparent rounded-full animate-spin" />
                                                        </div>
                                                    )}
                                                    {img.is_main && !img.uploading && (
                                                        <span className="absolute bottom-0 inset-x-0 bg-emerald-600 text-white text-[9px] font-bold text-center py-0.5">
                                                            MAIN
                                                        </span>
                                                    )}
                                                </div>
                                                <div className="flex-1 min-w-0 space-y-2">
                                                    {img.url ? (
                                                        <p className="text-xs text-slate-500 truncate flex items-center gap-1">
                                                            <HiLink className="w-3 h-3 flex-shrink-0" />
                                                            {img.url}
                                                        </p>
                                                    ) : (
                                                        <p className="text-xs text-emerald-600 font-medium">Uploading...</p>
                                                    )}
                                                    {!img.uploading && (
                                                        <button type="button" onClick={() => setMainImage(index)}
                                                            className={`text-xs font-medium flex items-center gap-1 ${img.is_main ? 'text-emerald-600' : 'text-slate-400 hover:text-emerald-600'}`}>
                                                            <HiStar className={`w-3.5 h-3.5 ${img.is_main ? 'fill-emerald-600' : ''}`} />
                                                            {img.is_main ? 'Main image' : 'Set as main'}
                                                        </button>
                                                    )}
                                                </div>
                                                {!img.uploading && (
                                                    <button type="button" onClick={() => removeImage(index)}
                                                        className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg">
                                                        <HiTrash className="w-4 h-4" />
                                                    </button>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            )}

                            {/* URL fallback */}
                            <div className="pt-2 border-t border-slate-100">
                                <p className="text-xs font-semibold text-slate-500 mb-2 flex items-center gap-1">
                                    <HiLink className="w-3.5 h-3.5" />
                                    Or paste an image URL
                                </p>
                                {images.map((img, index) => (
                                    !img.url && !img.preview && !img.uploading ? (
                                        <div key={`url-${index}`} className="flex gap-2 mb-2">
                                            <input className="input text-sm flex-1" placeholder="https://example.com/image.jpg"
                                                value={img.url} onChange={e => updateImage(index, e.target.value)} />
                                            {images.length > 1 && (
                                                <button type="button" onClick={() => removeImage(index)}
                                                    className="p-2 text-red-400 hover:bg-red-50 rounded-lg">
                                                    <HiTrash className="w-4 h-4" />
                                                </button>
                                            )}
                                        </div>
                                    ) : null
                                ))}
                                <button type="button" onClick={addImageField}
                                    className="btn btn-secondary text-sm w-full border-dashed mt-1">
                                    <HiPlus className="w-4 h-4 mr-1.5" />
                                    Add Image URL
                                </button>
                            </div>
                        </div>
                    </Section>

                    <Section title="Technical Specifications" subtitle="Camera hardware and performance details">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Resolution</label>
                                <input className="input" placeholder="e.g. 4K Ultra HD"
                                    value={form.resolution} onChange={e => update('resolution', e.target.value)} />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Field of View</label>
                                <input className="input" placeholder="e.g. 130° Wide Angle"
                                    value={form.field_of_view} onChange={e => update('field_of_view', e.target.value)} />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Storage Type</label>
                                <input className="input" placeholder="e.g. MicroSD, Cloud"
                                    value={form.storage_type} onChange={e => update('storage_type', e.target.value)} />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Connectivity</label>
                                <input className="input" placeholder="e.g. Wi-Fi 2.4GHz / 5GHz"
                                    value={form.connectivity} onChange={e => update('connectivity', e.target.value)} />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Power Source</label>
                                <input className="input" placeholder="e.g. Plug-in, PoE, Solar"
                                    value={form.power_source} onChange={e => update('power_source', e.target.value)} />
                            </div>
                            <div className="flex items-center">
                                <label className="flex items-center gap-3 cursor-pointer p-3 rounded-lg border border-slate-200 w-full hover:bg-slate-50">
                                    <input type="checkbox" checked={form.night_vision}
                                        onChange={e => update('night_vision', e.target.checked)}
                                        className="w-4 h-4 rounded text-emerald-600" />
                                    <div>
                                        <p className="text-sm font-medium text-slate-800">Night Vision</p>
                                        <p className="text-xs text-slate-500">IR enhanced low-light recording</p>
                                    </div>
                                </label>
                            </div>
                        </div>
                    </Section>
                </div>

                {/* Live preview sidebar */}
                <div className="space-y-4">
                    <div className="card overflow-hidden sticky top-24">
                        <div className="px-4 py-3 bg-slate-50 border-b border-slate-100">
                            <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Live Preview</p>
                        </div>
                        <div className="h-48 bg-slate-100 flex items-center justify-center">
                            {mainPreview ? (
                                <img src={mainPreview} alt="Preview" className="w-full h-full object-contain p-2" />
                            ) : (
                                <IconCamera className="w-12 h-12 text-slate-300" />
                            )}
                        </div>
                        <div className="p-4 space-y-2">
                            <p className="text-xs font-semibold text-emerald-600 uppercase">{form.brand || 'Brand'}</p>
                            <p className="font-bold text-slate-900 leading-tight">{form.name || 'Camera Name'}</p>
                            <p className="text-2xl font-extrabold text-emerald-700">
                                {form.price ? `$${Number(form.price).toFixed(2)}` : '$0.00'}
                            </p>
                            <div className="flex gap-2 flex-wrap">
                                {form.stock !== '' && (
                                    <span className={`badge ${Number(form.stock) > 0 ? 'badge-success' : 'badge-danger'}`}>
                                        {form.stock} in stock
                                    </span>
                                )}
                                {form.night_vision && <span className="badge badge-info">Night Vision</span>}
                            </div>
                            <p className="text-xs text-slate-500 line-clamp-3">{form.description || 'Product description will appear here...'}</p>
                        </div>
                        <div className="p-4 border-t border-slate-100 space-y-2">
                            <button type="submit" disabled={saving || success} className="w-full btn btn-primary py-3">
                                {saving ? 'Saving...' : isEdit ? 'Save Changes' : 'Publish Camera'}
                            </button>
                            <Link to="/admin/cameras" className="w-full btn btn-secondary py-2.5 text-center block text-sm">
                                Cancel
                            </Link>
                        </div>
                    </div>

                    <div className="card p-4 text-xs text-slate-500 space-y-2">
                        <p className="font-semibold text-slate-700">Tips</p>
                        <p>• Upload from your computer or paste a URL</p>
                        <p>• Use high-quality images (min 800×800px)</p>
                        <p>• SKU must be unique across all products</p>
                        <p>• Stock updates automatically when orders are placed</p>
                    </div>
                </div>
            </form>
        </div>
    );
};

export default AdminCameraForm;
