import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useTranslation } from 'react-i18next';
import { userService } from '../../services/api';
import { User, Shield, CheckCircle2, AlertCircle, Lock, Save } from 'lucide-react';

const UserProfile = () => {
  const { user, refreshUser } = useAuth();
  const { t, i18n } = useTranslation();
  const currentLang = i18n.resolvedLanguage || i18n.language || 'en';
  const isMarathi = currentLang.startsWith('mr');

  const [formData, setFormData] = useState({
    name: user?.name || '',
    mobile: user?.mobile || '',
    address: user?.address || '',
    currentPassword: '',
    newPassword: ''
  });

  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSuccess('');
    setError('');

    try {
      const res = await userService.updateProfile(formData);
      if (res.data?.success) {
        setSuccess(isMarathi ? 'प्रोफाइल यशस्वीरित्या अद्यतनित केले.' : 'Profile updated successfully.');
        await refreshUser();
        setFormData(prev => ({ ...prev, currentPassword: '', newPassword: '' }));
      } else {
        setError(res.data?.message || (isMarathi ? 'प्रोफाइल अद्यतनित करण्यात त्रुटी.' : 'Failed to update profile.'));
      }
    } catch (err) {
      setError(err.response?.data?.message || (isMarathi ? 'प्रोफाइल अद्यतनित करण्यात त्रुटी.' : 'Error updating profile.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      
      {/* Header */}
      <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 shadow-sm">
        <h1 className="text-xl sm:text-2xl font-black text-[#142B4A]">
          {t('dashboard.profile')}
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          {isMarathi
            ? 'आपले वैयक्तिक संपर्क तपशील आणि खाते सुरक्षा व्यवस्थापित करा'
            : 'Manage your personal contact details and account security'}
        </p>
      </div>

      {success && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 flex items-center space-x-2">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
          <span>{success}</span>
        </div>
      )}

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-center space-x-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-[#E2E8F0] p-6 sm:p-8 shadow-sm space-y-6 text-xs">
        
        {/* Contact Info */}
        <div className="space-y-4">
          <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2 uppercase tracking-wider">
            {isMarathi ? 'संपर्क तपशील' : 'Contact Details'}
          </h3>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              {isMarathi ? 'पूर्ण नाव *' : 'Full Name *'}
            </label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E2E8F0] focus:outline-none focus:ring-2 focus:ring-brand-800 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                {isMarathi ? 'मोबाईल नंबर *' : 'Mobile Number *'}
              </label>
              <input
                type="tel"
                required
                pattern="[0-9]{10}"
                value={formData.mobile}
                onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E2E8F0] focus:outline-none focus:ring-2 focus:ring-brand-800 text-sm"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                {isMarathi ? 'ईमेल पत्ता (केवळ वाचनीय)' : 'Email Address (Read-only)'}
              </label>
              <input
                type="email"
                disabled
                value={user?.email || ''}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E2E8F0] bg-slate-100 text-slate-500 text-sm cursor-not-allowed"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              {isMarathi ? 'पत्ता / गाव / शहर' : 'Address / Town'}
            </label>
            <input
              type="text"
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E2E8F0] focus:outline-none focus:ring-2 focus:ring-brand-800 text-sm"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              {isMarathi ? 'खाते भूमिका (केवळ वाचनीय)' : 'Account Role (Strictly Read-only)'}
            </label>
            <div className="flex items-center space-x-2">
              <span className="inline-block px-3 py-1.5 rounded-lg bg-slate-100 border border-[#E2E8F0] font-bold text-slate-800 text-xs">
                {user?.role}
              </span>
            </div>
          </div>
        </div>

        {/* Change Password */}
        <div className="space-y-4 pt-4 border-t border-slate-100">
          <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2 uppercase tracking-wider flex items-center">
            <Lock className="w-4 h-4 mr-1.5 text-slate-600" />
            {isMarathi ? 'सुरक्षा व पासवर्ड बदल' : 'Security & Password Change'}
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                {isMarathi ? 'सध्याचा पासवर्ड' : 'Current Password'}
              </label>
              <input
                type="password"
                value={formData.currentPassword}
                onChange={(e) => setFormData({ ...formData, currentPassword: e.target.value })}
                placeholder={isMarathi ? 'पासवर्ड बदलण्यासाठी आवश्यक' : 'Required to change password'}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E2E8F0] focus:outline-none focus:ring-2 focus:ring-brand-800 text-sm"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                {isMarathi ? 'नवीन पासवर्ड (किमान ६ अक्षरे)' : 'New Password (Min. 6 chars)'}
              </label>
              <input
                type="password"
                value={formData.newPassword}
                onChange={(e) => setFormData({ ...formData, newPassword: e.target.value })}
                placeholder={isMarathi ? 'बदलायचा नसल्यास रिकामा ठेवा' : 'Leave blank to keep current'}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E2E8F0] focus:outline-none focus:ring-2 focus:ring-brand-800 text-sm"
              />
            </div>
          </div>
        </div>

        {/* Save button */}
        <div className="pt-2">
          <button
            type="submit"
            disabled={saving}
            className="w-full sm:w-auto px-6 py-3 bg-[#142B4A] hover:bg-[#2457A7] text-white font-bold text-xs rounded-xl shadow transition-colors flex items-center justify-center space-x-1.5 disabled:opacity-70"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? (isMarathi ? 'बदल जतन होत आहेत...' : 'Saving Changes...') : (isMarathi ? 'प्रोफाइल बदल जतन करा' : 'Save Profile Changes')}</span>
          </button>
        </div>

      </form>

    </div>
  );
};

export default UserProfile;
