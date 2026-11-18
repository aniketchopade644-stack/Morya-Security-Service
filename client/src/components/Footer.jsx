import React from 'react';
import { useTranslation } from 'react-i18next';
import { Shield, Phone, MapPin } from 'lucide-react';

const Footer = () => {
  const { t, i18n } = useTranslation();
  const isMarathi = i18n.language === 'mr';

  return (
    <footer className="bg-[#F3F6FA] text-[#263445] border-t border-[#E2E8F0] mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 text-sm">

          {/* Brand & Logo */}
          <div className="space-y-3">
            <div className="flex items-center">
              <img
                src="/morya-logo.png"
                alt="Morya Security Services logo"
                className="h-12 w-auto object-contain"
              />
            </div>
            <p className="text-xs text-[#64748B] leading-relaxed">
              {isMarathi
                ? 'मोरया सिक्युरिटी सर्व्हिसेस यांचे अधिकृत सुरक्षा व बंदोबस्त सेवा व्यासपीठ. महाराष्ट्र शासन नियम व अटींनुसार अधिकृत.'
                : 'Official digital security & bandobast platform by Morya Security Services. Regulated under Maharashtra state guidelines.'}
            </p>
            <div className="flex items-start space-x-1.5 text-xs text-[#263445]">
              <MapPin className="w-3.5 h-3.5 text-[#F2A541] shrink-0 mt-0.5" />
              <span>
                {isMarathi ? 'रोपळे, ता. पंढरपूर, जि. सोलापूर' : 'Ropale, Tal. Pandharpur, Dist. Solapur'}
              </span>
            </div>
          </div>

          {/* Leadership */}
          <div className="space-y-3">
            <h4 className="text-[#142B4A] text-xs font-bold uppercase tracking-wider">
              {isMarathi ? 'पदाधिकारी' : 'Leadership'}
            </h4>
            <div className="space-y-3 text-xs">
              <div className="p-2.5 bg-white rounded-lg border border-[#E2E8F0]">
                <p className="text-[#64748B] text-[11px]">{isMarathi ? 'संस्थापक' : 'Founder'}</p>
                <p className="text-[#142B4A] font-bold text-sm">
                  {isMarathi ? 'प्रा. अजय कदम' : 'Prof. Ajay Kadam'}
                </p>
                <a href="tel:8766895605" className="flex items-center text-[#142B4A] hover:text-[#F2A541] font-medium mt-1">
                  <Phone className="w-3 h-3 mr-1 text-[#F2A541]" /> 8766895605
                </a>
              </div>
              <div className="p-2.5 bg-white rounded-lg border border-[#E2E8F0]">
                <p className="text-[#64748B] text-[11px]">{isMarathi ? 'प्रमुख' : 'In-charge'}</p>
                <p className="text-[#142B4A] font-bold text-sm">
                  {isMarathi ? 'ओंकार विधाते' : 'Onkar Vidhate'}
                </p>
                <a href="tel:9511296374" className="flex items-center text-[#142B4A] hover:text-[#F2A541] font-medium mt-1">
                  <Phone className="w-3 h-3 mr-1 text-[#F2A541]" /> 9511296374
                </a>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-3">
            <h4 className="text-[#142B4A] text-xs font-bold uppercase tracking-wider">
              {isMarathi ? 'द्रुत दुवे' : 'Quick Links'}
            </h4>
            <ul className="space-y-2 text-xs">
              {[
                { href: '/#about', label: t('nav.about') },
                { href: '/#services', label: t('nav.services') },
                { href: '/#how-it-works', label: t('nav.howItWorks') },
                { href: '/#contact', label: t('nav.contact') },
              ].map((link) => (
                <li key={link.href}>
                  <a href={link.href} className="text-[#64748B] hover:text-[#142B4A] font-medium transition-colors">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Services */}
          <div className="space-y-3">
            <h4 className="text-[#142B4A] text-xs font-bold uppercase tracking-wider">
              {isMarathi ? 'सुरक्षा सेवा' : 'Security Services'}
            </h4>
            <ul className="space-y-1.5 text-xs text-[#64748B]">
              <li>{isMarathi ? 'धार्मिक वारी व यात्रा बंदोबस्त' : 'Pilgrimage & Yatra Bandobast'}</li>
              <li>{isMarathi ? 'निवडणूक बंदोबस्त' : 'Election Bandobast'}</li>
              <li>{isMarathi ? 'व्ही.आय.पी. सुरक्षा' : 'VIP Security'}</li>
              <li>{isMarathi ? 'सार्वजनिक मेळावा सुरक्षा' : 'Public Gathering Security'}</li>
              <li>{isMarathi ? 'अत्यावश्यक सेवा सुरक्षा' : 'Essential Services Protection'}</li>
            </ul>
          </div>

        </div>

        <div className="border-t border-[#E2E8F0] mt-10 pt-6 flex flex-col items-center justify-center text-center space-y-1">
          <p className="text-xs font-medium text-[#64748B]">
            © {new Date().getFullYear()} {isMarathi ? 'मोरया सिक्युरिटी सर्व्हिसेस, महाराष्ट्र राज्य. सर्व हक्क राखीव.' : 'Morya Security Services, Maharashtra State. All rights reserved.'}
          </p>
          <p className="text-[11px] text-[#94A3B8]">
            {isMarathi ? 'महाराष्ट्र सुरक्षा मानके व नियमांनुसार प्रमाणित' : 'ISO & Maharashtra Security Guard Standards Compliant'}
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
