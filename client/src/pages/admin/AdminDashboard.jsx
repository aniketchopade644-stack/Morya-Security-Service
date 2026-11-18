import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { adminService } from '../../services/api';
import { Users, FileText, Clock, CheckCircle2, CreditCard, ShieldCheck, IndianRupee, ArrowRight, AlertCircle } from 'lucide-react';

const AdminDashboard = () => {
  const { t, i18n } = useTranslation();
  const isMarathi = i18n.language === 'mr';
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    adminService.getDashboard().then((res) => {
      if (res.data?.success) setData(res.data);
    }).catch((err) => {
      setError(err.response?.data?.message || (isMarathi ? 'मेट्रिक्स लोड करण्यात अयशस्वी.' : 'Failed to load metrics.'));
    }).finally(() => setLoading(false));
  }, [isMarathi]);

  if (loading) {
    return <div className="py-16 text-center text-sm text-[#64748B]">{isMarathi ? 'डॅशबोर्ड लोड होत आहे...' : 'Loading dashboard...'}</div>;
  }

  if (error || !data) {
    return (
      <div className="p-6 bg-red-50 border border-red-200 rounded-lg text-center text-sm text-[#C62828] space-y-1">
        <AlertCircle className="w-6 h-6 text-[#C62828] mx-auto" />
        <p>{error || (isMarathi ? 'डॅशबोर्ड लोड करण्यात अयशस्वी.' : 'Failed to load dashboard.')}</p>
      </div>
    );
  }

  const { stats, recentRequests } = data;

  const statCards = [
    { title: isMarathi ? 'वापरकर्ते' : 'Users', count: stats.totalUsers, icon: Users },
    { title: isMarathi ? 'एकूण विनंत्या' : 'Total Requests', count: stats.totalRequests, icon: FileText },
    { title: isMarathi ? 'प्रलंबित' : 'Pending', count: stats.pending, icon: Clock },
    { title: isMarathi ? 'मंजूर' : 'Approved', count: stats.approved, icon: CheckCircle2 },
    { title: isMarathi ? 'पेमेंट प्रलंबित' : 'Payment Pending', count: stats.paymentPending, icon: CreditCard },
    { title: isMarathi ? 'निश्चित' : 'Confirmed', count: stats.confirmed, icon: ShieldCheck },
    { title: isMarathi ? 'पूर्ण' : 'Completed', count: stats.completed, icon: CheckCircle2 },
    { title: isMarathi ? 'एकूण महसूल' : 'Revenue', count: `₹${stats.totalRevenue.toLocaleString('en-IN')}`, icon: IndianRupee, small: true },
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

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#142B4A]">
            {isMarathi ? 'प्रशासक डॅशबोर्ड' : 'Admin Dashboard'}
          </h1>
          <p className="text-xs text-[#64748B] mt-0.5">Morya Security Services • Maharashtra State</p>
        </div>
        <Link
          to="/admin/requests"
          className="inline-flex items-center px-4 py-2 bg-[#142B4A] hover:bg-[#2457A7] text-white font-medium text-sm rounded-lg transition-colors shrink-0 shadow-2xs"
        >
          {isMarathi ? `सर्व विनंत्या व्यवस्थापित करा (${stats.pending} प्रलंबित)` : `Manage All Requests (${stats.pending} Pending)`}
          <ArrowRight className="w-4 h-4 ml-2" />
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {statCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div key={idx} className="bg-white rounded-xl border border-[#E2E8F0] p-4 shadow-2xs">
              <div className="flex items-center justify-between mb-2">
                <Icon className="w-4 h-4 text-[#64748B]" />
                <span className={`font-bold text-[#142B4A] ${card.small ? 'text-base' : 'text-2xl'}`}>
                  {card.count}
                </span>
              </div>
              <p className="text-xs text-[#64748B] font-medium">{card.title}</p>
            </div>
          );
        })}
      </div>

      {/* Recent Requests Table */}
      <div className="bg-white rounded-xl border border-[#E2E8F0] overflow-hidden shadow-2xs">
        <div className="px-5 py-4 border-b border-[#E2E8F0] flex items-center justify-between">
          <h2 className="text-sm font-bold text-[#142B4A]">
            {isMarathi ? 'अलिकडील विनंत्या' : 'Recent Requests'}
          </h2>
          <Link to="/admin/requests" className="text-xs text-[#142B4A] hover:underline flex items-center font-bold">
            {isMarathi ? 'सर्व पहा' : 'View All'} <ArrowRight className="w-3.5 h-3.5 ml-1" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-[#F3F6FA] text-xs text-[#64748B] border-b border-[#E2E8F0]">
              <tr>
                <th className="py-3 px-4 text-left font-bold">ID</th>
                <th className="py-3 px-4 text-left font-bold">{isMarathi ? 'अर्जदार' : 'Applicant'}</th>
                <th className="py-3 px-4 text-left font-bold">{isMarathi ? 'सेवा आणि कार्यक्रम' : 'Service & Event'}</th>
                <th className="py-3 px-4 text-left font-bold">{isMarathi ? 'तारीख आणि स्थळ' : 'Date & Venue'}</th>
                <th className="py-3 px-4 text-left font-bold">{isMarathi ? 'स्थिती' : 'Status'}</th>
                <th className="py-3 px-4 text-right font-bold">{isMarathi ? 'कारवाई' : 'Action'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recentRequests.map((req) => (
                <tr key={req._id} className="hover:bg-[#F3F6FA] transition-colors">
                  <td className="py-3 px-4 font-bold text-[#142B4A] whitespace-nowrap">{req.requestId}</td>
                  <td className="py-3 px-4">
                    <p className="font-bold text-[#263445]">{req.fullName}</p>
                    <p className="text-xs text-[#64748B]">{req.mobile}</p>
                  </td>
                  <td className="py-3 px-4">
                    <p className="font-medium text-[#263445]">
                      {isMarathi ? (req.service?.nameMarathi || req.serviceName) : (req.service?.name || req.serviceName)}
                    </p>
                    <p className="text-xs text-[#64748B]">{req.eventName}</p>
                  </td>
                  <td className="py-3 px-4">
                    <p className="text-[#263445]">{new Date(req.eventDate).toLocaleDateString()}</p>
                    <p className="text-xs text-[#64748B] truncate max-w-[130px]">{req.eventLocation}</p>
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <span className={`px-2 py-0.5 rounded text-xs font-bold ${statusStyles[req.status] || 'bg-slate-100 text-[#263445]'}`}>
                      {req.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <Link
                      to={`/admin/requests/${req._id}`}
                      className="px-3 py-1 bg-[#142B4A] hover:bg-[#2457A7] text-white text-xs font-bold rounded transition-colors"
                    >
                      {isMarathi ? 'तपासा' : 'Review'}
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};

export default AdminDashboard;
