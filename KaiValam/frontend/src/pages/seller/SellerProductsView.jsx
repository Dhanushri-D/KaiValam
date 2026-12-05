import React, { useState, useMemo } from 'react';
import { Plus, Search, Edit2, Trash2, Upload, Sparkles } from 'lucide-react';
import { useErp } from '../../context/ErpContext';
import { PRODUCT_CATEGORIES, formatINR, readFileAsDataUrl } from '../../utils/format';
import { ProductImage } from '../../components/AppImages';
import { StatusBadge } from '../../components/StatusBadge';
import { Modal } from '../../components/Modal';

export function SellerProductsView() {
  const { state, currentSeller, saveProduct, deleteProduct } = useErp();

  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('All');
  const [stockFilter, setStockFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const [form, setForm] = useState({
    name: '',
    description: '',
    category: PRODUCT_CATEGORIES[0],
    price: 650,
    availableQty: 15,
    variationsText: 'Ruby Red, Royal Blue',
    customizable: true,
    prepTimeDays: '3–4 days',
    fulfillmentType: 'Ready to Ship',
    isAvailable: true,
    imageUrl: '',
  });

  const myProducts = useMemo(() => {
    const q = search.toLowerCase().trim();
    return state.products
      .filter((p) => p.sellerId === currentSeller.id)
      .filter((p) => {
        const matchQ = !q || p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q);
        const matchCat = catFilter === 'All' || p.category === catFilter;
        const matchStock =
          stockFilter === 'All' ||
          (stockFilter === 'In Stock' && p.availableQty > 5) ||
          (stockFilter === 'Low Stock' && p.availableQty > 0 && p.availableQty <= 5) ||
          (stockFilter === 'Out of Stock' && p.availableQty === 0);
        return matchQ && matchCat && matchStock;
      });
  }, [state.products, currentSeller.id, search, catFilter, stockFilter]);

  const openAdd = () => {
    setEditing(null);
    setForm({
      name: '',
      description: '',
      category: currentSeller.storeCategories?.[0] || PRODUCT_CATEGORIES[0],
      price: 650,
      availableQty: 15,
      variationsText: 'Classic Gold, Forest Green',
      customizable: true,
      prepTimeDays: '3–4 days',
      fulfillmentType: 'Ready to Ship',
      isAvailable: true,
      imageUrl: '',
    });
    setModalOpen(true);
  };

  const openEdit = (prod) => {
    setEditing(prod);
    setForm({
      name: prod.name,
      description: prod.description,
      category: prod.category,
      price: prod.price,
      availableQty: prod.availableQty,
      variationsText: (prod.variations || []).join(', '),
      customizable: prod.customizable,
      prepTimeDays: prod.prepTimeDays,
      fulfillmentType: prod.fulfillmentType,
      isAvailable: prod.isAvailable,
      imageUrl: prod.imageUrl || '',
    });
    setModalOpen(true);
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await readFileAsDataUrl(file);
    setForm((prev) => ({ ...prev, imageUrl: url }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const variations = form.variationsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    saveProduct({
      ...(editing || {}),
      sellerId: currentSeller.id,
      name: form.name,
      description: form.description,
      category: form.category,
      price: Number(form.price) || 100,
      availableQty: Number(form.availableQty) || 0,
      variations: variations.length ? variations : ['Standard'],
      customizable: form.customizable,
      prepTimeDays: form.prepTimeDays,
      fulfillmentType: form.fulfillmentType,
      isAvailable: form.isAvailable,
      imageUrl: form.imageUrl,
    });
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#252525]">My Products ({myProducts.length})</h1>
          <p className="text-sm text-[#252525]/65">
            Products you add here immediately go live on your Digital Store and Customer Marketplace
          </p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="px-4 py-2.5 rounded-xl bg-[#245B45] hover:bg-[#1A4433] text-white text-xs font-bold flex items-center gap-2 cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Add New Product
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl p-4 border border-[#245B45]/10 shadow-xs flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#252525]/45 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search your products..."
            className="w-full pl-10 pr-4 py-2 text-sm rounded-xl bg-[#F8F6F0] border border-[#245B45]/15"
          />
        </div>
        <select
          aria-label="Filter by category"
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value)}
          className="px-3 py-2 text-xs font-semibold rounded-xl bg-[#F8F6F0] border border-[#245B45]/15"
        >
          <option value="All">All Categories</option>
          {PRODUCT_CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <select
          aria-label="Filter by stock"
          value={stockFilter}
          onChange={(e) => setStockFilter(e.target.value)}
          className="px-3 py-2 text-xs font-semibold rounded-xl bg-[#F8F6F0] border border-[#245B45]/15"
        >
          <option value="All">All Stock Levels</option>
          <option value="In Stock">In Stock (&gt;5)</option>
          <option value="Low Stock">Low Stock (1–5)</option>
          <option value="Out of Stock">Out of Stock (0)</option>
        </select>
      </div>

      {/* Product Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {myProducts.map((p, idx) => (
          <div key={p.id} className="bg-white rounded-2xl overflow-hidden border border-[#245B45]/10 shadow-xs flex flex-col justify-between">
            <div>
              <ProductImage
                product={p}
                className="w-full h-44"
              />
              <div className="p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <StatusBadge status={p.fulfillmentType} />
                  <span className={`text-[11px] font-bold ${p.availableQty <= 5 ? 'text-amber-700' : 'text-emerald-700'}`}>
                    {p.availableQty} available
                  </span>
                </div>
                <h2 className="text-base font-bold text-[#252525]">{p.name}</h2>
                <p className="text-xs text-[#252525]/70 line-clamp-2">{p.description}</p>
                <div className="flex flex-wrap gap-1 pt-1">
                  {(p.variations || []).map((v) => (
                    <span key={v} className="px-2 py-0.5 rounded-md bg-[#F8F6F0] text-[10px] font-medium">
                      {v}
                    </span>
                  ))}
                </div>
                <div className="text-[11px] text-[#252525]/65 pt-1 flex items-center justify-between">
                  <span>Prep: {p.prepTimeDays}</span>
                  {p.customizable && (
                    <span className="inline-flex items-center gap-1 text-[#245B45] font-semibold">
                      <Sparkles className="w-3 h-3 text-[#E7AE43]" /> Customizable
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="px-4 py-3 bg-[#FFF8EB]/70 border-t border-[#245B45]/10 flex items-center justify-between">
              <div className="text-lg font-extrabold text-[#245B45]">{formatINR(p.price)}</div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => openEdit(p)}
                  className="p-2 rounded-lg bg-white border border-[#245B45]/20 text-[#245B45] hover:bg-[#245B45] hover:text-white cursor-pointer"
                  aria-label="Edit product"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => deleteProduct(p.id)}
                  className="p-2 rounded-lg bg-white border border-rose-200 text-rose-600 hover:bg-rose-600 hover:text-white cursor-pointer"
                  aria-label="Delete product"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add/Edit Product Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit Product • ${editing.name}` : 'Add Handmade Product'}
        subtitle="Publishes directly to your Digital Storefront & Marketplace"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex items-center gap-4 p-3 rounded-2xl bg-white border border-[#245B45]/15">
            <div className="w-24 h-20 rounded-xl overflow-hidden shrink-0">
              <ProductImage
                src={form.imageUrl}
                category={form.category}
                alt={form.name || form.category}
                className="w-full h-full"
              />
            </div>
            <div className="space-y-1.5">
              <div className="text-xs font-bold">Product Photograph (Optional Preview)</div>
              <label className="px-3 py-1.5 rounded-xl bg-[#F8F6F0] hover:bg-[#245B45]/10 text-xs font-semibold text-[#245B45] cursor-pointer inline-flex items-center gap-1.5">
                <Upload className="w-3.5 h-3.5" /> Upload Product Image
                <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label htmlFor="sp-name" className="block text-xs font-bold mb-1">Product Name *</label>
              <input
                id="sp-name"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Peacock Silk Thread Bangles (Set of 8)"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#245B45]/20 text-sm"
              />
            </div>
            <div>
              <label htmlFor="sp-cat" className="block text-xs font-bold mb-1">Category</label>
              <select
                id="sp-cat"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#245B45]/20 text-sm"
              >
                {PRODUCT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="sp-price" className="block text-xs font-bold mb-1">Selling Price (₹) *</label>
              <input
                id="sp-price"
                type="number"
                min="1"
                required
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#245B45]/20 text-sm"
              />
            </div>
            <div>
              <label htmlFor="sp-qty" className="block text-xs font-bold mb-1">Available Quantity *</label>
              <input
                id="sp-qty"
                type="number"
                min="0"
                required
                value={form.availableQty}
                onChange={(e) => setForm({ ...form, availableQty: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#245B45]/20 text-sm"
              />
            </div>
            <div>
              <label htmlFor="sp-prep" className="block text-xs font-bold mb-1">Estimated Preparation Time</label>
              <input
                id="sp-prep"
                value={form.prepTimeDays}
                onChange={(e) => setForm({ ...form, prepTimeDays: e.target.value })}
                placeholder="e.g. 3–5 days"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#245B45]/20 text-sm"
              />
            </div>
            <div>
              <label htmlFor="sp-type" className="block text-xs font-bold mb-1">Order Type</label>
              <select
                id="sp-type"
                value={form.fulfillmentType}
                onChange={(e) => setForm({ ...form, fulfillmentType: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#245B45]/20 text-sm"
              >
                <option value="Ready to Ship">Ready to Ship</option>
                <option value="Made to Order">Made to Order</option>
              </select>
            </div>
            <div>
              <label htmlFor="sp-vars" className="block text-xs font-bold mb-1">Variations (comma-separated)</label>
              <input
                id="sp-vars"
                value={form.variationsText}
                onChange={(e) => setForm({ ...form, variationsText: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#245B45]/20 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="sp-desc" className="block text-xs font-bold mb-1">Description *</label>
              <textarea
                id="sp-desc"
                rows={3}
                required
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#245B45]/20 text-sm"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-4">
            <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={form.customizable}
                onChange={(e) => setForm({ ...form, customizable: e.target.checked })}
                className="w-4 h-4 accent-[#245B45]"
              />
              Accept Customizations (Colour/Size/Text)
            </label>
            <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={form.isAvailable}
                onChange={(e) => setForm({ ...form, isAvailable: e.target.checked })}
                className="w-4 h-4 accent-[#245B45]"
              />
              Visible & Available for Sale
            </label>
          </div>

          <div className="flex justify-end gap-3 pt-2 border-t border-[#245B45]/10">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl border border-[#245B45]/20 text-xs font-semibold cursor-pointer">
              Cancel
            </button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-[#245B45] text-white text-xs font-bold cursor-pointer">
              {editing ? 'Save Changes' : 'Publish Product'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
