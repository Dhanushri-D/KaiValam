import React, { useState } from 'react';
import { Sparkles, Upload, ArrowRight, ArrowLeft, CheckCircle2, Store } from 'lucide-react';
import { useErp } from '../context/ErpContext';
import { BUSINESS_CATEGORIES, slugify, readFileAsDataUrl } from '../utils/format';
import { Modal } from './Modal';
import { SellerAvatar } from './CraftVisuals';

export function SellerOnboardingModal() {
  const { onboardingOpen, setOnboardingOpen, registerSeller } = useErp();
  const [step, setStep] = useState(1);

  const [form, setForm] = useState({
    ownerName: '',
    businessName: '',
    category: BUSINESS_CATEGORIES[0],
    mobile: '',
    email: '',
    city: '',
    district: '',
    state: 'Tamil Nadu',
    description: '',
    profilePhotoUrl: '',
    logoUrl: '',
  });

  const handleImageUpload = async (field, e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await readFileAsDataUrl(file);
      setForm((prev) => ({ ...prev, [field]: dataUrl }));
    } catch {
      // ignore read errors
    }
  };

  const handleFinish = (e) => {
    e.preventDefault();
    registerSeller(form);
    setStep(1);
    setForm({
      ownerName: '',
      businessName: '',
      category: BUSINESS_CATEGORIES[0],
      mobile: '',
      email: '',
      city: '',
      district: '',
      state: 'Tamil Nadu',
      description: '',
      profilePhotoUrl: '',
      logoUrl: '',
    });
  };

  const previewUrl = `kaivalam.in/store/${slugify(form.businessName || 'your-craft-store')}`;

  return (
    <Modal
      open={onboardingOpen}
      onClose={() => setOnboardingOpen(false)}
      title="Launch Your Free Digital Craft Store"
      subtitle="3 simple steps — no coding or website setup required"
    >
      {/* Stepper */}
      <div className="flex items-center gap-2 mb-6">
        {[
          { n: 1, label: 'Business Basics' },
          { n: 2, label: 'Location & Story' },
          { n: 3, label: 'Photos & Launch' },
        ].map((s) => (
          <div key={s.n} className="flex-1 flex items-center gap-2">
            <div
              className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-extrabold shrink-0 ${
                step >= s.n
                  ? 'bg-[#245B45] text-[#FFF8EB]'
                  : 'bg-white border border-[#245B45]/20 text-[#252525]/50'
              }`}
            >
              {step > s.n ? <CheckCircle2 className="w-4 h-4 text-[#E7AE43]" /> : s.n}
            </div>
            <span className={`text-xs font-semibold truncate ${step >= s.n ? 'text-[#245B45]' : 'text-[#252525]/50'}`}>
              {s.label}
            </span>
          </div>
        ))}
      </div>

      <form onSubmit={handleFinish} className="space-y-4">
        {step === 1 && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="reg-owner" className="block text-xs font-bold mb-1">Owner Name *</label>
                <input
                  id="reg-owner"
                  required
                  value={form.ownerName}
                  onChange={(e) => setForm({ ...form, ownerName: e.target.value })}
                  placeholder="e.g. Revathi Balan"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#245B45]/20 text-sm"
                />
              </div>
              <div>
                <label htmlFor="reg-biz" className="block text-xs font-bold mb-1">Business / Brand Name *</label>
                <input
                  id="reg-biz"
                  required
                  value={form.businessName}
                  onChange={(e) => setForm({ ...form, businessName: e.target.value })}
                  placeholder="e.g. Revathi Silk Thread Studio"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#245B45]/20 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="reg-cat" className="block text-xs font-bold mb-1">Business Category *</label>
                <select
                  id="reg-cat"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#245B45]/20 text-sm"
                >
                  {BUSINESS_CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="reg-mob" className="block text-xs font-bold mb-1">Mobile Number *</label>
                <input
                  id="reg-mob"
                  required
                  value={form.mobile}
                  onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                  placeholder="+91 98420 12345"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#245B45]/20 text-sm"
                />
              </div>
              <div>
                <label htmlFor="reg-email" className="block text-xs font-bold mb-1">Email Address *</label>
                <input
                  id="reg-email"
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="revathi@crafts.in"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#245B45]/20 text-sm"
                />
              </div>
            </div>

            <div className="p-3 rounded-xl bg-white border border-[#245B45]/15 flex items-center gap-2.5 text-xs">
              <Store className="w-4 h-4 text-[#245B45] shrink-0" />
              <span>
                Your auto-generated Digital Store URL:{' '}
                <strong className="font-mono text-[#245B45]">{previewUrl}</strong>
              </span>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => {
                  if (!form.ownerName || !form.businessName || !form.mobile) return;
                  setStep(2);
                }}
                className="px-5 py-2.5 rounded-xl bg-[#245B45] hover:bg-[#1A4433] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                Next: Location & Story <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label htmlFor="reg-city" className="block text-xs font-bold mb-1">Village / City *</label>
                <input
                  id="reg-city"
                  required
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  placeholder="e.g. Pollachi"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#245B45]/20 text-sm"
                />
              </div>
              <div>
                <label htmlFor="reg-dist" className="block text-xs font-bold mb-1">District *</label>
                <input
                  id="reg-dist"
                  required
                  value={form.district}
                  onChange={(e) => setForm({ ...form, district: e.target.value })}
                  placeholder="e.g. Coimbatore"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#245B45]/20 text-sm"
                />
              </div>
              <div>
                <label htmlFor="reg-state" className="block text-xs font-bold mb-1">State *</label>
                <input
                  id="reg-state"
                  required
                  value={form.state}
                  onChange={(e) => setForm({ ...form, state: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#245B45]/20 text-sm"
                />
              </div>
            </div>

            <div>
              <label htmlFor="reg-desc" className="block text-xs font-bold mb-1">
                Tell Customers About Your Handmade Craft *
              </label>
              <textarea
                id="reg-desc"
                required
                rows={4}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Describe what you craft from home, your speciality, and whether you accept custom orders..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#245B45]/20 text-sm"
              />
            </div>

            <div className="flex justify-between pt-2">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="px-4 py-2.5 rounded-xl border border-[#245B45]/20 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" /> Back
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!form.city || !form.description) return;
                  setStep(3);
                }}
                className="px-5 py-2.5 rounded-xl bg-[#245B45] hover:bg-[#1A4433] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                Next: Photos & Launch <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-white border border-[#245B45]/15 space-y-2.5">
                <div className="text-xs font-bold text-[#252525]">Owner Profile Photo (Optional)</div>
                <div className="flex items-center gap-3">
                  <SellerAvatar name={form.ownerName} imageUrl={form.profilePhotoUrl} size="lg" />
                  <label className="px-3 py-2 rounded-xl bg-[#F8F6F0] hover:bg-[#245B45]/10 text-xs font-semibold text-[#245B45] cursor-pointer inline-flex items-center gap-1.5">
                    <Upload className="w-3.5 h-3.5" />
                    Upload Photo
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleImageUpload('profilePhotoUrl', e)}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-[#245B45]/15 space-y-2.5">
                <div className="text-xs font-bold text-[#252525]">Business Logo (Optional)</div>
                <div className="flex items-center gap-3">
                  <SellerAvatar name={form.businessName} imageUrl={form.logoUrl} size="lg" index={2} />
                  <label className="px-3 py-2 rounded-xl bg-[#F8F6F0] hover:bg-[#245B45]/10 text-xs font-semibold text-[#245B45] cursor-pointer inline-flex items-center gap-1.5">
                    <Upload className="w-3.5 h-3.5" />
                    Upload Logo
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleImageUpload('logoUrl', e)}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-white border-2 border-[#E7AE43] space-y-2">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#245B45]">
                <Sparkles className="w-4 h-4 text-[#E7AE43]" />
                Ready to Auto-Generate Your Digital Storefront!
              </div>
              <div className="text-sm font-extrabold text-[#252525]">{form.businessName}</div>
              <div className="text-xs text-[#252525]/70">
                Owner: {form.ownerName} • {form.city}, {form.state} • {form.category}
              </div>
              <div className="text-xs font-mono font-bold text-[#245B45] bg-[#FFF8EB] px-3 py-1.5 rounded-lg inline-block">
                {previewUrl}
              </div>
            </div>

            <div className="flex justify-between pt-2">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="px-4 py-2.5 rounded-xl border border-[#245B45]/20 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" /> Back
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-[#E7AE43] hover:bg-[#d89e32] text-[#252525] text-xs font-extrabold flex items-center gap-2 cursor-pointer shadow-sm"
              >
                <CheckCircle2 className="w-4 h-4" />
                Create My Digital Store Now
              </button>
            </div>
          </div>
        )}
      </form>
    </Modal>
  );
}
