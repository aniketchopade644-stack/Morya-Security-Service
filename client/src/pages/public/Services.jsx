import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { serviceApi } from '../../services/api';
import { Shield, ArrowRight, CheckCircle2 } from 'lucide-react';

const Services = () => {
  const { t, i18n } = useTranslation();
  const isMarathi = i18n.language === 'mr';
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchServices = async () => {
      try {
        const res = await serviceApi.getAll();
        if (res.data?.success) {
          setServices(res.data.services || []);
        }
      } catch (err) {
        console.error('Failed to load services:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchServices();
  }, []);

  return (
    <div className="bg-[#F3F6FA] min-h-screen py-12 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        
        {/* Header */}
        <div className="text-center space-y-3 max-w-3xl mx-auto">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-white border border-[#E2E8F0] text-[#142B4A] text-xs font-bold uppercase tracking-wider shadow-2xs">
            <Shield className="w-3.5 h-3.5 text-[#F2A541]" />
            <span>{t('common.verifiedServices')}</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-[#142B4A]">
            {t('services.title')}
          </h1>
          <p className="text-base text-[#64748B]">
            {t('services.subtitle')}
          </p>
        </div>

        {/* Corporate Security Feature Banner with Photograph */}
        <div className="bg-white rounded-2xl border border-[#E2E8F0] overflow-hidden shadow-xs grid grid-cols-1 md:grid-cols-12 gap-0 items-center">
          <div className="md:col-span-6 h-64 sm:h-72 md:h-full min-h-[240px] overflow-hidden bg-[#F3F6FA]">
            <img
              src="/images/security-team.jpg"
              alt={isMarathi ? 'कॉर्पोरेट संकुल व औद्योगिक सुरक्षा पथक - मोर्या सिक्युरिटी सर्व्हिसेस' : 'Corporate Security Squad outside Techno Park facility - Morya Security Services'}
              className="w-full h-full object-cover object-center"
              loading="lazy"
            />
          </div>
          <div className="md:col-span-6 p-6 sm:p-8 space-y-3">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#142B4A] bg-[#fef6ec] px-2.5 py-1 rounded-full border border-[#F2A541]/30 inline-block">
              {isMarathi ? 'कॉर्पोरेट व संकुल सुरक्षा' : 'Corporate & Facility Security'}
            </span>
            <h2 className="text-xl sm:text-2xl font-bold text-[#142B4A]">
              {isMarathi ? 'शिस्तबद्ध सुरक्षा जवान व २४/७ कॉर्पोरेट पहारा' : 'Uniformed Corporate Guard Squad & 24/7 Vigilance'}
            </h2>
            <p className="text-xs sm:text-sm text-[#64748B] leading-relaxed">
              {isMarathi
                ? 'आयटी पार्क्स, औद्योगिक प्रकल्प, बँका, रुग्णालये आणि कॉर्पोरेट कार्यालयांसाठी प्रशिक्षित व अधिकृत गणवेशातील सुरक्षा जवान.'
                : 'Certified security personnel deployed at IT parks, industrial complexes, financial institutions, and corporate facilities with strict access screening.'}
            </p>
            <div className="pt-2">
              <Link
                to="/dashboard/requests/new"
                className="inline-flex items-center px-4 py-2.5 bg-[#142B4A] hover:bg-[#2457A7] text-white text-xs font-bold rounded-lg shadow-xs transition-colors"
              >
                <span>{t('services.requestNow')}</span>
                <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
              </Link>
            </div>
          </div>
        </div>

        {/* Services List */}
        {loading ? (
          <div className="text-center py-12">
            <div className="w-8 h-8 border-4 border-[#142B4A] border-t-[#F2A541] rounded-full animate-spin mx-auto"></div>
            <p className="text-xs text-[#64748B] mt-2 font-medium">{t('common.loadingServices')}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {services.map((service) => {
              const name = isMarathi ? (service.nameMarathi || t('common.unavailable')) : (service.name || t('common.unavailable'));
              const desc = isMarathi ? (service.descriptionMarathi || t('common.unavailable')) : (service.description || t('common.unavailable'));

              return (
                <div
                  key={service._id}
                  className="bg-white rounded-2xl border border-[#E2E8F0] overflow-hidden shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between"
                >
                  <div className="p-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="w-12 h-12 rounded-xl bg-[#F3F6FA] border border-[#E2E8F0] flex items-center justify-center text-[#142B4A]">
                        <Shield className="w-6 h-6 text-[#142B4A]" />
                      </div>
                      <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                        {t('services.activeTag')}
                      </span>
                    </div>

                    <div>
                      <h2 className="text-lg font-bold text-[#142B4A]">
                        {name}
                      </h2>
                    </div>

                    <p className="text-sm text-[#64748B] leading-relaxed">
                      {desc}
                    </p>

                    {!isMarathi && service.details && (
                      <div className="bg-[#F3F6FA] p-3 rounded-lg border border-[#E2E8F0] text-xs text-[#64748B]">
                        <p className="line-clamp-2">{service.details}</p>
                      </div>
                    )}
                  </div>

                  <div className="p-5 bg-[#F3F6FA] border-t border-[#E2E8F0] flex items-center justify-between gap-3">
                    <Link
                      to={`/services/${service._id}`}
                      className="text-xs font-bold text-[#2457A7] hover:text-[#142B4A] flex items-center transition-colors"
                    >
                      <span>{t('services.viewDetails')}</span>
                      <ArrowRight className="w-3.5 h-3.5 ml-1" />
                    </Link>

                    <Link
                      to={`/dashboard/requests/new?serviceId=${service._id}`}
                      className="px-3.5 py-2 bg-[#142B4A] hover:bg-[#2457A7] text-white text-xs font-bold rounded-lg shadow-xs transition-colors shrink-0"
                    >
                      {t('services.requestNow')}
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}

      </div>
    </div>
  );
};

export default Services;
