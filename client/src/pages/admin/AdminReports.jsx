import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { adminService } from '../../services/api';
import { BarChart3, PieChart, ShieldCheck, CheckCircle2, CreditCard, RefreshCw } from 'lucide-react';

const AdminReports = () => {
  const { t, i18n } = useTranslation();
  const currentLang = i18n.resolvedLanguage || i18n.language || 'en';
  const isMarathi = currentLang.startsWith('mr');

  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchReports = async () => {
    setLoading(true);
    try {
      const res = await adminService.getReports();
      if (res.data?.success) {
        setReport(res.data.report);
      }
    } catch (err) {
      console.error('Failed to load reports:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const formatStatus = (st) => {
    if (!isMarathi) return st;
    const map = {
      PENDING: 'प्रलंबित (PENDING)',
      UNDER_REVIEW: 'पुनरावलोकन (UNDER_REVIEW)',
      APPROVED: 'मंजूर (APPROVED)',
      REJECTED: 'नाकारले (REJECTED)',
      QUOTATION_SENT: 'अंदाजपत्रक पाठवले (QUOTATION_SENT)',
      PAYMENT_PENDING: 'पेमेंट प्रलंबित (PAYMENT_PENDING)',
      CONFIRMED: 'निश्चित (CONFIRMED)',
      COMPLETED: 'संपन्न (COMPLETED)',
      CANCELLED: 'रद्द (CANCELLED)'
    };
    return map[st] || st;
  };

  if (loading) {
    return (
      <div className="text-center py-16 text-xs text-slate-500">
        {isMarathi ? 'संस्थेचे अहवाल संकलित केले जात आहेत...' : 'Compiling organizational reports...'}
      </div>
    );
  }

  const {
    totalRequests = 0,
    confirmedCount = 0,
    completedCount = 0,
    byStatus = [],
    byService = [],
    paymentMetrics = []
  } = report || {};

  const totalPaidRevenue = paymentMetrics
    .filter(m => m._id === 'PAID')
    .reduce((sum, m) => sum + m.totalAmount, 0);

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      
      {/* Header */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900">
            {isMarathi ? 'कार्यप्रणाली ऑडिट अहवाल व आकडेवारी' : 'Operational Audit Reports & Statistics'}
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            {isMarathi
              ? 'सेवा, विनंती स्थिती, निश्चित ऑपरेशन्स आणि सत्यापित आर्थिक ओघ यांची एकत्रित आकडेवारी'
              : 'Aggregated metrics for services, request statuses, confirmed operations, and verified financial inflow'}
          </p>
        </div>

        <button
          onClick={fetchReports}
          className="p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl transition-colors shrink-0"
          title={isMarathi ? 'अहवाल रीफ्रेश करा' : 'Refresh Reports'}
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {/* Top 4 KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-1">
          <span className="text-xs text-slate-500 uppercase font-semibold">
            {isMarathi ? 'एकूण मागणी विनंत्या' : 'Total Requisitions'}
          </span>
          <p className="text-3xl font-black text-slate-900">{totalRequests}</p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-1">
          <span className="text-xs text-slate-500 uppercase font-semibold">
            {isMarathi ? 'निश्चित बुकिंग्ज' : 'Confirmed Bookings'}
          </span>
          <p className="text-3xl font-black text-emerald-700">{confirmedCount}</p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-1">
          <span className="text-xs text-slate-500 uppercase font-semibold">
            {isMarathi ? 'पूर्ण बंदोबस्त' : 'Completed Deployments'}
          </span>
          <p className="text-3xl font-black text-brand-900">{completedCount}</p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-1">
          <span className="text-xs text-slate-500 uppercase font-semibold">
            {isMarathi ? 'एकूण सत्यापित महसूल' : 'Total Revenue Verified'}
          </span>
          <p className="text-2xl font-black text-emerald-700">₹{totalPaidRevenue.toLocaleString('en-IN')}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Breakdown by Status */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex items-center space-x-2 border-b border-slate-100 pb-3">
            <BarChart3 className="w-5 h-5 text-slate-900" />
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              {isMarathi ? 'स्थितीनुसार विनंत्या' : 'Requisitions by Status'}
            </h3>
          </div>

          {byStatus.length === 0 ? (
            <p className="text-xs text-slate-400 py-6 text-center">
              {isMarathi ? 'कोणतीही विनंती नोंद उपलब्ध नाही.' : 'No requisition data recorded yet.'}
            </p>
          ) : (
            <div className="space-y-3 text-xs">
              {byStatus.map((item) => {
                const percentage = totalRequests > 0 ? Math.round((item.count / totalRequests) * 100) : 0;
                return (
                  <div key={item._id} className="space-y-1">
                    <div className="flex justify-between font-semibold">
                      <span className="text-slate-800">{formatStatus(item._id)}</span>
                      <span className="text-slate-500">{item.count} ({percentage}%)</span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-slate-900 rounded-full transition-all"
                        style={{ width: `${percentage}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Breakdown by Service Type */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex items-center space-x-2 border-b border-slate-100 pb-3">
            <PieChart className="w-5 h-5 text-slate-900" />
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              {isMarathi ? 'सेवा वर्गवारीनुसार विनंत्या' : 'Requisitions by Service Category'}
            </h3>
          </div>

          {byService.length === 0 ? (
            <p className="text-xs text-slate-400 py-6 text-center">
              {isMarathi ? 'कोणतीही सेवा नोंद उपलब्ध नाही.' : 'No service data recorded yet.'}
            </p>
          ) : (
            <div className="space-y-3 text-xs">
              {byService.map((item) => {
                const percentage = totalRequests > 0 ? Math.round((item.count / totalRequests) * 100) : 0;
                return (
                  <div key={item._id} className="space-y-1">
                    <div className="flex justify-between font-semibold">
                      <span className="text-slate-800">{item._id}</span>
                      <span className="text-slate-500">{item.count} {isMarathi ? 'विनंत्या' : 'reqs'} ({percentage}%)</span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-red-700 rounded-full transition-all"
                        style={{ width: `${percentage}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

      </div>

    </div>
  );
};

export default AdminReports;
