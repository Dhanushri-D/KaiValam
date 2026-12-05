import React, { useState } from 'react';
import {
  Plus,
  Edit2,
  MapPin,
  Phone,
  CalendarCheck,
  IndianRupee,
  FileText,
  CheckCircle2,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useErp } from '../../context/ErpContext';
import { formatINR, formatDate } from '../../utils/format';
import { ProfileImage } from '../../components/AppImages';
import { StatusBadge } from '../../components/StatusBadge';
import { Modal } from '../../components/Modal';

export function ArtisanHrPaymentsView({ section = 'artisans' }) {
  const { t } = useTranslation(['payments', 'admin', 'common']);
  const {
    state,
    saveArtisan,
    markAttendance,
    createPaymentRecord,
    recordPaymentPayout,
    globalSearch,
  } = useErp();

  const [artModalOpen, setArtModalOpen] = useState(false);
  const [editingArt, setEditingArt] = useState(null);
  const [attDate, setAttDate] = useState('2026-12-04');
  const [payModalOpen, setPayModalOpen] = useState(false);
  const [payoutModal, setPayoutModal] = useState(null);
  const [statementPay, setStatementPay] = useState(null);

  const [artForm, setArtForm] = useState({
    name: '',
    businessName: '',
    village: '',
    mobile: '+91 ',
    craftSpecialization: '',
    groupName: 'Coimbatore Women Makers Group',
    paymentMethod: 'Piece-Rate',
    pieceRateDefault: 25,
    dailyWage: 400,
    activeStatus: 'Active',
  });

  const [payForm, setPayForm] = useState({
    artisanId: state.artisans[0]?.id || 'ART-01',
    paymentMethod: 'Piece-Rate',
    acceptedQty: 40,
    rate: 20,
    advances: 0,
    deductions: 0,
    workCompletedLabel: '',
  });

  const [payoutInput, setPayoutInput] = useState({ payAmount: 500, addAdvance: 0 });

  const q = globalSearch.toLowerCase().trim();
  const filteredArtisans = state.artisans.filter(
    (a) =>
      !q ||
      a.name.toLowerCase().includes(q) ||
      a.village.toLowerCase().includes(q) ||
      a.craftSpecialization.toLowerCase().includes(q)
  );

  const openAddArt = () => {
    setEditingArt(null);
    setArtForm({
      name: '',
      businessName: '',
      village: 'Coimbatore',
      mobile: '+91 98422 ',
      craftSpecialization: 'Thread Bangles',
      groupName: 'Coimbatore Women Makers Group',
      paymentMethod: 'Piece-Rate',
      pieceRateDefault: 25,
      dailyWage: 400,
      activeStatus: 'Active',
    });
    setArtModalOpen(true);
  };

  const openEditArt = (a) => {
    setEditingArt(a);
    setArtForm({
      name: a.name,
      businessName: a.businessName,
      village: a.village,
      mobile: a.mobile,
      craftSpecialization: a.craftSpecialization,
      groupName: a.groupName,
      paymentMethod: a.paymentMethod,
      pieceRateDefault: a.pieceRateDefault,
      dailyWage: a.dailyWage,
      activeStatus: a.activeStatus,
    });
    setArtModalOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* SECTION 1: ARTISAN DIRECTORY */}
      {section === 'artisans' && (
        <>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-extrabold text-[#252525]">{t('admin:artisans.title')} ({filteredArtisans.length})</h1>
              <p className="text-sm text-[#252525]/65">
                Manage artisan profiles, village groups, specializations, and payment methods
              </p>
            </div>
            <button type="button" onClick={openAddArt} className="px-4 py-2.5 rounded-xl bg-[#245B45] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer self-start">
              <Plus className="w-4 h-4" /> Add Artisan
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {filteredArtisans.map((a, idx) => (
              <div key={a.id} className="bg-white rounded-2xl p-5 border border-[#245B45]/10 shadow-xs space-y-3 text-xs">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <ProfileImage profile={a} role="ARTISAN" className="w-12 h-12 rounded-2xl shrink-0" />
                    <div>
                      <span className="text-[10px] font-bold text-[#245B45] bg-[#FFF8EB] px-2 py-0.5 rounded-md border border-[#E7AE43]/40">
                        {a.id}
                      </span>
                      <h2 className="text-base font-extrabold text-[#252525] mt-1">{a.name}</h2>
                      <div className="text-[#252525]/65">{a.businessName}</div>
                    </div>
                  </div>
                  <StatusBadge status={a.activeStatus} />
                </div>

                <div className="space-y-1 text-[#252525]/75">
                  <div><strong>Specialization:</strong> {a.craftSpecialization}</div>
                  <div><strong>Group:</strong> {a.groupName}</div>
                  <div className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-[#245B45]" /> {a.village} • <Phone className="w-3.5 h-3.5 text-[#245B45]" /> {a.mobile}</div>
                </div>

                <div className="p-3 rounded-xl bg-[#F8F6F0] flex items-center justify-between">
                  <div>
                    <div className="text-[10px] uppercase text-[#252525]/60">Payment Method</div>
                    <div className="font-bold text-[#245B45]">{a.paymentMethod}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-[10px] uppercase text-[#252525]/60">Joined</div>
                    <div className="font-semibold">{formatDate(a.joiningDate)}</div>
                  </div>
                </div>

                <div className="flex justify-end">
                  <button type="button" onClick={() => openEditArt(a)} className="px-3 py-1.5 rounded-lg bg-[#FFF8EB] border border-[#E7AE43]/50 font-bold text-[#245B45] flex items-center gap-1 cursor-pointer">
                    <Edit2 className="w-3.5 h-3.5" /> Edit Profile
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* SECTION 2: ATTENDANCE MANAGEMENT */}
      {section === 'attendance' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-extrabold text-[#252525]">{t('admin:nav.attendance')}</h1>
              <p className="text-sm text-[#252525]/65">
                Mark daily attendance (Present, Absent, Half-Day, Leave) — connects directly to Daily Wage calculations
              </p>
            </div>
            <div className="flex items-center gap-2 bg-white px-3.5 py-2 rounded-xl border border-[#245B45]/15 text-xs">
              <CalendarCheck className="w-4 h-4 text-[#245B45]" />
              <label htmlFor="att-dt" className="font-bold">Date:</label>
              <input id="att-dt" type="date" value={attDate} onChange={(e) => setAttDate(e.target.value)} className="font-bold text-[#245B45]" />
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-[#245B45]/10 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#FFF8EB] border-b border-[#245B45]/10">
                  <tr>
                    <th className="py-3.5 px-4 font-bold">Artisan</th>
                    <th className="py-3.5 px-4 font-bold">Village & Group</th>
                    <th className="py-3.5 px-4 font-bold">Monthly Attendance %</th>
                    <th className="py-3.5 px-4 font-bold">Status on {formatDate(attDate)}</th>
                    <th className="py-3.5 px-4 font-bold">Mark Attendance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {state.artisans.map((art, idx) => {
                    const rec = state.attendance.find((a) => a.artisanId === art.id && a.date === attDate);
                    const allLogs = state.attendance.filter((a) => a.artisanId === art.id);
                    const presentUnits = allLogs.reduce(
                      (s, l) => s + (l.status === 'Present' ? 1 : l.status === 'Half-Day' ? 0.5 : 0),
                      0
                    );
                    const pct = allLogs.length ? Math.round((presentUnits / allLogs.length) * 100) : 100;

                    return (
                      <tr key={art.id} className="hover:bg-[#F8F6F0]/60">
                        <td className="py-3.5 px-4 flex items-center gap-2.5">
                          <ProfileImage profile={art} role="ARTISAN" className="w-9 h-9 rounded-full shrink-0" />
                          <div>
                            <div className="font-bold text-[#252525]">{art.name}</div>
                            <div className="text-[11px] text-[#252525]/60">{art.id}</div>
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <div>{art.village}</div>
                          <div className="text-[11px] text-[#252525]/60">{art.groupName}</div>
                        </td>
                        <td className="py-3.5 px-4 font-extrabold text-[#245B45]">{pct}% ({presentUnits}/{allLogs.length}d)</td>
                        <td className="py-3.5 px-4">
                          <StatusBadge status={rec?.status || 'Not Marked'} />
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex flex-wrap gap-1.5">
                            {['Present', 'Half-Day', 'Absent', 'Leave'].map((st) => (
                              <button
                                key={st}
                                type="button"
                                onClick={() => markAttendance({ artisanId: art.id, date: attDate, status: st })}
                                className={`px-2.5 py-1 rounded-lg font-bold cursor-pointer border ${
                                  rec?.status === st
                                    ? 'bg-[#245B45] text-white border-[#245B45]'
                                    : 'bg-[#F8F6F0] border-[#245B45]/15 hover:bg-[#FFF8EB]'
                                }`}
                              >
                                {st}
                              </button>
                            ))}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 3: TRANSPARENT ARTISAN PAYMENT MANAGEMENT */}
      {section === 'payments' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-extrabold text-[#252525]">{t('payments:title')}</h1>
              <p className="text-sm text-[#252525]/65">{t('payments:subtitle')}</p>
            </div>
            <button type="button" onClick={() => setPayModalOpen(true)} className="px-4 py-2.5 rounded-xl bg-[#245B45] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer self-start">
              <Plus className="w-4 h-4" /> Calculate New Payment
            </button>
          </div>

          <div className="bg-[#FFF8EB] rounded-2xl p-4 border border-[#E7AE43] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-extrabold text-[#8F6111]">
                QC-Verified Piece-Rate Batch Summary (Accepted Units Only)
              </h2>
              <span className="text-[11px] font-semibold text-[#8F6111]">
                Initial Accepted + Rework Accepted • Rejected units excluded
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
              {Object.values(
                state.payments
                  .filter((p) => p.batchId)
                  .reduce((acc, p) => {
                    const key = `${p.batchId}-${p.artisanId}`;
                    if (!acc[key]) {
                      acc[key] = {
                        batchId: p.batchId,
                        artisanName: p.artisanName,
                        rate: p.rate,
                        acceptedQty: 0,
                        rejectedQty: 0,
                        grossEarnings: 0,
                        paidAmount: 0,
                      };
                    }
                    acc[key].acceptedQty += Number(p.acceptedQty) || 0;
                    acc[key].rejectedQty += Number(p.rejectedQty) || 0;
                    acc[key].grossEarnings += Number(p.grossEarnings) || 0;
                    acc[key].paidAmount += Number(p.paidAmount) || 0;
                    return acc;
                  }, {})
              ).map((b) => (
                <div key={`${b.batchId}-${b.artisanName}`} className="bg-white rounded-xl p-3 border border-[#E7AE43]/40 flex justify-between items-center gap-2">
                  <div>
                    <div className="font-extrabold text-[#245B45]">{b.batchId} • {b.artisanName}</div>
                    <div className="text-[#252525]/75">
                      Accepted: <strong className="text-emerald-700">{b.acceptedQty}</strong> × {formatINR(b.rate)}
                      {b.rejectedQty > 0 && <span className="text-rose-700 ml-1">({b.rejectedQty} rej.)</span>}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-extrabold text-[#245B45]">{formatINR(b.grossEarnings)}</div>
                    <div className="text-[11px] text-[#252525]/60">Paid {formatINR(b.paidAmount)}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-[#245B45]/10 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#FFF8EB] border-b border-[#245B45]/10">
                  <tr>
                    <th className="py-3.5 px-4 font-bold">Pay ID / Batch</th>
                    <th className="py-3.5 px-4 font-bold">Artisan & Method</th>
                    <th className="py-3.5 px-4 font-bold">Accepted Work / Rejected Excl.</th>
                    <th className="py-3.5 px-4 font-bold">Gross</th>
                    <th className="py-3.5 px-4 font-bold">Advances / Ded.</th>
                    <th className="py-3.5 px-4 font-bold">Paid</th>
                    <th className="py-3.5 px-4 font-bold">Pending Balance</th>
                    <th className="py-3.5 px-4 font-bold">Status & Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {state.payments.map((p) => {
                    const netBalance = Math.max(0, p.grossEarnings - p.advances - p.deductions - p.paidAmount);
                    return (
                      <tr key={p.id} className="hover:bg-[#F8F6F0]/60">
                        <td className="py-3.5 px-4">
                          <div className="font-extrabold text-[#245B45]">{p.id}</div>
                          {(p.batchId || p.inspectionId) && (
                            <div className="text-[11px] text-[#252525]/60">
                              {[p.batchId, p.inspectionId].filter(Boolean).join(' • ')}
                            </div>
                          )}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-bold text-[#252525]">{p.artisanName}</div>
                          <div className="text-[11px] text-[#252525]/60">{p.paymentMethod} • {formatINR(p.rate)}/unit</div>
                        </td>
                        <td className="py-3.5 px-4 max-w-[230px]">
                          <div>{p.workCompletedLabel}</div>
                          {p.rejectedQty > 0 && (
                            <div className="text-[11px] text-rose-700 font-semibold">
                              {p.rejectedQty} rejected units excluded
                            </div>
                          )}
                        </td>
                        <td className="py-3.5 px-4 font-bold">{formatINR(p.grossEarnings)}</td>
                        <td className="py-3.5 px-4 text-amber-800">{formatINR(p.advances + p.deductions)}</td>
                        <td className="py-3.5 px-4 text-emerald-700 font-bold">{formatINR(p.paidAmount)}</td>
                        <td className="py-3.5 px-4 text-sm font-extrabold text-[#245B45]">{formatINR(netBalance)}</td>
                        <td className="py-3.5 px-4">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <StatusBadge status={p.status} />
                            {netBalance > 0 && (
                              <button
                                type="button"
                                onClick={() => {
                                  setPayoutModal(p);
                                  setPayoutInput({ payAmount: netBalance, addAdvance: 0 });
                                }}
                                className="px-2.5 py-1 rounded-lg bg-[#245B45] text-white font-bold cursor-pointer"
                              >
                                Record Payout
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => setStatementPay(p)}
                              className="px-2.5 py-1 rounded-lg bg-[#F8F6F0] font-semibold flex items-center gap-1 cursor-pointer"
                            >
                              <FileText className="w-3 h-3" /> Statement
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Add/Edit Artisan Modal */}
      <Modal open={artModalOpen} onClose={() => setArtModalOpen(false)} title={editingArt ? `Edit Artisan • ${editingArt.name}` : 'Add New Artisan'}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            saveArtisan({
              ...(editingArt || {}),
              ...artForm,
              pieceRateDefault: Number(artForm.pieceRateDefault) || 20,
              dailyWage: Number(artForm.dailyWage) || 400,
            });
            setArtModalOpen(false);
          }}
          className="space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div><label htmlFor="ar-n" className="block text-xs font-bold mb-1">Artisan Name *</label><input id="ar-n" required value={artForm.name} onChange={(e) => setArtForm({ ...artForm, name: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-white border border-[#245B45]/20 text-sm" /></div>
            <div><label htmlFor="ar-b" className="block text-xs font-bold mb-1">Business / Studio Name *</label><input id="ar-b" required value={artForm.businessName} onChange={(e) => setArtForm({ ...artForm, businessName: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-white border border-[#245B45]/20 text-sm" /></div>
            <div><label htmlFor="ar-v" className="block text-xs font-bold mb-1">Village / City *</label><input id="ar-v" required value={artForm.village} onChange={(e) => setArtForm({ ...artForm, village: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-white border border-[#245B45]/20 text-sm" /></div>
            <div><label htmlFor="ar-m" className="block text-xs font-bold mb-1">Contact Mobile *</label><input id="ar-m" required value={artForm.mobile} onChange={(e) => setArtForm({ ...artForm, mobile: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-white border border-[#245B45]/20 text-sm" /></div>
            <div><label htmlFor="ar-s" className="block text-xs font-bold mb-1">Craft Specialization *</label><input id="ar-s" required value={artForm.craftSpecialization} onChange={(e) => setArtForm({ ...artForm, craftSpecialization: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-white border border-[#245B45]/20 text-sm" /></div>
            <div>
              <label htmlFor="ar-pm" className="block text-xs font-bold mb-1">Payment Method</label>
              <select id="ar-pm" value={artForm.paymentMethod} onChange={(e) => setArtForm({ ...artForm, paymentMethod: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-white border border-[#245B45]/20 text-sm">
                <option value="Piece-Rate">Piece-Rate</option>
                <option value="Daily Wage">Daily Wage</option>
                <option value="Task-Based">Task-Based</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setArtModalOpen(false)} className="px-4 py-2 rounded-xl border border-[#245B45]/20 text-xs font-semibold cursor-pointer">Cancel</button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-[#245B45] text-white text-xs font-bold cursor-pointer">Save Artisan</button>
          </div>
        </form>
      </Modal>

      {/* Calculate Payment Modal */}
      <Modal open={payModalOpen} onClose={() => setPayModalOpen(false)} title="Calculate Artisan Payment">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            createPaymentRecord(payForm);
            setPayModalOpen(false);
          }}
          className="space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="cp-a" className="block text-xs font-bold mb-1">Artisan</label>
              <select
                id="cp-a"
                value={payForm.artisanId}
                onChange={(e) => {
                  const art = state.artisans.find((a) => a.id === e.target.value);
                  setPayForm((prev) => ({
                    ...prev,
                    artisanId: e.target.value,
                    paymentMethod: art?.paymentMethod || 'Piece-Rate',
                    rate: art?.paymentMethod === 'Daily Wage' ? art.dailyWage : art?.pieceRateDefault || 20,
                  }));
                }}
                className="w-full px-3 py-2 rounded-xl bg-white border border-[#245B45]/20 text-sm"
              >
                {state.artisans.map((a) => <option key={a.id} value={a.id}>{a.name} ({a.paymentMethod})</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="cp-m" className="block text-xs font-bold mb-1">Method</label>
              <select id="cp-m" value={payForm.paymentMethod} onChange={(e) => setPayForm({ ...payForm, paymentMethod: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-white border border-[#245B45]/20 text-sm">
                <option value="Piece-Rate">Piece-Rate (Accepted Qty × Rate)</option>
                <option value="Daily Wage">Daily Wage (Present Days × Wage)</option>
                <option value="Task-Based">Task-Based</option>
              </select>
            </div>
            <div><label htmlFor="cp-q" className="block text-xs font-bold mb-1">Accepted Qty / Present Days</label><input id="cp-q" type="number" min="0" value={payForm.acceptedQty} onChange={(e) => setPayForm({ ...payForm, acceptedQty: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-white border border-[#245B45]/20 text-sm" /></div>
            <div><label htmlFor="cp-r" className="block text-xs font-bold mb-1">Rate (₹)</label><input id="cp-r" type="number" min="0" value={payForm.rate} onChange={(e) => setPayForm({ ...payForm, rate: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-white border border-[#245B45]/20 text-sm" /></div>
            <div><label htmlFor="cp-av" className="block text-xs font-bold mb-1">Advance Paid (₹)</label><input id="cp-av" type="number" min="0" value={payForm.advances} onChange={(e) => setPayForm({ ...payForm, advances: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-white border border-[#245B45]/20 text-sm" /></div>
            <div><label htmlFor="cp-d" className="block text-xs font-bold mb-1">Deductions (₹)</label><input id="cp-d" type="number" min="0" value={payForm.deductions} onChange={(e) => setPayForm({ ...payForm, deductions: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-white border border-[#245B45]/20 text-sm" /></div>
          </div>
          <div className="p-3 rounded-xl bg-white border border-[#245B45]/15 flex justify-between font-bold text-sm">
            <span>Net Payable</span>
            <span className="text-[#245B45]">
              {formatINR(
                Math.max(
                  0,
                  (Number(payForm.acceptedQty) || 0) * (Number(payForm.rate) || 0) -
                    (Number(payForm.advances) || 0) -
                    (Number(payForm.deductions) || 0)
                )
              )}
            </span>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setPayModalOpen(false)} className="px-4 py-2 rounded-xl border border-[#245B45]/20 text-xs font-semibold cursor-pointer">Cancel</button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-[#245B45] text-white text-xs font-bold cursor-pointer">Generate Payment</button>
          </div>
        </form>
      </Modal>

      {/* Record Payout Modal */}
      <Modal open={!!payoutModal} onClose={() => setPayoutModal(null)} title={`Record Payout • ${payoutModal?.artisanName || ''}`}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!payoutModal) return;
            recordPaymentPayout({ paymentId: payoutModal.id, ...payoutInput });
            setPayoutModal(null);
          }}
          className="space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div><label htmlFor="rp-p" className="block text-xs font-bold mb-1">Payout Amount (₹)</label><input id="rp-p" type="number" min="0" value={payoutInput.payAmount} onChange={(e) => setPayoutInput({ ...payoutInput, payAmount: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-white border border-[#245B45]/20 text-sm font-bold" /></div>
            <div><label htmlFor="rp-a" className="block text-xs font-bold mb-1">Record Additional Advance (₹)</label><input id="rp-a" type="number" min="0" value={payoutInput.addAdvance} onChange={(e) => setPayoutInput({ ...payoutInput, addAdvance: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-white border border-[#245B45]/20 text-sm" /></div>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setPayoutModal(null)} className="px-4 py-2 rounded-xl border border-[#245B45]/20 text-xs font-semibold cursor-pointer">Cancel</button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-[#245B45] text-white text-xs font-bold flex items-center gap-1 cursor-pointer">
              <CheckCircle2 className="w-4 h-4" /> Confirm Payout
            </button>
          </div>
        </form>
      </Modal>

      {/* Payment Statement Modal */}
      <Modal open={!!statementPay} onClose={() => setStatementPay(null)} title={`Artisan Payment Statement • ${statementPay?.id || ''}`}>
        {statementPay && (
          <div className="bg-white rounded-2xl p-5 border border-[#245B45]/15 space-y-3 text-xs">
            <div className="flex justify-between items-center border-b border-stone-100 pb-3">
              <div>
                <div className="text-base font-extrabold text-[#252525]">{statementPay.artisanName}</div>
                <div className="text-[#252525]/65">{statementPay.paymentMethod} • Date: {formatDate(statementPay.date)}</div>
              </div>
              <StatusBadge status={statementPay.status} />
            </div>
            <div className="space-y-1.5">
              <div className="flex justify-between"><span>Work Basis</span><strong>{statementPay.workCompletedLabel}</strong></div>
              <div className="flex justify-between"><span>Accepted Qty × Rate</span><strong>{statementPay.acceptedQty} × {formatINR(statementPay.rate)}</strong></div>
              <div className="flex justify-between"><span>Gross Earnings</span><strong>{formatINR(statementPay.grossEarnings)}</strong></div>
              <div className="flex justify-between text-amber-800"><span>Less Advances & Deductions</span><strong>-{formatINR(statementPay.advances + statementPay.deductions)}</strong></div>
              <div className="flex justify-between text-emerald-700"><span>Already Paid</span><strong>-{formatINR(statementPay.paidAmount)}</strong></div>
              <div className="flex justify-between text-base font-extrabold text-[#245B45] pt-2 border-t border-stone-100">
                <span>Balance Due</span>
                <span>{formatINR(Math.max(0, statementPay.grossEarnings - statementPay.advances - statementPay.deductions - statementPay.paidAmount))}</span>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
