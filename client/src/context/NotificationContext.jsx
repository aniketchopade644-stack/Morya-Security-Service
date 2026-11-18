import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { notificationService } from '../services/api';
import { useAuth } from './AuthContext';
import {
  checkPushSupport,
  initFirebaseMessaging,
  requestDeviceToken,
  setupForegroundListener
} from '../firebase/firebaseClient';

const NotificationContext = createContext(null);

export const NotificationProvider = ({ children }) => {
  const { isAuthenticated, user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);

  // Push notification state
  const [isPushSupported, setIsPushSupported] = useState(false);
  const [permission, setPermission] = useState('default');
  const [isPushRegistered, setIsPushRegistered] = useState(false);
  const [pushStatusMessage, setPushStatusMessage] = useState('');
  const [currentFcmToken, setCurrentFcmToken] = useState(null);
  const tokenRegisteredRef = useRef(false);

  // Check support on mount
  useEffect(() => {
    const supported = checkPushSupport();
    setIsPushSupported(supported);
    if (supported && typeof window !== 'undefined' && 'Notification' in window) {
      setPermission(Notification.permission);
    }
  }, []);

  const fetchNotifications = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const res = await notificationService.getAll();
      if (res.data?.success) {
        setNotifications(res.data.notifications || []);
        setUnreadCount(res.data.unreadCount || 0);
      }
    } catch (err) {
      console.warn('Failed to fetch notifications:', err.message);
    }
  }, [isAuthenticated]);

  // Sync / register device token when authenticated and permission is granted
  const registerDeviceToken = useCallback(async () => {
    if (!isAuthenticated || !isPushSupported) return;
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    if (Notification.permission !== 'granted') return;

    try {
      const result = await requestDeviceToken();
      if (result?.token) {
        setCurrentFcmToken(result.token);
        await notificationService.registerFcmToken(result.token);
        setIsPushRegistered(true);
        tokenRegisteredRef.current = true;
        setPushStatusMessage('Device registered for push notifications.');
      } else {
        setIsPushRegistered(false);
        if (result?.message) setPushStatusMessage(result.message);
      }
    } catch (err) {
      console.warn('[FCM] Token registration warning:', err.message);
      setPushStatusMessage(err.message);
    }
  }, [isAuthenticated, isPushSupported]);

  // Initial fetch, token sync, and periodic polling
  useEffect(() => {
    if (isAuthenticated) {
      fetchNotifications();

      // Attempt silent token registration if user has already granted permission
      if (isPushSupported && typeof window !== 'undefined' && Notification.permission === 'granted' && !tokenRegisteredRef.current) {
        registerDeviceToken();
      }

      // Initialize service worker in background
      initFirebaseMessaging().catch((e) => console.warn('[FCM] SW Init:', e.message));

      // Setup foreground push message listener
      const unsubscribe = setupForegroundListener((payload) => {
        // Refresh notifications list when a push arrives while tab is open
        fetchNotifications();
      });

      // Periodically refresh notifications every 20 seconds
      const interval = setInterval(fetchNotifications, 20000);
      return () => {
        clearInterval(interval);
        if (typeof unsubscribe === 'function') unsubscribe();
      };
    } else {
      setNotifications([]);
      setUnreadCount(0);
      setIsPushRegistered(false);
      tokenRegisteredRef.current = false;
      setCurrentFcmToken(null);
    }
  }, [isAuthenticated, fetchNotifications, isPushSupported, registerDeviceToken]);

  // Explicit user action to request push permission
  const requestPushPermission = async () => {
    if (!isPushSupported) {
      const msg = 'Push notifications are not supported by this browser. Please use Chrome on Android or Desktop.';
      setPushStatusMessage(msg);
      return { success: false, message: msg };
    }

    try {
      const result = await requestDeviceToken();
      setPermission(result.permission || (typeof window !== 'undefined' ? Notification.permission : 'default'));

      if (result.granted && result.token) {
        setCurrentFcmToken(result.token);
        await notificationService.registerFcmToken(result.token);
        setIsPushRegistered(true);
        tokenRegisteredRef.current = true;
        const msg = 'Push notifications enabled successfully for Morya Security Service!';
        setPushStatusMessage(msg);
        return { success: true, message: msg };
      } else if (result.granted) {
        setIsPushRegistered(true);
        const msg = result.message || 'Notification permission granted.';
        setPushStatusMessage(msg);
        return { success: true, message: msg };
      } else {
        const msg = 'Notification permission was denied. Please allow notifications in your browser settings to receive instant alerts.';
        setPushStatusMessage(msg);
        return { success: false, message: msg };
      }
    } catch (err) {
      console.error('[FCM] Permission request error:', err);
      const msg = err.message || 'Failed to request notification permission.';
      setPushStatusMessage(msg);
      return { success: false, message: msg };
    }
  };

  // Send a test push notification to verify delivery
  const sendTestNotification = async () => {
    try {
      const res = await notificationService.testPush();
      return { success: true, data: res.data };
    } catch (err) {
      const errMsg = err.response?.data?.message || err.message || 'Failed to send test push';
      return { success: false, message: errMsg };
    }
  };

  const markAsRead = async (id) => {
    try {
      await notificationService.markAsRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n._id === id ? { ...n, read: true } : n))
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch (error) {
      console.error('Failed to mark notification read:', error);
    }
  };

  const markAllAsRead = async () => {
    try {
      await notificationService.markAllAsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      setUnreadCount(0);
    } catch (error) {
      console.error('Failed to mark all notifications read:', error);
    }
  };

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        loading,
        fetchNotifications,
        markAsRead,
        markAllAsRead,
        // Push notification features
        isPushSupported,
        permission,
        isPushRegistered,
        pushStatusMessage,
        currentFcmToken,
        requestPushPermission,
        sendTestNotification
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
};
