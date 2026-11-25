import React from 'react';
import { useLocation, Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Clock,
  ShieldCheck,
  FileText,
  Home,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  CreditCard,
  ArrowRight
} from 'lucide-react';

const PaymentPending = () => {
  const { state } = useLocation();
  const { t, i18n } = useTranslation();
  const isMarathi = i18n.language === 'mr';
  const navigate = useNavigate();

  const payment = state?.payment;
  const request = state?.request;

  return (
    <div className="max-w-2xl mx-auto py-10 px-4">
      <div className="bg-white rounded-2xl border border-[#E2E8F0] p-8 sm:p-10 shadow-sm text-center space-y-6">
        
        {/* Pending Icon */}
        <div className="w-20 h-20 bg-amber-50 rounded-full flex items-center justify-center mx-auto text-[#F2A541] border border-amber-200 shadow-inner">
          <Clock className="w-10 h-10 animate-pulse" />
        </div>

        <div className="space-y-2">
          <span className="inline-block px-3 py-1 rounded-full bg-amber-50 text-amber-900 text-xs font-bold uppercase tracking-wider border border-amber-200">
            {isMarathi ? 'पडताळणी प्रलंबित' : 'Awaiting Administrative Verification'}
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-[#142B4A]">
            {isMarathi ? 'पेमेंट नोंदवले गेले आहे' : 'Payment Confirmation Recorded'}
          </h1>
          <p className="text-xs text-[#64748B] max-w-md mx-auto">
            {isMarathi
              ? 'आपल्या फोनपे पेमेंटची माहिती प्राप्त झाली आहे. बँक किंवा फोनपे व्यवहाराची पडताळणी झाल्यानंतर आपली बुकिंग निश्चित केली जाईल.'
              : 'Your payment submission has been received. Our administrative team will verify the transaction against bank records before confirming your security booking.'}
          </p>
        </div>

        {/* Verification Summary Card */}
        <div className="bg-[#F3F6FA] border border-[#E2E8F0] rounded-xl p-5 text-left text-xs space-y-3.5">
          
          {/* Request ID */}
          <div className="flex justify-between items-center border-b border-slate-200 pb-2.5">
            <span className="text-slate-500 font-semibold">
              {isMarathi ? 'विनंती आयडी' : 'Request ID'}
            </span>
            <span className="font-mono font-bold text-brand-900 text-sm">
              {request?.requestId || 'N/A'}
            </span>
          </div>

          {/* Payment ID */}
          <div className="flex justify-between items-center border-b border-slate-200 pb-2.5">
            <span className="text-slate-500 font-semibold">
              {isMarathi ? 'पेमेंट संदर्भ आयडी' : 'Payment Reference ID'}
            </span>
            <span className="font-mono font-bold text-slate-900">
              {payment?.paymentId || 'MCF-PAY-PENDING'}
            </span>
          </div>

          {/* Customer Submitted Reference / UTR */}
          {payment?.userSubmittedReference && (
            <div className="flex justify-between items-center border-b border-slate-200 pb-2.5">
              <span className="text-slate-500 font-semibold">
                {isMarathi ? 'सादर केलेला UTR / संदर्भ' : 'Submitted UTR / Ref'}
              </span>
              <span className="font-mono text-brand-900 font-bold">
                {payment.userSubmittedReference}
              </span>
            </div>
          )}

          {/* Amount */}
          <div className="flex justify-between items-center border-b border-slate-200 pb-2.5">
            <span className="text-slate-500 font-semibold">
              {isMarathi ? 'पेमेंट रक्कम' : 'Amount'}
            </span>
            <span className="text-lg font-black text-brand-950">
              ₹{(payment?.amount || 0).toLocaleString('en-IN')}
            </span>
          </div>

          {/* Payment Status = PENDING */}
          <div className="flex justify-between items-center border-b border-slate-200 pb-2.5">
            <span className="text-slate-500 font-semibold">
              {isMarathi ? 'पेमेंट स्थिती' : 'Payment Status'}
            </span>
            <span className="bg-amber-100 text-amber-900 font-bold px-2.5 py-0.5 rounded text-xs border border-amber-300 flex items-center">
              <Clock className="w-3 h-3 mr-1 text-amber-600" />
              PENDING
            </span>
          </div>

          {/* Booking Status = PAYMENT_PENDING */}
          <div className="flex justify-between items-center">
            <span className="text-slate-500 font-semibold">
              {isMarathi ? 'बुकिंग स्थिती' : 'Booking Status'}
            </span>
            <span className="bg-slate-200 text-slate-800 font-bold px-2.5 py-0.5 rounded text-xs">
              PAYMENT_PENDING
            </span>
          </div>

        </div>

        {/* Informational Next Steps */}
        <div className="p-4 bg-amber-50/70 border border-amber-200 rounded-xl text-left text-xs space-y-2">
          <div className="flex items-center space-x-2 text-amber-950 font-bold">
            <ShieldCheck className="w-4 h-4 text-amber-700 shrink-0" />
            <span>{isMarathi ? 'पुढील प्रक्रिया:' : 'Next Steps & Verification Policy:'}</span>
          </div>
          <ul className="list-disc list-inside text-amber-900/90 text-[11px] space-y-1">
            <li>
              {isMarathi
                ? 'आमची प्रशासकीय टीम तुमच्या PhonePe / UPI UTR क्रमांकाची बँक खात्याशी पडताळणी करेल.'
                : 'Morya Security administration matches the PhonePe/UPI UTR transaction against bank credits.'}
            </li>
            <li>
              {isMarathi
                ? 'अधिकृत पुष्टीकरण झाल्यावर बुकिंग आपोआप CONFIRMED होईल आणि तुम्हाला सूचना मिळेल.'
                : 'Upon authoritative verification, booking status will automatically update to CONFIRMED.'}
            </li>
            <li>
              {isMarathi
                ? 'काही अडचण आल्यास संपर्क: ८७६६८९५६०५ वर कॉल करा.'
                : 'For urgent assistance or verification inquiries, call support at 8766895605.'}
            </li>
          </ul>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          {request?._id && (
            <Link
              to={`/dashboard/requests/${request._id}`}
              className="w-full sm:w-auto px-5 py-3 bg-[#142B4A] hover:bg-[#2457A7] text-white font-bold text-xs rounded-xl shadow transition-colors flex items-center justify-center space-x-1.5"
            >
              <FileText className="w-4 h-4" />
              <span>{isMarathi ? 'विनंती तपशील पहा' : 'View Request Details'}</span>
            </Link>
          )}

          <Link
            to="/dashboard/payments"
            className="w-full sm:w-auto px-5 py-3 bg-[#F3F6FA] hover:bg-slate-200 text-[#142B4A] font-bold text-xs rounded-xl border border-[#E2E8F0] transition-colors flex items-center justify-center space-x-1.5"
          >
            <CreditCard className="w-4 h-4 text-[#F2A541]" />
            <span>{isMarathi ? 'पेमेंट केंद्र' : 'Payments Center'}</span>
          </Link>

          <Link
            to="/dashboard"
            className="w-full sm:w-auto px-5 py-3 bg-white hover:bg-slate-50 text-[#263445] font-bold text-xs rounded-xl border border-[#E2E8F0] transition-colors flex items-center justify-center space-x-1.5"
          >
            <Home className="w-4 h-4 text-[#64748B]" />
            <span>{isMarathi ? 'डॅशबोर्डवर जा' : 'Go to Dashboard'}</span>
          </Link>
        </div>

      </div>
    </div>
  );
};

export default PaymentPending;
