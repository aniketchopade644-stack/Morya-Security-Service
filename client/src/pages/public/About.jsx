import React from 'react';
import { useTranslation } from 'react-i18next';
import { Shield, Phone, MapPin, CheckCircle2, UserCheck, Award, Building2 } from 'lucide-react';
import { Link } from 'react-router-dom';

const About = () => {
  const { t, i18n } = useTranslation();
  const isMarathi = i18n.language === 'mr';

  return (
    <div className="bg-[#F3F6FA] min-h-screen py-12 sm:py-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        
        {/* Header */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-white border border-[#E2E8F0] text-[#142B4A] text-xs font-bold uppercase tracking-wider shadow-2xs">
            <Shield className="w-3.5 h-3.5 text-[#F2A541]" />
            <span>{t('common.organizationalProfile')}</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-[#142B4A]">
            {t('about.title')}
          </h1>
          <p className="text-base text-[#64748B] max-w-2xl mx-auto">
            {t('about.subtitle')}
          </p>
        </div>

        {/* Official Identity Card */}
        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-8 shadow-xs space-y-6">
          <div className="border-b border-[#E2E8F0] pb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center space-x-4">
              <div className="p-2 bg-[#F3F6FA] border border-[#E2E8F0] rounded-xl shrink-0">
                <img
                  src="/morya-logo.png"
                  alt="Morya Security Services logo"
                  className="h-12 w-auto object-contain"
                />
              </div>
              <div>
                <span className="text-xs uppercase font-bold tracking-wider text-[#F2A541]">
                  {t('common.officialEntity')}
                </span>
                <h2 className="text-2xl font-black text-[#142B4A] mt-1">
                  {t('parentOrg')}
                </h2>
              </div>
            </div>
            <div className="shrink-0 bg-[#142B4A] text-white px-4 py-2 rounded-lg text-xs font-bold text-center">
              <span>{t('common.securityBandobast')}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-5 rounded-xl bg-[#F3F6FA] border border-[#E2E8F0] space-y-3">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-full bg-white border border-[#E2E8F0] flex items-center justify-center text-[#142B4A] shadow-2xs">
                  <UserCheck className="w-5 h-5 text-[#2457A7]" />
                </div>
                <div>
                  <span className="text-xs text-[#64748B] uppercase font-semibold">
                    {t('about.founderTitle')}
                  </span>
                  <h3 className="text-base font-bold text-[#142B4A]">
                    {t('about.founderName')}
                  </h3>
                </div>
              </div>
              <p className="text-xs text-[#64748B] leading-relaxed">
                {isMarathi 
                  ? 'संस्थापक व मार्गदर्शक' 
                  : 'Founder and guiding mentor.'}
              </p>
              <a
                href="tel:8766895605"
                className="inline-flex items-center text-xs font-bold text-[#142B4A] hover:text-[#2457A7] bg-white px-3 py-1.5 rounded-lg border border-[#E2E8F0] shadow-2xs transition-colors"
              >
                <Phone className="w-3.5 h-3.5 mr-1.5 text-[#F2A541]" />
                8766895605
              </a>
            </div>

            <div className="p-5 rounded-xl bg-[#F3F6FA] border border-[#E2E8F0] space-y-3">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-full bg-white border border-[#E2E8F0] flex items-center justify-center text-[#142B4A] shadow-2xs">
                  <UserCheck className="w-5 h-5 text-[#2457A7]" />
                </div>
                <div>
                  <span className="text-xs text-[#64748B] uppercase font-semibold">
                    {t('about.inchargeTitle')}
                  </span>
                  <h3 className="text-base font-bold text-[#142B4A]">
                    {t('about.inchargeName')}
                  </h3>
                </div>
              </div>
              <p className="text-xs text-[#64748B] leading-relaxed">
                {isMarathi 
                  ? 'बंदोबस्त नियोजन, कार्यक्षेत्र व्यवस्थापन व थेट समन्वय प्रमुख.' 
                  : 'Operational in-charge directing field coordination and service execution.'}
              </p>
              <a
                href="tel:9511296374"
                className="inline-flex items-center text-xs font-bold text-[#142B4A] hover:text-[#2457A7] bg-white px-3 py-1.5 rounded-lg border border-[#E2E8F0] shadow-2xs transition-colors"
              >
                <Phone className="w-3.5 h-3.5 mr-1.5 text-[#F2A541]" />
                9511296374
              </a>
            </div>
          </div>

          <div className="p-5 rounded-xl bg-[#F3F6FA] border border-[#E2E8F0] flex items-start space-x-3">
            <MapPin className="w-5 h-5 text-[#F2A541] shrink-0 mt-0.5" />
            <div>
              <h4 className="text-sm font-bold text-[#142B4A]">
                {t('about.addressTitle')}
              </h4>
              <p className="text-xs text-[#64748B] mt-0.5">
                {t('about.addressValue')}
              </p>
            </div>
          </div>
        </div>

        {/* Operational Focus */}
        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-8 shadow-xs space-y-4">
          <h3 className="text-xl font-bold text-[#142B4A]">
            {t('common.operationalScope')}
          </h3>
          <p className="text-sm text-[#64748B] leading-relaxed">
            {t('about.missionText')}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <div className="flex items-center space-x-2 text-xs text-[#263445] font-medium">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{t('common.yatraSupport')}</span>
            </div>
            <div className="flex items-center space-x-2 text-xs text-[#263445] font-medium">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{t('common.electionSecurity')}</span>
            </div>
            <div className="flex items-center space-x-2 text-xs text-[#263445] font-medium">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{t('common.vipSecurity')}</span>
            </div>
            <div className="flex items-center space-x-2 text-xs text-[#263445] font-medium">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{t('common.essentialProtection')}</span>
            </div>
          </div>

          <div className="pt-6 border-t border-[#E2E8F0] flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-xs text-[#64748B]">
              {isMarathi 
                ? 'कोणतीही खोटी माहिती किंवा गैर-अधिकृत दावे केले जात नाहीत.' 
                : 'All information provided is verified and strictly factual.'}
            </p>
            <Link
              to="/dashboard/requests/new"
              className="inline-flex items-center px-5 py-2.5 bg-[#142B4A] hover:bg-[#2457A7] text-white text-xs font-bold rounded-lg shadow-xs transition-colors"
            >
              {t('hero.ctaRequest')}
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
};

export default About;
