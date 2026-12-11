import React, { useState, useEffect } from 'react';
import {
  ExternalLink,
  Upload,
  Globe,
  CheckCircle2,
  Eye,
  EyeOff,
  Copy,
  MapPin,
} from 'lucide-react';
import { useErp } from '../../context/ErpContext';
import { resolveBackendAssetUrl } from '../../api/client';
import { PRODUCT_CATEGORIES, readFileAsDataUrl } from '../../utils/format';
import { ProfileImage } from '../../components/AppImages';
import { QrCodeCard } from '../../components/QrCodeCard';

export function MyDigitalStoreView() {
  const { state, currentSeller, updateSellerStore, openStorefront, pushToast } = useErp();

  const [form, setForm] = useState({
    businessName: currentSeller.businessName,
    description: currentSeller.description,
    mobile: currentSeller.mobile,
    email: currentSeller.email,
    city: currentSeller.city,
    state: currentSeller.state,
    logoUrl: currentSeller.logoUrl || '',
    coverUrl: currentSeller.coverUrl || '',
    storeCategories: currentSeller.storeCategories || [currentSeller.category],
    isPublished: currentSeller.isPublished,
  });

  useEffect(() => {
    setForm({
      businessName: currentSeller.businessName,
      description: currentSeller.description,
      mobile: currentSeller.mobile,
      email: currentSeller.email,
      city: currentSeller.city,
      state: currentSeller.state,
      logoUrl: currentSeller.logoUrl || '',
      coverUrl: currentSeller.coverUrl || '',
      storeCategories: currentSeller.storeCategories || [currentSeller.category],
      isPublished: currentSeller.isPublished,
    });
  }, [currentSeller]);

  const myProducts = state.products.filter((p) => p.sellerId === currentSeller.id);

  const handleUpload = async (field, e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await readFileAsDataUrl(file);
    setForm((prev) => ({ ...prev, [field]: url }));
  };

  const toggleCategory = (cat) => {
    setForm((prev) => ({
      ...prev,
      storeCategories: prev.storeCategories.includes(cat)
        ? prev.storeCategories.filter((c) => c !== cat)
        : [...prev.storeCategories, cat],
    }));
  };

  const handleSave = (e) => {
    e.preventDefault();
    updateSellerStore(currentSeller.id, form);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#252525]">My Digital Storefront</h1>
          <p className="text-sm text-[#252525]/65">
            Your independent online craft website — customize branding, bio, categories & publish live
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() =>
              updateSellerStore(currentSeller.id, { isPublished: !currentSeller.isPublished })
            }
            className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer border ${
              currentSeller.isPublished
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-stone-200 border-stone-300 text-stone-700'
            }`}
          >
            {currentSeller.isPublished ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
            {currentSeller.isPublished ? 'Store Published (Live)' : 'Store Unpublished (Draft)'}
          </button>

          <button
            type="button"
            onClick={() => openStorefront(currentSeller.slug)}
            className="px-4 py-2.5 rounded-xl bg-[#E7AE43] hover:bg-[#d89e32] text-[#252525] text-xs font-extrabold flex items-center gap-1.5 cursor-pointer shadow-xs"
          >
            <ExternalLink className="w-4 h-4" />
            Preview Public Storefront
          </button>
        </div>
      </div>

      {/* Live Store URL Bar */}
      <div className="bg-[#FFF8EB] border border-[#E7AE43] rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-[#245B45] text-[#FFF8EB] flex items-center justify-center shrink-0">
            <Globe className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-[11px] font-bold uppercase text-[#8F6111]">Your Auto-Generated Store URL</div>
            <div className="text-sm sm:text-base font-mono font-extrabold text-[#245B45] truncate">
              https://{currentSeller.storeUrl}
            </div>
          </div>
        </div>
        <div className="flex gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              navigator.clipboard?.writeText(`https://${currentSeller.storeUrl}`).catch(() => {});
              pushToast(`Copied ${currentSeller.storeUrl}`);
            }}
            className="px-3.5 py-2 rounded-xl bg-white border border-[#245B45]/20 text-xs font-bold text-[#245B45] flex items-center gap-1.5 cursor-pointer"
          >
            <Copy className="w-3.5 h-3.5" /> Copy URL
          </button>
          <button
            type="button"
            onClick={() => openStorefront(currentSeller.slug)}
            className="px-3.5 py-2 rounded-xl bg-[#245B45] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <ExternalLink className="w-3.5 h-3.5" /> Open Store
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Store Customization Form */}
        <form onSubmit={handleSave} className="lg:col-span-8 bg-white rounded-2xl p-6 border border-[#245B45]/10 shadow-xs space-y-5">
          <h2 className="text-base font-bold text-[#252525]">Store Branding & Details</h2>

          {/* Cover & Logo Uploads */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-[#F8F6F0] border border-[#245B45]/10 space-y-2.5">
              <div className="text-xs font-bold">Store Logo</div>
              <div className="flex items-center gap-3">
                <ProfileImage
                  profile={currentSeller}
                  src={form.logoUrl || currentSeller.profilePhotoUrl}
                  role="ARTISAN"
                  className="w-14 h-14 rounded-2xl shrink-0"
                />
                <label className="px-3 py-2 rounded-xl bg-white border border-[#245B45]/20 text-xs font-semibold text-[#245B45] cursor-pointer inline-flex items-center gap-1.5">
                  <Upload className="w-3.5 h-3.5" /> Upload Logo
                  <input type="file" accept="image/*" onChange={(e) => handleUpload('logoUrl', e)} className="hidden" />
                </label>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-[#F8F6F0] border border-[#245B45]/10 space-y-2.5">
              <div className="text-xs font-bold">Store Cover Banner</div>
              <div className="flex items-center gap-3">
                <div className={`w-20 h-14 rounded-xl overflow-hidden bg-gradient-to-r ${currentSeller.coverTheme || 'from-[#245B45] to-[#1A4433]'}`}>
                  {form.coverUrl && <img src={resolveBackendAssetUrl(form.coverUrl)} alt="Cover" className="w-full h-full object-cover" />}
                </div>
                <label className="px-3 py-2 rounded-xl bg-white border border-[#245B45]/20 text-xs font-semibold text-[#245B45] cursor-pointer inline-flex items-center gap-1.5">
                  <Upload className="w-3.5 h-3.5" /> Upload Cover
                  <input type="file" accept="image/*" onChange={(e) => handleUpload('coverUrl', e)} className="hidden" />
                </label>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label htmlFor="st-biz" className="block text-xs font-bold mb-1">Business Name</label>
              <input
                id="st-biz"
                required
                value={form.businessName}
                onChange={(e) => setForm({ ...form, businessName: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F6F0] border border-[#245B45]/15 text-sm"
              />
            </div>
            <div>
              <label htmlFor="st-mob" className="block text-xs font-bold mb-1">Contact Mobile / WhatsApp</label>
              <input
                id="st-mob"
                required
                value={form.mobile}
                onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F6F0] border border-[#245B45]/15 text-sm"
              />
            </div>
            <div>
              <label htmlFor="st-email" className="block text-xs font-bold mb-1">Contact Email</label>
              <input
                id="st-email"
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F6F0] border border-[#245B45]/15 text-sm"
              />
            </div>
            <div>
              <label htmlFor="st-city" className="block text-xs font-bold mb-1">Village / City</label>
              <input
                id="st-city"
                required
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F6F0] border border-[#245B45]/15 text-sm"
              />
            </div>
            <div>
              <label htmlFor="st-state" className="block text-xs font-bold mb-1">State</label>
              <input
                id="st-state"
                required
                value={form.state}
                onChange={(e) => setForm({ ...form, state: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F6F0] border border-[#245B45]/15 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="st-desc" className="block text-xs font-bold mb-1">Store Story & Description</label>
              <textarea
                id="st-desc"
                rows={3}
                required
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F6F0] border border-[#245B45]/15 text-sm"
              />
            </div>
          </div>

          <div>
            <div className="text-xs font-bold mb-2">Storefront Product Categories</div>
            <div className="flex flex-wrap gap-2">
              {PRODUCT_CATEGORIES.map((cat) => {
                const active = form.storeCategories.includes(cat);
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => toggleCategory(cat)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
                      active
                        ? 'bg-[#245B45] text-[#FFF8EB]'
                        : 'bg-[#F8F6F0] text-[#252525]/75 hover:bg-[#245B45]/10'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex justify-end pt-2 border-t border-stone-100">
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[#245B45] hover:bg-[#1A4433] text-white text-xs font-bold flex items-center gap-2 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              Save Store Changes
            </button>
          </div>
        </form>

        {/* Live Mini Store Card + QR Preview */}
        <div className="lg:col-span-4 space-y-5">
          <QrCodeCard
            storeUrl={currentSeller.storeUrl}
            businessName={form.businessName}
            stallNumber={currentSeller.stallNumber}
            categories={form.storeCategories}
            onOpenStore={() => openStorefront(currentSeller.slug)}
          />

          <div className="bg-white rounded-2xl p-4 border border-[#245B45]/10 text-xs space-y-2">
            <div className="font-bold text-[#252525]">Live Store Summary</div>
            <div className="flex items-center justify-between text-[#252525]/70">
              <span>Published Products</span>
              <strong className="text-[#245B45]">{myProducts.filter((p) => p.isAvailable).length}</strong>
            </div>
            <div className="flex items-center justify-between text-[#252525]/70">
              <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> Location</span>
              <strong>{form.city}, {form.state}</strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
