import React from 'react';
import { Routes, Route, Navigate, Outlet } from 'react-router-dom';

// Providers & Components
import { AuthProvider } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import LanguageContentSync from './components/LanguageContentSync';

// Layouts
import UserLayout from './layouts/UserLayout';
import AdminLayout from './layouts/AdminLayout';

// Public Pages
import Home from './pages/public/Home';
import About from './pages/public/About';
import Services from './pages/public/Services';
import ServiceDetails from './pages/public/ServiceDetails';
import HowItWorks from './pages/public/HowItWorks';
import Contact from './pages/public/Contact';
import Gallery from './pages/public/Gallery';
import Login from './pages/public/Login';
import Register from './pages/public/Register';
import AdminLogin from './pages/public/AdminLogin';
import VerifyAdminEmail from './pages/public/VerifyAdminEmail';

// User Dashboard Pages
import UserDashboard from './pages/user/UserDashboard';
import RequestForm from './pages/user/RequestForm';
import MyRequests from './pages/user/MyRequests';
import RequestDetails from './pages/user/RequestDetails';
import MyEstimates from './pages/user/MyEstimates';
import EstimateDetails from './pages/user/EstimateDetails';
import Payments from './pages/user/Payments';
import PaymentPage from './pages/user/PaymentPage';
import PaymentSuccess from './pages/user/PaymentSuccess';
import PaymentFailure from './pages/user/PaymentFailure';
import PaymentPending from './pages/user/PaymentPending';
import PaymentHistory from './pages/user/PaymentHistory';
import PaymentReceipt from './pages/user/PaymentReceipt';
import UserProfile from './pages/user/UserProfile';
import UserNotifications from './pages/user/UserNotifications';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminRequests from './pages/admin/AdminRequests';
import AdminRequestDetails from './pages/admin/AdminRequestDetails';
import AdminPayments from './pages/admin/AdminPayments';
import AdminServices from './pages/admin/AdminServices';
import AdminUsers from './pages/admin/AdminUsers';
import AdminNotifications from './pages/admin/AdminNotifications';
import AdminSettings from './pages/admin/AdminSettings';

// ─── Public Layout: wraps public pages with Navbar + Footer ───────────────────
const MainLayout = () => (
  <div className="flex flex-col min-h-screen">
    <Navbar />
    <div className="flex-1">
      <Outlet />
    </div>
    <Footer />
  </div>
);

// ─── 404 Not Found ────────────────────────────────────────────────────────────
const NotFound = () => (
  <div className="min-h-[60vh] flex items-center justify-center p-6 text-center">
    <div className="space-y-4">
      <h1 className="text-4xl font-black text-brand-950">404 - Page Not Found</h1>
      <p className="text-sm text-slate-600">The requested page does not exist on this platform.</p>
      <a href="/" className="inline-block px-5 py-2.5 bg-brand-900 text-white font-bold text-xs rounded-lg">
        Return to Home
      </a>
    </div>
  </div>
);

function App() {
  return (
    <AuthProvider>
      <NotificationProvider>
        <LanguageContentSync />
        <Routes>

          {/* ══════════════════════════════════════════════════════════════════
              USER DASHBOARD — standalone layout (UserLayout has its own sidebar)
              Must NOT be inside MainLayout — it has its own full-page layout
          ══════════════════════════════════════════════════════════════════ */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <UserLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<UserDashboard />} />
            <Route path="requests/new" element={<RequestForm />} />
            <Route path="requests" element={<MyRequests />} />
            <Route path="requests/:id" element={<RequestDetails />} />
            <Route path="estimates" element={<MyEstimates />} />
            <Route path="estimates/:id" element={<EstimateDetails />} />
            <Route path="payments" element={<Payments />} />
            <Route path="payments/history" element={<PaymentHistory />} />
            <Route path="payment" element={<Navigate to="/dashboard/payments" replace />} />
            <Route path="payment/:requestId" element={<PaymentPage />} />
            <Route path="payments/summary/:requestId" element={<PaymentPage />} />
            <Route path="payment-success" element={<PaymentSuccess />} />
            <Route path="payment-failure" element={<PaymentFailure />} />
            <Route path="payment-pending" element={<PaymentPending />} />
            <Route path="receipt/:id" element={<PaymentReceipt />} />
            <Route path="payments/:id" element={<PaymentReceipt />} />
            <Route path="profile" element={<UserProfile />} />
            <Route path="notifications" element={<UserNotifications />} />
          </Route>

          {/* Top-level convenient redirects for payment URLs */}
          <Route path="/payment/:requestId" element={<Navigate to="/dashboard/payment/:requestId" replace />} />
          <Route path="/payment" element={<Navigate to="/dashboard/payments" replace />} />
          <Route path="/payments" element={<Navigate to="/dashboard/payments" replace />} />

          {/* ══════════════════════════════════════════════════════════════════
              ADMIN COMMAND PORTAL — standalone layout (AdminLayout has sidebar)
              Must NOT be inside MainLayout — it has its own full-page layout
          ══════════════════════════════════════════════════════════════════ */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute adminOnly={true}>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="requests" element={<AdminRequests />} />
            <Route path="requests/:id" element={<AdminRequestDetails />} />
            <Route path="payments" element={<AdminPayments />} />
            <Route path="receipt/:id" element={<PaymentReceipt />} />
            <Route path="services" element={<AdminServices />} />
            <Route path="users" element={<AdminUsers />} />
            <Route path="notifications" element={<AdminNotifications />} />
            <Route path="settings" element={<AdminSettings />} />
          </Route>

          {/* ══════════════════════════════════════════════════════════════════
              PUBLIC WEBSITE — uses MainLayout (Navbar + content + Footer)
              Only pure public pages belong here
          ══════════════════════════════════════════════════════════════════ */}
          <Route element={<MainLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/services" element={<Services />} />
            <Route path="/services/:id" element={<ServiceDetails />} />
            <Route path="/how-it-works" element={<HowItWorks />} />
            <Route path="/gallery" element={<Gallery />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="/admin/verify-email" element={<VerifyAdminEmail />} />
            {/* 404 Fallback */}
            <Route path="*" element={<NotFound />} />
          </Route>

        </Routes>
      </NotificationProvider>
    </AuthProvider>
  );
}

export default App;
