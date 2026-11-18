import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { estimateService } from '../../services/api';
import { 
  Receipt, 
  ArrowLeft, 
  CheckCircle2, 
  XCircle, 
  AlertCircle, 
  Calendar, 
  CreditCard,
  Clock,
  Shield
} from 'lucide-react';

const EstimateDetails = () => {
  const { id } = useParams();
  const { t, i18n } = useTranslation();
  const isMarathi = i18n.language === 'mr';
  const navigate = useNavigate();

  const [estimate, setEstimate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState('');

  useEffect(() => {
    const fetchEstimate = async () => {
      try {
        const res = await estimateService.getById(id);
        if (res.data?.success) {
          setEstimate(res.data.estimate);
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load estimate.');
      } finally {
        setLoading(false);
      }
    };
    fetchEstimate();
  }, [id]);

  const handleAccept = async () => {
    if (!window.confirm(t('estimate.acceptConfirm'))) return;

    setActionLoading(true);
    setError('');

    try {
      const res = await estimateService.accept(estimate._id);
      if (res.data?.success) {
        // Navigate directly to payment summary page for this request
        navigate(`/dashboard/payment/${estimate.request._id}`);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to accept estimate.');
      setActionLoading(false);
    }
  };

  const handleReject = async () => {
    setActionLoading(true);
    setError('');

    try {
      const res = await estimateService.reject(estimate._id, rejectReason);
      if (res.data?.success) {
        setEstimate(res.data.estimate);
        setRejectModalOpen(false);
        setSuccessMsg(isMarathi ? 'अंदाजपत्रक नाकारले.' : 'Service estimate declined.');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to reject estimate.');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-16">
        <div className="w-8 h-8 border-4 border-brand-800 border-t-accent-600 rounded-full animate-spin mx-auto"></div>
        <p className="text-xs text-slate-500 mt-2">Loading estimate breakdown...</p>
      </div>
    );
  }

  if (error || !estimate) {
    return (
      <div className="bg-white rounded-2xl border border-red-200 p-8 text-center space-y-4 max-w-xl mx-auto">
        <AlertCircle className="w-10 h-10 text-red-600 mx-auto" />
        <h2 className="text-lg font-bold text-slate-900">Estimate Error</h2>
        <p className="text-xs text-slate-600">{error || 'Estimate not found.'}</p>
        <Link to="/dashboard/estimates" className="inline-block text-xs font-bold text-brand-800 underline">
          Back to Estimates
        </Link>
      </div>
    );
  }

  const req = estimate.request;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      
      {/* Top back navigation */}
      <Link
        to="/dashboard/estimates"
        className="inline-flex items-center text-xs font-semibold text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="w-4 h-4 mr-1" />
        {t('dashboard.myEstimates')}
      </Link>

      {successMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 flex items-center space-x-2">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Main Estimate Sheet */}
      <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm overflow-hidden">
        
        {/* Header Ribbon */}
        <div className="bg-[#142B4A] text-white p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-[11px] uppercase tracking-wider text-[#F2A541] font-bold">
              Official Service Estimate
            </span>
            <h1 className="text-2xl sm:text-3xl font-black">
              {estimate.estimateId}
            </h1>
            <p className="text-xs text-slate-300">
              Generated for Request {req?.requestId}
            </p>
          </div>

          <div className="text-right sm:border-l sm:border-brand-800 sm:pl-6">
            <span className="text-xs text-slate-400 block uppercase font-semibold">Status</span>
            <span className="inline-block mt-0.5 px-3 py-1 rounded text-xs font-black uppercase bg-white text-[#142B4A]">
              {estimate.status}
            </span>
          </div>
        </div>

        {/* Event Context Bar */}
        <div className="bg-[#F3F6FA] border-b border-[#E2E8F0] p-6 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div>
            <span className="text-slate-400 block text-[11px]">Service</span>
            <span className="font-bold text-slate-800">{req?.serviceName}</span>
          </div>
          <div>
            <span className="text-slate-400 block text-[11px]">Event / Venue</span>
            <span className="font-bold text-slate-800">{req?.eventName} ({req?.eventLocation})</span>
          </div>
          <div>
            <span className="text-slate-400 block text-[11px]">Event Date</span>
            <span className="font-bold text-slate-800">
              {req?.eventDate ? new Date(req.eventDate).toLocaleDateString() : 'N/A'}
            </span>
          </div>
        </div>

        {/* Detailed Itemized Breakdown */}
        <div className="p-6 sm:p-8 space-y-6">
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider border-b border-slate-100 pb-2">
            {t('estimate.chargesBreakdown')}
          </h3>

          <div className="space-y-3 text-xs">
            <div className="flex justify-between py-2 border-b border-slate-100">
              <span className="text-slate-600 font-medium">{t('estimate.securityCharges')}</span>
              <span className="font-bold text-slate-900">₹{estimate.securityCharges.toLocaleString('en-IN')}</span>
            </div>

            <div className="flex justify-between py-2 border-b border-slate-100">
              <span className="text-slate-600 font-medium">{t('estimate.durationCharges')}</span>
              <span className="font-bold text-slate-900">₹{estimate.durationCharges.toLocaleString('en-IN')}</span>
            </div>

            <div className="flex justify-between py-2 border-b border-slate-100">
              <span className="text-slate-600 font-medium">{t('estimate.transportCharges')}</span>
              <span className="font-bold text-slate-900">₹{estimate.transportationCharges.toLocaleString('en-IN')}</span>
            </div>

            <div className="flex justify-between py-2 border-b border-slate-100">
              <span className="text-slate-600 font-medium">{t('estimate.additionalCharges')}</span>
              <span className="font-bold text-slate-900">₹{estimate.additionalCharges.toLocaleString('en-IN')}</span>
            </div>

            <div className="flex justify-between py-2 border-b border-slate-100">
              <span className="text-slate-600 font-medium">{t('estimate.tax')}</span>
              <span className="font-bold text-slate-900">₹{estimate.tax.toLocaleString('en-IN')}</span>
            </div>

            {estimate.discount > 0 && (
              <div className="flex justify-between py-2 border-b border-slate-100 text-emerald-700">
                <span className="font-semibold">{t('estimate.discount')} (-)</span>
                <span className="font-bold">₹{estimate.discount.toLocaleString('en-IN')}</span>
              </div>
            )}

            {/* Total Row */}
            <div className="flex justify-between items-center py-4 bg-[#F3F6FA] px-4 rounded-xl border border-[#E2E8F0] text-base">
              <span className="font-black text-[#142B4A]">{t('estimate.finalTotal')}</span>
              <span className="text-2xl font-black text-[#142B4A]">
                ₹{estimate.total.toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          {/* Notes & Validity */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 text-xs">
            <div className="p-3.5 bg-[#F3F6FA] rounded-xl border border-[#E2E8F0]">
              <span className="text-slate-400 block text-[11px] uppercase font-semibold">
                {t('estimate.validUntil')}
              </span>
              <span className="font-bold text-slate-800">
                {new Date(estimate.validUntil).toLocaleDateString()}
              </span>
            </div>

            <div className="p-3.5 bg-[#F3F6FA] rounded-xl border border-[#E2E8F0]">
              <span className="text-slate-400 block text-[11px] uppercase font-semibold">
                {t('estimate.notes')}
              </span>
              <span className="font-medium text-slate-700">
                {estimate.notes || (isMarathi ? 'मोर्या सिक्युरिटी सर्व्हिसेस यांचे अधिकृत अंदाजपत्रक.' : 'Official estimate issued by Morya Security Services.')}
              </span>
            </div>
          </div>

          {/* Action Buttons if SENT */}
          {estimate.status === 'SENT' && (
            <div className="pt-6 border-t border-[#E2E8F0] flex flex-col sm:flex-row items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setRejectModalOpen(true)}
                disabled={actionLoading}
                className="w-full sm:w-auto px-5 py-3 rounded-lg border border-red-300 text-red-700 hover:bg-red-50 text-xs font-bold transition-colors"
              >
                {t('estimate.rejectBtn')}
              </button>

              <button
                type="button"
                onClick={handleAccept}
                disabled={actionLoading}
                className="w-full sm:w-auto px-6 py-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-md transition-colors flex items-center justify-center space-x-1.5"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{actionLoading ? 'Processing...' : t('estimate.acceptBtn')}</span>
              </button>
            </div>
          )}

          {/* If already accepted */}
          {estimate.status === 'ACCEPTED' && (
            <div className="pt-4 border-t border-[#E2E8F0] flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="flex items-center text-xs text-emerald-700 font-bold">
                <CheckCircle2 className="w-4 h-4 mr-1.5" />
                <span>Estimate Accepted. Please complete payment to confirm booking.</span>
              </div>
              <Link
                to={`/dashboard/payment/${req?._id}`}
                className="px-5 py-2.5 bg-[#142B4A] hover:bg-[#2457A7] text-white font-bold text-xs rounded-lg shadow"
              >
                Proceed to Payment (₹{estimate.total.toLocaleString('en-IN')})
              </Link>
            </div>
          )}
        </div>

      </div>

      {/* Reject Modal */}
      {rejectModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4">
            <h3 className="text-base font-bold text-slate-900">
              {t('estimate.rejectConfirm')}
            </h3>
            <p className="text-xs text-slate-500">
              Please let us know if there is an issue with pricing or requirements:
            </p>
            <textarea
              rows={3}
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="Reason for declining (optional)"
              className="w-full p-3 border border-[#E2E8F0] rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-[#142B4A]"
            ></textarea>
            <div className="flex justify-end space-x-2 pt-2">
              <button
                type="button"
                onClick={() => setRejectModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleReject}
                disabled={actionLoading}
                className="px-4 py-2 text-xs font-bold text-white bg-red-600 hover:bg-red-500 rounded-lg shadow"
              >
                Confirm Decline
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default EstimateDetails;
