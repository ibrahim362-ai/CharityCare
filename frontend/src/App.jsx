import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './store/authStore';

// Layouts
import MainLayout from './layouts/MainLayout';
import AdminLayout from './layouts/AdminLayout';

// Public Pages
import HomePage from './pages/public/HomePage';
import ChildrenPage from './pages/public/ChildrenPage';
import ChildDetailPage from './pages/public/ChildDetailPage';
import AboutPage from './pages/public/AboutPage';
import ContactPage from './pages/public/ContactPage';
import NewsPage from './pages/public/NewsPage';
import NewsDetailPage from './pages/public/NewsDetailPage';
import LoginPage from './pages/auth/LoginPage';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';
import ResetPasswordPage from './pages/auth/ResetPasswordPage';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import ManageChildrenPage from './pages/admin/ManageChildrenPage';
import ManageDonationsPage from './pages/admin/ManageDonationsPage';
import ReportsPage from './pages/admin/ReportsPage';
import DailyReportsPage from './pages/admin/DailyReportsPage';
import AttendancePage from './pages/admin/AttendancePage';
import AdoptersPage from './pages/admin/AdoptersPage';
import DonorsPage from './pages/admin/DonorsPage';
import InventoryPage from './pages/admin/InventoryPage';
import StockTransferPage from './pages/admin/StockTransferPage';
import SponsorshipsPage from './pages/admin/SponsorshipsPage';
import ManageStaffPage from './pages/admin/ManageStaffPage';

// Staff Pages
import StaffLoginPage from './pages/auth/StaffLoginPage';
import StaffProfilePage from './pages/staff/StaffProfilePage';

// Protected Route Component
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, isAuthenticated, token } = useAuthStore();

  // Check authentication
  if (!isAuthenticated || !token) {
    console.log('Not authenticated, redirecting to login');
    return <Navigate to="/login" replace />;
  }

  // Redirect admins/staff to admin panel if no specific route
  if (!allowedRoles && (user?.role === 'admin' || user?.role === 'staff')) {
    console.log('Admin/Staff user redirected to admin panel');
    return <Navigate to="/admin" replace />;
  }

  // Redirect all other users to home page if no specific route
  if (!allowedRoles) {
    console.log('User redirected to home page');
    return <Navigate to="/" replace />;
  }

  // Check role authorization
  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    console.log('Insufficient permissions:', { userRole: user?.role, allowedRoles });
    // Redirect based on role
    if (user?.role === 'admin' || user?.role === 'staff') {
      return <Navigate to="/admin" replace />;
    }
    return <Navigate to="/" replace />;
  }

  return children;
};

function App() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<MainLayout />}>
        <Route index element={<HomePage />} />
        <Route path="children" element={<ChildrenPage />} />
        <Route path="children/:id" element={<ChildDetailPage />} />
        <Route path="about" element={<AboutPage />} />
        <Route path="contact" element={<ContactPage />} />
        <Route path="news" element={<NewsPage />} />
        <Route path="news/:slug" element={<NewsDetailPage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="staff-login" element={<StaffLoginPage />} />
        <Route path="forgot-password" element={<ForgotPasswordPage />} />
        <Route path="reset-password/:token" element={<ResetPasswordPage />} />
      </Route>

      {/* Admin Routes - Separate Layout */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={['admin', 'staff']}>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<AdminDashboard />} />
        <Route path="children" element={<ManageChildrenPage />} />
        <Route path="inventory" element={<InventoryPage />} />
        <Route path="stock-transfer" element={<StockTransferPage />} />
        <Route path="sponsorships" element={<SponsorshipsPage />} />
        <Route path="donations" element={<ManageDonationsPage />} />
        <Route path="reports" element={<ReportsPage />} />
        <Route path="daily-reports" element={<DailyReportsPage />} />
        <Route path="attendance" element={<AttendancePage />} />
        <Route path="staff" element={<ManageStaffPage />} />
        <Route path="adopters" element={<AdoptersPage />} />
        <Route path="donors" element={<DonorsPage />} />
      </Route>

      {/* Staff Routes */}
      <Route path="/staff/profile" element={<StaffProfilePage />} />

      {/* 404 */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
