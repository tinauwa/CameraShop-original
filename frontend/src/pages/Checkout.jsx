import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { IconCheck, IconPhone, IconWhatsApp } from '../components/icons';

const Checkout = () => {
    const { cartItems, cartTotal, clearCart } = useCart();
    const { user } = useAuth();
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        first_name: '', last_name: '', email: '', location: '', phone_number: '', service_type: 'purchase'
    });

    useEffect(() => {
        if (user) {
            const parts = user.name?.split(' ') || [];
            setFormData(prev => ({
                ...prev,
                email: user.email || prev.email,
                first_name: parts[0] || prev.first_name,
                last_name: parts.slice(1).join(' ') || prev.last_name,
            }));
        }
    }, [user]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [orderSuccess, setOrderSuccess] = useState(false);

    if (cartItems.length === 0 && !orderSuccess) {
        return (
            <div className="card p-12 text-center max-w-lg mx-auto">
                <h2 className="text-2xl font-bold text-slate-900">Your cart is empty</h2>
                <button onClick={() => navigate('/catalog')} className="mt-4 btn btn-primary">Go to Catalog</button>
            </div>
        );
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            await axios.post('/orders', {
                ...formData,
                total_amount: cartTotal,
                items: cartItems.map(item => ({
                    camera_id: item.camera_id,
                    quantity: item.quantity,
                    price: item.price
                }))
            });
            clearCart();
            setOrderSuccess(true);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to place order. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    if (orderSuccess) {
        return (
            <div className="card p-12 text-center max-w-2xl mx-auto">
                <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-4">
                    <IconCheck className="w-8 h-8" />
                </div>
                <h2 className="text-3xl font-bold text-slate-900">Order Placed Successfully!</h2>
                <p className="mt-4 text-slate-600">
                    Thank you for your order for <strong>{formData.service_type === 'installation' ? 'Installation' : 'Purchase'}</strong>. Our team will review it shortly.
                </p>
                <div className="mt-8 p-6 bg-emerald-50 rounded-xl inline-block text-left border border-emerald-100">
                    <h3 className="font-bold text-emerald-800 text-lg mb-2">Next Steps</h3>
                    <p className="text-emerald-700">Please call or message us to confirm your delivery:</p>
                    <div className="mt-3 space-y-2 font-bold text-emerald-900">
                        <p className="flex items-center gap-2"><IconPhone className="w-5 h-5" /> 0795708460</p>
                        <p className="flex items-center gap-2"><IconWhatsApp className="w-5 h-5" /> WhatsApp: 0795708460</p>
                    </div>
                </div>
                <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
                    <button onClick={() => navigate('/catalog')} className="btn btn-primary">Return to Shop</button>
                    {user && user.role !== 'admin' && (
                        <Link to="/my-orders" className="btn btn-secondary">View My Orders</Link>
                    )}
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div>
                <h2 className="page-header">Checkout</h2>
                <p className="page-subtitle">
                    {user ? 'Complete your delivery details' : 'No account needed — fill in your details to place your order'}
                </p>
            </div>

            {!user && (
                <div className="card p-4 bg-sky-50 border-sky-100 text-sm text-sky-800">
                    <Link to="/login" className="font-semibold text-emerald-700 hover:underline">Sign in</Link>
                    {' '}or{' '}
                    <Link to="/register" className="font-semibold text-emerald-700 hover:underline">create an account</Link>
                    {' '}to track your orders after checkout.
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="card p-6 lg:p-8">
                    <h3 className="text-lg font-bold text-slate-900 mb-6">Delivery & Service Information</h3>
                    {error && (
                        <div className="mb-6 p-4 bg-red-50 text-red-700 rounded-lg border border-red-100 text-sm">{error}</div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="p-4 bg-emerald-50 rounded-lg border border-emerald-100">
                            <label className="block text-sm font-bold text-emerald-800 mb-2">What service do you need?</label>
                            <div className="flex gap-6">
                                {['purchase', 'installation'].map(type => (
                                    <label key={type} className="flex items-center gap-2 cursor-pointer">
                                        <input
                                            type="radio" name="service_type" value={type}
                                            checked={formData.service_type === type}
                                            onChange={e => setFormData({ ...formData, service_type: e.target.value })}
                                            className="w-4 h-4 text-emerald-600"
                                        />
                                        <span className="text-sm font-medium text-slate-700">
                                            {type === 'purchase' ? 'Buy Only' : 'Buy & Installation'}
                                        </span>
                                    </label>
                                ))}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">First Name</label>
                                <input className="input" required value={formData.first_name} onChange={e => setFormData({ ...formData, first_name: e.target.value })} />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Second Name</label>
                                <input className="input" required value={formData.last_name} onChange={e => setFormData({ ...formData, last_name: e.target.value })} />
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Email Address</label>
                            <input type="email" className="input" required value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Location / Address</label>
                            <textarea className="input" required rows="3" value={formData.location} onChange={e => setFormData({ ...formData, location: e.target.value })} />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Phone Number</label>
                            <input className="input" required value={formData.phone_number} onChange={e => setFormData({ ...formData, phone_number: e.target.value })} />
                        </div>
                        <button type="submit" disabled={loading} className="w-full btn btn-primary py-4 text-lg mt-2">
                            {loading ? 'Processing Order...' : 'Confirm & Place Order'}
                        </button>
                    </form>
                </div>

                <div className="card p-6 lg:p-8 h-fit sticky top-24">
                    <h3 className="text-lg font-bold text-slate-900 mb-5">Order Summary</h3>
                    <div className="space-y-3 max-h-80 overflow-y-auto mb-5">
                        {cartItems.map(item => (
                            <div key={item.camera_id} className="flex justify-between items-center p-3 bg-slate-50 rounded-lg">
                                <div className="flex items-center gap-3">
                                    <div className="w-12 h-12 bg-white rounded-lg overflow-hidden flex-shrink-0">
                                        {item.main_image && <img src={item.main_image} alt={item.name} className="w-full h-full object-cover" />}
                                    </div>
                                    <div>
                                        <p className="font-semibold text-slate-800 text-sm">{item.name}</p>
                                        <p className="text-xs text-slate-500">Qty: {item.quantity} × ${item.price}</p>
                                    </div>
                                </div>
                                <p className="font-bold text-slate-900">${(item.price * item.quantity).toFixed(2)}</p>
                            </div>
                        ))}
                    </div>
                    <div className="border-t border-slate-200 pt-4 space-y-2">
                        <div className="flex justify-between text-slate-600 text-sm">
                            <span>Subtotal</span><span>${cartTotal.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-slate-600 text-sm">
                            <span>Service</span>
                            <span className="badge badge-success capitalize">{formData.service_type}</span>
                        </div>
                        <div className="flex justify-between text-xl font-bold text-emerald-700 pt-2">
                            <span>Total</span><span>${cartTotal.toFixed(2)}</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Checkout;
