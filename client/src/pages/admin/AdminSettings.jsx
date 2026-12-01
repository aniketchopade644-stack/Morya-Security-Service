import React, { useEffect, useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import { adminEmailService } from '../../services/api';
import {
  Mail,
  Shield,
  Lock,
  Send,
  CheckCircle2,
  AlertCircle,
  Clock,
  RefreshCw,
  XCircle,
  Eye,
  EyeOff
} from 'lucide-react';

const EMAIL_REGEX =
  /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/i;

const AdminSettings = () => {
  const { t, i18n } = useTranslation();
  const { user, refreshUser } = useAuth();
  const currentLang = i18n.resolvedLanguage || i18n.language || 'en';
  const isMarathi = currentLang.startsWith('mr');

  const [currentEmail, setCurrentEmail] = useState(user?.email || '');
  const [emailConfigured, setEmailConfigured] = useState(true);
  const [missingEmailFields, setMissingEmailFields] = useState([]);
  const [pendingRequest, setPendingRequest] = useState(null);
  const [loadingStatus, setLoadingStatus] = useState(true);
  const [checkingStatus, setCheckingStatus] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  const [newEmail, setNewEmail] = useState('');
  const [confirmNewEmail, setConfirmNewEmail] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Store translation-aware banner object so language switches update banner text immediately
  const [banner, setBanner] = useState(null);

  const fetchEmailChangeStatus = useCallback(
    async ({ isManualCheck = false } = {}) => {
      if (isManualCheck) {
        setCheckingStatus(true);
      } else {
        setLoadingStatus(true);
      }

      try {
        const res = await adminEmailService.getStatus();
        if (res.data?.success) {
          const prevEmail = currentEmail;
          const serverEmail = res.data.currentEmail || user?.email || '';
          setCurrentEmail(serverEmail);
          setEmailConfigured(res.data.emailConfigured !== false);
          setMissingEmailFields(res.data.missingEmailConfigFields || []);
          setPendingRequest(res.data.pendingRequest || null);

          if (isManualCheck) {
            if (!res.data.pendingRequest && prevEmail && serverEmail !== prevEmail) {
              setBanner({
                type: 'success',
                key: 'adminSettings.refreshSuccessUpdated'
              });
              await refreshUser();
            } else if (res.data.pendingRequest) {
              setBanner({
                type: 'info',
                key: 'adminSettings.refreshSuccessStillPending',
                params: { email: res.data.pendingRequest.newEmail }
              });
            }
          }
        }
      } catch (err) {
        const code = err.response?.data?.code || 'SERVER_ERROR';
        setBanner({
          type: 'error',
          key: `adminSettings.errors.${code}`,
          fallback: err.response?.data?.message || t('adminSettings.errors.SERVER_ERROR')
        });
      } finally {
        setLoadingStatus(false);
        setCheckingStatus(false);
      }
    },
    [currentEmail, refreshUser, t, user?.email]
  );

  useEffect(() => {
    fetchEmailChangeStatus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBanner(null);

    const trimmedNewEmail = newEmail.trim().toLowerCase();
    const trimmedConfirmEmail = confirmNewEmail.trim().toLowerCase();

    if (!trimmedNewEmail || !trimmedConfirmEmail || !currentPassword) {
      setBanner({ type: 'error', key: 'adminSettings.errors.MISSING_FIELDS' });
      return;
    }

    if (!EMAIL_REGEX.test(trimmedNewEmail) || trimmedNewEmail.length > 254) {
      setBanner({ type: 'error', key: 'adminSettings.errors.INVALID_EMAIL' });
      return;
    }

    if (trimmedNewEmail !== trimmedConfirmEmail) {
      setBanner({ type: 'error', key: 'adminSettings.errors.EMAIL_MISMATCH' });
      return;
    }

    if (currentEmail && trimmedNewEmail === currentEmail.toLowerCase()) {
      setBanner({ type: 'error', key: 'adminSettings.errors.SAME_AS_CURRENT_EMAIL' });
      return;
    }

    setSubmitting(true);
    try {
      const res = await adminEmailService.requestChange({
        newEmail: trimmedNewEmail,
        confirmNewEmail: trimmedConfirmEmail,
        currentPassword
      });

      if (res.data?.success) {
        setPendingRequest(res.data.pendingRequest || { newEmail: trimmedNewEmail });
        setNewEmail('');
        setConfirmNewEmail('');
        setCurrentPassword('');
        setBanner({
          type: 'success',
          key: 'adminSettings.success.VERIFICATION_EMAIL_SENT',
          params: { email: res.data.pendingRequest?.newEmail || trimmedNewEmail }
        });
      }
    } catch (err) {
      const code = err.response?.data?.code || 'SERVER_ERROR';
      if (code === 'EMAIL_NOT_CONFIGURED') {
        setEmailConfigured(false);
        if (Array.isArray(err.response?.data?.missingFields)) {
          setMissingEmailFields(err.response.data.missingFields);
        }
      }
      setBanner({
        type: 'error',
        key: `adminSettings.errors.${code}`,
        fallback: err.response?.data?.message || t('adminSettings.errors.SERVER_ERROR')
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelPending = async () => {
    setBanner(null);
    setCancelling(true);
    try {
      const res = await adminEmailService.cancelPending();
      if (res.data?.success) {
        setPendingRequest(null);
        setBanner({
          type: 'success',
          key: 'adminSettings.success.PENDING_REQUEST_CANCELLED'
        });
      }
    } catch (err) {
      const code = err.response?.data?.code || 'SERVER_ERROR';
      if (code === 'EMAIL_NOT_CONFIGURED') {
        setEmailConfigured(false);
        if (Array.isArray(err.response?.data?.missingFields)) {
          setMissingEmailFields(err.response.data.missingFields);
        }
      }
      setBanner({
        type: 'error',
        key: `adminSettings.errors.${code}`,
        fallback: err.response?.data?.message || t('adminSettings.errors.SERVER_ERROR')
      });
    } finally {
      setCancelling(false);
    }
  };

  const formatExpiry = (isoDate) => {
    if (!isoDate) return '';
    try {
      return new Date(isoDate).toLocaleString(isMarathi ? 'mr-IN' : 'en-IN', {
        dateStyle: 'medium',
        timeStyle: 'short'
      });
    } catch {
      return new Date(isoDate).toLocaleString();
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Page Header */}
      <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#142B4A]">
            {t('adminSettings.pageTitle')}
          </h1>
          <p className="text-xs text-[#64748B] mt-1">
            {t('adminSettings.pageSubtitle')}
          </p>
        </div>

        <div className="inline-flex items-center space-x-2 px-3 py-1.5 rounded-lg bg-[#F3F6FA] border border-[#E2E8F0] text-xs font-bold text-[#142B4A] shrink-0">
          <Shield className="w-4 h-4 text-[#C62828]" />
          <span>{t('common.admin')}</span>
        </div>
      </div>

      {/* Authorized Admin Profile Summary */}
      <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 shadow-2xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h2 className="text-sm font-bold text-[#142B4A] uppercase tracking-wider flex items-center space-x-2">
            <Shield className="w-4 h-4 text-[#2457A7]" />
            <span>{t('adminSettings.profileHeading')}</span>
          </h2>
          <span
            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
              pendingRequest
                ? 'bg-amber-100 text-amber-800 border border-amber-200'
                : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
            }`}
          >
            {pendingRequest ? (
              <>
                <Clock className="w-3 h-3 mr-1" />
                {t('adminSettings.statusPendingLabel')}
              </>
            ) : (
              <>
                <CheckCircle2 className="w-3 h-3 mr-1" />
                {t('adminSettings.statusVerifiedLabel')}
              </>
            )}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div className="p-3 bg-[#F3F6FA] rounded-xl border border-[#E2E8F0]">
            <p className="text-[11px] text-[#64748B] font-medium">
              {t('adminSettings.adminNameLabel')}
            </p>
            <p className="font-bold text-[#142B4A] mt-0.5 truncate">{user?.name || '—'}</p>
          </div>
          <div className="p-3 bg-[#F3F6FA] rounded-xl border border-[#E2E8F0]">
            <p className="text-[11px] text-[#64748B] font-medium">
              {t('adminSettings.adminMobileLabel')}
            </p>
            <p className="font-bold text-[#142B4A] mt-0.5">{user?.mobile || '—'}</p>
          </div>
          <div className="p-3 bg-[#F3F6FA] rounded-xl border border-[#E2E8F0]">
            <p className="text-[11px] text-[#64748B] font-medium">
              {t('adminSettings.accountRoleLabel')}
            </p>
            <p className="font-bold text-[#142B4A] mt-0.5">
              {t('adminSettings.roleValue')}
            </p>
          </div>
        </div>

        <p className="text-xs text-[#64748B] bg-slate-50 border border-[#E2E8F0] rounded-lg p-3 leading-relaxed">
          {t('adminSettings.singleAdminNotice')}
        </p>
      </div>

      {/* SMTP Configuration Warning (only when server SMTP is unconfigured) */}
      {!loadingStatus && !emailConfigured && (
        <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 flex items-start space-x-2.5">
          <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-medium leading-relaxed">{t('adminSettings.smtpNotConfiguredWarning')}</p>
            {missingEmailFields.length > 0 && (
              <p className="text-[11px] font-bold text-amber-950">
                {t('adminSettings.smtpMissingVarsLabel', {
                  fields: missingEmailFields.join(', ')
                })}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Pending Verification Banner */}
      {!loadingStatus && pendingRequest && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 shadow-2xs space-y-3 text-xs">
          <div className="flex items-start space-x-3">
            <Clock className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
            <div className="flex-1 space-y-1">
              <h3 className="text-sm font-bold text-amber-950">
                {t('adminSettings.pendingTitle')}
              </h3>
              <p className="text-amber-900 leading-relaxed">
                {t('adminSettings.pendingDesc', { email: pendingRequest.newEmail })}
              </p>
              <p className="text-[11px] text-amber-800">
                {t('adminSettings.pendingNoChangeNote')}
              </p>
              {pendingRequest.expiresAt && (
                <p className="text-[11px] font-semibold text-amber-900 pt-1">
                  {t('adminSettings.expiresAtLabel')} {formatExpiry(pendingRequest.expiresAt)}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1 pl-8">
            <button
              type="button"
              onClick={() => fetchEmailChangeStatus({ isManualCheck: true })}
              disabled={checkingStatus}
              className="inline-flex items-center px-3 py-1.5 bg-white hover:bg-amber-100 text-amber-950 border border-amber-300 rounded-lg font-semibold transition-colors disabled:opacity-60"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 mr-1.5 ${checkingStatus ? 'animate-spin' : ''}`}
              />
              <span>
                {checkingStatus
                  ? t('adminSettings.checkingStatusBtn')
                  : t('adminSettings.checkStatusBtn')}
              </span>
            </button>

            <button
              type="button"
              onClick={handleCancelPending}
              disabled={cancelling}
              className="inline-flex items-center px-3 py-1.5 bg-white hover:bg-red-50 text-[#C62828] border border-red-200 rounded-lg font-semibold transition-colors disabled:opacity-60"
            >
              <XCircle className="w-3.5 h-3.5 mr-1.5" />
              <span>
                {cancelling
                  ? t('adminSettings.cancellingBtn')
                  : t('adminSettings.cancelPendingBtn')}
              </span>
            </button>
          </div>
        </div>
      )}

      {/* Feedback Banner */}
      {banner && (
        <div
          role="alert"
          className={`p-4 rounded-xl text-xs flex items-start space-x-2.5 border ${
            banner.type === 'error'
              ? 'bg-red-50 border-red-200 text-[#C62828]'
              : banner.type === 'info'
              ? 'bg-blue-50 border-blue-200 text-[#142B4A]'
              : 'bg-emerald-50 border-emerald-200 text-emerald-800'
          }`}
        >
          {banner.type === 'error' ? (
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#C62828]" />
          ) : banner.type === 'info' ? (
            <Clock className="w-4 h-4 shrink-0 mt-0.5 text-[#2457A7]" />
          ) : (
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
          )}
          <span className="font-medium leading-relaxed">
            {t(banner.key, {
              ...(banner.params || {}),
              defaultValue: banner.fallback || t('adminSettings.errors.SERVER_ERROR')
            })}
          </span>
        </div>
      )}

      {/* Change Email Address Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl border border-[#E2E8F0] p-6 sm:p-8 shadow-2xs space-y-5 text-xs"
      >
        <div className="border-b border-slate-100 pb-3 space-y-1">
          <h2 className="text-base font-bold text-[#142B4A] flex items-center space-x-2">
            <Mail className="w-4 h-4 text-[#2457A7]" />
            <span>{t('adminSettings.changeEmailHeading')}</span>
          </h2>
          <p className="text-xs text-[#64748B]">
            {t('adminSettings.changeEmailDesc')}
          </p>
        </div>

        {loadingStatus ? (
          <div className="py-8 text-center text-xs text-[#64748B]">
            {t('adminSettings.loadingStatus')}
          </div>
        ) : (
          <div className="space-y-4">
            {/* Current Registered Email */}
            <div>
              <label className="block font-semibold text-[#263445] mb-1">
                {t('adminSettings.currentEmailLabel')}
              </label>
              <input
                type="email"
                readOnly
                disabled
                value={currentEmail || user?.email || ''}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E2E8F0] bg-slate-100 text-[#263445] font-semibold text-sm cursor-not-allowed"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* New Email */}
              <div>
                <label className="block font-semibold text-[#263445] mb-1">
                  {t('adminSettings.newEmailLabel')} *
                </label>
                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  placeholder={t('adminSettings.newEmailPlaceholder')}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E2E8F0] text-[#263445] focus:outline-none focus:ring-2 focus:ring-[#142B4A] text-sm"
                />
              </div>

              {/* Confirm New Email */}
              <div>
                <label className="block font-semibold text-[#263445] mb-1">
                  {t('adminSettings.confirmNewEmailLabel')} *
                </label>
                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={confirmNewEmail}
                  onChange={(e) => setConfirmNewEmail(e.target.value)}
                  placeholder={t('adminSettings.confirmNewEmailPlaceholder')}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E2E8F0] text-[#263445] focus:outline-none focus:ring-2 focus:ring-[#142B4A] text-sm"
                />
              </div>
            </div>

            {/* Current Password */}
            <div>
              <label className="block font-semibold text-[#263445] mb-1">
                {t('adminSettings.currentPasswordLabel')} *
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder={t('adminSettings.currentPasswordPlaceholder')}
                  className="w-full pl-10 pr-10 py-2.5 rounded-lg border border-[#E2E8F0] text-[#263445] focus:outline-none focus:ring-2 focus:ring-[#142B4A] text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-2.5 text-slate-400 hover:text-[#142B4A]"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Submit */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={submitting}
                className="w-full sm:w-auto px-6 py-2.5 bg-[#142B4A] hover:bg-[#2457A7] text-white font-bold text-xs rounded-lg shadow-xs transition-colors inline-flex items-center justify-center space-x-2 disabled:opacity-60"
              >
                <Send className="w-4 h-4" />
                <span>
                  {submitting
                    ? t('adminSettings.sendingVerificationBtn')
                    : t('adminSettings.sendVerificationBtn')}
                </span>
              </button>
            </div>
          </div>
        )}
      </form>
    </div>
  );
};

export default AdminSettings;
