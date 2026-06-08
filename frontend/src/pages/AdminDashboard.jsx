import { Routes, Route } from 'react-router-dom';
import AdminOverview from './AdminOverview';
import AdminCameraList from './AdminCameraList';
import AdminCameraForm from './AdminCameraForm';
import AdminOrderList from './AdminOrderList';
import AdminCustomers from './AdminCustomers';
import AdminCategories from './AdminCategories';
import AdminInventory from './AdminInventory';
import AdminReports from './AdminReports';
import AdminSettings from './AdminSettings';
import AdminProfile from './AdminProfile';

const AdminDashboard = () => {
    return (
        <Routes>
            <Route path="/" element={<AdminOverview />} />
            <Route path="/profile" element={<AdminProfile />} />
            <Route path="/cameras/add" element={<AdminCameraForm />} />
            <Route path="/cameras/edit/:id" element={<AdminCameraForm />} />
            <Route path="/cameras" element={<AdminCameraList />} />
            <Route path="/orders" element={<AdminOrderList />} />
            <Route path="/customers" element={<AdminCustomers />} />
            <Route path="/categories" element={<AdminCategories />} />
            <Route path="/inventory" element={<AdminInventory />} />
            <Route path="/reports" element={<AdminReports />} />
            <Route path="/settings" element={<AdminSettings />} />
        </Routes>
    );
};

export default AdminDashboard;
