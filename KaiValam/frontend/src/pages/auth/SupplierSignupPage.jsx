import React, { useState, useRef, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Truck, AlertCircle, Upload, CheckCircle2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { PublicHeader } from '../../components/PublicHeader';
import { PublicFooter } from '../../components/PublicFooter';
import { FormField } from '../../components/FormField';
import { PasswordStrengthMeter } from '../../components/PasswordStrengthMeter';
import { ProfileImage } from '../../components/AppImages';
import { useAuth, getDashboardPathForRole } from '../../context/AuthContext';
import { extractApiError, apiClient, getAccessToken } from '../../api/client';
import { readFileAsDataUrl } from '../../utils/format';
import { buildSupplierSignupSchema } from '../../utils/validation';

const MATERIAL_CATEGORIES = [
  'Yarns & Threads',
  'Embroidery Supplies',
  'Embellishments & Beads',
  'Adhesives & Finishes',
  'Bamboo & Natural Fibers',
  'Clay & Pottery Supplies',
  'Packaging Materials',
];

export function SupplierSignupPage() {
  const { registerSupplier } = useAuth();
  const { t, i18n } = useTranslation(['auth', 'common']);
  const navigate = useNavigate();
  const errorSummaryRef = useRef(null);

  const [submitError, setSubmitError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [previewLogo, setPreviewLogo] = useState('');

  const schema = useMemo(() => buildSupplierSignupSchema(t), [t, i18n.language]);

  const {
    register,
    watch,
    setValue,
    setError,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    mode: 'onTouched',
    defaultValues: {
      businessName: '',
      ownerName: '',
      email: '',
      phone: '',
      password: '',
      confirmPassword: '',
      businessAddress: '',
      villageOrCity: '',
      district: '',
      state: 'Tamil Nadu',
      materialCategories: ['Yarns & Threads'],
      businessDescription: '',
      logoUrl: '',
    },
  });

  const watchedPassword = watch('password', '');
  const selectedCategories = watch('materialCategories', ['Yarns & Threads']);

  const toggleCategory = (cat) => {
    const exists = selectedCategories.includes(cat);
    const next = exists
      ? selectedCategories.filter((c) => c !== cat)
      : [...selectedCategories, cat];
    setValue('materialCategories', next, { shouldValidate: true, shouldTouch: true });
  };

  const handleLogoPick = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      setSubmitError(t('auth:validation.imageSizeLimit'));
      return;
    }
    try {
      const dataUrl = await readFileAsDataUrl(file);
      setPreviewLogo(dataUrl);
    } catch {
      setSubmitError(t('auth:validation.imageInvalid'));
    }
  };

  const onSubmit = async (values) => {
    setSubmitError('');
    try {
      const user = await registerSupplier({
        businessName: values.businessName.trim(),
        ownerName: values.ownerName.trim(),
        email: values.email.trim(),
        phone: values.phone.trim(),
        password: values.password,
        confirmPassword: values.confirmPassword,
        businessAddress: values.businessAddress.trim(),
        villageOrCity: values.villageOrCity.trim(),
        district: values.district.trim(),
        state: values.state.trim(),
        materialCategories: values.materialCategories,
        businessDescription: values.businessDescription.trim(),
        logoUrl: values.logoUrl?.trim() || '/images/supplier-materials-store.jpg',
        preferredLanguage: i18n.language === 'ta' ? 'ta' : 'en',
      });

      if (previewLogo?.startsWith('data:') && getAccessToken()) {
        try {
          const blob = await (await fetch(previewLogo)).blob();
          const fd = new FormData();
          fd.append('file', blob, 'supplier-logo.jpg');
          await apiClient.post('/files/upload', fd, {
            headers: { 'Content-Type': 'multipart/form-data' },
          });
        } catch {
          // Optional fallback
        }
      }

      setSuccessMsg(t('auth:supplierSignup.success'));
      navigate(getDashboardPathForRole(user.role), { replace: true });
    } catch (err) {
      const info = extractApiError(err);
      setSubmitError(info.message);
      Object.entries(info.fieldErrors || {}).forEach(([field, msg]) => {
        setError(field, { type: 'server', message: msg });
      });
      setTimeout(() => errorSummaryRef.current?.focus(), 0);
    }
  };

  const onInvalid = () => {
    setSubmitError(t('auth:validation.reviewHighlighted'));
    setTimeout(() => errorSummaryRef.current?.focus(), 0);
  };

  return (
    <div className="min-h-dvh flex flex-col bg-[#F8F6F0] text-[#252525]">
      <PublicHeader />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-10">
        <div className="bg-white rounded-3xl border border-[#245B45]/12 shadow-sm overflow-hidden">
          <div className="bg-gradient-to-r from-[#245B45] to-[#1A4433] text-[#FFF8EB] p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-11 h-11 rounded-2xl bg-[#E7AE43] text-[#252525] flex items-center justify-center shrink-0">
                <Truck className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-2xl font-extrabold">{t('auth:supplierSignup.title')}</h1>
                <p className="text-xs text-[#FFF8EB]/80 mt-0.5">{t('auth:supplierSignup.subtitle')}</p>
              </div>
            </div>
            <ProfileImage
              src={previewLogo || '/images/supplier-materials-store.jpg'}
              role="SUPPLIER"
              alt={t('auth:supplierSignup.title')}
              className="w-16 h-16 rounded-2xl border-2 border-[#E7AE43] shrink-0"
            />
          </div>

          <div className="p-6 sm:p-8 space-y-6">
            {successMsg && (
              <div role="status" className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-semibold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}

            {submitError && (
              <div
                ref={errorSummaryRef}
                tabIndex={-1}
                role="alert"
                className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-start gap-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{submitError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit, onInvalid)} noValidate className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  id="sup-businessName"
                  label={t('auth:supplierSignup.businessName')}
                  required
                  error={errors.businessName?.message}
                  {...register('businessName')}
                />
                <FormField
                  id="sup-ownerName"
                  label={t('auth:supplierSignup.ownerName')}
                  required
                  autoComplete="name"
                  error={errors.ownerName?.message}
                  {...register('ownerName')}
                />
                <FormField
                  id="sup-email"
                  label={t('auth:supplierSignup.email')}
                  type="email"
                  required
                  autoComplete="email"
                  error={errors.email?.message}
                  {...register('email')}
                />
                <FormField
                  id="sup-phone"
                  label={t('auth:supplierSignup.phone')}
                  type="tel"
                  required
                  autoComplete="tel"
                  placeholder="+91 98422 99011"
                  error={errors.phone?.message}
                  {...register('phone')}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  id="sup-password"
                  label={t('auth:supplierSignup.password')}
                  type="password"
                  required
                  autoComplete="new-password"
                  error={errors.password?.message}
                  {...register('password')}
                />
                <FormField
                  id="sup-confirmPassword"
                  label={t('auth:supplierSignup.confirmPassword')}
                  type="password"
                  required
                  autoComplete="new-password"
                  error={errors.confirmPassword?.message}
                  {...register('confirmPassword')}
                />
              </div>

              <PasswordStrengthMeter password={watchedPassword} />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  id="sup-address"
                  label={t('auth:supplierSignup.businessAddress')}
                  required
                  error={errors.businessAddress?.message}
                  {...register('businessAddress')}
                />
                <FormField
                  id="sup-city"
                  label={t('auth:supplierSignup.villageOrCity')}
                  required
                  error={errors.villageOrCity?.message}
                  {...register('villageOrCity')}
                />
                <FormField
                  id="sup-district"
                  label={t('auth:supplierSignup.district')}
                  required
                  error={errors.district?.message}
                  {...register('district')}
                />
                <FormField
                  id="sup-state"
                  label={t('auth:supplierSignup.state')}
                  required
                  error={errors.state?.message}
                  {...register('state')}
                />
              </div>

              <div className="space-y-2">
                <div className="text-xs font-bold">
                  {t('auth:supplierSignup.materialCategories')} <span className="text-rose-600">*</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {MATERIAL_CATEGORIES.map((cat) => {
                    const active = selectedCategories.includes(cat);
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => toggleCategory(cat)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer transition-colors ${
                          active
                            ? 'bg-[#245B45] text-white border-[#245B45]'
                            : 'bg-[#F8F6F0] text-[#252525]/80 border-[#245B45]/20 hover:bg-[#FFF8EB]'
                        }`}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>
                {errors.materialCategories?.message && (
                  <p role="alert" className="text-xs font-semibold text-rose-700">
                    {errors.materialCategories.message}
                  </p>
                )}
              </div>

              <FormField
                id="sup-description"
                label={t('auth:supplierSignup.businessDescription')}
                required
                error={errors.businessDescription?.message}
              >
                <textarea
                  id="sup-description"
                  rows={3}
                  placeholder={t('auth:supplierSignup.descriptionPlaceholder')}
                  className={`w-full px-3.5 py-2.5 rounded-xl bg-[#F8F6F0] border text-sm ${
                    errors.businessDescription?.message ? 'border-rose-500 bg-rose-50/40' : 'border-[#245B45]/20'
                  }`}
                  {...register('businessDescription')}
                />
              </FormField>

              <div className="p-4 rounded-2xl bg-[#F8F6F0] border border-[#245B45]/12 flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs font-bold">{t('auth:supplierSignup.logoUrl')}</div>
                <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-[#245B45]/25 text-xs font-bold text-[#245B45] cursor-pointer hover:bg-[#FFF8EB]">
                  <Upload className="w-3.5 h-3.5" />
                  {t('auth:supplierSignup.uploadLogo')}
                  <input type="file" accept="image/png,image/jpeg,image/webp" onChange={handleLogoPick} className="hidden" />
                </label>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3.5 rounded-xl bg-[#245B45] hover:bg-[#1A4433] disabled:opacity-60 text-white text-sm font-extrabold cursor-pointer transition-colors"
              >
                {isSubmitting ? t('auth:supplierSignup.submitting') : t('auth:supplierSignup.submit')}
              </button>
            </form>

            <div className="text-center text-xs text-[#252525]/70">
              {t('auth:getStarted.alreadyAccount')}{' '}
              <Link to="/signin" className="font-extrabold text-[#245B45] hover:underline">
                {t('common:nav.signIn')}
              </Link>
            </div>
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
