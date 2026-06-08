import { useCallback } from 'react';
import { useCart } from '../context/CartContext';
import { useNavigate, Link } from 'react-router-dom';
import { useHoldRepeat } from '../hooks/useHoldRepeat';
import { IconCart, IconImage } from '../components/icons';

const CartQuantityControls = ({ item }) => {
    const { cartItems, updateQuantity } = useCart();

    const getQty = useCallback(() =>
        cartItems.find(i => i.camera_id === item.camera_id)?.quantity ?? item.quantity,
    [cartItems, item.camera_id, item.quantity]);

    const atMax = item.stock != null && getQty() >= item.stock;

    const decHold = useHoldRepeat(() => {
        const qty = getQty();
        if (qty <= 1) return false;
        updateQuantity(item.camera_id, qty - 1);
    }, { disabled: getQty() <= 1 });

    const incHold = useHoldRepeat(() => {
        const qty = getQty();
        if (item.stock != null && qty >= item.stock) return false;
        updateQuantity(item.camera_id, qty + 1);
    }, { disabled: atMax });

    return (
        <div className="flex items-center border border-slate-200 rounded-lg overflow-hidden">
            <button type="button" {...decHold} className="px-3 py-1.5 hover:bg-slate-50 text-slate-600 select-none">−</button>
            <span className="px-4 py-1.5 border-x border-slate-200 text-sm font-medium">{getQty()}</span>
            <button
                type="button"
                {...incHold}
                disabled={atMax}
                className="px-3 py-1.5 hover:bg-slate-50 text-slate-600 disabled:opacity-40 disabled:cursor-not-allowed select-none"
            >+</button>
        </div>
    );
};

const Cart = () => {
    const { cartItems, removeFromCart, cartTotal } = useCart();
    const navigate = useNavigate();

    if (cartItems.length === 0) {
        return (
            <div className="card p-16 text-center max-w-lg mx-auto">
                <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-4">
                    <IconCart className="w-8 h-8 text-slate-400" />
                </div>
                <h2 className="text-2xl font-bold text-slate-900">Your cart is empty</h2>
                <p className="mt-2 text-slate-500">Looks like you haven't added any cameras yet.</p>
                <button onClick={() => navigate('/catalog')} className="mt-8 btn btn-primary">Browse Cameras</button>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div>
                <h2 className="page-header">Shopping Cart</h2>
                <p className="page-subtitle">{cartItems.length} item{cartItems.length !== 1 ? 's' : ''} in your cart</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-3">
                    {cartItems.map((item) => (
                        <div key={item.camera_id} className="card p-4 flex items-center gap-4">
                            <div className="w-20 h-20 bg-slate-100 rounded-lg flex items-center justify-center overflow-hidden flex-shrink-0">
                                {item.main_image ? (
                                    <img src={item.main_image} alt={item.name} className="w-full h-full object-cover" />
                                ) : (
                                    <IconImage className="w-8 h-8 text-slate-400" />
                                )}
                            </div>
                            <div className="flex-1 min-w-0">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <h3 className="font-bold text-slate-900">{item.name}</h3>
                                        <p className="text-sm text-slate-500">{item.brand}</p>
                                    </div>
                                    <p className="font-bold text-slate-900">${item.price}</p>
                                </div>
                                <div className="mt-1 text-xs text-slate-500">
                                    {item.stock != null && (
                                        <span>
                                            {item.quantity >= item.stock
                                                ? <span className="text-amber-600 font-medium">Max stock reached ({item.stock} available)</span>
                                                : <span>{item.stock - item.quantity} more available</span>
                                            }
                                        </span>
                                    )}
                                </div>
                                <div className="mt-3 flex justify-between items-center">
                                    <CartQuantityControls item={item} />
                                    <button onClick={() => removeFromCart(item.camera_id)} className="text-red-500 hover:text-red-700 text-sm font-medium">Remove</button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="card p-6 h-fit sticky top-24">
                    <h3 className="text-lg font-bold text-slate-900 mb-5">Order Summary</h3>
                    <div className="space-y-3 text-sm">
                        <div className="flex justify-between text-slate-600">
                            <span>Subtotal</span>
                            <span className="font-medium">${cartTotal.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-slate-600">
                            <span>Shipping</span>
                            <span className="text-emerald-600 font-medium">Free</span>
                        </div>
                        <div className="border-t border-slate-200 pt-3 flex justify-between text-lg font-bold text-slate-900">
                            <span>Total</span>
                            <span>${cartTotal.toFixed(2)}</span>
                        </div>
                    </div>
                    <Link to="/checkout" className="w-full btn btn-primary py-3 text-center block mt-6">Proceed to Checkout</Link>
                    <Link to="/catalog" className="w-full text-center block text-sm text-emerald-600 hover:text-emerald-700 mt-3">Continue Shopping</Link>
                </div>
            </div>
        </div>
    );
};

export default Cart;
