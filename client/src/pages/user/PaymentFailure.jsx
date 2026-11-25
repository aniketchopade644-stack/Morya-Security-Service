import React from 'react';
import { useLocation, Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { XCircle, ArrowLeft, RefreshCw, AlertTriangle, ShieldX } from 'lucide-react';

const PaymentFailure = () => {
  const { state } = useLocation();
  const { t, i18n } = useTranslation();
  const isMarathi = i18n.language === 'mr';
  const navigate = useNavigate();

  const message = state?.message || 'Payment transaction was declined or could not be completed.';
  const requestId = state?.requestId;

  return (
    <div className="max-w-xl mx-auto py-12 px-4">
      <div className="bg-white rounded-2xl border border-[#E2E8F0] p-8 sm:p-10 shadow-sm text-center space-y-6">
        
        {/* Failure Icon */}
        <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mx-auto text-red-600 border border-red-200 shadow-inner">
          <ShieldX className="w-10 h-10" />
        </div>

        <div className="space-y-2">
          <span className="inline-block px-3 py-1 rounded-full bg-red-50 text-red-800 text-xs font-bold uppercase tracking-wider border border-red-200">
            Transaction Incomplete
          </span>
          <h1 className="text-2xl font-black text-[#142B4A]">
            Payment Failed
          </h1>
          <p className="text-sm font-semibold text-red-600 max-w-md mx-auto">
            Payment was not completed.
          </p>
          <p className="text-xs text-[#64748B] max-w-md mx-auto">
            {message}
          </p>
        </div>

        {/* Critical Booking Status Callout */}
        <div className="p-4 bg-red-50/70 border border-red-200 rounded-xl text-xs text-red-900 font-medium flex items-center space-x-3 text-left">
          <AlertTriangle className="w-6 h-6 text-red-600 shrink-0" />
          <div>
            <p className="font-bold text-red-950 uppercase tracking-wide">
              Notice: Booking has NOT been confirmed
            </p>
            <p className="text-[11px] text-red-800 mt-0.5">
              No security deployment has been authorized. No charges were captured, or any failed transaction will be automatically reversed.
            </p>
          </div>
        </div>

        {/* Action Buttons: Retry Payment button, Back to Request button */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          {requestId && (
            <Link
              to={`/dashboard/payment/${requestId}`}
              className="w-full sm:w-auto px-6 py-3 bg-[#142B4A] hover:bg-[#2457A7] text-white font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center justify-center space-x-1.5"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Retry Payment</span>
            </Link>
          )}

          <Link
            to={requestId ? `/dashboard/requests/${requestId}` : '/dashboard/requests'}
            className="w-full sm:w-auto px-6 py-3 bg-[#F3F6FA] hover:bg-slate-200 text-[#263445] font-bold text-xs rounded-xl border border-[#E2E8F0] transition-colors flex items-center justify-center space-x-1.5"
          >
            <ArrowLeft className="w-4 h-4 text-[#64748B]" />
            <span>Back to Request</span>
          </Link>
        </div>

      </div>
    </div>
  );
};

export default PaymentFailure;
