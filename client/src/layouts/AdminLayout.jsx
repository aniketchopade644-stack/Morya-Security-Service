import React from 'react';
import { Outlet, NavLink, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from 'react-i18next';
import NotificationBell from '../components/NotificationBell';
import { LayoutDashboard, FileText, CreditCard, Users, Bell, LogOut, Layers, ExternalLink, Shield, Globe, Settings } from 'lucide-react';

const AdminLayout = () => {
  const { user, logout } = useAuth();
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const currentLang = i18n.resolvedLanguage || i18n.language || 'en';
  const isMarathi = currentLang.startsWith('mr');

  const toggleLanguage = () => {
    const nextLang = isMarathi ? 'en' : 'mr';
    i18n.changeLanguage(nextLang);
    localStorage.setItem('morya_language', nextLang);
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  // Defined here (not outside) so t() is called fresh on every render/language change
  const navItems = [
    { name: t('common.adminDashboard'), path: '/admin/dashboard', icon: LayoutDashboard, end: true },
    { name: t('common.allRequests'),    path: '/admin/requests',  icon: FileText },
    { name: t('dashboard.payments'),    path: '/admin/payments',  icon: CreditCard },
    { name: t('nav.services'),          path: '/admin/services',  icon: Layers },
    { name: t('common.users'),          path: '/admin/users',     icon: Users },
    { name: t('dashboard.notifications'), path: '/admin/notifications', icon: Bell },
    { name: t('common.accountSettings'), path: '/admin/settings',  icon: Settings },
  ];

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#F3F6FA]">

      {/* Admin Sidebar */}
      <aside className="w-full md:w-56 bg-[#142B4A] text-slate-200 shrink-0 p-4 space-y-4 shadow-sm">

        {/* Logo */}
        <div className="flex items-center justify-center p-2.5 bg-white rounded-lg border border-[#E2E8F0] shadow-2xs">
          <img
            src="/morya-logo.png"
            alt="Morya Security Services logo"
            className="h-10 w-auto object-contain"
          />
        </div>

        {/* Admin badge */}
        <div className="flex items-center space-x-2 p-2.5 bg-[#2457A7] rounded-lg border border-[#2457A7]">
          <div className="w-8 h-8 rounded-lg bg-[#C62828] text-white flex items-center justify-center shrink-0">
            <Shield className="w-4 h-4" />
          </div>
          <div className="overflow-hidden">
            <p className="text-xs font-semibold text-white truncate">{user?.name}</p>
            <p className="text-[10px] text-amber-300 font-bold uppercase">{t('common.admin')}</p>
          </div>
        </div>

        {/* Nav */}
        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.end}
                className={({ isActive }) =>
                  `flex items-center px-3 py-2 rounded-md text-sm transition-colors ${
                    isActive
                      ? 'bg-[#2457A7] text-white font-bold shadow-2xs border-l-4 border-[#F2A541]'
                      : 'text-slate-200 hover:bg-[#2457A7] hover:text-white'
                  }`
                }
              >
                <Icon className="w-4 h-4 mr-2.5 shrink-0" />
                {item.name}
              </NavLink>
            );
          })}

          <div className="pt-3 border-t border-[#2457A7] mt-3 space-y-1">
            <Link
              to="/"
              className="flex items-center px-3 py-2 rounded-md text-sm text-slate-300 hover:bg-[#2457A7] hover:text-white transition-colors"
            >
              <ExternalLink className="w-4 h-4 mr-2.5 shrink-0" />
              {t('common.publicSite')}
            </Link>
            <button
              onClick={handleLogout}
              className="w-full flex items-center px-3 py-2 rounded-md text-sm text-red-300 hover:bg-[#2457A7] hover:text-white transition-colors text-left font-medium"
            >
              <LogOut className="w-4 h-4 mr-2.5 shrink-0" />
              {t('common.signOut')}
            </button>
          </div>
        </nav>
      </aside>

      {/* Main content area with Top Header Bar */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 bg-white border-b border-[#E2E8F0] px-4 sm:px-6 py-2.5 flex items-center justify-between shadow-2xs">
          <div className="flex items-center space-x-2">
            <span className="font-bold text-[#142B4A] text-xs sm:text-sm">
              {t('common.adminCommandCenter')}
            </span>
          </div>

          <div className="flex items-center space-x-3">
            {/* Top-Right Header Language Switcher */}
            <button
              onClick={toggleLanguage}
              type="button"
              className="flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold text-[#263445] bg-[#F3F6FA] border border-[#E2E8F0] rounded-md hover:bg-slate-200 transition-colors"
              title={isMarathi ? 'Switch to English' : 'मराठी भाषेत बदला'}
            >
              <Globe className="w-3.5 h-3.5 text-[#142B4A]" />
              <span>{isMarathi ? 'English' : 'मराठी'}</span>
            </button>

            <NotificationBell />
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 overflow-x-hidden">
          <Outlet />
        </main>
      </div>

    </div>
  );
};

export default AdminLayout;
