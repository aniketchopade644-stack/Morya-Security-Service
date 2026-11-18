import React from 'react';
import { useLocation, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { CheckCircle2, ShieldCheck, ArrowRight, Home, FileText, Receipt, Calendar, CreditCard } from 'lucide-react';

const PaymentSuccess = () => {
  const { state } = useLocation();
  const { t, i18n } = useTranslation();
  const isMarathi = i18n.language === 'mr';

  const payment = state?.payment;
  const request = state?.request;

  const paymentDate = payment?.paidAt
    ? new Date(payment.paidAt).toLocaleString('en-IN')
    : payment?.createdAt
    ? new Date(payment.createdAt).toLocaleString('en-IN')
    : new Date().toLocaleString('en-IN');

  const paymentRecordId = payment?._id || payment?.paymentId;

  return (
    <div className="max-w-2xl mx-auto py-10 px-4">
      <div className="bg-white rounded-2xl border border-emerald-200 p-8 sm:p-10 shadow-xl text-center space-y-6">
        
        {/* Success Icon */}
        <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto text-emerald-600 shadow-inner">
          <ShieldCheck className="w-12 h-12" />
        </div>

        <div className="space-y-2">
          <span className="inline-block px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-black uppercase tracking-wider border border-emerald-200">
            Backend Verified & Secured
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
            Payment Successful
          </h1>
          <p className="text-xs text-slate-600 max-w-md mx-auto">
            Your transaction has been cryptographically verified by the server. Security personnel allocation is officially confirmed.
          </p>
        </div>

        {/* Verification Summary Card */}
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 text-left text-xs space-y-3.5">
          
          {/* 1. Request ID */}
          <div className="flex justify-between items-center border-b border-slate-200 pb-2.5">
            <span className="text-slate-500 font-semibold">Request ID</span>
            <span className="font-mono font-bold text-brand-900 text-sm">
              {request?.requestId || 'N/A'}
            </span>
          </div>

          {/* 2. Payment ID */}
          <div className="flex justify-between items-center border-b border-slate-200 pb-2.5">
            <span className="text-slate-500 font-semibold">Payment ID</span>
            <span className="font-mono font-bold text-slate-900">
              {payment?.paymentId || 'MCF-PAY-VERIFIED'}
            </span>
          </div>

          {/* 2b. Gateway Transaction ID */}
          {payment?.razorpayPaymentId && (
            <div className="flex justify-between items-center border-b border-slate-200 pb-2.5">
              <span className="text-slate-500 font-semibold">Razorpay Payment ID</span>
              <span className="font-mono text-slate-700 truncate max-w-[200px]">
                {payment.razorpayPaymentId}
              </span>
            </div>
          )}

          {/* 3. Amount Paid */}
          <div className="flex justify-between items-center border-b border-slate-200 pb-2.5">
            <span className="text-slate-500 font-semibold">Amount Paid</span>
            <span className="text-lg font-black text-brand-950">
              ₹{(payment?.amount || 0).toLocaleString('en-IN')}
            </span>
          </div>

          {/* 4. Booking Status = CONFIRMED */}
          <div className="flex justify-between items-center border-b border-slate-200 pb-2.5">
            <span className="text-slate-500 font-semibold">Booking Status</span>
            <span className="bg-emerald-600 text-white font-black px-3 py-1 rounded text-xs tracking-wider shadow-sm">
              CONFIRMED
            </span>
          </div>

          {/* 5. Date/Time */}
          <div className="flex justify-between items-center">
            <span className="text-slate-500 font-semibold">Date & Time</span>
            <span className="font-medium text-slate-800">
              {paymentDate}
            </span>
          </div>

        </div>

        <div className="p-3 bg-brand-50/70 border border-brand-200 rounded-lg text-[11px] text-brand-900 font-medium">
          {isMarathi
            ? 'मोर्या सिक्युरिटी सर्व्हिसेसने आपल्या सुरक्षा दिनांकांसाठी अधिकृत तयारी निश्चित केली आहे.'
            : 'Morya Security Services has officially allocated readiness for your requested security dates. Notifications have been dispatched.'}
        </div>

        {/* Action Buttons: View Booking, View Receipt, Go to Dashboard */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          
          {/* View Booking */}
          {request?._id && (
            <Link
              to={`/dashboard/requests/${request._id}`}
              className="w-full sm:w-auto px-5 py-3 bg-brand-900 hover:bg-brand-800 text-white font-bold text-xs rounded-xl shadow transition-colors flex items-center justify-center space-x-1.5"
            >
              <FileText className="w-4 h-4" />
              <span>View Booking</span>
            </Link>
          )}

          {/* View Receipt */}
          {paymentRecordId && (
            <Link
              to={`/dashboard/receipt/${paymentRecordId}`}
              className="w-full sm:w-auto px-5 py-3 bg-accent-600 hover:bg-accent-500 text-white font-bold text-xs rounded-xl shadow transition-colors flex items-center justify-center space-x-1.5"
            >
              <Receipt className="w-4 h-4" />
              <span>View Receipt</span>
            </Link>
          )}

          {/* Go to Dashboard */}
          <Link
            to="/dashboard"
            className="w-full sm:w-auto px-5 py-3 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs rounded-xl transition-colors flex items-center justify-center space-x-1.5"
          >
            <Home className="w-4 h-4" />
            <span>Go to Dashboard</span>
          </Link>

        </div>

      </div>
    </div>
  );
};

export default PaymentSuccess;
