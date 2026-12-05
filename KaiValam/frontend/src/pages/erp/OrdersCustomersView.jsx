import React, { useState, useMemo } from 'react';
import {
  Plus,
  Search,
  Eye,
  Clock,
  AlertTriangle,
  CheckCircle2,
  ArrowRight,
  Edit2,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useErp } from '../../context/ErpContext';
import {
  ERP_ORDER_STATUSES,
  formatINR,
  formatDate,
  calculateBomForOrder,
} from '../../utils/format';
import { ProfileImage } from '../../components/AppImages';
import { StatusBadge } from '../../components/StatusBadge';
import { Modal } from '../../components/Modal';

export function OrdersView({ onNavigateMrp, onNavigateProduction }) {
  const { state, createErpOrder, updateOrderStatus, globalSearch } = useErp();
  const { t } = useTranslation(['admin', 'common']);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [createOpen, setCreateOpen] = useState(false);
  const [detailOrder, setDetailOrder] = useState(null);

  const [form, setForm] = useState({
    customerId: state.customers[0]?.id || 'CUST-01',
    productId: state.products[0]?.id || 'PRD-101',
    quantity: 50,
    expectedDelivery: new Date(Date.now() + 9 * 86400000).toISOString().slice(0, 10),
    assignedGroup: state.artisans[0]?.groupName || 'Cluster Production Group',
    assignedArtisanId: state.artisans[0]?.id || 'ART-01',
  });

  const q = (search || globalSearch).toLowerCase().trim();
  const filtered = useMemo(() => {
    return state.orders.filter((o) => {
      const matchQ =
        !q ||
        o.id.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.productName.toLowerCase().includes(q);
      const matchSt = statusFilter === 'All' || o.status === statusFilter;
      return matchQ && matchSt;
    });
  }, [state.orders, q, statusFilter]);

  const selectedProduct = state.products.find((p) => p.id === form.productId);
  const liveBomCheck = useMemo(
    () => calculateBomForOrder(selectedProduct, form.quantity, state.rawMaterials),
    [selectedProduct, form.quantity, state.rawMaterials]
  );

  const activeDetail = detailOrder
    ? state.orders.find((o) => o.id === detailOrder.id) || detailOrder
    : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#252525]">{t('admin:nav.orders')}</h1>
          <p className="text-sm text-[#252525]/65">
            {t('admin:dashboard.subtitle')}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="px-4 py-2.5 rounded-xl bg-[#245B45] hover:bg-[#1A4433] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer self-start"
        >
          <Plus className="w-4 h-4" /> Create Customer Order
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl p-4 border border-[#245B45]/10 space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-[#252525]/45 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by Order ID, customer, or product..."
            className="w-full pl-10 pr-4 py-2 text-sm rounded-xl bg-[#F8F6F0] border border-[#245B45]/15"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {['All', ...ERP_ORDER_STATUSES].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1 rounded-full text-[11px] font-bold cursor-pointer ${
                statusFilter === st ? 'bg-[#245B45] text-white' : 'bg-[#F8F6F0] text-[#252525]/75'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-[#245B45]/10 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FFF8EB] border-b border-[#245B45]/10">
              <tr>
                <th className="py-3.5 px-4 font-bold">Order ID</th>
                <th className="py-3.5 px-4 font-bold">Customer</th>
                <th className="py-3.5 px-4 font-bold">Product & Qty</th>
                <th className="py-3.5 px-4 font-bold">Assigned Group</th>
                <th className="py-3.5 px-4 font-bold">Total & Payment</th>
                <th className="py-3.5 px-4 font-bold">Delivery Due</th>
                <th className="py-3.5 px-4 font-bold">Order Status</th>
                <th className="py-3.5 px-4 font-bold">Workflow</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {filtered.map((ord) => (
                <tr key={ord.id} className="hover:bg-[#F8F6F0]/60">
                  <td className="py-3.5 px-4 font-extrabold text-[#245B45]">{ord.id}</td>
                  <td className="py-3.5 px-4">
                    <div className="font-bold text-[#252525]">{ord.customerName}</div>
                    <div className="text-[11px] text-[#252525]/60">{ord.customerPhone}</div>
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="font-semibold text-[#252525]">{ord.productName}</div>
                    <div className="text-[11px] text-[#252525]/65">Qty: <strong>{ord.quantity} pcs</strong></div>
                  </td>
                  <td className="py-3.5 px-4 text-[#252525]/75">{ord.assignedGroup}</td>
                  <td className="py-3.5 px-4">
                    <div className="font-extrabold text-[#245B45]">{formatINR(ord.totalAmount)}</div>
                    <StatusBadge status={ord.paymentStatus} />
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">{formatDate(ord.expectedDelivery)}</td>
                  <td className="py-3.5 px-4">
                    <select
                      aria-label={`Order status for ${ord.id}`}
                      value={ord.status}
                      onChange={(e) => updateOrderStatus(ord.id, e.target.value)}
                      className="px-2 py-1 rounded-lg bg-[#F8F6F0] border border-[#245B45]/20 text-[11px] font-semibold mb-1 block"
                    >
                      {ERP_ORDER_STATUSES.map((st) => <option key={st} value={st}>{st}</option>)}
                    </select>
                    <StatusBadge status={ord.status} />
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex flex-wrap gap-1.5">
                      {(ord.status === 'Materials Required' || ord.status === 'Waiting for Materials') && onNavigateMrp && (
                        <button type="button" onClick={onNavigateMrp} className="px-2.5 py-1 rounded-lg bg-rose-100 text-rose-800 font-bold flex items-center gap-1 cursor-pointer">
                          MRP Short <ArrowRight className="w-3 h-3" />
                        </button>
                      )}
                      {ord.status === 'Confirmed' && onNavigateProduction && (
                        <button type="button" onClick={onNavigateProduction} className="px-2.5 py-1 rounded-lg bg-[#245B45] text-white font-bold cursor-pointer">
                          Plan Batch
                        </button>
                      )}
                      <button type="button" onClick={() => setDetailOrder(ord)} className="px-2.5 py-1 rounded-lg bg-[#F8F6F0] font-semibold flex items-center gap-1 cursor-pointer">
                        <Eye className="w-3 h-3" /> Details
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Order Modal with Live MRP Shortage Preview */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create Customer Order"
        subtitle="Automatically checks BOM raw materials and generates MRP + Production Batch"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            createErpOrder(form);
            setCreateOpen(false);
          }}
          className="space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="co-c" className="block text-xs font-bold mb-1">Customer *</label>
              <select id="co-c" value={form.customerId} onChange={(e) => setForm({ ...form, customerId: e.target.value })} className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#245B45]/20 text-sm">
                {state.customers.map((c) => <option key={c.id} value={c.id}>{c.name} ({c.customerType})</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="co-p" className="block text-xs font-bold mb-1">Product *</label>
              <select id="co-p" value={form.productId} onChange={(e) => setForm({ ...form, productId: e.target.value })} className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#245B45]/20 text-sm">
                {state.products.map((p) => <option key={p.id} value={p.id}>{p.name} ({formatINR(p.price)})</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="co-q" className="block text-xs font-bold mb-1">Quantity *</label>
              <input id="co-q" type="number" min="1" required value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#245B45]/20 text-sm font-bold" />
            </div>
            <div>
              <label htmlFor="co-d" className="block text-xs font-bold mb-1">Expected Delivery *</label>
              <input id="co-d" type="date" required value={form.expectedDelivery} onChange={(e) => setForm({ ...form, expectedDelivery: e.target.value })} className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#245B45]/20 text-sm" />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="co-a" className="block text-xs font-bold mb-1">Assign Artisan / Production Group</label>
              <select
                id="co-a"
                value={form.assignedArtisanId}
                onChange={(e) => {
                  const art = state.artisans.find((a) => a.id === e.target.value);
                  setForm({
                    ...form,
                    assignedArtisanId: e.target.value,
                    assignedGroup: art?.groupName || 'Cluster Group',
                  });
                }}
                className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#245B45]/20 text-sm"
              >
                {state.artisans.map((a) => <option key={a.id} value={a.id}>{a.name} — {a.groupName}</option>)}
              </select>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-white border border-[#245B45]/15 space-y-2 text-xs">
            <div className="flex justify-between items-center text-sm font-extrabold">
              <span>Order Value</span>
              <span className="text-[#245B45]">{formatINR((selectedProduct?.price || 0) * Math.max(1, Number(form.quantity) || 1))}</span>
            </div>
            <div className="pt-2 border-t border-stone-100 space-y-1.5">
              <div className="font-bold text-[#245B45]">Auto-Calculated Material Requirement (MRP)</div>
              {liveBomCheck.map((l) => (
                <div key={l.materialId} className="flex items-center justify-between">
                  <span>{l.materialName}: Need <strong>{l.requiredQty} {l.unit}</strong> (Usable: {l.usableQty})</span>
                  {l.shortageQty > 0 ? (
                    <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 font-bold flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3" /> Short {l.shortageQty} {l.unit}
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> In Stock
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setCreateOpen(false)} className="px-4 py-2 rounded-xl border border-[#245B45]/20 text-xs font-semibold cursor-pointer">Cancel</button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-[#245B45] text-white text-xs font-bold cursor-pointer">Create Order & Run MRP</button>
          </div>
        </form>
      </Modal>

      {/* Order Timeline Modal */}
      <Modal open={!!activeDetail} onClose={() => setDetailOrder(null)} title={`Order ${activeDetail?.id || ''}`} subtitle={activeDetail?.productName}>
        {activeDetail && (
          <div className="space-y-4 text-xs">
            <div className="p-3.5 rounded-xl bg-white border border-[#245B45]/15 space-y-1">
              <div className="font-bold text-sm">{activeDetail.customerName}</div>
              <div>{activeDetail.shippingAddress}</div>
              <div className="font-bold text-[#245B45]">Total: {formatINR(activeDetail.totalAmount)} ({activeDetail.quantity} pcs)</div>
            </div>
            <div className="space-y-2.5 border-l-2 border-[#245B45]/25 ml-2 pl-4">
              {(activeDetail.timeline || []).map((ev, i) => (
                <div key={i} className="relative">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#245B45] absolute -left-[22px] top-1" />
                  <div className="flex items-center gap-2"><StatusBadge status={ev.status} /><span className="text-[#252525]/55">{ev.time}</span></div>
                  <p className="text-[#252525]/80 mt-0.5">{ev.note}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

export function CustomersView() {
  const { state, saveCustomer, globalSearch } = useErp();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    name: '',
    phone: '+91 ',
    email: '',
    address: '',
    customerType: 'Retail Partner',
    customizationNotes: '',
  });

  const q = globalSearch.toLowerCase().trim();
  const filtered = state.customers.filter(
    (c) =>
      !q ||
      c.name.toLowerCase().includes(q) ||
      c.address.toLowerCase().includes(q) ||
      c.customerType.toLowerCase().includes(q)
  );

  const openAdd = () => {
    setEditing(null);
    setForm({ name: '', phone: '+91 ', email: '', address: '', customerType: 'Retail Partner', customizationNotes: '' });
    setModalOpen(true);
  };

  const openEdit = (c) => {
    setEditing(c);
    setForm({
      name: c.name,
      phone: c.phone,
      email: c.email,
      address: c.address,
      customerType: c.customerType,
      customizationNotes: c.customizationNotes || '',
    });
    setModalOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#252525]">{t('admin:customers.title')} ({filtered.length})</h1>
        </div>
        <button type="button" onClick={openAdd} className="px-4 py-2.5 rounded-xl bg-[#245B45] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer self-start">
          <Plus className="w-4 h-4" /> Add Customer
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((c) => (
          <div key={c.id} className="bg-white rounded-2xl p-5 border border-[#245B45]/10 shadow-xs space-y-3 text-xs">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <ProfileImage profile={c} role="CUSTOMER" className="w-10 h-10 rounded-full shrink-0" />
                <div>
                  <span className="text-[11px] font-bold text-[#245B45]">{c.customerCode || c.id} • {c.customerType}</span>
                  <h2 className="text-base font-extrabold text-[#252525] mt-0.5">{c.name}</h2>
                </div>
              </div>
              <button type="button" onClick={() => openEdit(c)} className="p-1.5 rounded-lg bg-[#F8F6F0] text-[#245B45] cursor-pointer" aria-label="Edit customer">
                <Edit2 className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="text-[#252525]/70 space-y-0.5">
              <div>{c.phone} • {c.email}</div>
              <div>{c.address}</div>
            </div>
            {c.customizationNotes && (
              <div className="p-2.5 rounded-xl bg-[#FFF8EB] text-[#8F6111]">
                <strong>Custom Note:</strong> {c.customizationNotes}
              </div>
            )}
            <div className="pt-2 border-t border-stone-100 flex justify-between font-bold">
              <span>{c.ordersCount} Orders</span>
              <span className="text-[#245B45]">{formatINR(c.totalSpent)} Total</span>
            </div>
          </div>
        ))}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? `Edit Customer • ${editing.name}` : 'Add New Customer'}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            saveCustomer({ ...(editing || {}), ...form });
            setModalOpen(false);
          }}
          className="space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div><label htmlFor="cu-n" className="block text-xs font-bold mb-1">Name *</label><input id="cu-n" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-white border border-[#245B45]/20 text-sm" /></div>
            <div><label htmlFor="cu-p" className="block text-xs font-bold mb-1">Mobile *</label><input id="cu-p" required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-white border border-[#245B45]/20 text-sm" /></div>
            <div><label htmlFor="cu-e" className="block text-xs font-bold mb-1">Email *</label><input id="cu-e" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-white border border-[#245B45]/20 text-sm" /></div>
            <div>
              <label htmlFor="cu-t" className="block text-xs font-bold mb-1">Customer Type</label>
              <select id="cu-t" value={form.customerType} onChange={(e) => setForm({ ...form, customerType: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-white border border-[#245B45]/20 text-sm">
                <option value="Corporate Gifting">Corporate Gifting</option>
                <option value="Boutique Wholesale">Boutique Wholesale</option>
                <option value="Retail Partner">Retail Partner</option>
                <option value="Direct Consumer">Direct Consumer</option>
              </select>
            </div>
            <div className="sm:col-span-2"><label htmlFor="cu-a" className="block text-xs font-bold mb-1">Address *</label><input id="cu-a" required value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-white border border-[#245B45]/20 text-sm" /></div>
            <div className="sm:col-span-2"><label htmlFor="cu-c" className="block text-xs font-bold mb-1">Customization Requirements</label><input id="cu-c" value={form.customizationNotes} onChange={(e) => setForm({ ...form, customizationNotes: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-white border border-[#245B45]/20 text-sm" /></div>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl border border-[#245B45]/20 text-xs font-semibold cursor-pointer">Cancel</button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-[#245B45] text-white text-xs font-bold cursor-pointer">Save Customer</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
