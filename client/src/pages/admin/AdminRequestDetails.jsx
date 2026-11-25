import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { adminService, estimateService } from '../../services/api';
import { 
  FileText, 
  ArrowLeft, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  Receipt, 
  CreditCard, 
  ShieldCheck, 
  AlertCircle, 
  Clock3,
  Send,
  Save,
  Calculator,
  UserCheck
} from 'lucide-react';

const AdminRequestDetails = () => {
  const { id } = useParams();
  const { t, i18n } = useTranslation();
  const currentLang = i18n.resolvedLanguage || i18n.language || 'en';
  const isMarathi = currentLang.startsWith('mr');
  const [request, setRequest] = useState(null);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusLoading, setStatusLoading] = useState(false);
  const [estimateLoading, setEstimateLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  // Status Change form state
  const [selectedStatus, setSelectedStatus] = useState('');
  const [adminNotes, setAdminNotes] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');

  // Estimate Creator form state (Simplified 4-field state, dynamic calculation)
  const [estimateForm, setEstimateForm] = useState({
    securityCharges: '',
    durationCharges: '',
    transportationCharges: '',
    discount: '',
    validDays: 7,
    notes: 'Official security service quote based on requisition specifications.'
  });

  const parseCharge = (val) => {
    if (val === '' || val === null || val === undefined) return 0;
    const n = Number(val);
    return isNaN(n) || n < 0 ? 0 : n;
  };

  const handleChargeChange = (field, rawValue) => {
    if (rawValue === '') {
      setEstimateForm((prev) => ({ ...prev, [field]: '' }));
      return;
    }
    const num = Number(rawValue);
    if (!isNaN(num) && num < 0) {
      setEstimateForm((prev) => ({ ...prev, [field]: '0' }));
      return;
    }
    setEstimateForm((prev) => ({ ...prev, [field]: rawValue }));
  };

  // Single reliable source of truth for all estimate values
  const security = parseCharge(estimateForm.securityCharges);
  const duration = parseCharge(estimateForm.durationCharges);
  const transportation = parseCharge(estimateForm.transportationCharges);
  const discount = parseCharge(estimateForm.discount);

  // Authoritative real-time calculation:
  // Final Estimate = Security Personnel Charges + Duration / Shift Charges + Transportation Charges - Applicable Discount
  const calculatedTotal = Math.max(0, security + duration + transportation - discount);

  const fetchDetails = async () => {
    try {
      const res = await adminService.getRequestById(id);
      if (res.data?.success) {
        const r = res.data.request;
        setRequest(r);
        setSelectedStatus(r.status);
        setAdminNotes(r.adminNotes || '');
        setRejectionReason(r.rejectionReason || '');
        setActivities(res.data.activities || []);

        // If an estimate already exists for this request, populate the form with its existing charges
        if (r.estimate && typeof r.estimate === 'object') {
          setEstimateForm({
            securityCharges: r.estimate.securityCharges !== undefined && r.estimate.securityCharges !== null ? String(r.estimate.securityCharges) : '',
            durationCharges: r.estimate.durationCharges !== undefined && r.estimate.durationCharges !== null ? String(r.estimate.durationCharges) : '',
            transportationCharges: r.estimate.transportationCharges !== undefined && r.estimate.transportationCharges !== null ? String(r.estimate.transportationCharges) : '',
            discount: r.estimate.discount !== undefined && r.estimate.discount !== null ? String(r.estimate.discount) : '',
            validDays: 7,
            notes: r.estimate.notes || 'Official security service quote based on requisition specifications.'
          });
        } else if (typeof r.estimate === 'string') {
          try {
            const estRes = await estimateService.getById(r.estimate);
            if (estRes.data?.success && estRes.data.estimate) {
              const e = estRes.data.estimate;
              setRequest((prev) => (prev ? { ...prev, estimate: e } : prev));
              setEstimateForm({
                securityCharges: e.securityCharges !== undefined && e.securityCharges !== null ? String(e.securityCharges) : '',
                durationCharges: e.durationCharges !== undefined && e.durationCharges !== null ? String(e.durationCharges) : '',
                transportationCharges: e.transportationCharges !== undefined && e.transportationCharges !== null ? String(e.transportationCharges) : '',
                discount: e.discount !== undefined && e.discount !== null ? String(e.discount) : '',
                validDays: 7,
                notes: e.notes || 'Official security service quote based on requisition specifications.'
              });
            }
          } catch (_) {}
        } else {
          // Direct fallback by request ID to prevent unpopulated/stale state
          try {
            const estRes = await estimateService.getById(r._id);
            if (estRes.data?.success && estRes.data.estimate) {
              const e = estRes.data.estimate;
              setRequest((prev) => (prev ? { ...prev, estimate: e } : prev));
              setEstimateForm({
                securityCharges: e.securityCharges !== undefined && e.securityCharges !== null ? String(e.securityCharges) : '',
                durationCharges: e.durationCharges !== undefined && e.durationCharges !== null ? String(e.durationCharges) : '',
                transportationCharges: e.transportationCharges !== undefined && e.transportationCharges !== null ? String(e.transportationCharges) : '',
                discount: e.discount !== undefined && e.discount !== null ? String(e.discount) : '',
                validDays: 7,
                notes: e.notes || 'Official security service quote based on requisition specifications.'
              });
            }
          } catch (_) {}
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load request.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetails();
  }, [id]);

  const handleStatusUpdate = async (e) => {
    e.preventDefault();
    setStatusLoading(true);
    setError('');
    setSuccessMsg('');

    try {
      const res = await adminService.updateRequestStatus(request._id, {
        status: selectedStatus,
        adminNotes,
        rejectionReason: selectedStatus === 'REJECTED' ? rejectionReason : ''
      });

      if (res.data?.success) {
        setSuccessMsg(`Status successfully updated to ${selectedStatus}.`);
        await fetchDetails();
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update status.');
    } finally {
      setStatusLoading(false);
    }
  };

  const handleCreateEstimate = async (e) => {
    e.preventDefault();
    setEstimateLoading(true);
    setError('');
    setSuccessMsg('');

    try {
      const validUntil = new Date();
      validUntil.setDate(validUntil.getDate() + Number(estimateForm.validDays || 7));

      const res = await estimateService.create({
        requestId: request._id,
        securityCharges: security,
        durationCharges: duration,
        transportationCharges: transportation,
        discount: discount,
        total: calculatedTotal,
        validUntil,
        notes: estimateForm.notes
      });

      if (res.data?.success) {
        if (res.data.estimate) {
          const updatedEst = res.data.estimate;
          setRequest((prev) => (prev ? { ...prev, estimate: updatedEst, status: 'QUOTATION_SENT' } : prev));
          setEstimateForm((prev) => ({
            ...prev,
            securityCharges: updatedEst.securityCharges !== undefined && updatedEst.securityCharges !== null ? String(updatedEst.securityCharges) : '',
            durationCharges: updatedEst.durationCharges !== undefined && updatedEst.durationCharges !== null ? String(updatedEst.durationCharges) : '',
            transportationCharges: updatedEst.transportationCharges !== undefined && updatedEst.transportationCharges !== null ? String(updatedEst.transportationCharges) : '',
            discount: updatedEst.discount !== undefined && updatedEst.discount !== null ? String(updatedEst.discount) : '',
            notes: updatedEst.notes || prev.notes
          }));
        }
        setSuccessMsg(
          request.estimate
            ? (isMarathi
                ? `सेवा अंदाजपत्रक ${res.data.estimate.estimateId} यशस्वीरीत्या सुधारले (एकूण: ₹${res.data.estimate.total?.toLocaleString('en-IN')}).`
                : `Service Estimate ${res.data.estimate.estimateId} revised and sent to user (Total: ₹${res.data.estimate.total?.toLocaleString('en-IN')}).`)
            : (isMarathi
                ? `सेवा अंदाजपत्रक ${res.data.estimate.estimateId} तयार करून पाठवले (एकूण: ₹${res.data.estimate.total?.toLocaleString('en-IN')}).`
                : `Service Estimate ${res.data.estimate.estimateId} created and sent to user (Total: ₹${res.data.estimate.total?.toLocaleString('en-IN')}).`)
        );
        // Refresh activity logs and update request (with latest estimate reference),
        // but do NOT overwrite estimateForm — the saved values are already applied above
        try {
          const detailRes = await adminService.getRequestById(id);
          if (detailRes.data?.success) {
            if (detailRes.data.activities) {
              setActivities(detailRes.data.activities);
            }
            // Update request state so estimateId badge reflects the saved estimate correctly
            // Use functional form to avoid closure-stale-state issues; never touch estimateForm here
            if (detailRes.data.request) {
              setRequest((prev) => {
                if (!prev) return detailRes.data.request;
                // Preserve the estimate object we already set from res.data.estimate
                // only update non-estimate fields from the background refresh
                return {
                  ...detailRes.data.request,
                  estimate: prev.estimate
                };
              });
            }
          }
        } catch (_) {}
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to generate estimate.');
    } finally {
      setEstimateLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-16">
        <div className="w-8 h-8 border-4 border-slate-900 border-t-red-600 rounded-full animate-spin mx-auto"></div>
        <p className="text-xs text-slate-500 mt-2">Loading request and activity logs...</p>
      </div>
    );
  }

  if (error && !request) {
    return (
      <div className="bg-white rounded-2xl border border-red-200 p-8 text-center space-y-4 max-w-xl mx-auto">
        <AlertCircle className="w-10 h-10 text-red-600 mx-auto" />
        <h2 className="text-lg font-bold text-slate-900">Request Not Found</h2>
        <p className="text-xs text-slate-600">{error}</p>
        <Link to="/admin/requests" className="inline-block text-xs font-bold text-red-700 underline">
          Back to Requests
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      
      {/* Top back navigation */}
      <Link
        to="/admin/requests"
        className="inline-flex items-center text-xs font-semibold text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="w-4 h-4 mr-1" />
        {isMarathi ? 'सर्व विनंत्यांकडे परत' : 'Back to All Requests'}
      </Link>

      {/* Notifications banner */}
      {successMsg && (
        <div key={successMsg} className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 flex items-center space-x-2">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
          <span>{successMsg}</span>
        </div>
      )}

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-center space-x-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
          <span>{error}</span>
        </div>
      )}

      {/* Request Header */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 sm:p-8 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] uppercase tracking-wider text-red-400 font-bold">
            {isMarathi ? 'प्रशासकीय विनंती पुनरावलोकन' : 'Administrative Request Review'}
          </span>
          <div className="flex items-center space-x-3 mt-1">
            <h1 className="text-2xl sm:text-3xl font-black">
              {request.requestId}
            </h1>
            <span className="px-3 py-1 rounded text-xs font-black uppercase bg-red-700 text-white">
              {request.status}
            </span>
          </div>
          <p className="text-xs text-slate-300 mt-1">
            {request.serviceName} • {request.eventName}
          </p>
        </div>

        <div className="text-xs text-slate-400">
          <p>{isMarathi ? 'नोंदणी दिनांक:' : 'Created:'} {new Date(request.createdAt).toLocaleString()}</p>
          <p>{isMarathi ? 'वापरकर्ता खाते:' : 'User Account:'} {request.user?.name} ({request.user?.mobile})</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Details, Status Transition, Estimate Creator */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Applicant & Event Info Card */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2 uppercase tracking-wider">
              {isMarathi ? 'सुरक्षा मागणी तपशील' : 'Requisition Specifications'}
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
              <div>
                <span className="text-slate-400 block text-[11px]">{isMarathi ? 'अर्जदार' : 'Applicant'}</span>
                <span className="font-bold text-slate-800">{request.fullName}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[11px]">{isMarathi ? 'मोबाईल' : 'Phone'}</span>
                <span className="font-bold text-slate-800">{request.mobile}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[11px]">{isMarathi ? 'ईमेल' : 'Email'}</span>
                <span className="font-medium text-slate-800 truncate block">{request.email}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[11px]">{isMarathi ? 'कार्यक्रमाची तारीख' : 'Event Date'}</span>
                <span className="font-bold text-slate-800">{new Date(request.eventDate).toLocaleDateString()}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[11px]">{isMarathi ? 'आवश्यक कमांडो' : 'Commandos Required'}</span>
                <span className="font-black text-red-700 text-sm">{request.personnelRequired} {isMarathi ? 'जवान' : 'Personnel'}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[11px]">{isMarathi ? 'अपेक्षित गर्दी' : 'Crowd Estimate'}</span>
                <span className="font-bold text-slate-800">{request.crowdSize}</span>
              </div>
              <div className="col-span-2 sm:col-span-3">
                <span className="text-slate-400 block text-[11px]">{isMarathi ? 'स्थळ / पत्ता' : 'Venue Address'}</span>
                <span className="font-semibold text-slate-800">{request.eventLocation}</span>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 flex flex-wrap gap-2 text-xs">
              <span className={`px-2.5 py-1 rounded font-semibold ${request.vipSecurity ? 'bg-red-50 text-red-700 border border-red-200' : 'bg-slate-100 text-slate-500'}`}>
                {isMarathi ? 'व्हीआयपी सुरक्षा:' : 'VIP Security:'} {request.vipSecurity ? (isMarathi ? 'होय' : 'Yes') : (isMarathi ? 'नाही' : 'No')}
              </span>
              <span className={`px-2.5 py-1 rounded font-semibold ${request.crowdManagement ? 'bg-blue-50 text-blue-700 border border-blue-200' : 'bg-slate-100 text-slate-500'}`}>
                {isMarathi ? 'गर्दी नियंत्रण:' : 'Crowd Control:'} {request.crowdManagement ? (isMarathi ? 'होय' : 'Yes') : (isMarathi ? 'नाही' : 'No')}
              </span>
              <span className={`px-2.5 py-1 rounded font-semibold ${request.entryExitManagement ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-slate-100 text-slate-500'}`}>
                {isMarathi ? 'गेट तपासणी:' : 'Gate Screening:'} {request.entryExitManagement ? (isMarathi ? 'होय' : 'Yes') : (isMarathi ? 'नाही' : 'No')}
              </span>
            </div>

            {request.additionalRequirements && (
              <div className="pt-2 text-xs">
                <span className="text-slate-400 block text-[11px]">{isMarathi ? 'अर्जदाराच्या अतिरिक्त सूचना' : 'Applicant Requirements / Notes'}</span>
                <p className="mt-1 p-3 bg-slate-50 rounded-lg border border-slate-200 text-slate-700">
                  {request.additionalRequirements}
                </p>
              </div>
            )}
          </div>

          {/* Status Management Card */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2 uppercase tracking-wider">
              {isMarathi ? 'विनंती स्थिती बदला' : 'Change Request Status'}
            </h3>

            <form onSubmit={handleStatusUpdate} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  {isMarathi ? 'लक्ष्यित स्थिती संक्रमण *' : 'Target Status Transition *'}
                </label>
                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-800 text-sm font-bold bg-white"
                >
                  <option value="PENDING">{isMarathi ? 'PENDING (प्रलंबित)' : 'PENDING'}</option>
                  <option value="UNDER_REVIEW">{isMarathi ? 'UNDER_REVIEW (पुनरावलोकन सुरू)' : 'UNDER_REVIEW'}</option>
                  <option value="APPROVED">{isMarathi ? 'APPROVED (मंजूर)' : 'APPROVED'}</option>
                  <option value="REJECTED">{isMarathi ? 'REJECTED (नाकारले)' : 'REJECTED'}</option>
                  <option value="QUOTATION_SENT">{isMarathi ? 'QUOTATION_SENT (अंदाजपत्रक पाठवले)' : 'QUOTATION_SENT'}</option>
                  <option value="PAYMENT_PENDING">{isMarathi ? 'PAYMENT_PENDING (पेमेंट बाकी)' : 'PAYMENT_PENDING'}</option>
                  <option value="CONFIRMED">{isMarathi ? 'CONFIRMED (बुकींग निश्चित)' : 'CONFIRMED'}</option>
                  <option value="COMPLETED">{isMarathi ? 'COMPLETED (कार्यक्रम संपन्न)' : 'COMPLETED (Event Concluded)'}</option>
                  <option value="CANCELLED">{isMarathi ? 'CANCELLED (रद्द केले)' : 'CANCELLED'}</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  {isMarathi ? 'अंतर्गत प्रशासकीय टीप' : 'Internal Administrative Notes'}
                </label>
                <textarea
                  rows={2}
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  placeholder={isMarathi ? 'सक्षमता, कमांडो उपलब्धता, लॉजिस्टिक इत्यादीवर टीप...' : 'Notes on feasibility, commando readiness, logistics, etc.'}
                  className="w-full p-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-800 text-sm"
                ></textarea>
              </div>

              {selectedStatus === 'REJECTED' && (
                <div>
                  <label className="block font-semibold text-red-700 mb-1">
                    {isMarathi ? 'नाकारण्याचे कारण (वापरकर्त्यास दिसेल) *' : 'Rejection Reason (Visible to user) *'}
                  </label>
                  <input
                    type="text"
                    required
                    value={rejectionReason}
                    onChange={(e) => setRejectionReason(e.target.value)}
                    placeholder={isMarathi ? 'उदा. वेळेचा अभाव, तारखेचा तिढा इत्यादी' : 'e.g. Inadequate advance notice, date clash, etc.'}
                    className="w-full p-2.5 rounded-lg border border-red-300 focus:outline-none focus:ring-2 focus:ring-red-600 text-sm"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={statusLoading}
                className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-lg shadow text-xs transition-colors flex items-center space-x-1.5 disabled:opacity-70"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{statusLoading ? (isMarathi ? 'स्थिती अद्यतनित होत आहे...' : 'Updating Status...') : (isMarathi ? 'स्थिती लागू करा' : 'Apply Status Transition')}</span>
              </button>
            </form>
          </div>

          {/* Service Estimate Creator (Dynamic Calculations) */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <div className="flex items-center space-x-2">
                <Calculator className="w-5 h-5 text-indigo-700" />
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                  {request.estimate 
                    ? (isMarathi ? 'सेवा अंदाजपत्रक सुधारा / पुन्हा पाठवा' : 'Revise / Send Service Estimate')
                    : (isMarathi ? 'सेवा अंदाजपत्रक तयार करा / पाठवा' : 'Create / Send Service Estimate')}
                </h3>
              </div>
              <span
                key={`est-badge-${request.estimate?.estimateId || 'new'}-${calculatedTotal}`}
                className="text-[11px] font-bold text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-md border border-indigo-200 shadow-2xs"
              >
                {request.estimate 
                  ? `${isMarathi ? 'सध्याचे अंदाजपत्रक:' : 'Current:'} ${request.estimate.estimateId} (₹${calculatedTotal.toLocaleString('en-IN')})`
                  : `${isMarathi ? 'थेट एकूण:' : 'Live Total:'} ₹${calculatedTotal.toLocaleString('en-IN')}`}
              </span>
            </div>

            {/* Currently Active Estimate Breakdown (Live real-time synchronized on every keystroke) */}
            <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-2 text-xs">
              <div className="flex items-center justify-between font-bold text-slate-700 border-b border-slate-200 pb-1.5">
                <div className="flex items-center space-x-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  <span>{isMarathi ? 'सध्या लागू असलेले शुल्क तपशील (थेट अपडेट)' : 'Currently Active Estimate Breakdown (Live)'}</span>
                </div>
                <span key={`est-id-${request.estimate?.estimateId || 'new'}`} className="text-[11px] font-mono text-indigo-700 font-bold">
                  {request.estimate ? request.estimate.estimateId : (isMarathi ? 'नवीन अंदाजपत्रक' : 'New Estimate')}
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] text-slate-600">
                <div>{isMarathi ? 'जवान शुल्क:' : 'Security:'} <strong key={`sec-${security}`} className="text-slate-900">₹{security.toLocaleString('en-IN')}</strong></div>
                <div>{isMarathi ? 'कालावधी:' : 'Duration:'} <strong key={`dur-${duration}`} className="text-slate-900">₹{duration.toLocaleString('en-IN')}</strong></div>
                <div>{isMarathi ? 'वाहतूक:' : 'Transport:'} <strong key={`trans-${transportation}`} className="text-slate-900">₹{transportation.toLocaleString('en-IN')}</strong></div>
                <div>
                  {isMarathi ? 'सवलत:' : 'Discount:'}{' '}
                  <strong key={`disc-${discount}`} className={discount > 0 ? 'text-emerald-700' : 'text-slate-900'}>
                    {discount > 0 ? `(-) ₹${discount.toLocaleString('en-IN')}` : '₹0'}
                  </strong>
                </div>
              </div>
              <div className="flex justify-between items-center pt-1.5 border-t border-slate-200 text-xs font-bold text-slate-900">
                <span>{isMarathi ? 'अंदाजपत्रक एकूण रक्कम:' : 'Active Total Amount:'}</span>
                <span key={`active-total-${calculatedTotal}`} className="text-sm font-black text-indigo-900">₹{calculatedTotal.toLocaleString('en-IN')}</span>
              </div>
            </div>

            <p className="text-xs text-slate-500">
              {isMarathi
                ? 'खालील प्रत्येक रकान्यात रक्कम भरा. भरलेली रक्कम थेट बेरीज होऊन अचूक एकूण रक्कम तात्काळ दिसेल.'
                : 'Enter values for each charge below. Every value entered is dynamically calculated, updating the exact estimate total immediately in real time.'}
            </p>

            <form onSubmit={handleCreateEstimate} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    {isMarathi ? 'सुरक्षा जवान शुल्क (₹) *' : 'Security Personnel Charges (₹) *'}
                  </label>
                  <input
                    type="number"
                    min={0}
                    step="any"
                    required
                    placeholder="0"
                    value={estimateForm.securityCharges}
                    onChange={(e) => handleChargeChange('securityCharges', e.target.value)}
                    className="w-full p-2 rounded-lg border border-slate-300 text-sm font-bold focus:ring-2 focus:ring-indigo-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    {isMarathi ? 'कालावधी / पाळी शुल्क (₹)' : 'Duration / Shift Charges (₹)'}
                  </label>
                  <input
                    type="number"
                    min={0}
                    step="any"
                    placeholder="0"
                    value={estimateForm.durationCharges}
                    onChange={(e) => handleChargeChange('durationCharges', e.target.value)}
                    className="w-full p-2 rounded-lg border border-slate-300 text-sm font-bold focus:ring-2 focus:ring-indigo-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    {isMarathi ? 'वाहतूक खर्च (₹)' : 'Transportation Charges (₹)'}
                  </label>
                  <input
                    type="number"
                    min={0}
                    step="any"
                    placeholder="0"
                    value={estimateForm.transportationCharges}
                    onChange={(e) => handleChargeChange('transportationCharges', e.target.value)}
                    className="w-full p-2 rounded-lg border border-slate-300 text-sm font-bold focus:ring-2 focus:ring-indigo-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    {isMarathi ? 'सवलत (₹) (-)' : 'Applicable Discount (₹) (-)'}
                  </label>
                  <input
                    type="number"
                    min={0}
                    step="any"
                    placeholder="0"
                    value={estimateForm.discount}
                    onChange={(e) => handleChargeChange('discount', e.target.value)}
                    className="w-full p-2 rounded-lg border border-slate-300 text-sm font-bold text-emerald-700 focus:ring-2 focus:ring-indigo-600 focus:outline-none"
                  />
                </div>
              </div>

              {/* Real-time Dynamic Final Total Box */}
              <div className="p-4 bg-indigo-50 border border-indigo-200 rounded-xl flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-bold text-indigo-900 uppercase block">
                    {isMarathi ? 'अंदाजपत्रक अंतिम एकूण रक्कम' : 'Final Service Estimate Total'}
                  </span>
                  <span className="text-[10px] text-indigo-700">
                    {isMarathi ? 'जवान शुल्क + कालावधी / पाळी + वाहतूक - सवलत' : 'Security Personnel + Duration / Shift + Transportation - Discount'}
                  </span>
                </div>
                <span key={`final-total-${calculatedTotal}`} className="text-2xl font-black text-indigo-950">
                  ₹{calculatedTotal.toLocaleString('en-IN')}
                </span>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  {isMarathi ? 'अंदाजपत्रक वैधता (दिवस)' : 'Estimate Validity (Days)'}
                </label>
                <input
                  type="number"
                  min={1}
                  max={30}
                  value={estimateForm.validDays}
                  onChange={(e) => setEstimateForm({ ...estimateForm, validDays: e.target.value })}
                  className="w-32 p-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  {isMarathi ? 'अंदाजपत्रक टीप / अटी' : 'Estimate Notes / Instructions'}
                </label>
                <textarea
                  rows={2}
                  value={estimateForm.notes}
                  onChange={(e) => setEstimateForm({ ...estimateForm, notes: e.target.value })}
                  className="w-full p-2.5 rounded-lg border border-slate-300 text-sm"
                ></textarea>
              </div>

              <button
                type="submit"
                disabled={estimateLoading}
                className="w-full py-3 bg-indigo-700 hover:bg-indigo-600 text-white font-bold rounded-lg shadow text-xs transition-colors flex items-center justify-center space-x-1.5 disabled:opacity-70"
              >
                <Send className="w-3.5 h-3.5" />
                <span key={`send-btn-${estimateLoading}-${calculatedTotal}`}>
                  {estimateLoading ? (isMarathi ? 'तयार करून पाठवले जात आहे...' : 'Generating & Sending...') : (isMarathi ? `अधिकृत अंदाजपत्रक पाठवा (₹${calculatedTotal.toLocaleString('en-IN')})` : `Send Official Estimate (₹${calculatedTotal.toLocaleString('en-IN')})`)}
                </span>
              </button>
            </form>
          </div>

        </div>

        {/* Right Column: Chronological Request Activity Timeline */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
            <div className="flex items-center space-x-2 border-b border-slate-100 pb-3">
              <Clock3 className="w-5 h-5 text-red-700" />
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                {isMarathi ? 'विनंती क्रियाकलाप कालक्रम' : 'Request Activity Timeline'}
              </h3>
            </div>

            <div className="relative pl-6 space-y-6 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
              {activities.length === 0 ? (
                <p className="text-xs text-slate-400">{isMarathi ? 'कोणतीही नोंद उपलब्ध नाही.' : 'No events recorded yet.'}</p>
              ) : (
                activities.map((act) => (
                  <div key={act._id} className="relative group">
                    <span className="absolute -left-[29px] top-0.5 w-4 h-4 rounded-full bg-slate-900 border-2 border-white shadow-sm flex items-center justify-center">
                      <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span>
                    </span>

                    <div className="space-y-0.5">
                      <div className="flex items-center justify-between">
                        <h4 className="text-xs font-bold text-slate-900">
                          {act.title}
                        </h4>
                        <span className="text-[10px] text-slate-400">
                          {new Date(act.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {act.description}
                      </p>
                      <span className="text-[10px] text-slate-400 block pt-0.5 font-mono">
                        {new Date(act.createdAt).toLocaleDateString()} • {act.role}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>

          </div>

          {/* User Acceptance / Rejection Status if estimate exists */}
          {request.estimate && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                {isMarathi ? 'वापरकर्ता अंदाजपत्रक प्रतिसाद' : 'User Estimate Response'}
              </h4>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-1">
                <div className="flex justify-between font-bold">
                  <span>{isMarathi ? 'अंदाजपत्रक स्थिती:' : 'Estimate Status:'}</span>
                  <span key={`est-status-${request.estimate.status}`} className={request.estimate.status === 'ACCEPTED' ? 'text-emerald-700' : request.estimate.status === 'REJECTED' ? 'text-red-700' : 'text-slate-700'}>
                    {request.estimate.status}
                  </span>
                </div>
                {request.estimate.rejectionReason && (
                  <p className="text-red-600 font-medium">
                    {isMarathi ? 'कारण:' : 'Reason:'} {request.estimate.rejectionReason}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Payment Info if paid */}
          {request.payment && (
            <div className="bg-white rounded-2xl border border-emerald-200 p-6 shadow-sm space-y-3">
              <div className="flex items-center space-x-2 text-emerald-800">
                <ShieldCheck className="w-5 h-5 text-emerald-600" />
                <h4 className="text-xs font-bold uppercase tracking-wider">
                  {isMarathi ? 'पेमेंट पुष्टी झाली' : 'Payment Confirmed'}
                </h4>
              </div>
              <div className="p-3 bg-emerald-50 rounded-xl text-xs space-y-1 text-slate-800">
                <p><strong>{isMarathi ? 'पेमेंट क्र:' : 'Payment ID:'}</strong> {request.payment.paymentId}</p>
                <p><strong>{isMarathi ? 'रक्कम:' : 'Amount:'}</strong> ₹{request.payment.amount?.toLocaleString('en-IN')}</p>
                <p><strong>{isMarathi ? 'स्थिती:' : 'Status:'}</strong> {request.payment.status}</p>
              </div>
            </div>
          )}

        </div>

      </div>

    </div>
  );
};

export default AdminRequestDetails;
