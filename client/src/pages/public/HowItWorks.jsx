import React from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { 
  FileText, 
  SearchCheck, 
  Receipt, 
  CheckCheck, 
  CreditCard, 
  ShieldCheck, 
  ArrowRight,
  ShieldAlert
} from 'lucide-react';

const HowItWorks = () => {
  const { t, i18n } = useTranslation();
  const isMarathi = i18n.language === 'mr';

  const steps = [
    {
      num: '01',
      title: t('howItWorks.step1Title'),
      desc: t('howItWorks.step1Desc'),
      icon: FileText,
      badge: 'Step 1 - User',
      details: isMarathi 
        ? 'वापरकर्ता ऑनलाइन पोर्टलवर नोंदणी करून कार्यक्रमाचे नाव, तारीख, वेळ, स्थळ आणि आवश्यक सुरक्षा जवानांची संख्या भरून विनंती दाखल करतो.' 
        : 'User registers or logs in to submit the service request specifying event date, venue location, estimated crowd, and guards needed.'
    },
    {
      num: '02',
      title: t('howItWorks.step2Title'),
      desc: t('howItWorks.step2Desc'),
      icon: SearchCheck,
      badge: 'Step 2 - Admin',
      details: isMarathi 
        ? 'प्रशासक विनंती तपासून पाहतात. आवश्यकतेनुसार स्थिती "पुनरावलोकनाधीन" किंवा "मंजूर" करतात.' 
        : 'Admin reviews operational feasibility, venue parameters, and updates request status with notifications.'
    },
    {
      num: '03',
      title: t('howItWorks.step3Title'),
      desc: t('howItWorks.step3Desc'),
      icon: Receipt,
      badge: 'Step 3 - Admin',
      details: isMarathi 
        ? 'प्रशासक जवानांचे शुल्क, वाहतूक व कालावधी खर्चासह पारदर्शक सेवा अंदाजपत्रक तयार करून पाठवतात.' 
        : 'Admin prepares an itemized dynamic Service Estimate breakdown and sends it to the user in-app.'
    },
    {
      num: '04',
      title: t('howItWorks.step4Title'),
      desc: t('howItWorks.step4Desc'),
      icon: CheckCheck,
      badge: 'Step 4 - User',
      details: isMarathi 
        ? 'वापरकर्ता अंदाजपत्रकाचा आढावा घेतो आणि एका क्लिकवर अंदाजपत्रक स्वीकारतो किंवा नाकारतो.' 
        : 'User reviews the financial estimate and chooses to Accept or Reject with optional feedback.'
    },
    {
      num: '05',
      title: t('howItWorks.step5Title'),
      desc: t('howItWorks.step5Desc'),
      icon: CreditCard,
      badge: 'Step 5 - Payment',
      details: isMarathi 
        ? 'स्वीकृतीनंतर वापरकर्ता पेमेंट सारांश पृष्ठावरून रेझरपे (Razorpay) द्वारे अधिकृत देयक सुरक्षितपणे भरतो.' 
        : 'User accesses the Payment Summary and completes online transaction via Razorpay gateway.'
    },
    {
      num: '06',
      title: t('howItWorks.step6Title'),
      desc: t('howItWorks.step6Desc'),
      icon: ShieldCheck,
      badge: 'Step 6 - Confirmed',
      details: isMarathi 
        ? 'सर्व्हर पडताळणीनंतर बुकिंग पुष्टी पत्र मिळते आणि विनंतीची स्थिती "CONFIRMED" होते.' 
        : 'Server verifies payment signature, marks status CONFIRMED, and issues official booking confirmation.'
    }
  ];

  return (
    <div className="bg-[#F3F6FA] min-h-screen py-12 sm:py-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        
        {/* Header */}
        <div className="text-center space-y-3 max-w-3xl mx-auto">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-white border border-[#E2E8F0] text-[#142B4A] text-xs font-bold uppercase tracking-wider shadow-2xs">
            <ShieldCheck className="w-3.5 h-3.5 text-[#F2A541]" />
            <span>{isMarathi ? 'पारदर्शक कार्यप्रणाली' : 'End-to-End Workflow'}</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-[#142B4A]">
            {t('howItWorks.title')}
          </h1>
          <p className="text-base text-[#64748B]">
            {t('howItWorks.subtitle')}
          </p>
        </div>

        {/* Steps List */}
        <div className="space-y-4">
          {steps.map((step, idx) => {
            const Icon = step.icon;
            return (
              <div
                key={idx}
                className="bg-white rounded-2xl border border-[#E2E8F0] p-6 sm:p-7 shadow-xs flex flex-col md:flex-row items-start md:items-center gap-6"
              >
                <div className="flex items-center space-x-4 shrink-0">
                  <span className="text-3xl sm:text-4xl font-black text-slate-300 w-12 text-center">
                    {step.num}
                  </span>
                  <div className="w-12 h-12 rounded-xl bg-[#F3F6FA] border border-[#E2E8F0] flex items-center justify-center text-[#142B4A] shadow-2xs">
                    <Icon className="w-6 h-6 text-[#142B4A]" />
                  </div>
                </div>

                <div className="flex-1 space-y-1.5">
                  <div className="flex items-center space-x-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#142B4A] bg-[#F3F6FA] border border-[#E2E8F0] px-2.5 py-0.5 rounded-md">
                      {step.badge}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-[#142B4A]">
                    {step.title}
                  </h3>
                  <p className="text-sm text-[#64748B] leading-relaxed">
                    {step.details}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* CTA Banner */}
        <div className="bg-[#142B4A] rounded-2xl p-8 sm:p-12 text-center text-white space-y-4 shadow-sm">
          <h2 className="text-2xl sm:text-3xl font-black text-white">
            {isMarathi ? 'आताच सुरक्षा सेवेसाठी विनंती नोंदवा' : 'Ready to Request Security Bandobast?'}
          </h2>
          <p className="text-slate-200 text-sm max-w-xl mx-auto">
            {isMarathi 
              ? 'काही मिनिटांत विनंती नोंदवून अधिकृत अंदाजपत्रक व बुकिंग मिळवा.' 
              : 'Submit your requirements now to receive an official review and custom Service Estimate.'}
          </p>
          <div className="pt-2">
            <Link
              to="/dashboard/requests/new"
              className="inline-flex items-center px-6 py-3 bg-white hover:bg-[#F3F6FA] text-[#142B4A] hover:text-[#2457A7] font-bold text-sm rounded-lg shadow-xs transition-colors"
            >
              <span>{t('hero.ctaRequest')}</span>
              <ArrowRight className="w-4 h-4 ml-2" />
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
};

export default HowItWorks;
