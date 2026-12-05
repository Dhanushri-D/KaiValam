import React, { useState, useRef, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ShoppingBag, AlertCircle, Upload, CheckCircle2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { PublicHeader } from '../../components/PublicHeader';
import { PublicFooter } from '../../components/PublicFooter';
import { FormField } from '../../components/FormField';
import { PasswordStrengthMeter } from '../../components/PasswordStrengthMeter';
import { FallbackImage } from '../../components/AppImages';
import { CRAFT_ASSET_MAP } from '../../data/craftAssets';
import { useAuth, getDashboardPathForRole } from '../../context/AuthContext';
import { extractApiError, apiClient, getAccessToken } from '../../api/client';
import { readFileAsDataUrl } from '../../utils/format';
import { buildCustomerSignupSchema } from '../../utils/validation';

export function CustomerSignupPage() {
  const { registerCustomer } = useAuth();
  const { t, i18n } = useTranslation(['auth', 'common']);
  const navigate = useNavigate();
  const errorSummaryRef = useRef(null);

  const [submitError, setSubmitError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [previewPhoto, setPreviewPhoto] = useState('');

  const schema = useMemo(() => buildCustomerSignupSchema(t), [t, i18n.language]);

  const {
    register,
    watch,
    setError,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    mode: 'onTouched',
    defaultValues: {
      fullName: '',
      email: '',
      phone: '',
      password: '',
      confirmPassword: '',
      deliveryAddress: '',
      city: '',
      district: '',
      state: 'Tamil Nadu',
      profileImageUrl: '',
    },
  });

  const watchedPassword = watch('password', '');

  const handleImagePick = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      setSubmitError(t('auth:validation.imageSizeLimit'));
      return;
    }
    try {
      const dataUrl = await readFileAsDataUrl(file);
      setPreviewPhoto(dataUrl);
    } catch {
      setSubmitError(t('auth:validation.imageInvalid'));
    }
  };

  const onSubmit = async (values) => {
    setSubmitError('');
    try {
      const user = await registerCustomer({
        fullName: values.fullName.trim(),
        email: values.email.trim(),
        phone: values.phone.trim(),
        password: values.password,
        confirmPassword: values.confirmPassword,
        deliveryAddress: values.deliveryAddress.trim(),
        city: values.city.trim(),
        district: values.district.trim(),
        state: values.state.trim(),
        profileImageUrl: values.profileImageUrl?.trim() || '/images/craft-jewellery.jpg',
        preferredLanguage: i18n.language === 'ta' ? 'ta' : 'en',
      });

      if (previewPhoto?.startsWith('data:') && getAccessToken()) {
        try {
          const blob = await (await fetch(previewPhoto)).blob();
          const fd = new FormData();
          fd.append('file', blob, 'customer-avatar.jpg');
          await apiClient.post('/files/upload', fd, {
            headers: { 'Content-Type': 'multipart/form-data' },
          });
        } catch {
          // Optional fallback
        }
      }

      setSuccessMsg(t('auth:customerSignup.success'));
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

      <main className="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-6 py-10">
        <div className="bg-white rounded-3xl border border-[#245B45]/12 shadow-sm overflow-hidden">
          <div className="bg-gradient-to-r from-[#245B45] to-[#1A4433] text-[#FFF8EB] p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-11 h-11 rounded-2xl bg-[#E7AE43] text-[#252525] flex items-center justify-center shrink-0">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-2xl font-extrabold">{t('auth:customerSignup.title')}</h1>
                <p className="text-xs text-[#FFF8EB]/80 mt-0.5">{t('auth:customerSignup.subtitle')}</p>
              </div>
            </div>
            <FallbackImage
              src={previewPhoto || CRAFT_ASSET_MAP.handmadeJewellery.src}
              alt={t('auth:customerSignup.title')}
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
                  id="cust-fullName"
                  label={t('auth:customerSignup.fullName')}
                  required
                  autoComplete="name"
                  error={errors.fullName?.message}
                  {...register('fullName')}
                />
                <FormField
                  id="cust-email"
                  label={t('auth:customerSignup.email')}
                  type="email"
                  required
                  autoComplete="email"
                  error={errors.email?.message}
                  {...register('email')}
                />
                <FormField
                  id="cust-phone"
                  label={t('auth:customerSignup.phone')}
                  type="tel"
                  required
                  autoComplete="tel"
                  placeholder="+91 98400 77889"
                  error={errors.phone?.message}
                  {...register('phone')}
                />
                <FormField
                  id="cust-city"
                  label={t('auth:customerSignup.city')}
                  required
                  error={errors.city?.message}
                  {...register('city')}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  id="cust-password"
                  label={t('auth:customerSignup.password')}
                  type="password"
                  required
                  autoComplete="new-password"
                  error={errors.password?.message}
                  {...register('password')}
                />
                <FormField
                  id="cust-confirmPassword"
                  label={t('auth:customerSignup.confirmPassword')}
                  type="password"
                  required
                  autoComplete="new-password"
                  error={errors.confirmPassword?.message}
                  {...register('confirmPassword')}
                />
              </div>

              <PasswordStrengthMeter password={watchedPassword} />

              <FormField
                id="cust-address"
                label={t('auth:customerSignup.deliveryAddress')}
                required
                autoComplete="street-address"
                error={errors.deliveryAddress?.message}
                {...register('deliveryAddress')}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  id="cust-district"
                  label={t('auth:customerSignup.district')}
                  required
                  error={errors.district?.message}
                  {...register('district')}
                />
                <FormField
                  id="cust-state"
                  label={t('auth:customerSignup.state')}
                  required
                  error={errors.state?.message}
                  {...register('state')}
                />
              </div>

              <div className="p-4 rounded-2xl bg-[#F8F6F0] border border-[#245B45]/12 flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs font-bold">{t('auth:customerSignup.profilePhoto')}</div>
                <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-[#245B45]/25 text-xs font-bold text-[#245B45] cursor-pointer hover:bg-[#FFF8EB]">
                  <Upload className="w-3.5 h-3.5" />
                  {t('auth:artisanSignup.uploadPhoto')}
                  <input type="file" accept="image/png,image/jpeg,image/webp" onChange={handleImagePick} className="hidden" />
                </label>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3.5 rounded-xl bg-[#245B45] hover:bg-[#1A4433] disabled:opacity-60 text-white text-sm font-extrabold cursor-pointer transition-colors"
              >
                {isSubmitting ? t('auth:customerSignup.submitting') : t('auth:customerSignup.submit')}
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
