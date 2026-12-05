import React from 'react';
import { Globe } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { apiClient } from '../api/client';
import { useAuth } from '../context/AuthContext';

export function LanguageSwitcher({ compact = false, className = '' }) {
  const { i18n, t } = useTranslation('common');
  const { isAuthenticated, updateLanguagePreference } = useAuth();
  const activeLang = i18n.language === 'ta' ? 'ta' : 'en';

  const switchLanguage = async (nextLang) => {
    if (nextLang !== 'en' && nextLang !== 'ta') return;
    await i18n.changeLanguage(nextLang);
    if (isAuthenticated) {
      try {
        await apiClient.patch('/users/me/language', { language: nextLang });
        updateLanguagePreference?.(nextLang);
      } catch {
        // Guest or offline fallback already saved in localStorage
      }
    }
  };

  return (
    <div
      role="group"
      aria-label={t('language.label')}
      className={`inline-flex items-center gap-1 bg-[#FFF8EB] border border-[#E7AE43]/55 rounded-xl px-2 py-1 text-xs font-bold ${className}`}
    >
      <Globe className="w-3.5 h-3.5 text-[#245B45] shrink-0" aria-hidden="true" />
      <button
        type="button"
        onClick={() => switchLanguage('en')}
        aria-pressed={activeLang === 'en'}
        className={`px-2 py-0.5 rounded-lg transition-colors cursor-pointer ${
          activeLang === 'en'
            ? 'bg-[#245B45] text-white'
            : 'text-[#252525]/80 hover:bg-[#E7AE43]/20'
        }`}
      >
        {compact ? 'EN' : t('language.en')}
      </button>
      <button
        type="button"
        onClick={() => switchLanguage('ta')}
        aria-pressed={activeLang === 'ta'}
        className={`px-2 py-0.5 rounded-lg transition-colors cursor-pointer ${
          activeLang === 'ta'
            ? 'bg-[#245B45] text-white'
            : 'text-[#252525]/80 hover:bg-[#E7AE43]/20'
        }`}
      >
        {t('language.ta')}
      </button>
    </div>
  );
}
