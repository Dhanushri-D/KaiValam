import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Menu,
  X,
  Search,
  Bell,
  Sprout,
  CheckCircle2,
  AlertTriangle,
  Info,
  LogOut,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useErp } from '../context/ErpContext';
import { useAuth } from '../context/AuthContext';
import { LanguageSwitcher } from './LanguageSwitcher';
import { ProfileImage } from './AppImages';

export function PortalShell({
  portalSubtitle,
  navItems,
  activeNav,
  onSelectNav,
  sidebarHeaderExtra,
  sidebarFooter,
  children,
}) {
  const {
    globalSearch,
    setGlobalSearch,
    notifications,
    markAllNotificationsRead,
    toasts,
  } = useErp();
  const { user, logout } = useAuth();
  const { t } = useTranslation('common');
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);

  const unreadCount = notifications.filter((n) => n.unread).length;

  const handleLogout = async () => {
    setAccountOpen(false);
    await logout(() => navigate('/', { replace: true, state: { loggedOut: true } }));
  };

  return (
    <div className="min-h-dvh flex bg-[#F8F6F0] text-[#252525]">
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Left Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-68 bg-[#245B45] text-[#FFF8EB] flex flex-col transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="px-5 py-4 flex items-center justify-between border-b border-white/10">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#E7AE43] text-[#252525] flex items-center justify-center shrink-0">
              <Sprout className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="font-extrabold text-sm truncate">{t('brandName')}</div>
              <div className="text-[10px] text-[#E7AE43] font-bold truncate">{portalSubtitle}</div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="lg:hidden p-1 rounded-lg hover:bg-white/10 cursor-pointer"
            aria-label={t('header.closeMenu')}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {sidebarHeaderExtra && <div className="px-3 pt-3">{sidebarHeaderExtra}</div>}

        <nav className="flex-1 px-3 py-3 space-y-1 overflow-y-auto thin-scroll" aria-label="Portal navigation">
          {navItems.map(({ key, label, icon: Icon, badge, dividerBefore }) => {
            const active = activeNav === key;
            return (
              <React.Fragment key={key}>
                {dividerBefore && <div className="my-2 border-t border-white/10" />}
                <button
                  type="button"
                  onClick={() => {
                    onSelectNav(key);
                    setMobileOpen(false);
                  }}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    active
                      ? 'bg-[#FFF8EB] text-[#245B45] shadow-sm'
                      : 'text-[#FFF8EB]/85 hover:bg-white/10'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-[#245B45]' : 'text-[#E7AE43]'}`} />
                    <span className="truncate">{label}</span>
                  </span>
                  {badge ? (
                    <span className="px-2 py-0.5 rounded-full bg-[#E7AE43] text-[#252525] text-[10px] font-extrabold">
                      {badge}
                    </span>
                  ) : null}
                </button>
              </React.Fragment>
            );
          })}
        </nav>

        {sidebarFooter && <div className="p-3 border-t border-white/10">{sidebarFooter}</div>}
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#245B45]/10 px-4 sm:px-6 py-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 flex-1 min-w-[180px] max-w-md">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="lg:hidden p-2 rounded-xl bg-[#F8F6F0] text-[#245B45] cursor-pointer"
                aria-label={t('header.openMenu')}
              >
                <Menu className="w-5 h-5" />
              </button>
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#252525]/45 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={globalSearch}
                  onChange={(e) => setGlobalSearch(e.target.value)}
                  placeholder={t('searchPlaceholder')}
                  className="w-full pl-10 pr-4 py-2 text-xs sm:text-sm rounded-xl bg-[#F8F6F0] border border-[#245B45]/15 focus:outline-none focus:ring-2 focus:ring-[#245B45]/30"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="hidden sm:inline-flex items-center px-3 py-1.5 rounded-xl bg-[#245B45]/10 text-[#245B45] text-[11px] font-extrabold">
                {portalSubtitle}
              </span>

              <LanguageSwitcher compact />

              {/* Notifications */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setNotifOpen((v) => !v)}
                  className="relative p-2 rounded-xl bg-[#F8F6F0] hover:bg-[#245B45]/10 text-[#252525] cursor-pointer"
                  aria-label={t('header.notifications')}
                >
                  <Bell className="w-4 h-4" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#E7AE43] text-[#252525] text-[10px] font-extrabold flex items-center justify-center">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {notifOpen && (
                  <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-xl border border-[#245B45]/15 z-50 overflow-hidden">
                    <div className="px-4 py-3 bg-[#FFF8EB] border-b border-[#245B45]/10 flex items-center justify-between">
                      <span className="text-xs font-bold text-[#245B45]">{t('header.notifications')}</span>
                      <button
                        type="button"
                        onClick={markAllNotificationsRead}
                        className="text-[11px] font-semibold text-[#245B45] hover:underline cursor-pointer"
                      >
                        {t('header.markAllRead')}
                      </button>
                    </div>
                    <div className="max-h-72 overflow-y-auto divide-y divide-stone-100">
                      {notifications.length === 0 ? (
                        <p className="px-4 py-4 text-xs text-[#252525]/60">{t('states.noNotifications')}</p>
                      ) : (
                        notifications.map((n) => (
                          <button
                            key={n.id}
                            type="button"
                            onClick={() => {
                              if (n.targetRoute) navigate(n.targetRoute);
                              if (n.targetNav) onSelectNav(n.targetNav);
                              setNotifOpen(false);
                            }}
                            className={`w-full text-left px-4 py-3 hover:bg-[#F8F6F0] cursor-pointer ${
                              n.unread ? 'bg-[#FFF8EB]/50' : ''
                            }`}
                          >
                            <div className="flex justify-between text-xs font-bold">
                              <span>{n.title}</span>
                              <span className="text-[10px] text-[#252525]/50 font-normal">{n.time}</span>
                            </div>
                            <p className="text-xs text-[#252525]/70 mt-0.5">{n.message}</p>
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Authenticated User Menu & Logout */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setAccountOpen((v) => !v)}
                  className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-[#F8F6F0] hover:bg-[#245B45]/10 border border-[#245B45]/12 text-xs font-bold text-[#252525] cursor-pointer"
                  aria-expanded={accountOpen}
                >
                  <ProfileImage
                    src={user?.profileImageUrl}
                    role={user?.role}
                    alt={user?.fullName || t('header.myAccount')}
                    className="w-6 h-6 rounded-lg shrink-0"
                  />
                  <span className="max-w-[120px] truncate">{user?.fullName || t('header.myAccount')}</span>
                </button>
                {accountOpen && (
                  <div className="absolute right-0 mt-2 w-60 bg-white rounded-2xl shadow-xl border border-[#245B45]/15 z-50 p-3 space-y-2 text-xs">
                    <div className="pb-2 border-b border-stone-100">
                      <div className="text-[10px] text-[#252525]/55">{t('header.signedInAs')}</div>
                      <div className="font-extrabold text-[#252525] truncate">{user?.fullName}</div>
                      <div className="text-[11px] text-[#252525]/60 truncate">{user?.email}</div>
                      <span className="inline-block mt-1 px-2 py-0.5 rounded-full bg-[#FFF8EB] text-[#8F6111] text-[10px] font-extrabold">
                        {user?.role ? t(`roles.${user.role}`, { defaultValue: user.role }) : ''}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-rose-700 hover:bg-rose-50 font-bold cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      {t('actions.logout')}
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-7 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Live Toasts */}
      {toasts.length > 0 && (
        <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm">
          {toasts.map((toast) => (
            <div
              key={toast.id}
              role="status"
              className={`flex items-start gap-2.5 px-4 py-3 rounded-xl shadow-lg border text-xs font-semibold ${
                toast.type === 'warning'
                  ? 'bg-[#FFF8EB] border-[#E7AE43] text-[#252525]'
                  : toast.type === 'info'
                  ? 'bg-white border-sky-200 text-[#252525]'
                  : 'bg-[#245B45] border-[#1A4433] text-[#FFF8EB]'
              }`}
            >
              {toast.type === 'warning' ? (
                <AlertTriangle className="w-4 h-4 text-[#C99129] shrink-0 mt-0.5" />
              ) : toast.type === 'info' ? (
                <Info className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
              ) : (
                <CheckCircle2 className="w-4 h-4 text-[#E7AE43] shrink-0 mt-0.5" />
              )}
              <span>{toast.message}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
