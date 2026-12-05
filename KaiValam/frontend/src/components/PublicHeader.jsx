import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Sprout, Menu, X, ArrowRight, LogIn } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuth, getDashboardPathForRole } from '../context/AuthContext';
import { LanguageSwitcher } from './LanguageSwitcher';

export function PublicHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { isAuthenticated, user, logout } = useAuth();
  const { t } = useTranslation('common');
  const location = useLocation();
  const navigate = useNavigate();

  const scrollOrNavigate = (hashId) => {
    setMenuOpen(false);
    if (location.pathname !== '/') {
      navigate(`/#${hashId}`);
      setTimeout(() => {
        document.getElementById(hashId)?.scrollIntoView({ behavior: 'smooth' });
      }, 120);
    } else {
      document.getElementById(hashId)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleLogout = async () => {
    setMenuOpen(false);
    await logout(() => navigate('/', { replace: true, state: { loggedOut: true } }));
  };

  const roleLabel = user?.role ? t(`roles.${user.role}`, { defaultValue: user.role }) : '';

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#245B45]/12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        <Link to="/" className="flex items-center gap-2.5 shrink-0">
          <div className="w-10 h-10 rounded-xl bg-[#245B45] text-[#E7AE43] flex items-center justify-center shadow-xs">
            <Sprout className="w-6 h-6" />
          </div>
          <div>
            <div className="font-extrabold text-base sm:text-lg text-[#245B45] leading-tight">
              {t('brandName')}
            </div>
            <div className="text-[10px] text-[#252525]/65 font-semibold tracking-wide">
              {t('brandTagline')}
            </div>
          </div>
        </Link>

        <nav className="hidden lg:flex items-center gap-5 text-sm font-semibold text-[#252525]/80" aria-label="Public navigation">
          <Link to="/" className="hover:text-[#245B45] transition-colors">{t('nav.home')}</Link>
          <button type="button" onClick={() => scrollOrNavigate('about')} className="hover:text-[#245B45] transition-colors cursor-pointer">
            {t('nav.about')}
          </button>
          <button type="button" onClick={() => scrollOrNavigate('features')} className="hover:text-[#245B45] transition-colors cursor-pointer">
            {t('nav.features')}
          </button>
          <Link to="/marketplace" className="hover:text-[#245B45] transition-colors">
            {t('nav.marketplace')}
          </Link>
          <button type="button" onClick={() => scrollOrNavigate('contact')} className="hover:text-[#245B45] transition-colors cursor-pointer">
            {t('nav.contact')}
          </button>
        </nav>

        <div className="hidden lg:flex items-center gap-2.5">
          <LanguageSwitcher />
          {isAuthenticated && user ? (
            <>
              <Link
                to={getDashboardPathForRole(user.role)}
                className="px-4 py-2 rounded-xl bg-[#245B45] hover:bg-[#1A4433] text-white text-xs font-bold transition-colors"
              >
                {t('nav.openPortal', { role: roleLabel })}
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="px-3.5 py-2 rounded-xl border border-[#245B45]/20 text-xs font-bold text-[#252525] hover:bg-[#F8F6F0] cursor-pointer"
              >
                {t('actions.logout')}
              </button>
            </>
          ) : (
            <>
              <Link
                to="/signin"
                className="px-4 py-2 rounded-xl border border-[#245B45]/20 text-xs font-bold text-[#245B45] hover:bg-[#FFF8EB] flex items-center gap-1.5 transition-colors"
              >
                <LogIn className="w-3.5 h-3.5" />
                {t('nav.signIn')}
              </Link>
              <Link
                to="/get-started"
                className="px-4 py-2 rounded-xl bg-[#E7AE43] hover:bg-[#d89e32] text-[#252525] text-xs font-extrabold flex items-center gap-1.5 shadow-xs transition-colors"
              >
                {t('nav.getStarted')}
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </>
          )}
        </div>

        <div className="flex lg:hidden items-center gap-2">
          <LanguageSwitcher compact />
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            className="p-2 rounded-xl bg-[#F8F6F0] text-[#245B45] cursor-pointer"
            aria-label={t('header.openMenu')}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="lg:hidden border-t border-[#245B45]/10 bg-white px-4 py-4 space-y-3 text-sm font-semibold">
          <div className="flex flex-col gap-2">
            <Link to="/" onClick={() => setMenuOpen(false)} className="py-1.5 text-[#252525]">{t('nav.home')}</Link>
            <button type="button" onClick={() => scrollOrNavigate('about')} className="py-1.5 text-left text-[#252525]">{t('nav.about')}</button>
            <button type="button" onClick={() => scrollOrNavigate('features')} className="py-1.5 text-left text-[#252525]">{t('nav.features')}</button>
            <Link to="/marketplace" onClick={() => setMenuOpen(false)} className="py-1.5 text-[#252525]">{t('nav.marketplace')}</Link>
            <button type="button" onClick={() => scrollOrNavigate('contact')} className="py-1.5 text-left text-[#252525]">{t('nav.contact')}</button>
          </div>
          <div className="pt-2 border-t border-stone-100 flex flex-col gap-2">
            {isAuthenticated && user ? (
              <>
                <Link
                  to={getDashboardPathForRole(user.role)}
                  onClick={() => setMenuOpen(false)}
                  className="w-full py-2.5 text-center rounded-xl bg-[#245B45] text-white text-xs font-bold"
                >
                  {t('nav.openPortal', { role: roleLabel })}
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full py-2.5 text-center rounded-xl border border-rose-200 text-rose-700 text-xs font-bold"
                >
                  {t('actions.logout')}
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/signin"
                  onClick={() => setMenuOpen(false)}
                  className="w-full py-2.5 text-center rounded-xl border border-[#245B45]/25 text-[#245B45] text-xs font-bold"
                >
                  {t('nav.signIn')}
                </Link>
                <Link
                  to="/get-started"
                  onClick={() => setMenuOpen(false)}
                  className="w-full py-2.5 text-center rounded-xl bg-[#E7AE43] text-[#252525] text-xs font-extrabold"
                >
                  {t('nav.getStarted')}
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
