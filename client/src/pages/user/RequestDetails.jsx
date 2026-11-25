import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { requestService } from '../../services/api';
import { 
  FileText, 
  Calendar, 
  MapPin, 
  Users, 
  Clock, 
  Shield, 
  CheckCircle2, 
  ArrowLeft, 
  Receipt, 
  CreditCard,
  AlertCircle,
  Clock3
} from 'lucide-react';

const RequestDetails = () => {
  const { id } = useParams();
  const { t, i18n } = useTranslation();
  const isMarathi = i18n.language === 'mr';
  const [request, setRequest] = useState(null);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        const res = await requestService.getById(id);
        if (res.data?.success) {
          setRequest(res.data.request);
          setActivities(res.data.activities || []);
        }
      } catch (err) {
        setError(err.response?.data?.message || (isMarathi ? 'विनंती तपशील मिळवण्यात त्रुटी.' : 'Failed to load request details.'));
      } finally {
        setLoading(false);
      }
    };
    fetchDetails();
  }, [id]);

  if (loading) {
    return (
      <div className="text-center py-16">
        <div className="w-8 h-8 border-4 border-[#142B4A] border-t-[#F2A541] rounded-full animate-spin mx-auto"></div>
        <p className="text-xs text-[#64748B] mt-2 font-medium">
          {isMarathi ? 'तपशील लोड होत आहेत...' : 'Loading request audit and timeline...'}
        </p>
      </div>
    );
  }

  if (error || !request) {
    return (
      <div className="bg-white rounded-2xl border border-red-200 p-8 text-center space-y-4 max-w-xl mx-auto shadow-xs">
        <AlertCircle className="w-10 h-10 text-red-600 mx-auto" />
        <h2 className="text-lg font-bold text-[#142B4A]">{isMarathi ? 'विनंती सापडली नाही' : 'Request Not Found'}</h2>
        <p className="text-xs text-[#64748B]">{error || (isMarathi ? 'ही विनंती अस्तित्वात नाही किंवा प्रवेश मर्यादित आहे.' : 'This request does not exist or access is restricted.')}</p>
        <Link
          to="/dashboard/requests"
          className="inline-flex items-center px-4 py-2 bg-[#142B4A] text-white text-xs font-bold rounded-lg shadow-xs"
        >
          &larr; {t('dashboard.myRequests')}
        </Link>
      </div>
    );
  }

  const getStatusBadge = (status) => {
    const styles = {
      PENDING: 'bg-amber-50 text-amber-800 border-amber-200',
      UNDER_REVIEW: 'bg-blue-50 text-[#2457A7] border-blue-200',
      APPROVED: 'bg-teal-50 text-teal-800 border-teal-200',
      QUOTATION_SENT: 'bg-indigo-50 text-indigo-800 border-indigo-200',
      QUOTATION_ACCEPTED: 'bg-purple-50 text-purple-800 border-purple-200',
      PAYMENT_PENDING: 'bg-rose-50 text-rose-800 border-rose-200',
      PAID: 'bg-emerald-50 text-emerald-800 border-emerald-200',
      CONFIRMED: 'bg-emerald-600 text-white border-emerald-700 font-bold',
      COMPLETED: 'bg-[#142B4A] text-white border-[#142B4A] font-bold',
      REJECTED: 'bg-red-50 text-red-800 border-red-200',
      CANCELLED: 'bg-slate-100 text-slate-700 border-[#E2E8F0]'
    };
    const translated = t(`status.${status}`);
    const label = (isMarathi && translated && !translated.startsWith('status.')) ? translated : (status ? status.replace(/_/g, ' ') : '');
    return (
      <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold border ${styles[status] || 'bg-slate-100 text-slate-800'}`}>
        {label}
      </span>
    );
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      
      {/* Top back navigation */}
      <Link
        to="/dashboard/requests"
        className="inline-flex items-center text-xs font-semibold text-[#64748B] hover:text-[#142B4A] transition-colors"
      >
        <ArrowLeft className="w-4 h-4 mr-1" />
        {t('dashboard.myRequests')}
      </Link>

      {/* Main Request Header */}
      <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 sm:p-8 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center space-x-3">
            <span className="text-xl sm:text-2xl font-black text-[#142B4A]">
              {request.requestId}
            </span>
            {getStatusBadge(request.status)}
          </div>
          <p className="text-sm font-bold text-[#263445]">
            {request.serviceName} • {request.eventName}
          </p>
          <p className="text-xs text-[#64748B]">
            {isMarathi ? 'नोंदणी तारीख:' : 'Submitted on'} {new Date(request.createdAt).toLocaleString()}
          </p>
        </div>

        {/* Action button based on state */}
        <div className="flex flex-wrap gap-2">
          {request.estimate && (
            <Link
              to={`/dashboard/estimates/${request.estimate._id || request.estimate}`}
              className="px-4 py-2 bg-[#2457A7] hover:bg-[#142B4A] text-white font-bold text-xs rounded-lg shadow-xs transition-colors flex items-center"
            >
              <Receipt className="w-3.5 h-3.5 mr-1.5" />
              <span>{t('dashboard.estimates')}</span>
            </Link>
          )}

          {request.status === 'PAYMENT_PENDING' && (
            <Link
              to={`/dashboard/payment/${request._id}`}
              className="px-5 py-2 bg-[#142B4A] hover:bg-[#2457A7] text-white font-bold text-xs rounded-lg shadow-xs transition-colors flex items-center"
            >
              <CreditCard className="w-3.5 h-3.5 mr-1.5" />
              <span>{isMarathi ? 'देयक भरा' : 'Proceed to Payment'}</span>
            </Link>
          )}

          {request.status === 'CONFIRMED' && (
            <div className="flex items-center space-x-2">
              <div className="px-3.5 py-1.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg text-xs font-bold flex items-center">
                <CheckCircle2 className="w-4 h-4 mr-1.5 text-emerald-600" />
                <span>{isMarathi ? 'बुकिंग निश्चित' : 'Booking Confirmed'}</span>
              </div>
              {request.payment && (
                <Link
                  to={`/dashboard/receipt/${request.payment._id || request.payment}`}
                  className="px-3.5 py-1.5 bg-[#142B4A] hover:bg-[#2457A7] text-white rounded-lg text-xs font-bold flex items-center shadow-xs transition-colors"
                >
                  <Receipt className="w-3.5 h-3.5 mr-1.5" />
                  <span>{isMarathi ? 'अधिकृत पावती' : 'Official Receipt'}</span>
                </Link>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Event & Requirements Details */}
        <div className="lg:col-span-7 space-y-6">
          
          <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 shadow-xs space-y-4">
            <h3 className="text-xs font-bold text-[#142B4A] border-b border-[#E2E8F0] pb-2 uppercase tracking-wider">
              {isMarathi ? 'कार्यक्रम व स्थळ माहिती' : 'Event & Venue Information'}
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <span className="text-[#64748B] block text-[11px]">{isMarathi ? 'कार्यक्रमाचे नाव' : 'Event Name'}</span>
                <span className="font-bold text-[#263445] text-sm">{request.eventName}</span>
              </div>
              <div>
                <span className="text-[#64748B] block text-[11px]">{isMarathi ? 'कार्यक्रम तारीख' : 'Event Date'}</span>
                <span className="font-bold text-[#263445] text-sm">{new Date(request.eventDate).toLocaleDateString()}</span>
              </div>
              <div>
                <span className="text-[#64748B] block text-[11px]">{isMarathi ? 'वेळ' : 'Timings'}</span>
                <span className="font-bold text-[#263445]">
                  {request.startTime || 'TBD'} to {request.endTime || 'TBD'}
                </span>
              </div>
              <div>
                <span className="text-[#64748B] block text-[11px]">{isMarathi ? 'अपेक्षित गर्दी' : 'Expected Crowd'}</span>
                <span className="font-bold text-[#263445]">{request.crowdSize}</span>
              </div>
              <div className="sm:col-span-2">
                <span className="text-[#64748B] block text-[11px]">{isMarathi ? 'स्थळ' : 'Venue Location'}</span>
                <span className="font-bold text-[#263445]">{request.eventLocation}</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 shadow-xs space-y-4">
            <h3 className="text-xs font-bold text-[#142B4A] border-b border-[#E2E8F0] pb-2 uppercase tracking-wider">
              {isMarathi ? 'सुरक्षा तपशील' : 'Security Specifications'}
            </h3>

            <div className="grid grid-cols-2 gap-4 text-xs">
              <div>
                <span className="text-[#64748B] block text-[11px]">{isMarathi ? 'आवश्यक जवान' : 'Personnel Required'}</span>
                <span className="text-base font-black text-[#142B4A]">{request.personnelRequired} {isMarathi ? 'जवान' : 'Personnel'}</span>
              </div>
              <div>
                <span className="text-[#64748B] block text-[11px]">VIP Security</span>
                <span className="font-bold text-[#263445]">{request.vipSecurity ? 'Yes' : 'No'}</span>
              </div>
              <div>
                <span className="text-[#64748B] block text-[11px]">Crowd Management</span>
                <span className="font-bold text-[#263445]">{request.crowdManagement ? 'Yes' : 'No'}</span>
              </div>
              <div>
                <span className="text-[#64748B] block text-[11px]">Gate Access Control</span>
                <span className="font-bold text-[#263445]">{request.entryExitManagement ? 'Yes' : 'No'}</span>
              </div>
            </div>

            {request.additionalRequirements && (
              <div className="pt-2 text-xs">
                <span className="text-[#64748B] block text-[11px]">{isMarathi ? 'अतिरिक्त सूचना' : 'Additional Notes / Requirements'}</span>
                <p className="mt-1 p-3 bg-[#F3F6FA] border border-[#E2E8F0] rounded-lg text-[#263445]">
                  {request.additionalRequirements}
                </p>
              </div>
            )}

            {request.adminNotes && (
              <div className="pt-2 text-xs">
                <span className="text-[#2457A7] font-bold block text-[11px]">{isMarathi ? 'प्रशासक टिपणी' : 'Official Admin Notes'}</span>
                <p className="mt-1 p-3 bg-[#F3F6FA] border border-blue-200 rounded-lg text-[#142B4A] font-medium">
                  {request.adminNotes}
                </p>
              </div>
            )}
          </div>

        </div>

        {/* Right Column: REQUEST ACTIVITY TIMELINE */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 shadow-xs space-y-4">
            <div className="flex items-center space-x-2 border-b border-[#E2E8F0] pb-3">
              <Clock3 className="w-5 h-5 text-[#142B4A]" />
              <h3 className="text-xs font-bold text-[#142B4A] uppercase tracking-wider">
                {t('dashboard.activityTimeline')}
              </h3>
            </div>

            <div className="relative pl-6 space-y-6 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-[#E2E8F0]">
              {activities.length === 0 ? (
                <p className="text-xs text-[#64748B]">{isMarathi ? 'अद्याप कोणतीही नोंद नाही.' : 'No activity logged yet.'}</p>
              ) : (
                activities.map((act) => {
                  const title = isMarathi ? (act.titleMarathi || t('common.unavailable')) : (act.title || t('common.unavailable'));
                  const desc = isMarathi ? (act.descriptionMarathi || t('common.unavailable')) : (act.description || t('common.unavailable'));

                  return (
                    <div key={act._id} className="relative group">
                      {/* Dot icon */}
                      <span className="absolute -left-[29px] top-0.5 w-4 h-4 rounded-full bg-[#142B4A] border-2 border-white shadow-xs flex items-center justify-center">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#F2A541]"></span>
                      </span>

                      <div className="space-y-0.5">
                        <div className="flex items-center justify-between">
                          <h4 className="text-xs font-bold text-[#142B4A]">
                            {title}
                          </h4>
                          <span className="text-[10px] text-[#64748B]">
                            {new Date(act.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                        <p className="text-xs text-[#64748B] leading-relaxed">
                          {desc}
                        </p>
                        <span className="text-[10px] text-[#64748B] block pt-0.5">
                          {new Date(act.createdAt).toLocaleDateString()} • {act.role}
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

          </div>
        </div>

      </div>

    </div>
  );
};

export default RequestDetails;
