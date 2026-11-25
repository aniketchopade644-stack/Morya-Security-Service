import React from 'react';
import { useTranslation } from 'react-i18next';
import { Shield, Users, Award, MapPin, Building, Flag, CheckCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

const Gallery = () => {
  const { t, i18n } = useTranslation();
  const isMarathi = i18n.language === 'mr';

  const operationalSections = [
    {
      title: isMarathi ? 'यात्रा व वारी बंदोबस्त' : 'Yatra & Pilgrimage Bandobast',
      icon: Flag,
      description: isMarathi 
        ? 'धार्मिक यात्रा, पालखी मार्ग आणि गर्दीच्या वेळी भाविकांची सुरक्षा, शिस्तबद्ध रांग व्यवस्थापन आणि मार्ग नियंत्रण.' 
        : 'Crowd regulation, perimeter fencing management, and peaceful pedestrian movement during mass pilgrimage gatherings.',
      points: [
        'Pandharpur & Solapur Region Pilgrimage Support',
        'Procession Route Escort & Barricade Manning',
        'Lost-and-Found Assistance & Emergency Evacuation Paths'
      ]
    },
    {
      title: isMarathi ? 'निवडणूक व जाहीर सभा बंदोबस्त' : 'Election & Public Rally Security',
      icon: Users,
      description: isMarathi 
        ? 'निवडणूक प्रचार सभा, रॅली व मतदान केंद्राबाहेरील सार्वजनिक शांतता राखण्यासाठी सतर्क जवान.' 
        : 'Vigilant perimeter watch, crowd containment, and orderly seating management during democratic campaigns and public addresses.',
      points: [
        'Campaign Stage Access Control',
        'Orderly Ingress/Egress Separation',
        'Vigilance and Incident Escalation Protocols'
      ]
    },
    {
      title: isMarathi ? 'व्ही.आय.पी. व मान्यवर सुरक्षा' : 'VIP & Dignitary Movement Security',
      icon: Shield,
      description: isMarathi 
        ? 'महत्त्वाच्या पाहुण्यांचे आगमन, व्यासपीठ सुरक्षा आणि सुरक्षित निर्गमन व्यवस्था.' 
        : 'Close-formation protection, motorcade perimeter checks, and dedicated escort coordination for visiting leaders.',
      points: [
        'Stage Perimeter Guarding',
        'Dignitary Transit Corridor Management',
        'Strict Protocol and Professional Restraint'
      ]
    },
    {
      title: isMarathi ? 'अत्यावश्यक संस्था व रुग्णालय सुरक्षा' : 'Essential Infrastructure & Hospital Security',
      icon: Building,
      description: isMarathi 
        ? 'महत्त्वाची कार्यालये, रुग्णालये व व्यावसायिक संकुलांसाठी २४/७ खडा पहारा व नोंदणी.' 
        : 'Round-the-clock entrance screening, visitor logging, asset preservation, and incident prevention for essential institutions.',
      points: [
        '24/7 Gate Surveillance & Entry Logging',
        'Emergency Ward & Key Asset Protection',
        'Uniformed Commando Deterrence'
      ]
    }
  ];

  return (
    <div className="bg-[#F3F6FA] min-h-screen py-12 sm:py-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        
        {/* Header */}
        <div className="text-center space-y-3 max-w-3xl mx-auto">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-white border border-[#E2E8F0] text-[#142B4A] text-xs font-bold uppercase tracking-wider shadow-2xs">
            <Shield className="w-3.5 h-3.5 text-[#F2A541]" />
            <span>{isMarathi ? 'कार्यपद्धती दालन' : 'Operational Capabilities'}</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-[#142B4A]">
            {isMarathi ? 'सुरक्षा व बंदोबस्त कार्यपद्धती' : 'Operational Scope & Deployments'}
          </h1>
          <p className="text-base text-[#64748B]">
            {isMarathi 
              ? 'मोर्या सिक्युरिटी सर्व्हिसेस यांच्या सेवांचे वास्तविक स्वरूप व सुरक्षा माप Flow.' 
              : 'Factual operational overview and deployment protocols practiced by Morya Security Services.'}
          </p>
        </div>

        {/* Operational Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {operationalSections.map((sec, idx) => {
            const Icon = sec.icon;
            return (
              <div
                key={idx}
                className="bg-white rounded-2xl border border-[#E2E8F0] p-8 shadow-xs space-y-5 flex flex-col justify-between"
              >
                <div className="space-y-4">
                  <div className="w-12 h-12 rounded-xl bg-[#142B4A] text-[#F2A541] flex items-center justify-center shadow-xs">
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-xl font-bold text-[#142B4A]">
                    {sec.title}
                  </h3>
                  <p className="text-sm text-[#64748B] leading-relaxed">
                    {sec.description}
                  </p>
                  
                  <div className="pt-2 border-t border-[#E2E8F0] space-y-2">
                    {sec.points.map((pt, pIdx) => (
                      <div key={pIdx} className="flex items-center space-x-2 text-xs text-[#263445]">
                        <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span>{pt}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-[#E2E8F0]">
                  <span className="text-[11px] font-semibold text-[#64748B]">
                    {isMarathi ? 'मोर्या सिक्युरिटी सर्व्हिसेस' : 'Morya Security Services'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        <div className="text-center pt-4">
          <Link
            to="/dashboard/requests/new"
            className="inline-flex items-center px-6 py-3 bg-[#142B4A] hover:bg-[#2457A7] text-white font-bold text-sm rounded-lg shadow-xs transition-colors"
          >
            {t('hero.ctaRequest')}
          </Link>
        </div>

      </div>
    </div>
  );
};

export default Gallery;
