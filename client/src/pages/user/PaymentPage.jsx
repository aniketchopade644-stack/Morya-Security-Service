import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import { requestService, paymentService } from '../../services/api';
import { 
  ShieldCheck, 
  Lock, 
  AlertCircle, 
  CheckCircle2, 
  ArrowLeft,
  Calendar,
  MapPin,
  HelpCircle,
  Smartphone,
  AlertTriangle,
  Receipt,
  QrCode,
  Info,
  Check,
  Copy,
  ExternalLink,
  Phone,
  Clock
} from 'lucide-react';

const PaymentPage = () => {
  const { requestId } = useParams();
  const { user } = useAuth();
  const { t, i18n } = useTranslation();
  const isMarathi = i18n.language === 'mr';
  const navigate = useNavigate();

  const [request, setRequest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submittingIntent, setSubmittingIntent] = useState(false);
  const [error, setError] = useState('');
  
  // Payment initiation payload from backend
  const [paymentData, setPaymentData] = useState(null);
  
  const [copiedVpa, setCopiedVpa] = useState(false);
  const [staticImageError, setStaticImageError] = useState(false);

  useEffect(() => {
    const fetchOrderAndInitiate = async () => {
      setLoading(true);
      setError('');
      try {
        // 1. Fetch request details
        const res = await requestService.getById(requestId);
        if (!res.data?.success || !res.data.request) {
          setError(res.data?.message || (isMarathi ? 'विनंती तपशील मिळवण्यात अयशस्वी.' : 'Failed to retrieve request details.'));
          setLoading(false);
          return;
        }

        const reqData = res.data.request;
        setRequest(reqData);

        const est = reqData.estimate;
        // Validation: Must be PAYMENT_PENDING and estimate must be ACCEPTED
        if (reqData.status === 'PAYMENT_PENDING' && est?.status === 'ACCEPTED') {
          // 2. Authoritatively initiate payment on backend
          // Strictly derives amount exclusively from the accepted estimate in MongoDB
          const initRes = await paymentService.initiate(reqData._id);
          if (initRes.data?.success) {
            setPaymentData(initRes.data);
          } else {
            setError(initRes.data?.message || (isMarathi ? 'पेमेंट संदर्भ तयार करण्यात अयशस्वी.' : 'Failed to initialize payment reference.'));
          }
        }
      } catch (err) {
        console.error('Payment initialization error:', err);
        setError(err.response?.data?.message || (isMarathi ? 'पेमेंट सारांश लोड करण्यात अयशस्वी.' : 'Failed to load payment summary.'));
      } finally {
        setLoading(false);
      }
    };

    fetchOrderAndInitiate();
  }, [requestId, isMarathi]);

  const est = request?.estimate;
  const isPaymentAllowed = request?.status === 'PAYMENT_PENDING' && est?.status === 'ACCEPTED';

  const handleCopyVpa = (vpa) => {
    if (vpa) {
      navigator.clipboard.writeText(vpa);
      setCopiedVpa(true);
      setTimeout(() => setCopiedVpa(false), 2500);
    }
  };

  const handleConfirmPaid = async () => {
    if (!paymentData?.paymentRecordId) {
      setError(
        isMarathi
          ? 'पेमेंट रेकॉर्ड उपलब्ध नाही. कृपया पृष्ठ रीफ्रेश करा.'
          : 'Payment record reference is missing. Please refresh the page.'
      );
      return;
    }

    setSubmittingIntent(true);
    setError('');

    try {
      // POST /api/payments/confirm-intent
      // Records user's confirmation intent. CRITICAL: Payment status remains PENDING.
      const res = await paymentService.confirmIntent({
        paymentRecordId: paymentData.paymentRecordId,
        userSubmittedReference: '',
        notes: `Customer confirmed payment via PhonePe/UPI QR at ${new Date().toISOString()}`
      });

      if (res.data?.success) {
        // Navigate to dedicated pending verification screen
        navigate('/dashboard/payment-pending', {
          state: {
            payment: res.data.payment,
            request: res.data.request || request
          }
        });
      } else {
        setError(res.data?.message || (isMarathi ? 'पेमेंट पुष्टीकरण सबमिट करण्यात अयशस्वी.' : 'Failed to submit payment confirmation.'));
      }
    } catch (err) {
      console.error('Confirm intent error:', err);
      setError(err.response?.data?.message || (isMarathi ? 'पेमेंट पुष्टीकरण नोंदवण्यात त्रुटी.' : 'Error recording payment confirmation.'));
    } finally {
      setSubmittingIntent(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-20">
        <div className="w-10 h-10 border-4 border-brand-900 border-t-accent-600 rounded-full animate-spin mx-auto"></div>
        <p className="text-xs text-slate-500 font-medium mt-3">
          {isMarathi ? 'पेमेंट सारांश आणि PhonePe QR कोड लोड होत आहे...' : 'Loading locked estimate & PhonePe QR...'}
        </p>
      </div>
    );
  }

  if (error && !request) {
    return (
      <div className="bg-white rounded-2xl border border-red-200 p-8 text-center space-y-4 max-w-xl mx-auto my-8">
        <AlertCircle className="w-12 h-12 text-red-600 mx-auto" />
        <h2 className="text-lg font-bold text-slate-900">
          {isMarathi ? 'पेमेंट ऑर्डर त्रुटी' : 'Payment Order Error'}
        </h2>
        <p className="text-xs text-slate-600">{error || 'Unable to load payment details.'}</p>
        <Link to="/dashboard/requests" className="inline-flex items-center px-4 py-2 bg-brand-900 text-white text-xs font-bold rounded-xl">
          <ArrowLeft className="w-3.5 h-3.5 mr-1" />
          {isMarathi ? 'माझ्या विनंत्यांकडे परत' : 'Back to My Requests'}
        </Link>
      </div>
    );
  }

  const payableAmount = paymentData?.amount || est?.total || 0;
  const recipient = {
    name: 'Omkar Namdeo Vidhate',
    vpa: paymentData?.recipient?.vpa || '8766895605@ybl',
    mobile: '9511296374',
    region: 'Solapur / Pandharpur / Ropale'
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      
      {/* Back Link to My Requests */}
      <Link
        to="/dashboard/requests"
        className="inline-flex items-center text-xs font-bold text-slate-600 hover:text-slate-900 transition-colors"
      >
        <ArrowLeft className="w-4 h-4 mr-1.5" />
        {isMarathi ? 'माझ्या विनंत्यांकडे परत' : 'Back to My Requests'}
      </Link>

      {/* Main Payment Card */}
      <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-md overflow-hidden">
        
        {/* Header */}
        <div className="p-6 sm:p-8 bg-gradient-to-r from-purple-950 via-slate-900 to-slate-900 text-white flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[11px] uppercase tracking-wider text-purple-300 font-bold flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              {isMarathi ? 'थेट UPI पेमेंट • सुरक्षित ऑनलाइन पेमेंट' : 'Direct UPI Payment • Secure Online Payment'}
            </span>
            <h1 className="text-2xl font-black">
              {isMarathi ? 'पेमेंट पूर्ण करा' : 'Complete Your Payment'}
            </h1>
            <p className="text-xs text-slate-300">
              {isMarathi ? 'मोर्या सिक्युरिटी सर्व्हिसेस' : 'Morya Security Services – Digital Security Platform'}
            </p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-purple-900/60 border border-purple-700/60 flex items-center justify-center text-purple-200">
            <QrCode className="w-6 h-6" />
          </div>
        </div>

        {/* Content Body */}
        <div className="p-6 sm:p-8 space-y-6">

          {/* Validation Notice if not allowed */}
          {!isPaymentAllowed && (
            <div className="p-4 bg-amber-50 border-2 border-amber-300 rounded-xl space-y-2">
              <div className="flex items-center space-x-2 text-amber-900 font-bold text-xs">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                <span>
                  {isMarathi ? 'सध्या पेमेंट उपलब्ध नाही' : 'Payment Not Currently Available'}
                </span>
              </div>
              <p className="text-xs text-amber-800">
                {isMarathi ? 'पेमेंट फक्त खालील अटींवर उपलब्ध असते:' : 'Payment is available only when:'}
                <br />
                <strong>1. {isMarathi ? 'विनंती स्थिती' : 'Request Status'} = PAYMENT_PENDING</strong> (Current: {request?.status})
                <br />
                <strong>2. {isMarathi ? 'सेवा अंदाजपत्रक' : 'Service Estimate'} = ACCEPTED</strong> (Current: {est?.status || 'None'})
              </p>
              {est && est.status === 'SENT' && (
                <div className="pt-1">
                  <Link
                    to={`/dashboard/estimates/${est._id}`}
                    className="inline-flex items-center text-xs font-bold text-amber-900 underline"
                  >
                    {isMarathi
                      ? 'प्रथम सेवा अंदाजपत्रक स्वीकारण्यासाठी येथे क्लिक करा →'
                      : 'Click here to review and ACCEPT the Service Estimate first →'}
                  </Link>
                </div>
              )}
            </div>
          )}

          {error && isPaymentAllowed && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Order Details Grid */}
          <div className="bg-slate-50 rounded-xl p-4 border border-[#E2E8F0] grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3.5 text-xs">
            <div>
              <span className="text-slate-400 block text-[11px] font-medium">
                {isMarathi ? 'विनंती आयडी' : 'Request ID'}
              </span>
              <span className="font-mono font-bold text-brand-900">{request?.requestId}</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[11px] font-medium">
                {isMarathi ? 'अंदाजपत्रक आयडी' : 'Estimate ID'}
              </span>
              <span className="font-mono font-bold text-brand-900">{est?.estimateId || 'N/A'}</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[11px] font-medium">
                {isMarathi ? 'पेमेंट संदर्भ' : 'Payment Reference ID'}
              </span>
              <span className="font-mono font-bold text-purple-900">{paymentData?.paymentId || 'Generating...'}</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[11px] font-medium">
                {isMarathi ? 'पेमेंट स्थिती' : 'Payment Status'}
              </span>
              <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-bold bg-amber-100 text-amber-800 border border-amber-300">
                <Clock className="w-3 h-3 mr-1 text-amber-600" />
                {paymentData?.status || 'PENDING'}
              </span>
            </div>
            <div>
              <span className="text-slate-400 block text-[11px] font-medium">
                {isMarathi ? 'सेवा' : 'Service'}
              </span>
              <span className="font-bold text-slate-800">{request?.serviceName}</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[11px] font-medium">
                {isMarathi ? 'कार्यक्रम / प्रसंग' : 'Event Name'}
              </span>
              <span className="font-bold text-slate-800">{request?.eventName}</span>
            </div>
            <div className="sm:col-span-2">
              <span className="text-slate-400 block text-[11px] font-medium">
                {isMarathi ? 'तारीख व ठिकाण' : 'Event Date & Location'}
              </span>
              <span className="font-bold text-slate-800">
                {request?.eventDate ? new Date(request.eventDate).toLocaleDateString() : 'N/A'}
                {request?.eventLocation ? ` • ${request.eventLocation}` : ''}
              </span>
            </div>
          </div>

          {/* Itemized Estimate Breakdown */}
          {est && (
            <div className="space-y-2.5 text-xs border-b border-[#E2E8F0] pb-5">
              <h3 className="font-bold text-slate-900 uppercase tracking-wider text-[11px]">
                {isMarathi ? 'तपशीलवार शुल्क सारांश' : 'Itemized Estimate Breakdown'}
              </h3>
              
              <div className="flex justify-between text-slate-600 py-1">
                <span>{isMarathi ? 'सुरक्षा रक्षक शुल्क:' : 'Security Charges:'}</span>
                <span className="font-semibold text-slate-900">
                  ₹{(est.securityCharges || 0).toLocaleString('en-IN')}
                </span>
              </div>
              
              <div className="flex justify-between text-slate-600 py-1">
                <span>{isMarathi ? 'कालावधी शुल्क:' : 'Duration Charges:'}</span>
                <span className="font-semibold text-slate-900">
                  ₹{(est.durationCharges || 0).toLocaleString('en-IN')}
                </span>
              </div>

              <div className="flex justify-between text-slate-600 py-1">
                <span>{isMarathi ? 'वाहतूक खर्च:' : 'Transportation Charges:'}</span>
                <span className="font-semibold text-slate-900">
                  ₹{(est.transportationCharges || 0).toLocaleString('en-IN')}
                </span>
              </div>

              <div className="flex justify-between text-slate-600 py-1">
                <span>{isMarathi ? 'अतिरिक्त रसद व व्यवस्था:' : 'Additional Charges:'}</span>
                <span className="font-semibold text-slate-900">
                  ₹{(est.additionalCharges || 0).toLocaleString('en-IN')}
                </span>
              </div>

              <div className="flex justify-between text-slate-600 py-1">
                <span>{isMarathi ? 'कर / GST:' : 'Tax / GST:'}</span>
                <span className="font-semibold text-slate-900">
                  ₹{(est.tax || 0).toLocaleString('en-IN')}
                </span>
              </div>

              {(est.discount > 0) && (
                <div className="flex justify-between text-emerald-700 font-medium py-1">
                  <span>{isMarathi ? 'सूट (Discount):' : 'Discount:'}</span>
                  <span className="font-bold">(-) ₹{est.discount.toLocaleString('en-IN')}</span>
                </div>
              )}
            </div>
          )}

          {/* DYNAMIC LOCKED FINAL TOTAL (Strictly from MongoDB - No Editing Allowed) */}
          <div className="bg-[#F3F6FA] p-5 rounded-xl border border-[#E2E8F0] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-2xs">
            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                <span className="text-xs uppercase font-bold text-[#142B4A] block">
                  {isMarathi ? 'अंतिम देय रक्कम (स्वीकृत अंदाजपत्रकावरून)' : 'Final Payable Amount (From Accepted Estimate)'}
                </span>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-200 text-[#142B4A] uppercase">
                  Locked
                </span>
              </div>
              <p className="text-[11px] text-[#64748B]">
                {isMarathi 
                  ? `स्वीकृत अंदाजपत्रक (${est?.estimateId}) वरून स्वयंचलितपणे निश्चित केली आहे.` 
                  : `Amount is authoritatively locked from accepted estimate (${est?.estimateId}).`}
              </p>
            </div>
            <div className="text-left sm:text-right">
              <span className="text-3xl font-extrabold text-[#142B4A] block tracking-tight">
                ₹{payableAmount.toLocaleString('en-IN')}
              </span>
              <span className="text-[10px] text-[#64748B] font-semibold uppercase tracking-wider">
                {isMarathi ? 'अचूक देय रक्कम' : 'Fixed Exact Total'}
              </span>
            </div>
          </div>

          {/* ══════════════════════════════════════════════════════════════════
              STATIC QR PAYMENT SECTION (Omkar Namdeo Vidhate)
          ══════════════════════════════════════════════════════════════════ */}
          {isPaymentAllowed && (
            <div className="border border-[#E2E8F0] rounded-xl p-6 sm:p-8 bg-white shadow-2xs space-y-6">
              
              {/* Header */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-[#E2E8F0] pb-4">
                <div>
                  <h2 className="text-base sm:text-lg font-bold text-[#142B4A] flex items-center gap-2">
                    <QrCode className="w-5 h-5 text-[#142B4A]" />
                    {isMarathi ? 'UPI QR कोड पेमेंट' : 'UPI QR Code Payment'}
                  </h2>
                  <p className="text-xs text-[#64748B]">
                    {isMarathi 
                      ? 'PhonePe, Google Pay, Paytm किंवा कोणत्याही UPI ॲपद्वारे स्कॅन करा' 
                      : 'Scan using PhonePe, Google Pay, Paytm, BHIM, or any UPI app'}
                  </p>
                </div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#F3F6FA] border border-[#E2E8F0] rounded-lg text-[#142B4A] text-xs font-bold">
                  <ShieldCheck className="w-4 h-4 text-[#F2A541]" />
                  <span>{isMarathi ? 'अधिकृत PhonePe QR' : 'Official PhonePe QR'}</span>
                </div>
              </div>

              {/* QR Code Container & Recipient Details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                
                {/* QR Display Card */}
                <div className="flex flex-col items-center justify-center p-6 bg-[#F3F6FA] rounded-xl border border-[#E2E8F0]">
                  <div className="relative p-3 bg-white rounded-xl shadow-xs border border-[#E2E8F0] flex flex-col items-center">
                    {!staticImageError ? (
                      <img
                        src="/phonepay-qr.jpeg"
                        alt="PhonePe QR - Omkar Namdeo Vidhate"
                        className="w-56 h-auto max-h-72 object-contain rounded-lg mx-auto"
                        onError={() => setStaticImageError(true)}
                      />
                    ) : (
                      <img
                        src="/images/phonepe-qr.png"
                        alt="PhonePe QR - Omkar Namdeo Vidhate"
                        className="w-56 h-auto max-h-72 object-contain rounded-lg mx-auto"
                      />
                    )}

                  </div>

                  {/* Direct Mobile UPI Link Button */}
                  {paymentData?.upiUri && (
                    <div className="mt-3 w-full max-w-xs">
                      <a
                        href={paymentData.upiUri}
                        className="w-full py-2 px-3 bg-white hover:bg-slate-100 text-[#142B4A] font-bold text-xs rounded-lg transition-colors flex items-center justify-center gap-1.5 border border-slate-300 shadow-2xs"
                      >
                        <Smartphone className="w-3.5 h-3.5 text-[#142B4A]" />
                        <span>{isMarathi ? 'मोबाईल UPI ॲपमध्ये थेट उघडा' : 'Open in PhonePe / UPI App'}</span>
                        <ExternalLink className="w-3 h-3 text-[#64748B] ml-1" />
                      </a>
                    </div>
                  )}

                  <div className="mt-2 text-center">
                    <span className="text-[11px] text-slate-500 block">
                      {isMarathi ? 'निश्चित देय रक्कम:' : 'Locked Payable Total:'}
                    </span>
                    <span className="text-xl font-black text-slate-900">
                      ₹{payableAmount.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>

                {/* Recipient Details & Verification Notice */}
                <div className="space-y-4 text-xs">
                  
                  {/* Recipient Verification Details */}
                  <div className="bg-purple-50/70 border border-purple-200 rounded-xl p-4 space-y-2">
                    <h3 className="font-bold text-purple-950 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-purple-700" />
                      {isMarathi ? 'प्राप्तकर्ता तपशील (पडताळणी करा)' : 'Verified Recipient Details'}
                    </h3>
                    
                    <div className="space-y-1.5 text-slate-700">
                      <p>
                        <span className="text-slate-500">{isMarathi ? 'व्यवसाय / प्राप्तकर्ता नाव:' : 'Beneficiary Name:'}</span>{' '}
                        <strong className="text-slate-900 font-bold text-sm block sm:inline">{recipient.name}</strong>
                      </p>
                      <p>
                        <span className="text-slate-500">{isMarathi ? 'हेल्पलाईन संपर्क:' : 'Support Contact:'}</span>{' '}
                        <strong className="text-slate-900">{recipient.mobile}</strong>
                      </p>
                      <p className="flex items-center justify-between">
                        <span>
                          <span className="text-slate-500">UPI ID / VPA:</span>{' '}
                          <strong className="font-mono text-purple-900">{recipient.vpa}</strong>
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopyVpa(recipient.vpa)}
                          className="px-2 py-0.5 text-[10px] font-bold bg-white text-purple-800 border border-purple-300 rounded hover:bg-purple-100 flex items-center gap-1"
                        >
                          {copiedVpa ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                          {copiedVpa ? (isMarathi ? 'कॉपी झाले' : 'Copied') : (isMarathi ? 'कॉपी करा' : 'Copy')}
                        </button>
                      </p>
                      <p className="text-[10px] text-slate-500">
                        {isMarathi ? 'सेवा कार्यक्षेत्र:' : 'Operational Region:'} {recipient.region}
                      </p>
                    </div>
                  </div>

                </div>

              </div>

              {/* ══════════════════════════════════════════════════════════════════
                  POST-PAYMENT CONFIRMATION BUTTON (No UTR input field, no billing fields)
              ══════════════════════════════════════════════════════════════════ */}
              <div className="border-t border-[#E2E8F0] pt-6 space-y-4">
                
                {/* THE MANDATORY "I Have Paid" BUTTON */}
                <button
                  type="button"
                  onClick={handleConfirmPaid}
                  disabled={submittingIntent || !isPaymentAllowed}
                  className="w-full py-3.5 bg-[#142B4A] hover:bg-[#2457A7] disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-bold text-base rounded-lg shadow-2xs transition-all flex items-center justify-center space-x-2"
                >
                  <CheckCircle2 className="w-5 h-5 text-emerald-300" />
                  <span>
                    {submittingIntent
                      ? (isMarathi ? 'नोंद केली जात आहे...' : 'Recording Confirmation...')
                      : (isMarathi ? 'मी पेमेंट केले आहे (I Have Paid)' : 'I Have Paid / मी पेमेंट केले आहे')}
                  </span>
                </button>

                <p className="text-[10px] text-center text-slate-500">
                  {isMarathi
                    ? 'टीप: "मी पेमेंट केले आहे" वर क्लिक केल्यावर पेमेंट प्रलंबित (PENDING) राहील. प्रशासकीय पडताळणीनंतरच बुकिंग निश्चित (CONFIRMED) होईल.'
                    : 'Security Rule: Clicking "I Have Paid" records your intent. Payment remains PENDING until verified by administration against bank statement credits.'}
                </p>

              </div>

            </div>
          )}

          {/* Footer Security Note */}
          <div className="p-3 bg-slate-50 rounded-lg border border-[#E2E8F0] text-center space-y-1">
            <div className="flex items-center justify-center text-[11px] font-semibold text-slate-600 space-x-1">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>
                {isMarathi
                  ? 'अधिकृत बँक खात्यात थेट सुरक्षित हस्तांतरण.'
                  : 'Direct secure bank deposit via PhonePe UPI. UPI PINs are never requested by our website.'}
              </span>
            </div>
            <p className="text-[10px] text-slate-500">
              {isMarathi
                ? 'कोणत्याही मदतीसाठी संपर्क: ८७६६८९५६०५'
                : 'For verification queries, contact Morya Security Treasury Support: 8766895605'}
            </p>
          </div>

        </div>

      </div>

    </div>
  );
};

export default PaymentPage;
