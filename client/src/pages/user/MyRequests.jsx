import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { requestService } from '../../services/api';
import { FileText, PlusCircle, Search, Calendar, MapPin, ArrowRight } from 'lucide-react';

const MyRequests = () => {
  const { t, i18n } = useTranslation();
  const isMarathi = i18n.language === 'mr';
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  useEffect(() => {
    const fetchRequests = async () => {
      try {
        const res = await requestService.getMyRequests();
        if (res.data?.success) {
          setRequests(res.data.requests || []);
        }
      } catch (err) {
        console.error('Failed to load requests:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchRequests();
  }, []);

  const getStatusBadge = (status) => {
    const styles = {
      PENDING: 'bg-amber-100 text-amber-800 border-amber-200',
      UNDER_REVIEW: 'bg-blue-100 text-blue-800 border-blue-200',
      APPROVED: 'bg-teal-100 text-teal-800 border-teal-200',
      QUOTATION_SENT: 'bg-indigo-100 text-indigo-800 border-indigo-200',
      QUOTATION_ACCEPTED: 'bg-purple-100 text-purple-800 border-purple-200',
      PAYMENT_PENDING: 'bg-rose-100 text-rose-800 border-rose-200',
      PAID: 'bg-emerald-100 text-emerald-800 border-emerald-200',
      CONFIRMED: 'bg-emerald-600 text-white border-emerald-700',
      COMPLETED: 'bg-slate-800 text-white border-slate-900',
      REJECTED: 'bg-red-100 text-red-800 border-red-200',
      CANCELLED: 'bg-slate-200 text-slate-700 border-[#E2E8F0]'
    };
    return (
      <span className={`inline-block px-2.5 py-0.5 rounded text-[11px] font-bold border ${styles[status] || 'bg-slate-100 text-slate-800'}`}>
        {t(`status.${status}`) || status}
      </span>
    );
  };

  const filteredRequests = requests.filter((r) => {
    const matchesStatus = statusFilter === 'ALL' || r.status === statusFilter;
    const matchesSearch =
      r.requestId.toLowerCase().includes(search.toLowerCase()) ||
      r.eventName.toLowerCase().includes(search.toLowerCase()) ||
      r.serviceName.toLowerCase().includes(search.toLowerCase()) ||
      r.eventLocation.toLowerCase().includes(search.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-[#142B4A]">
            {t('dashboard.myRequests')}
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Track and manage all your security and bandobast service requests
          </p>
        </div>

        <Link
          to="/dashboard/requests/new"
          className="inline-flex items-center px-4 py-2.5 bg-[#142B4A] hover:bg-[#2457A7] text-white font-bold text-xs rounded-xl shadow transition-colors shrink-0"
        >
          <PlusCircle className="w-4 h-4 mr-1.5" />
          <span>{t('hero.ctaRequest')}</span>
        </Link>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-xl border border-[#E2E8F0] p-4 shadow-sm flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by Request ID, event, venue..."
            className="w-full pl-9 pr-4 py-2 text-xs rounded-lg border border-[#E2E8F0] focus:outline-none focus:ring-2 focus:ring-[#142B4A]"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 text-xs rounded-lg border border-[#E2E8F0] focus:outline-none focus:ring-2 focus:ring-[#142B4A] bg-white font-medium"
        >
          <option value="ALL">All Statuses</option>
          <option value="PENDING">Pending Review</option>
          <option value="UNDER_REVIEW">Under Review</option>
          <option value="APPROVED">Approved</option>
          <option value="QUOTATION_SENT">Estimate Sent</option>
          <option value="PAYMENT_PENDING">Payment Pending</option>
          <option value="CONFIRMED">Confirmed</option>
          <option value="COMPLETED">Completed</option>
          <option value="REJECTED">Rejected</option>
        </select>
      </div>

      {/* Requests Content */}
      {loading ? (
        <div className="text-center py-12 text-xs text-slate-500">
          Loading your service requests...
        </div>
      ) : filteredRequests.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-12 text-center space-y-3">
          <FileText className="w-10 h-10 text-slate-400 mx-auto" />
          <h3 className="text-sm font-bold text-slate-800">No requests found</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            {requests.length === 0
              ? 'You have not submitted any security requests yet.'
              : 'No requests matching your search filter.'}
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F3F6FA] text-slate-500 uppercase text-[10px] tracking-wider border-b border-[#E2E8F0]">
                <tr>
                  <th className="py-3 px-4 font-bold">Request ID</th>
                  <th className="py-3 px-4 font-bold">Service</th>
                  <th className="py-3 px-4 font-bold">Event Details</th>
                  <th className="py-3 px-4 font-bold">Personnel</th>
                  <th className="py-3 px-4 font-bold">Status</th>
                  <th className="py-3 px-4 font-bold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredRequests.map((req) => (
                  <tr key={req._id} className="hover:bg-[#F3F6FA]/80 transition-colors">
                    <td className="py-4 px-4 font-bold text-[#142B4A] whitespace-nowrap">
                      {req.requestId}
                    </td>
                    <td className="py-4 px-4 font-semibold text-slate-800">
                      {req.serviceName}
                    </td>
                    <td className="py-4 px-4">
                      <p className="font-bold text-slate-900">{req.eventName}</p>
                      <p className="text-[11px] text-slate-500 flex items-center mt-0.5">
                        <Calendar className="w-3 h-3 mr-1 text-slate-400" />
                        {new Date(req.eventDate).toLocaleDateString()}
                      </p>
                      <p className="text-[11px] text-slate-500 flex items-center mt-0.5 truncate max-w-[200px]">
                        <MapPin className="w-3 h-3 mr-1 text-slate-400 shrink-0" />
                        {req.eventLocation}
                      </p>
                    </td>
                    <td className="py-4 px-4 font-semibold text-slate-700">
                      {req.personnelRequired} Commandos
                    </td>
                    <td className="py-4 px-4 whitespace-nowrap">
                      {getStatusBadge(req.status)}
                    </td>
                    <td className="py-4 px-4 text-right whitespace-nowrap">
                      <Link
                        to={`/dashboard/requests/${req._id}`}
                        className="inline-flex items-center px-3 py-1.5 bg-[#142B4A] hover:bg-[#2457A7] text-white font-bold rounded text-[11px] shadow-sm transition-colors"
                      >
                        <span>View Details</span>
                        <ArrowRight className="w-3 h-3 ml-1" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  );
};

export default MyRequests;
