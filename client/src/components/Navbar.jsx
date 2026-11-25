import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import NotificationBell from './NotificationBell';
import { Shield, Menu, X, LogOut, LayoutDashboard, Globe, ChevronDown } from 'lucide-react';

const Navbar = () => {
  const { t, i18n } = useTranslation();
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('home');
  const navigate = useNavigate();
  const location = useLocation();

  const currentLang = i18n.language || 'en';
  const isMarathi = currentLang === 'mr';

  const toggleLanguage = () => {
    const nextLang = currentLang === 'en' ? 'mr' : 'en';
    i18n.changeLanguage(nextLang);
    localStorage.setItem('morya_language', nextLang);
  };

  const handleLogout = () => {
    logout();
    navigate('/');
    setMobileMenuOpen(false);
    setUserDropdownOpen(false);
  };

  // Nav links definitions
  const navLinks = [
    { id: 'home', name: t('nav.home'), path: '/', hash: null },
    { id: 'gallery', name: isMarathi ? 'छायाचित्रे' : 'Gallery', path: '/', hash: 'gallery' },
    { id: 'about', name: t('nav.about'), path: '/', hash: 'about' },
    { id: 'services', name: t('nav.services'), path: '/', hash: 'services' },
    { id: 'how-it-works', name: t('nav.howItWorks'), path: '/', hash: 'how-it-works' },
    { id: 'contact', name: t('nav.contact'), path: '/', hash: 'contact' },
  ];

  // Scrollspy: automatically update active section as user scrolls down
  useEffect(() => {
    if (location.pathname !== '/') {
      setActiveSection('');
      return;
    }

    const sections = ['contact', 'how-it-works', 'services', 'about', 'gallery'];

    const handleScroll = () => {
      const scrollY = window.scrollY;
      const windowHeight = window.innerHeight;
      const docHeight = document.documentElement.scrollHeight;

      // Top of page is Home
      if (scrollY < 180) {
        setActiveSection('home');
        return;
      }

      // If reached near bottom, activate contact
      if (windowHeight + scrollY >= docHeight - 70) {
        setActiveSection('contact');
        return;
      }

      // Check sections from bottom to top
      for (const id of sections) {
        const el = document.getElementById(id);
        if (el) {
          const rect = el.getBoundingClientRect();
          // Element is occupying the reading viewport zone
          if (rect.top <= 200 && rect.bottom >= 120) {
            setActiveSection(id);
            return;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => window.removeEventListener('scroll', handleScroll);
  }, [location.pathname]);

  // Navigate or scroll smoothly
  const handleNavClick = (e, link) => {
    e.preventDefault();
    setMobileMenuOpen(false);

    if (!link.hash) {
      // Home click
      setActiveSection('home');
      if (location.pathname === '/') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        history.replaceState(null, '', '/');
      } else {
        navigate('/');
      }
      return;
    }

    setActiveSection(link.hash);
    if (location.pathname === '/') {
      const el = document.getElementById(link.hash);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
        history.replaceState(null, '', `/#${link.hash}`);
      }
    } else {
      navigate(`/#${link.hash}`);
    }
  };

  // Scroll into view on landing with hash
  useEffect(() => {
    if (location.pathname === '/' && location.hash) {
      const id = location.hash.replace('#', '');
      setActiveSection(id);
      setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    }
  }, [location]);

  const isLinkActive = (link) => {
    if (location.pathname !== '/') {
      return location.pathname === link.path && !link.hash;
    }
    return activeSection === link.id;
  };

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-[#E2E8F0] shadow-xs transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* Logo - same as footer */}
          <Link
            to="/"
            onClick={() => setActiveSection('home')}
            className="flex items-center shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#142B4A] rounded-md transition-opacity hover:opacity-95"
            aria-label="Morya Security Services Home"
          >
            <img
              src="/morya-logo.png"
              alt="Morya Security Services logo"
              className="h-10 sm:h-11 md:h-12 lg:h-13 w-auto object-contain shrink-0"
            />
          </Link>

          {/* Desktop Nav with live scrollspy highlight */}
          <nav className="hidden lg:flex items-center space-x-1.5">
            {navLinks.map((link) => {
              const active = isLinkActive(link);
              return (
                <a
                  key={link.id}
                  href={link.hash ? `/#${link.hash}` : '/'}
                  onClick={(e) => handleNavClick(e, link)}
                  className={`px-3 py-1.5 text-sm font-medium rounded-md transition-all cursor-pointer ${
                    active
                      ? 'text-[#142B4A] bg-[#F3F6FA] font-bold shadow-2xs border border-[#E2E8F0] border-b-2 border-b-[#F2A541]'
                      : 'text-[#263445] hover:text-[#142B4A] hover:bg-[#F3F6FA]'
                  }`}
                >
                  {link.name}
                </a>
              );
            })}
          </nav>

          {/* Right Actions */}
          <div className="hidden md:flex items-center space-x-2.5">
            {/* Language Switcher */}
            <button
              onClick={toggleLanguage}
              className="flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold text-[#263445] bg-[#F3F6FA] border border-[#E2E8F0] rounded-md hover:bg-slate-200 transition-colors"
              title={isMarathi ? 'Switch to English' : 'मराठी भाषेत बदला'}
            >
              <Globe className="w-3.5 h-3.5 text-[#F2A541]" />
              <span>{isMarathi ? 'English' : 'मराठी'}</span>
            </button>

            {isAuthenticated && <NotificationBell />}

            {isAuthenticated ? (
              <div className="relative">
                <button
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className="flex items-center space-x-2 px-3 py-1.5 text-sm border border-[#E2E8F0] rounded-md hover:bg-[#F3F6FA] transition-colors"
                >
                  <div className="w-6 h-6 rounded-full bg-[#142B4A] text-white flex items-center justify-center text-xs font-bold">
                    {user?.name?.charAt(0) || 'U'}
                  </div>
                  <span className="max-w-[100px] truncate text-[#263445] font-medium">{user?.name}</span>
                  {isAdmin && (
                    <span className="bg-[#C62828] text-white text-[10px] px-1.5 py-0.5 rounded font-bold">
                      {t('common.admin')}
                    </span>
                  )}
                  <ChevronDown className="w-4 h-4 text-slate-400" />
                </button>

                {userDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-52 bg-white rounded-lg shadow-lg border border-[#E2E8F0] py-1 z-50">
                    <div className="px-4 py-2 border-b border-slate-100">
                      <p className="text-sm font-semibold text-[#263445] truncate">{user?.name}</p>
                      <p className="text-xs text-[#64748B] truncate">{user?.email}</p>
                    </div>
                    {isAdmin ? (
                      <Link
                        to="/admin/dashboard"
                        onClick={() => setUserDropdownOpen(false)}
                        className="flex items-center px-4 py-2 text-sm text-[#263445] hover:bg-[#F3F6FA]"
                      >
                        <LayoutDashboard className="w-4 h-4 mr-2 text-slate-400" />
                        {t('common.adminCommandCenter')}
                      </Link>
                    ) : (
                      <Link
                        to="/dashboard"
                        onClick={() => setUserDropdownOpen(false)}
                        className="flex items-center px-4 py-2 text-sm text-[#263445] hover:bg-[#F3F6FA]"
                      >
                        <LayoutDashboard className="w-4 h-4 mr-2 text-slate-400" />
                        {t('dashboard.userTitle')}
                      </Link>
                    )}
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center px-4 py-2 text-sm text-[#C62828] hover:bg-red-50 text-left font-medium"
                    >
                      <LogOut className="w-4 h-4 mr-2" /> {t('common.signOut')}
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Link
                  to="/login"
                  className="px-3.5 py-1.5 text-sm font-medium text-[#263445] hover:text-[#142B4A] hover:bg-[#F3F6FA] rounded-md transition-colors"
                >
                  {t('nav.login')}
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-1.5 text-sm font-semibold bg-[#142B4A] hover:bg-[#2457A7] text-white rounded-md transition-colors shadow-xs"
                >
                  {t('nav.register')}
                </Link>
              </div>
            )}
          </div>

          {/* Mobile controls */}
          <div className="flex md:hidden items-center space-x-2">
            <button
              onClick={toggleLanguage}
              className="px-2.5 py-1 text-xs font-semibold text-[#263445] bg-[#F3F6FA] border border-[#E2E8F0] rounded"
            >
              {isMarathi ? 'EN' : 'मराठी'}
            </button>
            {isAuthenticated && <NotificationBell />}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-[#263445] hover:text-[#142B4A] hover:bg-[#F3F6FA] rounded-md"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#E2E8F0] bg-white px-4 py-3 space-y-1">
          {navLinks.map((link) => {
            const active = isLinkActive(link);
            return (
              <a
                key={link.id}
                href={link.hash ? `/#${link.hash}` : '/'}
                onClick={(e) => handleNavClick(e, link)}
                className={`block px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  active
                    ? 'bg-[#F3F6FA] text-[#142B4A] font-bold border-l-3 border-[#F2A541]'
                    : 'text-[#263445] hover:bg-[#F3F6FA] hover:text-[#142B4A]'
                }`}
              >
                {link.name}
              </a>
            );
          })}

          <div className="pt-3 border-t border-[#E2E8F0]">
            {isAuthenticated ? (
              <div className="space-y-1">
                <p className="px-3 py-1 text-xs text-[#64748B]">{user?.name}</p>
                {isAdmin ? (
                  <Link
                    to="/admin/dashboard"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block px-3 py-2 text-sm rounded-md bg-[#142B4A] text-white"
                  >
                    {t('common.adminCommandCenter')}
                  </Link>
                ) : (
                  <Link
                    to="/dashboard"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block px-3 py-2 text-sm rounded-md bg-[#142B4A] hover:bg-[#2457A7] text-white"
                  >
                    {t('dashboard.userTitle')}
                  </Link>
                )}
                <button
                  onClick={handleLogout}
                  className="w-full text-left px-3 py-2 text-sm text-[#C62828] hover:bg-red-50 rounded-md"
                >
                  {t('nav.logout')}
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-center py-2 text-sm font-medium border border-[#E2E8F0] rounded-md text-[#263445] hover:bg-[#F3F6FA]"
                >
                  {t('nav.login')}
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-center py-2 text-sm font-semibold bg-[#142B4A] hover:bg-[#2457A7] text-white rounded-md"
                >
                  {t('nav.register')}
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
