import React, { useState } from 'react';
import {
  Users,
  IndianRupee,
  AlertTriangle,
  Plus,
  Calendar,
  MapPin,
  Store,
  Bell,
  RotateCcw,
  CheckCircle2,
  ExternalLink,
} from 'lucide-react';
import { useErp } from '../../context/ErpContext';
import { formatINR, formatDate, PRODUCT_CATEGORIES } from '../../utils/format';
import { MONTHLY_SALES_SERIES } from '../../data/mockData';
import { MonthlySalesChart } from '../../components/Charts';
import { StatusBadge } from '../../components/StatusBadge';
import { QrCodeCard } from '../../components/QrCodeCard';
import { Modal } from '../../components/Modal';

export function SellerCustomersView() {
  const { state, currentSeller } = useErp();
  const myOrders = state.orders.filter((o) => o.sellerId === currentSeller.id);

  // Aggregate unique customers for this seller
  const customerMap = {};
  myOrders.forEach((o) => {
    const key = o.customerPhone || o.customerName;
    if (!customerMap[key]) {
      customerMap[key] = {
        name: o.customerName,
        phone: o.customerPhone,
        email: o.customerEmail,
        address: o.shippingAddress,
        orders: 0,
        spent: 0,
        lastOrder: o.orderDate,
      };
    }
    customerMap[key].orders += 1;
    customerMap[key].spent += o.totalAmount;
  });
  const customers = Object.values(customerMap);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#252525]">Customers ({customers.length})</h1>
        <p className="text-sm text-[#252525]/65">Repeat buyers and custom order patrons of {currentSeller.businessName}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {customers.length === 0 ? (
          <div className="md:col-span-3 bg-white rounded-2xl p-8 text-center text-sm text-[#252525]/60">
            No customer orders recorded yet for this store.
          </div>
        ) : (
          customers.map((c) => (
            <div key={c.phone || c.name} className="bg-white rounded-2xl p-5 border border-[#245B45]/10 shadow-xs space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#245B45] text-[#FFF8EB] flex items-center justify-center font-bold text-xs">
                  {c.name.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <div className="text-sm font-bold text-[#252525]">{c.name}</div>
                  <div className="text-xs text-[#252525]/65">{c.phone}</div>
                </div>
              </div>
              <div className="text-xs text-[#252525]/70">{c.address}</div>
              <div className="grid grid-cols-2 gap-2 bg-[#FFF8EB] rounded-xl p-3 text-xs">
                <div>
                  <div className="text-[10px] uppercase text-[#252525]/60">Orders</div>
                  <div className="font-extrabold text-[#252525]">{c.orders}</div>
                </div>
                <div>
                  <div className="text-[10px] uppercase text-[#252525]/60">Total Spent</div>
                  <div className="font-extrabold text-[#245B45]">{formatINR(c.spent)}</div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export function SellerBusinessInsightsView() {
  const { state, currentSeller, addExpense } = useErp();
  const [expForm, setExpForm] = useState({ title: '', category: 'Materials', amount: '' });

  const myOrders = state.orders.filter((o) => o.sellerId === currentSeller.id && o.status !== 'Cancelled');
  const myProducts = state.products.filter((p) => p.sellerId === currentSeller.id);
  const myExpenses = state.expenses.filter((e) => e.sellerId === currentSeller.id);

  const totalSales = myOrders.reduce((s, o) => s + o.totalAmount, 0);
  const totalExpenses = myExpenses.reduce((s, e) => s + e.amount, 0);
  const estimatedProfit = totalSales - totalExpenses;
  const lowStock = myProducts.filter((p) => p.availableQty <= 8);

  const handleAddExp = (e) => {
    e.preventDefault();
    if (!expForm.title || !expForm.amount) return;
    addExpense({ ...expForm, sellerId: currentSeller.id });
    setExpForm({ title: '', category: 'Materials', amount: '' });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#252525]">Business Insights & Profit Tracker</h1>
        <p className="text-sm text-[#252525]/65">
          Simple sales summary, stock alerts, material expenses & easy profit estimation — no accounting jargon
        </p>
      </div>

      {/* Simple Financial Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-4 border border-[#245B45]/10">
          <div className="text-xs font-semibold text-[#252525]/65">Total Sales Revenue</div>
          <div className="text-2xl font-extrabold text-[#245B45] mt-1">{formatINR(totalSales)}</div>
          <div className="text-[11px] text-[#252525]/60 mt-0.5">{myOrders.length} active/completed orders</div>
        </div>
        <div className="bg-white rounded-2xl p-4 border border-[#245B45]/10">
          <div className="text-xs font-semibold text-[#252525]/65">Recorded Expenses</div>
          <div className="text-2xl font-extrabold text-amber-700 mt-1">{formatINR(totalExpenses)}</div>
          <div className="text-[11px] text-[#252525]/60 mt-0.5">Materials, packaging & stalls</div>
        </div>
        <div className="bg-[#FFF8EB] rounded-2xl p-4 border border-[#E7AE43]">
          <div className="text-xs font-bold text-[#8F6111]">Estimated Take-Home Profit</div>
          <div className="text-2xl font-extrabold text-[#245B45] mt-1">{formatINR(estimatedProfit)}</div>
          <div className="text-[11px] text-[#252525]/70 mt-0.5">Sales minus recorded expenses</div>
        </div>
        <div className="bg-white rounded-2xl p-4 border border-[#245B45]/10">
          <div className="text-xs font-semibold text-[#252525]/65">Low-Stock Products</div>
          <div className="text-2xl font-extrabold text-rose-600 mt-1">{lowStock.length}</div>
          <div className="text-[11px] text-[#252525]/60 mt-0.5">Items with ≤ 8 pcs left</div>
        </div>
      </div>

      {/* Chart + Low Stock Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white rounded-2xl p-5 border border-[#245B45]/10">
          <h2 className="text-base font-bold text-[#252525] mb-3">Revenue History</h2>
          <MonthlySalesChart data={MONTHLY_SALES_SERIES.slice(0, 6)} />
        </div>

        <div className="lg:col-span-5 bg-white rounded-2xl p-5 border border-[#245B45]/10 space-y-3">
          <h2 className="text-base font-bold text-[#252525] flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-[#C99129]" />
            Product Stock & Restock Reminders
          </h2>
          <div className="space-y-2.5 max-h-60 overflow-y-auto thin-scroll">
            {myProducts.map((p) => (
              <div key={p.id} className="p-3 rounded-xl bg-[#F8F6F0] flex items-center justify-between text-xs">
                <div>
                  <div className="font-bold text-[#252525]">{p.name}</div>
                  <div className="text-[#252525]/60">{p.fulfillmentType} • {formatINR(p.price)}</div>
                </div>
                <StatusBadge
                  status={p.availableQty === 0 ? 'Out of Stock' : p.availableQty <= 8 ? 'Low Stock' : 'In Stock'}
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Expense Records + Quick Add */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form onSubmit={handleAddExp} className="lg:col-span-4 bg-white rounded-2xl p-5 border border-[#245B45]/10 space-y-3">
          <h2 className="text-base font-bold text-[#252525] flex items-center gap-2">
            <IndianRupee className="w-4 h-4 text-[#245B45]" />
            Record Simple Expense
          </h2>
          <input
            required
            placeholder="What did you buy? (e.g. Silk yarn, boxes)"
            value={expForm.title}
            onChange={(e) => setExpForm({ ...expForm, title: e.target.value })}
            className="w-full px-3.5 py-2 rounded-xl bg-[#F8F6F0] border border-[#245B45]/15 text-sm"
          />
          <select
            aria-label="Expense category"
            value={expForm.category}
            onChange={(e) => setExpForm({ ...expForm, category: e.target.value })}
            className="w-full px-3.5 py-2 rounded-xl bg-[#F8F6F0] border border-[#245B45]/15 text-sm"
          >
            <option value="Materials">Materials & Supplies</option>
            <option value="Packaging">Packaging & Labels</option>
            <option value="Exhibition Fee">Exhibition Stall Fee</option>
            <option value="Shipping">Courier & Delivery</option>
          </select>
          <input
            required
            type="number"
            min="1"
            placeholder="Amount (₹)"
            value={expForm.amount}
            onChange={(e) => setExpForm({ ...expForm, amount: e.target.value })}
            className="w-full px-3.5 py-2 rounded-xl bg-[#F8F6F0] border border-[#245B45]/15 text-sm"
          />
          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-[#245B45] text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Add Expense
          </button>
        </form>

        <div className="lg:col-span-8 bg-white rounded-2xl p-5 border border-[#245B45]/10 space-y-3">
          <h2 className="text-base font-bold text-[#252525]">Recent Expense Records</h2>
          <div className="space-y-2">
            {myExpenses.length === 0 ? (
              <p className="text-xs text-[#252525]/60">No expenses logged yet for {currentSeller.businessName}.</p>
            ) : (
              myExpenses.map((ex) => (
                <div key={ex.id} className="p-3 rounded-xl bg-[#F8F6F0] flex items-center justify-between text-xs">
                  <div>
                    <div className="font-bold text-[#252525]">{ex.title}</div>
                    <div className="text-[#252525]/60">{ex.category} • {formatDate(ex.date)}</div>
                  </div>
                  <div className="font-extrabold text-rose-700">-{formatINR(ex.amount)}</div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export function SellerExhibitionsView() {
  const { state, currentSeller, applyForExhibitionStall } = useErp();
  const [applyModal, setApplyModal] = useState(null);
  const [selectedCats, setSelectedCats] = useState(currentSeller.storeCategories || [currentSeller.category]);
  const [requirements, setRequirements] = useState('Standard 6ft display table with plug point');

  const myApps = state.stallApplications.filter((a) => a.sellerId === currentSeller.id);

  const handleApply = (e) => {
    e.preventDefault();
    if (!applyModal) return;
    applyForExhibitionStall({
      exhibitionId: applyModal.id,
      sellerId: currentSeller.id,
      categories: selectedCats,
      requirements,
    });
    setApplyModal(null);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#252525]">Exhibitions & Craft Fair Stalls</h1>
        <p className="text-sm text-[#252525]/65">
          Book physical fair stalls and connect offline visitors directly to your KaiValam Digital Store
        </p>
      </div>

      {/* Upcoming Exhibitions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {state.exhibitions.map((ex) => {
          const existingApp = myApps.find((a) => a.exhibitionId === ex.id);
          return (
            <div key={ex.id} className="bg-white rounded-2xl overflow-hidden border border-[#245B45]/10 shadow-xs flex flex-col justify-between">
              <div>
                <div className={`p-5 bg-gradient-to-br ${ex.themeColor} text-[#FFF8EB]`}>
                  <span className="text-[10px] uppercase font-bold tracking-wider text-[#E7AE43]">
                    {ex.organizer}
                  </span>
                  <h2 className="text-base font-extrabold mt-1">{ex.name}</h2>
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
                  <p className="text-[#252525]/70 leading-relaxed pt-1">{ex.description}</p>
                </div>
              </div>

              <div className="p-4 border-t border-stone-100">
                {existingApp ? (
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-[#245B45]">
                      {existingApp.stallNumber || 'Application Submitted'}
                    </span>
                    <StatusBadge status={existingApp.status} />
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setApplyModal(ex)}
                    className="w-full py-2.5 rounded-xl bg-[#245B45] hover:bg-[#1A4433] text-white text-xs font-bold cursor-pointer"
                  >
                    Apply for Stall
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Application Status Table */}
      <div className="bg-white rounded-2xl p-5 border border-[#245B45]/10 space-y-3">
        <h2 className="text-base font-bold text-[#252525]">My Stall Applications ({myApps.length})</h2>
        <div className="space-y-2.5">
          {myApps.map((app) => (
            <div key={app.id} className="p-3.5 rounded-xl bg-[#F8F6F0] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
              <div>
                <div className="font-bold text-[#252525]">{app.exhibitionName}</div>
                <div className="text-[#252525]/65">
                  Categories: {app.categories.join(', ')} • Req: {app.requirements}
                </div>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                {app.stallNumber && (
                  <span className="px-2.5 py-1 rounded-lg bg-[#FFF8EB] border border-[#E7AE43] font-bold text-[#8F6111]">
                    {app.stallNumber}
                  </span>
                )}
                <StatusBadge status={app.status} />
              </div>
            </div>
          ))}
        </div>
      </div>

      <Modal
        open={!!applyModal}
        onClose={() => setApplyModal(null)}
        title={`Apply for Stall • ${applyModal?.name || ''}`}
      >
        <form onSubmit={handleApply} className="space-y-4">
          <div>
            <div className="text-xs font-bold mb-2">Product Categories You Will Showcase</div>
            <div className="flex flex-wrap gap-2">
              {PRODUCT_CATEGORIES.map((c) => {
                const active = selectedCats.includes(c);
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() =>
                      setSelectedCats((prev) =>
                        prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]
                      )
                    }
                    className={`px-3 py-1 rounded-full text-xs font-semibold cursor-pointer ${
                      active ? 'bg-[#245B45] text-white' : 'bg-white border border-[#245B45]/20'
                    }`}
                  >
                    {c}
                  </button>
                );
              })}
            </div>
          </div>
          <div>
            <label htmlFor="stl-req" className="block text-xs font-bold mb-1">Stall Setup Requirements *</label>
            <textarea
              id="stl-req"
              required
              rows={3}
              value={requirements}
              onChange={(e) => setRequirements(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#245B45]/20 text-sm"
            />
          </div>
          <div className="flex justify-end gap-3 pt-2 border-t border-[#245B45]/10">
            <button type="button" onClick={() => setApplyModal(null)} className="px-4 py-2 rounded-xl border border-[#245B45]/20 text-xs font-semibold cursor-pointer">Cancel</button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-[#245B45] text-white text-xs font-bold cursor-pointer">Submit Application</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export function SellerQrStoreView() {
  const { currentSeller, openStorefront } = useErp();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#252525]">QR Store & Exhibition Stall Card</h1>
        <p className="text-sm text-[#252525]/65">
          Print and place this QR card on your physical fair table — visitors scan it to browse and reorder online anytime
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5">
          <QrCodeCard
            storeUrl={currentSeller.storeUrl}
            businessName={currentSeller.businessName}
            stallNumber={currentSeller.stallNumber || 'Booth #12'}
            categories={currentSeller.storeCategories}
            onOpenStore={() => openStorefront(currentSeller.slug)}
          />
        </div>

        <div className="lg:col-span-7 bg-white rounded-3xl p-6 border border-[#245B45]/10 shadow-xs space-y-5">
          <h2 className="text-base font-bold text-[#252525]">
            How Offline-to-Online Exhibition Discovery Works
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
            {[
              { step: '1', title: 'Print & Display at Stall', desc: 'Download your KaiValam QR PNG and place it beside your handmade items at exhibitions or local fairs.' },
              { step: '2', title: 'Shopper Scans QR Code', desc: 'Visitors scan with any phone camera — zero app download needed.' },
              { step: '3', title: 'Your Digital Store Opens', desc: `Opens ${currentSeller.storeUrl} with full catalogue, prices, and customization options.` },
              { step: '4', title: 'Repeat Orders After the Fair', desc: 'Customers who loved your craft at the fair can reorder online weeks or months later!' },
            ].map((item) => (
              <div key={item.step} className="p-4 rounded-2xl bg-[#F8F6F0] space-y-1">
                <span className="inline-flex w-6 h-6 rounded-full bg-[#245B45] text-[#FFF8EB] font-extrabold items-center justify-center text-[11px]">
                  {item.step}
                </span>
                <div className="font-bold text-[#252525] pt-1">{item.title}</div>
                <p className="text-[#252525]/70">{item.desc}</p>
              </div>
            ))}
          </div>

          <div className="p-4 rounded-2xl bg-[#FFF8EB] border border-[#E7AE43] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="text-xs font-bold text-[#8F6111]">Hackathon Live Demo Shortcut</div>
              <div className="text-xs text-[#252525]/80">Simulate a visitor scanning this QR code right now:</div>
            </div>
            <button
              type="button"
              onClick={() => openStorefront(currentSeller.slug)}
              className="px-4 py-2.5 rounded-xl bg-[#245B45] hover:bg-[#1A4433] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              <ExternalLink className="w-3.5 h-3.5 text-[#E7AE43]" />
              Simulate QR Scan → Open Store
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function SellerNotificationsView() {
  const { notifications, markAllNotificationsRead, setPortalMode, setSellerNav } = useErp();

  return (
    <div className="space-y-5 max-w-3xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-[#252525]">Notifications</h1>
          <p className="text-sm text-[#252525]/65">Orders, custom quotes, exhibition stall approvals & customer reviews</p>
        </div>
        <button
          type="button"
          onClick={markAllNotificationsRead}
          className="px-3.5 py-2 rounded-xl bg-white border border-[#245B45]/20 text-xs font-bold text-[#245B45] cursor-pointer"
        >
          Mark All Read
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-[#245B45]/10 divide-y divide-stone-100">
        {notifications.map((n) => (
          <button
            key={n.id}
            type="button"
            onClick={() => {
              if (n.targetPortal === 'seller') setSellerNav(n.targetNav);
              else setPortalMode(n.targetPortal);
            }}
            className={`w-full text-left p-4 hover:bg-[#F8F6F0] flex items-start gap-3 cursor-pointer ${
              n.unread ? 'bg-[#FFF8EB]/50' : ''
            }`}
          >
            <Bell className="w-4 h-4 text-[#245B45] shrink-0 mt-0.5" />
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#252525]">{n.title}</span>
                <span className="text-[11px] text-[#252525]/50">{n.time}</span>
              </div>
              <p className="text-xs text-[#252525]/75 mt-0.5">{n.message}</p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

export function SellerSettingsView() {
  const { currentSeller, language, setLanguage, resetDemoData, setOnboardingOpen } = useErp();

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-extrabold text-[#252525]">Seller Account Settings</h1>
        <p className="text-sm text-[#252525]/65">Manage language, onboarding & demo workspace reset</p>
      </div>

      <div className="bg-white rounded-2xl p-6 border border-[#245B45]/10 space-y-5 text-xs">
        <div className="p-4 rounded-xl bg-[#FFF8EB] border border-[#E7AE43]/50 flex items-center justify-between gap-3">
          <div>
            <div className="font-bold text-[#252525] flex items-center gap-1.5">
              <Store className="w-4 h-4 text-[#245B45]" />
              Active Store: {currentSeller.businessName}
            </div>
            <div className="text-[#252525]/70 mt-0.5">{currentSeller.storeUrl}</div>
          </div>
          <button
            type="button"
            onClick={() => setOnboardingOpen(true)}
            className="px-3.5 py-2 rounded-xl bg-[#245B45] text-white font-bold cursor-pointer"
          >
            + Register Another Store
          </button>
        </div>

        <div className="flex items-center justify-between">
          <span className="font-bold">Portal Language</span>
          <div className="flex gap-2">
            <button type="button" onClick={() => setLanguage('en')} className={`px-3 py-1.5 rounded-lg font-bold cursor-pointer ${language === 'en' ? 'bg-[#245B45] text-white' : 'bg-[#F8F6F0]'}`}>English</button>
            <button type="button" onClick={() => setLanguage('ta')} className={`px-3 py-1.5 rounded-lg font-bold cursor-pointer ${language === 'ta' ? 'bg-[#245B45] text-white' : 'bg-[#F8F6F0]'}`}>தமிழ்</button>
          </div>
        </div>

        <div className="pt-4 border-t border-stone-100 flex items-center justify-between">
          <div className="flex items-center gap-2 text-[#252525]/75">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>Saved automatically in browser localStorage</span>
          </div>
          <button
            type="button"
            onClick={resetDemoData}
            className="px-4 py-2 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset Demo Data
          </button>
        </div>
      </div>
    </div>
  );
}
