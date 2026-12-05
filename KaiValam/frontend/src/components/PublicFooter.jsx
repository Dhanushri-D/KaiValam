import React from 'react';
import { Link } from 'react-router-dom';
import { Sprout } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export function PublicFooter() {
  const { t } = useTranslation(['landing', 'common', 'auth']);
  const year = new Date().getFullYear();

  return (
    <footer className="bg-[#1A4433] text-[#FFF8EB] border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 text-xs">
        <div className="space-y-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#E7AE43] text-[#252525] flex items-center justify-center">
              <Sprout className="w-5 h-5" />
            </div>
            <div>
              <div className="font-extrabold text-sm">{t('common:brandName')}</div>
              <div className="text-[10px] text-[#E7AE43] font-semibold">{t('common:brandTagline')}</div>
            </div>
          </div>
          <p className="text-[#FFF8EB]/75 leading-relaxed">
            {t('landing:footer.desc')}
          </p>
        </div>

        <div className="space-y-2.5">
          <div className="font-extrabold text-[#E7AE43] uppercase tracking-wider text-[11px]">
            {t('landing:footer.quickLinks')}
          </div>
          <ul className="space-y-1.5 text-[#FFF8EB]/80">
            <li><Link to="/" className="hover:text-[#E7AE43]">{t('common:nav.home')}</Link></li>
            <li><Link to="/marketplace" className="hover:text-[#E7AE43]">{t('common:nav.marketplace')}</Link></li>
            <li><Link to="/get-started" className="hover:text-[#E7AE43]">{t('common:nav.getStarted')}</Link></li>
            <li><Link to="/signin" className="hover:text-[#E7AE43]">{t('common:nav.signIn')}</Link></li>
          </ul>
        </div>

        <div className="space-y-2.5">
          <div className="font-extrabold text-[#E7AE43] uppercase tracking-wider text-[11px]">
            {t('landing:footer.onboarding')}
          </div>
          <ul className="space-y-1.5 text-[#FFF8EB]/80">
            <li><Link to="/register/artisan" className="hover:text-[#E7AE43]">{t('auth:getStarted.cards.ARTISAN.title')}</Link></li>
            <li><Link to="/register/supplier" className="hover:text-[#E7AE43]">{t('auth:getStarted.cards.SUPPLIER.title')}</Link></li>
            <li><Link to="/register/customer" className="hover:text-[#E7AE43]">{t('auth:getStarted.cards.CUSTOMER.title')}</Link></li>
            <li><Link to="/signin?role=admin" className="hover:text-[#E7AE43]">{t('auth:getStarted.cards.ADMIN.title')}</Link></li>
          </ul>
        </div>

        <div className="space-y-2.5">
          <div className="font-extrabold text-[#E7AE43] uppercase tracking-wider text-[11px]">
            {t('landing:footer.legal')}
          </div>
          <ul className="space-y-1.5 text-[#FFF8EB]/80">
            <li><Link to="/privacy" className="hover:text-[#E7AE43]">{t('common:nav.privacy')}</Link></li>
            <li><Link to="/terms" className="hover:text-[#E7AE43]">{t('common:nav.terms')}</Link></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-[#FFF8EB]/65">
          <span>{t('landing:footer.rights', { year })}</span>
          <span>{t('common:brandName')} • {t('common:brandTagline')}</span>
        </div>
      </div>
    </footer>
  );
}
