import React from 'react';
import {
  Package,
  CheckCircle2,
  ShoppingBag,
  Clock,
  IndianRupee,
  MessageSquare,
  ExternalLink,
  Plus,
  Sparkles,
  Star,
  QrCode,
} from 'lucide-react';
import { useErp } from '../../context/ErpContext';
import { formatINR, formatDate } from '../../utils/format';
import { MONTHLY_SALES_SERIES } from '../../data/mockData';
import { MonthlySalesChart } from '../../components/Charts';
import { StatusBadge } from '../../components/StatusBadge';
import { ProductImage } from '../../components/AppImages';

export function SellerDashboardView() {
  const {
    state,
    currentSeller,
    setSellerNav,
    openStorefront,
  } = useErp();

  const myProducts = state.products.filter((p) => p.sellerId === currentSeller.id);
  const myOrders = state.orders.filter((o) => o.sellerId === currentSeller.id);
  const myCustomRequests = state.customRequests.filter((r) => r.sellerId === currentSeller.id);
  const myReviews = state.reviews.filter((r) => r.sellerId === currentSeller.id);

  const newOrdersCount = myOrders.filter((o) => o.status === 'New Order').length;
  const pendingCount = myOrders.filter((o) =>
    ['New Order', 'Accepted', 'Processing', 'Ready to Ship', 'Shipped'].includes(o.status)
  ).length;
  const completedCount = myOrders.filter((o) => o.status === 'Delivered').length;
  const totalSales = myOrders
    .filter((o) => o.status !== 'Cancelled')
    .reduce((s, o) => s + o.totalAmount, 0);

  const stats = [
    { label: 'Total Products', value: myProducts.length, icon: Package, color: 'bg-[#245B45]/10 text-[#245B45]', nav: 'myProducts' },
    { label: 'Active Listings', value: myProducts.filter((p) => p.isAvailable).length, icon: CheckCircle2, color: 'bg-emerald-50 text-emerald-700', nav: 'myProducts' },
    { label: 'New Orders', value: newOrdersCount, icon: ShoppingBag, color: 'bg-amber-50 text-amber-700', nav: 'orders' },
    { label: 'Pending Orders', value: pendingCount, icon: Clock, color: 'bg-sky-50 text-sky-700', nav: 'orders' },
    { label: 'Completed Orders', value: completedCount, icon: CheckCircle2, color: 'bg-emerald-50 text-emerald-800', nav: 'orders' },
    { label: 'Total Sales', value: formatINR(totalSales), icon: IndianRupee, color: 'bg-[#E7AE43]/20 text-[#8F6111]', nav: 'businessInsights' },
    { label: 'Custom Enquiries', value: myCustomRequests.length, icon: MessageSquare, color: 'bg-purple-50 text-purple-700', nav: 'customRequests' },
  ];

  return (
    <div className="space-y-6">
      {/* Welcoming Greeting Banner */}
      <div className="bg-gradient-to-r from-[#245B45] to-[#1A4433] text-[#FFF8EB] rounded-2xl p-6 shadow-md flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-[#E7AE43] text-xs font-bold mb-2">
            <span>{currentSeller.category}</span>
            <span>•</span>
            <span>{currentSeller.city}, {currentSeller.state}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Vanakkam, {currentSeller.ownerName} — {currentSeller.businessName}
          </h1>
          <p className="text-sm text-[#FFF8EB]/85 mt-1">
            Your digital store{' '}
            <strong className="font-mono text-[#E7AE43]">{currentSeller.storeUrl}</strong> is{' '}
            {currentSeller.isPublished ? 'live & accepting customer orders' : 'currently unpublished (Draft)'}.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => openStorefront(currentSeller.slug)}
            className="px-4 py-2.5 rounded-xl bg-[#E7AE43] hover:bg-[#d89e32] text-[#252525] text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
          >
            <ExternalLink className="w-4 h-4" />
            Visit My Digital Store
          </button>
          <button
            type="button"
            onClick={() => setSellerNav('myProducts')}
            className="px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add Product
          </button>
          <button
            type="button"
            onClick={() => setSellerNav('qrStore')}
            className="px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <QrCode className="w-4 h-4 text-[#E7AE43]" />
            Stall QR
          </button>
        </div>
      </div>

      {/* 7 KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7 gap-3.5">
        {stats.map((st) => {
          const Icon = st.icon;
          return (
            <button
              key={st.label}
              type="button"
              onClick={() => setSellerNav(st.nav)}
              className="text-left bg-white rounded-2xl p-4 border border-[#245B45]/10 shadow-xs hover:shadow-md transition-all cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold text-[#252525]/65">{st.label}</span>
                <div className={`w-7 h-7 rounded-lg flex items-center justify-center ${st.color}`}>
                  <Icon className="w-3.5 h-3.5" />
                </div>
              </div>
              <div className="text-xl font-extrabold text-[#252525] mt-2">{st.value}</div>
            </button>
          );
        })}
      </div>

      {/* Sales Overview + Store Performance */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white rounded-2xl p-5 border border-[#245B45]/10 shadow-xs">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="text-base font-bold text-[#252525]">Sales Overview</h2>
              <p className="text-xs text-[#252525]/60">Monthly storefront + exhibition revenue trend</p>
            </div>
            <button
              type="button"
              onClick={() => setSellerNav('aiAssistant')}
              className="px-3 py-1.5 rounded-xl bg-[#FFF8EB] border border-[#E7AE43]/50 text-xs font-bold text-[#245B45] flex items-center gap-1.5 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#E7AE43]" />
              AI Growth Tips
            </button>
          </div>
          <MonthlySalesChart data={MONTHLY_SALES_SERIES} showForecast />
        </div>

        <div className="lg:col-span-5 bg-white rounded-2xl p-5 border border-[#245B45]/10 shadow-xs flex flex-col justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-[#252525]">Store Performance & Availability</h2>
            <p className="text-xs text-[#252525]/60 mt-0.5">Live visibility & customer satisfaction metrics</p>

            <div className="mt-4 space-y-3">
              <div className="p-3 rounded-xl bg-[#FFF8EB] flex items-center justify-between text-xs">
                <span className="font-semibold">Store Verification</span>
                <StatusBadge status={currentSeller.verificationStatus} />
              </div>
              <div className="p-3 rounded-xl bg-[#F8F6F0] flex items-center justify-between text-xs">
                <span className="font-semibold">Store Visibility</span>
                <StatusBadge status={currentSeller.isPublished ? 'Published' : 'Draft'} />
              </div>
              <div className="p-3 rounded-xl bg-[#F8F6F0] flex items-center justify-between text-xs">
                <span className="font-semibold">Store Rating</span>
                <span className="font-extrabold text-[#8F6111] flex items-center gap-1">
                  <Star className="w-3.5 h-3.5 fill-[#E7AE43] text-[#E7AE43]" />
                  {currentSeller.rating} / 5.0 ({myReviews.length} reviews)
                </span>
              </div>
              <div className="p-3 rounded-xl bg-[#F8F6F0] flex items-center justify-between text-xs">
                <span className="font-semibold">Exhibition Stall</span>
                <span className="font-bold text-[#245B45]">
                  {currentSeller.stallNumber || 'Not Assigned Yet'}
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setSellerNav('myStore')}
            className="w-full py-2.5 rounded-xl bg-[#245B45] text-white text-xs font-bold cursor-pointer"
          >
            Customize My Digital Store
          </button>
        </div>
      </div>

      {/* Recent Orders + Custom Order Requests + Top Products & Reviews */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-5 bg-white rounded-2xl p-5 border border-[#245B45]/10 shadow-xs">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-bold text-[#252525]">Recent Orders</h2>
            <button type="button" onClick={() => setSellerNav('orders')} className="text-xs font-semibold text-[#245B45] hover:underline cursor-pointer">
              Manage Orders →
            </button>
          </div>
          {myOrders.length === 0 ? (
            <p className="text-xs text-[#252525]/60 py-6 text-center">No orders yet for this store. Share your Store QR or publish products to receive orders!</p>
          ) : (
            <div className="space-y-2.5">
              {myOrders.slice(0, 4).map((o) => (
                <div key={o.id} className="p-3 rounded-xl bg-[#F8F6F0] flex items-center justify-between gap-2 text-xs">
                  <div className="min-w-0">
                    <div className="font-bold text-[#245B45]">{o.id} • {o.customerName}</div>
                    <div className="text-[#252525]/70 truncate">
                      {o.items.map((i) => `${i.quantity}× ${i.productName}`).join(', ')}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-extrabold">{formatINR(o.totalAmount)}</div>
                    <StatusBadge status={o.status} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="xl:col-span-4 bg-white rounded-2xl p-5 border border-[#245B45]/10 shadow-xs">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-bold text-[#252525]">Top Products & Stock</h2>
            <button type="button" onClick={() => setSellerNav('myProducts')} className="text-xs font-semibold text-[#245B45] hover:underline cursor-pointer">
              All Products →
            </button>
          </div>
          <div className="space-y-2.5">
            {myProducts.slice(0, 3).map((p, idx) => (
              <div key={p.id} className="flex items-center gap-3 p-2 rounded-xl bg-[#F8F6F0]">
                <div className="w-12 h-12 rounded-xl overflow-hidden shrink-0">
                  <ProductImage product={p} className="w-full h-full" />
                </div>
                <div className="min-w-0 flex-1 text-xs">
                  <div className="font-bold text-[#252525] truncate">{p.name}</div>
                  <div className="text-[#252525]/65">{formatINR(p.price)} • {p.availableQty} left</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="xl:col-span-3 bg-white rounded-2xl p-5 border border-[#245B45]/10 shadow-xs space-y-4">
          <div>
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-sm font-bold text-[#252525]">Custom Requests</h2>
              <button type="button" onClick={() => setSellerNav('customRequests')} className="text-xs font-semibold text-[#245B45] hover:underline cursor-pointer">
                View →
              </button>
            </div>
            {myCustomRequests.length === 0 ? (
              <p className="text-xs text-[#252525]/60">No custom requests yet.</p>
            ) : (
              myCustomRequests.slice(0, 2).map((r) => (
                <div key={r.id} className="p-2.5 rounded-xl bg-[#FFF8EB] border border-[#E7AE43]/40 text-xs mb-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#245B45]">{r.id}</span>
                    <StatusBadge status={r.status} />
                  </div>
                  <div className="font-semibold text-[#252525] mt-1 truncate">{r.productName}</div>
                </div>
              ))
            )}
          </div>

          <div className="pt-2 border-t border-stone-100">
            <h3 className="text-sm font-bold text-[#252525] mb-2">Recent Reviews</h3>
            {myReviews.slice(0, 2).map((rev) => (
              <div key={rev.id} className="text-xs mb-2 last:mb-0">
                <div className="flex items-center justify-between font-semibold">
                  <span>{rev.customerName}</span>
                  <span className="text-[#8F6111]">{'★'.repeat(rev.rating)}</span>
                </div>
                <p className="text-[#252525]/70 line-clamp-2">{rev.comment}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
