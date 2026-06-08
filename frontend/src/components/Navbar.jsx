import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const Navbar = () => {
    const { user, logout } = useAuth();
    const { cartCount } = useCart();
    const navigate = useNavigate();

    const handleLogout = async () => {
        await logout();
        navigate('/login');
    };

    return (
        <nav className="bg-white shadow-sm border-b border-gray-200">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between h-16 items-center">
                    <div className="flex items-center space-x-8">
                        <Link to="/" className="text-2xl font-bold text-blue-600">
                            BONFILS CAMERA
                        </Link>
                        <div className="hidden md:flex space-x-4">
                            <Link to="/catalog" className="text-gray-600 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium">
                                Cameras
                            </Link>
                        </div>
                    </div>
                    
                        {user ? (
                            <>
                                <span className="text-sm text-gray-700 font-medium bg-gray-100 px-3 py-1 rounded-full">Admin: {user.name}</span>
                                <Link to="/admin" className="text-sm font-medium text-gray-600 hover:text-blue-600">
                                    Admin Panel
                                </Link>
                                <Link to="/cart" className="relative p-2 text-gray-600 hover:text-blue-600">
                                    <span className="sr-only">Cart</span>
                                    <span className="text-xl">🛒</span>
                                    {cartCount > 0 && (
                                        <span className="absolute top-0 right-0 bg-red-500 text-white text-[10px] font-bold rounded-full h-4 w-4 flex items-center justify-center">
                                            {cartCount}
                                        </span>
                                    )}
                                </Link>
                                <button 
                                    onClick={handleLogout}
                                    className="btn btn-secondary text-sm"
                                >
                                    Logout
                                </button>
                            </>
                        ) : (
                            <>
                                <Link to="/catalog" className="text-gray-600 hover:text-blue-600 px-3 py-2 text-sm font-medium">
                                    Cameras
                                </Link>
                                <Link to="/cart" className="relative p-2 text-gray-600 hover:text-blue-600 mr-4">
                                    <span className="sr-only">Cart</span>
                                    <span className="text-xl">🛒</span>
                                    {cartCount > 0 && (
                                        <span className="absolute top-0 right-0 bg-red-500 text-white text-[10px] font-bold rounded-full h-4 w-4 flex items-center justify-center">
                                            {cartCount}
                                        </span>
                                    )}
                                </Link>
                                <Link to="/login" className="text-gray-400 hover:text-gray-600 text-xs font-medium border border-gray-200 px-2 py-1 rounded">
                                    Admin Login
                                </Link>
                            </>
                        )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
