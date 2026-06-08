import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import AdminLogin from './pages/AdminLogin';
import Register from './pages/Register';
import AdminDashboard from './pages/AdminDashboard';
import Catalog from './pages/Catalog';
import Home from './pages/Home';
import Checkout from './pages/Checkout';
import Cart from './pages/Cart';
import ChangePassword from './pages/ChangePassword';
import Profile from './pages/Profile';
import MyOrders from './pages/MyOrders';
import UserDashboard from './pages/UserDashboard';
import CameraDetails from './pages/CameraDetails';

const Loading = () => (
    <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-3 border-emerald-600 border-t-transparent rounded-full animate-spin" />
    </div>
);

const ProtectedRoute = ({ children, role }) => {
    const { user, loading } = useAuth();
    if (loading) return <Loading />;
    if (!user) return <Navigate to="/login" />;
    if (role && user.role !== role) return <Navigate to="/" />;
    return children;
};

const CustomerRoute = ({ children }) => {
    const { user, loading } = useAuth();
    if (loading) return <Loading />;
    if (!user) return <Navigate to="/login" />;
    if (user.role === 'admin') return <Navigate to="/admin" />;
    return children;
};

function App() {
    return (
        <AuthProvider>
            <CartProvider>
                <Router>
                    <Layout>
                        <Routes>
                            <Route path="/" element={<Home />} />
                            <Route path="/login" element={<Login />} />
                            <Route path="/admin/login" element={<AdminLogin />} />
                            <Route path="/register" element={<Register />} />
                            <Route path="/change-password" element={<ChangePassword />} />
                            <Route path="/forgot-password" element={<Navigate to="/change-password" replace />} />
                            <Route path="/catalog" element={<Catalog />} />
                            <Route path="/camera/:id" element={<CameraDetails />} />
                            <Route path="/cart" element={<Cart />} />
                            <Route path="/checkout" element={<Checkout />} />
                            <Route path="/dashboard" element={
                                <CustomerRoute><UserDashboard /></CustomerRoute>
                            } />
                            <Route path="/my-orders" element={
                                <CustomerRoute><MyOrders /></CustomerRoute>
                            } />
                            <Route path="/profile" element={
                                <CustomerRoute><Profile /></CustomerRoute>
                            } />
                            <Route path="/admin/*" element={
                                <ProtectedRoute role="admin"><AdminDashboard /></ProtectedRoute>
                            } />
                        </Routes>
                    </Layout>
                </Router>
            </CartProvider>
        </AuthProvider>
    );
}

export default App;
