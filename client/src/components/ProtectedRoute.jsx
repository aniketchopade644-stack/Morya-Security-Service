import React from 'react';
import { Navigate, useLocation, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShieldAlert } from 'lucide-react';

/**
 * ProtectedRoute
 *
 * When used as a parent route wrapper (wrapping a layout like AdminLayout or UserLayout),
 * it must render <Outlet /> so React Router can inject child route content.
 * The `children` prop is used when the component itself needs to wrap a layout
 * that already renders <Outlet /> internally.
 *
 * Usage (parent layout pattern):
 *   <Route path="/admin" element={<ProtectedRoute adminOnly><AdminLayout /></ProtectedRoute>}>
 *     <Route path="dashboard" element={<AdminDashboard />} />
 *   </Route>
 */
const ProtectedRoute = ({ children, adminOnly = false }) => {
  const { user, isAuthenticated, loading, isAdmin } = useAuth();
  const location = useLocation();

  // Show spinner while verifying session
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-4 border-brand-800 border-t-accent-600 rounded-full animate-spin mx-auto"></div>
          <p className="text-sm text-slate-600 font-medium">Verifying authorization...</p>
        </div>
      </div>
    );
  }

  // Not logged in → redirect to login
  if (!isAuthenticated) {
    const redirectPath = adminOnly ? '/admin/login' : '/login';
    return <Navigate to={redirectPath} state={{ from: location }} replace />;
  }

  // Logged in but not admin → show access denied
  if (adminOnly && !isAdmin) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-white p-8 rounded-xl shadow-lg border border-red-200 text-center space-y-4">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto text-red-600">
            <ShieldAlert className="w-10 h-10" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900">403 - Access Denied</h2>
          <p className="text-sm text-slate-600">
            You do not have administrative privileges to access this command area. This attempt has been logged for security.
          </p>
          <div className="pt-2">
            <a
              href="/dashboard"
              className="inline-block px-5 py-2.5 bg-brand-900 hover:bg-brand-800 text-white text-sm font-semibold rounded-lg transition-colors"
            >
              Return to User Dashboard
            </a>
          </div>
        </div>
      </div>
    );
  }

  // Authenticated and authorized — render children (the layout)
  // The layout (AdminLayout / UserLayout) renders <Outlet /> internally
  // which injects the matched child route's component.
  return children;
};

export default ProtectedRoute;
