import React, { useState } from 'react';
import { Sparkles, CheckCircle2, XCircle, Image as ImageIcon } from 'lucide-react';
import { useErp } from '../../context/ErpContext';
import { resolveBackendAssetUrl } from '../../api/client';
import { formatINR, formatDate } from '../../utils/format';
import { StatusBadge } from '../../components/StatusBadge';
import { Modal } from '../../components/Modal';

export function SellerCustomRequestsView() {
  const { state, currentSeller, respondToCustomRequest } = useErp();
  const [quoteModal, setQuoteModal] = useState(null);
  const [quoteForm, setQuoteForm] = useState({
    quotedPrice: 1200,
    prepTime: '5 days',
    sellerNote: '',
  });

  const myRequests = state.customRequests.filter(
    (r) => r.sellerId === currentSeller.id
  );

  const openQuote = (req) => {
    setQuoteModal(req);
    setQuoteForm({
      quotedPrice: req.quotedPrice || 1100,
      prepTime: req.prepTime || '4–5 days',
      sellerNote: req.sellerNote || 'Handcrafted to your colour & size specifications.',
    });
  };

  const handleQuoteSubmit = (e) => {
    e.preventDefault();
    if (!quoteModal) return;
    respondToCustomRequest(quoteModal.id, {
      status: 'Quoted',
      quotedPrice: quoteForm.quotedPrice,
      prepTime: quoteForm.prepTime,
      sellerNote: quoteForm.sellerNote,
    });
    setQuoteModal(null);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#252525]">
          Custom & Made-to-Order Requests ({myRequests.length})
        </h1>
        <p className="text-sm text-[#252525]/65">
          Review personalized customer requirements, quote your price & prep time, and track bespoke creations
        </p>
      </div>

      {myRequests.length === 0 ? (
        <div className="bg-white rounded-2xl p-8 text-center border border-[#245B45]/10 text-sm text-[#252525]/65">
          No custom requests yet for {currentSeller.businessName}. Customers can submit personalized requests directly from your Digital Storefront!
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {myRequests.map((req) => (
            <div
              key={req.id}
              className="bg-white rounded-2xl p-5 border border-[#245B45]/10 shadow-xs space-y-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-extrabold text-[#245B45]">{req.id}</span>
                    <StatusBadge status={req.status} />
                  </div>
                  <h2 className="text-base font-bold text-[#252525] mt-1">{req.productName}</h2>
                  <div className="text-xs text-[#252525]/65">
                    From <strong>{req.customerName}</strong> ({req.customerContact}) • {formatDate(req.createdAt)}
                  </div>
                </div>
                {req.budgetHint && (
                  <span className="px-2.5 py-1 rounded-lg bg-[#FFF8EB] border border-[#E7AE43]/40 text-[11px] font-bold text-[#8F6111] shrink-0">
                    Budget: {req.budgetHint}
                  </span>
                )}
              </div>

              <div className="p-3.5 rounded-xl bg-[#F8F6F0] text-xs text-[#252525]/85 space-y-2">
                <div className="font-bold text-[#245B45]">Customer Requirements</div>
                <p>{req.requirements}</p>
                {req.referenceImageUrl ? (
                  <img
                    src={resolveBackendAssetUrl(req.referenceImageUrl)}
                    alt="Customer reference"
                    className="w-32 h-24 object-cover rounded-xl border border-[#245B45]/15 mt-2"
                  />
                ) : (
                  <div className="inline-flex items-center gap-1.5 text-[11px] text-[#252525]/55">
                    <ImageIcon className="w-3.5 h-3.5" /> Text specification submitted
                  </div>
                )}
              </div>

              {req.quotedPrice ? (
                <div className="p-3 rounded-xl bg-[#FFF8EB] border border-[#E7AE43]/50 text-xs flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <strong>Your Quote:</strong> {formatINR(req.quotedPrice)} • Prep: {req.prepTime}
                    {req.sellerNote && <div className="text-[#252525]/70 mt-0.5">{req.sellerNote}</div>}
                  </div>
                </div>
              ) : null}

              <div className="flex flex-wrap gap-2 pt-1">
                {req.status === 'Pending Quote' && (
                  <>
                    <button
                      type="button"
                      onClick={() => openQuote(req)}
                      className="px-4 py-2 rounded-xl bg-[#245B45] hover:bg-[#1A4433] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-[#E7AE43]" />
                      Send Price Quote
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        respondToCustomRequest(req.id, {
                          status: 'Rejected',
                          sellerNote: 'Unable to fulfill within requested timeline.',
                        })
                      }
                      className="px-3.5 py-2 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <XCircle className="w-3.5 h-3.5" /> Decline
                    </button>
                  </>
                )}

                {req.status === 'Accepted by Customer' && (
                  <button
                    type="button"
                    onClick={() =>
                      respondToCustomRequest(req.id, { status: 'In Creation' })
                    }
                    className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold cursor-pointer"
                  >
                    Start Crafting Order
                  </button>
                )}

                {req.status === 'In Creation' && (
                  <button
                    type="button"
                    onClick={() =>
                      respondToCustomRequest(req.id, { status: 'Completed' })
                    }
                    className="px-4 py-2 rounded-xl bg-[#245B45] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> Mark Custom Order Completed
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Quote Modal */}
      <Modal
        open={!!quoteModal}
        onClose={() => setQuoteModal(null)}
        title={`Send Custom Quote • ${quoteModal?.id || ''}`}
        subtitle={quoteModal?.productName}
      >
        <form onSubmit={handleQuoteSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="q-price" className="block text-xs font-bold mb-1">Quoted Selling Price (₹) *</label>
              <input
                id="q-price"
                type="number"
                min="1"
                required
                value={quoteForm.quotedPrice}
                onChange={(e) => setQuoteForm({ ...quoteForm, quotedPrice: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#245B45]/20 text-sm"
              />
            </div>
            <div>
              <label htmlFor="q-prep" className="block text-xs font-bold mb-1">Preparation Time *</label>
              <input
                id="q-prep"
                required
                value={quoteForm.prepTime}
                onChange={(e) => setQuoteForm({ ...quoteForm, prepTime: e.target.value })}
                placeholder="e.g. 5 days"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#245B45]/20 text-sm"
              />
            </div>
          </div>
          <div>
            <label htmlFor="q-note" className="block text-xs font-bold mb-1">Message to Customer</label>
            <textarea
              id="q-note"
              rows={3}
              value={quoteForm.sellerNote}
              onChange={(e) => setQuoteForm({ ...quoteForm, sellerNote: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#245B45]/20 text-sm"
            />
          </div>
          <div className="flex justify-end gap-3 pt-2 border-t border-[#245B45]/10">
            <button type="button" onClick={() => setQuoteModal(null)} className="px-4 py-2 rounded-xl border border-[#245B45]/20 text-xs font-semibold cursor-pointer">
              Cancel
            </button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-[#245B45] text-white text-xs font-bold cursor-pointer">
              Send Quote to Customer
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
