import React from 'react';
import {
  Users,
  UserCheck,
  ShoppingBag,
  Clock,
  Boxes,
  AlertTriangle,
  Truck,
  Factory,
  ShieldCheck,
  CalendarCheck,
  IndianRupee,
  Sparkles,
  ArrowRight,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useErp } from '../../context/ErpContext';
import { formatINR, getStockStatus } from '../../utils/format';
import { ClusterBarChart } from '../../components/Charts';
import { StatusBadge } from '../../components/StatusBadge';
import { ProfileImage, MaterialImage } from '../../components/AppImages';

export function ClusterDashboardView({ onNavigate }) {
  const { state } = useErp();
  const { t, i18n } = useTranslation(['admin', 'common']);
  const isTa = i18n.language === 'ta';

  const dash = state.adminDashboard;
  const today = new Date().toISOString().slice(0, 10);
  const todayAttendance = state.attendance.filter((a) => a.date === today);
  const presentToday =
    dash?.presentTodayCount ??
    todayAttendance.filter((a) => a.status === 'Present' || a.status === 'Half Day').length;
  const absentToday = todayAttendance.filter((a) => a.status === 'Absent').length;

  const stockValue =
    dash?.inventoryStockValue ??
    state.rawMaterials.reduce(
      (s, m) => s + Math.round((m.availableQty || 0) * (m.avgPurchasePrice || 0)),
      0
    );
  const lowStockCount =
    dash?.lowStockMaterialsCount ??
    state.rawMaterials.filter(
      (m) => getStockStatus((m.availableQty || 0) - (m.reservedQty || 0), m.minStockLevel) !== 'In Stock'
    ).length;
  const outOfStockCount = state.rawMaterials.filter(
    (m) => (m.availableQty || 0) - (m.reservedQty || 0) <= 0
  ).length;

  const pendingPOs =
    dash?.pendingProcurementCount ??
    state.purchaseOrders.filter((p) => p.status !== 'Received' && p.status !== 'Cancelled').length;
  const activeSuppliers = dash?.totalSuppliers ?? state.suppliers.length;
  const activeBatches =
    dash?.activeProductionBatches ??
    state.productionBatches.filter((b) =>
      ['In Progress', 'Waiting For Materials', 'Ready For Production'].includes(b.status)
    ).length;
  const qcAwaiting =
    dash?.pendingInspectionsCount ??
    state.qualityInspections.filter((q) => q.status === 'Pending Inspection').length;

  const pendingPaymentsTotal =
    dash?.pendingArtisanPayments ??
    state.payments.reduce((s, p) => {
      const net = Math.max(0, p.grossEarnings - p.advances - p.deductions - p.paidAmount);
      return s + net;
    }, 0);

  const kpiCards = [
    { label: isTa ? 'செயலில் உள்ள கலைஞர்கள்' : 'Active Artisans', value: dash?.totalArtisans ?? state.artisans.length, icon: Users, nav: 'artisans', tone: 'text-[#245B45] bg-[#245B45]/10' },
    { label: isTa ? 'மொத்த வாடிக்கையாளர்கள்' : 'Total Customers', value: dash?.totalCustomers ?? state.customers.length, icon: UserCheck, nav: 'customers', tone: 'text-sky-700 bg-sky-50' },
    { label: isTa ? 'மொத்த ஆர்டர்கள்' : 'Total Orders', value: dash?.totalOrders ?? state.orders.length, icon: ShoppingBag, nav: 'orders', tone: 'text-[#245B45] bg-[#245B45]/10' },
    { label: isTa ? 'நிலுவை ஆர்டர்கள்' : 'Pending Orders', value: dash?.pendingOrders ?? 0, icon: Clock, nav: 'orders', tone: 'text-amber-700 bg-amber-50' },
    { label: isTa ? 'மூலப்பொருள் கையிருப்பு மதிப்பு' : 'Raw Material Stock Value', value: formatINR(stockValue), icon: Boxes, nav: 'inventory', tone: 'text-[#245B45] bg-emerald-50' },
    { label: isTa ? 'குறைந்த கையிருப்பு' : 'Low Stock Materials', value: lowStockCount, icon: AlertTriangle, nav: 'inventory', tone: 'text-rose-700 bg-rose-50' },
    { label: isTa ? 'நிலுவை கொள்முதல்' : 'Pending Purchase Requests', value: pendingPOs, icon: Truck, nav: 'procurement', tone: 'text-amber-800 bg-[#FFF8EB]' },
    { label: isTa ? 'பதிவு பெற்ற சப்ளையர்கள்' : 'Registered Suppliers', value: activeSuppliers, icon: Users, nav: 'suppliers', tone: 'text-sky-700 bg-sky-50' },
    { label: isTa ? 'நடப்பு உற்பத்தி பிரிவுகள்' : 'Active Production Batches', value: activeBatches, icon: Factory, nav: 'production', tone: 'text-indigo-700 bg-indigo-50' },
    { label: t('admin:dashboard.pendingQc'), value: qcAwaiting, icon: ShieldCheck, nav: 'quality', tone: 'text-purple-700 bg-purple-50' },
    { label: isTa ? 'இன்றைய கலைஞர் வருகை' : 'Artisan Attendance Today', value: `${presentToday}/${dash?.totalArtisans ?? state.artisans.length}`, icon: CalendarCheck, nav: 'attendance', tone: 'text-emerald-700 bg-emerald-50' },
    { label: t('admin:dashboard.pendingPayroll'), value: formatINR(pendingPaymentsTotal), icon: IndianRupee, nav: 'payments', tone: 'text-[#8F6111] bg-[#E7AE43]/25' },
  ];

  const aiAlerts = (state.aiInsights?.insights || []).map((item) => item.message);

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-[#245B45] to-[#1A4433] text-[#FFF8EB] rounded-2xl p-6 shadow-md flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-[#E7AE43] text-xs font-bold mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            {t('admin:portalSubtitle')}
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            {t('admin:dashboard.title')}
          </h1>
          <p className="text-sm text-[#FFF8EB]/80 mt-1 max-w-2xl">
            {t('admin:dashboard.subtitle')}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => onNavigate('mrp')} className="px-4 py-2.5 rounded-xl bg-[#E7AE43] hover:bg-[#d89e32] text-[#252525] text-xs font-extrabold cursor-pointer">
            {t('admin:nav.mrp')}
          </button>
          <button type="button" onClick={() => onNavigate('comparison')} className="px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold cursor-pointer">
            {t('admin:nav.comparison')}
          </button>
        </div>
      </div>

      {/* 12 Dashboard KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3.5">
        {kpiCards.map((c) => {
          const Icon = c.icon;
          return (
            <button
              key={c.label}
              type="button"
              onClick={() => onNavigate(c.nav)}
              className="text-left bg-white rounded-2xl p-4 border border-[#245B45]/10 shadow-xs hover:shadow-md transition-all cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold text-[#252525]/65 leading-tight">{c.label}</span>
                <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${c.tone}`}>
                  <Icon className="w-3.5 h-3.5" />
                </div>
              </div>
              <div className="text-lg sm:text-xl font-extrabold text-[#252525] mt-2">{c.value}</div>
            </button>
          );
        })}
      </div>

      {/* AI Insights + Activity Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-[#FFF8EB] rounded-2xl p-5 border-2 border-[#E7AE43] space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-[#252525] flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#245B45]" />
              {t('admin:dashboard.recentActivity')}
            </h2>
            <span className="px-2 py-0.5 rounded-full bg-white text-[10px] font-bold text-[#8F6111] border border-[#E7AE43]">
              {isTa ? 'விதி-அடிப்படையிலான பகுப்பாய்வு' : 'Rule-Based Analytics'}
            </span>
          </div>
          <div className="space-y-2.5 text-xs">
            {aiAlerts.length === 0 ? (
              <div className="p-3 rounded-xl bg-white border border-[#E7AE43]/40 text-[#252525]/70">
                {t('common:states.empty')}
              </div>
            ) : (
              aiAlerts.map((msg, i) => (
                <div key={i} className="p-3 rounded-xl bg-white border border-[#E7AE43]/40 text-[#252525]/85 flex items-start gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#E7AE43] mt-1.5 shrink-0" />
                  <span>{msg}</span>
                </div>
              ))
            )}
          </div>
          <button
            type="button"
            onClick={() => onNavigate('aiAssistant')}
            className="w-full py-2.5 rounded-xl bg-[#245B45] text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
          >
            {t('admin:reports.aiTitle')} <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="lg:col-span-7 bg-white rounded-2xl p-5 border border-[#245B45]/10 shadow-xs">
          <h2 className="text-base font-bold text-[#252525] mb-3">{t('admin:dashboard.weeklyOutput')}</h2>
          <ClusterBarChart
            data={state.artisans.slice(0, 6).map((a) => ({
              cluster: a.name,
              completed: state.payments.filter((p) => p.artisanId === a.id).reduce((s, p) => s + p.grossEarnings, 0),
              target: 5000,
            }))}
          />
        </div>
      </div>

      {/* Visual Cluster Highlights: Artisans & Materials */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl p-5 border border-[#245B45]/10 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-extrabold text-[#245B45]">{t('admin:dashboard.artisanHighlights')}</h2>
            <button type="button" onClick={() => onNavigate('artisans')} className="text-xs font-bold text-[#245B45] hover:underline cursor-pointer">
              {t('common:actions.view')} →
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            {state.artisans.slice(0, 4).map((a) => (
              <div key={a.id} className="p-3 rounded-xl bg-[#F8F6F0] flex items-center gap-3">
                <ProfileImage profile={a} role="ARTISAN" className="w-11 h-11 rounded-xl shrink-0" />
                <div className="min-w-0">
                  <div className="font-bold text-[#252525] truncate">{a.name}</div>
                  <div className="text-[11px] text-[#245B45] truncate">{a.category || a.craftSpecialization}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-[#245B45]/10 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-extrabold text-[#245B45]">{t('admin:dashboard.materialHighlights')}</h2>
            <button type="button" onClick={() => onNavigate('inventory')} className="text-xs font-bold text-[#245B45] hover:underline cursor-pointer">
              {t('common:actions.view')} →
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            {state.rawMaterials.slice(0, 4).map((m) => (
              <div key={m.id} className="p-3 rounded-xl bg-[#F8F6F0] flex items-center gap-3">
                <MaterialImage material={m} className="w-11 h-11 rounded-xl shrink-0" />
                <div className="min-w-0">
                  <div className="font-bold text-[#252525] truncate">{m.name}</div>
                  <div className="text-[11px] text-[#252525]/70">
                    {m.availableQty} {m.unit}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Priority Cluster Queue */}
      <div className="bg-white rounded-2xl p-5 border border-[#245B45]/10 space-y-3">
        <div className="flex items-center justify-between text-xs">
          <h2 className="text-base font-bold text-[#252525]">{t('admin:dashboard.activeOrders')}</h2>
          <div className="text-[#252525]/60">
            {isTa ? `இன்றைய வருகை: ${presentToday} / விடுப்பு: ${absentToday}` : `Present today: ${presentToday} • Absent: ${absentToday} • Low Stock: ${lowStockCount} (${outOfStockCount} out)`}
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          {state.orders.slice(0, 4).map((o) => (
            <div key={o.id} className="p-3.5 rounded-xl bg-[#F8F6F0] flex items-center justify-between gap-2">
              <div>
                <div className="font-bold text-[#245B45]">{o.displayCode || o.id} • {o.customerName}</div>
                <div className="text-[#252525]/75">{o.quantity}× {o.productName}</div>
              </div>
              <StatusBadge status={o.status} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
