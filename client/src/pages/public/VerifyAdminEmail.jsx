import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import { adminEmailService } from '../../services/api';
import {
  CheckCircle2,
  AlertCircle,
  Loader2,
  ArrowRight,
  ShieldCheck,
  Settings,
  Home
} from 'lucide-react';

// Deduplicate token verification calls across React StrictMode double mounts
const verificationPromises = new Map();

const verifyTokenOnce = (token) => {
  if (!verificationPromises.has(token)) {
    const promise = adminEmailService
      .verifyToken(token)
      .then((res) => ({ ok: true, data: res.data }))
      .catch((err) => ({
        ok: false,
        code: err.response?.data?.code || 'SERVER_ERROR',
        message: err.response?.data?.message || ''
      }));
    verificationPromises.set(token, promise);
  }
  return verificationPromises.get(token);
};

const VerifyAdminEmail = () => {
  const { t } = useTranslation();
  const { isAuthenticated, isAdmin, refreshUser } = useAuth();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token')?.trim() || '';

  const [state, setState] = useState({
    resolvedToken: '',
    status: 'verifying',
    code: '',
    fallback: ''
  });

  useEffect(() => {
    if (!token) return undefined;

    let cancelled = false;
    verifyTokenOnce(token).then(async (result) => {
      if (cancelled) return;
      if (result.ok && result.data?.success) {
        setState({
          resolvedToken: token,
          status: 'success',
          code: result.data.code || 'EMAIL_VERIFIED',
          fallback: ''
        });
        if (localStorage.getItem('morya_token')) {
          await refreshUser();
        }
      } else {
        setState({
          resolvedToken: token,
          status: 'error',
          code: result.code || 'SERVER_ERROR',
          fallback: result.message || ''
        });
      }
    });

    return () => {
      cancelled = true;
    };
  }, [token, refreshUser]);

  const effectiveStatus = !token
    ? 'error'
    : state.resolvedToken === token
    ? state.status
    : 'verifying';
  const effectiveCode = !token ? 'MISSING_TOKEN' : state.code;

  const errorMessage =
    effectiveCode === 'MISSING_TOKEN'
      ? t('verifyAdminEmail.missingToken')
      : t(`verifyAdminEmail.errors.${effectiveCode}`, {
          defaultValue: state.fallback || t('verifyAdminEmail.errors.SERVER_ERROR')
        });

  return (
    <div className="bg-[#F3F6FA] min-h-[75vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full bg-white rounded-2xl border border-[#E2E8F0] p-8 shadow-xs space-y-6 text-center text-[#263445]">
        {/* Brand Header */}
        <div className="space-y-2">
          <div className="inline-flex justify-center p-2.5 bg-[#F3F6FA] border border-[#E2E8F0] rounded-xl mx-auto">
            <img
              src="/morya-logo.png"
              alt="Morya Security Services logo"
              className="h-12 w-auto object-contain"
            />
          </div>
          <h1 className="text-xl font-black text-[#142B4A]">
            {t('verifyAdminEmail.title')}
          </h1>
          <p className="text-xs text-[#64748B]">
            {t('verifyAdminEmail.subtitle')}
          </p>
        </div>

        {/* Status Body */}
        {effectiveStatus === 'verifying' && (
          <div className="py-6 space-y-3">
            <Loader2 className="w-10 h-10 text-[#142B4A] animate-spin mx-auto" />
            <h2 className="text-base font-bold text-[#142B4A]">
              {t('verifyAdminEmail.verifyingHeading')}
            </h2>
            <p className="text-xs text-[#64748B] leading-relaxed">
              {t('verifyAdminEmail.verifyingDesc')}
            </p>
          </div>
        )}

        {effectiveStatus === 'success' && (
          <div className="space-y-4">
            <div className="w-14 h-14 bg-emerald-100 rounded-full flex items-center justify-center mx-auto text-emerald-700">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div className="space-y-2">
              <h2 className="text-lg font-bold text-emerald-800 flex items-center justify-center space-x-1.5">
                <ShieldCheck className="w-5 h-5" />
                <span>{t('verifyAdminEmail.successHeading')}</span>
              </h2>
              <p className="text-xs text-[#263445] leading-relaxed bg-emerald-50 border border-emerald-200 rounded-xl p-4">
                {t('verifyAdminEmail.successDesc')}
              </p>
            </div>
          </div>
        )}

        {effectiveStatus === 'error' && (
          <div className="space-y-4">
            <div className="w-14 h-14 bg-red-100 rounded-full flex items-center justify-center mx-auto text-[#C62828]">
              <AlertCircle className="w-8 h-8" />
            </div>
            <div className="space-y-2">
              <h2 className="text-lg font-bold text-[#C62828]">
                {t('verifyAdminEmail.errorHeading')}
              </h2>
              <p className="text-xs text-[#C62828] leading-relaxed bg-red-50 border border-red-200 rounded-xl p-4">
                {errorMessage}
              </p>
            </div>
          </div>
        )}

        {/* Navigation Actions */}
        {effectiveStatus !== 'verifying' && (
          <div className="pt-3 border-t border-[#E2E8F0] space-y-2.5">
            {isAuthenticated && isAdmin && (
              <Link
                to="/admin/settings"
                className="w-full py-2.5 px-4 bg-[#142B4A] hover:bg-[#2457A7] text-white font-bold text-xs rounded-lg transition-colors flex items-center justify-center space-x-2"
              >
                <Settings className="w-4 h-4" />
                <span>{t('verifyAdminEmail.goToSettingsBtn')}</span>
              </Link>
            )}

            <Link
              to="/admin/login"
              className={`w-full py-2.5 px-4 font-bold text-xs rounded-lg transition-colors flex items-center justify-center space-x-2 ${
                isAuthenticated && isAdmin
                  ? 'bg-[#F3F6FA] hover:bg-slate-200 text-[#142B4A] border border-[#E2E8F0]'
                  : 'bg-[#142B4A] hover:bg-[#2457A7] text-white'
              }`}
            >
              <span>{t('verifyAdminEmail.goToLoginBtn')}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <Link
              to="/"
              className="w-full py-2 px-4 text-xs text-[#64748B] hover:text-[#142B4A] inline-flex items-center justify-center space-x-1"
            >
              <Home className="w-3.5 h-3.5" />
              <span>{t('verifyAdminEmail.returnHomeBtn')}</span>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default VerifyAdminEmail;
