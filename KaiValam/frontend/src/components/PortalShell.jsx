import React, { useEffect, useRef, useState } from 'react';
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
  Camera,
  Pencil,
  Save,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useErp } from '../context/ErpContext';
import { useAuth } from '../context/AuthContext';
import { LanguageSwitcher } from './LanguageSwitcher';
import { ProfileImage } from './AppImages';
import { erpApi } from '../api/erpApi';
import { extractApiError } from '../api/client';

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
  const { user, logout, updateProfile } = useAuth();
  const { t } = useTranslation('common');
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [profileEditorOpen, setProfileEditorOpen] = useState(false);
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileError, setProfileError] = useState('');
  const [profileDraft, setProfileDraft] = useState({});
  const [profileImageFile, setProfileImageFile] = useState(null);
  const [profileImagePreview, setProfileImagePreview] = useState('');
  const accountRef = useRef(null);
  const notificationRef = useRef(null);

  const unreadCount = notifications.filter((n) => n.unread).length;

  useEffect(() => {
    const closeMenusOnOutsideClick = (event) => {
      if (!accountRef.current?.contains(event.target)) setAccountOpen(false);
      if (!notificationRef.current?.contains(event.target)) setNotifOpen(false);
    };
    const closeMenusOnEscape = (event) => {
      if (event.key === 'Escape') {
        setAccountOpen(false);
        setNotifOpen(false);
      }
    };
    document.addEventListener('pointerdown', closeMenusOnOutsideClick);
    document.addEventListener('keydown', closeMenusOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeMenusOnOutsideClick);
      document.removeEventListener('keydown', closeMenusOnEscape);
    };
  }, []);

  useEffect(() => {
    if (!profileImagePreview) return undefined;
    return () => URL.revokeObjectURL(profileImagePreview);
  }, [profileImagePreview]);

  const openProfileEditor = async () => {
    setAccountOpen(false);
    setProfileEditorOpen(true);
    setProfileLoading(true);
    setProfileError('');
    setProfileImageFile(null);
    setProfileImagePreview('');
    try {
      let roleProfile = {};
      if (user?.role === 'ARTISAN') {
        roleProfile = (await erpApi.getMyArtisanProfile()).data?.data || {};
      } else if (user?.role === 'SUPPLIER') {
        roleProfile = (await erpApi.getMySupplierProfile()).data?.data || {};
      } else if (user?.role === 'CUSTOMER') {
        roleProfile = (await erpApi.getMyCustomerProfile()).data?.data || {};
      }
      setProfileDraft({
        ...roleProfile,
        fullName: user?.fullName || roleProfile.fullName || roleProfile.ownerName || '',
        phone: user?.phone || roleProfile.phone || '',
        profileImageUrl: user?.profileImageUrl || roleProfile.profileImageUrl || roleProfile.logoUrl || '',
        category: roleProfile.category || '',
        skillsText: (roleProfile.skills || []).join(', '),
        materialCategoriesText: (roleProfile.materialCategories || []).join(', '),
        clusterInfo: roleProfile.groupName || '',
        businessAddress: roleProfile.address || '',
        deliveryAddress: roleProfile.deliveryAddress || '',
      });
    } catch (error) {
      setProfileError(extractApiError(error).message);
    } finally {
      setProfileLoading(false);
    }
  };

  const handleProfileImageChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type) || file.size > 5 * 1024 * 1024) {
      setProfileError(t('profile.imageError'));
      event.target.value = '';
      return;
    }
    setProfileError('');
    setProfileImageFile(file);
    setProfileImagePreview(URL.createObjectURL(file));
  };

  const saveProfile = async (event) => {
    event.preventDefault();
    setProfileSaving(true);
    setProfileError('');
    try {
      let imageUrl = profileDraft.profileImageUrl;
      if (profileImageFile) {
        const uploadResponse = await erpApi.uploadImage(profileImageFile);
        imageUrl = uploadResponse.data?.data?.url;
        if (!imageUrl) throw new Error('The uploaded image did not return a URL.');
      }

      const payload = {
        fullName: user?.role === 'SUPPLIER' ? profileDraft.ownerName : profileDraft.fullName,
        phone: profileDraft.phone,
        profileImageUrl: imageUrl,
      };
      if (user?.role === 'ARTISAN') {
        Object.assign(payload, {
          businessName: profileDraft.businessName,
          category: profileDraft.category,
          skills: profileDraft.skillsText.split(',').map((skill) => skill.trim()).filter(Boolean),
          experienceYears: Number(profileDraft.experienceYears),
          clusterInfo: profileDraft.clusterInfo,
          address: profileDraft.businessAddress,
          village: profileDraft.village,
          district: profileDraft.district,
          state: profileDraft.state,
          description: profileDraft.description,
        });
      } else if (user?.role === 'SUPPLIER') {
        Object.assign(payload, {
          businessName: profileDraft.businessName,
          ownerName: profileDraft.ownerName,
          businessAddress: profileDraft.businessAddress,
          villageOrCity: profileDraft.villageOrCity,
          district: profileDraft.district,
          state: profileDraft.state,
          materialCategories: profileDraft.materialCategoriesText
            .split(',').map((category) => category.trim()).filter(Boolean),
          businessDescription: profileDraft.businessDescription,
          logoUrl: imageUrl,
        });
      } else if (user?.role === 'CUSTOMER') {
        Object.assign(payload, {
          deliveryAddress: profileDraft.deliveryAddress,
          city: profileDraft.city,
          district: profileDraft.district,
          state: profileDraft.state,
        });
      }

      await updateProfile(payload);
      setProfileEditorOpen(false);
    } catch (error) {
      setProfileError(extractApiError(error).message);
    } finally {
      setProfileSaving(false);
    }
  };

  const updateDraft = (field) => (event) => {
    setProfileDraft((previous) => ({ ...previous, [field]: event.target.value }));
  };

  const profileField = (field, label, options = {}) => (
    <label key={field} className="block space-y-1.5">
      <span className="text-xs font-bold">{label}</span>
      {options.multiline ? (
        <textarea
          value={profileDraft[field] || ''}
          onChange={updateDraft(field)}
          rows={options.rows || 3}
          required={options.required}
          className="w-full px-3 py-2 rounded-xl bg-[#F8F6F0] border border-[#245B45]/20 text-sm focus:outline-none focus:ring-2 focus:ring-[#245B45]/30"
        />
      ) : (
        <input
          type={options.type || 'text'}
          min={options.min}
          max={options.max}
          required={options.required}
          value={profileDraft[field] ?? ''}
          onChange={updateDraft(field)}
          className="w-full px-3 py-2 rounded-xl bg-[#F8F6F0] border border-[#245B45]/20 text-sm focus:outline-none focus:ring-2 focus:ring-[#245B45]/30"
        />
      )}
    </label>
  );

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
              <div className="relative" ref={notificationRef}>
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
              <div className="relative" ref={accountRef}>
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
                      onClick={openProfileEditor}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-[#245B45] hover:bg-[#F8F6F0] font-bold cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      {t('profile.edit')}
                    </button>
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

      {profileEditorOpen && (
        <div
          className="fixed inset-0 z-[70] bg-black/50 flex items-center justify-center p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !profileSaving) setProfileEditorOpen(false);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="profile-editor-title"
            className="w-full max-w-2xl max-h-[90dvh] overflow-y-auto rounded-2xl bg-white shadow-2xl"
          >
            <header className="sticky top-0 z-10 flex items-center justify-between gap-4 px-5 py-4 border-b border-[#245B45]/10 bg-white">
              <div>
                <h2 id="profile-editor-title" className="text-lg font-extrabold text-[#245B45]">{t('profile.title')}</h2>
                <p className="mt-0.5 text-xs text-[#252525]/60">{t('profile.emailNote')}</p>
              </div>
              <button
                type="button"
                onClick={() => setProfileEditorOpen(false)}
                aria-label={t('actions.close')}
                className="p-2 rounded-lg hover:bg-[#F8F6F0] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </header>
            {profileLoading ? (
              <p className="p-6 text-sm text-[#252525]/60">{t('profile.loading')}</p>
            ) : (
              <form onSubmit={saveProfile} className="p-5 space-y-5">
                {profileError && <p role="alert" className="p-3 rounded-xl bg-rose-50 text-rose-800 text-sm">{profileError}</p>}
                <div className="flex items-center gap-4">
                  <ProfileImage
                    src={profileImagePreview || profileDraft.profileImageUrl}
                    role={user?.role}
                    alt={profileDraft.fullName || t('profile.title')}
                    className="w-16 h-16 rounded-2xl"
                  />
                  <label className="inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-[#245B45]/20 text-xs font-bold text-[#245B45] cursor-pointer hover:bg-[#F8F6F0]">
                    <Camera className="w-4 h-4" />
                    {t('profile.changePhoto')}
                    <input type="file" accept="image/png,image/jpeg,image/webp" onChange={handleProfileImageChange} className="sr-only" />
                  </label>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {user?.role === 'SUPPLIER'
                    ? profileField('ownerName', t('profile.ownerName'), { required: true })
                    : profileField('fullName', t('profile.fullName'), { required: true })}
                  {profileField('phone', t('profile.phone'), { type: 'tel', required: true })}
                  <label className="block space-y-1.5">
                    <span className="text-xs font-bold">{t('profile.email')}</span>
                    <input value={user?.email || ''} readOnly className="w-full px-3 py-2 rounded-xl bg-stone-100 border border-stone-200 text-sm text-stone-500" />
                  </label>
                  {user?.role === 'ARTISAN' && (
                    <>
                      {profileField('businessName', t('profile.businessName'))}
                      {profileField('category', t('profile.category'), { required: true })}
                      {profileField('experienceYears', t('profile.experienceYears'), { type: 'number', min: 0, max: 80 })}
                      {profileField('skillsText', t('profile.skills'))}
                      {profileField('clusterInfo', t('profile.clusterInfo'))}
                      {profileField('businessAddress', t('profile.address'), { required: true })}
                      {profileField('village', t('profile.village'), { required: true })}
                      {profileField('district', t('profile.district'), { required: true })}
                      {profileField('state', t('profile.state'), { required: true })}
                      {profileField('description', t('profile.description'), { multiline: true })}
                    </>
                  )}
                  {user?.role === 'SUPPLIER' && (
                    <>
                      {profileField('businessName', t('profile.businessName'), { required: true })}
                      {profileField('businessAddress', t('profile.address'), { required: true })}
                      {profileField('villageOrCity', t('profile.city'), { required: true })}
                      {profileField('district', t('profile.district'), { required: true })}
                      {profileField('state', t('profile.state'), { required: true })}
                      {profileField('materialCategoriesText', t('profile.materialCategories'), { required: true })}
                      {profileField('businessDescription', t('profile.description'), { multiline: true, required: true })}
                    </>
                  )}
                  {user?.role === 'CUSTOMER' && (
                    <>
                      {profileField('deliveryAddress', t('profile.deliveryAddress'), { multiline: true, required: true })}
                      {profileField('city', t('profile.city'), { required: true })}
                      {profileField('district', t('profile.district'), { required: true })}
                      {profileField('state', t('profile.state'), { required: true })}
                    </>
                  )}
                </div>
                <div className="flex justify-end gap-2 border-t border-[#245B45]/10 pt-4">
                  <button
                    type="button"
                    onClick={() => setProfileEditorOpen(false)}
                    disabled={profileSaving}
                    className="px-4 py-2 rounded-xl border border-[#245B45]/20 text-sm font-bold cursor-pointer disabled:opacity-50"
                  >
                    {t('actions.cancel')}
                  </button>
                  <button
                    type="submit"
                    disabled={profileSaving}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#245B45] text-white text-sm font-bold cursor-pointer disabled:opacity-50"
                  >
                    <Save className="w-4 h-4" />
                    {profileSaving ? t('profile.saving') : t('actions.save')}
                  </button>
                </div>
              </form>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
