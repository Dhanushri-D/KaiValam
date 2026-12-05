import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ArrowRight,
  Sparkles,
  Boxes,
  Scale,
  Factory,
  ShieldCheck,
  IndianRupee,
  Bot,
  Hammer,
  Truck,
  ShoppingBag,
  CheckCircle2,
  MapPin,
  Mail,
  X,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { PublicHeader } from '../components/PublicHeader';
import { PublicFooter } from '../components/PublicFooter';
import { CRAFT_ASSET_MAP } from '../data/craftAssets';
import { FallbackImage, ProductImage, ProfileImage, CategoryImage } from '../components/AppImages';
import { apiClient } from '../api/client';
import { formatINR } from '../utils/format';

const FEATURE_ICONS = [Boxes, Scale, Factory, ShieldCheck, IndianRupee, Bot];

export function LandingPage() {
  const { t } = useTranslation(['landing', 'common', 'auth']);
  const location = useLocation();
  const [overview, setOverview] = useState(null);
  const [contactForm, setContactForm] = useState({ name: '', email: '', message: '' });
  const [contactSent, setContactSent] = useState(false);
  const [showLogoutNotice, setShowLogoutNotice] = useState(Boolean(location.state?.loggedOut));

  useEffect(() => {
    if (location.state?.loggedOut) {
      setShowLogoutNotice(true);
    }
  }, [location.state]);

  useEffect(() => {
    let active = true;
    apiClient
      .get('/public/overview')
      .then((res) => {
        if (active && res.data?.data) {
          setOverview(res.data.data);
        }
      })
      .catch(() => {
        // Backend overview endpoint may not be populated yet
      });
    return () => {
      active = false;
    };
  }, []);

  const stats = overview?.stats;
  const previewProducts = overview?.featuredProducts || [];
  const featureItems = t('landing:features.items', { returnObjects: true }) || [];
  const workflowSteps = t('landing:workflow.steps', { returnObjects: true }) || [];
  const stories = t('landing:stories.items', { returnObjects: true }) || [];
  const aboutHighlights = t('landing:about.highlights', { returnObjects: true }) || [];
  const artisanPoints = t('landing:benefits.artisanPoints', { returnObjects: true }) || [];
  const supplierPoints = t('landing:benefits.supplierPoints', { returnObjects: true }) || [];
  const customerPoints = t('landing:benefits.customerPoints', { returnObjects: true }) || [];

  const handleContactSubmit = (e) => {
    e.preventDefault();
    setContactSent(true);
    setContactForm({ name: '', email: '', message: '' });
  };

  return (
    <div className="min-h-dvh flex flex-col bg-[#F8F6F0] text-[#252525]">
      <PublicHeader />

      {showLogoutNotice && (
        <div
          role="status"
          className="bg-[#FFF8EB] border-b border-[#E7AE43] text-[#245B45] px-4 py-2.5 text-xs font-bold"
        >
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
            <span className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#245B45] shrink-0" />
              {t('common:toasts.loggedOut')}
            </span>
            <button
              type="button"
              onClick={() => setShowLogoutNotice(false)}
              aria-label={t('common:actions.close')}
              className="p-1 rounded-lg hover:bg-[#E7AE43]/25 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden bg-gradient-to-br from-[#245B45] via-[#1C4A38] to-[#133528] text-[#FFF8EB]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 sm:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-[#E7AE43] text-xs font-bold">
                <Sparkles className="w-3.5 h-3.5" />
                {t('landing:badge')}
              </div>
              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.14]">
                {t('landing:hero.title')}
              </h1>
              <p className="text-sm sm:text-base text-[#FFF8EB]/85 leading-relaxed max-w-xl">
                {t('landing:hero.subtitle')}
              </p>
              <div className="flex flex-wrap gap-3 pt-1">
                <Link
                  to="/get-started"
                  className="px-6 py-3.5 rounded-xl bg-[#E7AE43] hover:bg-[#d89e32] text-[#252525] text-sm font-extrabold flex items-center gap-2 shadow-md transition-colors"
                >
                  {t('landing:hero.ctaPrimary')}
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/marketplace"
                  className="px-6 py-3.5 rounded-xl bg-white/12 hover:bg-white/20 border border-white/20 text-[#FFF8EB] text-sm font-bold transition-colors"
                >
                  {t('landing:hero.ctaSecondary')}
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6 grid grid-cols-12 gap-3">
              <div className="col-span-7 rounded-3xl overflow-hidden border border-white/15 shadow-xl">
                <FallbackImage
                  src={CRAFT_ASSET_MAP.heroWorkshop.src}
                  alt={CRAFT_ASSET_MAP.heroWorkshop.alt}
                  category="Aari and Embroidery"
                  className="w-full h-72 sm:h-80"
                  eager
                />
              </div>
              <div className="col-span-5 flex flex-col gap-3">
                <div className="rounded-2xl overflow-hidden border border-white/15 shadow-lg flex-1">
                  <FallbackImage
                    src={CRAFT_ASSET_MAP.banglesPottery.src}
                    alt={CRAFT_ASSET_MAP.banglesPottery.alt}
                    category="Thread Bangles"
                    className="w-full h-36 sm:h-38"
                    eager
                  />
                </div>
                <div className="rounded-2xl overflow-hidden border border-white/15 shadow-lg flex-1">
                  <FallbackImage
                    src={CRAFT_ASSET_MAP.platesDecor.src}
                    alt={CRAFT_ASSET_MAP.platesDecor.alt}
                    category="Decorative Plates"
                    className="w-full h-36 sm:h-38"
                    eager
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Live Platform Statistics */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 -mt-7 relative z-10">
          <div className="bg-white rounded-2xl border border-[#245B45]/12 shadow-md p-6 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            <div>
              <div className="text-2xl sm:text-3xl font-extrabold text-[#245B45]">
                {stats ? stats.artisansCount : '—'}
              </div>
              <div className="text-xs font-semibold text-[#252525]/65 mt-1">{t('landing:stats.artisans')}</div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-extrabold text-[#245B45]">
                {stats ? stats.suppliersCount : '—'}
              </div>
              <div className="text-xs font-semibold text-[#252525]/65 mt-1">{t('landing:stats.suppliers')}</div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-extrabold text-[#245B45]">
                {stats ? stats.productsCount : '—'}
              </div>
              <div className="text-xs font-semibold text-[#252525]/65 mt-1">{t('landing:stats.products')}</div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-extrabold text-[#245B45]">
                {stats ? stats.ordersCount : '—'}
              </div>
              <div className="text-xs font-semibold text-[#252525]/65 mt-1">{t('landing:stats.orders')}</div>
            </div>
          </div>
        </section>

        {/* About KaiValam */}
        <section id="about" className="max-w-7xl mx-auto px-4 sm:px-6 py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5 grid grid-cols-2 gap-3">
            <div className="rounded-3xl overflow-hidden border border-[#245B45]/12 shadow-sm col-span-2">
              <FallbackImage
                src={CRAFT_ASSET_MAP.rawMaterials.src}
                alt={CRAFT_ASSET_MAP.rawMaterials.alt}
                category="Raw Materials"
                className="w-full h-52"
              />
            </div>
            <div className="rounded-2xl overflow-hidden border border-[#245B45]/12 shadow-sm">
              <CategoryImage category="Aari and Embroidery" className="w-full h-32" />
            </div>
            <div className="rounded-2xl overflow-hidden border border-[#245B45]/12 shadow-sm">
              <CategoryImage category="Handmade Jewellery" className="w-full h-32" />
            </div>
          </div>
          <div className="lg:col-span-7 space-y-4">
            <div className="text-xs font-extrabold uppercase tracking-wider text-[#245B45]">
              {t('landing:about.eyebrow')}
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#252525]">
              {t('landing:about.title')}
            </h2>
            <p className="text-sm text-[#252525]/75 leading-relaxed">{t('landing:about.body1')}</p>
            <p className="text-sm text-[#252525]/75 leading-relaxed">{t('landing:about.body2')}</p>
            <div className="grid grid-cols-1 gap-3 pt-2 text-xs">
              {aboutHighlights.map((point) => (
                <div key={point} className="flex items-start gap-2 bg-white p-3 rounded-xl border border-[#245B45]/10">
                  <CheckCircle2 className="w-4 h-4 text-[#245B45] shrink-0 mt-0.5" />
                  <span className="font-semibold text-[#252525]">{point}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Platform Features */}
        <section id="features" className="bg-white border-y border-[#245B45]/10 py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-10">
            <div className="text-center max-w-2xl mx-auto space-y-2">
              <div className="text-xs font-extrabold uppercase tracking-wider text-[#245B45]">
                {t('landing:features.eyebrow')}
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#252525]">
                {t('landing:features.title')}
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featureItems.map((f, idx) => {
                const Icon = FEATURE_ICONS[idx % FEATURE_ICONS.length];
                return (
                  <div key={f.title} className="rounded-2xl p-6 bg-[#F8F6F0] border border-[#245B45]/10 space-y-3">
                    <div className="w-11 h-11 rounded-xl bg-[#245B45] text-[#E7AE43] flex items-center justify-center">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="text-base font-extrabold text-[#252525]">{f.title}</h3>
                    <p className="text-xs text-[#252525]/75 leading-relaxed">{f.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 space-y-10">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <div className="text-xs font-extrabold uppercase tracking-wider text-[#245B45]">
              {t('landing:workflow.eyebrow')}
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#252525]">
              {t('landing:workflow.title')}
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {workflowSteps.map((w, idx) => {
              const stepImages = [
                CRAFT_ASSET_MAP.handmadeJewellery,
                CRAFT_ASSET_MAP.supplierStore,
                CRAFT_ASSET_MAP.aariEmbroidery,
                CRAFT_ASSET_MAP.decorBaskets,
              ];
              const stepImg = stepImages[idx % stepImages.length];
              return (
                <div key={w.step} className="bg-white rounded-2xl overflow-hidden border border-[#245B45]/10 flex flex-col">
                  <FallbackImage src={stepImg.src} alt={stepImg.alt} className="w-full h-32" />
                  <div className="p-5 space-y-2">
                    <span className="inline-block px-2.5 py-0.5 rounded-lg bg-[#FFF8EB] border border-[#E7AE43] text-xs font-extrabold text-[#8F6111]">
                      {w.step}
                    </span>
                    <h3 className="text-sm font-extrabold text-[#252525]">{w.title}</h3>
                    <p className="text-xs text-[#252525]/70 leading-relaxed">{w.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Role Benefits */}
        <section className="bg-[#FFF8EB] border-y border-[#E7AE43]/40 py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white rounded-2xl overflow-hidden border border-[#245B45]/12 flex flex-col">
              <ProfileImage role="ARTISAN" className="w-full h-40" />
              <div className="p-6 space-y-3 flex-1 flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Hammer className="w-5 h-5 text-[#245B45]" />
                    <h3 className="text-base font-extrabold">{t('landing:benefits.artisanTitle')}</h3>
                  </div>
                  <ul className="space-y-1.5 text-xs text-[#252525]/75">
                    {artisanPoints.map((pt) => (
                      <li key={pt} className="flex items-start gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#245B45] shrink-0 mt-0.5" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <Link to="/register/artisan" className="inline-flex items-center gap-1 text-xs font-extrabold text-[#245B45] hover:underline pt-2">
                  {t('auth:getStarted.cards.ARTISAN.cta')} <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            <div className="bg-white rounded-2xl overflow-hidden border border-[#245B45]/12 flex flex-col">
              <ProfileImage role="SUPPLIER" className="w-full h-40" />
              <div className="p-6 space-y-3 flex-1 flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Truck className="w-5 h-5 text-[#8F6111]" />
                    <h3 className="text-base font-extrabold">{t('landing:benefits.supplierTitle')}</h3>
                  </div>
                  <ul className="space-y-1.5 text-xs text-[#252525]/75">
                    {supplierPoints.map((pt) => (
                      <li key={pt} className="flex items-start gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#8F6111] shrink-0 mt-0.5" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <Link to="/register/supplier" className="inline-flex items-center gap-1 text-xs font-extrabold text-[#245B45] hover:underline pt-2">
                  {t('auth:getStarted.cards.SUPPLIER.cta')} <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            <div className="bg-white rounded-2xl overflow-hidden border border-[#245B45]/12 flex flex-col">
              <FallbackImage src={CRAFT_ASSET_MAP.crochetWool.src} alt={CRAFT_ASSET_MAP.crochetWool.alt} className="w-full h-40" />
              <div className="p-6 space-y-3 flex-1 flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <ShoppingBag className="w-5 h-5 text-emerald-700" />
                    <h3 className="text-base font-extrabold">{t('landing:benefits.customerTitle')}</h3>
                  </div>
                  <ul className="space-y-1.5 text-xs text-[#252525]/75">
                    {customerPoints.map((pt) => (
                      <li key={pt} className="flex items-start gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0 mt-0.5" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <Link to="/register/customer" className="inline-flex items-center gap-1 text-xs font-extrabold text-[#245B45] hover:underline pt-2">
                  {t('auth:getStarted.cards.CUSTOMER.cta')} <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Marketplace Preview */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-xs font-extrabold uppercase tracking-wider text-[#245B45]">
                {t('landing:marketplacePreview.eyebrow')}
              </div>
              <h2 className="text-2xl font-extrabold text-[#252525]">
                {t('landing:marketplacePreview.title')}
              </h2>
            </div>
            <Link to="/marketplace" className="px-4 py-2 rounded-xl bg-[#245B45] text-white text-xs font-bold flex items-center gap-1.5">
              {t('landing:marketplacePreview.viewAll')} <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {previewProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {previewProducts.slice(0, 6).map((p) => (
                <div key={p.id} className="bg-white rounded-2xl overflow-hidden border border-[#245B45]/10 shadow-xs">
                  <ProductImage product={p} className="w-full h-48" />
                  <div className="p-4 space-y-1.5">
                    <div className="text-[11px] font-bold text-[#245B45]">{p.categoryName}</div>
                    <h3 className="text-sm font-extrabold text-[#252525]">{p.name}</h3>
                    <div className="text-base font-extrabold text-[#245B45]">{formatINR(p.price)}</div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                { name: 'Silk Thread Bangles & Kundan Sets', cat: 'Thread Bangles', src: CRAFT_ASSET_MAP.banglesPottery.src },
                { name: 'Bridal Zardozi Aari Embroidery', cat: 'Aari and Embroidery', src: CRAFT_ASSET_MAP.aariEmbroidery.src },
                { name: 'Crochet Tote & Wool Bouquet', cat: 'Woollen and Crochet', src: CRAFT_ASSET_MAP.crochetWool.src },
                { name: 'Terracotta Lotus Jewellery', cat: 'Handmade Jewellery', src: CRAFT_ASSET_MAP.handmadeJewellery.src },
              ].map((item) => (
                <div key={item.name} className="bg-white rounded-2xl overflow-hidden border border-[#245B45]/10 shadow-xs">
                  <ProductImage src={item.src} alt={item.name} category={item.cat} className="w-full h-44" />
                  <div className="p-4 space-y-1">
                    <div className="text-[11px] font-bold text-[#245B45]">{item.cat}</div>
                    <h3 className="text-sm font-extrabold text-[#252525]">{item.name}</h3>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Artisan Stories */}
        <section className="bg-white border-y border-[#245B45]/10 py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
            <div className="text-center max-w-2xl mx-auto space-y-2">
              <div className="text-xs font-extrabold uppercase tracking-wider text-[#245B45]">
                {t('landing:stories.eyebrow')}
              </div>
              <h2 className="text-2xl font-extrabold text-[#252525]">{t('landing:stories.title')}</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {stories.map((story) => (
                <blockquote key={story.name} className="bg-[#F8F6F0] rounded-2xl p-6 border border-[#245B45]/10 space-y-4">
                  <p className="text-xs text-[#252525]/80 leading-relaxed italic">“{story.quote}”</p>
                  <footer className="pt-3 border-t border-[#245B45]/10 flex items-center gap-3">
                    <ProfileImage
                      role="ARTISAN"
                      alt={story.name}
                      className="w-11 h-11 rounded-full shrink-0"
                    />
                    <div>
                      <div className="text-sm font-extrabold text-[#245B45]">{story.name}</div>
                      <div className="text-[11px] text-[#252525]/65 flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3 h-3" /> {story.craft}
                      </div>
                    </div>
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>
        </section>

        {/* Contact & CTA */}
        <section id="contact" className="max-w-7xl mx-auto px-4 sm:px-6 py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-6 space-y-4">
            <div className="text-xs font-extrabold uppercase tracking-wider text-[#245B45]">
              {t('landing:contact.eyebrow')}
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#252525]">
              {t('landing:contact.title')}
            </h2>
            <p className="text-sm text-[#252525]/75 leading-relaxed">{t('landing:contact.subtitle')}</p>
            <div className="text-xs text-[#252525]/75 space-y-1.5">
              <div className="flex items-center gap-2 font-semibold">
                <MapPin className="w-4 h-4 text-[#245B45]" />
                <span>{t('landing:contact.location')}</span>
              </div>
              <div className="flex items-center gap-2 font-semibold">
                <Mail className="w-4 h-4 text-[#245B45]" />
                <span>{t('landing:contact.email')}</span>
              </div>
            </div>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link to="/get-started" className="px-5 py-3 rounded-xl bg-[#245B45] text-white text-xs font-extrabold">
                {t('landing:ctaBanner.primary')}
              </Link>
              <Link to="/signin" className="px-5 py-3 rounded-xl bg-[#FFF8EB] border border-[#E7AE43] text-[#252525] text-xs font-extrabold">
                {t('landing:ctaBanner.secondary')}
              </Link>
            </div>
          </div>

          <form onSubmit={handleContactSubmit} className="lg:col-span-6 bg-white rounded-2xl p-6 border border-[#245B45]/12 shadow-xs space-y-4">
            <div className="flex items-center gap-2 text-sm font-extrabold text-[#245B45]">
              <Mail className="w-4 h-4" /> {t('landing:contact.form.submit')}
            </div>
            {contactSent && (
              <div role="status" className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
                {t('landing:contact.form.sentSuccess')}
              </div>
            )}
            <div>
              <label htmlFor="contact-name" className="block text-xs font-bold mb-1">
                {t('landing:contact.form.name')} *
              </label>
              <input
                id="contact-name"
                required
                placeholder={t('landing:contact.form.namePlaceholder')}
                value={contactForm.name}
                onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F6F0] border border-[#245B45]/20 text-sm"
              />
            </div>
            <div>
              <label htmlFor="contact-email" className="block text-xs font-bold mb-1">
                {t('landing:contact.form.email')} *
              </label>
              <input
                id="contact-email"
                type="email"
                required
                placeholder={t('landing:contact.form.emailPlaceholder')}
                value={contactForm.email}
                onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F6F0] border border-[#245B45]/20 text-sm"
              />
            </div>
            <div>
              <label htmlFor="contact-msg" className="block text-xs font-bold mb-1">
                {t('landing:contact.form.message')} *
              </label>
              <textarea
                id="contact-msg"
                rows={3}
                required
                placeholder={t('landing:contact.form.messagePlaceholder')}
                value={contactForm.message}
                onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F6F0] border border-[#245B45]/20 text-sm"
              />
            </div>
            <button type="submit" className="w-full py-3 rounded-xl bg-[#245B45] hover:bg-[#1A4433] text-white text-xs font-extrabold cursor-pointer">
              {t('landing:contact.form.submit')}
            </button>
          </form>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
