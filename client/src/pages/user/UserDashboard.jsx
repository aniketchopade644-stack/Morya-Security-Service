import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import { requestService } from '../../services/api';
import { 
  FileText, 
  Clock, 
  Receipt, 
  CreditCard, 
  ShieldCheck, 
  CheckCircle2, 
  ArrowRight, 
  PlusCircle, 
  Calendar, 
  MapPin, 
  Shield, 
  Phone
} from 'lucide-react';

const UserDashboard = () => {
  const { user } = useAuth();
  const { t, i18n } = useTranslation();
  const isMarathi = i18n.language === 'mr';
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    requestService.getMyRequests().then((res) => {
      if (res.data?.success) setRequests(res.data.requests || []);
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const totalRequests = requests.length;
  const pending = requests.filter(r => r.status === 'PENDING' || r.status === 'UNDER_REVIEW').length;
  const estimates = requests.filter(r => r.status === 'QUOTATION_SENT').length;
  const paymentPending = requests.filter(r => r.status === 'PAYMENT_PENDING' || r.status === 'QUOTATION_ACCEPTED').length;
  const confirmed = requests.filter(r => r.status === 'CONFIRMED' || r.status === 'PAID').length;
  const completed = requests.filter(r => r.status === 'COMPLETED').length;

  const statCards = [
    { title: t('dashboard.totalRequests'), count: totalRequests, icon: FileText, color: 'text-[#142B4A]', bg: 'bg-[#F3F6FA]' },
    { title: t('dashboard.pending'), count: pending, icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50' },
    { title: t('dashboard.estimates'), count: estimates, icon: Receipt, color: 'text-[#2457A7]', bg: 'bg-blue-50' },
    { title: t('dashboard.paymentPending'), count: paymentPending, icon: CreditCard, color: 'text-rose-600', bg: 'bg-rose-50' },
    { title: t('dashboard.confirmed'), count: confirmed, icon: ShieldCheck, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { title: t('dashboard.completed'), count: completed, icon: CheckCircle2, color: 'text-[#142B4A]', bg: 'bg-[#F3F6FA]' },
  ];

  const statusStyles = {
    PENDING: 'bg-amber-50 text-amber-800 border-amber-200',
    UNDER_REVIEW: 'bg-blue-50 text-[#2457A7] border-blue-200',
    APPROVED: 'bg-teal-50 text-teal-800 border-teal-200',
    QUOTATION_SENT: 'bg-indigo-50 text-indigo-800 border-indigo-200',
    QUOTATION_ACCEPTED: 'bg-purple-50 text-purple-800 border-purple-200',
    PAYMENT_PENDING: 'bg-rose-50 text-rose-800 border-rose-200',
    PAID: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    CONFIRMED: 'bg-emerald-600 text-white font-bold',
    COMPLETED: 'bg-[#142B4A] text-white font-bold',
    REJECTED: 'bg-red-50 text-red-800 border-red-200',
    CANCELLED: 'bg-slate-100 text-slate-700 border-[#E2E8F0]',
  };

  const getStatusLabel = (status) => {
    const translated = t(`status.${status}`);
    if (isMarathi && translated && !translated.startsWith('status.')) return translated;
    return status.replace(/_/g, ' ');
  };

  return (
    <div className="space-y-6">

      {/* Welcome Header */}
      <div className="bg-white p-5 sm:p-6 rounded-2xl border border-[#E2E8F0] shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-2 px-2.5 py-0.5 rounded-full bg-[#fef6ec] border border-[#F2A541]/30 text-[#142B4A] text-xs font-bold mb-2">
            <Shield className="w-3.5 h-3.5 text-[#F2A541]" />
            <span>Morya Security Services • Maharashtra</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#142B4A]">
            {t('dashboard.welcome')}, {user?.name}
          </h1>
          <p className="text-xs sm:text-sm text-[#64748B] mt-1 font-medium">
            {isMarathi 
              ? 'आपल्या सुरक्षा विनंत्या, अंदाजपत्रके आणि देयकांचा थेट आढावा.' 
              : 'Monitor your security requests, estimates, and payment status in one place.'}
          </p>
        </div>
        <Link
          to="/dashboard/requests/new"
          className="inline-flex items-center justify-center px-5 py-3 bg-[#142B4A] hover:bg-[#2457A7] text-white font-semibold text-sm rounded-xl transition-all shrink-0 shadow-xs active:scale-98"
        >
          <PlusCircle className="w-4 h-4 mr-2 text-[#F2A541]" />
          <span>{t('hero.ctaRequest')}</span>
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
        {statCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div 
              key={idx} 
              className="bg-white rounded-xl border border-[#E2E8F0] p-4 shadow-2xs hover:shadow-xs transition-shadow flex flex-col justify-between"
            >
              <div className="flex items-center justify-between mb-2">
                <div className={`w-8 h-8 rounded-lg ${card.bg} flex items-center justify-center ${card.color}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <span className="text-2xl font-black text-[#142B4A]">{card.count}</span>
              </div>
              <p className="text-xs font-semibold text-[#64748B] leading-tight">{card.title}</p>
            </div>
          );
        })}
      </div>

      {/* Action Banners if Estimates or Payments pending */}
      {estimates > 0 && (
        <div className="p-4 bg-white rounded-xl border-l-4 border-l-[#F2A541] border border-[#E2E8F0] shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-lg bg-[#fef6ec] flex items-center justify-center text-[#F2A541] shrink-0">
              <Receipt className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#142B4A]">
                {isMarathi ? 'नवीन सेवा अंदाजपत्रक प्राप्त झाले आहे' : 'New Estimate Received'}
              </h3>
              <p className="text-xs text-[#64748B]">
                {isMarathi 
                  ? 'आपल्या विनंतीसाठी अंदाजपत्रक तयार आहे. कृपया तपासून स्वीकृती द्या.' 
                  : 'An official estimate is ready for your review. Accept to proceed to confirmation.'}
              </p>
            </div>
          </div>
          <Link
            to="/dashboard/estimates"
            className="inline-flex items-center justify-center px-4 py-2 bg-[#2457A7] hover:bg-[#142B4A] text-white text-xs font-bold rounded-lg shadow-2xs transition-colors shrink-0"
          >
            {isMarathi ? 'अंदाजपत्रक पहा' : 'View Estimates'}
            <ArrowRight className="w-3.5 h-3.5 ml-1" />
          </Link>
        </div>
      )}

      {paymentPending > 0 && (
        <div className="p-4 bg-white rounded-xl border-l-4 border-l-rose-500 border border-[#E2E8F0] shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-lg bg-rose-50 flex items-center justify-center text-rose-600 shrink-0">
              <CreditCard className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#142B4A]">
                {isMarathi ? 'देयक प्रलंबित आहे' : 'Payment Pending'}
              </h3>
              <p className="text-xs text-[#64748B]">
                {isMarathi 
                  ? 'सुरक्षा जवान वाटप निश्चित करण्यासाठी ऑनलाइन देयक पूर्ण करा.' 
                  : 'Complete payment to finalize security personnel squad deployment.'}
              </p>
            </div>
          </div>
          <Link
            to="/dashboard/payments"
            className="inline-flex items-center justify-center px-4 py-2 bg-[#142B4A] hover:bg-[#2457A7] text-white text-xs font-bold rounded-lg shadow-2xs transition-colors shrink-0"
          >
            {isMarathi ? 'देयक भरा' : 'Pay Now'}
            <ArrowRight className="w-3.5 h-3.5 ml-1" />
          </Link>
        </div>
      )}

      {/* Recent Requests Section */}
      <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-[#E2E8F0] flex items-center justify-between bg-white">
          <h2 className="text-base font-bold text-[#142B4A]">{t('dashboard.recentRequests')}</h2>
          <Link to="/dashboard/requests" className="text-xs text-[#2457A7] hover:text-[#142B4A] font-bold flex items-center transition-colors">
            {isMarathi ? 'सर्व पहा' : 'View All'} <ArrowRight className="w-3.5 h-3.5 ml-1" />
          </Link>
        </div>

        {loading ? (
          <div className="p-12 text-center">
            <div className="w-8 h-8 border-4 border-[#142B4A] border-t-[#F2A541] rounded-full animate-spin mx-auto"></div>
            <p className="text-xs text-[#64748B] mt-2 font-medium">
              {isMarathi ? 'लोड होत आहे...' : 'Loading requests...'}
            </p>
          </div>
        ) : requests.length === 0 ? (
          <div className="p-10 text-center space-y-3">
            <FileText className="w-10 h-10 text-slate-300 mx-auto" />
            <p className="text-sm text-[#64748B] font-medium">{t('dashboard.noRequests')}</p>
            <Link
              to="/dashboard/requests/new"
              className="inline-flex items-center px-4 py-2 bg-[#142B4A] hover:bg-[#2457A7] text-white text-sm font-semibold rounded-xl shadow-xs transition-colors"
            >
              <PlusCircle className="w-4 h-4 mr-2 text-[#F2A541]" />
              {t('hero.ctaRequest')}
            </Link>
          </div>
        ) : (
          <>
            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-[#F3F6FA] text-xs text-[#64748B] border-b border-[#E2E8F0]">
                  <tr>
                    <th className="py-3 px-4 text-left font-bold uppercase tracking-wider text-[11px]">ID</th>
                    <th className="py-3 px-4 text-left font-bold uppercase tracking-wider text-[11px]">
                      {isMarathi ? 'सेवा' : 'Service'}
                    </th>
                    <th className="py-3 px-4 text-left font-bold uppercase tracking-wider text-[11px]">
                      {isMarathi ? 'कार्यक्रम' : 'Event'}
                    </th>
                    <th className="py-3 px-4 text-left font-bold uppercase tracking-wider text-[11px]">
                      {isMarathi ? 'स्थळ' : 'Location'}
                    </th>
                    <th className="py-3 px-4 text-left font-bold uppercase tracking-wider text-[11px]">
                      {isMarathi ? 'स्थिती' : 'Status'}
                    </th>
                    <th className="py-3 px-4 text-right font-bold uppercase tracking-wider text-[11px]">
                      {isMarathi ? 'कारवाई' : 'Action'}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {requests.slice(0, 5).map((req) => (
                    <tr key={req._id} className="hover:bg-[#F3F6FA]/70 transition-colors">
                      <td className="py-3.5 px-4 font-bold text-[#142B4A] whitespace-nowrap">{req.requestId}</td>
                      <td className="py-3.5 px-4 text-[#263445] font-medium">{req.serviceName}</td>
                      <td className="py-3.5 px-4">
                        <p className="font-semibold text-[#142B4A]">{req.eventName}</p>
                        <p className="text-xs text-[#64748B]">{new Date(req.eventDate).toLocaleDateString()}</p>
                      </td>
                      <td className="py-3.5 px-4 text-[#64748B] truncate max-w-[140px]">{req.eventLocation}</td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${statusStyles[req.status] || 'bg-gray-100 text-gray-700'}`}>
                          {getStatusLabel(req.status)}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        {req.status === 'QUOTATION_SENT' ? (
                          <Link
                            to={`/dashboard/estimates/${req.estimate?._id || req.estimate}`}
                            className="px-3.5 py-1.5 bg-[#2457A7] hover:bg-[#142B4A] text-white text-xs font-bold rounded-lg shadow-2xs transition-colors"
                          >
                            {isMarathi ? 'अंदाजपत्रक पहा' : 'View Estimate'}
                          </Link>
                        ) : req.status === 'PAYMENT_PENDING' ? (
                          <Link
                            to={`/dashboard/payment/${req._id}`}
                            className="px-3.5 py-1.5 bg-[#142B4A] hover:bg-[#2457A7] text-white text-xs font-bold rounded-lg shadow-2xs transition-colors"
                          >
                            {isMarathi ? 'देयक भरा' : 'Pay Now'}
                          </Link>
                        ) : (
                          <Link
                            to={`/dashboard/requests/${req._id}`}
                            className="px-3.5 py-1.5 bg-[#F3F6FA] hover:bg-slate-200 text-[#263445] text-xs font-semibold rounded-lg border border-[#E2E8F0] transition-colors"
                          >
                            {isMarathi ? 'पहा' : 'View'}
                          </Link>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Card List View (prevents horizontal overflow on phones) */}
            <div className="md:hidden divide-y divide-[#E2E8F0]">
              {requests.slice(0, 5).map((req) => (
                <div key={req._id} className="p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-[#142B4A] bg-[#F3F6FA] px-2 py-0.5 rounded border border-[#E2E8F0]">
                      {req.requestId}
                    </span>
                    <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${statusStyles[req.status] || 'bg-gray-100 text-gray-700'}`}>
                      {getStatusLabel(req.status)}
                    </span>
                  </div>

                  <div>
                    <h3 className="font-bold text-sm text-[#142B4A]">{req.eventName}</h3>
                    <p className="text-xs text-[#64748B] font-medium">{req.serviceName}</p>
                  </div>

                  <div className="flex items-center justify-between text-xs text-[#64748B] pt-1">
                    <div className="flex items-center space-x-1">
                      <Calendar className="w-3.5 h-3.5 text-[#F2A541]" />
                      <span>{new Date(req.eventDate).toLocaleDateString()}</span>
                    </div>
                    <div className="flex items-center space-x-1 truncate max-w-[160px]">
                      <MapPin className="w-3.5 h-3.5 text-[#F2A541] shrink-0" />
                      <span className="truncate">{req.eventLocation}</span>
                    </div>
                  </div>

                  <div className="pt-2">
                    {req.status === 'QUOTATION_SENT' ? (
                      <Link
                        to={`/dashboard/estimates/${req.estimate?._id || req.estimate}`}
                        className="w-full block text-center py-2 bg-[#2457A7] hover:bg-[#142B4A] text-white text-xs font-bold rounded-lg shadow-2xs transition-colors"
                      >
                        {isMarathi ? 'अंदाजपत्रक पहा' : 'View Estimate'}
                      </Link>
                    ) : req.status === 'PAYMENT_PENDING' ? (
                      <Link
                        to={`/dashboard/payment/${req._id}`}
                        className="w-full block text-center py-2 bg-[#142B4A] hover:bg-[#2457A7] text-white text-xs font-bold rounded-lg shadow-2xs transition-colors"
                      >
                        {isMarathi ? 'देयक भरा' : 'Pay Now'}
                      </Link>
                    ) : (
                      <Link
                        to={`/dashboard/requests/${req._id}`}
                        className="w-full block text-center py-2 bg-[#F3F6FA] hover:bg-slate-200 text-[#263445] text-xs font-semibold rounded-lg border border-[#E2E8F0] transition-colors"
                      >
                        {isMarathi ? 'तपशील पहा' : 'View Details'}
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

    </div>
  );
};

export default UserDashboard;
