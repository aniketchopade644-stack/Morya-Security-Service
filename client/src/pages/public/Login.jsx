import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTranslation } from 'react-i18next';
import { authService } from '../../services/api';
import { Shield, Lock, AlertCircle, ArrowRight, CheckCircle2, X, Phone, KeyRound } from 'lucide-react';

const Login = () => {
  const { login } = useAuth();
  const { t, i18n } = useTranslation();
  const isMarathi = i18n.language === 'mr';
  const navigate = useNavigate();
  const location = useLocation();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  // Forgot Password Modal State
  const [forgotModalOpen, setForgotModalOpen] = useState(false);
  const [resetIdentifier, setResetIdentifier] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [resetLoading, setResetLoading] = useState(false);
  const [resetError, setResetError] = useState('');
  const [resetSuccess, setResetSuccess] = useState('');

  const from = location.state?.from?.pathname || '/dashboard';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setLoading(true);

    try {
      const res = await login(identifier, password);
      if (res.success) {
        if (res.user?.role === 'ADMIN') {
          navigate('/admin/dashboard', { replace: true });
        } else {
          navigate(from, { replace: true });
        }
      } else {
        setError(res.message || 'Invalid credentials.');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please check credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPasswordSubmit = async (e) => {
    e.preventDefault();
    setResetError('');
    setResetSuccess('');

    if (!resetIdentifier.trim()) {
      return setResetError(isMarathi ? 'कृपया नोंदणीकृत मोबाईल किंवा ईमेल टाका.' : 'Please enter your registered mobile number or email.');
    }

    if (newPassword.length < 6) {
      return setResetError(isMarathi ? 'पासवर्ड किमान ६ अक्षरांचा असावा.' : 'Password must be at least 6 characters long.');
    }

    if (newPassword !== confirmPassword) {
      return setResetError(isMarathi ? 'पासवर्ड जुळत नाहीत.' : 'Passwords do not match.');
    }

    setResetLoading(true);
    try {
      const res = await authService.forgotPassword({
        identifier: resetIdentifier.trim(),
        newPassword
      });

      if (res.data?.success) {
        setResetSuccess(res.data.message || (isMarathi ? 'पासवर्ड यशस्वीरित्या रीसेट झाला!' : 'Password reset successfully!'));
        setIdentifier(resetIdentifier.trim());
        setTimeout(() => {
          setForgotModalOpen(false);
          setSuccessMsg(isMarathi ? 'पासवर्ड अपडेट झाला आहे. नवीन पासवर्ड वापरून लॉगिन करा.' : 'Password updated successfully! Please login with your new password.');
          setResetSuccess('');
          setResetIdentifier('');
          setNewPassword('');
          setConfirmPassword('');
        }, 1500);
      } else {
        setResetError(res.data?.message || 'Password reset failed.');
      }
    } catch (err) {
      setResetError(err.response?.data?.message || 'Failed to reset password. Please check your details.');
    } finally {
      setResetLoading(false);
    }
  };

  return (
    <div className="bg-[#F3F6FA] min-h-[80vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full bg-white rounded-xl border border-[#E2E8F0] p-8 shadow-2xs space-y-6">
        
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
            {isMarathi ? 'वापरकर्ता लॉगिन' : 'Sign In'}
          </h2>
          <p className="text-xs text-[#64748B]">
            {isMarathi ? 'मोर्या सिक्युरिटी सर्व्हिसेस • अधिकृत पोर्टल' : 'Morya Security Services • Official Portal'}
          </p>
        </div>

        {successMsg && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-800 flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-[#218838]" />
            <span>{successMsg}</span>
          </div>
        )}

        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-[#C62828] flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-[#C62828]" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-[#263445] mb-1">
              {isMarathi ? 'ईमेल किंवा मोबाईल क्रमांक' : 'Email or Mobile Number'} *
            </label>
            <input
              type="text"
              required
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="e.g. 9876543210 or user@example.com"
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E2E8F0] focus:outline-none focus:ring-2 focus:ring-[#142B4A] text-sm text-[#263445]"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block font-semibold text-[#263445]">
                {isMarathi ? 'पासवर्ड' : 'Password'} *
              </label>
              
              {/* FORGOT PASSWORD OPTION */}
              <button
                type="button"
                onClick={() => {
                  setResetIdentifier(identifier);
                  setResetError('');
                  setResetSuccess('');
                  setForgotModalOpen(true);
                }}
                className="text-[11px] font-bold text-[#2457A7] hover:text-[#142B4A] hover:underline"
              >
                {isMarathi ? 'पासवर्ड विसरलात?' : 'Forgot Password?'}
              </button>
            </div>
            
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E2E8F0] focus:outline-none focus:ring-2 focus:ring-[#142B4A] text-sm text-[#263445]"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-[#142B4A] hover:bg-[#2457A7] text-white font-bold text-sm rounded-lg shadow-2xs transition-colors flex items-center justify-center space-x-2 disabled:opacity-70"
          >
            <span>{loading ? (isMarathi ? 'लॉगिन होत आहे...' : 'Logging in...') : (isMarathi ? 'लॉगिन करा' : 'Sign In')}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="text-center pt-2 border-t border-[#E2E8F0] text-xs text-[#64748B]">
          <span>{isMarathi ? 'खाते नाही?' : "Don't have an account?"} </span>
          <Link to="/register" className="font-bold text-[#2457A7] hover:text-[#142B4A] hover:underline">
            {isMarathi ? 'येथे मोफत नोंदणी करा' : 'Register Here'}
          </Link>
        </div>

        {/* Small Admin Login link */}
        <div className="pt-2 text-center">
          <Link
            to="/admin/login"
            className="text-[11px] text-[#64748B] hover:text-[#142B4A] inline-flex items-center space-x-1 transition-colors"
          >
            <Lock className="w-3 h-3" />
            <span>{isMarathi ? 'प्रशासक लॉगिन' : 'Admin Login'}</span>
          </Link>
        </div>

      </div>

      {/* FORGOT PASSWORD MODAL */}
      {forgotModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 sm:p-7 shadow-2xl border border-[#E2E8F0] space-y-5">
            
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center space-x-2.5">
                <div className="w-9 h-9 rounded-xl bg-accent-100 text-accent-700 flex items-center justify-center">
                  <KeyRound className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-black text-slate-900">
                    {isMarathi ? 'पासवर्ड रीसेट करा' : 'Forgot / Reset Password'}
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    {isMarathi ? 'मोर्या सिक्युरिटी सर्व्हिसेस' : 'Morya Security Services'}
                  </p>
                </div>
              </div>
              
              <button
                type="button"
                onClick={() => setForgotModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {resetError && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700 flex items-center space-x-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
                <span>{resetError}</span>
              </div>
            )}

            {resetSuccess && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-800 flex items-center space-x-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                <span>{resetSuccess}</span>
              </div>
            )}

            <form onSubmit={handleForgotPasswordSubmit} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  {isMarathi ? 'नोंदणीकृत मोबाईल किंवा ईमेल' : 'Registered Mobile Number or Email'} *
                </label>
                <input
                  type="text"
                  required
                  value={resetIdentifier}
                  onChange={(e) => setResetIdentifier(e.target.value)}
                  placeholder="e.g. 9876543210 or user@example.com"
                  className="w-full px-3 py-2 rounded-lg border border-[#E2E8F0] focus:outline-none focus:ring-2 focus:ring-brand-800 text-xs"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  {isMarathi ? 'नवीन पासवर्ड (किमान ६ अक्षरे)' : 'New Password (min 6 characters)'} *
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3 py-2 rounded-lg border border-[#E2E8F0] focus:outline-none focus:ring-2 focus:ring-brand-800 text-xs"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  {isMarathi ? 'नवीन पासवर्डची पुष्टी करा' : 'Confirm New Password'} *
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3 py-2 rounded-lg border border-[#E2E8F0] focus:outline-none focus:ring-2 focus:ring-brand-800 text-xs"
                />
              </div>

              <div className="p-2.5 bg-[#F3F6FA] border border-[#E2E8F0] rounded-lg text-[11px] text-slate-500 flex items-center space-x-2">
                <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span>
                  {isMarathi ? 'मदत व सहाय्य हेल्पलाइन: ८७६६८९५६०५ / ९५११२९६३७४' : 'Helpline Support: 8766895605 / 9511296374'}
                </span>
              </div>

              <div className="flex items-center justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setForgotModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-lg transition-colors"
                >
                  {isMarathi ? 'रद्द करा' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  disabled={resetLoading}
                  className="px-5 py-2 bg-accent-600 hover:bg-accent-500 text-white font-bold text-xs rounded-lg shadow transition-colors flex items-center space-x-1 disabled:opacity-70"
                >
                  <span>
                    {resetLoading
                      ? (isMarathi ? 'अपडेट होत आहे...' : 'Updating...')
                      : (isMarathi ? 'पासवर्ड अपडेट करा' : 'Update Password')}
                  </span>
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

    </div>
  );
};

export default Login;
