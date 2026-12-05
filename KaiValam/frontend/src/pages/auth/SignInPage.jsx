import React, { useState, useRef, useMemo } from 'react';
import { Link, useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { LogIn, AlertCircle, ShieldCheck } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { PublicHeader } from '../../components/PublicHeader';
import { PublicFooter } from '../../components/PublicFooter';
import { FormField } from '../../components/FormField';
import { FallbackImage } from '../../components/AppImages';
import { CRAFT_ASSET_MAP } from '../../data/craftAssets';
import { useAuth, getDashboardPathForRole } from '../../context/AuthContext';
import { extractApiError } from '../../api/client';
import { buildSignInSchema } from '../../utils/validation';

export function SignInPage() {
  const { login } = useAuth();
  const { t, i18n } = useTranslation(['auth', 'common']);
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const isAdminHint = searchParams.get('role') === 'admin';
  const errorRef = useRef(null);

  const [submitError, setSubmitError] = useState('');
  const schema = useMemo(() => buildSignInSchema(t), [t, i18n.language]);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    mode: 'onTouched',
    defaultValues: {
      identifier: '',
      password: '',
      rememberMe: true,
    },
  });

  const onSubmit = async (values) => {
    setSubmitError('');
    try {
      const user = await login({
        identifier: values.identifier.trim(),
        password: values.password,
        rememberMe: Boolean(values.rememberMe),
      });
      const roleHome = getDashboardPathForRole(user.role);
      const from = location.state?.from;
      const target = from && from.startsWith(roleHome) ? from : roleHome;
      navigate(target, { replace: true });
    } catch (err) {
      const info = extractApiError(err);
      setSubmitError(info.message);
      setTimeout(() => errorRef.current?.focus(), 0);
    }
  };

  return (
    <div className="min-h-dvh flex flex-col bg-[#F8F6F0] text-[#252525]">
      <PublicHeader />

      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 py-10">
        <div className="max-w-4xl w-full grid grid-cols-1 lg:grid-cols-12 bg-white rounded-3xl border border-[#245B45]/12 shadow-sm overflow-hidden">
          <div className="hidden lg:flex lg:col-span-5 flex-col justify-between bg-[#245B45] text-[#FFF8EB] p-6">
            <FallbackImage
              src={isAdminHint ? CRAFT_ASSET_MAP.heroWorkshop.src : CRAFT_ASSET_MAP.handmadeJewellery.src}
              alt={isAdminHint ? t('auth:signin.adminTitle') : t('auth:signin.title')}
              className="w-full h-56 rounded-2xl border border-white/15"
              eager
            />
            <div className="space-y-2 pt-4">
              <div className="text-xs font-extrabold text-[#E7AE43] uppercase tracking-wider">
                {t('common:brandName')}
              </div>
              <div className="text-lg font-extrabold leading-snug">
                {isAdminHint ? t('auth:signin.adminTitle') : t('auth:signin.title')}
              </div>
              <p className="text-xs text-[#FFF8EB]/80 leading-relaxed">
                {isAdminHint ? t('auth:signin.adminSubtitle') : t('auth:signin.subtitle')}
              </p>
            </div>
          </div>

          <div className="lg:col-span-7 p-6 sm:p-8 space-y-6">
            <div className="flex items-start gap-3">
              <div className="w-11 h-11 rounded-2xl bg-[#245B45] text-[#E7AE43] flex items-center justify-center shrink-0">
                {isAdminHint ? <ShieldCheck className="w-5 h-5" /> : <LogIn className="w-5 h-5" />}
              </div>
              <div>
                <h1 className="text-2xl font-extrabold text-[#252525]">
                  {isAdminHint ? t('auth:signin.adminTitle') : t('auth:signin.title')}
                </h1>
                <p className="text-xs text-[#252525]/70 mt-0.5">
                  {isAdminHint ? t('auth:signin.adminSubtitle') : t('auth:signin.subtitle')}
                </p>
              </div>
            </div>

            {submitError && (
              <div
                ref={errorRef}
                tabIndex={-1}
                role="alert"
                className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-start gap-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{submitError}</span>
              </div>
            )}

            <form
              onSubmit={handleSubmit(onSubmit, () => setSubmitError(t('auth:validation.reviewHighlighted')))}
              noValidate
              className="space-y-4"
            >
              <FormField
                id="signin-identifier"
                label={t('auth:signin.identifier')}
                required
                autoComplete="username"
                placeholder={t('auth:signin.identifierPlaceholder')}
                error={errors.identifier?.message}
                {...register('identifier')}
              />

              <FormField
                id="signin-password"
                label={t('auth:signin.password')}
                type="password"
                required
                autoComplete="current-password"
                error={errors.password?.message}
                {...register('password')}
              />

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs pt-1">
                <label className="inline-flex items-center gap-2 cursor-pointer font-semibold text-[#252525]/80">
                  <input
                    type="checkbox"
                    className="accent-[#245B45] w-4 h-4"
                    {...register('rememberMe')}
                  />
                  {t('auth:signin.rememberMe')}
                </label>
                <Link to="/forgot-password" className="font-bold text-[#245B45] hover:underline">
                  {t('auth:signin.forgotPassword')}
                </Link>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3.5 rounded-xl bg-[#245B45] hover:bg-[#1A4433] disabled:opacity-60 text-white text-sm font-extrabold cursor-pointer transition-colors"
              >
                {isSubmitting ? t('auth:signin.submitting') : t('auth:signin.submit')}
              </button>
            </form>

            <div className="pt-4 border-t border-stone-100 text-center space-y-2 text-xs">
              <p className="text-[#252525]/70">{t('auth:signin.newPrompt')}</p>
              <Link
                to="/get-started"
                className="block w-full py-2.5 rounded-xl bg-[#FFF8EB] border border-[#E7AE43] text-[#252525] font-extrabold hover:bg-[#E7AE43]/20 transition-colors"
              >
                {t('auth:signin.createAccount')}
              </Link>
            </div>
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
