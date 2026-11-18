import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTranslation } from 'react-i18next';
import { Lock, AlertCircle, ArrowRight } from 'lucide-react';

const AdminLogin = () => {
  const { adminLogin } = useAuth();
  const { i18n } = useTranslation();
  const isMarathi = i18n.language === 'mr';
  const navigate = useNavigate();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await adminLogin(identifier, password);
      if (res.success) {
        navigate('/admin/dashboard', { replace: true });
      } else {
        setError(res.message || (isMarathi ? 'प्रवेश नाकारला: अवैध प्रशासकीय ओळखपत्रे.' : 'Access denied: Invalid administrative credentials.'));
      }
    } catch (err) {
      setError(err.response?.data?.message || (isMarathi ? 'प्रवेश नाकारला. प्रशासकीय अधिकृतता अयशस्वी.' : 'Access denied. Administrative authorization failed.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-slate-900 min-h-[85vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full bg-slate-950 rounded-2xl border border-slate-800 p-8 shadow-2xl space-y-6 text-white">
        
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex justify-center p-3 bg-white rounded-xl mx-auto shadow-sm">
            <img
              src="/morya-logo.png"
              alt="Morya Security Services logo"
              className="h-12 w-auto"
            />
          </div>
          <h2 className="text-2xl font-black text-white">
            {isMarathi ? 'प्रशासक लॉगिन' : 'Admin Login'}
          </h2>
          <p className="text-xs text-slate-400">
            {isMarathi ? 'मोर्या सिक्युरिटी सर्व्हिसेस' : 'Morya Security Services'}
          </p>
        </div>

        {error && (
          <div className="p-3 bg-red-950/70 border border-red-800 rounded-lg text-xs text-red-300 flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-300 mb-1">
              {isMarathi ? 'प्रशासक ईमेल किंवा मोबाईल क्रमांक' : 'Admin Email or Mobile Number'} *
            </label>
            <input
              type="text"
              required
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="e.g. admin@moryasecurity.in"
              className="w-full px-3.5 py-2.5 rounded-lg bg-slate-900 border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-accent-500 text-sm"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-300 mb-1">
              {isMarathi ? 'प्रशासक पासवर्ड' : 'Admin Password'} *
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="w-full px-3.5 py-2.5 rounded-lg bg-slate-900 border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-accent-500 text-sm"
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-red-700 hover:bg-red-600 text-white font-bold text-sm rounded-lg shadow-lg transition-colors flex items-center justify-center space-x-2 disabled:opacity-70"
            >
              <span>{loading ? (isMarathi ? 'पडताळणी होत आहे...' : 'Verifying...') : (isMarathi ? 'प्रशासक लॉगिन करा' : 'Admin Login')}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};

export default AdminLogin;
