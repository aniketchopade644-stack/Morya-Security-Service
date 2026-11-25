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
        setError(err.response?.data?.message || (isMarathi ? 'अंदाजपत्रक लोड करण्यात त्रुटी.' : 'Failed to load estimate.'));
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
        navigate(`/dashboard/payment/${estimate.request._id}`);
      }
    } catch (err) {
      setError(err.response?.data?.message || (isMarathi ? 'अंदाजपत्रक स्वीकारण्यात त्रुटी.' : 'Failed to accept estimate.'));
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
      setError(err.response?.data?.message || (isMarathi ? 'अंदाजपत्रक नाकारण्यात त्रुटी.' : 'Failed to reject estimate.'));
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-16">
        <div className="w-8 h-8 border-4 border-[#142B4A] border-t-[#F2A541] rounded-full animate-spin mx-auto"></div>
        <p className="text-xs text-[#64748B] mt-2 font-medium">
          {isMarathi ? 'तपशील लोड होत आहेत...' : 'Loading estimate breakdown...'}
        </p>
      </div>
    );
  }

  if (error || !estimate) {
    return (
      <div className="bg-white rounded-2xl border border-red-200 p-8 text-center space-y-4 max-w-xl mx-auto shadow-xs">
        <AlertCircle className="w-10 h-10 text-red-600 mx-auto" />
        <h2 className="text-lg font-bold text-[#142B4A]">{isMarathi ? 'अंदाजपत्रक त्रुटी' : 'Estimate Error'}</h2>
        <p className="text-xs text-[#64748B]">{error || (isMarathi ? 'अंदाजपत्रक सापडले नाही.' : 'Estimate not found.')}</p>
        <Link to="/dashboard/estimates" className="inline-block text-xs font-bold text-[#2457A7] hover:underline">
          &larr; {t('dashboard.myEstimates')}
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
        className="inline-flex items-center text-xs font-semibold text-[#64748B] hover:text-[#142B4A] transition-colors"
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
      <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-xs overflow-hidden">
        
        {/* Header Ribbon */}
        <div className="bg-[#142B4A] text-white p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-[11px] uppercase tracking-wider text-[#F2A541] font-bold">
              {isMarathi ? 'अधिकृत सेवा अंदाजपत्रक' : 'Official Service Estimate'}
            </span>
            <h1 className="text-2xl sm:text-3xl font-black">
              {estimate.estimateId}
            </h1>
            <p className="text-xs text-slate-300">
              Generated for Request {req?.requestId}
            </p>
          </div>

          <div className="text-right sm:border-l sm:border-white/20 sm:pl-6">
            <span className="text-xs text-slate-300 block uppercase font-semibold">Status</span>
            <span key={`est-detail-status-${estimate.status}`} className="inline-block mt-0.5 px-3 py-1 rounded-md text-xs font-black uppercase bg-white text-[#142B4A]">
              {estimate.status}
            </span>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-6 sm:p-8 space-y-6">
          <h3 className="text-xs font-bold text-[#142B4A] uppercase tracking-wider border-b border-[#E2E8F0] pb-2">
            {t('estimate.chargesBreakdown')}
          </h3>

          <div className="space-y-3 text-xs">
            <div className="flex justify-between py-2 border-b border-[#E2E8F0]">
              <span className="text-[#64748B] font-medium">{t('estimate.securityCharges')}</span>
              <span className="font-bold text-[#263445]">₹{(estimate.securityCharges || 0).toLocaleString('en-IN')}</span>
            </div>

            <div className="flex justify-between py-2 border-b border-[#E2E8F0]">
              <span className="text-[#64748B] font-medium">{t('estimate.durationCharges')}</span>
              <span className="font-bold text-[#263445]">₹{(estimate.durationCharges || 0).toLocaleString('en-IN')}</span>
            </div>

            <div className="flex justify-between py-2 border-b border-[#E2E8F0]">
              <span className="text-[#64748B] font-medium">{t('estimate.transportCharges')}</span>
              <span className="font-bold text-[#263445]">₹{(estimate.transportationCharges || 0).toLocaleString('en-IN')}</span>
            </div>

            {estimate.discount > 0 && (
              <div className="flex justify-between py-2 border-b border-[#E2E8F0] text-emerald-700">
                <span className="font-semibold">{t('estimate.discount')} (-)</span>
                <span className="font-bold">(-) ₹{estimate.discount?.toLocaleString('en-IN')}</span>
              </div>
            )}

            {/* Total Row */}
            <div className="flex justify-between items-center py-4 bg-[#F3F6FA] px-4 rounded-xl border border-[#E2E8F0] text-base">
              <span className="font-black text-[#142B4A]">{t('estimate.finalTotal')}</span>
              <span className="text-2xl font-black text-[#142B4A]">
                ₹{(estimate.total || 0).toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          {/* Notes & Validity */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 text-xs">
            <div className="p-3.5 bg-[#F3F6FA] rounded-xl border border-[#E2E8F0]">
              <span className="text-[#64748B] block text-[11px] uppercase font-semibold">
                {t('estimate.validUntil')}
              </span>
              <span className="font-bold text-[#263445]">
                {new Date(estimate.validUntil).toLocaleDateString()}
              </span>
            </div>

            <div className="p-3.5 bg-[#F3F6FA] rounded-xl border border-[#E2E8F0]">
              <span className="text-[#64748B] block text-[11px] uppercase font-semibold">
                {t('estimate.notes')}
              </span>
              <span className="font-medium text-[#263445]">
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
                className="w-full sm:w-auto px-5 py-2.5 rounded-lg border border-red-300 text-red-700 hover:bg-red-50 text-xs font-bold transition-colors"
              >
                {t('estimate.rejectBtn')}
              </button>

              <button
                type="button"
                onClick={handleAccept}
                disabled={actionLoading}
                className="w-full sm:w-auto px-6 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition-colors flex items-center justify-center space-x-1.5"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{actionLoading ? (isMarathi ? 'स्वीकारत आहे...' : 'Processing...') : t('estimate.acceptBtn')}</span>
              </button>
            </div>
          )}

          {/* If already accepted */}
          {estimate.status === 'ACCEPTED' && (
            <div className="pt-4 border-t border-[#E2E8F0] flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="flex items-center text-xs text-emerald-700 font-bold">
                <CheckCircle2 className="w-4 h-4 mr-1.5 text-emerald-600" />
                <span>{isMarathi ? 'अंदाजपत्रक स्वीकारले आहे. कृपया देयक भरा.' : 'Estimate Accepted. Please complete payment to confirm booking.'}</span>
              </div>
              <Link
                to={`/dashboard/payment/${req?._id}`}
                className="px-5 py-2.5 bg-[#142B4A] hover:bg-[#2457A7] text-white font-bold text-xs rounded-lg shadow-xs transition-colors"
              >
                {isMarathi ? 'देयक भरा' : 'Proceed to Payment'} (₹{estimate.total?.toLocaleString('en-IN')})
              </Link>
            </div>
          )}
        </div>

      </div>

      {/* Reject Modal */}
      {rejectModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4 border border-[#E2E8F0]">
            <h3 className="text-base font-bold text-[#142B4A]">
              {t('estimate.rejectConfirm')}
            </h3>
            <p className="text-xs text-[#64748B]">
              {isMarathi ? 'कृपया अंदाजपत्रक नाकारण्याचे कारण नमूद करा:' : 'Please let us know if there is an issue with pricing or requirements:'}
            </p>
            <textarea
              rows={3}
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder={isMarathi ? 'नाकारण्याचे कारण (ऐच्छिक)' : 'Reason for declining (optional)'}
              className="w-full p-3 border border-[#E2E8F0] rounded-lg text-xs text-[#263445] focus:outline-none focus:ring-2 focus:ring-[#142B4A]"
            ></textarea>
            <div className="flex justify-end space-x-2 pt-2">
              <button
                type="button"
                onClick={() => setRejectModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-[#64748B] hover:bg-[#F3F6FA] rounded-lg transition-colors"
              >
                {isMarathi ? 'रद्द करा' : 'Cancel'}
              </button>
              <button
                type="button"
                onClick={handleReject}
                disabled={actionLoading}
                className="px-4 py-2 text-xs font-bold text-white bg-red-600 hover:bg-red-700 rounded-lg shadow-xs transition-colors"
              >
                {isMarathi ? 'नकार निश्चित करा' : 'Confirm Decline'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default EstimateDetails;
