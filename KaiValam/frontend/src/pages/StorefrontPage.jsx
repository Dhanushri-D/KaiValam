import React, { useState, useMemo } from 'react';
import {
  ArrowLeft,
  MapPin,
  Phone,
  Mail,
  Star,
  CheckCircle2,
  Sparkles,
  QrCode,
  ShoppingCart,
  MessageSquarePlus,
  Share2,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useErp } from '../context/ErpContext';
import { resolveBackendAssetUrl } from '../api/client';
import { formatINR, formatDate, readFileAsDataUrl } from '../utils/format';
import { ProductImage, ProfileImage, FallbackImage } from '../components/AppImages';
import { QrCodeCard } from '../components/QrCodeCard';
import { Modal } from '../components/Modal';

export function StorefrontPage() {
  const {
    state,
    sellers,
    activeStoreSlug,
    setActiveStoreSlug,
    setMarketplaceNav,
    openProductDetail,
    addToCart,
    submitCustomRequest,
    submitReview,
    pushToast,
  } = useErp();

  const seller =
    sellers.find((s) => s.slug === activeStoreSlug) || sellers[0];

  const [selectedCat, setSelectedCat] = useState('All');
  const [qrOpen, setQrOpen] = useState(false);
  const [customModalOpen, setCustomModalOpen] = useState(false);
  const [reviewForm, setReviewForm] = useState({ customerName: '', rating: 5, comment: '' });

  const [customForm, setCustomForm] = useState({
    productName: '',
    customerName: state.buyerProfile.name,
    customerContact: state.buyerProfile.phone,
    requirements: '',
    budgetHint: '',
    referenceImageUrl: '',
  });

  const storeProducts = useMemo(
    () => state.products.filter((p) => p.sellerId === seller.id && p.isAvailable),
    [state.products, seller.id]
  );

  const categories = useMemo(() => {
    const cats = Array.from(new Set(storeProducts.map((p) => p.category)));
    return ['All', ...cats];
  }, [storeProducts]);

  const filteredProducts =
    selectedCat === 'All'
      ? storeProducts
      : storeProducts.filter((p) => p.category === selectedCat);

  const storeReviews = useMemo(
    () => state.reviews.filter((r) => r.sellerId === seller.id),
    [state.reviews, seller.id]
  );

  const handleRefImage = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await readFileAsDataUrl(file);
    setCustomForm((prev) => ({ ...prev, referenceImageUrl: url }));
  };

  const handleCustomSubmit = (e) => {
    e.preventDefault();
    submitCustomRequest({
      sellerId: seller.id,
      ...customForm,
    });
    setCustomModalOpen(false);
    setCustomForm({
      productName: '',
      customerName: state.buyerProfile.name,
      customerContact: state.buyerProfile.phone,
      requirements: '',
      budgetHint: '',
      referenceImageUrl: '',
    });
  };

  const handleReviewSubmit = (e) => {
    e.preventDefault();
    if (!reviewForm.comment.trim()) return;
    submitReview({
      productId: storeProducts[0]?.id || '',
      sellerId: seller.id,
      customerName: reviewForm.customerName || 'Happy Customer',
      rating: reviewForm.rating,
      comment: reviewForm.comment,
    });
    setReviewForm({ customerName: '', rating: 5, comment: '' });
  };

  const cartCount = state.cart.reduce((s, i) => s + i.quantity, 0);

  return (
    <div className="min-h-dvh bg-[#F8F6F0] text-[#252525]">
      {/* Branded Storefront Top Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#245B45]/15 px-4 sm:px-6 py-3">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setActiveStoreSlug(null)}
              className="px-3 py-1.5 rounded-xl bg-[#F8F6F0] hover:bg-[#245B45] hover:text-white text-xs font-bold text-[#245B45] flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Marketplace
            </button>
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFF8EB] border border-[#E7AE43]/50 text-xs font-mono font-semibold text-[#245B45]">
              https://{seller.storeUrl}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(`https://${seller.storeUrl}`).catch(() => {});
                pushToast(`Copied store link: ${seller.storeUrl}`);
              }}
              className="px-3 py-1.5 rounded-xl border border-[#245B45]/20 text-xs font-semibold hover:bg-[#FFF8EB] flex items-center gap-1.5 cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5 text-[#245B45]" />
              Share Store
            </button>
            <button
              type="button"
              onClick={() => setQrOpen(true)}
              className="px-3 py-1.5 rounded-xl bg-[#FFF8EB] border border-[#E7AE43] text-xs font-bold text-[#252525] flex items-center gap-1.5 cursor-pointer"
            >
              <QrCode className="w-3.5 h-3.5 text-[#245B45]" />
              Store QR
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveStoreSlug(null);
                setMarketplaceNav('cart');
              }}
              className="px-3.5 py-1.5 rounded-xl bg-[#245B45] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <ShoppingCart className="w-3.5 h-3.5 text-[#E7AE43]" />
              Cart ({cartCount})
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-8">
        {/* Independent Store Hero Cover & Profile */}
        <section className="bg-white rounded-3xl overflow-hidden border border-[#245B45]/15 shadow-sm">
          <div className={`h-44 sm:h-56 relative bg-gradient-to-r ${seller.coverTheme || 'from-[#245B45] to-[#1A4433]'}`}>
            {seller.coverUrl && (
              <img src={resolveBackendAssetUrl(seller.coverUrl)} alt={seller.businessName} className="w-full h-full object-cover" />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
            <div className="absolute top-4 right-4 flex gap-2">
              {seller.stallNumber && (
                <span className="px-3 py-1 rounded-full bg-[#E7AE43] text-[#252525] text-xs font-extrabold shadow-sm">
                  Exhibition {seller.stallNumber}
                </span>
              )}
              {seller.verificationStatus === 'Verified' && (
                <span className="px-3 py-1 rounded-full bg-white/95 text-[#245B45] text-xs font-bold flex items-center gap-1 shadow-sm">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  Verified Maker
                </span>
              )}
            </div>
          </div>

          <div className="px-6 pb-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 -mt-10 relative z-10">
              <div className="flex flex-col sm:flex-row sm:items-end gap-4">
                <div className="p-1.5 bg-white rounded-full shadow-md w-fit">
                  <ProfileImage
                    profile={seller}
                    role="ARTISAN"
                    className="w-20 h-20 rounded-full"
                  />
                </div>
                <div className="pt-1">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#245B45] bg-[#FFF8EB] px-2.5 py-0.5 rounded-full border border-[#E7AE43]/50">
                    {seller.category}
                  </span>
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-[#252525] mt-1.5">
                    {seller.businessName}
                  </h1>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-[#252525]/75 mt-1">
                    <span>Crafted by <strong>{seller.ownerName}</strong></span>
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#245B45]" />
                      {seller.city}, {seller.state}
                    </span>
                    <span className="flex items-center gap-1 font-bold text-[#8F6111]">
                      <Star className="w-3.5 h-3.5 fill-[#E7AE43] text-[#E7AE43]" />
                      {seller.rating} ({storeReviews.length} reviews)
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setCustomModalOpen(true)}
                className="px-5 py-2.5 rounded-xl bg-[#E7AE43] hover:bg-[#d89e32] text-[#252525] text-xs font-extrabold flex items-center gap-2 cursor-pointer shadow-xs self-start md:self-auto"
              >
                <Sparkles className="w-4 h-4" />
                Request Custom / Made-to-Order
              </button>
            </div>

            <p className="mt-5 text-sm text-[#252525]/80 max-w-3xl leading-relaxed">
              {seller.description}
            </p>

            <div className="mt-4 pt-4 border-t border-stone-100 flex flex-wrap gap-4 text-xs text-[#252525]/70">
              <span className="flex items-center gap-1.5"><Phone className="w-3.5 h-3.5 text-[#245B45]" /> {seller.mobile}</span>
              <span className="flex items-center gap-1.5"><Mail className="w-3.5 h-3.5 text-[#245B45]" /> {seller.email}</span>
              <span className="font-mono text-[#245B45]">{seller.storeUrl}</span>
            </div>
          </div>
        </section>

        {/* Store Catalogue */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-extrabold text-[#252525]">
              Store Catalogue ({filteredProducts.length})
            </h2>
            <div className="flex flex-wrap gap-2">
              {categories.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setSelectedCat(c)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold cursor-pointer transition-colors ${
                    selectedCat === c
                      ? 'bg-[#245B45] text-[#FFF8EB]'
                      : 'bg-white border border-[#245B45]/15 text-[#252525]/75'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="bg-white rounded-2xl p-8 text-center text-sm text-[#252525]/65 border border-[#245B45]/10">
              No products listed in this category yet. Use "Request Custom / Made-to-Order" above to message {seller.ownerName} directly!
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProducts.map((p, idx) => (
                <div
                  key={p.id}
                  className="bg-white rounded-2xl overflow-hidden border border-[#245B45]/10 shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
                >
                  <div onClick={() => openProductDetail(p.id)} className="cursor-pointer">
                    <ProductImage
                      product={p}
                      className="w-full h-48"
                    />
                    <div className="p-4">
                      <div className="flex items-center justify-between text-[11px] mb-1">
                        <span className="font-semibold text-[#245B45]">{p.fulfillmentType}</span>
                        <span className="flex items-center gap-1 font-bold text-[#8F6111]">
                          <Star className="w-3 h-3 fill-[#E7AE43] text-[#E7AE43]" /> {p.rating}
                        </span>
                      </div>
                      <h3 className="text-base font-bold text-[#252525]">{p.name}</h3>
                      <p className="text-xs text-[#252525]/70 mt-1 line-clamp-2">{p.description}</p>
                    </div>
                  </div>
                  <div className="px-4 py-3 bg-[#FFF8EB]/70 border-t border-[#245B45]/10 flex items-center justify-between gap-2">
                    <span className="text-lg font-extrabold text-[#245B45]">{formatINR(p.price)}</span>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => openProductDetail(p.id)}
                        className="px-3 py-1.5 rounded-xl bg-white border border-[#245B45]/20 text-xs font-semibold cursor-pointer"
                      >
                        View
                      </button>
                      <button
                        type="button"
                        onClick={() => addToCart(p.id, 1)}
                        className="px-3.5 py-1.5 rounded-xl bg-[#245B45] text-white text-xs font-bold cursor-pointer"
                      >
                        + Cart
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Customer Reviews & Leave Feedback */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white rounded-2xl p-5 border border-[#245B45]/10 space-y-4">
            <h2 className="text-base font-bold text-[#252525]">
              Customer Reviews for {seller.businessName} ({storeReviews.length})
            </h2>
            <div className="space-y-3">
              {storeReviews.length === 0 ? (
                <p className="text-xs text-[#252525]/60">Be the first customer to review this store!</p>
              ) : (
                storeReviews.map((r) => (
                  <div key={r.id} className="p-3.5 rounded-xl bg-[#F8F6F0] space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-[#252525]">{r.customerName}</span>
                      <span className="text-[#8F6111] font-bold">{'★'.repeat(r.rating)}</span>
                    </div>
                    <p className="text-xs text-[#252525]/80">{r.comment}</p>
                    <div className="text-[10px] text-[#252525]/50">{formatDate(r.date)}</div>
                  </div>
                ))
              )}
            </div>
          </div>

          <form onSubmit={handleReviewSubmit} className="lg:col-span-5 bg-white rounded-2xl p-5 border border-[#245B45]/10 space-y-3">
            <h3 className="text-sm font-bold text-[#252525] flex items-center gap-1.5">
              <MessageSquarePlus className="w-4 h-4 text-[#245B45]" />
              Share Your Experience
            </h3>
            <input
              placeholder="Your Name"
              value={reviewForm.customerName}
              onChange={(e) => setReviewForm({ ...reviewForm, customerName: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-[#F8F6F0] border border-[#245B45]/15 text-sm"
            />
            <select
              aria-label="Rating"
              value={reviewForm.rating}
              onChange={(e) => setReviewForm({ ...reviewForm, rating: Number(e.target.value) })}
              className="w-full px-3 py-2 rounded-xl bg-[#F8F6F0] border border-[#245B45]/15 text-sm font-semibold"
            >
              <option value={5}>5 Stars — Loved It</option>
              <option value={4}>4 Stars — Great Quality</option>
              <option value={3}>3 Stars — Good</option>
            </select>
            <textarea
              required
              rows={3}
              placeholder="Write your feedback on craftsmanship, packaging, or delivery..."
              value={reviewForm.comment}
              onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-[#F8F6F0] border border-[#245B45]/15 text-sm"
            />
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[#245B45] text-white text-xs font-bold cursor-pointer"
            >
              Submit Review
            </button>
          </form>
        </section>
      </main>

      {/* Store QR Modal */}
      <Modal
        open={qrOpen}
        onClose={() => setQrOpen(false)}
        title="Scan & Visit Digital Store"
        maxWidth="max-w-md"
      >
        <QrCodeCard
          storeUrl={seller.storeUrl}
          businessName={seller.businessName}
          stallNumber={seller.stallNumber}
          categories={seller.storeCategories}
        />
      </Modal>

      {/* Custom Made-to-Order Request Modal */}
      <Modal
        open={customModalOpen}
        onClose={() => setCustomModalOpen(false)}
        title={`Request Custom Order from ${seller.businessName}`}
        subtitle="Share colours, sizes, text personalization or upload a reference image"
      >
        <form onSubmit={handleCustomSubmit} className="space-y-4">
          <div>
            <label htmlFor="st-cust-prod" className="block text-xs font-bold mb-1">What would you like customized? *</label>
            <input
              id="st-cust-prod"
              required
              value={customForm.productName}
              onChange={(e) => setCustomForm({ ...customForm, productName: e.target.value })}
              placeholder="e.g. Custom bridal silk thread bangles matching gold saree"
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#245B45]/20 text-sm"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="st-cust-name" className="block text-xs font-bold mb-1">Your Name *</label>
              <input
                id="st-cust-name"
                required
                value={customForm.customerName}
                onChange={(e) => setCustomForm({ ...customForm, customerName: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#245B45]/20 text-sm"
              />
            </div>
            <div>
              <label htmlFor="st-cust-ph" className="block text-xs font-bold mb-1">Phone / WhatsApp *</label>
              <input
                id="st-cust-ph"
                required
                value={customForm.customerContact}
                onChange={(e) => setCustomForm({ ...customForm, customerContact: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#245B45]/20 text-sm"
              />
            </div>
          </div>
          <div>
            <label htmlFor="st-cust-req" className="block text-xs font-bold mb-1">Detailed Requirements *</label>
            <textarea
              id="st-cust-req"
              required
              rows={3}
              value={customForm.requirements}
              onChange={(e) => setCustomForm({ ...customForm, requirements: e.target.value })}
              placeholder="Mention quantity, colour shades, size, custom name/date, or event date..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#245B45]/20 text-sm"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="st-cust-bud" className="block text-xs font-bold mb-1">Expected Budget (Optional)</label>
              <input
                id="st-cust-bud"
                value={customForm.budgetHint}
                onChange={(e) => setCustomForm({ ...customForm, budgetHint: e.target.value })}
                placeholder="e.g. ₹1,000 - ₹1,500"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#245B45]/20 text-sm"
              />
            </div>
            <div>
              <label htmlFor="st-cust-img" className="block text-xs font-bold mb-1">Reference Image (Optional)</label>
              <input
                id="st-cust-img"
                type="file"
                accept="image/*"
                onChange={handleRefImage}
                className="w-full text-xs file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:bg-[#245B45]/10 file:text-[#245B45] file:font-semibold"
              />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2 border-t border-[#245B45]/10">
            <button type="button" onClick={() => setCustomModalOpen(false)} className="px-4 py-2 rounded-xl border border-[#245B45]/20 text-xs font-semibold cursor-pointer">
              Cancel
            </button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-[#245B45] text-white text-xs font-bold cursor-pointer">
              Send Custom Request
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
