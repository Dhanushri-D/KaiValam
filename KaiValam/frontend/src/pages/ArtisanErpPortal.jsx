import React from 'react';
import {
  LayoutDashboard,
  ShoppingBag,
  ClipboardList,
  Users,
  Scale,
  Truck,
  Boxes,
  CheckSquare,
  History,
  CalendarCheck,
  IndianRupee,
  Store,
  AlertTriangle,
  CheckCircle2,
  ShieldCheck,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useErp } from '../context/ErpContext';
import { formatINR, formatDate } from '../utils/format';
import { PortalShell } from '../components/PortalShell';
import { StatusBadge } from '../components/StatusBadge';
import { ProfileImage, ProductImage } from '../components/AppImages';
import { ProcurementView } from './erp/ProcurementView';
import { InventoryView } from './erp/InventoryView';
import { MyDigitalStoreView } from './seller/MyDigitalStoreView';
import { SellerQrStoreView, SellerExhibitionsView } from './seller/SellerBusinessView';

export function ArtisanErpPortal() {
  const {
    state,
    currentArtisan,
    artisanNav,
    setArtisanNav,
    updateArtisanTask,
    markAttendance,
  } = useErp();
  const { t, i18n } = useTranslation(['artisan', 'common', 'quality', 'payments']);
  const isTa = i18n.language === 'ta';

  const myOrders = state.orders.filter((o) => o.assignedArtisanId === currentArtisan.id);
  const myTasks = state.artisanTasks.filter((tk) => tk.artisanId === currentArtisan.id);
  const myQc = state.qualityInspections.filter((q) => q.artisanId === currentArtisan.id);
  const myPayments = state.payments.filter((p) => p.artisanId === currentArtisan.id);
  const myAttendance = state.attendance.filter((a) => a.artisanId === currentArtisan.id);

  const navItems = [
    { key: 'dashboard', label: t('artisan:nav.dashboard'), icon: LayoutDashboard },
    { key: 'orders', label: t('artisan:nav.orders'), icon: ShoppingBag },
    { key: 'mrp', label: t('artisan:nav.mrp'), icon: ClipboardList },
    { key: 'suppliers', label: t('artisan:nav.suppliers'), icon: Users },
    { key: 'comparison', label: t('artisan:nav.comparison'), icon: Scale },
    { key: 'procurement', label: t('artisan:nav.procurement'), icon: Truck },
    { key: 'inventory', label: t('artisan:nav.inventory'), icon: Boxes },
    { key: 'tasks', label: t('artisan:nav.tasks'), icon: CheckSquare },
    { key: 'workHistory', label: t('artisan:nav.workHistory'), icon: History },
    { key: 'attendance', label: t('artisan:nav.attendance'), icon: CalendarCheck },
    { key: 'payments', label: t('artisan:nav.payments'), icon: IndianRupee },
    { key: 'digitalStore', label: t('artisan:nav.digitalStore'), icon: Store, dividerBefore: true },
  ];

  const totalEarned = myPayments.reduce((s, p) => s + p.grossEarnings, 0);
  const pendingBalance = myPayments.reduce(
    (s, p) => s + Math.max(0, p.grossEarnings - p.advances - p.deductions - p.paidAmount),
    0
  );

  const renderContent = () => {
    switch (artisanNav) {
      case 'dashboard':
        return (
          <div className="space-y-6">
            <div className="bg-gradient-to-r from-[#245B45] to-[#1A4433] text-[#FFF8EB] rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <ProfileImage
                  profile={currentArtisan}
                  role="ARTISAN"
                  className="w-16 h-16 rounded-2xl border-2 border-[#E7AE43] shrink-0"
                />
                <div>
                  <div className="text-xs font-bold text-[#E7AE43] uppercase">
                    {currentArtisan.village} • {currentArtisan.groupName}
                  </div>
                  <h1 className="text-2xl font-extrabold mt-1">
                    {isTa ? `வணக்கம், ${currentArtisan.name}` : `Vanakkam, ${currentArtisan.name}`}
                  </h1>
                  <p className="text-xs text-[#FFF8EB]/80 mt-1">
                    {currentArtisan.businessName} • {currentArtisan.category || currentArtisan.craftSpecialization}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => setArtisanNav('comparison')} className="px-4 py-2 rounded-xl bg-[#E7AE43] text-[#252525] text-xs font-extrabold cursor-pointer">
                  {t('artisan:nav.comparison')}
                </button>
                <button type="button" onClick={() => setArtisanNav('digitalStore')} className="px-4 py-2 rounded-xl bg-white/15 text-white text-xs font-bold cursor-pointer">
                  {t('artisan:nav.digitalStore')}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="bg-white rounded-2xl p-4 border border-[#245B45]/10">
                <div className="text-xs text-[#252525]/65">{t('artisan:nav.orders')}</div>
                <div className="text-2xl font-extrabold text-[#245B45] mt-1">{myOrders.length}</div>
              </div>
              <div className="bg-white rounded-2xl p-4 border border-[#245B45]/10">
                <div className="text-xs text-[#252525]/65">{t('artisan:nav.tasks')}</div>
                <div className="text-2xl font-extrabold text-[#252525] mt-1">{myTasks.length}</div>
              </div>
              <div className="bg-white rounded-2xl p-4 border border-[#245B45]/10">
                <div className="text-xs text-[#252525]/65">{t('payments:columns.gross')}</div>
                <div className="text-2xl font-extrabold text-[#245B45] mt-1">{formatINR(totalEarned)}</div>
              </div>
              <div className="bg-[#FFF8EB] rounded-2xl p-4 border border-[#E7AE43]">
                <div className="text-xs font-bold text-[#8F6111]">{t('payments:summary.pendingAmount')}</div>
                <div className="text-2xl font-extrabold text-[#252525] mt-1">{formatINR(pendingBalance)}</div>
              </div>
            </div>

            {myTasks.some((tk) => tk.status === 'Rework Required') && (
              <div className="bg-amber-50 border-2 border-amber-400 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-start gap-2.5 text-xs">
                  <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-extrabold text-amber-950">{t('quality:reworkTitle')}</div>
                    <div className="text-amber-900 mt-0.5">
                      {isTa
                        ? `${myTasks.filter((tk) => tk.status === 'Rework Required').length} மறுவேலை பணிகள் தர சோதனையிலிருந்து ஒதுக்கப்பட்டுள்ளன.`
                        : `You have ${myTasks.filter((tk) => tk.status === 'Rework Required').length} rework task(s) assigned from QC inspection.`}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setArtisanNav('tasks')}
                  className="px-3.5 py-2 rounded-xl bg-amber-700 text-white text-xs font-bold cursor-pointer"
                >
                  {t('artisan:nav.tasks')}
                </button>
              </div>
            )}

            <div className="bg-white rounded-2xl p-5 border border-[#245B45]/10 space-y-3">
              <h2 className="text-base font-bold">{t('artisan:tasks.title')}</h2>
              {myTasks.length === 0 ? (
                <p className="text-xs text-[#252525]/60">{t('common:states.empty')}</p>
              ) : (
                myTasks.map((tk) => (
                  <div key={tk.id} className={`p-3.5 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs ${tk.isRework || tk.status === 'Rework Required' ? 'bg-amber-50 border border-amber-300' : 'bg-[#F8F6F0]'}`}>
                    <div className="flex items-center gap-3">
                      <ProductImage alt={tk.productName} className="w-12 h-12 rounded-xl shrink-0" />
                      <div>
                        <span className="font-extrabold text-[#245B45]">{tk.displayCode || tk.id} • {tk.batchCode || tk.batchId}</span> • <strong>{tk.productName}</strong>
                        <div className="text-[#252525]/70">
                          {t('artisan:tasks.completedQty')}: {tk.completedQty} / {tk.assignedQty} • {t('artisan:tasks.dueDate')}: {formatDate(tk.dueDate)}
                        </div>
                        {tk.reworkReason && <div className="text-rose-700 font-semibold mt-0.5">{tk.reworkReason}</div>}
                      </div>
                    </div>
                    <StatusBadge status={tk.status} />
                  </div>
                ))
              )}
            </div>
          </div>
        );

      case 'orders':
        return (
          <div className="space-y-4">
            <h1 className="text-2xl font-extrabold">{t('artisan:nav.orders')} ({myOrders.length})</h1>
            {myOrders.map((o) => (
              <div key={o.id} className="bg-white rounded-2xl p-4 border border-[#245B45]/10 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-3">
                  <ProductImage alt={o.productName} className="w-12 h-12 rounded-xl shrink-0" />
                  <div>
                    <div className="font-extrabold text-[#245B45]">{o.displayCode || o.id} • {o.customerName}</div>
                    <div className="font-bold text-sm text-[#252525]">{o.quantity}× {o.productName}</div>
                    <div className="text-[#252525]/65">{t('artisan:tasks.dueDate')}: {formatDate(o.expectedDelivery)}</div>
                  </div>
                </div>
                <div className="text-right space-y-1">
                  <div className="font-extrabold text-[#245B45]">{formatINR(o.totalAmount)}</div>
                  <StatusBadge status={o.status} />
                </div>
              </div>
            ))}
          </div>
        );

      case 'mrp':
      case 'suppliers':
      case 'comparison':
      case 'procurement':
        return <ProcurementView section={artisanNav} onNavigateSection={setArtisanNav} />;

      case 'inventory':
        return <InventoryView onProcureMaterial={() => setArtisanNav('comparison')} />;

      case 'tasks':
        return (
          <div className="space-y-4">
            <h1 className="text-2xl font-extrabold">{t('artisan:tasks.title')}</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {myTasks.map((tk) => {
                const isRework = tk.isRework || tk.status === 'Rework Required';
                const isAwaitingQc = tk.status === 'Pending Quality Inspection' || tk.status === 'Quality Review' || tk.status === 'Submitted For Qc';
                const isClosed = tk.status === 'Completed' || tk.status === 'Quality Approved' || tk.status === 'Qc Approved';
                return (
                  <div
                    key={tk.id}
                    className={`rounded-2xl p-5 border space-y-3 text-xs ${
                      isRework ? 'bg-amber-50/70 border-amber-400' : 'bg-white border-[#245B45]/10'
                    }`}
                  >
                    <div className="flex justify-between items-center gap-2">
                      <span className="font-extrabold text-[#245B45]">{tk.displayCode || tk.id} • {tk.batchCode || tk.batchId}</span>
                      <StatusBadge status={tk.status} />
                    </div>
                    <div className="flex items-center gap-3">
                      <ProductImage alt={tk.productName} className="w-14 h-14 rounded-xl shrink-0" />
                      <div>
                        <div className="font-bold text-sm text-[#252525]">{tk.productName}</div>
                        <div className="text-[#252525]/70">
                          {t('artisan:tasks.assignedQty')}: <strong>{tk.assignedQty}</strong> • {t('artisan:tasks.completedQty')}: <strong>{tk.completedQty}</strong> • <strong className="text-[#245B45]">{formatINR(tk.ratePerUnit)}</strong>
                        </div>
                      </div>
                    </div>

                    {!isClosed && (
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <input
                          type="number"
                          min="0"
                          max={tk.assignedQty}
                          value={tk.completedQty}
                          onChange={(e) =>
                            updateArtisanTask(tk.id, {
                              completedQty: Math.min(tk.assignedQty, Math.max(0, Number(e.target.value) || 0)),
                            })
                          }
                          className="w-24 px-2.5 py-1.5 rounded-lg bg-[#F8F6F0] border border-[#245B45]/20 font-bold"
                        />
                        {isAwaitingQc ? (
                          <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-purple-100 text-purple-900 font-bold">
                            <ShieldCheck className="w-3.5 h-3.5" /> {t('common:status.SUBMITTED_FOR_QC')}
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() =>
                              updateArtisanTask(tk.id, {
                                status: 'Pending Quality Inspection',
                                completedQty: tk.completedQty > 0 ? tk.completedQty : tk.assignedQty,
                              })
                            }
                            className="px-3.5 py-1.5 rounded-lg bg-[#245B45] hover:bg-[#1b4635] text-white font-bold cursor-pointer"
                          >
                            {t('artisan:tasks.submitForQc')}
                          </button>
                        )}
                      </div>
                    )}

                    {isClosed && (
                      <div className="inline-flex items-center gap-1.5 text-emerald-700 font-bold">
                        <CheckCircle2 className="w-3.5 h-3.5" /> {t('common:status.QC_APPROVED')}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        );

      case 'workHistory':
        return (
          <div className="space-y-4">
            <h1 className="text-2xl font-extrabold">{t('artisan:nav.workHistory')}</h1>
            {myQc.length === 0 ? (
              <div className="bg-white rounded-2xl p-6 border border-[#245B45]/10 text-xs text-[#252525]/65">
                {t('common:states.empty')}
              </div>
            ) : (
              myQc.map((q) => (
                <div key={q.id} className="bg-white rounded-2xl p-4 border border-[#245B45]/10 space-y-2 text-xs">
                  <div className="flex flex-wrap justify-between items-start gap-2">
                    <div className="flex items-center gap-3">
                      <ProductImage alt={q.productName} className="w-12 h-12 rounded-xl shrink-0" />
                      <div>
                        <span className="font-extrabold text-[#245B45]">{q.displayCode || q.id} • {q.batchCode || q.batchId} • {q.productName}</span>
                        <div className="mt-1">
                          {t('quality:columns.submitted')}: <strong>{q.submittedQty}</strong> • {t('quality:columns.passed')}:{' '}
                          <strong className="text-emerald-700">{q.passedQty}</strong> • {t('quality:columns.rejected')}:{' '}
                          <strong className="text-rose-700">{q.rejectedQty}</strong>
                        </div>
                      </div>
                    </div>
                    <StatusBadge status={q.status} />
                  </div>
                  {q.remarks && (
                    <div className="text-[#252525]/75 bg-[#F8F6F0] rounded-lg px-3 py-2">
                      <strong>{t('quality:columns.remarks')}:</strong> {q.remarks}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        );

      case 'attendance':
        return (
          <div className="space-y-4 max-w-2xl">
            <h1 className="text-2xl font-extrabold">{t('artisan:attendance.title')}</h1>
            <div className="bg-white rounded-2xl p-5 border border-[#245B45]/10 space-y-3 text-xs">
              <div className="flex flex-wrap justify-between items-center gap-2">
                <span className="font-bold">{new Date().toISOString().slice(0, 10)}</span>
                <div className="flex gap-2">
                  {[
                    { code: 'Present', label: t('common:status.PRESENT') },
                    { code: 'Half-Day', label: t('common:status.HALF_DAY') },
                    { code: 'Leave', label: t('common:status.LEAVE') },
                  ].map((st) => (
                    <button
                      key={st.code}
                      type="button"
                      onClick={() => markAttendance({ artisanId: currentArtisan.id, date: new Date().toISOString().slice(0, 10), status: st.code })}
                      className="px-3 py-1.5 rounded-lg bg-[#245B45] text-white font-bold cursor-pointer"
                    >
                      {st.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-2 pt-2">
                {myAttendance.map((a) => (
                  <div key={a.id} className="p-2.5 rounded-xl bg-[#F8F6F0] flex justify-between">
                    <span className="font-semibold">{formatDate(a.date)}</span>
                    <StatusBadge status={a.status} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      case 'payments':
        return (
          <div className="space-y-5">
            <div>
              <h1 className="text-2xl font-extrabold">{t('artisan:nav.payments')}</h1>
              <p className="text-xs text-[#252525]/65">{t('payments:subtitle')}</p>
            </div>
            <div className="space-y-3">
              {myPayments.map((p) => (
                <div key={p.id} className="bg-white rounded-2xl p-4 border border-[#245B45]/10 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div>
                    <div className="font-extrabold text-[#245B45]">
                      {p.displayCode || p.id} {p.batchId ? `• ${p.batchId}` : ''} • {p.paymentMethod}
                    </div>
                    <div className="font-semibold text-[#252525] mt-0.5">{p.workCompletedLabel}</div>
                    <div className="text-[#252525]/65 mt-0.5">
                      {t('payments:columns.acceptedQty')}: <strong className="text-emerald-700">{p.acceptedQty}</strong> • {t('payments:columns.paid')}: {formatINR(p.paidAmount)}
                    </div>
                  </div>
                  <div className="text-right space-y-1">
                    <div className="text-base font-extrabold text-[#245B45]">{formatINR(p.grossEarnings)}</div>
                    <StatusBadge status={p.status} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      case 'digitalStore':
        return (
          <div className="space-y-10">
            <MyDigitalStoreView />
            <SellerQrStoreView />
            <SellerExhibitionsView />
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <PortalShell
      portalSubtitle={t('artisan:portalSubtitle')}
      navItems={navItems}
      activeNav={artisanNav}
      onSelectNav={setArtisanNav}
      sidebarHeaderExtra={
        <div className="p-3 rounded-xl bg-white/10 border border-white/10 space-y-1">
          <div className="flex items-center gap-2">
            <ProfileImage profile={currentArtisan} role="ARTISAN" className="w-9 h-9 rounded-xl shrink-0" />
            <div className="min-w-0">
              <div className="text-xs font-bold truncate">{currentArtisan.name}</div>
              <div className="text-[10px] text-[#E7AE43] truncate">{currentArtisan.businessName}</div>
            </div>
          </div>
          {currentArtisan.village && (
            <div className="text-[10px] text-[#FFF8EB]/70 truncate">
              {currentArtisan.village} • {currentArtisan.groupName}
            </div>
          )}
        </div>
      }
    >
      {renderContent()}
    </PortalShell>
  );
}
