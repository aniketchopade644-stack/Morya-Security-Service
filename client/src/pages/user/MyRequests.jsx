import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { requestService } from '../../services/api';
import { FileText, PlusCircle, Search, Calendar, MapPin, ArrowRight, Users, Shield } from 'lucide-react';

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
      <span className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${styles[status] || 'bg-slate-100 text-slate-800'}`}>
        {label}
      </span>
    );
  };

  const filteredRequests = requests.filter((r) => {
    const matchesStatus = statusFilter === 'ALL' || r.status === statusFilter;
    const matchesSearch =
      r.requestId?.toLowerCase().includes(search.toLowerCase()) ||
      r.eventName?.toLowerCase().includes(search.toLowerCase()) ||
      r.serviceName?.toLowerCase().includes(search.toLowerCase()) ||
      r.eventLocation?.toLowerCase().includes(search.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-[#142B4A]">
            {t('dashboard.myRequests')}
          </h1>
          <p className="text-xs sm:text-sm text-[#64748B] mt-1 font-medium">
            {isMarathi 
              ? 'आपल्या सर्व सुरक्षा आणि बंदोबस्त सेवा विनंत्यांचा मागोवा घ्या.' 
              : 'Track and manage all your security and bandobast service requests'}
          </p>
        </div>

        <Link
          to="/dashboard/requests/new"
          className="inline-flex items-center px-4 py-2.5 bg-[#142B4A] hover:bg-[#2457A7] text-white font-bold text-xs rounded-xl shadow-xs transition-colors shrink-0"
        >
          <PlusCircle className="w-4 h-4 mr-1.5 text-[#F2A541]" />
          <span>{t('hero.ctaRequest')}</span>
        </Link>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-xl border border-[#E2E8F0] p-4 shadow-xs flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={isMarathi ? 'आयडी, कार्यक्रम, किंवा स्थळानुसार शोधा...' : 'Search by Request ID, event, venue...'}
            className="w-full pl-9 pr-4 py-2 text-xs rounded-lg border border-[#E2E8F0] focus:outline-none focus:ring-2 focus:ring-[#142B4A] text-[#263445]"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 text-xs rounded-lg border border-[#E2E8F0] focus:outline-none focus:ring-2 focus:ring-[#142B4A] bg-white text-[#263445] font-medium"
        >
          <option value="ALL">{isMarathi ? 'सर्व स्थिती' : 'All Statuses'}</option>
          <option value="PENDING">{isMarathi ? 'प्रलंबित' : 'Pending Review'}</option>
          <option value="UNDER_REVIEW">{isMarathi ? 'पुनरावलोकनाधीन' : 'Under Review'}</option>
          <option value="APPROVED">{isMarathi ? 'मंजूर' : 'Approved'}</option>
          <option value="QUOTATION_SENT">{isMarathi ? 'अंदाजपत्रक पाठवले' : 'Estimate Sent'}</option>
          <option value="PAYMENT_PENDING">{isMarathi ? 'देयक प्रलंबित' : 'Payment Pending'}</option>
          <option value="CONFIRMED">{isMarathi ? 'निश्चित' : 'Confirmed'}</option>
          <option value="COMPLETED">{isMarathi ? 'पूर्ण' : 'Completed'}</option>
          <option value="REJECTED">{isMarathi ? 'नाकारले' : 'Rejected'}</option>
        </select>
      </div>

      {/* Requests Content */}
      {loading ? (
        <div className="text-center py-16">
          <div className="w-8 h-8 border-4 border-[#142B4A] border-t-[#F2A541] rounded-full animate-spin mx-auto"></div>
          <p className="text-xs text-[#64748B] mt-2 font-medium">
            {isMarathi ? 'विनंत्या लोड होत आहेत...' : 'Loading your service requests...'}
          </p>
        </div>
      ) : filteredRequests.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-12 text-center space-y-3 shadow-xs">
          <FileText className="w-10 h-10 text-slate-300 mx-auto" />
          <h3 className="text-sm font-bold text-[#142B4A]">
            {isMarathi ? 'कोणतीही विनंती सापडली नाही' : 'No requests found'}
          </h3>
          <p className="text-xs text-[#64748B] max-w-sm mx-auto">
            {requests.length === 0
              ? (isMarathi ? 'आपण अद्याप कोणतीही सुरक्षा विनंती नोंदवलेली नाही.' : 'You have not submitted any security requests yet.')
              : (isMarathi ? 'निवडलेल्या फिल्टरशी जुळणाऱ्या विनंत्या नाहीत.' : 'No requests matching your search filter.')}
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-xs overflow-hidden">
          {/* Desktop Table View */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F3F6FA] text-[#64748B] uppercase text-[10px] tracking-wider border-b border-[#E2E8F0]">
                <tr>
                  <th className="py-3.5 px-4 font-bold">Request ID</th>
                  <th className="py-3.5 px-4 font-bold">{isMarathi ? 'सेवा' : 'Service'}</th>
                  <th className="py-3.5 px-4 font-bold">{isMarathi ? 'कार्यक्रम तपशील' : 'Event Details'}</th>
                  <th className="py-3.5 px-4 font-bold">{isMarathi ? 'जवान संख्या' : 'Personnel'}</th>
                  <th className="py-3.5 px-4 font-bold">{isMarathi ? 'स्थिती' : 'Status'}</th>
                  <th className="py-3.5 px-4 font-bold text-right">{isMarathi ? 'कारवाई' : 'Action'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {filteredRequests.map((req) => (
                  <tr key={req._id} className="hover:bg-[#F3F6FA]/70 transition-colors">
                    <td className="py-4 px-4 font-bold text-[#142B4A] whitespace-nowrap">
                      {req.requestId}
                    </td>
                    <td className="py-4 px-4 font-semibold text-[#263445]">
                      {req.serviceName}
                    </td>
                    <td className="py-4 px-4">
                      <p className="font-bold text-[#142B4A]">{req.eventName}</p>
                      <p className="text-[11px] text-[#64748B] flex items-center mt-0.5">
                        <Calendar className="w-3 h-3 mr-1 text-[#F2A541]" />
                        {new Date(req.eventDate).toLocaleDateString()}
                      </p>
                      <p className="text-[11px] text-[#64748B] flex items-center mt-0.5 truncate max-w-[200px]">
                        <MapPin className="w-3 h-3 mr-1 text-[#F2A541] shrink-0" />
                        <span className="truncate">{req.eventLocation}</span>
                      </p>
                    </td>
                    <td className="py-4 px-4 font-semibold text-[#263445]">
                      {req.personnelRequired} {isMarathi ? 'जवान' : 'Guards'}
                    </td>
                    <td className="py-4 px-4 whitespace-nowrap">
                      {getStatusBadge(req.status)}
                    </td>
                    <td className="py-4 px-4 text-right whitespace-nowrap">
                      <Link
                        to={`/dashboard/requests/${req._id}`}
                        className="inline-flex items-center px-3.5 py-1.5 bg-[#142B4A] hover:bg-[#2457A7] text-white font-bold rounded-lg text-xs shadow-2xs transition-colors"
                      >
                        <span>{isMarathi ? 'तपशील पहा' : 'View Details'}</span>
                        <ArrowRight className="w-3 h-3 ml-1" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Card List View */}
          <div className="md:hidden divide-y divide-[#E2E8F0]">
            {filteredRequests.map((req) => (
              <div key={req._id} className="p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs text-[#142B4A] bg-[#F3F6FA] px-2 py-0.5 rounded border border-[#E2E8F0]">
                    {req.requestId}
                  </span>
                  <div>{getStatusBadge(req.status)}</div>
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
                  <div className="flex items-center space-x-1">
                    <Users className="w-3.5 h-3.5 text-[#2457A7]" />
                    <span>{req.personnelRequired} {isMarathi ? 'जवान' : 'Guards'}</span>
                  </div>
                </div>

                <div className="text-xs text-[#64748B] flex items-center space-x-1 truncate">
                  <MapPin className="w-3.5 h-3.5 text-[#F2A541] shrink-0" />
                  <span className="truncate">{req.eventLocation}</span>
                </div>

                <div className="pt-2">
                  <Link
                    to={`/dashboard/requests/${req._id}`}
                    className="w-full block text-center py-2 bg-[#142B4A] hover:bg-[#2457A7] text-white text-xs font-bold rounded-lg shadow-2xs transition-colors"
                  >
                    {isMarathi ? 'तपशील पहा' : 'View Details'} &rarr;
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
};

export default MyRequests;
