import React from 'react';
import { useTranslation } from 'react-i18next';
import { PublicHeader } from '../components/PublicHeader';
import { PublicFooter } from '../components/PublicFooter';

export function PrivacyPolicyPage() {
  const { t, i18n } = useTranslation('common');
  const isTa = i18n.language === 'ta';
  return (
    <div className="min-h-dvh flex flex-col bg-[#F8F6F0] text-[#252525]">
      <PublicHeader />
      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-4">
        <h1 className="text-3xl font-extrabold text-[#245B45]">{t('nav.privacy')}</h1>
        <p className="text-sm text-[#252525]/80 leading-relaxed">
          {isTa
            ? 'கைவளம் கிராமப்புற கைவினைஞர் தொகுப்பு செயல்பாடுகளுக்கு தேவையான சுயவிவரம், கைவினை, கொள்முதல், ஆர்டர், வருகைப் பதிவு மற்றும் ஊதிய தகவல்களை மட்டுமே சேகரிக்கிறது. கடவுச்சொற்கள் BCrypt மூலம் பாதுகாக்கப்படுகின்றன மற்றும் பங்கு அடிப்படையிலான அனுமதிகள் சர்வரில் செயல்படுத்தப்படுகின்றன.'
            : 'KaiValam collects only the profile, craft, procurement, order, attendance, and payout information required to operate village artisan cluster workflows. Passwords are hashed with BCrypt, refresh tokens are stored as HttpOnly cookies, and role-based permissions are enforced server-side.'}
        </p>
      </main>
      <PublicFooter />
    </div>
  );
}

export function TermsPage() {
  const { t, i18n } = useTranslation('common');
  const isTa = i18n.language === 'ta';
  return (
    <div className="min-h-dvh flex flex-col bg-[#F8F6F0] text-[#252525]">
      <PublicHeader />
      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-4">
        <h1 className="text-3xl font-extrabold text-[#245B45]">{t('nav.terms')}</h1>
        <p className="text-sm text-[#252525]/80 leading-relaxed">
          {isTa
            ? 'கைவினைஞர்கள், சப்ளையர்கள், வாடிக்கையாளர்கள் மற்றும் தொகுப்பு நிர்வாகிகள் துல்லியமான விலைப்பட்டியல், உற்பத்தி புதுப்பிப்புகள் மற்றும் தர சோதனை பதிவுகளை வழங்க ஒப்புக்கொள்கிறார்கள். ஏற்றுக்கொள்ளப்பட்ட பொருள் வரவிற்குப் பிறகே சரக்கு அதிகரிக்கும் மற்றும் தர சோதனையில் அங்கீகரிக்கப்பட்ட அளவுகளுக்கு மட்டுமே ஊதியம் கணக்கிடப்படும்.'
            : 'Artisans, suppliers, customers, and cluster administrators agree to provide accurate quotations, production updates, quality inspection records, and fulfillment timelines. Inventory increases occur only after verified goods receipt of accepted quantities, and piece-rate artisan payments are calculated strictly from quality-approved production units.'}
        </p>
      </main>
      <PublicFooter />
    </div>
  );
}
