import { createContext, useState, useContext, useEffect } from 'react';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
    const [cartItems, setCartItems] = useState(() => {
        const savedCart = localStorage.getItem('cart');
        return savedCart ? JSON.parse(savedCart) : [];
    });

    useEffect(() => {
        localStorage.setItem('cart', JSON.stringify(cartItems));
    }, [cartItems]);

    const getCartQuantity = (cameraId) =>
        cartItems.find(item => item.camera_id === cameraId)?.quantity || 0;

    const getRemainingStock = (cameraId, stock) =>
        Math.max(0, Number(stock) - getCartQuantity(cameraId));

    const canAddToCart = (cameraId, stock) =>
        getRemainingStock(cameraId, stock) > 0;

    const addToCart = (product, qty = 1) => {
        const stock = Number(product.stock ?? 0);
        if (stock <= 0) return false;

        let added = false;
        setCartItems(prev => {
            const existing = prev.find(item => item.camera_id === product.camera_id);
            if (existing) {
                const maxAllowed = Number(existing.stock ?? stock);
                const newQty = Math.min(existing.quantity + qty, maxAllowed);
                if (newQty === existing.quantity) return prev;
                added = true;
                return prev.map(item =>
                    item.camera_id === product.camera_id
                        ? { ...item, quantity: newQty, stock: maxAllowed }
                        : item
                );
            }
            const initialQty = Math.min(qty, stock);
            if (initialQty <= 0) return prev;
            added = true;
            return [...prev, { ...product, quantity: initialQty, stock }];
        });
        return added;
    };

    const removeFromCart = (id) => {
        setCartItems(prev => prev.filter(item => item.camera_id !== id));
    };

    const updateQuantity = (id, quantity) => {
        if (quantity < 1) return;
        setCartItems(prev => prev.map(item => {
            if (item.camera_id !== id) return item;
            const max = Number(item.stock ?? Infinity);
            return { ...item, quantity: Math.min(quantity, max) };
        }));
    };

    const clearCart = () => {
        setCartItems([]);
    };

    const cartTotal = cartItems.reduce((total, item) => total + (item.price * item.quantity), 0);
    const cartCount = cartItems.reduce((count, item) => count + item.quantity, 0);

    return (
        <CartContext.Provider value={{
            cartItems,
            addToCart,
            removeFromCart,
            updateQuantity,
            clearCart,
            cartTotal,
            cartCount,
            getCartQuantity,
            getRemainingStock,
            canAddToCart,
        }}>
            {children}
        </CartContext.Provider>
    );
};

export const useCart = () => useContext(CartContext);
