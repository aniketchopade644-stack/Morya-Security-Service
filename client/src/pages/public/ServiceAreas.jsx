import React from 'react';
import { useTranslation } from 'react-i18next';
import { MapPin, Shield, CheckCircle2, Phone } from 'lucide-react';
import { Link } from 'react-router-dom';

const ServiceAreas = () => {
  const { t, i18n } = useTranslation();
  const isMarathi = i18n.language === 'mr';

  const operationalHubs = [
    {
      region: 'Ropale',
      role: isMarathi ? 'मुख्यालय व प्राथमिक तळ' : 'Headquarters & Base Unit',
      address: 'Ropale, Tal. Pandharpur, Dist. Solapur',
      note: isMarathi ? 'संस्थेचे मुख्य कार्यालय व समन्वय केंद्र' : 'Primary headquarters and logistics center'
    },
    {
      region: 'Pandharpur',
      role: isMarathi ? 'वारी व धार्मिक यात्रा कार्यक्षेत्र' : 'Yatra & Pilgrimage Zone',
      address: 'Pandharpur Taluka, Solapur',
      note: isMarathi ? 'श्री विठ्ठल-रुक्मिणी यात्रा व वारी बंदोबस्त' : 'Specialized crowd regulation and festival security'
    },
    {
      region: 'Solapur District',
      role: isMarathi ? 'जिल्हास्तरीय सेवा' : 'District Wide Deployments',
      address: 'Solapur District, Maharashtra',
      note: isMarathi ? 'निवडणुका, जाहीर सभा व संस्थात्मक सुरक्षा' : 'Election rallies, events, and essential services'
    },
    {
      region: 'Maharashtra State',
      role: isMarathi ? 'राज्यस्तरीय अधिकृत विनंतीनुसार' : 'Statewide on Approved Requisition',
      address: 'Across Maharashtra State',
      note: isMarathi ? 'प्रशासकीय पडताळणी व मंजुरीनुसार बंदोबस्त' : 'Subject to admin assessment and booking confirmation'
    }
  ];

  return (
    <div className="bg-slate-50 min-h-screen py-12 sm:py-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        
        {/* Header */}
        <div className="text-center space-y-3 max-w-3xl mx-auto">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-brand-100 text-brand-900 text-xs font-bold uppercase tracking-wider">
            <MapPin className="w-3.5 h-3.5 text-accent-600" />
            <span>{isMarathi ? 'कार्यक्षेत्र' : 'Service Areas'}</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-brand-950">
            {t('serviceAreas.title')}
          </h1>
          <p className="text-base text-slate-600">
            {t('serviceAreas.subtitle')}
          </p>
        </div>

        {/* Hub Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {operationalHubs.map((hub, idx) => (
            <div
              key={idx}
              className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center space-x-2">
                  <MapPin className="w-5 h-5 text-accent-600" />
                  <h3 className="text-xl font-bold text-slate-900">{hub.region}</h3>
                </div>
                <span className="text-[11px] font-semibold bg-brand-50 text-brand-800 px-2.5 py-0.5 rounded">
                  {hub.role}
                </span>
              </div>

              <div className="space-y-1 text-xs text-slate-600">
                <p className="font-semibold text-slate-800">{hub.address}</p>
                <p>{hub.note}</p>
              </div>

              <div className="pt-2 flex items-center text-xs text-emerald-700 font-medium">
                <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
                <span>Service Requests Accepted Online</span>
              </div>
            </div>
          ))}
        </div>

        {/* Contact Banner */}
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-4">
          <h3 className="text-lg font-bold text-slate-900">
            {isMarathi ? 'आपल्या भागातील बंदोबस्तासाठी थेट चर्चा करा' : 'Inquire for Deployment in Your Area'}
          </h3>
          <p className="text-xs text-slate-600 max-w-lg mx-auto">
            {isMarathi 
              ? 'कार्यक्रमाची तारीख व ठिकाण निश्चित असल्यास तात्काळ संपर्क करा.' 
              : 'Contact organization leadership directly for fast assessment of your venue and event scale.'}
          </p>
          <div className="pt-2 flex flex-wrap justify-center gap-4 text-xs font-bold">
            <a
              href="tel:8766895605"
              className="px-4 py-2 bg-brand-900 hover:bg-brand-800 text-white rounded-lg flex items-center"
            >
              <Phone className="w-3.5 h-3.5 mr-1 text-accent-400" />
              Prof. Ajay Kadam (8766895605)
            </a>
            <a
              href="tel:9511296374"
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg flex items-center"
            >
              <Phone className="w-3.5 h-3.5 mr-1 text-accent-400" />
              Onkar Vidhate (9511296374)
            </a>
          </div>
        </div>

      </div>
    </div>
  );
};

export default ServiceAreas;
