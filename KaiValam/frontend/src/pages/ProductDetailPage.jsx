import React, { useState } from 'react';
import {
  ArrowLeft,
  Star,
  MapPin,
  Clock,
  Sparkles,
  Store,
  Plus,
  Minus,
  ShoppingCart,
  ExternalLink,
  CheckCircle2,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useErp } from '../context/ErpContext';
import { formatINR, formatDate, readFileAsDataUrl } from '../utils/format';
import { ProductImage, ProfileImage } from '../components/AppImages';
import { StatusBadge } from '../components/StatusBadge';
import { Modal } from '../components/Modal';

export function ProductDetailPage() {
  const {
    state,
    sellers,
    selectedProductId,
    setSelectedProductId,
    setMarketplaceNav,
    openStorefront,
    addToCart,
    submitCustomRequest,
    submitReview,
  } = useErp();
  const { t } = useTranslation(['marketplace', 'common']);

  const product =
    state.products.find((p) => p.id === selectedProductId) || state.products[0];
  const seller = sellers.find((s) => s.id === product?.sellerId);
  const productReviews = state.reviews.filter(
    (r) => r.productId === product?.id || r.sellerId === seller?.id
  );

  const [selectedVariation, setSelectedVariation] = useState(
    product?.variations?.[0] || 'Standard'
  );
  const [qty, setQty] = useState(1);
  const [customOpen, setCustomOpen] = useState(false);
  const [customForm, setCustomForm] = useState({
    customerName: state.buyerProfile.name,
    customerContact: state.buyerProfile.phone,
    requirements: '',
    budgetHint: '',
    referenceImageUrl: '',
  });
  const [revForm, setRevForm] = useState({ customerName: '', rating: 5, comment: '' });

  if (!product) return null;

  const handleBuyNow = () => {
    addToCart(product.id, qty, selectedVariation);
    setSelectedProductId(null);
    setMarketplaceNav('cart');
  };

  const handleRefImg = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await readFileAsDataUrl(file);
    setCustomForm((prev) => ({ ...prev, referenceImageUrl: url }));
  };

  const handleCustomSubmit = (e) => {
    e.preventDefault();
    submitCustomRequest({
      sellerId: product.sellerId,
      productId: product.id,
      productName: product.name,
      ...customForm,
    });
    setCustomOpen(false);
    setCustomForm({
      customerName: state.buyerProfile.name,
      customerContact: state.buyerProfile.phone,
      requirements: '',
      budgetHint: '',
      referenceImageUrl: '',
    });
  };

  const handleReviewSubmit = (e) => {
    e.preventDefault();
    if (!revForm.comment.trim()) return;
    submitReview({
      productId: product.id,
      sellerId: product.sellerId,
      customerName: revForm.customerName || 'Verified Buyer',
      rating: revForm.rating,
      comment: revForm.comment,
    });
    setRevForm({ customerName: '', rating: 5, comment: '' });
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-8">
      <button
        type="button"
        onClick={() => setSelectedProductId(null)}
        className="px-3.5 py-2 rounded-xl bg-white border border-[#245B45]/20 hover:bg-[#245B45] hover:text-white text-xs font-bold text-[#245B45] inline-flex items-center gap-1.5 cursor-pointer transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Marketplace
      </button>

      {/* Main Product Grid */}
      <div className="bg-white rounded-3xl p-6 border border-[#245B45]/10 shadow-xs grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 rounded-2xl overflow-hidden">
          <ProductImage
            product={product}
            className="w-full h-80 sm:h-96"
            eager
          />
        </div>

        <div className="lg:col-span-7 flex flex-col justify-between space-y-5">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={product.fulfillmentType} />
              {product.customizable && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FFF8EB] border border-[#E7AE43] text-[11px] font-bold text-[#8F6111]">
                  <Sparkles className="w-3 h-3" /> Customization Available
                </span>
              )}
              <span className="flex items-center gap-1 text-xs font-bold text-[#8F6111] ml-auto">
                <Star className="w-4 h-4 fill-[#E7AE43] text-[#E7AE43]" />
                {product.rating} ({productReviews.length} reviews)
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#252525] leading-tight">
              {product.name}
            </h1>

            <div className="text-2xl font-extrabold text-[#245B45]">
              {formatINR(product.price)}
            </div>

            <p className="text-sm text-[#252525]/80 leading-relaxed">
              {product.description}
            </p>

            {/* Variations */}
            {product.variations && product.variations.length > 0 && (
              <div>
                <div className="text-xs font-bold text-[#252525]/70 mb-2">
                  Choose Colour / Variation:
                </div>
                <div className="flex flex-wrap gap-2">
                  {product.variations.map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => setSelectedVariation(v)}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer border transition-colors ${
                        selectedVariation === v
                          ? 'bg-[#245B45] text-white border-[#245B45]'
                          : 'bg-[#F8F6F0] text-[#252525] border-[#245B45]/15'
                      }`}
                    >
                      {v}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3 pt-2 text-xs">
              <div className="p-3 rounded-xl bg-[#F8F6F0] flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#245B45]" />
                <span>Prep Time: <strong>{product.prepTimeDays}</strong></span>
              </div>
              <div className="p-3 rounded-xl bg-[#F8F6F0] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Stock: <strong>{product.availableQty} available</strong></span>
              </div>
            </div>
          </div>

          {/* Seller Store Card Link */}
          {seller && (
            <div className="p-4 rounded-2xl bg-[#FFF8EB] border border-[#E7AE43]/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <ProfileImage
                  profile={seller}
                  role="ARTISAN"
                  className="w-12 h-12 rounded-full shrink-0"
                />
                <div>
                  <div className="text-sm font-extrabold text-[#252525]">{seller.businessName}</div>
                  <div className="text-xs text-[#252525]/70 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-[#245B45]" />
                    {seller.city}, {seller.state} • {seller.storeUrl}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => openStorefront(seller.slug)}
                className="px-4 py-2 rounded-xl bg-white border border-[#245B45]/25 hover:bg-[#245B45] hover:text-white text-xs font-bold text-[#245B45] flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
              >
                <Store className="w-3.5 h-3.5" />
                Visit Digital Store
                <ExternalLink className="w-3 h-3" />
              </button>
            </div>
          )}

          {/* Purchase & Customize Actions */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <div className="flex items-center gap-2 bg-[#F8F6F0] border border-[#245B45]/20 rounded-xl px-2 py-1.5">
              <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} className="p-1.5 rounded-lg hover:bg-white cursor-pointer" aria-label="Decrease">
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="w-7 text-center text-sm font-bold">{qty}</span>
              <button type="button" onClick={() => setQty((q) => q + 1)} className="p-1.5 rounded-lg hover:bg-white cursor-pointer" aria-label="Increase">
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => addToCart(product.id, qty, selectedVariation)}
              className="flex-1 min-w-[140px] py-3 px-4 rounded-xl bg-[#245B45] hover:bg-[#1A4433] text-white text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              <ShoppingCart className="w-4 h-4 text-[#E7AE43]" />
              Add to Cart
            </button>

            <button
              type="button"
              onClick={handleBuyNow}
              className="flex-1 min-w-[130px] py-3 px-4 rounded-xl bg-[#E7AE43] hover:bg-[#d89e32] text-[#252525] text-xs font-extrabold cursor-pointer"
            >
              Buy Now
            </button>

            {product.customizable && (
              <button
                type="button"
                onClick={() => setCustomOpen(true)}
                className="w-full sm:w-auto py-3 px-4 rounded-xl bg-[#FFF8EB] border border-[#E7AE43] hover:bg-[#E7AE43]/25 text-[#252525] text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-[#245B45]" />
                Request Customization
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white rounded-2xl p-5 border border-[#245B45]/10 space-y-3">
          <h2 className="text-base font-bold text-[#252525]">Customer Reviews ({productReviews.length})</h2>
          {productReviews.map((r) => (
            <div key={r.id} className="p-3.5 rounded-xl bg-[#F8F6F0] space-y-1 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[#252525]">{r.customerName}</span>
                <span className="text-[#8F6111] font-bold">{'★'.repeat(r.rating)}</span>
              </div>
              <p className="text-[#252525]/80">{r.comment}</p>
              <div className="text-[10px] text-[#252525]/50">{formatDate(r.date)}</div>
            </div>
          ))}
        </div>

        <form onSubmit={handleReviewSubmit} className="lg:col-span-5 bg-white rounded-2xl p-5 border border-[#245B45]/10 space-y-3">
          <h3 className="text-sm font-bold text-[#252525]">Write a Product Review</h3>
          <input
            placeholder="Your Name"
            value={revForm.customerName}
            onChange={(e) => setRevForm({ ...revForm, customerName: e.target.value })}
            className="w-full px-3 py-2 rounded-xl bg-[#F8F6F0] border border-[#245B45]/15 text-sm"
          />
          <select
            aria-label="Star rating"
            value={revForm.rating}
            onChange={(e) => setRevForm({ ...revForm, rating: Number(e.target.value) })}
            className="w-full px-3 py-2 rounded-xl bg-[#F8F6F0] border border-[#245B45]/15 text-sm font-semibold"
          >
            <option value={5}>5 Stars</option>
            <option value={4}>4 Stars</option>
            <option value={3}>3 Stars</option>
          </select>
          <textarea
            required
            rows={3}
            placeholder="Share your review..."
            value={revForm.comment}
            onChange={(e) => setRevForm({ ...revForm, comment: e.target.value })}
            className="w-full px-3 py-2 rounded-xl bg-[#F8F6F0] border border-[#245B45]/15 text-sm"
          />
          <button type="submit" className="w-full py-2.5 rounded-xl bg-[#245B45] text-white text-xs font-bold cursor-pointer">
            Publish Review
          </button>
        </form>
      </div>

      {/* Request Customization Modal */}
      <Modal
        open={customOpen}
        onClose={() => setCustomOpen(false)}
        title={`Customize: ${product.name}`}
        subtitle={`Sent directly to ${seller?.businessName || 'Seller'}`}
      >
        <form onSubmit={handleCustomSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="pd-c-name" className="block text-xs font-bold mb-1">Your Name *</label>
              <input id="pd-c-name" required value={customForm.customerName} onChange={(e) => setCustomForm({ ...customForm, customerName: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#245B45]/20 text-sm" />
            </div>
            <div>
              <label htmlFor="pd-c-ph" className="block text-xs font-bold mb-1">Mobile / WhatsApp *</label>
              <input id="pd-c-ph" required value={customForm.customerContact} onChange={(e) => setCustomForm({ ...customForm, customerContact: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#245B45]/20 text-sm" />
            </div>
          </div>
          <div>
            <label htmlFor="pd-c-req" className="block text-xs font-bold mb-1">Describe Personalization / Colours / Size *</label>
            <textarea id="pd-c-req" required rows={3} value={customForm.requirements} onChange={(e) => setCustomForm({ ...customForm, requirements: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#245B45]/20 text-sm" placeholder="e.g. Match mustard saree, bangle size 2.6, include gift box" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="pd-c-bud" className="block text-xs font-bold mb-1">Target Budget (Optional)</label>
              <input id="pd-c-bud" value={customForm.budgetHint} onChange={(e) => setCustomForm({ ...customForm, budgetHint: e.target.value })} placeholder="e.g. ₹1,000" className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#245B45]/20 text-sm" />
            </div>
            <div>
              <label htmlFor="pd-c-img" className="block text-xs font-bold mb-1">Reference Image (Optional)</label>
              <input id="pd-c-img" type="file" accept="image/*" onChange={handleRefImg} className="w-full text-xs file:mr-2 file:py-2 file:px-3 file:rounded-lg file:border-0 file:bg-[#245B45]/10 file:text-[#245B45] file:font-bold" />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2 border-t border-[#245B45]/10">
            <button type="button" onClick={() => setCustomOpen(false)} className="px-4 py-2 rounded-xl border border-[#245B45]/20 text-xs font-semibold cursor-pointer">Cancel</button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-[#245B45] text-white text-xs font-bold cursor-pointer">Submit Custom Request</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
