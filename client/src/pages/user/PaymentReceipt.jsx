import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { paymentService } from '../../services/api';
import {
  ShieldCheck,
  Printer,
  ArrowLeft,
  CheckCircle2,
  Calendar,
  MapPin,
  User,
  Phone,
  Mail,
  CreditCard,
  FileText,
  AlertCircle
} from 'lucide-react';

const PaymentReceipt = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const isMarathi = i18n.language === 'mr';

  const [payment, setPayment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchReceipt = async () => {
      try {
        const res = await paymentService.getById(id);
        if (res.data?.success) {
          setPayment(res.data.payment);
        } else {
          setError(res.data?.message || 'Receipt could not be retrieved.');
        }
      } catch (err) {
        console.error('Fetch receipt error:', err);
        setError(err.response?.data?.message || 'Failed to load official receipt.');
      } finally {
        setLoading(false);
      }
    };

    fetchReceipt();
  }, [id]);

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center space-y-3">
        <div className="w-10 h-10 border-4 border-brand-900 border-t-accent-600 rounded-full animate-spin"></div>
        <p className="text-xs text-slate-500 font-medium">Loading official tax receipt...</p>
      </div>
    );
  }

  if (error || !payment) {
    return (
      <div className="max-w-xl mx-auto py-12 px-4">
        <div className="bg-white rounded-2xl border border-red-200 p-8 text-center space-y-4 shadow-sm">
          <AlertCircle className="w-12 h-12 text-red-600 mx-auto" />
          <h2 className="text-lg font-bold text-slate-900">Receipt Not Available</h2>
          <p className="text-xs text-slate-600">{error || 'Unable to locate receipt record.'}</p>
          <div className="pt-2">
            <Link
              to="/dashboard/payments"
              className="inline-flex items-center px-4 py-2 bg-[#142B4A] text-white text-xs font-bold rounded-lg hover:bg-[#142B4A]"
            >
              <ArrowLeft className="w-4 h-4 mr-1.5" />
              Return to Payments
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const req = payment.request || {};
  const est = payment.estimate || {};
  const user = payment.user || {};

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-12">
      {/* Top action bar (hidden on print) */}
      <div className="flex items-center justify-between print:hidden">
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center text-xs font-bold text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="w-4 h-4 mr-1" />
          Back
        </button>

        <div className="flex items-center space-x-2">
          <button
            onClick={handlePrint}
            className="inline-flex items-center px-4 py-2 bg-[#142B4A] hover:bg-[#142B4A] text-white font-bold text-xs rounded-xl shadow transition-colors"
          >
            <Printer className="w-4 h-4 mr-1.5" />
            Print / Save PDF
          </button>
        </div>
      </div>

      {/* Official Receipt Card */}
      <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-lg p-6 sm:p-10 space-y-8 text-slate-800 print:border-none print:shadow-none print:p-0">
        
        {/* Letterhead */}
        <div className="border-b-2 border-brand-900 pb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <span className="w-8 h-8 rounded-lg bg-[#142B4A] text-[#F2A541] flex items-center justify-center font-black text-sm">
                M
              </span>
              <h1 className="text-xl sm:text-2xl font-black text-[#142B4A] tracking-tight">
                {isMarathi ? 'मोरया सिक्युरिटी सर्व्हिसेस' : 'MORYA SECURITY SERVICES'}
              </h1>
            </div>
            <p className="text-xs font-bold text-[#F2A541] tracking-wide uppercase">
              {isMarathi ? 'डिजिटल सुरक्षा व बंदोबस्त सेवा व्यासपीठ' : 'Digital Security & Bandobast Platform'}
            </p>
            <p className="text-[11px] text-slate-500">
              HQ: Solapur / Pandharpur / Ropale • Maharashtra, India
            </p>
            <p className="text-[11px] text-slate-500">
              Helpline: +91 8766895605 / +91 9511296374 • support@moryasecurity.in
            </p>
          </div>

          <div className="text-left sm:text-right space-y-1 border-t sm:border-t-0 pt-3 sm:pt-0 border-[#E2E8F0]">
            <span className="inline-block px-3 py-1 bg-emerald-100 text-emerald-800 text-[11px] font-black rounded uppercase tracking-wider border border-emerald-200">
              Payment Receipt & Tax Invoice
            </span>
            <p className="text-xs font-mono font-bold text-[#142B4A] mt-1">
              Receipt No: {payment.paymentId}
            </p>
            <p className="text-[11px] text-slate-500">
              Date: {new Date(payment.paidAt || payment.createdAt).toLocaleString('en-IN')}
            </p>
          </div>
        </div>

        {/* Status Callout */}
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-bold text-emerald-900 uppercase tracking-wide">
                Payment Status: {payment.status}
              </p>
              <p className="text-[11px] text-emerald-700">
                Booking has been officially verified and CONFIRMED.
              </p>
            </div>
          </div>
          <span className="font-mono text-xs font-black text-emerald-900 bg-white px-3 py-1.5 rounded-lg border border-emerald-300">
            Ref: {payment.gatewayPaymentReference || payment.userSubmittedReference || payment.razorpayPaymentId || payment.paymentId}
          </span>
        </div>

        {/* Two Columns: Customer & Event Info */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs">
          
          {/* Customer Details */}
          <div className="bg-[#F3F6FA] p-4 rounded-xl border border-[#E2E8F0] space-y-2">
            <h3 className="font-bold text-slate-900 uppercase text-[11px] tracking-wider flex items-center">
              <User className="w-3.5 h-3.5 mr-1 text-slate-500" />
              Billed To (Applicant)
            </h3>
            <p className="font-bold text-slate-800 text-sm">{user.name || req.fullName || 'N/A'}</p>
            <p className="text-slate-600 flex items-center">
              <Phone className="w-3 h-3 mr-1 text-slate-400" />
              {user.mobile || req.mobile}
            </p>
            <p className="text-slate-600 flex items-center">
              <Mail className="w-3 h-3 mr-1 text-slate-400" />
              {user.email || req.email}
            </p>
            <p className="text-slate-600 flex items-start">
              <MapPin className="w-3 h-3 mr-1 text-slate-400 mt-0.5 shrink-0" />
              <span>{user.address || req.address || 'Maharashtra, India'}</span>
            </p>
          </div>

          {/* Service & Event Details */}
          <div className="bg-[#F3F6FA] p-4 rounded-xl border border-[#E2E8F0] space-y-2">
            <h3 className="font-bold text-slate-900 uppercase text-[11px] tracking-wider flex items-center">
              <FileText className="w-3.5 h-3.5 mr-1 text-slate-500" />
              Booking & Event Details
            </h3>
            <div className="space-y-1">
              <p className="text-slate-600">
                <span className="text-slate-400">Request ID:</span>{' '}
                <strong className="text-[#142B4A]">{req.requestId || 'N/A'}</strong>
              </p>
              <p className="text-slate-600">
                <span className="text-slate-400">Service:</span>{' '}
                <strong className="text-slate-800">{req.serviceName || 'Security Deployment'}</strong>
              </p>
              <p className="text-slate-600">
                <span className="text-slate-400">Event:</span>{' '}
                <strong className="text-slate-800">{req.eventName || 'N/A'}</strong>
              </p>
              <p className="text-slate-600">
                <span className="text-slate-400">Event Date:</span>{' '}
                <strong className="text-slate-800">
                  {req.eventDate ? new Date(req.eventDate).toLocaleDateString() : 'N/A'}
                </strong>
              </p>
              <p className="text-slate-600">
                <span className="text-slate-400">Deployment Location:</span>{' '}
                <strong className="text-slate-800">{req.eventLocation || 'Solapur Region'}</strong>
              </p>
            </div>
          </div>

        </div>

        {/* Itemized Charges Table */}
        <div className="space-y-3">
          <h3 className="font-bold text-slate-900 uppercase text-[11px] tracking-wider">
            Itemized Service Charges ({est.estimateId || 'Estimate Breakdown'})
          </h3>

          <div className="border border-[#E2E8F0] rounded-xl overflow-hidden">
            <table className="w-full text-xs">
              <thead className="bg-slate-100 text-slate-700 uppercase font-bold text-[10px]">
                <tr>
                  <th className="py-2.5 px-4 text-left">Description</th>
                  <th className="py-2.5 px-4 text-right">Amount (INR)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr>
                  <td className="py-2.5 px-4 text-slate-700">Security Personnel Charges</td>
                  <td className="py-2.5 px-4 text-right font-medium">
                    ₹{(est.securityCharges || 0).toLocaleString('en-IN')}
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 px-4 text-slate-700">Duration & Shift Charges</td>
                  <td className="py-2.5 px-4 text-right font-medium">
                    ₹{(est.durationCharges || 0).toLocaleString('en-IN')}
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 px-4 text-slate-700">Transportation & Fleet Logistics</td>
                  <td className="py-2.5 px-4 text-right font-medium">
                    ₹{(est.transportationCharges || 0).toLocaleString('en-IN')}
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 px-4 text-slate-700">Logistics & Additional Equipment Charges</td>
                  <td className="py-2.5 px-4 text-right font-medium">
                    ₹{(est.additionalCharges || 0).toLocaleString('en-IN')}
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 px-4 text-slate-700">Tax / GST (18%)</td>
                  <td className="py-2.5 px-4 text-right font-medium">
                    ₹{(est.tax || 0).toLocaleString('en-IN')}
                  </td>
                </tr>
                {(est.discount > 0) && (
                  <tr className="text-emerald-700 bg-emerald-50/50">
                    <td className="py-2.5 px-4 font-semibold">Special Discount / Concession</td>
                    <td className="py-2.5 px-4 text-right font-bold">
                      (-) ₹{est.discount.toLocaleString('en-IN')}
                    </td>
                  </tr>
                )}
                <tr className="bg-slate-900 text-white font-bold text-sm">
                  <td className="py-3 px-4">Total Amount Paid</td>
                  <td className="py-3 px-4 text-right text-base text-[#F2A541] font-black">
                    ₹{payment.amount.toLocaleString('en-IN')}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Transaction Telemetry */}
        <div className="bg-[#F3F6FA] border border-[#E2E8F0] rounded-xl p-4 text-[11px] text-slate-600 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <span className="text-slate-400 block">Payment Mode:</span>
            <span className="font-bold uppercase text-slate-800">
              {payment.paymentMethod === 'card' ? 'Card Payment' : 'UPI (Unified Payments Interface)'} via Razorpay
            </span>
          </div>
          <div>
            <span className="text-slate-400 block">Razorpay Order ID:</span>
            <span className="font-mono font-bold text-slate-800 truncate block">
              {payment.razorpayOrderId || 'N/A'}
            </span>
          </div>
          <div>
            <span className="text-slate-400 block">Razorpay Payment ID:</span>
            <span className="font-mono font-bold text-slate-800 truncate block">
              {payment.razorpayPaymentId || 'N/A'}
            </span>
          </div>
        </div>

        {/* Signature & Seal */}
        <div className="pt-6 border-t border-[#E2E8F0] flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="text-[11px] text-slate-500 max-w-sm space-y-1 text-center sm:text-left">
            <p className="font-semibold text-slate-700">Official Computer-Generated Tax Receipt.</p>
            <p>
              {isMarathi
                ? 'हे दस्तऐवज मोर्या सिक्युरिटी सर्व्हिसेस मानकांनुसार सुरक्षा जवान वाटपाची पुष्टी करते.'
                : 'This document confirms real security personnel allocation under Morya Security Services standards.'}
            </p>
          </div>

          <div className="text-center sm:text-right space-y-2">
            <div className="w-32 h-12 border-b-2 border-slate-400 mx-auto sm:ml-auto flex items-end justify-center pb-1">
              <span className="text-[10px] font-serif italic text-[#142B4A] font-bold">
                Ajay Kadam
              </span>
            </div>
            <p className="text-xs font-bold text-slate-900">
              {isMarathi ? 'अधिकृत स्वाक्षरीकर्ता' : 'Authorized Signatory'}
            </p>
            <p className="text-[10px] text-slate-500">
              {isMarathi ? 'मोर्या सिक्युरिटी सर्व्हिसेस' : 'Morya Security Services'}
            </p>
          </div>
        </div>

      </div>
    </div>
  );
};

export default PaymentReceipt;
