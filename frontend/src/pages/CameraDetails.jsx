import { useState, useEffect, useCallback } from 'react';
import { useHoldRepeat } from '../hooks/useHoldRepeat';
import { useParams, Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useCart } from '../context/CartContext';
import {
    IconCamera, IconImage, IconShield, IconCheck,
    IconChevronRight, IconCart
} from '../components/icons';
import {
    HiVideoCamera, HiMoon, HiServerStack, HiWifi, HiBolt, HiEye,
    HiTag, HiCube, HiArrowLeft
} from 'react-icons/hi2';

const specIcon = {
    resolution: HiVideoCamera,
    night_vision: HiMoon,
    storage_type: HiServerStack,
    connectivity: HiWifi,
    power_source: HiBolt,
    field_of_view: HiEye,
};

const buildSpecs = (camera) => [
    { key: 'resolution', label: 'Resolution', value: camera.resolution || '1080p Full HD' },
    { key: 'night_vision', label: 'Night Vision', value: camera.night_vision ? 'Yes — IR enhanced' : 'Standard low-light' },
    { key: 'storage_type', label: 'Storage', value: camera.storage_type || 'MicroSD + Cloud backup' },
    { key: 'connectivity', label: 'Connectivity', value: camera.connectivity || 'Wi-Fi 2.4GHz' },
    { key: 'power_source', label: 'Power', value: camera.power_source || 'Plug-in adapter' },
    { key: 'field_of_view', label: 'Field of View', value: camera.field_of_view || '110° wide angle' },
];

const highlights = (camera) => [
    'Professional-grade image quality for home & business',
    camera.night_vision ? 'Advanced night vision for 24/7 monitoring' : 'Reliable day-and-night surveillance',
    'Easy mobile app setup and live viewing',
    'Motion detection with instant phone alerts',
    'Free delivery on all orders',
];

const CameraDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { addToCart, getCartQuantity, getRemainingStock, canAddToCart } = useCart();
    const [camera, setCamera] = useState(null);
    const [related, setRelated] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [activeImage, setActiveImage] = useState(0);
    const [quantity, setQuantity] = useState(1);
    const [added, setAdded] = useState(false);

    useEffect(() => {
        setLoading(true);
        setError('');
        Promise.all([
            axios.get(`/cameras/${id}`),
            axios.get('/cameras'),
        ])
            .then(([detailRes, listRes]) => {
                setCamera(detailRes.data);
                setRelated(listRes.data.filter(c => c.camera_id !== Number(id)).slice(0, 3));
            })
            .catch(() => setError('Product not found or unavailable.'))
            .finally(() => setLoading(false));
    }, [id]);

    const images = camera?.images?.length
        ? camera.images.map(img => img.image_url)
        : camera?.main_image
            ? [camera.main_image]
            : [];

    const inCart = camera ? getCartQuantity(camera.camera_id) : 0;
    const remaining = camera ? getRemainingStock(camera.camera_id, camera.stock) : 0;
    const canAdd = camera ? canAddToCart(camera.camera_id, camera.stock) : false;

    useEffect(() => {
        if (camera) {
            const left = getRemainingStock(camera.camera_id, camera.stock);
            setQuantity(q => left <= 0 ? 1 : Math.min(q, left));
        }
    }, [inCart, camera?.camera_id, camera?.stock]);

    const productPayload = camera ? {
        camera_id: camera.camera_id,
        name: camera.name,
        brand: camera.brand,
        price: camera.price,
        stock: camera.stock,
        main_image: camera.main_image || images[0],
    } : null;

    const handleAddToCart = useCallback((isRepeat = false) => {
        if (!camera || !productPayload) return false;
        if (!canAddToCart(camera.camera_id, camera.stock)) return false;

        const left = getRemainingStock(camera.camera_id, camera.stock);
        const toAdd = isRepeat ? 1 : Math.min(quantity, left);
        const success = addToCart(productPayload, toAdd);

        if (success && !isRepeat) {
            setAdded(true);
            setTimeout(() => setAdded(false), 2000);
        }
        return success ? undefined : false;
    }, [camera, productPayload, quantity, addToCart, canAddToCart, getRemainingStock, images]);

    const addToCartHold = useHoldRepeat(handleAddToCart, { disabled: !canAdd });

    const decQtyHold = useHoldRepeat(() => {
        setQuantity(q => (q <= 1 ? q : q - 1));
    }, { disabled: !canAdd });

    const incQtyHold = useHoldRepeat(() => {
        let atMax = false;
        setQuantity(q => {
            const left = camera ? getRemainingStock(camera.camera_id, camera.stock) : 0;
            if (q >= left) {
                atMax = true;
                return q;
            }
            return q + 1;
        });
        if (atMax) return false;
    }, { disabled: !canAdd || quantity >= remaining });

    if (loading) {
        return (
            <div className="flex items-center justify-center py-24">
                <div className="w-8 h-8 border-3 border-emerald-600 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    if (error || !camera) {
        return (
            <div className="card p-16 text-center max-w-lg mx-auto">
                <IconCamera className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                <h2 className="text-xl font-bold text-slate-900">Product Not Found</h2>
                <p className="text-slate-500 mt-2">{error}</p>
                <Link to="/catalog" className="btn btn-primary mt-6">Back to Catalog</Link>
            </div>
        );
    }

    const specs = buildSpecs(camera);
    const features = highlights(camera);

    return (
        <div className="space-y-8 max-w-6xl mx-auto">
            {/* Breadcrumb */}
            <nav className="flex items-center gap-2 text-sm text-slate-500">
                <Link to="/" className="hover:text-emerald-600">Home</Link>
                <IconChevronRight className="w-3 h-3" />
                <Link to="/catalog" className="hover:text-emerald-600">Cameras</Link>
                <IconChevronRight className="w-3 h-3" />
                <span className="text-slate-900 font-medium truncate">{camera.name}</span>
            </nav>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
                {/* Gallery */}
                <div className="space-y-4">
                    <div className="card overflow-hidden aspect-square bg-slate-100 flex items-center justify-center relative">
                        {images.length > 0 ? (
                            <img
                                src={images[activeImage]}
                                alt={camera.name}
                                className="w-full h-full object-contain p-4"
                            />
                        ) : (
                            <IconImage className="w-24 h-24 text-slate-300" />
                        )}
                        <div className="absolute top-4 left-4">
                            <span className={`badge ${camera.stock > 0 ? 'badge-success' : 'badge-danger'}`}>
                                {camera.stock > 0 ? `${camera.stock} in stock` : 'Out of stock'}
                            </span>
                        </div>
                    </div>
                    {images.length > 1 && (
                        <div className="flex gap-3 overflow-x-auto pb-1">
                            {images.map((url, idx) => (
                                <button
                                    key={idx}
                                    onClick={() => setActiveImage(idx)}
                                    className={`flex-shrink-0 w-20 h-20 rounded-lg border-2 overflow-hidden bg-slate-100 transition-all ${
                                        activeImage === idx ? 'border-emerald-500 ring-2 ring-emerald-200' : 'border-slate-200 hover:border-emerald-300'
                                    }`}
                                >
                                    <img src={url} alt="" className="w-full h-full object-cover" />
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                {/* Product info */}
                <div className="space-y-6">
                    <div>
                        {camera.category_name && (
                            <span className="text-xs font-bold text-emerald-600 uppercase tracking-widest">{camera.category_name}</span>
                        )}
                        <p className="text-sm font-semibold text-slate-500 mt-1">{camera.brand}</p>
                        <h1 className="text-3xl font-extrabold text-slate-900 mt-2 leading-tight">{camera.name}</h1>
                        <p className="text-sm text-slate-400 mt-2">SKU: {camera.sku}</p>
                    </div>

                    <div className="flex items-baseline gap-3">
                        <span className="text-4xl font-extrabold text-emerald-700">${Number(camera.price).toFixed(2)}</span>
                        <span className="text-sm text-slate-500">Free delivery</span>
                    </div>

                    <p className="text-slate-600 leading-relaxed">{camera.description}</p>

                    {/* Quantity & CTA */}
                    <div className="card p-5 space-y-4">
                        <div className="p-3 rounded-lg bg-slate-50 border border-slate-100 text-sm">
                            <div className="flex justify-between items-center">
                                <span className="text-slate-600">Available in stock</span>
                                <span className={`font-bold ${camera.stock <= 0 ? 'text-red-600' : camera.stock <= 5 ? 'text-amber-600' : 'text-emerald-700'}`}>
                                    {camera.stock} unit{camera.stock !== 1 ? 's' : ''}
                                </span>
                            </div>
                            {inCart > 0 && (
                                <div className="flex justify-between items-center mt-1.5 pt-1.5 border-t border-slate-200">
                                    <span className="text-slate-600">In your cart</span>
                                    <span className="font-semibold text-emerald-700">{inCart}</span>
                                </div>
                            )}
                            {remaining > 0 && inCart > 0 && (
                                <div className="flex justify-between items-center mt-1">
                                    <span className="text-slate-600">You can add</span>
                                    <span className="font-semibold text-slate-900">{remaining} more</span>
                                </div>
                            )}
                        </div>

                        <div className="flex items-center justify-between">
                            <span className="text-sm font-medium text-slate-700">Quantity to add</span>
                            <div className="flex items-center border border-slate-200 rounded-lg overflow-hidden">
                                <button
                                    type="button"
                                    {...decQtyHold}
                                    disabled={!canAdd}
                                    className="px-4 py-2 hover:bg-slate-50 text-slate-600 disabled:opacity-40 select-none"
                                >−</button>
                                <span className="px-5 py-2 border-x border-slate-200 font-semibold min-w-[3rem] text-center">{quantity}</span>
                                <button
                                    type="button"
                                    {...incQtyHold}
                                    disabled={!canAdd || quantity >= remaining}
                                    className="px-4 py-2 hover:bg-slate-50 text-slate-600 disabled:opacity-40 select-none"
                                >+</button>
                            </div>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-3">
                            <button
                                type="button"
                                {...addToCartHold}
                                disabled={!canAdd}
                                className="flex-1 btn btn-primary py-3.5 text-base disabled:opacity-50 disabled:cursor-not-allowed select-none"
                            >
                                {added ? (
                                    <><IconCheck className="w-5 h-5 mr-2" /> Added to Cart!</>
                                ) : !canAdd && camera.stock > 0 ? (
                                    <><IconCart className="w-5 h-5 mr-2" /> Max Qty in Cart</>
                                ) : (
                                    <><IconCart className="w-5 h-5 mr-2" /> Add to Cart</>
                                )}
                            </button>
                            <Link
                                to="/cart"
                                className="btn btn-secondary py-3.5 text-base text-center"
                            >
                                View Cart {inCart > 0 && `(${inCart})`}
                            </Link>
                        </div>
                    </div>

                    {/* Trust badges */}
                    <div className="grid grid-cols-3 gap-3">
                        {[
                            { icon: IconShield, label: '2-Year Warranty' },
                            { icon: IconCamera, label: 'Genuine Product' },
                            { icon: IconCheck, label: 'Expert Support' },
                        ].map(({ icon: Icon, label }) => (
                            <div key={label} className="text-center p-3 bg-emerald-50 rounded-xl border border-emerald-100">
                                <Icon className="w-5 h-5 text-emerald-600 mx-auto mb-1" />
                                <p className="text-[11px] font-semibold text-emerald-800">{label}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Specifications */}
            <div className="card overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-100 bg-slate-50">
                    <h2 className="font-bold text-slate-900 text-lg">Technical Specifications</h2>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-slate-100">
                    {specs.map(({ key, label, value }) => {
                        const Icon = specIcon[key] || HiTag;
                        return (
                            <div key={key} className="flex items-start gap-4 p-5">
                                <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center flex-shrink-0">
                                    <Icon className="w-5 h-5 text-emerald-600" />
                                </div>
                                <div>
                                    <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">{label}</p>
                                    <p className="font-semibold text-slate-900 mt-0.5">{value}</p>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Features */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="card p-6">
                    <h2 className="font-bold text-slate-900 text-lg mb-4">Key Features</h2>
                    <ul className="space-y-3">
                        {features.map((feature, i) => (
                            <li key={i} className="flex items-start gap-3 text-slate-600">
                                <div className="w-5 h-5 rounded-full bg-emerald-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                                    <IconCheck className="w-3 h-3 text-emerald-600" />
                                </div>
                                {feature}
                            </li>
                        ))}
                    </ul>
                </div>

                <div className="card p-6 bg-gradient-to-br from-emerald-600 to-emerald-700 text-white">
                    <h2 className="font-bold text-lg mb-2">Need Installation?</h2>
                    <p className="text-emerald-100 text-sm leading-relaxed mb-4">
                        We offer professional camera installation across Rwanda. Select "Buy & Installation" at checkout and our team will contact you to schedule setup.
                    </p>
                    <div className="flex items-center gap-2 text-sm font-semibold">
                        <HiCube className="w-5 h-5" />
                        <span>Call 0795708460 for expert advice</span>
                    </div>
                </div>
            </div>

            {/* Related products */}
            {related.length > 0 && (
                <div>
                    <div className="flex items-center justify-between mb-5">
                        <h2 className="font-bold text-slate-900 text-lg">You May Also Like</h2>
                        <Link to="/catalog" className="text-sm text-emerald-600 hover:text-emerald-700 font-medium flex items-center gap-1">
                            View all <IconChevronRight className="w-4 h-4" />
                        </Link>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                        {related.map(item => (
                            <Link
                                key={item.camera_id}
                                to={`/camera/${item.camera_id}`}
                                className="card overflow-hidden hover:shadow-md hover:border-emerald-200 transition-all group"
                            >
                                <div className="h-40 bg-slate-100 flex items-center justify-center overflow-hidden">
                                    {item.main_image ? (
                                        <img src={item.main_image} alt={item.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                                    ) : (
                                        <IconImage className="w-10 h-10 text-slate-300" />
                                    )}
                                </div>
                                <div className="p-4">
                                    <p className="text-xs text-emerald-600 font-semibold">{item.brand}</p>
                                    <p className="font-semibold text-slate-900 truncate mt-0.5">{item.name}</p>
                                    <p className="font-bold text-emerald-700 mt-1">${item.price}</p>
                                </div>
                            </Link>
                        ))}
                    </div>
                </div>
            )}

            <button
                onClick={() => navigate('/catalog')}
                className="flex items-center gap-2 text-sm text-slate-500 hover:text-emerald-600 transition-colors"
            >
                <HiArrowLeft className="w-4 h-4" />
                Back to all cameras
            </button>
        </div>
    );
};

export default CameraDetails;
