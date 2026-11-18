import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNotifications } from '../../context/NotificationContext';
import { useNavigate } from 'react-router-dom';
import { Bell, CheckCheck, Clock, ExternalLink, Smartphone, Check, AlertCircle } from 'lucide-react';

const AdminNotifications = () => {
  const {
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
    isPushSupported,
    permission,
    isPushRegistered,
    requestPushPermission,
    sendTestNotification
  } = useNotifications();
  const { t, i18n } = useTranslation();
  const currentLang = i18n.resolvedLanguage || i18n.language || 'en';
  const isMarathi = currentLang.startsWith('mr');
  const navigate = useNavigate();
  const [testStatus, setTestStatus] = useState(null);

  const handleNotificationClick = async (notif) => {
    if (!notif.read) {
      await markAsRead(notif._id);
    }
    if (notif.relatedRequestId) {
      const targetId = notif.relatedRequestId._id || notif.relatedRequestId;
      navigate(`/admin/requests/${targetId}`);
    }
  };

  const handleEnablePush = async () => {
    const res = await requestPushPermission();
    if (!res.success) {
      setTestStatus({ type: 'error', message: res.message });
    } else {
      setTestStatus({ type: 'success', message: res.message });
    }
    setTimeout(() => setTestStatus(null), 5000);
  };

  const handleTestPush = async () => {
    setTestStatus({ type: 'loading', message: 'Sending test push notification...' });
    const res = await sendTestNotification();
    if (res.success) {
      setTestStatus({ type: 'success', message: 'Test notification sent to your device successfully!' });
    } else {
      setTestStatus({ type: 'error', message: res.message || 'Failed to dispatch test push.' });
    }
    setTimeout(() => setTestStatus(null), 5000);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      
      {/* Header */}
      <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <h1 className="text-xl sm:text-2xl font-black text-slate-900">
              {isMarathi ? 'प्रशासक सूचना केंद्र' : 'Admin Notifications Center'}
            </h1>
            {unreadCount > 0 && (
              <span className="bg-[#C62828] text-white font-bold text-xs px-2.5 py-0.5 rounded-full">
                {unreadCount} {isMarathi ? 'न वाचलेल्या' : 'Unread'}
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500">
            {isMarathi
              ? 'येणाऱ्या मागणी विनंत्या, अंदाजपत्रक स्वीकृती आणि सत्यापित पेमेंट्सच्या रिअल-टाइम सूचना'
              : 'Real-time notifications for incoming requisitions, estimate acceptances, and verified payments'}
          </p>
        </div>

        {unreadCount > 0 && (
          <button
            onClick={markAllAsRead}
            className="inline-flex items-center px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg text-xs font-semibold transition-colors shrink-0"
          >
            <CheckCheck className="w-4 h-4 mr-1.5 text-[#C62828]" />
            <span>{isMarathi ? 'सर्व वाचले म्हणून चिन्हांकित करा' : 'Mark All As Read'}</span>
          </button>
        )}
      </div>

      {/* Push Notification Setup Banner for Admin (Android & PC) */}
      {isPushSupported && (
        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 shadow-sm space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start sm:items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#142B4A] flex items-center justify-center shrink-0">
                <Smartphone className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  {isMarathi ? 'मोबाईल आणि संगणक पुश सूचना (FCM)' : 'Phone & Computer Push Notifications (FCM)'}
                </h3>
                <p className="text-xs text-slate-500">
                  {isMarathi
                    ? 'वेबसाइट बंद असतानाही नवीन सुरक्षा मागणी आल्यावर फोन आणि कॉम्प्युटरवर तत्काळ सूचना मिळवा.'
                    : 'Receive instant push alerts on phone & computer whenever a user submits a service request, even when the browser is closed.'}
                </p>
              </div>
            </div>

            <div className="shrink-0 flex items-center space-x-2">
              {permission === 'denied' ? (
                <span className="inline-flex items-center px-3 py-1.5 rounded-lg text-xs font-medium bg-amber-50 text-amber-800 border border-amber-200">
                  <AlertCircle className="w-4 h-4 mr-1 text-amber-600" />
                  {isMarathi ? 'परवानगी नाकारली (सेटिंग्ज तपासा)' : 'Permission Blocked in Browser'}
                </span>
              ) : isPushRegistered ? (
                <div className="flex items-center space-x-2">
                  <span className="inline-flex items-center px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                    <Check className="w-4 h-4 mr-1 text-emerald-600" />
                    {isMarathi ? 'सक्रिय' : 'Active'}
                  </span>
                  <button
                    onClick={handleTestPush}
                    className="px-3 py-1.5 bg-[#142B4A] hover:bg-[#2457A7] text-white rounded-lg text-xs font-bold transition-colors shadow-2xs"
                  >
                    {isMarathi ? 'चाचणी पाठवा' : 'Send Test Alert'}
                  </button>
                </div>
              ) : (
                <button
                  onClick={handleEnablePush}
                  className="px-4 py-2 bg-[#142B4A] hover:bg-[#2457A7] text-white rounded-lg text-xs font-bold transition-colors shadow-xs"
                >
                  {isMarathi ? 'पुश सूचना सुरू करा' : 'Enable Push Notifications'}
                </button>
              )}
            </div>
          </div>

          {testStatus && (
            <div
              className={`p-3 rounded-lg text-xs font-medium ${
                testStatus.type === 'error'
                  ? 'bg-red-50 text-red-700 border border-red-200'
                  : testStatus.type === 'loading'
                  ? 'bg-blue-50 text-blue-700 border border-blue-200'
                  : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
              }`}
            >
              {testStatus.message}
            </div>
          )}
        </div>
      )}

      {/* Notifications List */}
      <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm divide-y divide-slate-100 overflow-hidden">
        {notifications.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <Bell className="w-10 h-10 text-slate-400 mx-auto" />
            <h3 className="text-sm font-bold text-slate-800">
              {isMarathi ? 'कोणतीही सूचना नाही' : 'No Notifications'}
            </h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              {isMarathi
                ? 'वापरकर्त्यांनी विनंती पाठवल्यास, अंदाजपत्रक स्वीकारल्यास किंवा पेमेंट केल्यास त्वरित सूचना येथे प्राप्त होतील.'
                : 'You will receive automated alerts whenever users submit requests, accept estimates, or complete payments.'}
            </p>
          </div>
        ) : (
          notifications.map((notif) => {
            const title = isMarathi ? (notif.titleMarathi || notif.title) : notif.title;
            const message = isMarathi ? (notif.messageMarathi || notif.message) : notif.message;

            return (
              <div
                key={notif._id}
                onClick={() => handleNotificationClick(notif)}
                className={`p-5 hover:bg-slate-50 cursor-pointer transition-colors flex items-start justify-between gap-4 ${
                  !notif.read ? 'bg-red-50/40' : ''
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    {!notif.read && (
                      <span className="w-2 h-2 rounded-full bg-[#C62828] shrink-0"></span>
                    )}
                    <h3 className="text-sm font-bold text-slate-900">
                      {title}
                    </h3>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {message}
                  </p>
                  <span className="text-[11px] text-slate-400 flex items-center pt-1 font-mono">
                    <Clock className="w-3 h-3 mr-1" />
                    {new Date(notif.createdAt).toLocaleString()}
                  </span>
                </div>

                {notif.relatedRequestId && (
                  <span className="shrink-0 text-[#142B4A] hover:text-[#2457A7] p-2">
                    <ExternalLink className="w-4 h-4" />
                  </span>
                )}
              </div>
            );
          })
        )}
      </div>

    </div>
  );
};

export default AdminNotifications;
