import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { serviceApi, notificationService } from '../../services/api';
import {
  Shield, ArrowRight, Phone, MapPin,
  FileText, SearchCheck, Receipt, CheckCheck, CreditCard, ShieldCheck,
  UserCheck, CheckCircle2, Send, Camera, Award, Radio, Users, Sparkles, ChevronRight,
  ZoomIn, X, Compass, Vote, Building2
} from 'lucide-react';

const Home = () => {
  const { t, i18n } = useTranslation();
  const isMarathi = i18n.language === 'mr';
  const [services, setServices] = useState([]);
  const [formSent, setFormSent] = useState(false);
  const [contactForm, setContactForm] = useState({ name: '', phone: '', message: '' });
  const [selectedPhoto, setSelectedPhoto] = useState(null);

  const galleryItems = [
    {
      id: 'guard-squad',
      image: '/images/security-guard-squad.jpg',
      badge: isMarathi ? 'सुरक्षा जवान पथक' : 'Security Guard Squad',
      title: isMarathi ? 'सशक्त व प्रशिक्षित सुरक्षा जवान पथक' : 'Trained Security Guard Squad',
      caption: isMarathi
        ? 'कॉर्पोरेट संकुले, औद्योगिक आस्थापना, संस्था आणि कार्यक्रमांसाठी सज्ज असलेले आमचे शिस्तबद्ध व प्रशिक्षित सुरक्षा जवान.'
        : 'Disciplined and physically prepared uniformed security personnel for corporate hubs, industrial facilities, and public sites.',
      category: isMarathi ? 'सुरक्षा जवान' : 'Security Guards',
      stats: isMarathi ? '२४/७ खडा पहारा' : '24/7 Vigilance'
    },
    {
      id: 'bandobast',
      image: '/images/event-bandobast.jpg',
      badge: isMarathi ? 'गर्दी व्यवस्थापन' : 'Crowd Management',
      title: isMarathi ? 'गर्दी नियंत्रण व कार्यक्रम सुरक्षा' : 'Crowd Management & Event Security',
      caption: isMarathi
        ? 'धार्मिक यात्रा, उत्सव, सार्वजनिक कार्यक्रम आणि मोठ्या सभांसाठी प्रशिक्षित गर्दी नियंत्रण व सुरक्षा पथक.'
        : 'Strategic crowd facilitation, parking logistics, and safety management for festivals, public events, and large gatherings.',
      category: isMarathi ? 'गर्दी नियंत्रण' : 'Crowd Management',
      stats: isMarathi ? 'प्रशिक्षित कमांडो पथक' : 'Trained Commando Squad'
    },
    {
      id: 'vip',
      image: '/images/vip-executive-security.jpg',
      badge: isMarathi ? 'व्ही.आय.पी. एक्झिक्युटिव्ह सुरक्षा' : 'VIP & Executive Security',
      title: isMarathi ? 'व्हीआयपी एक्झिक्युटिव्ह सुरक्षा व वैयक्तिक संरक्षण' : 'VIP Executive Security & Personal Protection',
      caption: isMarathi
        ? 'मान्यवर, अधिकारी व व्हीआयपी व्यक्तींसाठी वैयक्तिक संरक्षण, थेट ट्रॅकिंग व त्वरित सतर्कता यंत्रणा.'
        : 'Personal protection, live tracking, and instant alert systems for VIPs, executives, and dignitaries with authorized access control.',
      category: isMarathi ? 'व्हीआयपी संरक्षण' : 'VIP Protection',
      stats: isMarathi ? 'अखंड सुरक्षा कवच' : 'Close Protection'
    }
  ];

  useEffect(() => {
    serviceApi.getAll().then((res) => {
      if (res.data?.success) setServices(res.data.services || []);
    }).catch(() => {});
  }, []);

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    if (!contactForm.name || !contactForm.phone) return;
    try {
      await notificationService.submitInquiry(contactForm);
    } catch (err) {
      console.warn('Inquiry notice:', err.message);
    }
    setFormSent(true);
  };

  const steps = [
    {
      num: '01',
      title: t('howItWorks.step1Title'),
      icon: FileText,
      badge: isMarathi ? 'टप्पा १ – विनंती अर्ज' : 'Step 1 – Request',
      details: isMarathi
        ? 'वापरकर्ता ऑनलाइन पोर्टलवर नोंदणी करून कार्यक्रमाचे नाव, तारीख, वेळ, स्थळ आणि आवश्यक सुरक्षा जवानांची संख्या भरून विनंती दाखल करतो.'
        : 'User registers or logs in to submit the service request specifying event date, venue location, estimated crowd, and guards needed.'
    },
    {
      num: '02',
      title: t('howItWorks.step2Title'),
      icon: SearchCheck,
      badge: isMarathi ? 'टप्पा २ – पुनरावलोकन' : 'Step 2 – Review',
      details: isMarathi
        ? 'प्रशासक विनंती तपासून पाहतात आणि कार्यक्रमाचे ठिकाण, नियोजन व सुरक्षा व्यवस्थेची व्यवहार्यता निश्चित करतात.'
        : 'Admin reviews operational feasibility, venue parameters, and updates request status with notifications.'
    },
    {
      num: '03',
      title: t('howItWorks.step3Title'),
      icon: Receipt,
      badge: isMarathi ? 'टप्पा ३ – अंदाजपत्रक' : 'Step 3 – Estimate',
      details: isMarathi
        ? 'प्रशासक जवानांचे शुल्क, कालावधी व वाहतूक खर्चासह पारदर्शक अधिकृत सेवा अंदाजपत्रक तयार करून पाठवतात.'
        : 'Admin prepares an itemized dynamic Service Estimate breakdown and sends it to the user in-app.'
    },
    {
      num: '04',
      title: t('howItWorks.step4Title'),
      icon: CheckCheck,
      badge: isMarathi ? 'टप्पा ४ – स्वीकृती' : 'Step 4 – Approval',
      details: isMarathi
        ? 'वापरकर्ता आर्थिक अंदाजपत्रकाचा आढावा घेतो आणि एका क्लिकवर अंदाजपत्रक स्वीकारतो अथवा नाकारतो.'
        : 'User reviews the financial estimate and chooses to Accept or Reject with optional feedback.'
    },
    {
      num: '05',
      title: t('howItWorks.step5Title'),
      icon: CreditCard,
      badge: isMarathi ? 'टप्पा ५ – देयक' : 'Step 5 – Payment',
      details: isMarathi
        ? 'स्वीकृतीनंतर वापरकर्ता पेमेंट पृष्ठावरून सुरक्षित ऑनलाइन पद्धतीने अधिकृत देयक पूर्ण करतो.'
        : 'User accesses the Payment Summary and completes online transaction via verified payment gateway.'
    },
    {
      num: '06',
      title: t('howItWorks.step6Title'),
      icon: ShieldCheck,
      badge: isMarathi ? 'टप्पा ६ – निश्चित' : 'Step 6 – Confirmed',
      details: isMarathi
        ? 'देयक पडताळणीनंतर अधिकृत बुकिंग पुष्टी पत्र प्राप्त होते आणि विनंती निश्चित केली जाते.'
        : 'Server verifies payment signature, marks status CONFIRMED, and issues official booking confirmation.'
    },
  ];

  const missionBullets = isMarathi
    ? [
        'धार्मिक वारी व यात्रा बंदोबस्त',
        'निवडणूक प्रचार व सभा सुरक्षा',
        'व्ही.आय.पी. व मान्यवर सुरक्षा बंदोबस्त',
        'अत्यावश्यक सेवा व संस्थात्मक सुरक्षा'
      ]
    : [
        'Pilgrimage & Religious Yatra Bandobast',
        'Election Campaign & Public Rally Security',
        'VIP & Dignitary Movement Security',
        'Essential Services & Infrastructure Protection'
      ];

  const inputCls = 'w-full px-3 py-2.5 border border-[#E2E8F0] rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-600';

  return (
    <div>

      {/* ── HERO ────────────────────────────────────────────── */}
      <section id="home" className="bg-white border-b border-[#E2E8F0] py-16 sm:py-24">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center space-y-6">
          
          {/* Logo & Saffron Accent Badge */}
          <div className="flex flex-col items-center space-y-3">
            <img
              src="/morya-logo.png"
              alt="Morya Security Services"
              className="h-16 sm:h-20 w-auto object-contain"
            />
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-[#fef6ec] border border-[#F2A541]/30 text-[#F2A541] text-xs font-bold tracking-wide">
              <Shield className="w-3.5 h-3.5" />
              <span>{t('hero.badge')}</span>
            </div>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold text-[#142B4A] leading-tight tracking-tight">
            {isMarathi ? 'मोरया सिक्युरिटी सर्व्हिसेस' : 'Morya Security Services'}
          </h1>
          <p className="text-lg sm:text-xl text-[#2457A7] font-semibold">{t('hero.subtitle')}</p>
          <p className="text-base text-[#64748B] max-w-2xl mx-auto leading-relaxed">{t('hero.description')}</p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link
              to="/dashboard/requests/new"
              className="inline-flex items-center px-6 py-3 bg-[#142B4A] hover:bg-[#2457A7] text-white font-semibold rounded-lg transition-colors shadow-2xs text-sm"
            >
              {t('hero.ctaRequest')} <ArrowRight className="w-4 h-4 ml-2" />
            </Link>
            <a
              href="#services"
              className="inline-flex items-center px-6 py-3 border border-[#E2E8F0] text-[#263445] hover:bg-[#F3F6FA] hover:border-slate-400 font-medium rounded-lg transition-colors text-sm"
            >
              {t('hero.ctaServices')}
            </a>
          </div>


          <div className="pt-6 border-t border-[#E2E8F0] flex flex-col sm:flex-row items-center justify-center gap-4 text-sm text-[#64748B]">
            <a href="tel:8766895605" className="flex items-center space-x-1.5 hover:text-[#142B4A] transition-colors p-2 rounded-lg bg-[#F3F6FA] border border-[#E2E8F0]">
              <Phone className="w-4 h-4 text-[#F2A541]" />
              <span className="text-[#64748B] text-xs">{isMarathi ? 'संस्थापक:' : 'Founder:'}</span>
              <span className="text-[#142B4A] font-bold text-xs">
                {isMarathi ? 'प्रा. अजय कदम – 8766895605' : 'Prof. Ajay Kadam – 8766895605'}
              </span>
            </a>
            <span className="hidden sm:inline text-slate-300">•</span>
            <a href="tel:9511296374" className="flex items-center space-x-1.5 hover:text-[#142B4A] transition-colors p-2 rounded-lg bg-[#F3F6FA] border border-[#E2E8F0]">
              <Phone className="w-4 h-4 text-[#F2A541]" />
              <span className="text-[#64748B] text-xs">{isMarathi ? 'प्रमुख:' : 'In-charge:'}</span>
              <span className="text-[#142B4A] font-bold text-xs">
                {isMarathi ? 'ओंकार विधाते – 9511296374' : 'Onkar Vidhate – 9511296374'}
              </span>
            </a>
          </div>
        </div>
      </section>

      {/* ── PHOTO GALLERY & LIVE OPERATIONS ──── */}
      <section id="gallery" className="py-16 bg-white border-b border-[#E2E8F0] scroll-mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          
          {/* Header */}
          <div className="text-center space-y-2 max-w-3xl mx-auto">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-[#142B4A]/5 border border-[#142B4A]/20 text-[#142B4A] text-xs font-bold tracking-wide">
              <Camera className="w-3.5 h-3.5 text-[#F2A541]" />
              <span>{isMarathi ? 'प्रत्यक्ष कार्य व सुरक्षा पथक छायाचित्रे' : 'Live Field Operations & Squad Gallery'}</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-[#142B4A]">
              {isMarathi ? 'आमचे प्रत्यक्ष कार्य व शिस्तबद्ध सुरक्षा पथक' : 'Our Live Security Operations & Disciplined Squad'}
            </h2>
            <p className="text-sm text-[#64748B] leading-relaxed">
              {isMarathi 
                ? 'महाराष्ट्र राज्यभरातील विविध धार्मिक यात्रा, वारी, राजकीय सभा, कॉर्पोरेट संकुले आणि व्ही.आय.पी. कार्यक्रमांसाठी सज्ज असलेले आमचे अधिकृत सुरक्षा जवान.'
                : 'Dedicated uniformed security squads deployed across cultural yatras, rallies, industrial facilities, and VIP events across Maharashtra.'}
            </p>
          </div>

          {/* Project Operations Photo Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-2">
            {galleryItems.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm overflow-hidden flex flex-col justify-between hover:shadow-md transition-all duration-300 group"
              >
                <div>
                  {/* Photo with hover effect and badge */}
                  <div
                    onClick={() => setSelectedPhoto(item)}
                    className="relative aspect-16/10 overflow-hidden bg-slate-900 cursor-pointer"
                  >
                    <img
                      src={item.image}
                      alt={item.title}
                      className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent opacity-60 group-hover:opacity-40 transition-opacity" />

                    {/* Operational Badge */}
                    <div className="absolute top-3 left-3 inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-lg bg-[#142B4A]/90 backdrop-blur-xs text-white text-[11px] font-bold border border-white/20 shadow-xs">
                      <Award className="w-3 h-3 text-[#F2A541]" />
                      <span>{item.badge}</span>
                    </div>

                    {/* Zoom Icon Button */}
                    <button
                      type="button"
                      aria-label="Zoom Photo"
                      className="absolute bottom-3 right-3 w-8 h-8 rounded-full bg-white/90 hover:bg-white text-[#142B4A] flex items-center justify-center shadow-md transition-transform group-hover:scale-110"
                    >
                      <ZoomIn className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Content Area */}
                  <div className="p-5 space-y-2.5">
                    <div className="flex items-center justify-between text-xs text-[#F2A541] font-bold uppercase tracking-wider">
                      <span>{item.category}</span>
                      <span className="text-[11px] text-[#64748B] normal-case font-semibold bg-slate-100 px-2 py-0.5 rounded">
                        {item.stats}
                      </span>
                    </div>

                    <h3 className="font-bold text-base text-[#142B4A] line-clamp-1 group-hover:text-[#F2A541] transition-colors">
                      {item.title}
                    </h3>

                    <p className="text-xs text-[#64748B] leading-relaxed line-clamp-2">
                      {item.caption}
                    </p>
                  </div>
                </div>

                {/* Footer Action */}
                <div className="px-5 pb-5 pt-1 border-t border-slate-100 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setSelectedPhoto(item)}
                    className="text-xs text-[#142B4A] hover:text-[#F2A541] font-bold flex items-center space-x-1"
                  >
                    <span>{isMarathi ? 'छायाचित्र मोठे पहा' : 'View Full Photo'}</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>

                  <Link
                    to="/dashboard/requests/new"
                    className="inline-flex items-center px-3 py-1.5 bg-[#142B4A] hover:bg-[#2457A7] text-white text-[11px] font-bold rounded-lg transition-colors shadow-2xs"
                  >
                    <span>{isMarathi ? 'सेवा बुक करा' : 'Book Guard'}</span>
                    <ArrowRight className="w-3 h-3 ml-1" />
                  </Link>
                </div>
              </div>
            ))}
          </div>

          {/* Lightbox Modal when an image is clicked */}
          {selectedPhoto && (
            <div
              className="fixed inset-0 z-50 bg-black/85 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6"
              onClick={() => setSelectedPhoto(null)}
            >
              <div
                className="bg-white rounded-2xl max-w-4xl w-full overflow-hidden shadow-2xl space-y-0"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="relative bg-black flex items-center justify-center max-h-[70vh] overflow-hidden">
                  <img
                    src={selectedPhoto.image}
                    alt={selectedPhoto.title}
                    className="w-full h-full max-h-[70vh] object-contain"
                  />
                  <button
                    type="button"
                    onClick={() => setSelectedPhoto(null)}
                    className="absolute top-4 right-4 w-9 h-9 rounded-full bg-black/60 hover:bg-black/80 text-white flex items-center justify-center transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                  <div className="absolute top-4 left-4 inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-[#142B4A]/90 text-white text-xs font-bold">
                    <Award className="w-3.5 h-3.5 text-[#F2A541]" />
                    <span>{selectedPhoto.badge}</span>
                  </div>
                </div>

                <div className="p-6 bg-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <h3 className="font-extrabold text-lg text-[#142B4A]">
                      {selectedPhoto.title}
                    </h3>
                    <p className="text-xs text-[#64748B]">
                      {selectedPhoto.caption}
                    </p>
                  </div>

                  <div className="flex items-center space-x-2 shrink-0">
                    <Link
                      to="/dashboard/requests/new"
                      onClick={() => setSelectedPhoto(null)}
                      className="inline-flex items-center px-4 py-2 bg-[#142B4A] hover:bg-[#2457A7] text-white text-xs font-bold rounded-lg shadow-xs transition-colors"
                    >
                      <span>{isMarathi ? 'सुरक्षा जवान बुक करा' : 'Book Security Guard'}</span>
                      <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          )}

        </div>
      </section>

      {/* ── ABOUT ───────────────────────────────────────────── */}
      <section id="about" className="py-16 bg-white border-b border-[#E2E8F0] scroll-mt-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="text-center">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#142B4A]">{t('about.title')}</h2>
            <p className="mt-2 text-[#64748B] text-sm max-w-2xl mx-auto">{t('about.subtitle')}</p>
          </div>

          {/* Identity */}
          <div className="bg-[#F3F6FA] rounded-lg border border-[#E2E8F0] p-6 space-y-5">
            <div className="pb-4 border-b border-[#E2E8F0]">
              <h3 className="text-lg font-bold text-[#142B4A]">
                {isMarathi ? 'मोरया सिक्युरिटी सर्व्हिसेस' : 'Morya Security Services'}
              </h3>
              <p className="text-sm text-[#64748B] mt-0.5">
                {isMarathi ? 'अधिकृत सुरक्षा व बंदोबस्त संघटना' : 'Official Security & Bandobast Organization'}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                {
                  title: t('about.founderTitle'),
                  name: isMarathi ? 'प्रा. अजय कदम' : 'Prof. Ajay Kadam',
                  phone: '8766895605',
                  tel: '8766895605',
                  desc: isMarathi ? 'संस्थेचे संस्थापक व मार्गदर्शक.' : 'Founder and guiding mentor of the commando organization.'
                },
                {
                  title: t('about.inchargeTitle'),
                  name: isMarathi ? 'ओंकार विधाते' : 'Onkar Vidhate',
                  phone: '9511296374',
                  tel: '9511296374',
                  desc: isMarathi ? 'बंदोबस्त नियोजन व थेट समन्वय प्रमुख.' : 'Operational in-charge directing field coordination.'
                },
              ].map((person) => (
                <div key={person.tel} className="bg-white rounded-lg border border-[#E2E8F0] p-4 flex items-start space-x-3">
                  <div className="w-9 h-9 rounded-full bg-blue-50 flex items-center justify-center text-[#142B4A] shrink-0">
                    <UserCheck className="w-5 h-5" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-[11px] text-gray-400 uppercase font-medium">{person.title}</p>
                    <p className="font-semibold text-[#142B4A]">{person.name}</p>
                    <p className="text-xs text-[#64748B]">{person.desc}</p>
                    <a href={`tel:${person.tel}`} className="inline-flex items-center text-xs text-[#142B4A] hover:underline font-medium mt-1">
                      <Phone className="w-3 h-3 mr-1" /> {person.phone}
                    </a>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-start space-x-2 text-sm text-[#64748B]">
              <MapPin className="w-4 h-4 text-[#F2A541] shrink-0 mt-0.5" />
              <span>
                {t('about.addressTitle')}:{' '}
                <span className="font-medium text-[#263445]">
                  {isMarathi ? 'रोपळे, ता. पंढरपूर, जि. सोलापूर, महाराष्ट्र' : 'Ropale, Tal. Pandharpur, Dist. Solapur, Maharashtra'}
                </span>
              </span>
            </div>
          </div>

          {/* Mission */}
          <div className="bg-[#F3F6FA] rounded-lg border border-[#E2E8F0] p-6 space-y-4">
            <h3 className="font-semibold text-[#142B4A]">
              {isMarathi ? 'आमचे कार्यक्षेत्र व उद्दिष्ट' : 'Operational Scope & Purpose'}
            </h3>
            <p className="text-sm text-[#64748B] leading-relaxed">{t('about.missionText')}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
              {missionBullets.map((item) => (
                <div key={item} className="flex items-center space-x-2 text-sm text-[#263445]">
                  <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── SERVICES ────────────────────────────────────────── */}
      <section id="services" className="py-16 bg-[#F3F6FA] border-b border-[#E2E8F0] scroll-mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">

          {/* Section heading */}
          <div className="text-center">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#142B4A]">{t('services.title')}</h2>
            <p className="mt-2 text-[#64748B] text-sm">{t('services.subtitle')}</p>
          </div>

          {/* Top image banners – VIP + Crowd Management */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

            {/* Banner 1 – VIP Executive Security */}
            <div className="bg-white rounded-2xl border border-[#E2E8F0] overflow-hidden shadow-sm flex flex-col">
              <div className="h-56 sm:h-64 overflow-hidden bg-slate-100">
                <img
                  src="/images/vip-executive-security.jpg"
                  alt={isMarathi ? 'व्हीआयपी एक्झिक्युटिव्ह सुरक्षा' : 'VIP Executive Security'}
                  className="w-full h-full object-cover object-center"
                  loading="lazy"
                />
              </div>
              <div className="p-5 sm:p-6 space-y-2 flex flex-col flex-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#F2A541] bg-[#fef6ec] px-2.5 py-1 rounded-full border border-[#F2A541]/30 inline-block w-fit">
                  {isMarathi ? 'व्हीआयपी व कॉर्पोरेट सुरक्षा' : 'VIP & Executive Security'}
                </span>
                <h3 className="text-lg font-bold text-[#142B4A]">
                  {isMarathi ? 'व्हीआयपी एक्झिक्युटिव्ह सुरक्षा व वैयक्तिक संरक्षण' : 'VIP Executive Security & Personal Protection'}
                </h3>
                <p className="text-xs text-[#64748B] leading-relaxed flex-1">
                  {isMarathi
                    ? 'मान्यवर, अधिकारी व व्हीआयपी व्यक्तींसाठी वैयक्तिक संरक्षण, थेट ट्रॅकिंग व त्वरित सतर्कता यंत्रणा.'
                    : 'Dedicated dignitary protection, executive movement security, escort coordination, and stage access control by trained commandos.'}
                </p>
                <div className="pt-3 border-t border-slate-100">
                  <Link
                    to="/dashboard/requests/new"
                    className="inline-flex items-center px-4 py-2 bg-[#142B4A] hover:bg-[#2457A7] text-white text-xs font-semibold rounded-lg transition-colors shadow-2xs"
                  >
                    <span>{isMarathi ? 'व्हीआयपी सुरक्षा बुक करा' : 'Book VIP Security'}</span>
                    <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
                  </Link>
                </div>
              </div>
            </div>

            {/* Banner 2 – Crowd Management */}
            <div className="bg-white rounded-2xl border border-[#E2E8F0] overflow-hidden shadow-sm flex flex-col">
              <div className="h-56 sm:h-64 overflow-hidden bg-slate-100">
                <img
                  src="/images/event-bandobast.jpg"
                  alt={isMarathi ? 'गर्दी व्यवस्थापन' : 'Crowd Management'}
                  className="w-full h-full object-cover object-center"
                  loading="lazy"
                />
              </div>
              <div className="p-5 sm:p-6 space-y-2 flex flex-col flex-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#F2A541] bg-[#fef6ec] px-2.5 py-1 rounded-full border border-[#F2A541]/30 inline-block w-fit">
                  {isMarathi ? 'कार्यक्रम बंदोबस्त' : 'Event & Crowd Bandobast'}
                </span>
                <h3 className="text-lg font-bold text-[#142B4A]">
                  {isMarathi ? 'गर्दी नियंत्रण व कार्यक्रम बंदोबस्त' : 'Crowd Management & Event Security'}
                </h3>
                <p className="text-xs text-[#64748B] leading-relaxed flex-1">
                  {isMarathi
                    ? 'यात्रा, उत्सव, सार्वजनिक कार्यक्रम आणि मोठ्या सभांसाठी प्रशिक्षित गर्दी नियंत्रण व सुरक्षा पथक.'
                    : 'Comprehensive crowd facilitation, parking logistics, entry gate screening, and safety management for socio-cultural gatherings.'}
                </p>
                <div className="pt-3 border-t border-slate-100">
                  <Link
                    to="/dashboard/requests/new"
                    className="inline-flex items-center px-4 py-2 bg-[#142B4A] hover:bg-[#2457A7] text-white text-xs font-semibold rounded-lg transition-colors shadow-2xs"
                  >
                    <span>{isMarathi ? 'बंदोबस्त बुक करा' : 'Book Crowd Management'}</span>
                    <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
                  </Link>
                </div>
              </div>
            </div>

          </div>

          {/* All 5 Services Grid */}
          <div>
            <h3 className="text-lg font-bold text-[#142B4A] mb-5 text-center">
              {isMarathi ? 'आमच्या सर्व सेवा' : 'All Our Services'}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">

              {/* Service 1 – Yatra Bandobast */}
              <div className="bg-white rounded-xl border border-[#E2E8F0] shadow-sm p-5 flex flex-col gap-3 hover:shadow-md transition-shadow">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-[#F3F6FA] border border-[#142B4A]/10 flex items-center justify-center shrink-0">
                    <Compass className="w-5 h-5 text-[#142B4A]" />
                  </div>
                  <h4 className="font-bold text-[#142B4A] text-sm leading-snug">
                    {isMarathi ? 'यात्रा बंदोबस्त' : 'Yatra Bandobast'}
                  </h4>
                </div>
                <p className="text-xs text-[#64748B] leading-relaxed flex-1">
                  {isMarathi
                    ? 'प्रादेशिक यात्रा, वारी मिरवणूक आणि मंदिर परिसरासाठी शिस्तबद्ध गर्दी नियंत्रण, मार्ग व्यवस्थापन व सुरक्षा बंदोबस्त.'
                    : 'Specialized crowd control, route monitoring, and perimeter security for regional Yatras, Wari processions, and temple congregations.'}
                </p>
                <Link
                  to="/dashboard/requests/new"
                  className="inline-flex items-center text-xs font-semibold text-[#142B4A] hover:text-[#F2A541] transition-colors mt-auto"
                >
                  {isMarathi ? 'सेवा बुक करा' : 'Book Service'} <ChevronRight className="w-3.5 h-3.5 ml-0.5" />
                </Link>
              </div>

              {/* Service 2 – Election Bandobast */}
              <div className="bg-white rounded-xl border border-[#E2E8F0] shadow-sm p-5 flex flex-col gap-3 hover:shadow-md transition-shadow">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-[#F3F6FA] border border-[#142B4A]/10 flex items-center justify-center shrink-0">
                    <Vote className="w-5 h-5 text-[#142B4A]" />
                  </div>
                  <h4 className="font-bold text-[#142B4A] text-sm leading-snug">
                    {isMarathi ? 'निवडणूक बंदोबस्त' : 'Election Bandobast'}
                  </h4>
                </div>
                <p className="text-xs text-[#64748B] leading-relaxed flex-1">
                  {isMarathi
                    ? 'निवडणूक प्रचार सभा, जाहीर बैठका, मतदान परिसर आणि उमेदवार हालचालींसाठी सतर्क व शिस्तबद्ध सुरक्षा व्यवस्था.'
                    : 'Disciplined and vigilant security arrangements for campaign rallies, public addresses, polling areas, and candidate movements.'}
                </p>
                <Link
                  to="/dashboard/requests/new"
                  className="inline-flex items-center text-xs font-semibold text-[#142B4A] hover:text-[#F2A541] transition-colors mt-auto"
                >
                  {isMarathi ? 'सेवा बुक करा' : 'Book Service'} <ChevronRight className="w-3.5 h-3.5 ml-0.5" />
                </Link>
              </div>

              {/* Service 3 – VIP Bandobast */}
              <div className="bg-white rounded-xl border border-[#E2E8F0] shadow-sm p-5 flex flex-col gap-3 hover:shadow-md transition-shadow">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-[#F3F6FA] border border-[#142B4A]/10 flex items-center justify-center shrink-0">
                    <Shield className="w-5 h-5 text-[#142B4A]" />
                  </div>
                  <h4 className="font-bold text-[#142B4A] text-sm leading-snug">
                    {isMarathi ? 'व्ही.आय.पी. सुरक्षा व बंदोबस्त' : 'VIP Bandobast'}
                  </h4>
                </div>
                <p className="text-xs text-[#64748B] leading-relaxed flex-1">
                  {isMarathi
                    ? 'मान्यवरांची सुरक्षा, सुरक्षित प्रवास समन्वय, मंच प्रवेश नियंत्रण आणि विशेष बंदोबस्त.'
                    : 'Dedicated dignitary protection, executive movement security, escort coordination, and stage access control.'}
                </p>
                <Link
                  to="/dashboard/requests/new"
                  className="inline-flex items-center text-xs font-semibold text-[#142B4A] hover:text-[#F2A541] transition-colors mt-auto"
                >
                  {isMarathi ? 'सेवा बुक करा' : 'Book Service'} <ChevronRight className="w-3.5 h-3.5 ml-0.5" />
                </Link>
              </div>

              {/* Service 4 – Essential Services Security */}
              <div className="bg-white rounded-xl border border-[#E2E8F0] shadow-sm p-5 flex flex-col gap-3 hover:shadow-md transition-shadow">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-[#F3F6FA] border border-[#142B4A]/10 flex items-center justify-center shrink-0">
                    <Building2 className="w-5 h-5 text-[#142B4A]" />
                  </div>
                  <h4 className="font-bold text-[#142B4A] text-sm leading-snug">
                    {isMarathi ? 'अत्यावश्यक सेवा सुरक्षा' : 'Essential Services Security'}
                  </h4>
                </div>
                <p className="text-xs text-[#64748B] leading-relaxed flex-1">
                  {isMarathi
                    ? 'महत्त्वाच्या संस्था, रुग्णालये, शैक्षणिक संकुले आणि व्यापारी केंद्रांसाठी अखंड खडा पहारा व सुरक्षा.'
                    : '24/7 static and mobile security for critical infrastructure, hospitals, educational institutions, commercial centers, and essential depots.'}
                </p>
                <Link
                  to="/dashboard/requests/new"
                  className="inline-flex items-center text-xs font-semibold text-[#142B4A] hover:text-[#F2A541] transition-colors mt-auto"
                >
                  {isMarathi ? 'सेवा बुक करा' : 'Book Service'} <ChevronRight className="w-3.5 h-3.5 ml-0.5" />
                </Link>
              </div>

              {/* Service 5 – Event & Public Gathering Bandobast */}
              <div className="bg-white rounded-xl border border-[#E2E8F0] shadow-sm p-5 flex flex-col gap-3 hover:shadow-md transition-shadow sm:col-span-2 lg:col-span-1">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-[#F3F6FA] border border-[#142B4A]/10 flex items-center justify-center shrink-0">
                    <Users className="w-5 h-5 text-[#142B4A]" />
                  </div>
                  <h4 className="font-bold text-[#142B4A] text-sm leading-snug">
                    {isMarathi ? 'सार्वजनिक व सामाजिक कार्यक्रम बंदोबस्त' : 'Event & Public Gathering Bandobast'}
                  </h4>
                </div>
                <p className="text-xs text-[#64748B] leading-relaxed flex-1">
                  {isMarathi
                    ? 'सामाजिक व सांस्कृतिक कार्यक्रमांसाठी शिस्तबद्ध गर्दी नियोजन, पार्किंग व्यवस्था, आणि प्रवेशद्वार सुरक्षा.'
                    : 'Comprehensive crowd facilitation, parking logistics, entry gate screening, and safety management for socio-cultural gatherings.'}
                </p>
                <Link
                  to="/dashboard/requests/new"
                  className="inline-flex items-center text-xs font-semibold text-[#142B4A] hover:text-[#F2A541] transition-colors mt-auto"
                >
                  {isMarathi ? 'सेवा बुक करा' : 'Book Service'} <ChevronRight className="w-3.5 h-3.5 ml-0.5" />
                </Link>
              </div>

            </div>
          </div>

          {/* CTA */}
          <div className="text-center">
            <Link
              to="/dashboard/requests/new"
              className="inline-flex items-center px-6 py-3 bg-[#142B4A] hover:bg-[#2457A7] text-white font-semibold rounded-lg transition-colors shadow-sm"
            >
              {isMarathi ? 'सेवा बुक करा' : 'Book a Service'} <ArrowRight className="w-4 h-4 ml-2" />
            </Link>
          </div>

        </div>
      </section>

      {/* ── HOW IT WORKS ────────────────────────────────────── */}
      <section id="how-it-works" className="py-16 bg-white border-b border-[#E2E8F0] scroll-mt-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="text-center">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#142B4A]">{t('howItWorks.title')}</h2>
            <p className="mt-2 text-[#64748B] text-sm max-w-xl mx-auto">{t('howItWorks.subtitle')}</p>
          </div>

          <div className="space-y-4">
            {steps.map((step, idx) => {
              const Icon = step.icon;
              return (
                <div key={idx} className="bg-[#F3F6FA] rounded-xl border border-[#E2E8F0] p-5 flex flex-col sm:flex-row items-start sm:items-center gap-4">
                  <div className="flex items-center space-x-3 shrink-0">
                    <span className="text-3xl font-black text-slate-300 w-10 text-center">{step.num}</span>
                    <div className="w-10 h-10 rounded-lg bg-white border border-[#E2E8F0] flex items-center justify-center text-[#142B4A] shadow-2xs">
                      <Icon className="w-5 h-5" />
                    </div>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-1">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#142B4A] bg-white border border-[#E2E8F0] px-2 py-0.5 rounded">
                        {step.badge}
                      </span>
                    </div>
                    <h3 className="font-bold text-[#263445] text-base">{step.title}</h3>
                    <p className="text-sm text-[#64748B] mt-1 leading-relaxed">{step.details}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="text-center pt-4">
            <Link
              to="/dashboard/requests/new"
              className="inline-flex items-center px-6 py-3 bg-[#142B4A] hover:bg-[#2457A7] text-white font-semibold rounded-lg transition-colors shadow-2xs"
            >
              {t('hero.ctaRequest')} <ArrowRight className="w-4 h-4 ml-2" />
            </Link>
          </div>
        </div>
      </section>

      {/* ── CONTACT ─────────────────────────────────────────── */}
      <section id="contact" className="py-16 bg-[#F3F6FA] scroll-mt-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="text-center">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#142B4A]">{t('contact.title')}</h2>
            <p className="mt-2 text-[#64748B] text-sm">{t('contact.subtitle')}</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

            {/* Contact info */}
            <div className="bg-white rounded-lg border border-[#E2E8F0] p-6 space-y-5">
              <div className="border-b border-gray-100 pb-4">
                <h3 className="font-bold text-[#142B4A]">
                  {isMarathi ? 'मोरया सिक्युरिटी सर्व्हिसेस' : 'Morya Security Services'}
                </h3>
                <p className="text-xs text-gray-400 mt-0.5">
                  {isMarathi ? 'अधिकृत संपर्क केंद्र' : 'Official Contact Center'}
                </p>
              </div>

              {/* Founder */}
              <div className="flex items-center justify-between bg-[#F3F6FA] rounded-lg border border-[#E2E8F0] p-4">
                <div>
                  <p className="text-[11px] uppercase text-gray-400 font-medium">{t('about.founderTitle')}</p>
                  <p className="font-semibold text-[#142B4A]">{isMarathi ? 'प्रा. अजय कदम' : 'Prof. Ajay Kadam'}</p>
                  <p className="text-xs text-[#64748B]">8766895605</p>
                </div>
              </div>

              {/* In-charge */}
              <div className="flex items-center justify-between bg-[#F3F6FA] rounded-lg border border-[#E2E8F0] p-4">
                <div>
                  <p className="text-[11px] uppercase text-gray-400 font-medium">{t('about.inchargeTitle')}</p>
                  <p className="font-semibold text-[#142B4A]">{isMarathi ? 'ओंकार विधाते' : 'Onkar Vidhate'}</p>
                  <p className="text-xs text-[#64748B]">9511296374</p>
                </div>
              </div>

              <div className="flex items-start space-x-2 text-sm text-[#64748B] pt-1">
                <MapPin className="w-4 h-4 text-[#F2A541] shrink-0 mt-0.5" />
                <span>
                  {isMarathi ? 'रोपळे, ता. पंढरपूर, जि. सोलापूर, महाराष्ट्र' : 'Ropale, Tal. Pandharpur, Dist. Solapur, Maharashtra'}
                </span>
              </div>
            </div>

            {/* Quick inquiry form */}
            <div className="bg-white rounded-lg border border-[#E2E8F0] p-6">
              <h3 className="font-semibold text-[#142B4A] mb-4">{t('contact.messageUs')}</h3>

              {formSent ? (
                <div className="p-6 bg-green-50 border border-green-200 rounded-lg text-center space-y-2">
                  <CheckCircle2 className="w-8 h-8 text-green-600 mx-auto" />
                  <p className="font-semibold text-green-900 text-sm">
                    {isMarathi ? 'संदेश यशस्वीरित्या पाठवला!' : 'Inquiry Submitted!'}
                  </p>
                  <p className="text-xs text-green-700">
                    {isMarathi ? 'आमचे प्रतिनिधी आपल्याशी लवकरच संपर्क साधतील.' : 'We have received your message and will contact you soon.'}
                  </p>
                </div>
              ) : (
                <form onSubmit={handleContactSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-[#263445] mb-1">{t('contact.nameLabel')} *</label>
                    <input
                      type="text" required
                      value={contactForm.name}
                      onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                      placeholder={isMarathi ? 'आपले पूर्ण नाव' : 'Your Full Name'}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#263445] mb-1">{t('contact.phoneLabel')} *</label>
                    <input
                      type="tel" required pattern="[0-9]{10}"
                      value={contactForm.phone}
                      onChange={(e) => setContactForm({ ...contactForm, phone: e.target.value })}
                      placeholder={isMarathi ? '१० अंकी मोबाईल क्रमांक' : '10-digit mobile number'}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#263445] mb-1">{t('contact.msgLabel')}</label>
                    <textarea
                      rows={3}
                      value={contactForm.message}
                      onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                      placeholder={isMarathi ? 'आपल्या सुरक्षा गरजांचा तपशील लिहा...' : 'Describe your security requirements...'}
                      className={inputCls}
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2.5 bg-[#142B4A] hover:bg-[#2457A7] text-white font-medium text-sm rounded-lg flex items-center justify-center transition-colors shadow-xs"
                  >
                    <Send className="w-4 h-4 mr-2" />
                    {t('contact.sendBtn')}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

    </div>
  );
};

export default Home;
