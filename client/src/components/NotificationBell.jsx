import React, { useState, useRef, useEffect } from 'react';
import { Bell, CheckCheck, Clock, ExternalLink, Smartphone, Check, AlertCircle } from 'lucide-react';
import { useNotifications } from '../context/NotificationContext';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

const NotificationBell = () => {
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
  const { isAdmin } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [testStatus, setTestStatus] = useState(null);
  const dropdownRef = useRef(null);
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const isMarathi = i18n.language === 'mr';

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleNotificationClick = async (notif) => {
    if (!notif.read) {
      await markAsRead(notif._id);
    }
    setIsOpen(false);
    if (notif.relatedRequestId) {
      const targetId = notif.relatedRequestId._id || notif.relatedRequestId;
      navigate(isAdmin ? `/admin/requests/${targetId}` : `/dashboard/requests/${targetId}`);
    } else {
      navigate(isAdmin ? '/admin/notifications' : '/dashboard/notifications');
    }
  };

  const handleEnablePush = async () => {
    const res = await requestPushPermission();
    if (!res.success) {
      setTestStatus({ type: 'error', message: res.message });
      setTimeout(() => setTestStatus(null), 5000);
    } else {
      setTestStatus({ type: 'success', message: res.message });
      setTimeout(() => setTestStatus(null), 4000);
    }
  };

  const handleTestPush = async () => {
    setTestStatus({ type: 'loading', message: 'Sending test push...' });
    const res = await sendTestNotification();
    if (res.success) {
      setTestStatus({ type: 'success', message: 'Test notification sent to your device!' });
    } else {
      setTestStatus({ type: 'error', message: res.message || 'Test push failed' });
    }
    setTimeout(() => setTestStatus(null), 5000);
  };

  const formatTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 text-slate-600 hover:text-[#142B4A] hover:bg-slate-100 rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-[#142B4A]"
        aria-label="Notifications"
      >
        <Bell className="w-5 h-5" />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 flex items-center justify-center min-w-[18px] h-[18px] px-1 text-xs font-bold text-white bg-[#C62828] rounded-full border-2 border-white animate-pulse">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-xl shadow-2xl border border-[#E2E8F0] z-50 overflow-hidden text-slate-800">
          
          {/* Header */}
          <div className="p-3.5 bg-[#142B4A] text-white flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Bell className="w-4 h-4 text-[#F2A541]" />
              <span className="font-bold text-sm tracking-wide">
                {isMarathi ? 'सूचना' : 'Notifications'}
              </span>
              {unreadCount > 0 && (
                <span className="bg-[#C62828] text-white text-xs px-2 py-0.5 rounded-full font-bold">
                  {unreadCount} {isMarathi ? 'नवीन' : 'new'}
                </span>
              )}
            </div>
            {unreadCount > 0 && (
              <button
                onClick={markAllAsRead}
                className="text-xs text-slate-200 hover:text-white flex items-center space-x-1 underline transition-colors"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                <span>{isMarathi ? 'सर्व वाचले' : 'Mark all read'}</span>
              </button>
            )}
          </div>

          {/* Push Notification Bar */}
          {isPushSupported && (
            <div className="px-3.5 py-2.5 bg-[#F3F6FA] border-b border-[#E2E8F0] text-xs">
              {permission === 'denied' ? (
                <div className="flex items-center space-x-2 text-amber-700">
                  <AlertCircle className="w-4 h-4 shrink-0 text-amber-600" />
                  <span>
                    {isMarathi
                      ? 'सूचना ब्राउझरमध्ये ब्लॉक केल्या आहेत. ब्राऊझर सेटिंग्जमध्ये परवानगी द्या.'
                      : 'Push notifications blocked. Enable in browser settings.'}
                  </span>
                </div>
              ) : isPushRegistered ? (
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-1.5 text-emerald-700 font-medium">
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span>{isMarathi ? 'पुश सूचना सक्रिय आहेत' : 'Push notifications active'}</span>
                  </div>
                  <button
                    onClick={handleTestPush}
                    className="px-2 py-0.5 bg-emerald-100 hover:bg-emerald-200 text-emerald-800 rounded font-semibold text-[11px] transition-colors"
                  >
                    {isMarathi ? 'चाचणी पाठवा' : 'Send Test'}
                  </button>
                </div>
              ) : (
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-1.5 text-slate-700">
                    <Smartphone className="w-3.5 h-3.5 text-[#142B4A]" />
                    <span>{isMarathi ? 'मोबाईल / संगणक सूचना सुरू करा' : 'Enable background alerts'}</span>
                  </div>
                  <button
                    onClick={handleEnablePush}
                    className="px-2.5 py-1 bg-[#142B4A] hover:bg-[#2457A7] text-white rounded font-bold text-[11px] transition-colors shadow-2xs"
                  >
                    {isMarathi ? 'सुरू करा' : 'Enable Push'}
                  </button>
                </div>
              )}

              {testStatus && (
                <div
                  className={`mt-1.5 p-1.5 rounded text-[11px] font-medium ${
                    testStatus.type === 'error'
                      ? 'bg-red-50 text-red-700 border border-red-200'
                      : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  }`}
                >
                  {testStatus.message}
                </div>
              )}
            </div>
          )}

          {/* Notifications List */}
          <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
            {notifications.length === 0 ? (
              <div className="p-8 text-center text-slate-400 text-sm">
                <Bell className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                <p>{isMarathi ? 'कोणतीही सूचना उपलब्ध नाही' : 'No notifications yet'}</p>
              </div>
            ) : (
              notifications.slice(0, 8).map((notif) => {
                const title = isMarathi
                  ? (notif.titleMarathi || notif.title || t('common.unavailable'))
                  : (notif.title || t('common.unavailable'));
                const message = isMarathi
                  ? (notif.messageMarathi || notif.message || t('common.unavailable'))
                  : (notif.message || t('common.unavailable'));

                return (
                  <div
                    key={notif._id}
                    onClick={() => handleNotificationClick(notif)}
                    className={`p-3.5 hover:bg-[#F3F6FA] cursor-pointer transition-colors ${
                      !notif.read ? 'bg-blue-50/60 font-medium' : ''
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <h4 className="text-xs font-bold text-[#142B4A] line-clamp-1">
                        {!notif.read && (
                          <span className="inline-block w-2 h-2 bg-[#C62828] rounded-full mr-1.5"></span>
                        )}
                        {title}
                      </h4>
                      <span className="text-[11px] text-slate-400 flex items-center whitespace-nowrap ml-2">
                        <Clock className="w-3 h-3 mr-0.5" />
                        {formatTime(notif.createdAt)}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-1 line-clamp-2">
                      {message}
                    </p>
                  </div>
                );
              })
            )}
          </div>

          {/* Footer */}
          <div className="p-2.5 bg-[#F3F6FA] border-t border-[#E2E8F0] text-center">
            <button
              onClick={() => {
                setIsOpen(false);
                navigate(isAdmin ? '/admin/notifications' : '/dashboard/notifications');
              }}
              className="text-xs text-[#142B4A] hover:text-[#2457A7] font-bold flex items-center justify-center mx-auto space-x-1"
            >
              <span>{isMarathi ? 'सर्व सूचना पहा' : 'View All Notifications'}</span>
              <ExternalLink className="w-3 h-3" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
