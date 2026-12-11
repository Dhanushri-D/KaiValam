import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import enCommon from './locales/en/common.json';
import enLanding from './locales/en/landing.json';
import enAuth from './locales/en/auth.json';
import enAdmin from './locales/en/admin.json';
import enArtisan from './locales/en/artisan.json';
import enSupplier from './locales/en/supplier.json';
import enCustomer from './locales/en/customer.json';
import enMarketplace from './locales/en/marketplace.json';
import enProcurement from './locales/en/procurement.json';
import enInventory from './locales/en/inventory.json';
import enProduction from './locales/en/production.json';
import enQuality from './locales/en/quality.json';
import enPayments from './locales/en/payments.json';
import enExhibitions from './locales/en/exhibitions.json';

import taCommon from './locales/ta/common.json';
import taLanding from './locales/ta/landing.json';
import taAuth from './locales/ta/auth.json';
import taAdmin from './locales/ta/admin.json';
import taArtisan from './locales/ta/artisan.json';
import taSupplier from './locales/ta/supplier.json';
import taCustomer from './locales/ta/customer.json';
import taMarketplace from './locales/ta/marketplace.json';
import taProcurement from './locales/ta/procurement.json';
import taInventory from './locales/ta/inventory.json';
import taProduction from './locales/ta/production.json';
import taQuality from './locales/ta/quality.json';
import taPayments from './locales/ta/payments.json';
import taExhibitions from './locales/ta/exhibitions.json';

export const LANG_STORAGE_KEY = 'kaivalam_lang';

export function getInitialLanguage() {
  if (typeof window !== 'undefined') {
    const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'en' || saved === 'ta') return saved;
  }
  return 'en';
}

export const resources = {
  en: {
    common: enCommon,
    landing: enLanding,
    auth: enAuth,
    admin: enAdmin,
    artisan: enArtisan,
    supplier: enSupplier,
    customer: enCustomer,
    marketplace: enMarketplace,
    procurement: enProcurement,
    inventory: enInventory,
    production: enProduction,
    quality: enQuality,
    payments: enPayments,
    exhibitions: enExhibitions,
  },
  ta: {
    common: taCommon,
    landing: taLanding,
    auth: taAuth,
    admin: taAdmin,
    artisan: taArtisan,
    supplier: taSupplier,
    customer: taCustomer,
    marketplace: taMarketplace,
    procurement: taProcurement,
    inventory: taInventory,
    production: taProduction,
    quality: taQuality,
    payments: taPayments,
    exhibitions: taExhibitions,
  },
};

i18n.use(initReactI18next).init({
  resources,
  lng: getInitialLanguage(),
  fallbackLng: 'en',
  defaultNS: 'common',
  ns: [
    'common',
    'landing',
    'auth',
    'admin',
    'artisan',
    'supplier',
    'customer',
    'marketplace',
    'procurement',
    'inventory',
    'production',
    'quality',
    'payments',
    'exhibitions',
  ],
  interpolation: {
    escapeValue: false,
  },
});

if (typeof document !== 'undefined') {
  document.documentElement.lang = i18n.language || 'en';
}

i18n.on('languageChanged', (lng) => {
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(LANG_STORAGE_KEY, lng);
  }
  if (typeof document !== 'undefined') {
    document.documentElement.lang = lng;
  }
});

export default i18n;
