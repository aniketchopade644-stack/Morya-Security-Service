import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTranslation } from 'react-i18next';
import { Shield, AlertCircle, CheckCircle2, ArrowRight } from 'lucide-react';

const Register = () => {
  const { register } = useAuth();
  const { t, i18n } = useTranslation();
  const isMarathi = i18n.language === 'mr';
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    mobile: '',
    email: '',
    password: '',
    confirmPassword: '',
    address: ''
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirmPassword) {
      return setError(isMarathi ? 'पासवर्ड जुळत नाहीत.' : 'Passwords do not match.');
    }

    if (formData.password.length < 6) {
      return setError(isMarathi ? 'पासवर्ड किमान ६ अक्षरी असावा.' : 'Password must be at least 6 characters.');
    }

    if (!/^[0-9]{10}$/.test(formData.mobile)) {
      return setError(isMarathi ? 'कृपया वैध १०-अंकी मोबाईल क्रमांक टाका.' : 'Please enter a valid 10-digit mobile number.');
    }

    setLoading(true);

    try {
      const res = await register(formData);
      if (res.success) {
        navigate('/dashboard', { replace: true });
      } else {
        setError(res.message || 'Registration failed.');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please check your details.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-[#F3F6FA] min-h-[85vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-lg w-full bg-white rounded-xl border border-[#E2E8F0] p-8 shadow-2xs space-y-6">
        
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="flex justify-center mb-1">
            <img
              src="/morya-logo.png"
              alt="Morya Security Services logo"
              className="h-16 w-auto object-contain"
            />
          </div>
          <h2 className="text-2xl font-bold text-[#142B4A]">
            {isMarathi ? 'नवीन वापरकर्ता नोंदणी' : 'Create Account'}
          </h2>
          <p className="text-xs text-[#64748B]">
            Morya Security Services • Digital Bandobast Platform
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
              {isMarathi ? 'पूर्ण नाव' : 'Full Name'} *
            </label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g. Ramesh Patil"
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E2E8F0] focus:outline-none focus:ring-2 focus:ring-[#142B4A] text-sm text-[#263445]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-[#263445] mb-1">
                {isMarathi ? 'मोबाईल क्रमांक' : 'Mobile Number (10 digits)'} *
              </label>
              <input
                type="tel"
                required
                pattern="[0-9]{10}"
                value={formData.mobile}
                onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                placeholder="9876543210"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E2E8F0] focus:outline-none focus:ring-2 focus:ring-[#142B4A] text-sm text-[#263445]"
              />
            </div>

            <div>
              <label className="block font-semibold text-[#263445] mb-1">
                {isMarathi ? 'ईमेल पत्ता' : 'Email Address'} *
              </label>
              <input
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="ramesh@example.com"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E2E8F0] focus:outline-none focus:ring-2 focus:ring-[#142B4A] text-sm text-[#263445]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-[#263445] mb-1">
                {isMarathi ? 'पासवर्ड (किमान ६ अक्षरे)' : 'Password (min. 6 chars)'} *
              </label>
              <input
                type="password"
                required
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E2E8F0] focus:outline-none focus:ring-2 focus:ring-[#142B4A] text-sm text-[#263445]"
              />
            </div>

            <div>
              <label className="block font-semibold text-[#263445] mb-1">
                {isMarathi ? 'पासवर्ड पुष्टी करा' : 'Confirm Password'} *
              </label>
              <input
                type="password"
                required
                value={formData.confirmPassword}
                onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E2E8F0] focus:outline-none focus:ring-2 focus:ring-[#142B4A] text-sm text-[#263445]"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-[#263445] mb-1">
              {isMarathi ? 'पत्ता / गाव' : 'Your Address / Town'}
            </label>
            <input
              type="text"
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              placeholder="e.g. Pandharpur, Solapur"
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E2E8F0] focus:outline-none focus:ring-2 focus:ring-[#142B4A] text-sm text-[#263445]"
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-[#142B4A] hover:bg-[#2457A7] text-white font-bold text-sm rounded-lg shadow-2xs transition-colors flex items-center justify-center space-x-2 disabled:opacity-70"
            >
              <span>{loading ? (isMarathi ? 'नोंदणी होत आहे...' : 'Registering...') : (isMarathi ? 'नोंदणी पूर्ण करा' : 'Complete Registration')}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>

        <div className="text-center pt-2 border-t border-[#E2E8F0] text-xs text-[#64748B]">
          <span>{isMarathi ? 'आधीच खाते आहे?' : 'Already have an account?'} </span>
          <Link to="/login" className="font-bold text-[#2457A7] hover:text-[#142B4A] hover:underline">
            {isMarathi ? 'येथे लॉगिन करा' : 'Login Here'}
          </Link>
        </div>

      </div>
    </div>
  );
};

export default Register;
