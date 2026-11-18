import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { paymentService } from '../../services/api';
import {
  CreditCard,
  CheckCircle2,
  XCircle,
  Clock,
  Search,
  Filter,
  RefreshCw,
  Receipt,
  FileText,
  Calendar,
  IndianRupee,
  ArrowLeft
} from 'lucide-react';
import { Link } from 'react-router-dom';

const PaymentHistory = () => {
  const { t, i18n } = useTranslation();
  const currentLang = i18n.resolvedLanguage || i18n.language || 'en';
  const isMarathi = currentLang.startsWith('mr');
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');

  const fetchPayments = async () => {
    setLoading(true);
    try {
      const params = {};
      if (statusFilter !== 'ALL') params.status = statusFilter;
      if (searchTerm.trim()) params.search = searchTerm.trim();

      const res = await paymentService.getMyPayments(params);
      if (res.data?.success) {
        setPayments(res.data.payments || []);
      }
    } catch (err) {
      console.error('Failed to load payment history:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, [statusFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchPayments();
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'PAID':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
            <CheckCircle2 className="w-3 h-3 mr-1 text-emerald-600" />
            {isMarathi ? 'सत्यापित / भरले' : 'PAID'}
          </span>
        );
      case 'FAILED':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-red-100 text-red-800 border border-red-200">
            <XCircle className="w-3 h-3 mr-1 text-red-600" />
            {isMarathi ? 'अयशस्वी' : 'FAILED'}
          </span>
        );
      case 'REFUNDED':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-purple-100 text-purple-800 border border-purple-200">
            {isMarathi ? 'परतावा दिला' : 'REFUNDED'}
          </span>
        );
      case 'PROCESSING':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-100 text-blue-800 border border-blue-200">
            {isMarathi ? 'प्रक्रिया सुरू' : 'PROCESSING'}
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
            <Clock className="w-3 h-3 mr-1 text-amber-600" />
            {isMarathi ? 'प्रलंबित' : 'PENDING'}
          </span>
        );
    }
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      
      {/* Header */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <Link
              to="/dashboard/payments"
              className="text-xs text-slate-500 hover:text-slate-800 flex items-center font-semibold"
            >
              <ArrowLeft className="w-3.5 h-3.5 mr-1" /> {isMarathi ? 'पेमेंट केंद्र' : 'Payments Hub'}
            </Link>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-brand-950 mt-1">
            {isMarathi ? 'पेमेंट व्यवहार इतिहास' : 'Payment Transaction History'}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            {isMarathi
              ? 'रेझरपे व्यवहार, तपशीलवार पावत्या आणि बुकींग पेमेंट्सची अधिकृत नोंदवही'
              : 'Complete audited ledger of Razorpay transactions, itemized receipts, and booking payments'}
          </p>
        </div>

        <button
          onClick={fetchPayments}
          className="p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition-colors self-start sm:self-auto"
          title={isMarathi ? 'नोंदवही रीफ्रेश करा' : 'Refresh Ledger'}
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3">
        {/* Search */}
        <form onSubmit={handleSearchSubmit} className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder={isMarathi ? 'पेमेंट आयडी किंवा संदर्भाने शोधा...' : 'Search by Payment ID or Razorpay Ref...'}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-900 bg-slate-50/50"
          />
        </form>

        {/* Status Filter */}
        <div className="flex items-center space-x-2 w-full sm:w-auto justify-between sm:justify-end">
          <span className="text-xs font-bold text-slate-700 flex items-center">
            <Filter className="w-3.5 h-3.5 mr-1 text-slate-400" />
            {isMarathi ? 'स्थिती:' : 'Status:'}
          </span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-900 bg-white font-medium"
          >
            <option value="ALL">{isMarathi ? 'सर्व स्थिती' : 'All Statuses'}</option>
            <option value="PAID">{isMarathi ? 'भरलेले (PAID)' : 'PAID'}</option>
            <option value="PENDING">{isMarathi ? 'प्रलंबित (PENDING)' : 'PENDING'}</option>
            <option value="PROCESSING">{isMarathi ? 'प्रक्रिया सुरू (PROCESSING)' : 'PROCESSING'}</option>
            <option value="FAILED">{isMarathi ? 'अयशस्वी (FAILED)' : 'FAILED'}</option>
            <option value="REFUNDED">{isMarathi ? 'परतावा दिला (REFUNDED)' : 'REFUNDED'}</option>
          </select>
        </div>
      </div>

      {/* Ledger Table */}
      {loading ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-xs text-slate-500">
          <div className="w-8 h-8 border-4 border-brand-900 border-t-accent-600 rounded-full animate-spin mx-auto mb-2"></div>
          {isMarathi ? 'पेमेंट नोंदवही लोड होत आहे...' : 'Loading your payment ledger...'}
        </div>
      ) : payments.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-3">
          <CreditCard className="w-10 h-10 text-slate-400 mx-auto" />
          <h3 className="text-sm font-bold text-slate-800">
            {isMarathi ? 'कोणताही व्यवहार आढळला नाही' : 'No Transactions Found'}
          </h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            {isMarathi
              ? 'निवडलेल्या शोध निकषाशी किंवा स्थिती फिल्टरशी जुळणारा कोणताही व्यवहार नाही.'
              : 'No payments match the selected search query or status filter.'}
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] tracking-wider border-b border-slate-200">
                <tr>
                  <th className="py-3.5 px-4 font-bold">{isMarathi ? 'पेमेंट आयडी' : 'Payment ID'}</th>
                  <th className="py-3.5 px-4 font-bold">{isMarathi ? 'विनंती व कार्यक्रम' : 'Request & Event'}</th>
                  <th className="py-3.5 px-4 font-bold">{isMarathi ? 'सेवा' : 'Service'}</th>
                  <th className="py-3.5 px-4 font-bold">{isMarathi ? 'रक्कम' : 'Amount'}</th>
                  <th className="py-3.5 px-4 font-bold">{isMarathi ? 'पेमेंट संदर्भ / UTR' : 'Payment Ref / UTR'}</th>
                  <th className="py-3.5 px-4 font-bold">{isMarathi ? 'दिनांक' : 'Date & Time'}</th>
                  <th className="py-3.5 px-4 font-bold">{isMarathi ? 'स्थिती' : 'Status'}</th>
                  <th className="py-3.5 px-4 font-bold text-right">{isMarathi ? 'कृती' : 'Actions'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {payments.map((p) => (
                  <tr key={p._id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-4 px-4 font-bold text-brand-900 whitespace-nowrap">
                      {p.paymentId}
                    </td>
                    <td className="py-4 px-4">
                      <p className="font-bold text-slate-800">{p.request?.requestId || 'N/A'}</p>
                      <p className="text-[11px] text-slate-500">{p.request?.eventName}</p>
                    </td>
                    <td className="py-4 px-4 text-slate-700 whitespace-nowrap">
                      {p.request?.serviceName || (isMarathi ? 'सुरक्षा सेवा' : 'Security')}
                    </td>
                    <td className="py-4 px-4 font-black text-slate-900 text-sm whitespace-nowrap">
                      ₹{p.amount.toLocaleString('en-IN')}
                    </td>
                    <td className="py-4 px-4 font-mono text-[11px] text-slate-600 truncate max-w-[140px]">
                      {p.gatewayPaymentReference || p.userSubmittedReference || p.razorpayPaymentId || (p.status === 'PAID' ? (isMarathi ? 'सत्यापित' : 'Verified') : (isMarathi ? 'पडताळणी प्रलंबित' : 'Pending Verification'))}
                    </td>
                    <td className="py-4 px-4 text-slate-600 whitespace-nowrap text-[11px]">
                      {new Date(p.paidAt || p.createdAt).toLocaleString()}
                    </td>
                    <td className="py-4 px-4 whitespace-nowrap">
                      {getStatusBadge(p.status)}
                    </td>
                    <td className="py-4 px-4 text-right whitespace-nowrap space-x-2">
                      <Link
                        to={`/dashboard/receipt/${p._id}`}
                        className="inline-flex items-center px-2.5 py-1 bg-brand-50 hover:bg-brand-100 text-brand-900 font-bold text-[11px] rounded-lg transition-colors"
                      >
                        <Receipt className="w-3 h-3 mr-1" />
                        {isMarathi ? 'पावती' : 'Receipt'}
                      </Link>
                      {p.request?._id && (
                        <Link
                          to={`/dashboard/requests/${p.request._id}`}
                          className="inline-flex items-center text-[11px] font-semibold text-slate-500 hover:text-slate-800"
                        >
                          {isMarathi ? 'विनंती' : 'Request'}
                        </Link>
                      )}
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

export default PaymentHistory;
