import React from 'react';
import { Link } from 'react-router-dom';
import { Hammer, Truck, ShoppingBag, ShieldCheck, ArrowRight, Lock } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { PublicHeader } from '../components/PublicHeader';
import { PublicFooter } from '../components/PublicFooter';
import { ROLE_CARD_IMAGES } from '../data/craftAssets';
import { FallbackImage } from '../components/AppImages';

const ROLE_CARD_CONFIG = [
  {
    key: 'ARTISAN',
    image: ROLE_CARD_IMAGES.ARTISAN,
    category: 'Aari and Embroidery',
    icon: Hammer,
    to: '/register/artisan',
    badgeKey: 'publicOnboarding',
  },
  {
    key: 'SUPPLIER',
    image: ROLE_CARD_IMAGES.SUPPLIER,
    category: 'Woollen and Crochet',
    icon: Truck,
    to: '/register/supplier',
    badgeKey: 'publicOnboarding',
  },
  {
    key: 'CUSTOMER',
    image: ROLE_CARD_IMAGES.CUSTOMER,
    category: 'Handmade Jewellery',
    icon: ShoppingBag,
    to: '/register/customer',
    badgeKey: 'publicOnboarding',
  },
  {
    key: 'ADMIN',
    image: ROLE_CARD_IMAGES.ADMIN,
    category: 'Handmade Baskets',
    icon: ShieldCheck,
    to: '/signin?role=admin',
    badgeKey: 'provisionedAccess',
  },
];

export function GetStartedPage() {
  const { t } = useTranslation('auth');

  return (
    <div className="min-h-dvh flex flex-col bg-[#F8F6F0] text-[#252525]">
      <PublicHeader />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-12 space-y-10">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#FFF8EB] border border-[#E7AE43] text-xs font-extrabold text-[#8F6111]">
            {t('getStarted.badge')}
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#252525]">
            {t('getStarted.title')}
          </h1>
          <p className="text-sm text-[#252525]/70">{t('getStarted.subtitle')}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {ROLE_CARD_CONFIG.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.key}
                className="bg-white rounded-3xl overflow-hidden border border-[#245B45]/12 shadow-xs hover:shadow-lg transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="relative">
                    <FallbackImage
                      src={card.image.src}
                      alt={t(`getStarted.cards.${card.key}.title`)}
                      category={card.category}
                      className="w-full h-44"
                    />
                    <span className="absolute top-3 right-3 px-2.5 py-0.5 rounded-full bg-white/95 text-[#245B45] text-[10px] font-extrabold shadow-xs flex items-center gap-1">
                      {card.key === 'ADMIN' && <Lock className="w-3 h-3" />}
                      {t(`getStarted.${card.badgeKey}`)}
                    </span>
                  </div>

                  <div className="p-5 space-y-2.5">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg bg-[#245B45]/10 text-[#245B45] flex items-center justify-center shrink-0">
                        <Icon className="w-4 h-4" />
                      </div>
                      <div>
                        <h2 className="text-base font-extrabold text-[#252525] leading-tight">
                          {t(`getStarted.cards.${card.key}.title`)}
                        </h2>
                        <div className="text-[11px] font-semibold text-[#245B45]">
                          {t(`getStarted.cards.${card.key}.subtitle`)}
                        </div>
                      </div>
                    </div>
                    <p className="text-xs text-[#252525]/75 leading-relaxed">
                      {t(`getStarted.cards.${card.key}.description`)}
                    </p>
                  </div>
                </div>

                <div className="px-5 pb-5 pt-2">
                  <Link
                    to={card.to}
                    className={`w-full py-2.5 px-4 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition-colors ${
                      card.key === 'ADMIN'
                        ? 'bg-[#FFF8EB] border border-[#E7AE43] text-[#252525] hover:bg-[#E7AE43]/25'
                        : 'bg-[#245B45] hover:bg-[#1A4433] text-white'
                    }`}
                  >
                    {t(`getStarted.cards.${card.key}.cta`)}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>

        <div className="text-center text-xs text-[#252525]/70">
          {t('getStarted.alreadyAccount')}{' '}
          <Link to="/signin" className="font-extrabold text-[#245B45] hover:underline">
            {t('getStarted.signInHere')}
          </Link>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
