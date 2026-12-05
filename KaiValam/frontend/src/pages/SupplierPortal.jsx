import React, { useState } from 'react';
import {
  LayoutDashboard,
  Package,
  IndianRupee,
  Boxes,
  ClipboardList,
  FileSpreadsheet,
  Truck,
  History,
  Settings,
  Plus,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useErp } from '../context/ErpContext';
import { formatINR, formatDate } from '../utils/format';
import { PortalShell } from '../components/PortalShell';
import { StatusBadge } from '../components/StatusBadge';
import { Modal } from '../components/Modal';
import { ProfileImage, MaterialImage } from '../components/AppImages';

export function SupplierPortal() {
  const {
    state,
    currentSupplier,
    supplierNav,
    setSupplierNav,
    updateSupplierQuote,
    addSupplierMaterialQuote,
    updateProcurementStatus,
  } = useErp();
  const { t } = useTranslation(['supplier', 'common', 'procurement']);

  const [addMatOpen, setAddMatOpen] = useState(false);

  const [matForm, setMatForm] = useState({
    materialId: state.rawMaterials[0]?.id || '',
    unitPrice: 435,
    bulkPrice: 390,
    bulkMinQty: 25,
    availableQty: 40,
    qualityGrade: 'Grade A+',
    deliveryCharge: 90,
    deliveryDays: 2,
    notes: '',
  });

  const myQuotes = state.supplierQuotes;
  const myPOs = state.purchaseOrders;
  const pendingRequests = myPOs.filter((p) => p.rawStatus === 'REQUESTED' || p.status === 'Requested');
  const totalSales = myPOs
    .filter((p) => p.status === 'Received' || p.status === 'Dispatched')
    .reduce((s, p) => s + p.totalCost, 0);

  const navItems = [
    { key: 'dashboard', label: t('supplier:nav.dashboard'), icon: LayoutDashboard },
    { key: 'materials', label: t('supplier:nav.materials'), icon: Package },
    { key: 'pricing', label: t('supplier:nav.pricing'), icon: IndianRupee },
    { key: 'stock', label: t('supplier:nav.stock'), icon: Boxes },
    { key: 'requests', label: t('supplier:nav.requests'), icon: ClipboardList, badge: pendingRequests.length || null },
    { key: 'quotations', label: t('supplier:nav.quotations'), icon: FileSpreadsheet },
    { key: 'deliveries', label: t('supplier:nav.deliveries'), icon: Truck },
    { key: 'sales', label: t('supplier:nav.sales'), icon: History },
    { key: 'settings', label: t('supplier:nav.settings'), icon: Settings },
  ];

  const renderContent = () => {
    switch (supplierNav) {
      case 'dashboard':
        return (
          <div className="space-y-6">
            <div className="bg-gradient-to-r from-[#245B45] to-[#1A4433] text-[#FFF8EB] rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <ProfileImage
                  profile={currentSupplier}
                  role="SUPPLIER"
                  className="w-16 h-16 rounded-2xl border-2 border-[#E7AE43] shrink-0"
                />
                <div>
                  <div className="text-xs font-bold text-[#E7AE43] uppercase">{t('common:roles.SUPPLIER')}</div>
                  <h1 className="text-2xl font-extrabold mt-1">{currentSupplier.name}</h1>
                  <p className="text-xs text-[#FFF8EB]/80 mt-1">{currentSupplier.location}</p>
                </div>
              </div>
              <button type="button" onClick={() => setAddMatOpen(true)} className="px-4 py-2.5 rounded-xl bg-[#E7AE43] text-[#252525] text-xs font-extrabold cursor-pointer">
                + {t('supplier:catalogue.addListing')}
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="bg-white rounded-2xl p-4 border border-[#245B45]/10">
                <div className="text-xs text-[#252525]/65">{t('supplier:overview.activeListings')}</div>
                <div className="text-2xl font-extrabold text-[#245B45] mt-1">{myQuotes.length}</div>
              </div>
              <div className="bg-white rounded-2xl p-4 border border-[#245B45]/10">
                <div className="text-xs text-[#252525]/65">{t('supplier:overview.openPos')}</div>
                <div className="text-2xl font-extrabold text-amber-700 mt-1">{pendingRequests.length}</div>
              </div>
              <div className="bg-white rounded-2xl p-4 border border-[#245B45]/10">
                <div className="text-xs text-[#252525]/65">{t('supplier:overview.totalRevenue')}</div>
                <div className="text-2xl font-extrabold text-[#245B45] mt-1">{formatINR(totalSales)}</div>
              </div>
              <div className="bg-[#FFF8EB] rounded-2xl p-4 border border-[#E7AE43]">
                <div className="text-xs font-bold text-[#8F6111]">{t('supplier:catalogue.grade')}</div>
                <div className="text-2xl font-extrabold mt-1">★ {currentSupplier.reliability}</div>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-5 border border-[#245B45]/10 space-y-3">
              <h2 className="text-base font-bold">{t('supplier:orders.title')}</h2>
              {myPOs.map((po) => (
                <div key={po.id} className="p-3.5 rounded-xl bg-[#F8F6F0] flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-3">
                    <MaterialImage alt={po.materialName} className="w-11 h-11 rounded-xl shrink-0" />
                    <div>
                      <span className="font-extrabold text-[#245B45]">{po.displayCode || po.id}</span> • {po.materialName} ({po.orderedQty} {po.unit})
                      <div className="text-[#252525]/65">{formatINR(po.totalCost)} • {formatDate(po.expectedDate)}</div>
                    </div>
                  </div>
                  <StatusBadge status={po.status} />
                </div>
              ))}
            </div>
          </div>
        );

      case 'materials':
      case 'pricing':
      case 'stock':
      case 'quotations':
        return (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-extrabold">{t('supplier:catalogue.title')}</h1>
                <p className="text-sm text-[#252525]/65">{t('supplier:overview.subtitle')}</p>
              </div>
              <button type="button" onClick={() => setAddMatOpen(true)} className="px-4 py-2.5 rounded-xl bg-[#245B45] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer">
                <Plus className="w-4 h-4" /> {t('supplier:catalogue.addListing')}
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {myQuotes.map((q) => (
                <div key={q.id} className="bg-white rounded-2xl p-5 border border-[#245B45]/10 space-y-3 text-xs">
                  <div className="flex justify-between items-center gap-3">
                    <div className="flex items-center gap-3">
                      <MaterialImage alt={q.materialName} className="w-12 h-12 rounded-xl shrink-0" />
                      <span className="font-extrabold text-sm text-[#252525]">{q.materialName}</span>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#FFF8EB] font-bold text-[#8F6111]">{q.qualityGrade}</span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    <label className="block">
                      <span className="text-[10px] font-bold text-[#252525]/60">{t('supplier:catalogue.unitPrice')} (₹/{q.unit})</span>
                      <input type="number" step="0.1" value={q.unitPrice} onChange={(e) => updateSupplierQuote(q.id, { unitPrice: Number(e.target.value) })} className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-[#F8F6F0] border border-[#245B45]/20 font-bold" />
                    </label>
                    <label className="block">
                      <span className="text-[10px] font-bold text-[#252525]/60">{t('supplier:catalogue.bulkPrice')} (₹)</span>
                      <input type="number" step="0.1" value={q.bulkPrice} onChange={(e) => updateSupplierQuote(q.id, { bulkPrice: Number(e.target.value) })} className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-[#F8F6F0] border border-[#245B45]/20 font-bold text-emerald-700" />
                    </label>
                    <label className="block">
                      <span className="text-[10px] font-bold text-[#252525]/60">{t('supplier:nav.stock')}</span>
                      <input type="number" value={q.availableQty} onChange={(e) => updateSupplierQuote(q.id, { availableQty: Number(e.target.value) })} className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-[#F8F6F0] border border-[#245B45]/20 font-bold" />
                    </label>
                    <label className="block">
                      <span className="text-[10px] font-bold text-[#252525]/60">{t('supplier:catalogue.deliveryCharge')} (₹)</span>
                      <input type="number" value={q.deliveryCharge} onChange={(e) => updateSupplierQuote(q.id, { deliveryCharge: Number(e.target.value) })} className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-[#F8F6F0] border border-[#245B45]/20 font-bold" />
                    </label>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      case 'requests':
      case 'deliveries':
      case 'sales':
        return (
          <div className="space-y-4">
            <h1 className="text-2xl font-extrabold">{t('supplier:orders.title')} ({myPOs.length})</h1>
            {myPOs.map((po) => (
              <div key={po.id} className="bg-white rounded-2xl p-4 border border-[#245B45]/10 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-3">
                  <MaterialImage alt={po.materialName} className="w-11 h-11 rounded-xl shrink-0" />
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-[#245B45]">{po.displayCode || po.id}</span>
                      <span className="font-bold text-sm">{po.materialName} ({po.orderedQty} {po.unit})</span>
                      <StatusBadge status={po.status} />
                    </div>
                    <div className="text-[#252525]/70 mt-0.5">{formatINR(po.totalCost)} • {formatDate(po.orderDate)}</div>
                  </div>
                </div>
                <div className="flex gap-2">
                  {po.status === 'Requested' && (
                    <>
                      <button type="button" onClick={() => updateProcurementStatus(po.id, 'Supplier Accepted')} className="px-3 py-1.5 rounded-lg bg-[#245B45] text-white font-bold flex items-center gap-1 cursor-pointer">
                        <CheckCircle2 className="w-3.5 h-3.5" /> {t('common:actions.approve')}
                      </button>
                      <button type="button" onClick={() => updateProcurementStatus(po.id, 'Cancelled')} className="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 font-bold flex items-center gap-1 cursor-pointer">
                        <XCircle className="w-3.5 h-3.5" /> {t('common:actions.reject')}
                      </button>
                    </>
                  )}
                  {(po.status === 'Supplier Accepted' || po.status === 'Processing' || po.status === 'Ordered') && (
                    <button type="button" onClick={() => updateProcurementStatus(po.id, 'Dispatched')} className="px-3 py-1.5 rounded-lg bg-teal-600 text-white font-bold cursor-pointer">
                      {t('supplier:orders.markDispatched')}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        );

      case 'settings':
        return (
          <div className="space-y-4 max-w-xl">
            <h1 className="text-2xl font-extrabold">{t('supplier:nav.settings')}</h1>
            <div className="bg-white rounded-2xl p-5 border border-[#245B45]/10 flex items-start gap-4 text-xs">
              <ProfileImage profile={currentSupplier} role="SUPPLIER" className="w-16 h-16 rounded-2xl shrink-0" />
              <div className="space-y-2">
                <div className="font-bold text-sm">{currentSupplier.name}</div>
                <div>{currentSupplier.location} • {currentSupplier.phone}</div>
                <div className="text-[#252525]/70">{currentSupplier.businessDescription}</div>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <PortalShell
      portalSubtitle={t('supplier:portalSubtitle')}
      navItems={navItems}
      activeNav={supplierNav}
      onSelectNav={setSupplierNav}
      sidebarHeaderExtra={
        <div className="p-3 rounded-xl bg-white/10 border border-white/10 flex items-center gap-2.5 text-xs">
          <ProfileImage profile={currentSupplier} role="SUPPLIER" className="w-9 h-9 rounded-xl shrink-0" />
          <div className="min-w-0">
            <div className="font-bold truncate">{currentSupplier.name}</div>
            {currentSupplier.location && (
              <div className="text-[11px] text-[#FFF8EB]/70 truncate">{currentSupplier.location}</div>
            )}
          </div>
        </div>
      }
      sidebarFooter={
        <button type="button" onClick={() => setAddMatOpen(true)} className="w-full py-2 px-3 rounded-xl bg-[#E7AE43] text-[#252525] text-xs font-extrabold cursor-pointer">
          + {t('supplier:catalogue.addListing')}
        </button>
      }
    >
      {renderContent()}

      <Modal open={addMatOpen} onClose={() => setAddMatOpen(false)} title={t('supplier:catalogue.addListing')}>
        <form onSubmit={(e) => { e.preventDefault(); addSupplierMaterialQuote({ ...matForm, materialId: matForm.materialId || state.rawMaterials[0]?.id }); setAddMatOpen(false); }} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="sm-m" className="block text-xs font-bold mb-1">{t('procurement:columns.material')}</label>
              <select id="sm-m" value={matForm.materialId || state.rawMaterials[0]?.id || ''} onChange={(e) => setMatForm({ ...matForm, materialId: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-white border border-[#245B45]/20 text-sm">
                {state.rawMaterials.map((m) => <option key={m.id} value={m.id}>{m.name} ({m.unit})</option>)}
              </select>
            </div>
            <div><label htmlFor="sm-p" className="block text-xs font-bold mb-1">{t('supplier:catalogue.unitPrice')} (₹)</label><input id="sm-p" type="number" step="0.1" value={matForm.unitPrice} onChange={(e) => setMatForm({ ...matForm, unitPrice: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-white border border-[#245B45]/20 text-sm" /></div>
            <div><label htmlFor="sm-bp" className="block text-xs font-bold mb-1">{t('supplier:catalogue.bulkPrice')} (₹)</label><input id="sm-bp" type="number" step="0.1" value={matForm.bulkPrice} onChange={(e) => setMatForm({ ...matForm, bulkPrice: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-white border border-[#245B45]/20 text-sm" /></div>
            <div><label htmlFor="sm-av" className="block text-xs font-bold mb-1">{t('supplier:nav.stock')}</label><input id="sm-av" type="number" value={matForm.availableQty} onChange={(e) => setMatForm({ ...matForm, availableQty: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-white border border-[#245B45]/20 text-sm" /></div>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setAddMatOpen(false)} className="px-4 py-2 rounded-xl border border-[#245B45]/20 text-xs font-semibold cursor-pointer">{t('common:actions.cancel')}</button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-[#245B45] text-white text-xs font-bold cursor-pointer">{t('common:actions.save')}</button>
          </div>
        </form>
      </Modal>
    </PortalShell>
  );
}
