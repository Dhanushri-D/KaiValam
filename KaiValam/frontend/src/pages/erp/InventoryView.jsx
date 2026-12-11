import React, { useState, useMemo } from 'react';
import {
  Plus,
  AlertTriangle,
  ArrowDownLeft,
  ArrowUpRight,
  Edit2,
  History,
  Boxes,
  MapPin,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useErp } from '../../context/ErpContext';
import { formatINR, formatDate, getStockStatus } from '../../utils/format';
import { MaterialImage } from '../../components/AppImages';
import { StatusBadge } from '../../components/StatusBadge';
import { Modal } from '../../components/Modal';

export function InventoryView({ onProcureMaterial }) {
  const { state, saveMaterial, deleteMaterial, adjustMaterialStock, globalSearch } = useErp();
  const { t } = useTranslation(['inventory', 'common']);

  const [catFilter, setCatFilter] = useState('All');
  const [matModalOpen, setMatModalOpen] = useState(false);
  const [editingMat, setEditingMat] = useState(null);
  const [txModalOpen, setTxModalOpen] = useState(false);

  const [matForm, setMatForm] = useState({
    name: '',
    category: '',
    availableQty: '',
    unit: '',
    minStockLevel: '',
    storageLocation: '',
    avgPurchasePrice: '',
    supplierName: state.suppliers[0]?.name || '',
  });

  const [txForm, setTxForm] = useState({
    materialId: state.rawMaterials[0]?.id || '',
    txType: 'Stock Received',
    quantity: '',
    reference: '',
    note: '',
  });

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(state.rawMaterials.map((m) => m.category)))],
    [state.rawMaterials]
  );

  const enrichedMaterials = useMemo(() => {
    const q = globalSearch.toLowerCase().trim();
    return state.rawMaterials
      .map((m) => {
        const usableQty = Math.max(0, Number((m.availableQty - m.reservedQty).toFixed(2)));
        const stockStatus = getStockStatus(usableQty, m.minStockLevel);
        const stockValue = Math.round(m.availableQty * m.avgPurchasePrice);
        return { ...m, usableQty, stockStatus, stockValue };
      })
      .filter((m) => {
        const matchQ = !q || m.name.toLowerCase().includes(q) || m.id.toLowerCase().includes(q);
        const matchCat = catFilter === 'All' || m.category === catFilter;
        return matchQ && matchCat;
      });
  }, [state.rawMaterials, globalSearch, catFilter]);

  const lowStockList = enrichedMaterials.filter(
    (m) => m.stockStatus === 'Low Stock' || m.stockStatus === 'Out of Stock'
  );
  const totalStockValue = enrichedMaterials.reduce((s, m) => s + m.stockValue, 0);

  const openAddMat = () => {
    setEditingMat(null);
    setMatForm({
      name: '',
      category: '',
      availableQty: '',
      unit: '',
      minStockLevel: '',
      storageLocation: '',
      avgPurchasePrice: '',
      supplierName: state.suppliers[0]?.name || '',
    });
    setMatModalOpen(true);
  };

  const openEditMat = (m) => {
    setEditingMat(m);
    setMatForm({
      name: m.name,
      category: m.category,
      availableQty: m.availableQty,
      unit: m.unit,
      minStockLevel: m.minStockLevel,
      storageLocation: m.storageLocation,
      avgPurchasePrice: m.avgPurchasePrice,
      supplierName: m.supplierName,
    });
    setMatModalOpen(true);
  };

  const openTx = (materialId, txType) => {
    setTxForm({ materialId: materialId || '', txType, quantity: '', reference: '', note: '' });
    setTxModalOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#252525]">{t('inventory:title')}</h1>
          <p className="text-sm text-[#252525]/65">{t('inventory:subtitle')}</p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => openTx(state.rawMaterials[0]?.id, 'Stock Received')}
            disabled={state.rawMaterials.length === 0}
            className="px-3.5 py-2 rounded-xl bg-white border border-[#245B45]/20 text-xs font-bold text-[#245B45] flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowDownLeft className="w-4 h-4" /> Record Movement
          </button>
          <button
            type="button"
            onClick={openAddMat}
            className="px-4 py-2 rounded-xl bg-[#245B45] hover:bg-[#1A4433] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Add Material
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl p-4 border border-[#245B45]/10">
          <div className="text-xs font-semibold text-[#252525]/65">Total Stock Value</div>
          <div className="text-2xl font-extrabold text-[#245B45] mt-1">{formatINR(totalStockValue)}</div>
        </div>
        <div className="bg-white rounded-2xl p-4 border border-[#245B45]/10">
          <div className="text-xs font-semibold text-[#252525]/65">Tracked Materials</div>
          <div className="text-2xl font-extrabold text-[#252525] mt-1">{state.rawMaterials.length}</div>
        </div>
        <div className="bg-[#FFF8EB] rounded-2xl p-4 border border-[#E7AE43]">
          <div className="text-xs font-bold text-[#8F6111]">Low / Out-of-Stock Alerts</div>
          <div className="text-2xl font-extrabold text-rose-700 mt-1">{lowStockList.length}</div>
        </div>
      </div>

      {/* Low Stock Reorder Alerts */}
      {lowStockList.length > 0 && (
        <div className="bg-[#FFF8EB] border border-[#E7AE43] rounded-2xl p-4 space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-extrabold text-[#8F6111]">
            <AlertTriangle className="w-4 h-4" />
            Automatic Low-Stock & Reorder Recommendations
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {lowStockList.map((m) => {
              const suggestQty = Math.max(2, Math.ceil(m.minStockLevel * 2 - m.usableQty));
              return (
                <div key={m.id} className="p-3 rounded-xl bg-white border border-[#E7AE43]/50 flex items-center justify-between gap-2 text-xs">
                  <div>
                    <div className="font-bold text-[#252525]">{m.name}</div>
                    <div className="text-[11px] text-[#252525]/70">
                      Usable: <strong className="text-rose-700">{m.usableQty} {m.unit}</strong> (Min {m.minStockLevel})
                    </div>
                  </div>
                  {onProcureMaterial && (
                    <button
                      type="button"
                      onClick={() => onProcureMaterial(m.id, suggestQty)}
                      className="px-2.5 py-1.5 rounded-lg bg-[#245B45] text-white font-bold shrink-0 cursor-pointer"
                    >
                      Reorder {suggestQty} {m.unit}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCatFilter(cat)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold cursor-pointer ${
              catFilter === cat ? 'bg-[#245B45] text-white' : 'bg-white border border-[#245B45]/15'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Inventory Table */}
      <div className="bg-white rounded-2xl border border-[#245B45]/10 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FFF8EB] border-b border-[#245B45]/10">
              <tr>
                <th className="py-3.5 px-4 font-bold">{t('inventory:columns.material')}</th>
                <th className="py-3.5 px-4 font-bold">{t('inventory:columns.available')}</th>
                <th className="py-3.5 px-4 font-bold">{t('inventory:columns.reserved')}</th>
                <th className="py-3.5 px-4 font-bold">{t('inventory:columns.usable')}</th>
                <th className="py-3.5 px-4 font-bold">{t('inventory:columns.reorderLevel')}</th>
                <th className="py-3.5 px-4 font-bold">{t('inventory:columns.location')}</th>
                <th className="py-3.5 px-4 font-bold">{t('common:actions.filter')}</th>
                <th className="py-3.5 px-4 font-bold">{t('common:actions.edit')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {enrichedMaterials.map((m) => (
                <tr key={m.id} className="hover:bg-[#F8F6F0]/60">
                  <td className="py-3.5 px-4 flex items-center gap-3">
                    <MaterialImage material={m} className="w-10 h-10 rounded-xl shrink-0" />
                    <div>
                      <div className="font-bold text-[#252525]">{m.name}</div>
                      <div className="text-[11px] text-[#252525]/55">{m.materialCode || m.id} • {m.category}</div>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 font-semibold">{m.availableQty} {m.unit}</td>
                  <td className="py-3.5 px-4 text-amber-800 font-semibold">{m.reservedQty} {m.unit}</td>
                  <td className="py-3.5 px-4 font-extrabold text-[#245B45]">{m.usableQty} {m.unit}</td>
                  <td className="py-3.5 px-4">{m.minStockLevel} {m.unit}</td>
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-1 text-[#252525]/75">
                      <MapPin className="w-3 h-3 text-[#245B45]" /> {m.storageLocation}
                    </div>
                    <div className="text-[11px] text-[#252525]/60">
                      Avg {formatINR(m.avgPurchasePrice)}/{m.unit} • {formatDate(m.lastPurchaseDate)}
                    </div>
                  </td>
                  <td className="py-3.5 px-4"><StatusBadge status={m.stockStatus} /></td>
                  <td className="py-3.5 px-4">
                    <div className="flex flex-wrap gap-1">
                      <button type="button" onClick={() => openTx(m.id, 'Stock Received')} className="px-2 py-1 rounded-lg bg-emerald-50 text-emerald-800 font-bold cursor-pointer">+In</button>
                      <button type="button" onClick={() => openTx(m.id, 'Issued to Production')} className="px-2 py-1 rounded-lg bg-amber-50 text-amber-800 font-bold cursor-pointer">Issue</button>
                      <button type="button" onClick={() => openTx(m.id, 'Damaged / Wastage')} className="px-2 py-1 rounded-lg bg-rose-50 text-rose-700 font-bold cursor-pointer">Dmg</button>
                      <button type="button" onClick={() => openEditMat(m)} className="p-1.5 rounded-lg bg-[#F8F6F0] text-[#245B45] cursor-pointer" aria-label="Edit material">
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (window.confirm(`Remove ${m.name} from your inventory?`)) deleteMaterial(m.id);
                        }}
                        className="p-1.5 rounded-lg bg-rose-50 text-rose-700 cursor-pointer"
                        aria-label={`Delete ${m.name}`}
                      >
                        <span aria-hidden="true">×</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Stock Movement Transaction Ledger */}
      <div className="bg-white rounded-2xl p-5 border border-[#245B45]/10 space-y-3">
        <h2 className="text-base font-bold text-[#252525] flex items-center gap-2">
          <History className="w-4 h-4 text-[#245B45]" />
          Stock Movement & Consumption Audit Ledger ({state.stockTransactions.length})
        </h2>
        <div className="space-y-2 max-h-72 overflow-y-auto thin-scroll">
          {state.stockTransactions.map((tx) => (
            <div key={tx.id} className="p-3 rounded-xl bg-[#F8F6F0] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-3">
                <Boxes className="w-4 h-4 text-[#245B45] shrink-0" />
                <div>
                  <span className="font-bold text-[#252525]">{tx.materialName}</span>{' '}
                  <span className="px-2 py-0.5 rounded-full bg-white border border-[#245B45]/15 text-[10px] font-bold">
                    {tx.type}
                  </span>
                  <div className="text-[#252525]/70 mt-0.5">{tx.reference} — {tx.note}</div>
                </div>
              </div>
              <div className="sm:text-right shrink-0">
                <div className="font-extrabold text-[#245B45]">{tx.change}</div>
                <div className="text-[10px] text-[#252525]/55">{tx.date}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Add/Edit Material Modal */}
      <Modal open={matModalOpen} onClose={() => setMatModalOpen(false)} title={editingMat ? `Edit Material • ${editingMat.name}` : 'Add New Raw Material'}>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const saved = await saveMaterial({
              ...(editingMat || {}),
              ...matForm,
              availableQty: Number(matForm.availableQty) || 0,
              minStockLevel: Number(matForm.minStockLevel) || 0,
              avgPurchasePrice: Number(matForm.avgPurchasePrice) || 0,
            });
            if (saved) setMatModalOpen(false);
          }}
          className="space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="mat-n" className="block text-xs font-bold mb-1">Material Name *</label>
              <input id="mat-n" required value={matForm.name} onChange={(e) => setMatForm({ ...matForm, name: e.target.value })} className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#245B45]/20 text-sm" />
            </div>
            <div>
              <label htmlFor="mat-c" className="block text-xs font-bold mb-1">Category *</label>
              <input id="mat-c" required value={matForm.category} onChange={(e) => setMatForm({ ...matForm, category: e.target.value })} className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#245B45]/20 text-sm" />
            </div>
            <div>
              <label htmlFor="mat-q" className="block text-xs font-bold mb-1">Available Qty *</label>
              <input id="mat-q" type="number" step="0.1" required value={matForm.availableQty} onChange={(e) => setMatForm({ ...matForm, availableQty: e.target.value })} className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#245B45]/20 text-sm" />
            </div>
            <div>
              <label htmlFor="mat-u" className="block text-xs font-bold mb-1">Unit *</label>
              <input id="mat-u" required value={matForm.unit} onChange={(e) => setMatForm({ ...matForm, unit: e.target.value })} placeholder="kg, litres, pcs, meters" className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#245B45]/20 text-sm" />
            </div>
            <div>
              <label htmlFor="mat-min" className="block text-xs font-bold mb-1">Minimum Stock Level *</label>
              <input id="mat-min" type="number" step="0.1" required value={matForm.minStockLevel} onChange={(e) => setMatForm({ ...matForm, minStockLevel: e.target.value })} className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#245B45]/20 text-sm" />
            </div>
            <div>
              <label htmlFor="mat-pr" className="block text-xs font-bold mb-1">Avg Purchase Price (₹)</label>
              <input id="mat-pr" type="number" step="0.1" value={matForm.avgPurchasePrice} onChange={(e) => setMatForm({ ...matForm, avgPurchasePrice: e.target.value })} className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#245B45]/20 text-sm" />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="mat-loc" className="block text-xs font-bold mb-1">Storage Location</label>
              <input id="mat-loc" value={matForm.storageLocation} onChange={(e) => setMatForm({ ...matForm, storageLocation: e.target.value })} className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#245B45]/20 text-sm" />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setMatModalOpen(false)} className="px-4 py-2 rounded-xl border border-[#245B45]/20 text-xs font-semibold cursor-pointer">Cancel</button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-[#245B45] text-white text-xs font-bold cursor-pointer">Save Material</button>
          </div>
        </form>
      </Modal>

      {/* Stock Movement Modal */}
      <Modal open={txModalOpen} onClose={() => setTxModalOpen(false)} title="Record Stock Movement">
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (await adjustMaterialStock(txForm)) setTxModalOpen(false);
          }}
          className="space-y-4"
        >
          <div>
            <label htmlFor="tx-m" className="block text-xs font-bold mb-1">Material</label>
            <select id="tx-m" value={txForm.materialId} onChange={(e) => setTxForm({ ...txForm, materialId: e.target.value })} className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#245B45]/20 text-sm">
              {state.rawMaterials.map((m) => <option key={m.id} value={m.id}>{m.name} ({m.availableQty} {m.unit})</option>)}
            </select>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="tx-t" className="block text-xs font-bold mb-1">Movement Type</label>
              <select id="tx-t" value={txForm.txType} onChange={(e) => setTxForm({ ...txForm, txType: e.target.value })} className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#245B45]/20 text-sm">
                <option value="Stock Received">Stock Received (+)</option>
                <option value="Material Returned">Unused Material Returned (+)</option>
                <option value="Issued to Production">Issued to Production (-)</option>
                <option value="Damaged / Wastage">Damaged / Wastage (-)</option>
                <option value="Stock Adjustment">Stock Adjustment (-)</option>
              </select>
            </div>
            <div>
              <label htmlFor="tx-q" className="block text-xs font-bold mb-1">Quantity *</label>
              <input id="tx-q" type="number" step="0.1" min="0.1" required value={txForm.quantity} onChange={(e) => setTxForm({ ...txForm, quantity: e.target.value })} className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#245B45]/20 text-sm" />
            </div>
          </div>
          <div>
            <label htmlFor="tx-ref" className="block text-xs font-bold mb-1">Reference (Batch / Order / Reason)</label>
            <input id="tx-ref" value={txForm.reference} onChange={(e) => setTxForm({ ...txForm, reference: e.target.value })} placeholder="e.g. BAT-401 or Physical Audit" className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#245B45]/20 text-sm" />
          </div>
          <div>
            <label htmlFor="tx-n" className="block text-xs font-bold mb-1">Notes</label>
            <input id="tx-n" value={txForm.note} onChange={(e) => setTxForm({ ...txForm, note: e.target.value })} className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#245B45]/20 text-sm" />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setTxModalOpen(false)} className="px-4 py-2 rounded-xl border border-[#245B45]/20 text-xs font-semibold cursor-pointer">Cancel</button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-[#245B45] text-white text-xs font-bold cursor-pointer">Record Transaction</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
