import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { paymentService, requestService } from '../../services/api';
import {
  CreditCard,
  CheckCircle2,
  Clock,
  XCircle,
  AlertTriangle,
  ArrowRight,
  ShieldAlert,
  Receipt,
  FileText,
  Calendar,
  Lock,
  RefreshCw,
  Search
} from 'lucide-react';

const Payments = () => {
  const { t, i18n } = useTranslation();
  const isMarathi = i18n.language === 'mr';

  const [payments, setPayments] = useState([]);
  const [pendingRequests, setPendingRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = async () => {
    try {
      // 1. Fetch payments
      const payRes = await paymentService.getMyPayments();
      if (payRes.data?.success) {
        setPayments(payRes.data.payments || []);
      }

      // 2. Fetch requests to find PAYMENT_PENDING requests
      const reqRes = await requestService.getMyRequests();
      if (reqRes.data?.success) {
        const pending = (reqRes.data.requests || []).filter(
          (r) => r.status === 'PAYMENT_PENDING' && r.estimate && r.estimate.status === 'ACCEPTED'
        );
        setPendingRequests(pending);
      }
    } catch (err) {
      console.error('Error fetching payments dashboard data:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchData();
  };

  const totalPaid = payments
    .filter((p) => p.status === 'PAID')
    .reduce((sum, p) => sum + (p.amount || 0), 0);

  const confirmedBookingsCount = payments.filter((p) => p.status === 'PAID').length;

  const getStatusBadge = (status) => {
    switch (status) {
      case 'PAID':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
            <CheckCircle2 className="w-3 h-3 mr-1 text-emerald-600" />
            PAID
          </span>
        );
      case 'FAILED':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-red-100 text-red-800 border border-red-200">
            <XCircle className="w-3 h-3 mr-1 text-red-600" />
            FAILED
          </span>
        );
      case 'REFUNDED':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-purple-100 text-purple-800 border border-purple-200">
            REFUNDED
          </span>
        );
      case 'PROCESSING':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-100 text-blue-800 border border-blue-200">
            PROCESSING
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
            <Clock className="w-3 h-3 mr-1 text-amber-600" />
            PENDING
          </span>
        );
    }
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      
      {/* Header */}
      <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] uppercase tracking-wider text-[#F2A541] font-bold">
            {isMarathi ? 'मोर्या सिक्युरिटी सर्व्हिसेस' : 'Morya Security Services'}
          </span>
          <h1 className="text-xl sm:text-2xl font-black text-[#142B4A]">
            {isMarathi ? 'पेमेंट आणि व्यवहार केंद्र' : 'Payments & Billing Hub'}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            {isMarathi
              ? 'प्रलंबित देयके, रेझरपे पावत्या आणि सत्यापित व्यवहार इतिहास'
              : 'Secure online payments, itemized service invoices, and verified Razorpay receipts'}
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <Link
            to="/dashboard/payments/history"
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-xl transition-colors inline-flex items-center"
          >
            <Clock className="w-4 h-4 mr-1.5 text-slate-500" />
            {isMarathi ? 'संपूर्ण इतिहास' : 'Full History'}
          </Link>
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition-colors"
            title="Refresh"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-[#E2E8F0] shadow-sm space-y-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">
            {isMarathi ? 'एकूण अदा केलेली रक्कम' : 'Total Amount Paid'}
          </span>
          <span className="text-2xl font-black text-[#142B4A]">
            ₹{totalPaid.toLocaleString('en-IN')}
          </span>
          <p className="text-[11px] text-slate-400">All completed security bookings</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-amber-200 shadow-sm space-y-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700 block">
            {isMarathi ? 'प्रलंबित पेमेंट' : 'Pending Payments'}
          </span>
          <span className="text-2xl font-black text-amber-900">
            {pendingRequests.length}
          </span>
          <p className="text-[11px] text-amber-700/80">Accepted estimates awaiting checkout</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-emerald-200 shadow-sm space-y-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 block">
            {isMarathi ? 'निश्चित बुकिंग्ज' : 'Confirmed Bookings'}
          </span>
          <span className="text-2xl font-black text-emerald-950">
            {confirmedBookingsCount}
          </span>
          <p className="text-[11px] text-emerald-700/80">Payment verified and ready for deployment</p>
        </div>
      </div>

      {/* ACTIONABLE: Pending Payments Section */}
      {pendingRequests.length > 0 && (
        <div className="bg-gradient-to-br from-amber-500/10 via-amber-50/50 to-white rounded-2xl border-2 border-amber-300 p-6 space-y-4 shadow-sm">
          <div className="flex items-center space-x-2 text-amber-900 font-bold">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
            <h2 className="text-base font-black">
              {isMarathi
                ? 'कारवाई आवश्यक: सेवा पुष्टीकरणासाठी पेमेंट प्रलंबित आहे'
                : 'Action Required: Pending Payment for Service Confirmation'}
            </h2>
          </div>
          <p className="text-xs text-amber-950/80">
            {isMarathi
              ? 'खालील सेवांचे अंदाजपत्रक स्वीकारले गेले आहे. सुरक्षा रक्षक वाटप निश्चित करण्यासाठी पेमेंट पूर्ण करा.'
              : 'You have accepted the following service estimate(s). Complete secure payment to finalize booking and allocate security personnel.'}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
            {pendingRequests.map((req) => (
              <div
                key={req._id}
                className="bg-white p-5 rounded-xl border border-amber-200 shadow-sm flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-black text-[#142B4A] bg-[#F3F6FA] border border-[#E2E8F0] px-2 py-0.5 rounded">
                      {req.requestId}
                    </span>
                    <span className="text-[11px] font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded">
                      PAYMENT_PENDING
                    </span>
                  </div>
                  <div>
                    <h3 className="text-sm font-black text-[#263445]">{req.eventName}</h3>
                    <p className="text-xs text-[#64748B]">{req.serviceName}</p>
                  </div>
                  <div className="text-xs text-[#64748B] space-y-0.5">
                    <p>
                      <span className="text-slate-400">Date:</span>{' '}
                      <strong className="text-[#263445]">{new Date(req.eventDate).toLocaleDateString()}</strong>
                    </p>
                    <p>
                      <span className="text-slate-400">Location:</span> {req.eventLocation}
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Payable Total</span>
                    <span className="text-lg font-black text-[#142B4A]">
                      ₹{req.estimate?.total?.toLocaleString('en-IN')}
                    </span>
                  </div>

                  <Link
                    to={`/dashboard/payment/${req._id}`}
                    className="px-4 py-2.5 bg-[#142B4A] hover:bg-[#2457A7] text-white font-bold text-xs rounded-xl shadow-md transition-colors flex items-center space-x-1"
                  >
                    <Lock className="w-3.5 h-3.5" />
                    <span>Pay ₹{req.estimate?.total?.toLocaleString('en-IN')}</span>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent Transactions Ledger */}
      <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm overflow-hidden">
        <div className="p-5 border-b border-[#E2E8F0] flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              {isMarathi ? 'अलीकडील पेमेंट व्यवहार' : 'Recent Payment Transactions'}
            </h2>
            <p className="text-xs text-slate-500">
              Official records of Razorpay payments and verified bookings
            </p>
          </div>

          <Link
            to="/dashboard/payments/history"
            className="text-xs font-bold text-[#142B4A] hover:underline flex items-center"
          >
            View All Transactions <ArrowRight className="w-3.5 h-3.5 ml-1" />
          </Link>
        </div>

        {loading ? (
          <div className="p-12 text-center text-xs text-slate-500">
            <div className="w-8 h-8 border-4 border-brand-900 border-t-accent-600 rounded-full animate-spin mx-auto mb-2"></div>
            Loading transactions...
          </div>
        ) : payments.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <CreditCard className="w-10 h-10 text-slate-300 mx-auto" />
            <h3 className="text-sm font-bold text-slate-700">No Transactions Yet</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Once you confirm a security service estimate and make payment, your transaction ledger and tax receipts will appear here.
            </p>
          </div>
        ) : (
          <>
            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F3F6FA] text-[#64748B] uppercase text-[10px] tracking-wider border-b border-[#E2E8F0]">
                  <tr>
                    <th className="py-3 px-4 font-bold">{isMarathi ? 'पेमेंट आयडी' : 'Payment ID'}</th>
                    <th className="py-3 px-4 font-bold">{isMarathi ? 'विनंती व प्रसंग' : 'Request & Event'}</th>
                    <th className="py-3 px-4 font-bold">{isMarathi ? 'रक्कम' : 'Amount'}</th>
                    <th className="py-3 px-4 font-bold">{isMarathi ? 'संदर्भ / आयडी' : 'Ref / ID'}</th>
                    <th className="py-3 px-4 font-bold">{isMarathi ? 'दिनांक' : 'Date'}</th>
                    <th className="py-3 px-4 font-bold">{isMarathi ? 'स्थिती' : 'Status'}</th>
                    <th className="py-3 px-4 font-bold text-right">{isMarathi ? 'पावती / कृती' : 'Receipt / Actions'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {payments.slice(0, 5).map((p) => (
                    <tr key={p._id} className="hover:bg-[#F3F6FA]/80 transition-colors">
                      <td className="py-3.5 px-4 font-bold text-[#142B4A] whitespace-nowrap">
                        {p.paymentId}
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="font-bold text-[#263445]">{p.request?.requestId || 'N/A'}</p>
                        <p className="text-[11px] text-[#64748B]">{p.request?.eventName}</p>
                      </td>
                      <td className="py-3.5 px-4 font-black text-[#142B4A] text-sm whitespace-nowrap">
                        ₹{p.amount.toLocaleString('en-IN')}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-[11px] text-[#64748B] truncate max-w-[140px]">
                        {p.razorpayPaymentId || p.razorpayOrderId || (p.isDemo ? 'Demo Mode' : 'Pending')}
                      </td>
                      <td className="py-3.5 px-4 text-[#64748B] whitespace-nowrap text-[11px]">
                        {new Date(p.createdAt).toLocaleDateString()}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        {getStatusBadge(p.status)}
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap space-x-2">
                        <Link
                          to={`/dashboard/receipt/${p._id}`}
                          className="inline-flex items-center px-2.5 py-1 bg-[#142B4A]/10 hover:bg-[#142B4A]/20 text-[#142B4A] font-bold text-[11px] rounded-lg transition-colors"
                        >
                          <Receipt className="w-3 h-3 mr-1" />
                          {isMarathi ? 'पावती' : 'Receipt'}
                        </Link>
                        {p.request?._id && (
                          <Link
                            to={`/dashboard/requests/${p.request._id}`}
                            className="inline-flex items-center text-[11px] font-semibold text-[#64748B] hover:text-[#142B4A]"
                          >
                            {isMarathi ? 'विनंती पहा' : 'View Request'}
                          </Link>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Card List View */}
            <div className="md:hidden divide-y divide-[#E2E8F0]">
              {payments.slice(0, 5).map((p) => (
                <div key={p._id} className="p-4 space-y-3 bg-white">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-[#142B4A]">{p.paymentId}</span>
                    {getStatusBadge(p.status)}
                  </div>
                  <div>
                    <p className="font-bold text-xs text-[#263445]">{p.request?.eventName || 'Security Service'}</p>
                    <p className="text-[11px] text-[#64748B]">Ref: {p.request?.requestId || 'N/A'}</p>
                  </div>
                  <div className="flex items-center justify-between text-xs pt-1 border-t border-[#E2E8F0]">
                    <span className="font-black text-[#142B4A] text-sm">
                      ₹{p.amount.toLocaleString('en-IN')}
                    </span>
                    <span className="text-[11px] text-[#64748B]">
                      {new Date(p.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="flex items-center justify-end space-x-2 pt-2">
                    <Link
                      to={`/dashboard/receipt/${p._id}`}
                      className="inline-flex items-center px-3 py-1.5 bg-[#142B4A] hover:bg-[#2457A7] text-white font-bold text-xs rounded-lg transition-colors"
                    >
                      <Receipt className="w-3.5 h-3.5 mr-1" />
                      {isMarathi ? 'पावती' : 'Receipt'}
                    </Link>
                    {p.request?._id && (
                      <Link
                        to={`/dashboard/requests/${p.request._id}`}
                        className="inline-flex items-center px-3 py-1.5 bg-[#F3F6FA] hover:bg-slate-200 text-[#263445] font-semibold text-xs rounded-lg border border-[#E2E8F0] transition-colors"
                      >
                        {isMarathi ? 'विनंती' : 'Request'}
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

export default Payments;
