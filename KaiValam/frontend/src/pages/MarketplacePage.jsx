import React, { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  ShoppingCart,
  Store,
  Sparkles,
  MapPin,
  Star,
  HeartHandshake,
  ArrowRight,
  Plus,
  Minus,
  Trash2,
  CheckCircle2,
  Globe,
  Sprout,
  CalendarDays,
  CreditCard,
  AlertTriangle,
  Info,
  LogOut,
  LogIn,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useErp } from '../context/ErpContext';
import { useAuth, getDashboardPathForRole } from '../context/AuthContext';
import { PRODUCT_CATEGORIES, formatINR, formatDate, readFileAsDataUrl } from '../utils/format';
import { ProductImage, CategoryImage, ProfileImage } from '../components/AppImages';
import { LanguageSwitcher } from '../components/LanguageSwitcher';
import { StatusBadge } from '../components/StatusBadge';
import { StorefrontPage } from './StorefrontPage';
import { ProductDetailPage } from './ProductDetailPage';
import { ExhibitionsPage } from './ExhibitionsPage';

const MKT_NAV = [
  { key: 'home' },
  { key: 'explore' },
  { key: 'categories' },
  { key: 'sellers' },
  { key: 'madeToOrder' },
  { key: 'exhibitions' },
  { key: 'cart' },
  { key: 'orders' },
  { key: 'account' },
];

export function MarketplacePage() {
  const {
    state,
    sellers,
    publicSellers,
    publicProducts,
    marketplaceNav,
    setMarketplaceNav,
    activeStoreSlug,
    selectedProductId,
    openStorefront,
    openProductDetail,
    setOnboardingOpen,
    addToCart,
    updateCartQty,
    placeMarketplaceOrder,
    respondToCustomRequest,
    submitCustomRequest,
    toasts,
  } = useErp();
  const { isAuthenticated, user, logout } = useAuth();
  const { t, i18n } = useTranslation(['marketplace', 'customer', 'common']);
  const isTa = i18n.language === 'ta';
  const navigate = useNavigate();

  // Explore Filters
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('All');
  const [cityFilter, setCityFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');
  const [maxPrice, setMaxPrice] = useState(5000);
  const [sortBy, setSortBy] = useState('popular');

  // Checkout state
  const [checkoutForm, setCheckoutForm] = useState({
    customerName: state.buyerProfile.name || '',
    customerPhone: state.buyerProfile.phone || '',
    customerEmail: state.buyerProfile.email || '',
    shippingAddress: state.buyerProfile.address || '',
    paymentMethod: 'UPI (Simulated)',
  });
  const [placedGroupOrders, setPlacedGroupOrders] = useState([]);

  // Standalone Made-to-Order form
  const [mtoForm, setMtoForm] = useState({
    sellerId: publicSellers[0]?.id || 'SEL-01',
    productName: '',
    customerName: state.buyerProfile.name,
    customerContact: state.buyerProfile.phone,
    requirements: '',
    budgetHint: '',
    referenceImageUrl: '',
  });

  const cities = useMemo(
    () => ['All', ...Array.from(new Set(publicSellers.map((s) => s.village || s.city)))],
    [publicSellers]
  );

  const filteredProducts = useMemo(() => {
    const q = search.toLowerCase().trim();
    return publicProducts
      .filter((p) => {
        const seller = publicSellers.find((s) => s.id === p.sellerId);
        const loc = seller?.village || seller?.city || '';
        const matchQ =
          !q ||
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          (seller?.businessName || '').toLowerCase().includes(q) ||
          loc.toLowerCase().includes(q);
        const matchCat = catFilter === 'All' || p.category === catFilter;
        const matchCity = cityFilter === 'All' || loc === cityFilter;
        const matchType = typeFilter === 'All' || p.fulfillmentType === typeFilter;
        const matchPrice = p.price <= maxPrice;
        return matchQ && matchCat && matchCity && matchType && matchPrice;
      })
      .sort((a, b) => {
        if (sortBy === 'priceLow') return a.price - b.price;
        if (sortBy === 'priceHigh') return b.price - a.price;
        if (sortBy === 'newest') return (b.createdAt || '').localeCompare(a.createdAt || '');
        return (b.reviewsCount || 0) - (a.reviewsCount || 0);
      });
  }, [publicProducts, publicSellers, search, catFilter, cityFilter, typeFilter, maxPrice, sortBy]);

  const cartItems = useMemo(() => {
    return state.cart
      .map((item) => {
        const product = state.products.find((p) => p.id === item.productId);
        const seller = sellers.find((s) => s.id === product?.sellerId);
        return product ? { ...item, product, seller } : null;
      })
      .filter(Boolean);
  }, [state.cart, state.products, sellers]);

  // Seller-wise cart breakdown
  const sellerCartGroups = useMemo(() => {
    const map = {};
    cartItems.forEach((ci) => {
      const sid = ci.product.sellerId;
      if (!map[sid]) {
        map[sid] = {
          sellerName: ci.seller?.businessName || 'Handmade Store',
          items: [],
          subtotal: 0,
        };
      }
      map[sid].items.push(ci);
      map[sid].subtotal += ci.product.price * ci.quantity;
    });
    return Object.values(map);
  }, [cartItems]);

  const cartCount = cartItems.reduce((s, i) => s + i.quantity, 0);
  const cartSubtotal = cartItems.reduce((s, i) => s + i.product.price * i.quantity, 0);
  const cartDelivery = sellerCartGroups.reduce(
    (s, g) => s + (g.subtotal >= 1500 ? 0 : 60),
    0
  );
  const cartGrandTotal = cartSubtotal + cartDelivery;

  const handleCheckout = (e) => {
    e.preventDefault();
    const created = placeMarketplaceOrder(checkoutForm);
    setPlacedGroupOrders(created);
  };

  const handleMtoImg = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await readFileAsDataUrl(file);
    setMtoForm((prev) => ({ ...prev, referenceImageUrl: url }));
  };

  const renderProductCard = (p, idx) => {
    const seller = publicSellers.find((s) => s.id === p.sellerId);
    return (
      <div
        key={p.id}
        className="bg-white rounded-2xl overflow-hidden border border-[#245B45]/10 shadow-xs hover:shadow-lg transition-all flex flex-col justify-between group"
      >
        <div onClick={() => openProductDetail(p.id)} className="cursor-pointer">
          <div className="overflow-hidden relative">
            <ProductImage
              product={p}
              className="w-full h-48 group-hover:scale-105 transition-transform duration-300"
            />
            {p.customizable && (
              <span className="absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-full bg-[#FFF8EB]/95 text-[#8F6111] text-[10px] font-extrabold shadow-xs">
                {t('marketplace:product.customizable')}
              </span>
            )}
          </div>
          <div className="p-4 space-y-1.5">
            <div className="flex items-center justify-between text-[11px]">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  if (seller) openStorefront(seller.slug);
                }}
                className="font-bold text-[#245B45] hover:underline flex items-center gap-1 cursor-pointer truncate"
              >
                <Store className="w-3 h-3 shrink-0" />
                {seller?.businessName || 'Maker Studio'}
              </button>
              <span className="flex items-center gap-0.5 font-bold text-[#8F6111] shrink-0">
                <Star className="w-3 h-3 fill-[#E7AE43] text-[#E7AE43]" /> {p.rating}
              </span>
            </div>
            <h3 className="text-sm sm:text-base font-bold text-[#252525] line-clamp-2 group-hover:text-[#245B45]">
              {p.name}
            </h3>
            <div className="text-[11px] text-[#252525]/65 flex items-center gap-1">
              <MapPin className="w-3 h-3 text-[#245B45]" />
              {seller?.city || 'Tamil Nadu'} • {p.fulfillmentType}
            </div>
          </div>
        </div>

        <div className="px-4 py-3 bg-[#FFF8EB]/70 border-t border-[#245B45]/10 flex items-center justify-between gap-2">
          <span className="text-base sm:text-lg font-extrabold text-[#245B45]">
            {formatINR(p.price)}
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => openProductDetail(p.id)}
              className="px-2.5 py-1.5 rounded-xl bg-white border border-[#245B45]/20 text-xs font-semibold cursor-pointer"
            >
              {t('common:actions.view')}
            </button>
            <button
              type="button"
              onClick={() => addToCart(p.id, 1)}
              className="px-3 py-1.5 rounded-xl bg-[#E7AE43] hover:bg-[#d89e32] text-[#252525] text-xs font-extrabold cursor-pointer"
            >
              + {t('marketplace:product.addToCart')}
            </button>
          </div>
        </div>
      </div>
    );
  };

  // Route to Individual Storefront or Product Detail Page if active
  if (activeStoreSlug) {
    return <StorefrontPage />;
  }

  return (
    <div className="min-h-dvh bg-[#F8F6F0] text-[#252525] flex flex-col">
      {/* Top Marketplace Navigation */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#245B45]/12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                setMarketplaceNav('home');
              }}
              className="flex items-center gap-2.5 text-left cursor-pointer"
            >
              <div className="w-10 h-10 rounded-xl bg-[#245B45] text-[#E7AE43] flex items-center justify-center shadow-xs">
                <Sprout className="w-6 h-6" />
              </div>
              <div>
                <div className="font-extrabold text-base sm:text-lg text-[#245B45] leading-tight">
                  {t('common:brandName')}
                </div>
                <div className="text-[10px] sm:text-[11px] text-[#252525]/65 font-medium">
                  {t('common:brandTagline')}
                </div>
              </div>
            </button>

            <div className="flex-1 max-w-md min-w-[200px] hidden md:block">
              <div className="relative">
                <Search className="w-4 h-4 text-[#252525]/45 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    if (marketplaceNav !== 'explore') setMarketplaceNav('explore');
                  }}
                  placeholder={t('marketplace:filters.searchPlaceholder')}
                  className="w-full pl-10 pr-4 py-2 text-sm rounded-full bg-[#F8F6F0] border border-[#245B45]/15 focus:outline-none focus:ring-2 focus:ring-[#245B45]/30"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Link
                to="/"
                className="px-3 py-1.5 rounded-xl bg-[#F8F6F0] hover:bg-[#245B45]/10 text-xs font-bold text-[#252525]"
              >
                {t('common:nav.home')}
              </Link>
              {isAuthenticated && user ? (
                <>
                  {user.role !== 'CUSTOMER' && (
                    <Link
                      to={getDashboardPathForRole(user.role)}
                      className="px-3 py-1.5 rounded-xl bg-[#FFF8EB] border border-[#E7AE43] text-xs font-extrabold text-[#8F6111]"
                    >
                      {t('common:nav.openPortal', { role: t(`common:roles.${user.role}`) })}
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={async () => {
                      await logout(() => navigate('/', { replace: true, state: { loggedOut: true } }));
                    }}
                    className="px-3 py-1.5 rounded-xl border border-[#245B45]/20 text-xs font-bold text-rose-700 hover:bg-rose-50 flex items-center gap-1 cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" /> {t('common:actions.logout')}
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/signin"
                    className="px-3 py-1.5 rounded-xl border border-[#245B45]/20 text-xs font-bold text-[#245B45] flex items-center gap-1"
                  >
                    <LogIn className="w-3.5 h-3.5" /> {t('common:nav.signIn')}
                  </Link>
                  <Link
                    to="/get-started"
                    className="px-3 py-1.5 rounded-xl bg-[#E7AE43] text-[#252525] text-xs font-extrabold"
                  >
                    {t('common:nav.getStarted')}
                  </Link>
                </>
              )}

              <LanguageSwitcher compact />

              <button
                type="button"
                onClick={() => {
                  setPlacedGroupOrders([]);
                  setMarketplaceNav('cart');
                }}
                className="px-3.5 py-2 rounded-xl bg-[#245B45] hover:bg-[#1A4433] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <ShoppingCart className="w-4 h-4 text-[#E7AE43]" />
                <span>{cartCount}</span>
              </button>
            </div>
          </div>

          {/* Sub-Nav (9 Marketplace Sections) */}
          <nav className="flex items-center gap-1.5 overflow-x-auto thin-scroll pb-1" aria-label="Marketplace navigation">
            {MKT_NAV.map(({ key }) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setMarketplaceNav(key);
                }}
                className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
                  !selectedProductId && marketplaceNav === key
                    ? 'bg-[#245B45] text-[#FFF8EB]'
                    : 'bg-[#F8F6F0] text-[#252525]/80 hover:bg-[#FFF8EB]'
                }`}
              >
                {t(`customer:nav.${key}`)}
                {key === 'cart' && cartCount > 0 ? ` (${cartCount})` : ''}
              </button>
            ))}
          </nav>
        </div>
      </header>

      {/* Main Marketplace Body */}
      {selectedProductId ? (
        <ProductDetailPage />
      ) : (
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-7 space-y-10">
          {marketplaceNav === 'home' && (
            <>
              {/* Hero Section */}
              <section className="rounded-3xl bg-gradient-to-br from-[#245B45] via-[#1C4A38] to-[#133528] text-[#FFF8EB] p-7 sm:p-11 shadow-lg grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-7 space-y-5">
                  <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 text-[#E7AE43] text-xs font-bold">
                    <Sparkles className="w-3.5 h-3.5" />
                    {t('marketplace:home.badge')}
                  </div>
                  <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
                    {t('marketplace:headline')}
                  </h1>
                  <p className="text-sm sm:text-base text-[#FFF8EB]/85 max-w-xl leading-relaxed">
                    {t('marketplace:subheading')}
                  </p>
                  <div className="flex flex-wrap gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => setMarketplaceNav('explore')}
                      className="px-6 py-3 rounded-xl bg-[#E7AE43] hover:bg-[#d89e32] text-[#252525] text-sm font-extrabold flex items-center gap-2 cursor-pointer shadow-sm"
                    >
                      {t('marketplace:exploreCta')}
                      <ArrowRight className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setOnboardingOpen(true)}
                      className="px-6 py-3 rounded-xl bg-white/15 hover:bg-white/25 text-[#FFF8EB] text-sm font-bold flex items-center gap-2 cursor-pointer"
                    >
                      <Store className="w-4 h-4 text-[#E7AE43]" />
                      {t('marketplace:sellerCta')}
                    </button>
                  </div>
                </div>

                {/* Showcase Collage */}
                <div className="lg:col-span-5 grid grid-cols-2 gap-3">
                  {publicProducts.slice(0, 4).map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => openProductDetail(p.id)}
                      className="rounded-2xl overflow-hidden bg-white/10 border border-white/15 text-left hover:scale-[1.02] transition-transform cursor-pointer"
                    >
                      <ProductImage product={p} className="w-full h-28" />
                      <div className="p-2.5">
                        <div className="text-[11px] font-bold text-[#FFF8EB] truncate">{p.name}</div>
                        <div className="text-[11px] font-extrabold text-[#E7AE43]">{formatINR(p.price)}</div>
                      </div>
                    </button>
                  ))}
                </div>
              </section>

              {/* Category Visual Cards */}
              <section className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-extrabold text-[#252525]">{t('marketplace:home.browseCategories')}</h2>
                  <button type="button" onClick={() => setMarketplaceNav('categories')} className="text-xs font-bold text-[#245B45] hover:underline cursor-pointer">
                    {t('marketplace:home.allCategories')}
                  </button>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3.5">
                  {PRODUCT_CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => {
                        setCatFilter(cat);
                        setMarketplaceNav('explore');
                      }}
                      className="group rounded-2xl overflow-hidden bg-white border border-[#245B45]/10 shadow-xs hover:shadow-md transition-all text-left cursor-pointer"
                    >
                      <CategoryImage category={cat} className="w-full h-24 group-hover:scale-105 transition-transform" />
                      <div className="p-3 text-xs font-bold text-[#252525] truncate">{cat}</div>
                    </button>
                  ))}
                </div>
              </section>

              {/* Featured Products */}
              <section className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-extrabold text-[#252525]">{t('marketplace:home.featuredCreations')}</h2>
                  <button type="button" onClick={() => setMarketplaceNav('explore')} className="text-xs font-bold text-[#245B45] hover:underline cursor-pointer">
                    {t('marketplace:home.exploreAll', { count: publicProducts.length })}
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {publicProducts.slice(0, 6).map((p, idx) => renderProductCard(p, idx))}
                </div>
              </section>

              {/* Featured Small Businesses (Digital Storefronts) */}
              <section className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-xl font-extrabold text-[#252525]">{t('marketplace:home.featuredBusinesses')}</h2>
                    <p className="text-xs text-[#252525]/65">{t('marketplace:home.businessDescription')}</p>
                  </div>
                  <button type="button" onClick={() => setMarketplaceNav('sellers')} className="text-xs font-bold text-[#245B45] hover:underline cursor-pointer">
                    {t('marketplace:home.allStores')}
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {publicSellers.slice(0, 6).map((seller) => (
                    <div key={seller.id} className="bg-white rounded-2xl overflow-hidden border border-[#245B45]/10 shadow-xs hover:shadow-md transition-all flex flex-col justify-between">
                      <div>
                        <div className={`h-20 bg-gradient-to-r ${seller.coverTheme || 'from-[#245B45] to-[#1A4433]'}`} />
                        <div className="px-5 pb-4 -mt-7">
                          <div className="flex items-end justify-between">
                            <div className="p-1 bg-white rounded-full shadow-xs">
                              <ProfileImage profile={seller} role="ARTISAN" className="w-14 h-14 rounded-full" />
                            </div>
                            <span className="text-xs font-bold text-[#8F6111] flex items-center gap-1">
                              <Star className="w-3.5 h-3.5 fill-[#E7AE43] text-[#E7AE43]" /> {seller.rating}
                            </span>
                          </div>
                          <h3 className="text-base font-extrabold text-[#252525] mt-2">{seller.businessName}</h3>
                          <div className="text-xs text-[#245B45] font-semibold">
                            {seller.ownerName} • {seller.city}
                          </div>
                          <p className="text-xs text-[#252525]/70 mt-2 line-clamp-2">{seller.description}</p>
                        </div>
                      </div>
                      <div className="px-5 py-3 bg-[#FFF8EB]/70 border-t border-[#245B45]/10 flex items-center justify-between">
                        <span className="text-[11px] font-mono text-[#245B45] truncate">{seller.storeUrl}</span>
                        <button
                          type="button"
                          onClick={() => openStorefront(seller.slug)}
                          className="px-3.5 py-1.5 rounded-xl bg-[#245B45] text-white text-xs font-bold shrink-0 cursor-pointer"
                        >
                          {t('marketplace:home.visitStore')}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* New Arrivals & Made-to-Order Spotlight */}
              <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-3xl p-6 border border-[#245B45]/10 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-extrabold text-[#252525]">{t('marketplace:home.newArrivals')}</h2>
                    <button type="button" onClick={() => { setSortBy('newest'); setMarketplaceNav('explore'); }} className="text-xs font-bold text-[#245B45] cursor-pointer">
                      {t('marketplace:home.seeLatest')}
                    </button>
                  </div>
                  <div className="space-y-3">
                    {publicProducts.slice(-3).reverse().map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => openProductDetail(p.id)}
                        className="w-full text-left flex items-center gap-3 p-2.5 rounded-xl hover:bg-[#F8F6F0] cursor-pointer"
                      >
                        <div className="w-16 h-14 rounded-xl overflow-hidden shrink-0">
                          <ProductImage product={p} className="w-full h-full" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-bold text-[#252525] truncate">{p.name}</div>
                          <div className="text-[11px] text-[#252525]/60">{p.category}</div>
                        </div>
                        <div className="text-sm font-extrabold text-[#245B45]">{formatINR(p.price)}</div>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="bg-[#FFF8EB] rounded-3xl p-6 border border-[#E7AE43] space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-extrabold text-[#252525] flex items-center gap-2">
                      <Sparkles className="w-5 h-5 text-[#245B45]" />
                      {t('marketplace:home.madeToOrderSpotlight')}
                    </h2>
                    <button type="button" onClick={() => setMarketplaceNav('madeToOrder')} className="text-xs font-bold text-[#245B45] cursor-pointer">
                      {t('marketplace:home.requestCustom')}
                    </button>
                  </div>
                  <div className="space-y-3">
                    {publicProducts.filter((p) => p.customizable).slice(0, 3).map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => openProductDetail(p.id)}
                        className="w-full text-left flex items-center gap-3 p-2.5 rounded-xl bg-white hover:shadow-xs cursor-pointer"
                      >
                        <div className="w-16 h-14 rounded-xl overflow-hidden shrink-0">
                          <ProductImage product={p} className="w-full h-full" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-bold text-[#252525] truncate">{p.name}</div>
                          <div className="text-[11px] text-[#8F6111] font-semibold">{t('marketplace:home.customOptions')} • {p.prepTimeDays}</div>
                        </div>
                        <div className="text-sm font-extrabold text-[#245B45]">{formatINR(p.price)}</div>
                      </button>
                    ))}
                  </div>
                </div>
              </section>

              {/* Support Local Creators + Exhibition Strip */}
              <section className="rounded-3xl bg-white p-7 border border-[#245B45]/10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                <div className="lg:col-span-8 space-y-2">
                  <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#245B45]">
                    <HeartHandshake className="w-4 h-4 text-[#E7AE43]" />
                    {t('marketplace:home.supportCreators')}
                  </div>
                  <h2 className="text-2xl font-extrabold text-[#252525]">
                    {t('marketplace:home.orderImpactTitle')}
                  </h2>
                  <p className="text-sm text-[#252525]/75 leading-relaxed">
                    {t('marketplace:home.orderImpactDescription')}
                  </p>
                </div>
                <div className="lg:col-span-4 flex flex-col gap-2.5">
                  <button
                    type="button"
                    onClick={() => setMarketplaceNav('exhibitions')}
                    className="w-full py-3 px-4 rounded-xl bg-[#245B45] text-white text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <CalendarDays className="w-4 h-4 text-[#E7AE43]" />
                    {t('marketplace:home.exploreExhibitions')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setOnboardingOpen(true)}
                    className="w-full py-3 px-4 rounded-xl bg-[#FFF8EB] border border-[#E7AE43] text-[#252525] text-xs font-bold cursor-pointer"
                  >
                    {t('marketplace:home.registerBusiness')}
                  </button>
                </div>
              </section>
            </>
          )}

          {marketplaceNav === 'explore' && (
            <section className="space-y-6">
              <div>
                <h1 className="text-2xl font-extrabold text-[#252525]">{t('marketplace:explore.title', { count: filteredProducts.length })}</h1>
                <p className="text-sm text-[#252525]/65">{t('marketplace:explore.subtitle')}</p>
              </div>

              <div className="bg-white rounded-2xl p-4 border border-[#245B45]/10 shadow-xs space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                  <input
                    type="search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder={t('marketplace:explore.searchPlaceholder')}
                    className="lg:col-span-2 px-3.5 py-2 rounded-xl bg-[#F8F6F0] border border-[#245B45]/15 text-sm"
                  />
                  <select aria-label="Filter category" value={catFilter} onChange={(e) => setCatFilter(e.target.value)} className="px-3 py-2 rounded-xl bg-[#F8F6F0] border border-[#245B45]/15 text-xs font-semibold">
                    <option value="All">{t('marketplace:explore.allCategories')}</option>
                    {PRODUCT_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                  <select aria-label="Filter city" value={cityFilter} onChange={(e) => setCityFilter(e.target.value)} className="px-3 py-2 rounded-xl bg-[#F8F6F0] border border-[#245B45]/15 text-xs font-semibold">
                    {cities.map((c) => <option key={c} value={c}>{c === 'All' ? t('marketplace:explore.allLocations') : c}</option>)}
                  </select>
                  <select aria-label="Sort products" value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="px-3 py-2 rounded-xl bg-[#F8F6F0] border border-[#245B45]/15 text-xs font-semibold">
                    <option value="popular">{t('marketplace:explore.sortPopular')}</option>
                    <option value="newest">{t('marketplace:explore.sortNewest')}</option>
                    <option value="priceLow">{t('marketplace:explore.priceLow')}</option>
                    <option value="priceHigh">{t('marketplace:explore.priceHigh')}</option>
                  </select>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs">
                  <div className="flex gap-2">
                    {[
                      { value: 'All', label: t('marketplace:explore.all') },
                      { value: 'Ready to Ship', label: t('marketplace:explore.readyToShip') },
                      { value: 'Made to Order', label: t('marketplace:explore.madeToOrder') },
                    ].map(({ value, label }) => (
                      <button
                        key={value}
                        type="button"
                        onClick={() => setTypeFilter(value)}
                        className={`px-3 py-1 rounded-full font-bold cursor-pointer ${
                          typeFilter === value ? 'bg-[#245B45] text-white' : 'bg-[#F8F6F0]'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold">{t('marketplace:explore.maxPrice', { price: formatINR(maxPrice) })}</span>
                    <input type="range" min="300" max="5000" step="100" value={maxPrice} onChange={(e) => setMaxPrice(Number(e.target.value))} className="accent-[#245B45]" />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProducts.map((p, idx) => renderProductCard(p, idx))}
              </div>
            </section>
          )}

          {marketplaceNav === 'categories' && (
            <section className="space-y-6">
              <div>
                <h1 className="text-2xl font-extrabold text-[#252525]">{t('marketplace:categoriesPage.title')}</h1>
                <p className="text-sm text-[#252525]/65">{t('marketplace:categoriesPage.subtitle')}</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
                {PRODUCT_CATEGORIES.map((cat, idx) => {
                  const count = publicProducts.filter((p) => p.category === cat).length;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => {
                        setCatFilter(cat);
                        setMarketplaceNav('explore');
                      }}
                      className="text-left bg-white rounded-2xl overflow-hidden border border-[#245B45]/10 shadow-xs hover:shadow-md transition-all cursor-pointer"
                    >
                      <CategoryImage category={cat} className="w-full h-36" />
                      <div className="p-4 flex items-center justify-between">
                        <span className="text-sm font-bold text-[#252525]">{cat}</span>
                        <span className="text-xs font-bold text-[#245B45]">{t('marketplace:categoriesPage.items', { count })}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          {marketplaceNav === 'sellers' && (
            <section className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h1 className="text-2xl font-extrabold text-[#252525]">{t('marketplace:sellersPage.title')}</h1>
                  <p className="text-sm text-[#252525]/65">{t('marketplace:sellersPage.subtitle')}</p>
                </div>
                <button type="button" onClick={() => setOnboardingOpen(true)} className="px-4 py-2.5 rounded-xl bg-[#245B45] text-white text-xs font-bold cursor-pointer self-start">
                  {t('marketplace:sellersPage.launchStore')}
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {publicSellers.map((s) => (
                  <div key={s.id} className="bg-white rounded-2xl p-5 border border-[#245B45]/10 shadow-xs flex flex-col justify-between gap-4">
                    <div className="space-y-3">
                      <div className="flex items-center gap-3">
                        <ProfileImage profile={s} role="ARTISAN" className="w-14 h-14 rounded-full shrink-0" />
                        <div>
                          <h2 className="text-base font-extrabold text-[#252525]">{s.businessName}</h2>
                          <div className="text-xs text-[#245B45] font-semibold">{s.ownerName} • {s.city}</div>
                          <div className="text-[11px] text-[#8F6111] font-bold">★ {s.rating} • {s.category}</div>
                        </div>
                      </div>
                      <p className="text-xs text-[#252525]/75">{s.description}</p>
                    </div>
                    <div className="pt-3 border-t border-stone-100 flex items-center justify-between gap-2">
                      <span className="text-[11px] font-mono text-[#245B45] truncate">{s.storeUrl}</span>
                      <button type="button" onClick={() => openStorefront(s.slug)} className="px-4 py-2 rounded-xl bg-[#245B45] text-white text-xs font-bold cursor-pointer shrink-0">
                        {t('marketplace:sellersPage.openStorefront')}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {marketplaceNav === 'madeToOrder' && (
            <section className="space-y-8">
              <div>
                <h1 className="text-2xl font-extrabold text-[#252525]">{t('marketplace:madeToOrderPage.title')}</h1>
                <p className="text-sm text-[#252525]/65">{t('marketplace:madeToOrderPage.subtitle')}</p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    submitCustomRequest(mtoForm);
                    setMtoForm({ ...mtoForm, productName: '', requirements: '', budgetHint: '', referenceImageUrl: '' });
                  }}
                  className="lg:col-span-5 bg-white rounded-2xl p-6 border border-[#245B45]/10 shadow-xs space-y-4"
                >
                  <h2 className="text-base font-bold text-[#252525] flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#E7AE43]" />
                    Submit a Custom Order Request
                  </h2>
                  <div>
                    <label htmlFor="mto-sel" className="block text-xs font-bold mb-1">Choose Maker / Store *</label>
                    <select id="mto-sel" value={mtoForm.sellerId} onChange={(e) => setMtoForm({ ...mtoForm, sellerId: e.target.value })} className="w-full px-3.5 py-2 rounded-xl bg-[#F8F6F0] border border-[#245B45]/15 text-sm">
                      {publicSellers.map((s) => <option key={s.id} value={s.id}>{s.businessName} ({s.city})</option>)}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="mto-prod" className="block text-xs font-bold mb-1">Item / Concept *</label>
                    <input id="mto-prod" required value={mtoForm.productName} onChange={(e) => setMtoForm({ ...mtoForm, productName: e.target.value })} placeholder="e.g. 20 Wedding Gift Crochet Keychains" className="w-full px-3.5 py-2 rounded-xl bg-[#F8F6F0] border border-[#245B45]/15 text-sm" />
                  </div>
                  <div>
                    <label htmlFor="mto-req" className="block text-xs font-bold mb-1">Requirements *</label>
                    <textarea id="mto-req" required rows={3} value={mtoForm.requirements} onChange={(e) => setMtoForm({ ...mtoForm, requirements: e.target.value })} placeholder="Colours, size, quantity, custom text, delivery date..." className="w-full px-3.5 py-2 rounded-xl bg-[#F8F6F0] border border-[#245B45]/15 text-sm" />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <input placeholder="Budget (e.g. ₹1,500)" value={mtoForm.budgetHint} onChange={(e) => setMtoForm({ ...mtoForm, budgetHint: e.target.value })} className="px-3 py-2 rounded-xl bg-[#F8F6F0] border border-[#245B45]/15 text-xs" />
                    <input type="file" accept="image/*" onChange={handleMtoImg} className="text-[11px]" />
                  </div>
                  <button type="submit" className="w-full py-2.5 rounded-xl bg-[#245B45] text-white text-xs font-bold cursor-pointer">
                    Send Request to Maker
                  </button>
                </form>

                <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {publicProducts.filter((p) => p.customizable).map((p, idx) => renderProductCard(p, idx))}
                </div>
              </div>
            </section>
          )}

          {marketplaceNav === 'exhibitions' && <ExhibitionsPage />}

          {marketplaceNav === 'cart' && (
            <section className="max-w-5xl mx-auto space-y-6">
              <h1 className="text-2xl font-extrabold text-[#252525]">My Shopping Cart ({cartCount} items)</h1>

              {placedGroupOrders.length > 0 ? (
                <div className="bg-white rounded-3xl p-8 border-2 border-emerald-300 text-center space-y-4">
                  <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <h2 className="text-2xl font-extrabold text-[#245B45]">Order Confirmed! Thank You for Supporting Small Makers</h2>
                  <p className="text-sm text-[#252525]/75 max-w-lg mx-auto">
                    Your order has been split cleanly by seller and routed directly to each business’s Seller Portal:
                  </p>
                  <div className="max-w-md mx-auto space-y-2 text-xs">
                    {placedGroupOrders.map((ord) => (
                      <div key={ord.id} className="p-3 rounded-xl bg-[#FFF8EB] border border-[#E7AE43] flex items-center justify-between">
                        <span className="font-extrabold text-[#245B45]">{ord.id} • {ord.productName || ord.sellerName}</span>
                        <span className="font-bold">{formatINR(ord.totalAmount + (ord.deliveryFee || 0))}</span>
                      </div>
                    ))}
                  </div>
                  <button type="button" onClick={() => setMarketplaceNav('orders')} className="px-6 py-2.5 rounded-xl bg-[#245B45] text-white text-xs font-bold cursor-pointer">
                    Track My Orders
                  </button>
                </div>
              ) : cartItems.length === 0 ? (
                <div className="bg-white rounded-2xl p-10 text-center space-y-3 border border-[#245B45]/10">
                  <p className="text-sm text-[#252525]/65">Your cart is empty.</p>
                  <button type="button" onClick={() => setMarketplaceNav('explore')} className="px-5 py-2.5 rounded-xl bg-[#245B45] text-white text-xs font-bold cursor-pointer">
                    Browse Handmade Products
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  <div className="lg:col-span-7 space-y-4">
                    {sellerCartGroups.map((grp) => (
                      <div key={grp.sellerName} className="bg-white rounded-2xl p-4 border border-[#245B45]/10 space-y-3">
                        <div className="flex items-center justify-between text-xs border-b border-stone-100 pb-2">
                          <span className="font-extrabold text-[#245B45] flex items-center gap-1.5">
                            <Store className="w-3.5 h-3.5" /> Seller: {grp.sellerName}
                          </span>
                          <span className="text-[#252525]/60">
                            {grp.subtotal >= 1500 ? 'Free Shipping' : 'Delivery: ₹60'}
                          </span>
                        </div>
                        {grp.items.map(({ product, variation, quantity }) => (
                          <div key={`${product.id}-${variation}`} className="flex items-center justify-between gap-3 text-xs">
                            <ProductImage product={product} className="w-12 h-12 rounded-xl shrink-0" />
                            <div className="min-w-0 flex-1">
                              <div className="font-bold text-[#252525] truncate">{product.name}</div>
                              <div className="text-[#252525]/60">{variation} • {formatINR(product.price)}</div>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <button type="button" onClick={() => updateCartQty(product.id, variation, quantity - 1)} className="p-1.5 rounded-lg bg-[#F8F6F0] cursor-pointer" aria-label="Decrease"><Minus className="w-3 h-3" /></button>
                              <span className="w-6 text-center font-bold">{quantity}</span>
                              <button type="button" onClick={() => updateCartQty(product.id, variation, quantity + 1)} className="p-1.5 rounded-lg bg-[#F8F6F0] cursor-pointer" aria-label="Increase"><Plus className="w-3 h-3" /></button>
                              <button type="button" onClick={() => updateCartQty(product.id, variation, 0)} className="p-1.5 rounded-lg text-rose-600 cursor-pointer" aria-label="Remove"><Trash2 className="w-3.5 h-3.5" /></button>
                            </div>
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>

                  <form onSubmit={handleCheckout} className="lg:col-span-5 bg-white rounded-2xl p-5 border border-[#245B45]/10 space-y-4 h-fit">
                    <h2 className="text-base font-bold text-[#252525]">Shipping & Simulated Checkout</h2>
                    <div className="space-y-2.5 text-xs">
                      <div className="flex justify-between"><span>Items Subtotal</span><strong>{formatINR(cartSubtotal)}</strong></div>
                      <div className="flex justify-between"><span>Sample Delivery ({sellerCartGroups.length} seller parcel{sellerCartGroups.length > 1 ? 's' : ''})</span><strong>{formatINR(cartDelivery)}</strong></div>
                      <div className="flex justify-between text-base font-extrabold text-[#245B45] pt-2 border-t border-stone-100">
                        <span>Total Payable</span><span>{formatINR(cartGrandTotal)}</span>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <input required placeholder="Full Name *" value={checkoutForm.customerName} onChange={(e) => setCheckoutForm({ ...checkoutForm, customerName: e.target.value })} className="w-full px-3.5 py-2 rounded-xl bg-[#F8F6F0] border border-[#245B45]/15 text-sm" />
                      <input required placeholder="Mobile Number *" value={checkoutForm.customerPhone} onChange={(e) => setCheckoutForm({ ...checkoutForm, customerPhone: e.target.value })} className="w-full px-3.5 py-2 rounded-xl bg-[#F8F6F0] border border-[#245B45]/15 text-sm" />
                      <input required type="email" placeholder="Email *" value={checkoutForm.customerEmail} onChange={(e) => setCheckoutForm({ ...checkoutForm, customerEmail: e.target.value })} className="w-full px-3.5 py-2 rounded-xl bg-[#F8F6F0] border border-[#245B45]/15 text-sm" />
                      <textarea required rows={2} placeholder="Full Shipping Address *" value={checkoutForm.shippingAddress} onChange={(e) => setCheckoutForm({ ...checkoutForm, shippingAddress: e.target.value })} className="w-full px-3.5 py-2 rounded-xl bg-[#F8F6F0] border border-[#245B45]/15 text-sm" />
                      <div>
                        <label htmlFor="pay-sel" className="block text-xs font-bold mb-1 flex items-center gap-1"><CreditCard className="w-3.5 h-3.5" /> Simulated Payment Method</label>
                        <select id="pay-sel" value={checkoutForm.paymentMethod} onChange={(e) => setCheckoutForm({ ...checkoutForm, paymentMethod: e.target.value })} className="w-full px-3.5 py-2 rounded-xl bg-[#F8F6F0] border border-[#245B45]/15 text-sm font-semibold">
                          <option value="UPI (Simulated)">UPI — GPay / PhonePe (Simulated)</option>
                          <option value="Card (Simulated)">Debit / Credit Card (Simulated)</option>
                          <option value="COD (Simulated)">Cash on Delivery (Simulated)</option>
                        </select>
                      </div>
                    </div>

                    <button type="submit" className="w-full py-3 rounded-xl bg-[#245B45] hover:bg-[#1A4433] text-white text-sm font-extrabold cursor-pointer">
                      Place Order • {formatINR(cartGrandTotal)}
                    </button>
                  </form>
                </div>
              )}
            </section>
          )}

          {marketplaceNav === 'orders' && (
            <section className="space-y-6">
              <div>
                <h1 className="text-2xl font-extrabold text-[#252525]">My Orders & Custom Request Quotes</h1>
                <p className="text-sm text-[#252525]/65">Track seller shipments and accept or reject seller price quotations</p>
              </div>

              {/* Custom Request Quotations */}
              <div className="bg-white rounded-2xl p-5 border border-[#245B45]/10 space-y-3">
                <h2 className="text-base font-bold text-[#252525]">My Custom Requests ({state.customRequests.length})</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {state.customRequests.map((req) => (
                    <div key={req.id} className="p-4 rounded-xl bg-[#FFF8EB] border border-[#E7AE43]/50 space-y-2 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-extrabold text-[#245B45]">{req.id} • {req.sellerName}</span>
                        <StatusBadge status={req.status} />
                      </div>
                      <div className="font-bold text-sm text-[#252525]">{req.productName}</div>
                      <p className="text-[#252525]/75">{req.requirements}</p>
                      {req.quotedPrice && (
                        <div className="p-2.5 rounded-lg bg-white border border-[#245B45]/15">
                          <strong>Seller Quote:</strong> {formatINR(req.quotedPrice)} • Prep: {req.prepTime}
                          {req.sellerNote && <div className="text-[#252525]/65 mt-0.5">{req.sellerNote}</div>}
                        </div>
                      )}
                      {req.status === 'Quoted' && (
                        <div className="flex gap-2 pt-1">
                          <button type="button" onClick={() => respondToCustomRequest(req.id, { status: 'Accepted by Customer' })} className="px-3 py-1.5 rounded-lg bg-[#245B45] text-white font-bold cursor-pointer">
                            Accept Quote
                          </button>
                          <button type="button" onClick={() => respondToCustomRequest(req.id, { status: 'Rejected' })} className="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 font-bold cursor-pointer">
                            Reject Quote
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Placed Orders */}
              <div className="space-y-3">
                <h2 className="text-base font-bold text-[#252525]">Marketplace Orders ({state.orders.length})</h2>
                {state.orders.map((ord) => (
                  <div key={ord.id} className="bg-white rounded-2xl p-4 border border-[#245B45]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-extrabold text-[#245B45]">{ord.id}</span>
                        <span className="font-semibold text-[#252525]">{ord.assignedGroup || ord.sellerName}</span>
                        <StatusBadge status={ord.status} />
                      </div>
                      <div className="text-[#252525]/80 mt-1">
                        {ord.items
                          ? ord.items.map((i) => `${i.quantity}× ${i.productName}`).join(', ')
                          : `${ord.quantity}× ${ord.productName}`}
                      </div>
                      <div className="text-[#252525]/55 mt-0.5">
                        Ordered {formatDate(ord.orderDate)} • Expected {formatDate(ord.expectedDelivery)}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-base font-extrabold text-[#245B45]">{formatINR(ord.totalAmount + (ord.deliveryFee || 0))}</div>
                      <StatusBadge status={ord.paymentStatus} />
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {marketplaceNav === 'account' && (
            <section className="max-w-4xl space-y-6">
              <h1 className="text-2xl font-extrabold text-[#252525]">{t('customer:account.title')}</h1>
              <div className="bg-white rounded-2xl p-6 border border-[#245B45]/10 space-y-4 text-sm">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <ProfileImage
                      src={user?.profileImageUrl}
                      role="CUSTOMER"
                      alt={state.buyerProfile.name || user?.fullName || 'Customer'}
                      className="w-14 h-14 rounded-2xl shrink-0"
                    />
                    <div>
                      <div className="font-extrabold text-lg">{state.buyerProfile.name || user?.fullName}</div>
                      <div className="text-xs text-[#252525]/65">{state.buyerProfile.email || user?.email} • {state.buyerProfile.phone}</div>
                      <div className="text-xs text-[#252525]/65 mt-1">{state.buyerProfile.address}</div>
                    </div>
                  </div>
                  <StatusBadge status="Verified" />
                </div>
                <div className="pt-4 border-t border-stone-100 flex flex-wrap gap-3">
                  <button type="button" onClick={() => setMarketplaceNav('orders')} className="px-4 py-2 rounded-xl bg-[#245B45] text-white text-xs font-bold cursor-pointer">
                    {t('customer:account.recentOrders')}
                  </button>
                  <button type="button" onClick={() => setOnboardingOpen(true)} className="px-4 py-2 rounded-xl bg-[#E7AE43] text-[#252525] text-xs font-extrabold cursor-pointer">
                    {t('marketplace:sellerCta')}
                  </button>
                </div>
              </div>
              {publicProducts.length > 0 && (
                <div className="space-y-3">
                  <h2 className="text-base font-extrabold text-[#252525]">{t('customer:account.recommended')}</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {publicProducts.slice(0, 3).map((p, idx) => renderProductCard(p, idx))}
                  </div>
                </div>
              )}
            </section>
          )}
        </main>
      )}

      {/* Toasts */}
      {toasts.length > 0 && (
        <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm">
          {toasts.map((toast) => (
            <div
              key={toast.id}
              role="status"
              className={`flex items-start gap-2.5 px-4 py-3 rounded-xl shadow-lg border text-xs font-semibold ${
                toast.type === 'warning'
                  ? 'bg-[#FFF8EB] border-[#E7AE43] text-[#252525]'
                  : toast.type === 'info'
                  ? 'bg-white border-sky-200 text-[#252525]'
                  : 'bg-[#245B45] border-[#1A4433] text-[#FFF8EB]'
              }`}
            >
              {toast.type === 'warning' ? (
                <AlertTriangle className="w-4 h-4 text-[#C99129] shrink-0" />
              ) : toast.type === 'info' ? (
                <Info className="w-4 h-4 text-sky-600 shrink-0" />
              ) : (
                <CheckCircle2 className="w-4 h-4 text-[#E7AE43] shrink-0" />
              )}
              <span>{toast.message}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
