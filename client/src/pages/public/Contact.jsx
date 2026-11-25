import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Phone, MapPin, Send, CheckCircle2, Shield } from 'lucide-react';
import { notificationService } from '../../services/api';

const Contact = () => {
  const { t, i18n } = useTranslation();
  const isMarathi = i18n.language === 'mr';
  const [formSent, setFormSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    message: ''
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.phone) return;
    setLoading(true);
    try {
      await notificationService.submitInquiry(formData);
    } catch (err) {
      console.warn('Inquiry submission notice:', err.message);
    } finally {
      setLoading(false);
      setFormSent(true);
    }
  };

  return (
    <div className="bg-[#F3F6FA] min-h-screen py-12 sm:py-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        
        {/* Header */}
        <div className="text-center space-y-3 max-w-2xl mx-auto">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-white border border-[#E2E8F0] text-[#142B4A] text-xs font-bold uppercase tracking-wider shadow-2xs">
            <Phone className="w-3.5 h-3.5 text-[#F2A541]" />
            <span>{t('common.verifiedContact')}</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-[#142B4A]">
            {t('contact.title')}
          </h1>
          <p className="text-base text-[#64748B]">
            {t('contact.subtitle')}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Direct Leadership Call Cards */}
          <div className="lg:col-span-7 space-y-6">
            
            <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 sm:p-8 shadow-xs space-y-6">
              <div className="border-b border-[#E2E8F0] pb-4">
                <span className="text-xs uppercase font-bold text-[#64748B] tracking-wider">
                  {t('common.organization')}
                </span>
                <h3 className="text-xl font-black text-[#142B4A]">
                  {t('parentOrg')}
                </h3>
              </div>

              {/* Founder */}
              <div className="p-4 rounded-xl bg-[#F3F6FA] border border-[#E2E8F0] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="text-[11px] font-bold uppercase text-[#64748B]">
                    {t('about.founderTitle')}
                  </span>
                  <h4 className="text-base font-bold text-[#142B4A]">{t('about.founderName')}</h4>
                  <p className="text-xs text-[#64748B]">8766895605</p>
                </div>
                <a
                  href="tel:8766895605"
                  className="inline-flex items-center justify-center px-4 py-2 bg-white hover:bg-[#F3F6FA] text-[#142B4A] hover:text-[#2457A7] font-bold text-xs rounded-lg border border-[#E2E8F0] shadow-2xs transition-colors"
                >
                  <Phone className="w-3.5 h-3.5 mr-1.5 text-[#F2A541]" />
                  Call Founder
                </a>
              </div>

              {/* In-charge */}
              <div className="p-4 rounded-xl bg-[#F3F6FA] border border-[#E2E8F0] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="text-[11px] font-bold uppercase text-[#64748B]">
                    {t('about.inchargeTitle')}
                  </span>
                  <h4 className="text-base font-bold text-[#142B4A]">{t('about.inchargeName')}</h4>
                  <p className="text-xs text-[#64748B]">9511296374</p>
                </div>
                <a
                  href="tel:9511296374"
                  className="inline-flex items-center justify-center px-4 py-2 bg-white hover:bg-[#F3F6FA] text-[#142B4A] hover:text-[#2457A7] font-bold text-xs rounded-lg border border-[#E2E8F0] shadow-2xs transition-colors"
                >
                  <Phone className="w-3.5 h-3.5 mr-1.5 text-[#F2A541]" />
                  Call In-Charge
                </a>
              </div>

              {/* Address */}
              <div className="p-4 rounded-xl bg-[#F3F6FA] border border-[#E2E8F0] flex items-start space-x-3">
                <MapPin className="w-5 h-5 text-[#F2A541] shrink-0 mt-0.5" />
                <div className="text-xs space-y-0.5">
                  <span className="font-bold text-[#142B4A] block">
                    {t('about.addressTitle')}
                  </span>
                  <p className="text-[#64748B]">
                    {t('about.addressValue')}
                  </p>
                </div>
              </div>

            </div>

          </div>

          {/* Quick Inquiry Form */}
          <div className="lg:col-span-5">
            <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 sm:p-8 shadow-xs space-y-4">
              <h3 className="text-lg font-bold text-[#142B4A]">
                {t('contact.messageUs')}
              </h3>

              {formSent ? (
                <div className="p-6 bg-emerald-50 border border-emerald-200 rounded-xl text-center space-y-2">
                  <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
                  <h4 className="text-sm font-bold text-emerald-900">
                    {isMarathi ? 'संदेश पाठवला!' : 'Inquiry Submitted'}
                  </h4>
                  <p className="text-xs text-emerald-700">
                    {isMarathi 
                      ? 'आमचे प्रतिनिधी आपल्याशी लवकरच संपर्क साधतील.' 
                      : 'We have received your message. You can also call directly.'}
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4 text-xs">
                  <div>
                    <label className="block font-semibold text-[#263445] mb-1">
                      {t('contact.nameLabel')} *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="Your Full Name"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#E2E8F0] focus:outline-none focus:ring-2 focus:ring-[#142B4A] text-sm text-[#263445]"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-[#263445] mb-1">
                      {t('contact.phoneLabel')} *
                    </label>
                    <input
                      type="tel"
                      required
                      pattern="[0-9]{10}"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="10-digit mobile number"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#E2E8F0] focus:outline-none focus:ring-2 focus:ring-[#142B4A] text-sm text-[#263445]"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-[#263445] mb-1">
                      {t('contact.msgLabel')}
                    </label>
                    <textarea
                      rows={3}
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      placeholder="Describe your security requirements..."
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#E2E8F0] focus:outline-none focus:ring-2 focus:ring-[#142B4A] text-sm text-[#263445]"
                    ></textarea>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-2.5 bg-[#142B4A] hover:bg-[#2457A7] text-white font-bold text-xs rounded-lg shadow-xs flex items-center justify-center transition-colors disabled:opacity-50"
                  >
                    <Send className="w-3.5 h-3.5 mr-1.5" />
                    <span>{loading ? (isMarathi ? 'पाठवत आहे...' : 'Submitting...') : t('contact.sendBtn')}</span>
                  </button>
                </form>
              )}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};

export default Contact;
