import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTranslation } from 'react-i18next';
import { Lock, AlertCircle, ArrowRight, Shield } from 'lucide-react';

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
    <div className="bg-[#F3F6FA] min-h-[85vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full bg-white rounded-2xl border border-[#E2E8F0] p-8 shadow-xs space-y-6 text-[#263445]">
        
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex justify-center p-2.5 bg-[#F3F6FA] border border-[#E2E8F0] rounded-xl mx-auto shadow-2xs">
            <img
              src="/morya-logo.png"
              alt="Morya Security Services logo"
              className="h-12 w-auto object-contain"
            />
          </div>
          <h2 className="text-2xl font-black text-[#142B4A]">
            {isMarathi ? 'प्रशासक लॉगिन' : 'Admin Login'}
          </h2>
          <p className="text-xs text-[#64748B]">
            {isMarathi ? 'मोर्या सिक्युरिटी सर्व्हिसेस • प्रशासकीय कक्ष' : 'Morya Security Services • Administrative Portal'}
          </p>
        </div>

        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700 flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-[#263445] mb-1">
              {isMarathi ? 'प्रशासक ईमेल किंवा मोबाईल क्रमांक' : 'Admin Email or Mobile Number'} *
            </label>
            <input
              type="text"
              required
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder={isMarathi ? 'प्रशासक ईमेल किंवा मोबाईल क्रमांक टाका' : 'Enter admin email or mobile'}
              className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-[#E2E8F0] text-[#263445] focus:outline-none focus:ring-2 focus:ring-[#142B4A] text-sm"
            />
          </div>

          <div>
            <label className="block font-semibold text-[#263445] mb-1">
              {isMarathi ? 'प्रशासक पासवर्ड' : 'Admin Password'} *
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-[#E2E8F0] text-[#263445] focus:outline-none focus:ring-2 focus:ring-[#142B4A] text-sm"
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 bg-[#142B4A] hover:bg-[#2457A7] text-white font-bold text-sm rounded-lg shadow-xs transition-colors flex items-center justify-center space-x-2 disabled:opacity-70"
            >
              <span>{loading ? (isMarathi ? 'पडताळणी होत आहे...' : 'Verifying...') : (isMarathi ? 'प्रशासक लॉगिन करा' : 'Admin Login')}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>

        <div className="pt-2 text-center border-t border-[#E2E8F0]">
          <Link
            to="/login"
            className="text-xs text-[#2457A7] hover:text-[#142B4A] hover:underline transition-colors"
          >
            &larr; {isMarathi ? 'वापरकर्ता लॉगिनकडे परत जा' : 'Return to User Login'}
          </Link>
        </div>

      </div>
    </div>
  );
};

export default AdminLogin;
