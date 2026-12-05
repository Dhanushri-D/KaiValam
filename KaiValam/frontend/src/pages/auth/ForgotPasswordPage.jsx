import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { KeyRound, CheckCircle2, AlertCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { PublicHeader } from '../../components/PublicHeader';
import { PublicFooter } from '../../components/PublicFooter';
import { FormField } from '../../components/FormField';
import { apiClient, extractApiError } from '../../api/client';
import { buildForgotPasswordSchema } from '../../utils/validation';

export function ForgotPasswordPage() {
  const { t, i18n } = useTranslation('auth');
  const [submittedMsg, setSubmittedMsg] = useState('');
  const [error, setError] = useState('');
  const schema = useMemo(() => buildForgotPasswordSchema(t), [t, i18n.language]);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    mode: 'onTouched',
    defaultValues: { email: '' },
  });

  const onSubmit = async (values) => {
    setError('');
    try {
      await apiClient.post('/auth/forgot-password', { email: values.email.trim() });
      setSubmittedMsg(t('forgotPassword.sent'));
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
              <KeyRound className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold text-[#252525]">{t('forgotPassword.title')}</h1>
              <p className="text-xs text-[#252525]/70 mt-0.5">{t('forgotPassword.subtitle')}</p>
            </div>
          </div>

          {submittedMsg ? (
            <div role="status" className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs space-y-3">
              <div className="flex items-start gap-2 font-semibold">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                <span>{submittedMsg}</span>
              </div>
              <Link to="/reset-password" className="inline-block font-extrabold text-[#245B45] hover:underline">
                {t('forgotPassword.haveToken')} {t('forgotPassword.goToReset')} →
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
                id="fp-email"
                label={t('forgotPassword.email')}
                type="email"
                required
                autoComplete="email"
                error={errors.email?.message}
                {...register('email')}
              />

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 rounded-xl bg-[#245B45] hover:bg-[#1A4433] disabled:opacity-60 text-white text-sm font-extrabold cursor-pointer"
              >
                {isSubmitting ? t('forgotPassword.submitting') : t('forgotPassword.submit')}
              </button>
            </form>
          )}

          <div className="text-center text-xs">
            <Link to="/signin" className="font-bold text-[#245B45] hover:underline">
              {t('forgotPassword.backToSignIn')}
            </Link>
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
