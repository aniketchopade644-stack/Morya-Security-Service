import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { estimateService } from '../../services/api';
import { Receipt, Calendar, ArrowRight, CheckCircle2, Clock } from 'lucide-react';

const MyEstimates = () => {
  const { t, i18n } = useTranslation();
  const currentLang = i18n.resolvedLanguage || i18n.language || 'en';
  const isMarathi = currentLang.startsWith('mr');
  const [estimates, setEstimates] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEstimates = async () => {
      try {
        const res = await estimateService.getMyEstimates();
        if (res.data?.success) {
          setEstimates(res.data.estimates || []);
        }
      } catch (err) {
        console.error('Failed to load estimates:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchEstimates();
  }, []);

  const getStatusBadge = (status) => {
    const styles = {
      SENT: 'bg-indigo-100 text-indigo-800 border-indigo-200',
      ACCEPTED: 'bg-emerald-100 text-emerald-800 border-emerald-200',
      REJECTED: 'bg-red-100 text-red-800 border-red-200',
      EXPIRED: 'bg-slate-200 text-slate-700 border-slate-300'
    };
    const labels = {
      SENT: isMarathi ? 'पाठवले' : 'SENT',
      ACCEPTED: isMarathi ? 'स्वीकारले' : 'ACCEPTED',
      REJECTED: isMarathi ? 'नाकारले' : 'REJECTED',
      EXPIRED: isMarathi ? 'कालबाह्य' : 'EXPIRED'
    };
    return (
      <span className={`inline-block px-2.5 py-0.5 rounded text-[11px] font-bold border ${styles[status] || 'bg-slate-100 text-slate-800'}`}>
        {labels[status] || status}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 shadow-sm">
        <h1 className="text-xl sm:text-2xl font-black text-[#142B4A]">
          {t('dashboard.myEstimates')}
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          {isMarathi
            ? 'पारदर्शक अधिकृत खर्च अंदाजपत्रकांचे पुनरावलोकन करा आणि सेवा प्रस्तावांना पुष्टी किंवा नकार द्या'
            : 'Review transparent official cost estimates and confirm or decline service proposals'}
        </p>
      </div>

      {loading ? (
        <div className="text-center py-12 text-xs text-slate-500">
          {isMarathi ? 'आपले सेवा अंदाजपत्रक लोड होत आहे...' : 'Loading your service estimates...'}
        </div>
      ) : estimates.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-12 text-center space-y-3">
          <Receipt className="w-10 h-10 text-slate-400 mx-auto" />
          <h3 className="text-sm font-bold text-slate-800">
            {isMarathi ? 'अद्याप कोणतेही सेवा अंदाजपत्रक नाही' : 'No Service Estimates Yet'}
          </h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            {isMarathi
              ? 'प्रशासनाने आपल्या सेवा विनंतीचे पुनरावलोकन आणि मंजुरी दिल्यानंतर, अधिकृत अंदाजपत्रक येथे दिसेल.'
              : 'Once the administration reviews and approves your service request, an official estimate will appear here.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {estimates.map((est) => (
            <div
              key={est._id}
              className="bg-white rounded-2xl border border-[#E2E8F0] p-6 shadow-sm space-y-4 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div>
                    <span className="text-base font-black text-[#142B4A]">{est.estimateId}</span>
                    <span className="text-xs text-slate-500 block">Req: {est.request?.requestId}</span>
                  </div>
                  {getStatusBadge(est.status)}
                </div>

                <div className="space-y-1 text-xs">
                  <p className="font-bold text-slate-800">{est.request?.eventName}</p>
                  <p className="text-slate-500">{est.request?.serviceName}</p>
                </div>

                <div className="bg-[#F3F6FA] p-3.5 rounded-xl border border-slate-100 flex items-center justify-between">
                  <div>
                    <span className="text-[11px] text-slate-500 block uppercase font-semibold">
                      {isMarathi ? 'एकूण रक्कम' : 'Total Amount'}
                    </span>
                    <span className="text-xl font-black text-[#142B4A]">
                      ₹{est.total.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="text-right text-[11px] text-slate-500">
                    <span className="block">{isMarathi ? 'वैधता दिनांक:' : 'Valid Until:'}</span>
                    <span className="font-bold text-slate-700">
                      {new Date(est.validUntil).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-2">
                <Link
                  to={`/dashboard/estimates/${est._id}`}
                  className="w-full py-2.5 bg-[#142B4A] hover:bg-[#2457A7] text-white font-bold text-xs rounded-lg shadow-sm flex items-center justify-center space-x-1 transition-colors"
                >
                  <span>{isMarathi ? 'संपूर्ण तपशील पहा आणि प्रतिसाद द्या' : 'View Full Breakdown & Respond'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
};

export default MyEstimates;
