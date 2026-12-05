import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  MapPin,
  Calendar,
  QrCode,
  Plus,
  ExternalLink,
  Store,
  Sparkles,
} from 'lucide-react';
import { useErp } from '../context/ErpContext';
import { formatDate } from '../utils/format';
import { QrCodeCard } from '../components/QrCodeCard';
import { Modal } from '../components/Modal';
import { StatusBadge } from '../components/StatusBadge';

export function ExhibitionsPage() {
  const {
    state,
    sellers,
    openStorefront,
    createExhibition,
    setArtisanNav,
  } = useErp();
  const navigate = useNavigate();

  const [selectedExId, setSelectedExId] = useState(state.exhibitions[0]?.id || 'EXP-01');
  const [createOpen, setCreateOpen] = useState(false);

  const [exForm, setExForm] = useState({
    name: '',
    location: '',
    startDate: '2027-03-10',
    endDate: '2027-03-13',
    organizer: '',
    description: '',
    totalStalls: 40,
  });

  const activeExhibition =
    state.exhibitions.find((e) => e.id === selectedExId) || state.exhibitions[0];

  const participatingStalls = state.stallApplications.filter(
    (a) => a.exhibitionId === activeExhibition?.id && a.status === 'Approved'
  );

  const handleCreateEx = (e) => {
    e.preventDefault();
    createExhibition({ ...exForm, totalStalls: Number(exForm.totalStalls) || 30 });
    setCreateOpen(false);
    setExForm({
      name: '',
      location: '',
      startDate: '2027-03-10',
      endDate: '2027-03-13',
      organizer: '',
      description: '',
      totalStalls: 40,
    });
  };

  return (
    <div className="space-y-8">
      {/* Banner */}
      <section className="rounded-3xl bg-gradient-to-br from-[#245B45] via-[#1C4A38] to-[#133528] text-[#FFF8EB] p-6 sm:p-8 shadow-md flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-[#E7AE43] text-xs font-bold">
            <QrCode className="w-3.5 h-3.5" />
            Offline Exhibition Stalls × Online Digital Storefronts
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Exhibitions & Craft Fairs — Scan Stall QR, Shop Forever
          </h1>
          <p className="text-sm text-[#FFF8EB]/85">
            Discover upcoming handmade exhibitions across Tamil Nadu, explore participating digital stall profiles, scan stall QR codes, and connect directly with home-based makers.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="px-4 py-2.5 rounded-xl bg-[#E7AE43] hover:bg-[#d89e32] text-[#252525] text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Organizer: Create Exhibition
          </button>
          <button
            type="button"
            onClick={() => {
              setArtisanNav('digitalStore');
              navigate('/artisan');
            }}
            className="px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <Store className="w-4 h-4 text-[#E7AE43]" />
            Seller: Apply for Stall
          </button>
        </div>
      </section>

      {/* Offline-to-Online Customer Journey Strip */}
      <section className="bg-[#FFF8EB] border border-[#E7AE43]/50 rounded-2xl p-5">
        <div className="text-xs font-extrabold uppercase tracking-wider text-[#8F6111] mb-3 flex items-center gap-1.5">
          <Sparkles className="w-4 h-4" />
          Offline-to-Online Customer Journey
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs">
          {[
            '1. Visit Craft Fair Stall',
            '2. Scan Seller Stall QR',
            '3. Digital Store Opens',
            '4. Browse Full Catalogue',
            '5. Order Online / Custom',
            '6. Reorder After Fair',
          ].map((step) => (
            <div key={step} className="p-3 rounded-xl bg-white border border-[#245B45]/10 font-bold text-[#245B45] text-center">
              {step}
            </div>
          ))}
        </div>
      </section>

      {/* Upcoming Exhibitions Selector */}
      <section className="space-y-4">
        <h2 className="text-xl font-extrabold text-[#252525]">Upcoming Craft Exhibitions ({state.exhibitions.length})</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {state.exhibitions.map((ex) => {
            const count = state.stallApplications.filter(
              (a) => a.exhibitionId === ex.id && a.status === 'Approved'
            ).length;
            const isSelected = activeExhibition?.id === ex.id;
            return (
              <div
                key={ex.id}
                onClick={() => setSelectedExId(ex.id)}
                className={`rounded-2xl overflow-hidden bg-white border-2 transition-all cursor-pointer flex flex-col justify-between ${
                  isSelected ? 'border-[#245B45] shadow-md' : 'border-[#245B45]/10 hover:border-[#245B45]/40'
                }`}
              >
                <div>
                  <div className={`p-5 bg-gradient-to-br ${ex.themeColor} text-[#FFF8EB]`}>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#E7AE43]">
                      {ex.organizer}
                    </span>
                    <h3 className="text-base font-extrabold mt-1">{ex.name}</h3>
                  </div>
                  <div className="p-4 space-y-2 text-xs">
                    <div className="flex items-center gap-1.5 text-[#252525]/75">
                      <MapPin className="w-3.5 h-3.5 text-[#245B45] shrink-0" />
                      <span>{ex.location}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-[#252525]/75">
                      <Calendar className="w-3.5 h-3.5 text-[#245B45] shrink-0" />
                      <span>{formatDate(ex.startDate)} – {formatDate(ex.endDate)}</span>
                    </div>
                    <p className="text-[#252525]/70 line-clamp-2">{ex.description}</p>
                  </div>
                </div>
                <div className="px-4 py-3 bg-[#F8F6F0] flex items-center justify-between text-xs font-bold">
                  <span className="text-[#245B45]">{count} Digital Stalls Active</span>
                  <span className="text-[#8F6111]">{isSelected ? 'Viewing Stalls ↓' : 'View Stalls →'}</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Exhibition Landing Page: Participating Seller Digital Stalls + QR Codes */}
      {activeExhibition && (
        <section className="bg-white rounded-3xl p-6 border border-[#245B45]/15 shadow-xs space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-stone-100 pb-4">
            <div>
              <StatusBadge status="Published" />
              <h2 className="text-xl font-extrabold text-[#252525] mt-1">
                {activeExhibition.name} — Digital Stall Directory
              </h2>
              <p className="text-xs text-[#252525]/65">
                Scan any stall’s QR code or click Open to jump directly into that maker’s independent storefront
              </p>
            </div>
          </div>

          {participatingStalls.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#252525]/60">
              Stall applications are open for this exhibition! Switch to Seller Portal → Exhibitions & Stalls to apply.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {participatingStalls.map((stall) => {
                const seller = sellers.find((s) => s.id === stall.sellerId);
                if (!seller) return null;
                return (
                  <div key={stall.id} className="p-5 rounded-2xl bg-[#F8F6F0] border border-[#245B45]/15 flex flex-col items-center text-center gap-3">
                    <div>
                      <span className="px-3 py-1 rounded-full bg-[#E7AE43] text-[#252525] text-[11px] font-extrabold">
                        {stall.stallNumber}
                      </span>
                      <h3 className="text-base font-extrabold text-[#252525] mt-2">{seller.businessName}</h3>
                      <div className="text-xs text-[#252525]/65">{seller.city} • {stall.categories.join(', ')}</div>
                    </div>

                    <QrCodeCard
                      compact
                      storeUrl={seller.storeUrl}
                      businessName={seller.businessName}
                      onOpenStore={() => openStorefront(seller.slug)}
                    />

                    <button
                      type="button"
                      onClick={() => openStorefront(seller.slug)}
                      className="w-full py-2 rounded-xl bg-[#245B45] hover:bg-[#1A4433] text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <ExternalLink className="w-3.5 h-3.5 text-[#E7AE43]" />
                      Simulate QR Scan → Visit Store
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Organizer: Create Exhibition Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Organizer: Create Craft Exhibition"
        subtitle="Publish a physical fair and accept digital stall applications from home entrepreneurs"
      >
        <form onSubmit={handleCreateEx} className="space-y-4">
          <div>
            <label htmlFor="ex-name" className="block text-xs font-bold mb-1">Exhibition Event Name *</label>
            <input id="ex-name" required value={exForm.name} onChange={(e) => setExForm({ ...exForm, name: e.target.value })} placeholder="e.g. Salem Women Craft & Loom Expo 2027" className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#245B45]/20 text-sm" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="ex-loc" className="block text-xs font-bold mb-1">Venue & City *</label>
              <input id="ex-loc" required value={exForm.location} onChange={(e) => setExForm({ ...exForm, location: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#245B45]/20 text-sm" />
            </div>
            <div>
              <label htmlFor="ex-org" className="block text-xs font-bold mb-1">Organizer Name *</label>
              <input id="ex-org" required value={exForm.organizer} onChange={(e) => setExForm({ ...exForm, organizer: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#245B45]/20 text-sm" />
            </div>
            <div>
              <label htmlFor="ex-s" className="block text-xs font-bold mb-1">Start Date *</label>
              <input id="ex-s" type="date" required value={exForm.startDate} onChange={(e) => setExForm({ ...exForm, startDate: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#245B45]/20 text-sm" />
            </div>
            <div>
              <label htmlFor="ex-e" className="block text-xs font-bold mb-1">End Date *</label>
              <input id="ex-e" type="date" required value={exForm.endDate} onChange={(e) => setExForm({ ...exForm, endDate: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#245B45]/20 text-sm" />
            </div>
          </div>
          <div>
            <label htmlFor="ex-desc" className="block text-xs font-bold mb-1">Event Description *</label>
            <textarea id="ex-desc" required rows={3} value={exForm.description} onChange={(e) => setExForm({ ...exForm, description: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#245B45]/20 text-sm" />
          </div>
          <div className="flex justify-end gap-3 pt-2 border-t border-[#245B45]/10">
            <button type="button" onClick={() => setCreateOpen(false)} className="px-4 py-2 rounded-xl border border-[#245B45]/20 text-xs font-semibold cursor-pointer">Cancel</button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-[#245B45] text-white text-xs font-bold cursor-pointer">Publish Exhibition</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
