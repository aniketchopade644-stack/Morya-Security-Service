import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import Footer from '../components/Footer';
import NotificationBell from '../components/NotificationBell';
import { 
  LayoutDashboard, 
  ShieldPlus, 
  FileText, 
  Receipt, 
  CreditCard, 
  Bell, 
  User, 
  LogOut, 
  Globe, 
  Menu, 
  X,
  Phone,
  Shield
} from 'lucide-react';

const UserLayout = () => {
  const { t, i18n } = useTranslation();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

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

  // Nav items fresh on every render/language change
  const navItems = [
    { name: t('dashboard.welcome'),      path: '/dashboard',                icon: LayoutDashboard, end: true },
    { name: t('hero.ctaRequest'),         path: '/dashboard/requests/new',   icon: ShieldPlus, highlight: true },
    { name: t('dashboard.myRequests'),    path: '/dashboard/requests',       icon: FileText },
    { name: t('dashboard.myEstimates'),   path: '/dashboard/estimates',      icon: Receipt },
    { name: t('dashboard.payments'),      path: '/dashboard/payments',       icon: CreditCard },
    { name: t('dashboard.notifications'), path: '/dashboard/notifications',  icon: Bell },
    { name: t('dashboard.profile'),       path: '/dashboard/profile',        icon: User },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-[#F3F6FA]">
      
      {/* Top Header Bar */}
      <header className="sticky top-0 z-30 bg-white border-b border-[#E2E8F0] px-4 sm:px-6 py-2.5 flex items-center justify-between shadow-2xs">
        <div className="flex items-center space-x-3">
          {/* Mobile hamburger toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-1.5 rounded-lg text-[#263445] hover:bg-[#F3F6FA] hover:text-[#142B4A] transition-colors"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <Link to="/" className="flex items-center space-x-2">
            <img
              src="/morya-logo.png"
              alt="Morya Security Services"
              className="h-8 sm:h-9 w-auto object-contain"
            />
            <span className="font-bold text-[#142B4A] text-xs sm:text-sm hidden sm:inline">
              {isMarathi ? 'वापरकर्ता सुरक्षा पोर्टल' : 'User Security Portal'}
            </span>
          </Link>
        </div>

        <div className="flex items-center space-x-2 sm:space-x-3">
          {/* Top Header Language Switcher */}
          <button
            onClick={toggleLanguage}
            type="button"
            className="flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold text-[#263445] bg-[#F3F6FA] border border-[#E2E8F0] rounded-lg hover:bg-slate-200 transition-colors"
            title={isMarathi ? 'Switch to English' : 'मराठी भाषेत बदला'}
          >
            <Globe className="w-3.5 h-3.5 text-[#F2A541]" />
            <span>{isMarathi ? 'English' : 'मराठी'}</span>
          </button>

          <NotificationBell />
        </div>
      </header>

      <div className="flex flex-1 flex-col md:flex-row">

        {/* Sidebar */}
        <aside className={`${mobileMenuOpen ? 'block' : 'hidden'} md:block w-full md:w-64 bg-white border-r border-[#E2E8F0] shrink-0 p-4 space-y-4`}>

          {/* User info */}
          <div className="flex items-center space-x-3 p-3 bg-[#F3F6FA] rounded-xl border border-[#E2E8F0]">
            <div className="w-9 h-9 rounded-full bg-[#142B4A] text-white flex items-center justify-center text-xs font-bold shrink-0 shadow-2xs">
              {user?.name?.charAt(0) || 'U'}
            </div>
            <div className="overflow-hidden flex-1">
              <p className="text-xs font-bold text-[#142B4A] truncate">{user?.name}</p>
              <p className="text-[11px] text-[#64748B] truncate">{user?.mobile || user?.email}</p>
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
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center px-3.5 py-2.5 rounded-lg text-sm transition-all ${
                      isActive
                        ? 'bg-[#142B4A] text-white shadow-2xs font-semibold'
                        : item.highlight
                        ? 'text-[#142B4A] bg-[#fef6ec] border border-[#F2A541]/40 font-bold hover:bg-[#fdebd3]'
                        : 'text-[#263445] hover:bg-[#F3F6FA] hover:text-[#142B4A] font-medium'
                    }`
                  }
                >
                  <Icon className={`w-4 h-4 mr-2.5 shrink-0 ${item.highlight ? 'text-[#F2A541]' : ''}`} />
                  <span className="truncate">{item.name}</span>
                </NavLink>
              );
            })}

            <div className="pt-3 border-t border-[#E2E8F0] mt-3">
              <button
                onClick={handleLogout}
                className="w-full flex items-center px-3.5 py-2.5 rounded-lg text-sm text-[#C62828] hover:bg-red-50 transition-colors text-left font-medium"
              >
                <LogOut className="w-4 h-4 mr-2.5 shrink-0" />
                {t('common.signOut')}
              </button>
            </div>
          </nav>

          {/* Help Contact */}
          <div className="p-3.5 bg-[#F3F6FA] rounded-xl border border-[#E2E8F0] text-xs text-[#64748B] space-y-1.5">
            <div className="flex items-center space-x-1.5 font-bold text-[#142B4A]">
              <Phone className="w-3.5 h-3.5 text-[#F2A541]" />
              <span>{t('common.help')}:</span>
            </div>
            <p className="text-[#263445] font-medium pl-5">8766895605 ({t('common.founder')})</p>
            <p className="text-[#263445] font-medium pl-5">9511296374 ({t('common.incharge')})</p>
          </div>
        </aside>

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col min-w-0">
          <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-x-hidden bg-[#F3F6FA]">
            <Outlet />
          </main>
        </div>

      </div>

      <Footer />
    </div>
  );
};

export default UserLayout;
