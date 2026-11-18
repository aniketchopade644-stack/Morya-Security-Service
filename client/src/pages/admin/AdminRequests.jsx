import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { adminService, serviceApi } from '../../services/api';
import { 
  FileText, 
  Search, 
  RefreshCw,
  ArrowRight
} from 'lucide-react';

const AdminRequests = () => {
  const { t, i18n } = useTranslation();
  const isMarathi = i18n.language === 'mr';

  const [requests, setRequests] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('ALL');
  const [service, setService] = useState('ALL');

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const params = {};
      if (status !== 'ALL') params.status = status;
      if (service !== 'ALL') params.service = service;
      if (search) params.search = search;

      const res = await adminService.getRequests(params);
      if (res.data?.success) {
        setRequests(res.data.requests || []);
      }
    } catch (err) {
      console.error('Failed to load admin requests:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const loadServices = async () => {
      try {
        const res = await serviceApi.getAll();
        if (res.data?.success) {
          setServices(res.data.services || []);
        }
      } catch (e) {
        console.error(e);
      }
    };
    loadServices();
  }, []);

  useEffect(() => {
    fetchRequests();
  }, [status, service, isMarathi]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchRequests();
  };

  const getStatusBadge = (s) => {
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

    const marathiLabels = {
      PENDING: 'प्रलंबित',
      UNDER_REVIEW: 'पुनरावलोकनाधीन',
      APPROVED: 'मंजूर',
      QUOTATION_SENT: 'अंदाजपत्रक पाठवले',
      QUOTATION_ACCEPTED: 'अंदाजपत्रक स्वीकारले',
      PAYMENT_PENDING: 'देयक प्रलंबित',
      PAID: 'देयक प्राप्त',
      CONFIRMED: 'निश्चित',
      COMPLETED: 'पूर्ण',
      REJECTED: 'नाकारले',
      CANCELLED: 'रद्द'
    };

    const label = isMarathi ? (marathiLabels[s] || s) : s;

    return (
      <span className={`inline-block px-2.5 py-0.5 rounded text-[11px] font-bold border ${styles[s] || 'bg-slate-100 text-slate-800'}`}>
        {label}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="bg-white rounded-xl border border-[#E2E8F0] p-6 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#142B4A]">
            {isMarathi ? 'सर्व सुरक्षा व बंदोबस्त सेवा विनंत्या' : 'All Security & Bandobast Service Requests'}
          </h1>
          <p className="text-xs text-[#64748B] mt-1">
            {isMarathi 
              ? 'आलेले सर्व अर्ज तपासा, तपशील पडताळा, सेवा अंदाजपत्रक तयार करा आणि स्थिती अद्ययावत करा'
              : 'Review incoming applications, verify parameters, generate service estimates, and update statuses'}
          </p>
        </div>

        <button
          onClick={fetchRequests}
          className="inline-flex items-center px-4 py-2 bg-[#F3F6FA] hover:bg-slate-200 text-[#142B4A] font-bold text-xs rounded-lg transition-colors shrink-0 border border-[#E2E8F0]"
        >
          <RefreshCw className="w-3.5 h-3.5 mr-1.5" />
          <span>{isMarathi ? 'यादी रीफ्रेश करा' : 'Refresh List'}</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-xl border border-[#E2E8F0] p-4 shadow-2xs flex flex-col md:flex-row gap-3">
        <form onSubmit={handleSearchSubmit} className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={isMarathi ? 'विनंती क्र., अर्जदार, मोबाईल, कार्यक्रम, ठिकाणाने शोधा...' : 'Search by Request ID, applicant, mobile, event, venue...'}
            className="w-full pl-9 pr-20 py-2 text-xs rounded-lg border border-[#E2E8F0] focus:outline-none focus:ring-2 focus:ring-[#142B4A]"
          />
          <button
            type="submit"
            className="absolute right-1.5 top-1.5 px-3 py-1 bg-[#142B4A] hover:bg-[#2457A7] text-white rounded text-[11px] font-semibold transition-colors"
          >
            {isMarathi ? 'शोधा' : 'Search'}
          </button>
        </form>

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="px-3 py-2 text-xs rounded-lg border border-[#E2E8F0] focus:outline-none focus:ring-2 focus:ring-[#142B4A] bg-white font-medium text-[#263445]"
        >
          <option value="ALL">{isMarathi ? 'सर्व स्थिती' : 'All Statuses'}</option>
          <option value="PENDING">{isMarathi ? 'प्रलंबित (PENDING)' : 'PENDING'}</option>
          <option value="UNDER_REVIEW">{isMarathi ? 'तपासणी सुरू (UNDER_REVIEW)' : 'UNDER_REVIEW'}</option>
          <option value="APPROVED">{isMarathi ? 'मंजूर (APPROVED)' : 'APPROVED'}</option>
          <option value="QUOTATION_SENT">{isMarathi ? 'अंदाजपत्रक पाठवले (QUOTATION_SENT)' : 'QUOTATION_SENT (Estimate Sent)'}</option>
          <option value="QUOTATION_ACCEPTED">{isMarathi ? 'अंदाजपत्रक स्वीकृत (QUOTATION_ACCEPTED)' : 'QUOTATION_ACCEPTED'}</option>
          <option value="PAYMENT_PENDING">{isMarathi ? 'देयक बाकी (PAYMENT_PENDING)' : 'PAYMENT_PENDING'}</option>
          <option value="CONFIRMED">{isMarathi ? 'निश्चित (CONFIRMED)' : 'CONFIRMED'}</option>
          <option value="COMPLETED">{isMarathi ? 'पूर्ण (COMPLETED)' : 'COMPLETED'}</option>
          <option value="REJECTED">{isMarathi ? 'नाकारले (REJECTED)' : 'REJECTED'}</option>
        </select>

        <select
          value={service}
          onChange={(e) => setService(e.target.value)}
          className="px-3 py-2 text-xs rounded-lg border border-[#E2E8F0] focus:outline-none focus:ring-2 focus:ring-[#142B4A] bg-white font-medium max-w-xs text-[#263445]"
        >
          <option value="ALL">{isMarathi ? 'सर्व सेवा' : 'All Services'}</option>
          {services.map((s) => (
            <option key={s._id} value={s.name}>
              {isMarathi && s.nameMarathi ? s.nameMarathi : s.name}
            </option>
          ))}
        </select>
      </div>

      {/* Requests Table */}
      {loading ? (
        <div className="text-center py-16 text-xs text-[#64748B]">
          {isMarathi ? 'विनंत्या लोड होत आहेत...' : 'Loading requests...'}
        </div>
      ) : requests.length === 0 ? (
        <div className="bg-white rounded-xl border border-[#E2E8F0] p-12 text-center space-y-3 shadow-2xs">
          <FileText className="w-10 h-10 text-slate-400 mx-auto" />
          <h3 className="text-sm font-bold text-[#142B4A]">
            {isMarathi ? 'कोणतीही सेवा विनंती आढळली नाही' : 'No Service Requests Found'}
          </h3>
          <p className="text-xs text-[#64748B] max-w-sm mx-auto">
            {isMarathi ? 'आपले स्टेटस किंवा शोध फिल्टर बदलून पहा.' : 'Try adjusting your status or search filters.'}
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-[#E2E8F0] shadow-2xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F3F6FA] text-[#64748B] uppercase text-[10px] tracking-wider border-b border-[#E2E8F0]">
                <tr>
                  <th className="py-3 px-4 font-bold">{isMarathi ? 'विनंती क्र.' : 'Request ID'}</th>
                  <th className="py-3 px-4 font-bold">{isMarathi ? 'अर्जदाराचा तपशील' : 'Applicant Details'}</th>
                  <th className="py-3 px-4 font-bold">{isMarathi ? 'सेवा आणि कार्यक्रम' : 'Service & Event'}</th>
                  <th className="py-3 px-4 font-bold">{isMarathi ? 'तारीख व स्थळ' : 'Event Date & Location'}</th>
                  <th className="py-3 px-4 font-bold">{isMarathi ? 'सुरक्षा रक्षक' : 'Personnel'}</th>
                  <th className="py-3 px-4 font-bold">{isMarathi ? 'स्थिती' : 'Status'}</th>
                  <th className="py-3 px-4 font-bold text-right">{isMarathi ? 'कारवाई' : 'Actions'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {requests.map((req) => (
                  <tr key={req._id} className="hover:bg-[#F3F6FA]/80 transition-colors">
                    <td className="py-4 px-4 font-bold text-[#142B4A] whitespace-nowrap">
                      {req.requestId}
                    </td>
                    <td className="py-4 px-4">
                      <p className="font-bold text-[#263445]">{req.fullName}</p>
                      <p className="text-[11px] text-[#64748B]">📞 {req.mobile}</p>
                      <p className="text-[10px] text-slate-400">{req.email}</p>
                    </td>
                    <td className="py-4 px-4">
                      <p className="font-bold text-[#263445]">
                        {isMarathi ? (req.service?.nameMarathi || req.serviceName) : (req.service?.name || req.serviceName)}
                      </p>
                      <p className="text-[11px] text-[#64748B]">{req.eventName}</p>
                    </td>
                    <td className="py-4 px-4">
                      <p className="font-semibold text-[#263445]">
                        {new Date(req.eventDate).toLocaleDateString()}
                      </p>
                      <p className="text-[11px] text-[#64748B] truncate max-w-[160px]">
                        {req.eventLocation}
                      </p>
                    </td>
                    <td className="py-4 px-4 font-bold text-[#263445]">
                      {req.personnelRequired} {isMarathi ? 'जवान' : 'Commandos'}
                    </td>
                    <td className="py-4 px-4 whitespace-nowrap">
                      {getStatusBadge(req.status)}
                    </td>
                    <td className="py-4 px-4 text-right whitespace-nowrap">
                      <Link
                        to={`/admin/requests/${req._id}`}
                        className="inline-flex items-center px-3 py-1.5 bg-[#142B4A] hover:bg-[#2457A7] text-white font-bold rounded text-[11px] shadow-2xs transition-colors"
                      >
                        <span>{isMarathi ? 'तपासा व व्यवस्थापित करा' : 'Review & Manage'}</span>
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

export default AdminRequests;
