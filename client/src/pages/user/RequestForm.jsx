import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import { serviceApi, requestService } from '../../services/api';
import { AlertCircle, CheckCircle2, ArrowRight } from 'lucide-react';

const RequestForm = () => {
  const { user } = useAuth();
  const { t, i18n } = useTranslation();
  const isMarathi = i18n.language === 'mr';
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const preselectedServiceId = searchParams.get('serviceId');

  const [services, setServices] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successData, setSuccessData] = useState(null);

  const [formData, setFormData] = useState({
    fullName: user?.name || '',
    mobile: user?.mobile || '',
    email: user?.email || '',
    address: user?.address || '',
    serviceId: preselectedServiceId || '',
    serviceName: '',
    eventName: '',
    eventDate: '',
    startTime: '',
    endTime: '',
    eventLocation: '',
    crowdSize: '500 - 2,000',
    personnelRequired: 5,
    vipSecurity: false,
    crowdManagement: true,
    entryExitManagement: true,
    additionalRequirements: '',
  });

  useEffect(() => {
    serviceApi.getAll().then((res) => {
      if (res.data?.success) {
        const list = res.data.services || [];
        setServices(list);
        if (preselectedServiceId) {
          const found = list.find(s => s._id === preselectedServiceId);
          if (found) setFormData(prev => ({ ...prev, serviceId: found._id, serviceName: found.name }));
        } else if (list.length > 0) {
          setFormData(prev => ({ ...prev, serviceId: list[0]._id, serviceName: list[0].name }));
        }
      }
    }).catch(() => {});
  }, [preselectedServiceId]);

  const handleServiceChange = (e) => {
    const selectedId = e.target.value;
    const selectedObj = services.find(s => s._id === selectedId);
    setFormData({ ...formData, serviceId: selectedId, serviceName: selectedObj ? selectedObj.name : '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!formData.eventName || !formData.eventDate || !formData.eventLocation) {
      return setError(isMarathi ? 'कृपया आवश्यक माहिती भरा.' : 'Please fill all required fields.');
    }
    if (Number(formData.personnelRequired) < 1) {
      return setError(isMarathi ? 'किमान १ जवान आवश्यक.' : 'At least 1 security personnel required.');
    }
    setSubmitting(true);
    try {
      const res = await requestService.create(formData);
      if (res.data?.success) setSuccessData(res.data.request);
      else setError(res.data?.message || 'Submission failed.');
    } catch (err) {
      setError(err.response?.data?.message || 'Submission failed. Try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const field = 'w-full px-3.5 py-2.5 border border-[#E2E8F0] rounded-xl text-sm text-[#263445] bg-white focus:outline-none focus:ring-2 focus:ring-[#142B4A] focus:border-[#142B4A] transition-colors';

  if (successData) {
    return (
      <div className="max-w-lg mx-auto py-8">
        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-8 text-center space-y-4 shadow-sm">
          <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
          <h2 className="text-xl font-bold text-[#142B4A]">
            {isMarathi ? 'विनंती यशस्वीरित्या सादर केली!' : 'Request Submitted!'}
          </h2>
          <p className="text-sm text-[#64748B]">
            {isMarathi ? 'आमची टीम लवकरच संपर्क साधेल.' : 'Our team has been notified and will review your request.'}
          </p>

          <div className="bg-[#F3F6FA] rounded-xl p-4 text-left text-sm space-y-2 border border-[#E2E8F0]">
            <div className="flex justify-between">
              <span className="text-[#64748B]">Request ID:</span>
              <span className="font-bold text-[#142B4A]">{successData.requestId}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#64748B]">Service:</span>
              <span className="font-semibold text-[#263445]">{successData.serviceName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#64748B]">Event:</span>
              <span className="font-semibold text-[#263445]">{successData.eventName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#64748B]">Status:</span>
              <span className="px-2 py-0.5 bg-amber-100 text-amber-800 text-xs font-semibold rounded">PENDING</span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
            <Link
              to={`/dashboard/requests/${successData._id}`}
              className="flex-1 py-2.5 bg-[#142B4A] hover:bg-[#2457A7] text-white text-sm font-semibold rounded-xl text-center shadow-xs transition-colors"
            >
              View Request
            </Link>
            <Link
              to="/dashboard"
              className="flex-1 py-2.5 bg-[#F3F6FA] hover:bg-slate-200 text-[#263445] text-sm font-semibold rounded-xl text-center border border-[#E2E8F0] transition-colors"
            >
              Go to Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">

      {/* Header */}
      <div>
        <h1 className="text-2xl font-black text-[#142B4A]">{t('requestForm.title')}</h1>
        <p className="text-sm text-[#64748B] mt-1 font-medium">{t('requestForm.subtitle')}</p>
      </div>

      {error && (
        <div className="flex items-center space-x-2 p-3.5 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">

        {/* Section 1: Contact Info */}
        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 shadow-xs space-y-4">
          <h2 className="text-sm font-bold text-[#142B4A] pb-3 border-b border-[#E2E8F0] flex items-center">
            <span className="w-6 h-6 rounded-full bg-[#142B4A] text-white text-xs font-bold flex items-center justify-center mr-2.5">1</span>
            {t('requestForm.sec1')}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { label: t('requestForm.fullName'), key: 'fullName', type: 'text', required: true },
              { label: t('requestForm.mobile'), key: 'mobile', type: 'tel', required: true, pattern: '[0-9]{10}' },
              { label: t('requestForm.email'), key: 'email', type: 'email', required: true },
              { label: t('requestForm.address'), key: 'address', type: 'text', required: true },
            ].map(({ label, key, type, required, pattern }) => (
              <div key={key}>
                <label className="block text-xs font-semibold text-[#263445] mb-1.5">{label} {required && '*'}</label>
                <input
                  type={type}
                  required={required}
                  pattern={pattern}
                  value={formData[key]}
                  onChange={(e) => setFormData({ ...formData, [key]: e.target.value })}
                  className={field}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Section 2: Event Info */}
        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 shadow-xs space-y-4">
          <h2 className="text-sm font-bold text-[#142B4A] pb-3 border-b border-[#E2E8F0] flex items-center">
            <span className="w-6 h-6 rounded-full bg-[#142B4A] text-white text-xs font-bold flex items-center justify-center mr-2.5">2</span>
            {t('requestForm.sec2')}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#263445] mb-1.5">{t('requestForm.serviceType')} *</label>
              <select value={formData.serviceId} onChange={handleServiceChange} required className={field}>
                {services.map((s) => (
                  <option key={s._id} value={s._id}>{isMarathi ? s.nameMarathi : s.name}</option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#263445] mb-1.5">{t('requestForm.eventName')} *</label>
              <input
                type="text" required
                value={formData.eventName}
                placeholder="e.g. Annual Yatra Mahotsav"
                onChange={(e) => setFormData({ ...formData, eventName: e.target.value })}
                className={field}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#263445] mb-1.5">{t('requestForm.eventDate')} *</label>
              <input type="date" required value={formData.eventDate} onChange={(e) => setFormData({ ...formData, eventDate: e.target.value })} className={field} />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#263445] mb-1.5">{t('requestForm.crowdSize')}</label>
              <select value={formData.crowdSize} onChange={(e) => setFormData({ ...formData, crowdSize: e.target.value })} className={field}>
                <option value="Under 500">Under 500</option>
                <option value="500 - 2,000">500 – 2,000</option>
                <option value="2,000 - 10,000">2,000 – 10,000</option>
                <option value="10,000+">10,000+ (Mass Gathering)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#263445] mb-1.5">{t('requestForm.startTime')}</label>
              <input type="time" value={formData.startTime} onChange={(e) => setFormData({ ...formData, startTime: e.target.value })} className={field} />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#263445] mb-1.5">{t('requestForm.endTime')}</label>
              <input type="time" value={formData.endTime} onChange={(e) => setFormData({ ...formData, endTime: e.target.value })} className={field} />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#263445] mb-1.5">{t('requestForm.eventLocation')} *</label>
              <textarea
                rows={2} required
                value={formData.eventLocation}
                placeholder="Venue address, landmarks, taluka, district"
                onChange={(e) => setFormData({ ...formData, eventLocation: e.target.value })}
                className={field}
              />
            </div>
          </div>
        </div>

        {/* Section 3: Security Requirements */}
        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 shadow-xs space-y-4">
          <h2 className="text-sm font-bold text-[#142B4A] pb-3 border-b border-[#E2E8F0] flex items-center">
            <span className="w-6 h-6 rounded-full bg-[#142B4A] text-white text-xs font-bold flex items-center justify-center mr-2.5">3</span>
            {t('requestForm.sec3')}
          </h2>

          <div>
            <label className="block text-xs font-semibold text-[#263445] mb-1.5">{t('requestForm.personnelCount')} *</label>
            <input
              type="number" min={1} max={500} required
              value={formData.personnelRequired}
              onChange={(e) => setFormData({ ...formData, personnelRequired: e.target.value })}
              className={`${field} max-w-xs`}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              { key: 'vipSecurity', label: t('requestForm.vipSecurity') },
              { key: 'crowdManagement', label: t('requestForm.crowdManagement') },
              { key: 'entryExitManagement', label: t('requestForm.entryExitManagement') },
            ].map(({ key, label }) => (
              <label key={key} className="flex items-center space-x-2.5 p-3.5 border border-[#E2E8F0] rounded-xl cursor-pointer hover:bg-[#F3F6FA] text-sm transition-colors">
                <input
                  type="checkbox"
                  checked={formData[key]}
                  onChange={(e) => setFormData({ ...formData, [key]: e.target.checked })}
                  className="rounded text-[#142B4A] focus:ring-[#142B4A] h-4 w-4"
                />
                <span className="text-[#263445] font-medium">{label}</span>
              </label>
            ))}
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#263445] mb-1.5">{t('requestForm.additionalRequirements')}</label>
            <textarea
              rows={3}
              value={formData.additionalRequirements}
              placeholder="Specific instructions, barricades, escort routes, etc."
              onChange={(e) => setFormData({ ...formData, additionalRequirements: e.target.value })}
              className={field}
            />
          </div>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={submitting}
          className="w-full py-3.5 bg-[#142B4A] hover:bg-[#2457A7] text-white font-bold text-sm rounded-xl transition-all shadow-xs flex items-center justify-center space-x-2 disabled:opacity-60 active:scale-98"
        >
          <span>{submitting ? t('requestForm.submitting') : t('requestForm.submitBtn')}</span>
          <ArrowRight className="w-4 h-4 text-[#F2A541]" />
        </button>
      </form>
    </div>
  );
};

export default RequestForm;
