import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useHoldRepeat } from '../hooks/useHoldRepeat';
import { IconImage } from '../components/icons';

const CatalogAddToCartButton = ({ camera, canAdd, outOfStock }) => {
    const { addToCart, canAddToCart } = useCart();

    const handleAdd = useCallback(() => {
        if (!canAddToCart(camera.camera_id, camera.stock)) return false;
        return addToCart(camera) ? undefined : false;
    }, [camera, addToCart, canAddToCart]);

    const holdAdd = useHoldRepeat(handleAdd, { disabled: !canAdd });

    return (
        <button
            type="button"
            {...holdAdd}
            className="flex-1 btn btn-primary text-sm disabled:opacity-50 disabled:cursor-not-allowed select-none"
            disabled={!canAdd}
            title={!canAdd ? (outOfStock ? 'Out of stock' : 'Maximum quantity already in cart') : 'Click or hold to add quickly'}
        >
            {!canAdd && !outOfStock ? 'Max in Cart' : 'Add to Cart'}
        </button>
    );
};

const Catalog = () => {
    const [cameras, setCameras] = useState([]);
    const [loading, setLoading] = useState(true);
    const { getCartQuantity, getRemainingStock, canAddToCart } = useCart();

    useEffect(() => {
        axios.get('/cameras')
            .then(res => setCameras(res.data))
            .catch(err => console.error(err))
            .finally(() => setLoading(false));
    }, []);

    if (loading) {
        return (
            <div className="flex items-center justify-center py-20">
                <div className="w-8 h-8 border-3 border-emerald-600 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h2 className="page-header">Security Camera Collection</h2>
                    <p className="page-subtitle">{cameras.length} products available</p>
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {cameras.length === 0 ? (
                    <div className="col-span-full card p-16 text-center">
                        <p className="text-slate-500 text-lg">No cameras available at the moment.</p>
                    </div>
                ) : cameras.map(camera => {
                    const inCart = getCartQuantity(camera.camera_id);
                    const remaining = getRemainingStock(camera.camera_id, camera.stock);
                    const canAdd = canAddToCart(camera.camera_id, camera.stock);
                    const outOfStock = camera.stock <= 0;

                    return (
                        <div key={camera.camera_id} className="card overflow-hidden group hover:shadow-md hover:border-emerald-200 transition-all">
                            <div className="h-56 bg-slate-100 flex items-center justify-center relative overflow-hidden">
                                {camera.main_image ? (
                                    <img src={camera.main_image} alt={camera.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                                ) : (
                                    <IconImage className="w-16 h-16 text-slate-300" />
                                )}
                                <div className="absolute top-3 right-3">
                                    <span className={`badge ${outOfStock ? 'badge-danger' : remaining <= 5 ? 'badge-warning' : 'badge-success'}`}>
                                        {outOfStock ? 'Out of Stock' : `${camera.stock} available`}
                                    </span>
                                </div>
                            </div>
                            <div className="p-5">
                                <p className="text-xs font-semibold text-emerald-600 uppercase tracking-wide">{camera.brand}</p>
                                <h3 className="mt-1 text-base font-bold text-slate-900 truncate">{camera.name}</h3>
                                <p className="mt-2 text-xl font-extrabold text-slate-900">${camera.price}</p>

                                {!outOfStock && (
                                    <p className="mt-2 text-xs text-slate-500">
                                        {inCart > 0 ? (
                                            <span>
                                                <span className="font-semibold text-emerald-700">{inCart} in cart</span>
                                                {' · '}
                                                <span>{remaining} left in stock</span>
                                            </span>
                                        ) : (
                                            <span>{camera.stock} unit{camera.stock !== 1 ? 's' : ''} in stock</span>
                                        )}
                                    </p>
                                )}

                                <div className="mt-4 flex gap-2">
                                    <Link to={`/camera/${camera.camera_id}`} className="flex-1 btn btn-secondary text-sm text-center">Details</Link>
                                    <CatalogAddToCartButton camera={camera} canAdd={canAdd} outOfStock={outOfStock} />
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default Catalog;
