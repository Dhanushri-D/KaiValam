import React from 'react';
import { useTranslation } from 'react-i18next';
import { getStatusBadgeClass } from '../utils/format';

export function StatusBadge({ status }) {
  const { t } = useTranslation('common');
  const raw = String(status || '').trim();
  const key = raw.toUpperCase().replace(/[\s-]+/g, '_');
  const translated = t(`status.${key}`, { defaultValue: raw });

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border whitespace-nowrap ${getStatusBadgeClass(
        status
      )}`}
    >
      {translated}
    </span>
  );
}
