import React from 'react';
import { Check, Circle } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { evaluatePasswordStrength } from '../utils/validation';

export function PasswordStrengthMeter({ password = '' }) {
  const { t } = useTranslation('auth');
  const { checks, score, level } = evaluatePasswordStrength(password);

  const barColors = {
    0: 'bg-stone-200',
    1: 'bg-rose-500',
    2: 'bg-amber-500',
    3: 'bg-lime-600',
    4: 'bg-emerald-600',
  };

  const rules = [
    { key: 'minLength', met: checks.minLength, label: t('passwordPolicy.rules.minLength') },
    { key: 'uppercase', met: checks.uppercase, label: t('passwordPolicy.rules.uppercase') },
    { key: 'lowercase', met: checks.lowercase, label: t('passwordPolicy.rules.lowercase') },
    { key: 'number', met: checks.number, label: t('passwordPolicy.rules.number') },
    { key: 'special', met: checks.special, label: t('passwordPolicy.rules.special') },
  ];

  return (
    <div className="p-3.5 rounded-2xl bg-[#F8F6F0] border border-[#245B45]/12 space-y-2.5">
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="font-bold text-[#252525]">{t('passwordPolicy.title')}</span>
        <span
          className={`font-extrabold ${
            score >= 4
              ? 'text-emerald-700'
              : score >= 3
              ? 'text-lime-700'
              : score >= 2
              ? 'text-amber-700'
              : 'text-rose-700'
          }`}
        >
          {t('passwordPolicy.strengthLabel')}: {t(`passwordPolicy.levels.${level}`)}
        </span>
      </div>

      <div className="grid grid-cols-4 gap-1.5" aria-hidden="true">
        {[1, 2, 3, 4].map((step) => (
          <div
            key={step}
            className={`h-1.5 rounded-full transition-colors ${
              score >= step ? barColors[score] : 'bg-stone-200'
            }`}
          />
        ))}
      </div>

      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11px]">
        {rules.map((rule) => (
          <li
            key={rule.key}
            className={`flex items-center gap-1.5 ${
              rule.met ? 'text-emerald-800 font-semibold' : 'text-[#252525]/65'
            }`}
          >
            {rule.met ? (
              <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            ) : (
              <Circle className="w-3 h-3 text-stone-400 shrink-0" />
            )}
            <span>{rule.label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
