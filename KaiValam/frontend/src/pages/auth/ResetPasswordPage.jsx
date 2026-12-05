import React, { useState, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ShieldCheck, CheckCircle2, AlertCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { PublicHeader } from '../../components/PublicHeader';
import { PublicFooter } from '../../components/PublicFooter';
import { FormField } from '../../components/FormField';
import { PasswordStrengthMeter } from '../../components/PasswordStrengthMeter';
import { apiClient, extractApiError } from '../../api/client';
import { buildResetPasswordSchema } from '../../utils/validation';

export function ResetPasswordPage() {
  const { t, i18n } = useTranslation('auth');
  const [searchParams] = useSearchParams();
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');
  const schema = useMemo(() => buildResetPasswordSchema(t), [t, i18n.language]);

  const {
    register,
    watch,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    mode: 'onTouched',
    defaultValues: {
      token: searchParams.get('token') || '',
      newPassword: '',
      confirmPassword: '',
    },
  });

  const watchedNewPassword = watch('newPassword', '');

  const onSubmit = async (values) => {
    setError('');
    try {
      await apiClient.post('/auth/reset-password', {
        token: values.token.trim(),
        newPassword: values.newPassword,
        confirmPassword: values.confirmPassword,
      });
      setDone(true);
    } catch (err) {
      setError(extractApiError(err).message);
    }
  };

  return (
    <div className="min-h-dvh flex flex-col bg-[#F8F6F0] text-[#252525]">
      <PublicHeader />

      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 py-12">
        <div className="max-w-md w-full bg-white rounded-3xl border border-[#245B45]/12 shadow-sm p-6 sm:p-8 space-y-6">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#245B45] text-[#E7AE43] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold text-[#252525]">{t('resetPassword.title')}</h1>
              <p className="text-xs text-[#252525]/70 mt-0.5">{t('resetPassword.subtitle')}</p>
            </div>
          </div>

          {done ? (
            <div role="status" className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs space-y-3">
              <div className="flex items-center gap-2 font-bold">
                <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                {t('resetPassword.success')}
              </div>
              <Link to="/signin" className="inline-block px-4 py-2 rounded-xl bg-[#245B45] text-white font-bold">
                {t('forgotPassword.backToSignIn')}
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
              {error && (
                <div role="alert" className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <FormField
                id="rp-token"
                label={t('resetPassword.token')}
                required
                error={errors.token?.message}
                {...register('token')}
              />

              <FormField
                id="rp-newPassword"
                label={t('resetPassword.newPassword')}
                type="password"
                required
                autoComplete="new-password"
                error={errors.newPassword?.message}
                {...register('newPassword')}
              />

              <PasswordStrengthMeter password={watchedNewPassword} />

              <FormField
                id="rp-confirmPassword"
                label={t('resetPassword.confirmPassword')}
                type="password"
                required
                autoComplete="new-password"
                error={errors.confirmPassword?.message}
                {...register('confirmPassword')}
              />

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 rounded-xl bg-[#245B45] hover:bg-[#1A4433] disabled:opacity-60 text-white text-sm font-extrabold cursor-pointer"
              >
                {isSubmitting ? t('resetPassword.submitting') : t('resetPassword.submit')}
              </button>
            </form>
          )}
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
