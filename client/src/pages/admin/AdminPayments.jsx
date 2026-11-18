import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { adminService } from '../../services/api';
import {
  CreditCard,
  CheckCircle2,
  XCircle,
  Clock,
  Search,
  RefreshCw,
  IndianRupee,
  Filter,
  Calendar,
  Eye,
  Receipt,
  FileText,
  User,
  ShieldCheck,
  X,
  ExternalLink
} from 'lucide-react';
import { Link } from 'react-router-dom';

const AdminPayments = () => {
  const { t, i18n } = useTranslation();
  const currentLang = i18n.resolvedLanguage || i18n.language || 'en';
  const isMarathi = currentLang.startsWith('mr');

  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  // Selected payment for details modal
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [statusNote, setStatusNote] = useState('');

  const fetchPayments = async () => {
    setLoading(true);
    try {
      const params = {};
      if (statusFilter !== 'ALL') params.status = statusFilter;
      if (searchTerm.trim()) params.search = searchTerm.trim();
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;

      const res = await adminService.getPayments(params);
      if (res.data?.success) {
        setPayments(res.data.payments || []);
      }
    } catch (err) {
      console.error('Failed to load admin payments:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, [statusFilter]);

  const handleFilterSubmit = (e) => {
    e.preventDefault();
    fetchPayments();
  };

  const handleResetFilters = () => {
    setStatusFilter('ALL');
    setSearchTerm('');
    setStartDate('');
    setEndDate('');
    setTimeout(fetchPayments, 0);
  };

  const handleStatusUpdate = async (paymentId, newStatus) => {
    let verifiedRef = '';
    if (newStatus === 'PAID') {
      const defaultRef = selectedPayment?.userSubmittedReference || '';
      const promptMsg = isMarathi
        ? 'पेमेंट पडताळणी पुष्टीकरण:\n\nबँक / UPI UTR संदर्भ क्रमांक टाका:'
        : 'Confirm PhonePe Payment Verification:\n\nEnter the verified Bank / UPI UTR reference number:';
      const promptVal = window.prompt(promptMsg, defaultRef);
      if (promptVal === null) return; // User cancelled
      verifiedRef = promptVal.trim();
    } else {
      const confirmMsg = isMarathi
        ? `आपणास खात्री आहे की देयक स्थिती ${newStatus} करायची आहे?`
        : `Are you sure you want to change payment status to ${newStatus}?`;
      if (!window.confirm(confirmMsg)) return;
    }

    setIsUpdatingStatus(true);
    try {
      const res = await adminService.updatePaymentStatus(paymentId, {
        status: newStatus,
        gatewayPaymentReference: verifiedRef,
        notes: statusNote || (newStatus === 'PAID' ? (isMarathi ? 'प्रशासकाद्वारे बँक खात्याशी पडताळणी पूर्ण' : 'Verified by Admin against bank statement') : '')
      });
      if (res.data?.success) {
        setSelectedPayment(res.data.payment);
        fetchPayments();
      }
    } catch (err) {
      alert(err.response?.data?.message || (isMarathi ? 'पेमेंट स्थिती अपडेट करण्यात अयशस्वी.' : 'Failed to update payment status.'));
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const totalCollected = payments
    .filter((p) => p.status === 'PAID')
    .reduce((sum, p) => sum + (p.amount || 0), 0);

  const getStatusBadge = (status) => {
    switch (status) {
      case 'PAID':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
            <CheckCircle2 className="w-3 h-3 mr-1 text-emerald-600" />
            {isMarathi ? 'प्राप्त (PAID)' : 'PAID'}
          </span>
        );
      case 'FAILED':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-red-100 text-red-800 border border-red-200">
            <XCircle className="w-3 h-3 mr-1 text-red-600" />
            {isMarathi ? 'अयशस्वी (FAILED)' : 'FAILED'}
          </span>
        );
      case 'REFUNDED':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-purple-100 text-purple-800 border border-purple-200">
            {isMarathi ? 'परतावा (REFUNDED)' : 'REFUNDED'}
          </span>
        );
      case 'PROCESSING':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-100 text-blue-800 border border-blue-200">
            {isMarathi ? 'प्रक्रिया सुरू (PROCESSING)' : 'PROCESSING'}
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
            <Clock className="w-3 h-3 mr-1 text-amber-600" />
            {isMarathi ? 'प्रलंबित (PENDING)' : 'PENDING'}
          </span>
        );
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      
      {/* Header */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] uppercase tracking-wider text-red-600 font-bold">
            {isMarathi ? 'प्रशासकीय खजिना आणि लेजर' : 'Administrative Treasury & Ledger'}
          </span>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 mt-0.5">
            {isMarathi ? 'प्रशासक देयक व्यवस्थापन' : 'Admin Payments Management'}
          </h1>
          <p className="text-xs text-slate-500">
            {isMarathi 
              ? 'सर्व फोनपे/युपीआय व्यवहार, अंदाजपत्रके आणि सत्यापित महसुलाच्या अधिकृत नोंदी'
              : 'Audited financial records of all PhonePe transactions, estimates, and verified service revenues'}
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <div className="px-4 py-2 bg-emerald-50 border border-emerald-200 rounded-xl text-right">
            <span className="text-[10px] uppercase font-bold text-emerald-800 block">
              {isMarathi ? 'एकूण महसूल' : 'Total Revenue'}
            </span>
            <span className="text-base font-black text-emerald-950">
              ₹{totalCollected.toLocaleString('en-IN')}
            </span>
          </div>

          <button
            onClick={fetchPayments}
            className="p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl transition-colors"
            title={isMarathi ? 'लेजर रिफ्रेश करा' : 'Refresh Ledger'}
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">
        <form onSubmit={handleFilterSubmit} className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
          
          {/* Search */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder={isMarathi ? 'पेमेंट / विनंती / वापरकर्ता शोधा...' : 'Search Payment/Request/User...'}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-slate-800 bg-slate-50/50"
            />
          </div>

          {/* Status Filter */}
          <div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-slate-800 bg-white font-medium"
            >
              <option value="ALL">{isMarathi ? 'सर्व स्थिती' : 'All Statuses'}</option>
              <option value="PAID">{isMarathi ? 'प्राप्त (PAID)' : 'PAID'}</option>
              <option value="PENDING">{isMarathi ? 'प्रलंबित (PENDING)' : 'PENDING'}</option>
              <option value="PROCESSING">{isMarathi ? 'प्रक्रिया सुरू (PROCESSING)' : 'PROCESSING'}</option>
              <option value="FAILED">{isMarathi ? 'अयशस्वी (FAILED)' : 'FAILED'}</option>
              <option value="REFUNDED">{isMarathi ? 'परतावा (REFUNDED)' : 'REFUNDED'}</option>
            </select>
          </div>

          {/* Date Range: Start */}
          <div className="flex items-center space-x-1.5">
            <span className="text-[11px] text-slate-400 font-semibold">{isMarathi ? 'पासून:' : 'From:'}</span>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full px-2.5 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-slate-800 bg-white"
            />
          </div>

          {/* Date Range: End */}
          <div className="flex items-center space-x-1.5">
            <span className="text-[11px] text-slate-400 font-semibold">{isMarathi ? 'पर्यंत:' : 'To:'}</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full px-2.5 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-slate-800 bg-white"
            />
          </div>

        </form>

        <div className="flex items-center justify-between text-xs text-slate-500 pt-1 border-t border-slate-100">
          <span>{isMarathi ? `एकूण ${payments.length} व्यवहार दाखवत आहे` : `Showing ${payments.length} transactions`}</span>
          <div className="flex items-center space-x-2">
            <button
              type="button"
              onClick={handleFilterSubmit}
              className="px-3 py-1 bg-slate-900 text-white font-bold text-[11px] rounded-lg hover:bg-slate-800"
            >
              {isMarathi ? 'फिल्टर लागू करा' : 'Apply Filter'}
            </button>
            {(searchTerm || startDate || endDate || statusFilter !== 'ALL') && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="text-[11px] text-slate-500 hover:text-slate-800 underline"
              >
                {isMarathi ? 'रीसेट' : 'Reset'}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Payments Table */}
      {loading ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-16 text-center text-xs text-slate-500">
          <div className="w-8 h-8 border-4 border-slate-800 border-t-accent-600 rounded-full animate-spin mx-auto mb-2"></div>
          {isMarathi ? 'व्यवहार लोड होत आहेत...' : 'Loading transactions...'}
        </div>
      ) : payments.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-3">
          <CreditCard className="w-10 h-10 text-slate-400 mx-auto" />
          <h3 className="text-sm font-bold text-slate-800">
            {isMarathi ? 'कोणताही व्यवहार सापडला नाही' : 'No Transactions Found'}
          </h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            {isMarathi ? 'लागू केलेल्या फिल्टरनुसार कोणतेही देयक आढळले नाही.' : 'No payments match the applied filters and query.'}
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 uppercase text-[10px] tracking-wider border-b border-slate-200">
                <tr>
                  <th className="py-3.5 px-4 font-bold">{isMarathi ? 'पेमेंट आयडी' : 'Payment ID'}</th>
                  <th className="py-3.5 px-4 font-bold">{isMarathi ? 'विनंती आयडी' : 'Request ID'}</th>
                  <th className="py-3.5 px-4 font-bold">{isMarathi ? 'वापरकर्ता' : 'User'}</th>
                  <th className="py-3.5 px-4 font-bold">{isMarathi ? 'सेवा' : 'Service'}</th>
                  <th className="py-3.5 px-4 font-bold">{isMarathi ? 'रक्कम' : 'Amount'}</th>
                  <th className="py-3.5 px-4 font-bold">{isMarathi ? 'पेमेंट तारीख' : 'Payment Date'}</th>
                  <th className="py-3.5 px-4 font-bold">{isMarathi ? 'स्थिती' : 'Payment Status'}</th>
                  <th className="py-3.5 px-4 font-bold">{isMarathi ? 'संदर्भ / UTR' : 'Payment Ref / UTR'}</th>
                  <th className="py-3.5 px-4 font-bold text-right">{isMarathi ? 'कारवाई' : 'Action'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {payments.map((p) => (
                  <tr key={p._id} className="hover:bg-slate-50/80 transition-colors">
                    {/* Payment ID */}
                    <td className="py-4 px-4 font-bold text-slate-900 whitespace-nowrap">
                      {p.paymentId}
                    </td>

                    {/* Request ID */}
                    <td className="py-4 px-4 font-semibold text-brand-900 whitespace-nowrap">
                      {p.request?.requestId || 'N/A'}
                    </td>

                    {/* User */}
                    <td className="py-4 px-4">
                      <p className="font-bold text-slate-900">{p.user?.name || 'User'}</p>
                      <p className="text-[11px] text-slate-500">{p.user?.mobile}</p>
                    </td>

                    {/* Service */}
                    <td className="py-4 px-4 text-slate-700 whitespace-nowrap">
                      {p.request?.serviceName || (isMarathi ? 'सुरक्षा बंदोबस्त' : 'Security Deployment')}
                    </td>

                    {/* Amount */}
                    <td className="py-4 px-4 font-black text-slate-900 text-sm whitespace-nowrap">
                      ₹{p.amount?.toLocaleString('en-IN')}
                    </td>

                    {/* Payment Date */}
                    <td className="py-4 px-4 text-slate-600 whitespace-nowrap text-[11px]">
                      {new Date(p.paidAt || p.createdAt).toLocaleString()}
                    </td>

                    {/* Payment Status */}
                    <td className="py-4 px-4 whitespace-nowrap">
                      {getStatusBadge(p.status)}
                    </td>

                    {/* Payment Reference / UTR */}
                    <td className="py-4 px-4 font-mono text-[11px] text-slate-700 truncate max-w-[140px]">
                      {p.gatewayPaymentReference || p.userSubmittedReference || p.razorpayPaymentId || (isMarathi ? 'UTR प्रलंबित' : 'Awaiting UTR')}
                    </td>

                    {/* Actions: Details, Receipt, Request */}
                    <td className="py-4 px-4 text-right whitespace-nowrap space-x-1.5">
                      {/* Payment Details Button */}
                      <button
                        onClick={() => setSelectedPayment(p)}
                        className="inline-flex items-center px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-800 text-[11px] font-bold rounded-lg transition-colors"
                        title={isMarathi ? 'तपशील पहा' : 'View Payment Details'}
                      >
                        <Eye className="w-3 h-3 mr-1" />
                        {isMarathi ? 'तपशील' : 'Details'}
                      </button>

                      {/* Receipt / Invoice Access */}
                      <Link
                        to={`/dashboard/receipt/${p._id}`}
                        target="_blank"
                        className="inline-flex items-center px-2.5 py-1 bg-brand-50 hover:bg-brand-100 text-brand-900 text-[11px] font-bold rounded-lg transition-colors"
                        title={isMarathi ? 'पावती पहा' : 'View Official Receipt'}
                      >
                        <Receipt className="w-3 h-3 mr-1" />
                        {isMarathi ? 'पावती' : 'Receipt'}
                      </Link>

                      {/* Request Link */}
                      {p.request?._id && (
                        <Link
                          to={`/admin/requests/${p.request._id}`}
                          className="inline-flex items-center text-[11px] font-bold text-red-700 hover:text-red-900 underline ml-1"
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

      {/* Payment Details Modal */}
      {selectedPayment && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-6 shadow-2xl border border-slate-200">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400">
                  {isMarathi ? 'व्यवहार तपशील' : 'Transaction Details'}
                </span>
                <h3 className="text-lg font-black text-slate-900">{selectedPayment.paymentId}</h3>
              </div>
              <button
                onClick={() => setSelectedPayment(null)}
                className="p-1.5 text-slate-400 hover:text-slate-800 rounded-lg hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Core Info Grid */}
            <div className="grid grid-cols-2 gap-4 text-xs">
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-1">
                <span className="text-slate-400 text-[11px]">{isMarathi ? 'विनंती संदर्भ' : 'Request Ref'}</span>
                <p className="font-bold text-brand-900">{selectedPayment.request?.requestId || 'N/A'}</p>
                <p className="text-slate-600">{selectedPayment.request?.eventName}</p>
              </div>

              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-1">
                <span className="text-slate-400 text-[11px]">{isMarathi ? 'अर्जदार' : 'Applicant'}</span>
                <p className="font-bold text-slate-900">{selectedPayment.user?.name}</p>
                <p className="text-slate-600">{selectedPayment.user?.mobile} • {selectedPayment.user?.email}</p>
              </div>

              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-1">
                <span className="text-slate-400 text-[11px]">{isMarathi ? 'पेमेंट रक्कम' : 'Payment Amount'}</span>
                <p className="text-lg font-black text-slate-900">₹{selectedPayment.amount?.toLocaleString('en-IN')}</p>
                <p className="text-slate-500">{isMarathi ? 'पद्धत:' : 'Method:'} {selectedPayment.paymentMethod?.toUpperCase()} (UPI / QR)</p>
              </div>

              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-1">
                <span className="text-slate-400 text-[11px]">{isMarathi ? 'स्थिती' : 'Status'}</span>
                <div>{getStatusBadge(selectedPayment.status)}</div>
                <p className="text-slate-500 text-[10px] mt-1">
                  {selectedPayment.paidAt ? `${isMarathi ? 'भरल्याची तारीख:' : 'Paid At:'} ${new Date(selectedPayment.paidAt).toLocaleString()}` : `${isMarathi ? 'नोंदवले:' : 'Created:'} ${new Date(selectedPayment.createdAt).toLocaleString()}`}
                </p>
              </div>
            </div>

            {/* Gateway Telemetry & Verification Info */}
            <div className="bg-slate-900 text-slate-200 p-4 rounded-xl text-xs space-y-2 font-mono">
              <span className="text-[10px] text-purple-400 uppercase tracking-wider block font-bold font-sans">
                {isMarathi ? 'पेमेंट पडताळणी टेलीमेट्री' : 'Payment Verification Telemetry'}
              </span>
              <div>
                <span className="text-slate-400 block text-[10px]">{isMarathi ? 'गेटवे पद्धत:' : 'Gateway Method:'}</span>
                <span>{selectedPayment.gateway || 'PHONEPE_QR'} ({selectedPayment.paymentMethod || 'phonepe_qr'})</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px]">{isMarathi ? 'ग्राहकाने सादर केलेला UTR / संदर्भ:' : 'Customer Submitted UTR / Ref:'}</span>
                <span className="text-amber-300 font-bold">{selectedPayment.userSubmittedReference || (isMarathi ? 'अद्याप सादर केलेला नाही' : 'None submitted yet')}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px]">{isMarathi ? 'अधिकृत गेटवे संदर्भ / UTR:' : 'Authoritative Gateway Ref / UTR:'}</span>
                <span className="text-emerald-400">{selectedPayment.gatewayPaymentReference || (selectedPayment.status === 'PAID' ? (isMarathi ? 'सत्यापित' : 'Verified') : (isMarathi ? 'पडताळणी प्रलंबित' : 'Pending Verification'))}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px]">{isMarathi ? 'पडताळणी पद्धत:' : 'Verification Method:'}</span>
                <span>{selectedPayment.verificationMethod || 'NONE'}</span>
              </div>
              {selectedPayment.userConfirmedAt && (
                <div>
                  <span className="text-slate-400 block text-[10px]">{isMarathi ? 'ग्राहकाने पुष्टी केल्याची वेळ:' : 'Customer Confirmed At:'}</span>
                  <span>{new Date(selectedPayment.userConfirmedAt).toLocaleString()}</span>
                </div>
              )}
              {selectedPayment.failureReason && (
                <div className="text-red-400 font-sans text-xs pt-1">
                  <strong>{isMarathi ? 'अपयशाचे कारण:' : 'Failure Reason:'}</strong> {selectedPayment.failureReason}
                </div>
              )}
            </div>

            {/* Estimate Breakdown if available */}
            {selectedPayment.estimate && (
              <div className="border border-slate-200 rounded-xl p-4 text-xs space-y-1.5">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">
                  {isMarathi ? `अंदाजपत्रक तपशील (${selectedPayment.estimate.estimateId})` : `Estimate Breakdown (${selectedPayment.estimate.estimateId})`}
                </span>
                <div className="flex justify-between text-slate-600">
                  <span>{isMarathi ? 'सुरक्षा जवान शुल्क:' : 'Security Personnel:'}</span>
                  <span>₹{(selectedPayment.estimate.securityCharges || 0).toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>{isMarathi ? 'कालावधी शुल्क:' : 'Duration Charges:'}</span>
                  <span>₹{(selectedPayment.estimate.durationCharges || 0).toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>{isMarathi ? 'वाहतूक खर्च:' : 'Transportation:'}</span>
                  <span>₹{(selectedPayment.estimate.transportationCharges || 0).toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>{isMarathi ? 'अतिरिक्त रसद:' : 'Additional Logistics:'}</span>
                  <span>₹{(selectedPayment.estimate.additionalCharges || 0).toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>{isMarathi ? 'कर / GST:' : 'Tax / GST:'}</span>
                  <span>₹{(selectedPayment.estimate.tax || 0).toLocaleString('en-IN')}</span>
                </div>
              </div>
            )}

            {/* Modal Actions */}
            <div className="pt-2 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  to={`/dashboard/receipt/${selectedPayment._id}`}
                  target="_blank"
                  className="px-4 py-2 bg-brand-900 text-white font-bold text-xs rounded-xl shadow transition-colors inline-flex items-center"
                >
                  <Receipt className="w-3.5 h-3.5 mr-1.5" />
                  {isMarathi ? 'कर पावती पहा / प्रिंट करा' : 'Print / View Tax Invoice'}
                </Link>

                {/* If payment is PENDING, allow Admin to verify and mark PAID */}
                {selectedPayment.status === 'PENDING' && (
                  <button
                    onClick={() => handleStatusUpdate(selectedPayment._id, 'PAID')}
                    disabled={isUpdatingStatus}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow transition-colors inline-flex items-center"
                  >
                    <ShieldCheck className="w-4 h-4 mr-1.5" />
                    {isMarathi ? 'सत्यापित करा व पुष्टी द्या (Mark PAID)' : 'Verify & Confirm (Mark PAID)'}
                  </button>
                )}

                {selectedPayment.status === 'PAID' && (
                  <button
                    onClick={() => handleStatusUpdate(selectedPayment._id, 'REFUNDED')}
                    disabled={isUpdatingStatus}
                    className="px-3 py-2 bg-purple-100 text-purple-900 hover:bg-purple-200 font-bold text-xs rounded-xl transition-colors"
                  >
                    {isMarathi ? 'परतावा (REFUNDED) नोंदवा' : 'Mark as REFUNDED'}
                  </button>
                )}
              </div>

              <button
                onClick={() => setSelectedPayment(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl"
              >
                {isMarathi ? 'बंद करा' : 'Close'}
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};

export default AdminPayments;
