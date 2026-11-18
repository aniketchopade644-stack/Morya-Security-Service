import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { serviceApi } from '../../services/api';
import { Shield, ArrowLeft, CheckCircle2, Phone, Calendar } from 'lucide-react';

const ServiceDetails = () => {
  const { id } = useParams();
  const { t, i18n } = useTranslation();
  const isMarathi = i18n.language === 'mr';
  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchService = async () => {
      try {
        const res = await serviceApi.getById(id);
        if (res.data?.success) {
          setService(res.data.service);
        }
      } catch (err) {
        console.error('Failed to load service details:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchService();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-brand-800 border-t-accent-600 rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!service) {
    return (
      <div className="max-w-3xl mx-auto py-16 px-4 text-center">
        <h2 className="text-xl font-bold text-slate-800">{t('common.serviceNotFound')}</h2>
        <Link to="/services" className="mt-4 inline-block text-brand-700 underline text-sm">
          {t('common.returnToServices')}
        </Link>
      </div>
    );
  }

  const name = isMarathi ? (service.nameMarathi || t('common.unavailable')) : (service.name || t('common.unavailable'));
  const desc = isMarathi ? (service.descriptionMarathi || t('common.unavailable')) : (service.description || t('common.unavailable'));

  return (
    <div className="bg-[#F3F6FA] min-h-screen py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        <Link
          to="/services"
          className="inline-flex items-center text-xs font-semibold text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="w-4 h-4 mr-1" />
          {t('common.backToServices')}
        </Link>

        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-8 shadow-sm space-y-6">
          <div className="flex items-center space-x-3 pb-6 border-b border-slate-100">
            <div className="w-14 h-14 rounded-xl bg-brand-50 border border-brand-200 flex items-center justify-center text-brand-800">
              <Shield className="w-8 h-8 text-brand-800" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-black text-brand-950">
                {name}
              </h1>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              {t('common.serviceScope')}
            </h3>
            <p className="text-base text-slate-700 leading-relaxed">
              {desc}
            </p>
            {!isMarathi && service.details && (
              <div className="p-4 bg-[#F3F6FA] rounded-xl border border-[#E2E8F0] text-sm text-slate-600 leading-relaxed">
                {service.details}
              </div>
            )}
          </div>

          <div className="p-4 bg-brand-50/60 rounded-xl border border-brand-100 space-y-2">
            <h4 className="text-xs font-bold text-brand-900 uppercase tracking-wider">
              {t('common.operationalProtocol')}
            </h4>
            <ul className="text-xs text-slate-600 space-y-1.5">
              <li>• {t('common.protocolOne')}</li>
              <li>• {t('common.protocolTwo')}</li>
              <li>• {t('common.protocolThree')}</li>
            </ul>
          </div>

          <div className="pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
            <a
              href="tel:8766895605"
              className="text-xs font-semibold text-slate-700 flex items-center hover:text-[#F2A541]"
            >
              <Phone className="w-4 h-4 mr-1 text-[#F2A541]" />
              {t('common.directInquiry', { phone: '8766895605' })}
            </a>

            <Link
              to={`/dashboard/requests/new?serviceId=${service._id}`}
              className="w-full sm:w-auto px-6 py-3 bg-[#142B4A] hover:bg-[#2457A7] text-white font-bold text-sm rounded-lg shadow text-center transition-colors"
            >
              {t('services.requestNow')}
            </Link>
          </div>

        </div>

      </div>
    </div>
  );
};

export default ServiceDetails;
