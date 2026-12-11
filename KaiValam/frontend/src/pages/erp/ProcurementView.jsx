import React, { useState, useMemo } from 'react';
import {
  Plus,
  Sparkles,
  Scale,
  Truck,
  Users,
  PackageCheck,
  AlertTriangle,
  CheckCircle2,
  MapPin,
  Phone,
  ClipboardList,
  ArrowRight,
  Info,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { erpApi } from '../../api/erpApi';
import { useErp } from '../../context/ErpContext';
import {
  formatINR,
  formatDate,
  evaluateSupplierQuotes,
  PROCUREMENT_STATUSES,
} from '../../utils/format';
import { MaterialImage, ProfileImage } from '../../components/AppImages';
import { StatusBadge } from '../../components/StatusBadge';
import { Modal } from '../../components/Modal';

export function ProcurementView({ section = 'mrp', onNavigateSection, artisanMode = false }) {
  const { t } = useTranslation(['procurement', 'common']);
  const {
    state,
    aggregatedMrp,
    addManualMrpRequirement,
    deleteManualMrpRequirement,
    updateMrpLineQty,
    addExternalSupplierQuote,
    updateExternalSupplierQuote,
    deleteExternalSupplierQuote,
    createPurchaseOrder,
    deletePurchaseOrder,
    updateProcurementStatus,
    confirmGoodsReceipt,
    createBulkGroup,
    toggleBulkParticipantConfirm,
    executeBulkPurchase,
  } = useErp();

  const [compareMatId, setCompareMatId] = useState(state.rawMaterials[0]?.id || '');
  const [compareQty, setCompareQty] = useState(1);
  const [compareTypeFilter, setCompareTypeFilter] = useState('All');
  const [compareSort, setCompareSort] = useState('ai');
  const [serverComparisonRows, setServerComparisonRows] = useState([]);

  React.useEffect(() => {
    if (!compareMatId && state.rawMaterials.length > 0) {
      setCompareMatId(state.rawMaterials[0].id);
    }
  }, [compareMatId, state.rawMaterials]);

  React.useEffect(() => {
    if (!compareMatId || (artisanMode && section !== 'comparison')) return;
    let active = true;
    erpApi.compareQuotes(compareMatId, compareQty)
      .then((res) => {
        if (active && Array.isArray(res.data?.data)) {
          setServerComparisonRows(res.data.data);
        }
      })
      .catch(() => {
        if (active) setServerComparisonRows([]);
      });
    return () => { active = false; };
  }, [artisanMode, section, compareMatId, compareQty, state.externalQuotes.length, state.supplierQuotes.length]);

  // Modals
  const [mrpModalOpen, setMrpModalOpen] = useState(false);
  const [extModalOpen, setExtModalOpen] = useState(false);
  const [editingExternalQuote, setEditingExternalQuote] = useState(null);
  const [poModalOpen, setPoModalOpen] = useState(false);
  const [editingPurchaseOrder, setEditingPurchaseOrder] = useState(null);
  const [grnModalPo, setGrnModalPo] = useState(null);
  const [bulkModalOpen, setBulkModalOpen] = useState(false);

  // Forms
  const [mrpForm, setMrpForm] = useState({
    productName: '',
    orderQty: '1',
    materialId: state.rawMaterials[0]?.id || '',
    requiredQty: '',
    createMaterial: state.rawMaterials.length === 0,
    materialName: '',
    materialCategory: '',
    materialUnit: '',
  });

  const [extForm, setExtForm] = useState({
    supplierName: '',
    phone: '',
    location: '',
    materialId: state.rawMaterials[0]?.id || '',
    unitPrice: '',
    availableQty: '',
    qualityGrade: 'Grade A',
    deliveryCharge: 0,
    deliveryDays: 1,
    notes: '',
  });

  const [poForm, setPoForm] = useState({
    materialId: state.rawMaterials[0]?.id || '',
    supplierId: '',
    supplierName: '',
    supplierType: 'Registered',
    orderedQty: '',
    unitPrice: '',
    deliveryCharge: 0,
    expectedDate: new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10),
    isOutsidePurchase: false,
    paymentStatus: 'Pending',
    notes: '',
  });

  const [grnForm, setGrnForm] = useState({
    receivedQty: '',
    acceptedQty: '',
    rejectedQty: '',
    actualUnitPrice: '',
    invoiceRef: '',
    notes: '',
  });

  const [bulkForm, setBulkForm] = useState({
    title: 'January Cluster Yarn & Thread Collective',
    materialId: 'MAT-01',
    individualUnitPrice: 450,
    bulkUnitPrice: 400,
    selectedSupplierName: 'Registered Supplier A (Cauvery Yarns)',
  });

  const jumpCompare = (materialId, qty) => {
    setCompareMatId(materialId);
    setCompareQty(Math.max(1, Math.ceil(qty || 5)));
    onNavigateSection?.(artisanMode ? 'suppliers' : 'comparison');
  };

  const openMrpModal = () => {
    setMrpForm({
      productName: '',
      orderQty: '1',
      materialId: state.rawMaterials[0]?.id || '',
      requiredQty: '',
      createMaterial: state.rawMaterials.length === 0,
      materialName: '',
      materialCategory: '',
      materialUnit: '',
    });
    setMrpModalOpen(true);
  };

  const openPoFromQuote = (quote) => {
    setEditingPurchaseOrder(null);
    setPoForm({
      materialId: quote.materialId,
      supplierId: quote.supplierId,
      supplierName: quote.supplierName,
      supplierType: quote.supplierType,
      orderedQty: compareQty,
      unitPrice: quote.unitPrice,
      deliveryCharge: quote.deliveryCharge,
      expectedDate: new Date(Date.now() + (quote.deliveryDays || 2) * 86400000)
        .toISOString()
        .slice(0, 10),
      isOutsidePurchase: quote.supplierType === 'External',
      paymentStatus: quote.supplierType === 'External' ? 'Paid' : 'Pending',
      notes: quote.supplierType === 'External' ? 'Outside local supplier purchase' : 'Platform PO request',
    });
    setPoModalOpen(true);
  };

  const openNewExternalQuote = () => {
    setEditingExternalQuote(null);
    setExtForm({
      supplierName: '',
      phone: '',
      location: '',
      materialId: state.rawMaterials[0]?.id || '',
      unitPrice: '',
      availableQty: '',
      qualityGrade: 'Grade A',
      deliveryCharge: 0,
      deliveryDays: 1,
      notes: '',
    });
    setExtModalOpen(true);
  };

  const openEditExternalQuote = (quote) => {
    setEditingExternalQuote(quote);
    setExtForm({
      supplierName: quote.supplierName || '',
      phone: quote.contactNumber || quote.phone || '',
      location: quote.location || '',
      materialId: quote.materialId || '',
      unitPrice: quote.unitPrice || '',
      availableQty: quote.availableQty || '',
      qualityGrade: quote.qualityGrade || 'Grade A',
      deliveryCharge: quote.deliveryCharge || 0,
      deliveryDays: quote.deliveryDays || 1,
      notes: quote.notes || '',
    });
    setExtModalOpen(true);
  };

  const submitExternalQuote = async (e) => {
    e.preventDefault();
    const saved = editingExternalQuote
      ? await updateExternalSupplierQuote(editingExternalQuote.id, extForm)
      : await addExternalSupplierQuote(extForm);
    if (saved) {
      setExtModalOpen(false);
      setEditingExternalQuote(null);
    }
  };

  const openGrnModal = (po) => {
    const remaining = Math.max(0.5, Number((po.orderedQty - po.receivedQty).toFixed(2)));
    setGrnModalPo(po);
    setGrnForm({
      receivedQty: remaining,
      acceptedQty: remaining,
      rejectedQty: 0,
      actualUnitPrice: po.unitPrice,
      invoiceRef: `INV-${po.id}`,
      notes: '',
    });
  };

  const openNewPurchaseOrder = () => {
    setEditingPurchaseOrder(null);
    setPoForm({
      materialId: state.rawMaterials[0]?.id || '',
      supplierId: '',
      supplierName: '',
      supplierType: 'External',
      orderedQty: '',
      unitPrice: '',
      deliveryCharge: 0,
      expectedDate: new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10),
      isOutsidePurchase: true,
      paymentStatus: 'Pending',
      notes: '',
    });
    setPoModalOpen(true);
  };

  const openEditPurchaseOrder = (po) => {
    setEditingPurchaseOrder(po);
    setPoForm({
      id: po.id,
      materialId: po.materialId,
      supplierId: po.supplierId,
      supplierName: po.supplierName,
      supplierType: po.supplierType,
      orderedQty: po.orderedQty,
      unitPrice: po.unitPrice,
      deliveryCharge: po.deliveryCharge,
      expectedDate: po.expectedDate,
      isOutsidePurchase: po.isOutsidePurchase,
      paymentStatus: po.paymentStatus,
      notes: po.notes || '',
    });
    setPoModalOpen(true);
  };

  const evaluatedQuotes = useMemo(() => {
    const normalizedServer = serverComparisonRows.map((row) => ({
      id: row.quoteId,
      supplierId: row.supplierProfileId || row.quoteId,
      supplierName: row.supplierName,
      supplierType: row.supplierSourceType === 'EXTERNAL' ? 'External' : 'Registered',
      location: row.location,
      materialId: row.materialId,
      materialName: row.materialName,
      unit: row.unit,
      unitPrice: Number(row.unitPrice || 0),
      effectiveUnitPrice: Number(row.effectiveUnitPrice || row.unitPrice || 0),
      materialCost: Number(row.materialCost || 0),
      deliveryCharge: Number(row.deliveryCharge || 0),
      totalCost: Number(row.totalLandedCost || 0),
      availableQty: row.availableQty,
      qualityGrade: row.qualityGrade || 'Grade A',
      deliveryDays: row.deliveryDays || 2,
      reliability: row.reliabilityScore || 4.7,
      notes: row.notes || '',
      aiScore: row.sufficientStock ? 92 : 68,
    }));
    const filtered = normalizedServer.filter(
      (q) => compareTypeFilter === 'All' || q.supplierType === compareTypeFilter
    );
    if (compareSort === 'cost') {
      return [...filtered].sort((a, b) => a.totalCost - b.totalCost);
    }
    if (compareSort === 'delivery') {
      return [...filtered].sort((a, b) => a.deliveryDays - b.deliveryDays);
    }
    return filtered;
  }, [serverComparisonRows, compareTypeFilter, compareSort]);

  const selectedCompareMat = state.rawMaterials.find((m) => m.id === compareMatId);
  const aiBestQuote = evaluatedQuotes.length > 0 ? [...evaluatedQuotes].sort((a, b) => b.aiScore - a.aiScore)[0] : null;
  const visibleMrp = aggregatedMrp.filter((material) => artisanMode
    ? material.requiredQty > 0
    : material.requiredQty > 0 || material.usableQty <= material.minStockLevel);

  const tabs = [
    { key: 'mrp', label: '1. Material Requirements (MRP)', icon: ClipboardList },
    { key: 'suppliers', label: '2. Supplier Discovery (Reg & External)', icon: Users },
    { key: 'comparison', label: '3. Price Comparison', icon: Scale },
    { key: 'procurement', label: '4. PO & Goods Receipt', icon: Truck },
    { key: 'bulk', label: '5. Cluster Bulk Procurement', icon: Sparkles },
  ].filter(({ key }) => !artisanMode || !['comparison', 'bulk'].includes(key));

  return (
    <div className="space-y-6">
      {/* Sub-navigation Pipeline Header */}
      <div className="bg-white rounded-2xl p-3 border border-[#245B45]/10 shadow-xs flex flex-wrap gap-2">
        {tabs.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            type="button"
            onClick={() => onNavigateSection?.(key)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
              section === key
                ? 'bg-[#245B45] text-[#FFF8EB] shadow-xs'
                : 'bg-[#F8F6F0] text-[#252525]/80 hover:bg-[#FFF8EB]'
            }`}
          >
            <Icon className={`w-3.5 h-3.5 ${section === key ? 'text-[#E7AE43]' : 'text-[#245B45]'}`} />
            {label}
          </button>
        ))}
      </div>

      {/* SECTION 1: MATERIAL REQUIREMENT PLANNING (MRP) */}
      {section === 'mrp' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-extrabold text-[#252525]">{t('procurement:mrpTitle')}</h1>
              <p className="text-sm text-[#252525]/65">
                {t('procurement:mrpSubtitle')}
              </p>
            </div>
            <button
              type="button"
              onClick={openMrpModal}
              className="px-4 py-2.5 rounded-xl bg-[#245B45] hover:bg-[#1A4433] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer self-start"
            >
              <Plus className="w-4 h-4" /> Add Manual Requirement
            </button>
          </div>
          {state.rawMaterials.length === 0 && (
            <p className="text-sm text-[#252525]/65">
              Add a requirement here by creating a material as part of the form. It will be saved to your inventory with zero opening stock.
            </p>
          )}

          {/* Aggregated Shortage Matrix */}
          <div className="bg-white rounded-2xl border border-[#245B45]/10 shadow-xs overflow-hidden">
            <div className="px-5 py-4 bg-[#FFF8EB] border-b border-[#245B45]/10 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-extrabold text-[#245B45]">
                {artisanMode ? 'My Material Demand vs Usable Inventory' : 'Cluster-Wide Material Demand vs Usable Inventory'}
              </h2>
              <span className="text-xs text-[#252525]/70">
                Shortage = max(0, Required − Usable Stock)
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-stone-200 text-[#252525]/65">
                  <tr>
                    <th className="py-3 px-4 font-bold">Material</th>
                    <th className="py-3 px-4 font-bold">Order Required</th>
                    <th className="py-3 px-4 font-bold">Usable Stock</th>
                    <th className="py-3 px-4 font-bold">Shortage</th>
                    <th className="py-3 px-4 font-bold">Status</th>
                    <th className="py-3 px-4 font-bold">Next Step</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {visibleMrp.map((m) => (
                    <tr key={m.id} className="hover:bg-[#F8F6F0]/60">
                      <td className="py-3.5 px-4 font-bold text-[#252525]">{m.name}</td>
                      <td className="py-3.5 px-4 font-semibold">{m.requiredQty} {m.unit}</td>
                      <td className="py-3.5 px-4 font-semibold">{m.usableQty} {m.unit}</td>
                      <td className="py-3.5 px-4">
                        {m.shortageQty > 0 ? (
                          <span className="px-2.5 py-1 rounded-full bg-rose-100 text-rose-800 font-extrabold">
                            Short {m.shortageQty} {m.unit}
                          </span>
                        ) : (
                          <span className="text-emerald-700 font-bold">0 {m.unit}</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <StatusBadge status={m.shortageQty > 0 ? 'Materials Required' : 'In Stock'} />
                      </td>
                      <td className="py-3.5 px-4">
                        <button
                          type="button"
                          onClick={() => jumpCompare(m.id, m.shortageQty || m.minStockLevel)}
                          className="px-3 py-1.5 rounded-lg bg-[#245B45] hover:bg-[#1A4433] text-white font-bold inline-flex items-center gap-1 cursor-pointer"
                        >
                          {artisanMode ? 'Find Suppliers' : 'Compare Suppliers'} <ArrowRight className="w-3 h-3" />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {visibleMrp.length === 0 && (
                    <tr>
                      <td colSpan="6" className="px-4 py-6 text-center text-[#252525]/60">
                        {artisanMode
                          ? 'No material requirements yet. Add your own requirements to get started.'
                          : 'No material demand or low-stock items to show.'}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Order-wise MRP Cards */}
          <div className="space-y-3">
            <h2 className="text-base font-bold text-[#252525]">Order-Wise Material Breakdown</h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {state.mrpRequirements.map((mrp) => (
                <div key={mrp.id} className="bg-white rounded-2xl p-5 border border-[#245B45]/10 shadow-xs space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-xs font-extrabold text-[#245B45]">
                        {mrp.requestCode || mrp.id} • {mrp.orderCode === 'MANUAL' ? 'Manual Requirement' : `Order ${mrp.orderCode || mrp.orderId || ''}`}
                      </span>
                      <h3 className="text-sm font-bold text-[#252525] mt-0.5">
                        {mrp.productName} ({mrp.orderQty} pcs)
                      </h3>
                    </div>
                    <StatusBadge status={['SHORTAGE_DETECTED', 'Shortage Detected'].includes(mrp.status) ? 'Materials Required' : 'Confirmed'} />
                    {artisanMode && mrp.orderCode === 'MANUAL' && (
                      <button
                        type="button"
                        onClick={() => deleteManualMrpRequirement(mrp.id)}
                        className="px-2 py-1 rounded-lg border border-rose-200 text-rose-700 text-[11px] font-bold cursor-pointer"
                      >
                        Delete
                      </button>
                    )}
                  </div>

                  <div className="space-y-2">
                    {mrp.lines.map((line) => {
                      const mat = state.rawMaterials.find((m) => m.id === line.materialId);
                      const usable = mat ? Math.max(0, Number((mat.availableQty - mat.reservedQty).toFixed(2))) : 0;
                      const shortage = Math.max(0, Number((line.requiredQty - usable).toFixed(2)));
                      return (
                        <div key={line.materialId} className="p-2.5 rounded-xl bg-[#F8F6F0] flex flex-wrap items-center justify-between gap-2 text-xs">
                          <div>
                            <span className="font-bold text-[#252525]">{line.materialName}</span>
                            <div className="text-[11px] text-[#252525]/65">
                              Usable Stock: {usable} {line.unit}
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <label className="text-[11px] text-[#252525]/60">
                              Req:
                              <input
                                type="number"
                                step="0.1"
                                min="0.1"
                                defaultValue={line.requiredQty}
                                onBlur={(e) => {
                                  if (Number(e.target.value) !== Number(line.requiredQty)) {
                                    updateMrpLineQty(mrp.id, line.materialId, e.target.value);
                                  }
                                }}
                                className="ml-1 w-16 px-2 py-1 rounded-lg bg-white border border-[#245B45]/20 font-bold text-center"
                              />
                            </label>
                            {shortage > 0 ? (
                              <button
                                type="button"
                                onClick={() => jumpCompare(line.materialId, shortage)}
                                className="px-2.5 py-1 rounded-lg bg-rose-100 text-rose-800 font-bold hover:bg-rose-200 cursor-pointer"
                              >
                                {artisanMode ? 'Find Supplier' : `Short ${shortage} ${line.unit} → Procure`}
                              </button>
                            ) : (
                              <span className="px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-800 font-bold">
                                Covered
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
              {state.mrpRequirements.length === 0 && (
                <p className="lg:col-span-2 bg-white rounded-2xl p-5 border border-[#245B45]/10 text-sm text-[#252525]/60">
                  {artisanMode
                    ? 'You have no saved material requirements yet. Use “Add Manual Requirement” to create your own.'
                    : 'No material requirements have been recorded.'}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* SECTION 2: SUPPLIER DISCOVERY (REGISTERED + EXTERNAL) */}
      {section === 'suppliers' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-extrabold text-[#252525]">{t('procurement:suppliersTitle')}</h1>
              <p className="text-sm text-[#252525]/65">
                Compare Registered Platform Suppliers freely alongside Local External Suppliers — artisans are never locked into one supplier network
              </p>
            </div>
            <button
              type="button"
              onClick={openNewExternalQuote}
              disabled={state.rawMaterials.length === 0}
              className="px-4 py-2.5 rounded-xl bg-[#E7AE43] hover:bg-[#d89e32] text-[#252525] text-xs font-extrabold flex items-center gap-1.5 cursor-pointer self-start"
            >
              <Plus className="w-4 h-4" /> Add External Supplier Quote
            </button>
          </div>
          {state.rawMaterials.length === 0 && (
            <p className="text-xs text-[#8F6111]">Add a material to your inventory before recording a supplier quote.</p>
          )}

          <div className="p-4 rounded-2xl bg-[#FFF8EB] border border-[#E7AE43] text-xs flex items-start gap-2.5">
            <Info className="w-4 h-4 text-[#8F6111] shrink-0 mt-0.5" />
            <span>
              <strong>Open Procurement Principle:</strong> External/local suppliers do <em>not</em> need a KaiValam account. Add any local shop or wholesale market quote below to compare it side-by-side against registered suppliers.
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {state.suppliers.map((sup) => {
              const supQuotes = state.supplierQuotes.filter((q) => q.supplierId === sup.id);
              return (
                <div key={sup.id} className="bg-white rounded-2xl p-5 border border-[#245B45]/10 shadow-xs space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <ProfileImage profile={sup} role="SUPPLIER" className="w-12 h-12 rounded-xl shrink-0" />
                      <div>
                        <div className="flex items-center gap-2">
                          <StatusBadge status={sup.type} />
                          {sup.verified && <StatusBadge status="Verified" />}
                        </div>
                        <h2 className="text-base font-extrabold text-[#252525] mt-1.5">{sup.name}</h2>
                      <div className="text-xs text-[#252525]/65 flex flex-wrap gap-3 mt-0.5">
                        <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-[#245B45]" /> {sup.location}</span>
                        <span className="flex items-center gap-1"><Phone className="w-3.5 h-3.5 text-[#245B45]" /> {sup.phone}</span>
                      </div>
                      </div>
                    </div>
                    <span className="text-xs font-extrabold text-[#8F6111]">★ {sup.reliability}</span>
                  </div>

                  <div className="text-xs text-[#252525]/70">
                    Policy: {sup.returnPolicy}
                  </div>

                  <div className="space-y-1.5 pt-2 border-t border-stone-100">
                    <div className="text-[11px] font-bold uppercase text-[#252525]/55">Active Quotations</div>
                    {supQuotes.map((q) => (
                      <div key={q.id} className="p-2.5 rounded-xl bg-[#F8F6F0] flex items-center justify-between text-xs">
                        <div>
                          <span className="font-bold text-[#252525]">{q.materialName}</span>
                          <span className="text-[#252525]/60"> • {q.qualityGrade} • Avail: {q.availableQty} {q.unit}</span>
                        </div>
                        <div className="text-right">
                          <span className="font-extrabold text-[#245B45]">{formatINR(q.unitPrice)}/{q.unit}</span>
                          <span className="text-[10px] text-[#252525]/60 block">+{formatINR(q.deliveryCharge)} deliv ({q.deliveryDays}d)</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {state.externalQuotes.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-base font-bold text-[#252525]">My Local Supplier Quotes</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {state.externalQuotes.map((quote) => (
                  <div key={quote.id} className="bg-white rounded-2xl p-4 border border-[#E7AE43]/60 space-y-2">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-bold text-[#252525]">{quote.supplierName}</h3>
                        <p className="text-xs text-[#252525]/65">
                          {quote.materialName || state.rawMaterials.find((m) => m.id === quote.materialId)?.name}
                          {' · '}{quote.location}
                        </p>
                      </div>
                      <strong className="text-sm text-[#245B45]">{formatINR(quote.unitPrice)}/{quote.unit || ''}</strong>
                    </div>
                    <div className="flex gap-2">
                      <button type="button" onClick={() => openEditExternalQuote(quote)} className="px-3 py-1.5 rounded-lg border border-[#245B45]/20 text-xs font-bold cursor-pointer">Edit</button>
                      <button type="button" onClick={() => deleteExternalSupplierQuote(quote.id)} className="px-3 py-1.5 rounded-lg border border-rose-200 text-rose-700 text-xs font-bold cursor-pointer">Delete</button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      {/* SECTION 3: INTELLIGENT SUPPLIER PRICE COMPARISON */}
      {section === 'comparison' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-extrabold text-[#252525]">{t('procurement:comparisonTitle')}</h1>
              <p className="text-sm text-[#252525]/65">
                Compare Registered vs External supplier quotes with automatic total landed cost & Simulated AI best-value guidance
              </p>
            </div>
            <button
              type="button"
              onClick={() => setExtModalOpen(true)}
              className="px-4 py-2.5 rounded-xl bg-[#FFF8EB] border border-[#E7AE43] text-[#252525] text-xs font-extrabold flex items-center gap-1.5 cursor-pointer self-start"
            >
              <Plus className="w-4 h-4" /> Add External Quote
            </button>
          </div>

          {/* Controls */}
          <div className="bg-white rounded-2xl p-4 border border-[#245B45]/10 shadow-xs grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            <div>
              <label htmlFor="cmp-mat" className="block font-bold mb-1">Required Material</label>
              <select
                id="cmp-mat"
                value={compareMatId}
                onChange={(e) => setCompareMatId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#F8F6F0] border border-[#245B45]/20 text-sm font-semibold"
              >
                {state.rawMaterials.map((m) => (
                  <option key={m.id} value={m.id}>{m.name} ({m.unit})</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="cmp-qty" className="block font-bold mb-1">
                Required Quantity ({selectedCompareMat?.unit || 'units'})
              </label>
              <input
                id="cmp-qty"
                type="number"
                min="1"
                value={compareQty}
                onChange={(e) => setCompareQty(Math.max(1, Number(e.target.value) || 1))}
                className="w-full px-3 py-2 rounded-xl bg-[#F8F6F0] border border-[#245B45]/20 text-sm font-bold"
              />
            </div>
            <div>
              <label htmlFor="cmp-type" className="block font-bold mb-1">Supplier Type Filter</label>
              <select
                id="cmp-type"
                value={compareTypeFilter}
                onChange={(e) => setCompareTypeFilter(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#F8F6F0] border border-[#245B45]/20 text-sm font-semibold"
              >
                <option value="All">All (Registered + External)</option>
                <option value="Registered">Registered Suppliers Only</option>
                <option value="External">External / Local Suppliers Only</option>
              </select>
            </div>
            <div>
              <label htmlFor="cmp-sort" className="block font-bold mb-1">Sort Quotes By</label>
              <select
                id="cmp-sort"
                value={compareSort}
                onChange={(e) => setCompareSort(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#F8F6F0] border border-[#245B45]/20 text-sm font-semibold"
              >
                <option value="ai">AI Best-Value Score</option>
                <option value="cost">Lowest Total Landed Cost</option>
                <option value="delivery">Fastest Delivery Time</option>
              </select>
            </div>
          </div>

          {/* Simulated AI Recommendation Card */}
          {aiBestQuote && (
            <div className="p-5 rounded-2xl bg-gradient-to-r from-[#FFF8EB] to-white border-2 border-[#E7AE43] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#E7AE43]/25 text-[#8F6111] text-[11px] font-extrabold">
                  <Sparkles className="w-3.5 h-3.5" />
                  Simulated AI Best-Value Recommendation (Final Choice Remains Yours)
                </div>
                <h2 className="text-base font-extrabold text-[#252525]">
                  {aiBestQuote.supplierName} — {aiBestQuote.aiScore}% Value Score • Total: {formatINR(aiBestQuote.totalCost)}
                </h2>
                <div className="flex flex-wrap gap-3 text-xs text-[#252525]/80">
                  {aiBestQuote.reasons.map((r) => (
                    <span key={r}>• {r}</span>
                  ))}
                </div>
              </div>
              <button
                type="button"
                onClick={() => openPoFromQuote(aiBestQuote)}
                className="px-4 py-2.5 rounded-xl bg-[#245B45] hover:bg-[#1A4433] text-white text-xs font-bold shrink-0 cursor-pointer"
              >
                Select Recommended Supplier
              </button>
            </div>
          )}

          {/* Side-by-Side Comparison Table */}
          <div className="bg-white rounded-2xl border border-[#245B45]/10 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#FFF8EB] border-b border-[#245B45]/10 text-[#252525]/75">
                  <tr>
                    <th className="py-3.5 px-4 font-bold">Supplier</th>
                    <th className="py-3.5 px-4 font-bold">Type</th>
                    <th className="py-3.5 px-4 font-bold">Unit Price</th>
                    <th className="py-3.5 px-4 font-bold">Material Cost ({compareQty} {selectedCompareMat?.unit})</th>
                    <th className="py-3.5 px-4 font-bold">Delivery</th>
                    <th className="py-3.5 px-4 font-bold">Total Landed Cost</th>
                    <th className="py-3.5 px-4 font-bold">Quality & Stock</th>
                    <th className="py-3.5 px-4 font-bold">ETA</th>
                    <th className="py-3.5 px-4 font-bold">Purchase Decision</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {evaluatedQuotes.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="py-8 text-center text-[#252525]/60">
                        No quotes found for this material yet. Click "Add External Quote" above to enter a local supplier quote!
                      </td>
                    </tr>
                  ) : (
                    evaluatedQuotes.map((q) => (
                      <tr key={q.id} className="hover:bg-[#F8F6F0]/60">
                        <td className="py-3.5 px-4">
                          <div className="font-bold text-[#252525]">{q.supplierName}</div>
                          <div className="text-[11px] text-[#252525]/60">{q.location} • ★ {q.reliability}</div>
                        </td>
                        <td className="py-3.5 px-4"><StatusBadge status={q.supplierType} /></td>
                        <td className="py-3.5 px-4 font-bold">{formatINR(q.unitPrice)}/{q.unit}</td>
                        <td className="py-3.5 px-4">{formatINR(q.materialCost)}</td>
                        <td className="py-3.5 px-4">{formatINR(q.deliveryCost)}</td>
                        <td className="py-3.5 px-4 text-sm font-extrabold text-[#245B45]">{formatINR(q.totalCost)}</td>
                        <td className="py-3.5 px-4">
                          <div className="font-semibold">{q.qualityGrade}</div>
                          <div className={`text-[11px] ${q.hasStock ? 'text-emerald-700' : 'text-amber-700'}`}>
                            {q.availableQty} {q.unit} avail
                          </div>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">{q.deliveryDays} day(s)</td>
                        <td className="py-3.5 px-4">
                          <button
                            type="button"
                            onClick={() => openPoFromQuote(q)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                              q.supplierType === 'External'
                                ? 'bg-[#E7AE43] text-[#252525] hover:bg-[#d89e32]'
                                : 'bg-[#245B45] text-white hover:bg-[#1A4433]'
                            }`}
                          >
                            {q.supplierType === 'External' ? 'Record Outside Purchase' : 'Raise PO Request'}
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 4: PROCUREMENT & GOODS RECEIPT */}
      {section === 'procurement' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-extrabold text-[#252525]">{t('procurement:procurementTitle')}</h1>
              <p className="text-sm text-[#252525]/65">
                Track Registered POs & Outside Purchases — confirm Goods Receipt with partial delivery & accepted vs rejected quality inspection
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={openNewPurchaseOrder}
                disabled={!state.rawMaterials.length}
                className="px-4 py-2.5 rounded-xl bg-[#245B45] hover:bg-[#1A4433] disabled:opacity-50 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer self-start"
              >
                <Plus className="w-4 h-4" /> New Purchase Order / Outside Purchase
              </button>
              {artisanMode && (
                <button
                  type="button"
                  onClick={openNewExternalQuote}
                  disabled={!state.rawMaterials.length}
                  className="px-4 py-2.5 rounded-xl bg-[#E7AE43] hover:bg-[#d89e32] disabled:opacity-50 text-[#252525] text-xs font-bold flex items-center gap-1.5 cursor-pointer self-start"
                >
                  <Plus className="w-4 h-4" /> Add External Supplier
                </button>
              )}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-[#245B45]/10 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#FFF8EB] border-b border-[#245B45]/10">
                  <tr>
                    <th className="py-3.5 px-4 font-bold">PO ID</th>
                    <th className="py-3.5 px-4 font-bold">Material</th>
                    <th className="py-3.5 px-4 font-bold">Supplier & Channel</th>
                    <th className="py-3.5 px-4 font-bold">Ordered / Accepted / Rejected</th>
                    <th className="py-3.5 px-4 font-bold">Total Cost</th>
                    <th className="py-3.5 px-4 font-bold">Status</th>
                    <th className="py-3.5 px-4 font-bold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {state.purchaseOrders.map((po) => (
                    <tr key={po.id} className="hover:bg-[#F8F6F0]/60">
                      <td className="py-3.5 px-4 font-extrabold text-[#245B45]">{po.id}</td>
                      <td className="py-3.5 px-4 font-bold">{po.materialName}</td>
                      <td className="py-3.5 px-4">
                        <div className="font-semibold">{po.supplierName}</div>
                        <div className="mt-0.5">
                          <StatusBadge status={po.isOutsidePurchase ? 'Outside Purchase' : 'Registered'} />
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div>Ordered: <strong>{po.orderedQty} {po.unit}</strong></div>
                        {po.receivedQty > 0 && (
                          <div className="text-[11px] text-[#252525]/70">
                            Accepted: <strong className="text-emerald-700">{po.acceptedQty}</strong> • Rejected:{' '}
                            <strong className="text-rose-700">{po.rejectedQty}</strong>
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-4 font-extrabold text-[#245B45]">{formatINR(po.totalCost)}</td>
                      <td className="py-3.5 px-4">
                        {!artisanMode && (
                          <select
                            aria-label={`Status for ${po.id}`}
                            value={po.status}
                            onChange={(e) => updateProcurementStatus(po.id, e.target.value)}
                            className="px-2 py-1 rounded-lg bg-[#F8F6F0] border border-[#245B45]/20 text-[11px] font-semibold mb-1 block"
                          >
                            {PROCUREMENT_STATUSES.map((st) => (
                              <option key={st} value={st}>{st}</option>
                            ))}
                          </select>
                        )}
                        <StatusBadge status={po.status} />
                      </td>
                      <td className="py-3.5 px-4">
                        {po.status !== 'Received' && po.status !== 'Cancelled' ? (
                          <>
                          <button
                            type="button"
                            onClick={() => openGrnModal(po)}
                            className="px-3 py-1.5 rounded-lg bg-[#245B45] hover:bg-[#1A4433] text-white font-bold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <PackageCheck className="w-3.5 h-3.5 text-[#E7AE43]" />
                            Goods Receipt
                          </button>
                          {artisanMode && po.receivedQty === 0 && (
                            <div className="flex gap-1 mt-1">
                              <button type="button" onClick={() => openEditPurchaseOrder(po)} className="px-2 py-1 rounded-lg border border-[#245B45]/20 text-[11px] font-bold cursor-pointer">Edit</button>
                              <button
                                type="button"
                                onClick={() => {
                                  if (window.confirm(`Delete purchase order ${po.id}?`)) deletePurchaseOrder(po.id);
                                }}
                                className="px-2 py-1 rounded-lg border border-rose-200 text-rose-700 text-[11px] font-bold cursor-pointer"
                              >
                                Delete
                              </button>
                            </div>
                          )}
                          </>
                        ) : (
                          <span className="text-emerald-700 font-semibold flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Stock Updated
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 5: SMART CLUSTER BULK PROCUREMENT */}
      {section === 'bulk' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-extrabold text-[#252525]">{t('procurement:bulkTitle')}</h1>
              <p className="text-sm text-[#252525]/65">
                Pool raw material demand across multiple village artisans to unlock wholesale discounts and share transport costs
              </p>
            </div>
            <button
              type="button"
              onClick={() => setBulkModalOpen(true)}
              className="px-4 py-2.5 rounded-xl bg-[#245B45] hover:bg-[#1A4433] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer self-start"
            >
              <Plus className="w-4 h-4" /> Create Bulk Group
            </button>
          </div>

          <div className="space-y-5">
            {state.bulkGroups.map((grp) => {
              const totalQty = grp.participants.reduce((s, p) => s + Number(p.qty || 0), 0);
              const indivTotal = totalQty * grp.individualUnitPrice;
              const bulkTotal = totalQty * grp.bulkUnitPrice;
              const savings = Math.max(0, indivTotal - bulkTotal);

              return (
                <div key={grp.id} className="bg-white rounded-2xl p-6 border border-[#245B45]/15 shadow-xs space-y-5">
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-extrabold text-[#245B45]">{grp.id}</span>
                        <StatusBadge status={grp.status === 'Purchased & Allocated' ? 'Received' : 'Requested'} />
                      </div>
                      <h2 className="text-lg font-extrabold text-[#252525] mt-1">{grp.title}</h2>
                      <div className="text-xs text-[#252525]/70">
                        Material: <strong>{grp.materialName}</strong> • Supplier: <strong>{grp.selectedSupplierName}</strong>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-3 text-center">
                      <div className="p-3 rounded-xl bg-[#F8F6F0]">
                        <div className="text-[10px] uppercase text-[#252525]/60">Individual ({formatINR(grp.individualUnitPrice)})</div>
                        <div className="text-sm font-extrabold line-through text-[#252525]/55">{formatINR(indivTotal)}</div>
                      </div>
                      <div className="p-3 rounded-xl bg-[#FFF8EB] border border-[#E7AE43]">
                        <div className="text-[10px] uppercase text-[#8F6111] font-bold">Bulk ({formatINR(grp.bulkUnitPrice)})</div>
                        <div className="text-sm font-extrabold text-[#245B45]">{formatINR(bulkTotal)}</div>
                      </div>
                      <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
                        <div className="text-[10px] uppercase text-emerald-800 font-bold">Cluster Savings</div>
                        <div className="text-sm font-extrabold text-emerald-700">{formatINR(savings)}</div>
                      </div>
                    </div>
                  </div>

                  {/* Participating Artisans Table */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    {grp.participants.map((part) => (
                      <div
                        key={part.artisanId}
                        className={`p-3.5 rounded-xl border text-xs flex items-center justify-between gap-2 ${
                          part.confirmed ? 'bg-emerald-50/60 border-emerald-200' : 'bg-[#F8F6F0] border-stone-200'
                        }`}
                      >
                        <div>
                          <div className="font-bold text-[#252525]">{part.artisanName}</div>
                          <div className="text-[#245B45] font-extrabold mt-0.5">
                            {part.qty} {grp.unit} ({formatINR(part.qty * grp.bulkUnitPrice)})
                          </div>
                        </div>
                        {grp.status !== 'Purchased & Allocated' ? (
                          <button
                            type="button"
                            onClick={() => toggleBulkParticipantConfirm(grp.id, part.artisanId)}
                            className={`px-2.5 py-1 rounded-lg font-bold cursor-pointer ${
                              part.confirmed ? 'bg-[#245B45] text-white' : 'bg-white border border-[#245B45]/25 text-[#245B45]'
                            }`}
                          >
                            {part.confirmed ? 'Confirmed' : 'Confirm'}
                          </button>
                        ) : (
                          <StatusBadge status="Allocated" />
                        )}
                      </div>
                    ))}
                  </div>

                  {grp.status !== 'Purchased & Allocated' && (
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-stone-100">
                      <span className="text-xs text-[#252525]/70">
                        Total Collective Qty: <strong>{totalQty} {grp.unit}</strong> • Confirmed Artisans:{' '}
                        <strong>{grp.participants.filter((p) => p.confirmed).length} / {grp.participants.length}</strong>
                      </span>
                      <button
                        type="button"
                        onClick={() => executeBulkPurchase(grp.id)}
                        className="px-5 py-2.5 rounded-xl bg-[#245B45] hover:bg-[#1A4433] text-white text-xs font-bold cursor-pointer"
                      >
                        Confirm Collective Purchase & Allocate Stock
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* MODALS */}
      {/* Add Manual MRP Modal */}
      <Modal open={mrpModalOpen} onClose={() => setMrpModalOpen(false)} title="Create Material Requirement">
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (await addManualMrpRequirement(mrpForm)) setMrpModalOpen(false);
          }}
          className="space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="m-prod" className="block text-xs font-bold mb-1">Batch / Purpose (optional)</label>
              <input id="m-prod" value={mrpForm.productName} onChange={(e) => setMrpForm({ ...mrpForm, productName: e.target.value })} placeholder="e.g. Festival Crochet Stock" className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#245B45]/20 text-sm" />
            </div>
            <div>
              <div className="flex items-center justify-between gap-2 mb-1">
                <label htmlFor={mrpForm.createMaterial ? 'm-material-name' : 'm-mat'} className="block text-xs font-bold">
                  {mrpForm.createMaterial ? 'Material Name *' : 'Raw Material *'}
                </label>
                {state.rawMaterials.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setMrpForm({ ...mrpForm, createMaterial: !mrpForm.createMaterial })}
                    className="text-[11px] font-bold text-[#245B45] underline cursor-pointer"
                  >
                    {mrpForm.createMaterial ? 'Choose from inventory' : 'Create a new material'}
                  </button>
                )}
              </div>
              {mrpForm.createMaterial ? (
                <div className="space-y-2">
                  <input
                    id="m-material-name"
                    required
                    value={mrpForm.materialName}
                    onChange={(e) => setMrpForm({ ...mrpForm, materialName: e.target.value })}
                    placeholder="Material name"
                    className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#245B45]/20 text-sm"
                  />
                  <input
                    aria-label="Material category"
                    required
                    value={mrpForm.materialCategory}
                    onChange={(e) => setMrpForm({ ...mrpForm, materialCategory: e.target.value })}
                    placeholder="Category (e.g. Yarn)"
                    className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#245B45]/20 text-sm"
                  />
                  <input
                    aria-label="Material unit"
                    required
                    value={mrpForm.materialUnit}
                    onChange={(e) => setMrpForm({ ...mrpForm, materialUnit: e.target.value })}
                    placeholder="Unit (e.g. kg, meter, piece)"
                    className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#245B45]/20 text-sm"
                  />
                  <p className="text-[11px] text-[#252525]/60">This creates a material in your inventory with zero opening stock.</p>
                </div>
              ) : (
                <select
                  id="m-mat"
                  required
                  value={mrpForm.materialId}
                  onChange={(e) => setMrpForm({ ...mrpForm, materialId: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#245B45]/20 text-sm"
                >
                  <option value="">Select a material</option>
                  {state.rawMaterials.map((m) => <option key={m.id} value={m.id}>{m.name} ({m.unit})</option>)}
                </select>
              )}
            </div>
            <div>
              <label htmlFor="m-req" className="block text-xs font-bold mb-1">Required Quantity *</label>
              <input id="m-req" type="number" step="0.1" min="0.1" required value={mrpForm.requiredQty} onChange={(e) => setMrpForm({ ...mrpForm, requiredQty: e.target.value })} className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#245B45]/20 text-sm" />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setMrpModalOpen(false)} className="px-4 py-2 rounded-xl border border-[#245B45]/20 text-xs font-semibold cursor-pointer">Cancel</button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-[#245B45] text-white text-xs font-bold cursor-pointer">Add Requirement</button>
          </div>
        </form>
      </Modal>

      {/* Add External Supplier Quote Modal */}
      <Modal
        open={extModalOpen}
        onClose={() => {
          setExtModalOpen(false);
          setEditingExternalQuote(null);
        }}
        title={editingExternalQuote ? 'Edit External / Local Supplier Quotation' : 'Add External / Local Supplier Quotation'}
        subtitle="External suppliers do NOT need a KaiValam account — saved locally for fair price comparison"
      >
        <form
          onSubmit={submitExternalQuote}
          className="space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="ex-sup" className="block text-xs font-bold mb-1">Supplier Name *</label>
              <input id="ex-sup" required value={extForm.supplierName} onChange={(e) => setExtForm({ ...extForm, supplierName: e.target.value })} placeholder="e.g. Raja Yarn Agencies" className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#245B45]/20 text-sm" />
            </div>
            <div>
              <label htmlFor="ex-ph" className="block text-xs font-bold mb-1">Contact Number *</label>
              <input id="ex-ph" required value={extForm.phone} onChange={(e) => setExtForm({ ...extForm, phone: e.target.value })} className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#245B45]/20 text-sm" />
            </div>
            <div>
              <label htmlFor="ex-loc" className="block text-xs font-bold mb-1">Location *</label>
              <input id="ex-loc" required value={extForm.location} onChange={(e) => setExtForm({ ...extForm, location: e.target.value })} className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#245B45]/20 text-sm" />
            </div>
            <div>
              <label htmlFor="ex-mat" className="block text-xs font-bold mb-1">Material</label>
              <select id="ex-mat" required value={extForm.materialId} onChange={(e) => setExtForm({ ...extForm, materialId: e.target.value })} className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#245B45]/20 text-sm">
                {state.rawMaterials.map((m) => <option key={m.id} value={m.id}>{m.name} ({m.unit})</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="ex-pr" className="block text-xs font-bold mb-1">Unit Price (₹) *</label>
              <input id="ex-pr" type="number" step="0.1" min="1" required value={extForm.unitPrice} onChange={(e) => setExtForm({ ...extForm, unitPrice: e.target.value })} className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#245B45]/20 text-sm" />
            </div>
            <div>
              <label htmlFor="ex-av" className="block text-xs font-bold mb-1">Available Quantity *</label>
              <input id="ex-av" type="number" min="1" required value={extForm.availableQty} onChange={(e) => setExtForm({ ...extForm, availableQty: e.target.value })} className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#245B45]/20 text-sm" />
            </div>
            <div>
              <label htmlFor="ex-gr" className="block text-xs font-bold mb-1">Quality Grade</label>
              <select id="ex-gr" value={extForm.qualityGrade} onChange={(e) => setExtForm({ ...extForm, qualityGrade: e.target.value })} className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#245B45]/20 text-sm">
                <option value="Grade A+">Grade A+</option>
                <option value="Grade A">Grade A</option>
                <option value="Grade B">Grade B</option>
              </select>
            </div>
            <div>
              <label htmlFor="ex-del" className="block text-xs font-bold mb-1">Delivery Charge (₹)</label>
              <input id="ex-del" type="number" min="0" value={extForm.deliveryCharge} onChange={(e) => setExtForm({ ...extForm, deliveryCharge: e.target.value })} className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#245B45]/20 text-sm" />
            </div>
          </div>
          <div>
            <label htmlFor="ex-notes" className="block text-xs font-bold mb-1">Notes</label>
            <input id="ex-notes" value={extForm.notes} onChange={(e) => setExtForm({ ...extForm, notes: e.target.value })} className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#245B45]/20 text-sm" />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setExtModalOpen(false)} className="px-4 py-2 rounded-xl border border-[#245B45]/20 text-xs font-semibold cursor-pointer">Cancel</button>
            <button type="submit" disabled={!state.rawMaterials.length} className="px-5 py-2 rounded-xl bg-[#245B45] disabled:opacity-50 text-white text-xs font-bold cursor-pointer">
              {editingExternalQuote ? 'Update External Quote' : 'Save External Quote'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Create Purchase Order / Outside Purchase Modal */}
      <Modal
        open={poModalOpen}
        onClose={() => {
          setPoModalOpen(false);
          setEditingPurchaseOrder(null);
        }}
        title={editingPurchaseOrder ? 'Edit Purchase Order' : poForm.isOutsidePurchase ? 'Record Outside Purchase (External Supplier)' : 'Create Platform Purchase Request'}
      >
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (await createPurchaseOrder(poForm)) {
              setPoModalOpen(false);
              setEditingPurchaseOrder(null);
              onNavigateSection?.('procurement');
            }
          }}
          className="space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="po-m" className="block text-xs font-bold mb-1">Material</label>
              <select id="po-m" value={poForm.materialId} onChange={(e) => setPoForm({ ...poForm, materialId: e.target.value })} className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#245B45]/20 text-sm">
                {state.rawMaterials.map((m) => <option key={m.id} value={m.id}>{m.name} ({m.unit})</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="po-s" className="block text-xs font-bold mb-1">Supplier</label>
              <input id="po-s" required value={poForm.supplierName} onChange={(e) => setPoForm({ ...poForm, supplierName: e.target.value })} className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#245B45]/20 text-sm" />
            </div>
            <div>
              <label htmlFor="po-q" className="block text-xs font-bold mb-1">Quantity *</label>
              <input id="po-q" type="number" step="0.1" min="0.5" required value={poForm.orderedQty} onChange={(e) => setPoForm({ ...poForm, orderedQty: e.target.value })} className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#245B45]/20 text-sm" />
            </div>
            <div>
              <label htmlFor="po-p" className="block text-xs font-bold mb-1">Unit Price (₹) *</label>
              <input id="po-p" type="number" step="0.1" min="1" required value={poForm.unitPrice} onChange={(e) => setPoForm({ ...poForm, unitPrice: e.target.value })} className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#245B45]/20 text-sm" />
            </div>
            <div>
              <label htmlFor="po-d" className="block text-xs font-bold mb-1">Delivery Charge (₹)</label>
              <input id="po-d" type="number" min="0" value={poForm.deliveryCharge} onChange={(e) => setPoForm({ ...poForm, deliveryCharge: e.target.value })} className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#245B45]/20 text-sm" />
            </div>
            <div>
              <label htmlFor="po-dt" className="block text-xs font-bold mb-1">Expected Date</label>
              <input id="po-dt" type="date" value={poForm.expectedDate} onChange={(e) => setPoForm({ ...poForm, expectedDate: e.target.value })} className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#245B45]/20 text-sm" />
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
            <input type="checkbox" checked={poForm.isOutsidePurchase} onChange={(e) => setPoForm({ ...poForm, isOutsidePurchase: e.target.checked })} className="w-4 h-4 accent-[#245B45]" />
            Mark as Outside Purchase (Local / Unregistered Supplier)
          </label>

          <div className="p-3 rounded-xl bg-white border border-[#245B45]/15 flex items-center justify-between text-sm font-bold">
            <span>Estimated Total</span>
            <span className="text-[#245B45]">
              {formatINR((Number(poForm.orderedQty) || 0) * (Number(poForm.unitPrice) || 0) + (Number(poForm.deliveryCharge) || 0))}
            </span>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                setPoModalOpen(false);
                setEditingPurchaseOrder(null);
              }}
              className="px-4 py-2 rounded-xl border border-[#245B45]/20 text-xs font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-[#245B45] text-white text-xs font-bold cursor-pointer">Confirm Purchase</button>
          </div>
        </form>
      </Modal>

      {/* Goods Receipt & Inventory Integration Modal */}
      <Modal
        open={!!grnModalPo}
        onClose={() => setGrnModalPo(null)}
        title={`Goods Receipt • ${grnModalPo?.id || ''}`}
        subtitle="Supports partial deliveries. ONLY accepted quantity increases usable raw material inventory."
      >
        {grnModalPo && (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (await confirmGoodsReceipt({ poId: grnModalPo.id, ...grnForm })) {
                setGrnModalPo(null);
              }
            }}
            className="space-y-4"
          >
            <div className="p-3.5 rounded-xl bg-white border border-[#245B45]/15 text-xs space-y-1">
              <div className="font-bold text-[#252525]">
                {grnModalPo.materialName} — Ordered: {grnModalPo.orderedQty} {grnModalPo.unit}
              </div>
              <div className="text-[#252525]/65">Supplier: {grnModalPo.supplierName}</div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label htmlFor="grn-rec" className="block text-xs font-bold mb-1">Received Qty *</label>
                <input
                  id="grn-rec"
                  type="number"
                  step="0.1"
                  min="0.1"
                  required
                  value={grnForm.receivedQty}
                  onChange={(e) => {
                    const r = Number(e.target.value) || 0;
                    setGrnForm((prev) => ({
                      ...prev,
                      receivedQty: r,
                      acceptedQty: r,
                      rejectedQty: 0,
                    }));
                  }}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#245B45]/20 text-sm font-bold"
                />
              </div>
              <div>
                <label htmlFor="grn-acc" className="block text-xs font-bold mb-1 text-emerald-700">Accepted Qty *</label>
                <input
                  id="grn-acc"
                  type="number"
                  step="0.1"
                  min="0"
                  max={grnForm.receivedQty}
                  required
                  value={grnForm.acceptedQty}
                  onChange={(e) => {
                    const a = Math.min(grnForm.receivedQty, Math.max(0, Number(e.target.value) || 0));
                    setGrnForm((prev) => ({
                      ...prev,
                      acceptedQty: a,
                      rejectedQty: Number((prev.receivedQty - a).toFixed(2)),
                    }));
                  }}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-emerald-300 text-sm font-bold text-emerald-800"
                />
              </div>
              <div>
                <label htmlFor="grn-rej" className="block text-xs font-bold mb-1 text-rose-700">Rejected / Damaged</label>
                <input
                  id="grn-rej"
                  type="number"
                  step="0.1"
                  min="0"
                  value={grnForm.rejectedQty}
                  readOnly
                  className="w-full px-3 py-2 rounded-xl bg-rose-50 border border-rose-200 text-sm font-bold text-rose-800"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="grn-pr" className="block text-xs font-bold mb-1">Actual Unit Price (₹)</label>
                <input id="grn-pr" type="number" step="0.1" value={grnForm.actualUnitPrice} onChange={(e) => setGrnForm({ ...grnForm, actualUnitPrice: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-white border border-[#245B45]/20 text-sm" />
              </div>
              <div>
                <label htmlFor="grn-inv" className="block text-xs font-bold mb-1">Invoice / Receipt Ref</label>
                <input id="grn-inv" value={grnForm.invoiceRef} onChange={(e) => setGrnForm({ ...grnForm, invoiceRef: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-white border border-[#245B45]/20 text-sm" />
              </div>
            </div>

            <div>
              <label htmlFor="grn-notes" className="block text-xs font-bold mb-1">Inspection Notes</label>
              <input id="grn-notes" value={grnForm.notes} onChange={(e) => setGrnForm({ ...grnForm, notes: e.target.value })} placeholder="Note any damaged/rejected quantity..." className="w-full px-3 py-2 rounded-xl bg-white border border-[#245B45]/20 text-sm" />
            </div>

            <div className="p-3 rounded-xl bg-[#FFF8EB] border border-[#E7AE43] text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-[#C99129] shrink-0" />
              <span>
                Only <strong>+{grnForm.acceptedQty} {grnModalPo.unit}</strong> will be added to usable {grnModalPo.materialName} stock. Rejected ({grnForm.rejectedQty} {grnModalPo.unit}) is excluded.
              </span>
            </div>

            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setGrnModalPo(null)} className="px-4 py-2 rounded-xl border border-[#245B45]/20 text-xs font-semibold cursor-pointer">Cancel</button>
              <button type="submit" className="px-5 py-2 rounded-xl bg-[#245B45] text-white text-xs font-bold cursor-pointer">Confirm Receipt & Update Stock</button>
            </div>
          </form>
        )}
      </Modal>

      {/* Create Bulk Group Modal */}
      <Modal open={bulkModalOpen} onClose={() => setBulkModalOpen(false)} title="Create Cluster Bulk Procurement Group">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            createBulkGroup({
              ...bulkForm,
              participants: state.artisans.slice(0, 4).map((a, idx) => ({
                artisanId: a.id,
                artisanName: a.name,
                qty: 5 + idx * 2,
                confirmed: idx < 2,
              })),
            });
            setBulkModalOpen(false);
          }}
          className="space-y-4"
        >
          <div>
            <label htmlFor="bg-t" className="block text-xs font-bold mb-1">Group Title *</label>
            <input id="bg-t" required value={bulkForm.title} onChange={(e) => setBulkForm({ ...bulkForm, title: e.target.value })} className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#245B45]/20 text-sm" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label htmlFor="bg-m" className="block text-xs font-bold mb-1">Material</label>
              <select id="bg-m" value={bulkForm.materialId} onChange={(e) => setBulkForm({ ...bulkForm, materialId: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-white border border-[#245B45]/20 text-sm">
                {state.rawMaterials.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="bg-ip" className="block text-xs font-bold mb-1">Individual Price (₹)</label>
              <input id="bg-ip" type="number" value={bulkForm.individualUnitPrice} onChange={(e) => setBulkForm({ ...bulkForm, individualUnitPrice: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-white border border-[#245B45]/20 text-sm" />
            </div>
            <div>
              <label htmlFor="bg-bp" className="block text-xs font-bold mb-1">Bulk Price (₹)</label>
              <input id="bg-bp" type="number" value={bulkForm.bulkUnitPrice} onChange={(e) => setBulkForm({ ...bulkForm, bulkUnitPrice: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-white border border-[#245B45]/20 text-sm" />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setBulkModalOpen(false)} className="px-4 py-2 rounded-xl border border-[#245B45]/20 text-xs font-semibold cursor-pointer">Cancel</button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-[#245B45] text-white text-xs font-bold cursor-pointer">Create Bulk Group</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
