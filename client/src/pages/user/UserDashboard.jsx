import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import { requestService } from '../../services/api';
import { FileText, Clock, Receipt, CreditCard, ShieldCheck, CheckCircle2, ArrowRight, PlusCircle } from 'lucide-react';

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
    { title: t('dashboard.totalRequests'), count: totalRequests, icon: FileText },
    { title: t('dashboard.pending'), count: pending, icon: Clock },
    { title: t('dashboard.estimates'), count: estimates, icon: Receipt },
    { title: t('dashboard.paymentPending'), count: paymentPending, icon: CreditCard },
    { title: t('dashboard.confirmed'), count: confirmed, icon: ShieldCheck },
    { title: t('dashboard.completed'), count: completed, icon: CheckCircle2 },
  ];

  const statusStyles = {
    PENDING: 'bg-amber-100 text-amber-800',
    UNDER_REVIEW: 'bg-blue-100 text-blue-800',
    APPROVED: 'bg-teal-100 text-teal-800',
    QUOTATION_SENT: 'bg-indigo-100 text-indigo-800',
    QUOTATION_ACCEPTED: 'bg-purple-100 text-purple-800',
    PAYMENT_PENDING: 'bg-rose-100 text-rose-800',
    PAID: 'bg-emerald-100 text-emerald-800',
    CONFIRMED: 'bg-emerald-600 text-white',
    COMPLETED: 'bg-gray-800 text-white',
    REJECTED: 'bg-red-100 text-red-800',
    CANCELLED: 'bg-gray-100 text-gray-700',
  };

  const getStatusLabel = (status) => {
    // Use the i18n status key when in Marathi, fall back gracefully
    const translated = t(`status.${status}`);
    if (isMarathi && translated && !translated.startsWith('status.')) return translated;
    return status.replace(/_/g, ' ');
  };

  return (
    <div className="space-y-6">

      {/* Welcome Header */}
      <div className="bg-white p-5 sm:p-6 rounded-2xl border border-[#E2E8F0] shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#142B4A]">
            {t('dashboard.welcome')}, {user?.name}
          </h1>
          <p className="text-xs sm:text-sm text-[#64748B] mt-1 font-medium">
            {t('appSubtitle')} • Maharashtra State
          </p>
        </div>
        <Link
          to="/dashboard/requests/new"
          className="inline-flex items-center px-4 py-2.5 bg-[#142B4A] hover:bg-[#2457A7] text-white font-semibold text-sm rounded-xl transition-all shrink-0 shadow-xs active:scale-98"
        >
          <PlusCircle className="w-4 h-4 mr-2 text-[#F2A541]" />
          {t('hero.ctaRequest')}
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
        {statCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div key={idx} className="bg-white rounded-xl border border-[#E2E8F0] p-4 shadow-2xs hover:shadow-xs transition-shadow">
              <div className="flex items-center justify-between mb-2">
                <div className="w-8 h-8 rounded-lg bg-[#F3F6FA] flex items-center justify-center text-[#2457A7]">
                  <Icon className="w-4 h-4" />
                </div>
                <span className="text-2xl font-black text-[#142B4A]">{card.count}</span>
              </div>
              <p className="text-xs font-semibold text-[#64748B] leading-tight">{card.title}</p>
            </div>
          );
        })}
      </div>

      {/* Recent Requests */}
      <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-[#E2E8F0] flex items-center justify-between bg-white">
          <h2 className="text-base font-bold text-[#142B4A]">{t('dashboard.recentRequests')}</h2>
          <Link to="/dashboard/requests" className="text-xs text-[#2457A7] hover:text-[#142B4A] font-bold flex items-center transition-colors">
            {isMarathi ? 'सर्व पहा' : 'View All'} <ArrowRight className="w-3.5 h-3.5 ml-1" />
          </Link>
        </div>

        {loading ? (
          <p className="p-8 text-center text-sm text-[#64748B]">
            {isMarathi ? 'लोड होत आहे...' : 'Loading...'}
          </p>
        ) : requests.length === 0 ? (
          <div className="p-10 text-center space-y-3">
            <FileText className="w-8 h-8 text-slate-300 mx-auto" />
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
          <div className="overflow-x-auto">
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
                      <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${statusStyles[req.status] || 'bg-gray-100 text-gray-700'}`}>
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
        )}
      </div>
    </div>
  );
};

export default UserDashboard;
