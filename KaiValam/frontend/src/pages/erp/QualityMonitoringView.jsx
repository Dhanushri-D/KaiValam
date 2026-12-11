import React, { useState, useMemo } from 'react';
import {
  ShieldCheck,
  CheckCircle2,
  Upload,
  BarChart3,
  Sparkles,
  Plus,
  Trash2,
  AlertTriangle,
  RotateCcw,
  Info,
  Filter,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useErp } from '../../context/ErpContext';
import { resolveBackendAssetUrl } from '../../api/client';
import { DEFECT_CATEGORIES, formatDate, readFileAsDataUrl } from '../../utils/format';
import { StatusBadge } from '../../components/StatusBadge';
import { ClusterBarChart } from '../../components/Charts';

export function QualityMonitoringView() {
  const { state, submitQualityInspection } = useErp();
  const { t } = useTranslation(['quality', 'common']);

  const [activeTab, setActiveTab] = useState('inspect'); // 'inspect' | 'analytics'
  const [historyFilter, setHistoryFilter] = useState('All');

  const pendingQueue = state.qualityInspections.filter(
    (q) => q.status === 'Pending Inspection'
  );
  const activeReworkTasks = state.artisanTasks.filter(
    (t) => t.status === 'Rework Required'
  );
  const completedInspections = state.qualityInspections.filter(
    (q) => q.status !== 'Pending Inspection'
  );

  const [selectedQcId, setSelectedQcId] = useState(pendingQueue[0]?.id || '');
  const activeInspection =
    pendingQueue.find((q) => q.id === selectedQcId) || pendingQueue[0] || null;

  const [inspectedQty, setInspectedQty] = useState(activeInspection?.submittedQty || 0);
  const [passedQty, setPassedQty] = useState(activeInspection?.submittedQty || 0);
  const [rejectedQty, setRejectedQty] = useState(0);
  const [inspectionDate, setInspectionDate] = useState(new Date().toISOString().slice(0, 10));
  const [remarks, setRemarks] = useState('');
  const [referenceImages, setReferenceImages] = useState([]);
  const [failAction, setFailAction] = useState('Rework Required');
  const [reworkArtisanId, setReworkArtisanId] = useState('');
  const [defects, setDefects] = useState([
    { category: 'Loose Thread Wrapping', qty: 0, description: '' },
  ]);
  const [validationError, setValidationError] = useState('');

  const selectPending = (q) => {
    setSelectedQcId(q.id);
    setInspectedQty(q.submittedQty);
    setPassedQty(q.submittedQty);
    setRejectedQty(0);
    setInspectionDate(new Date().toISOString().slice(0, 10));
    setRemarks('');
    setReferenceImages([]);
    setFailAction('Rework Required');
    setReworkArtisanId(q.artisanId || '');
    setDefects([{ category: 'Loose Thread Wrapping', qty: 0, description: '' }]);
    setValidationError('');
  };

  // Keep form synced when queue changes
  React.useEffect(() => {
    if (activeInspection && activeInspection.id !== selectedQcId) {
      selectPending(activeInspection);
    } else if (activeInspection && inspectedQty === 0 && activeInspection.submittedQty > 0) {
      selectPending(activeInspection);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeInspection?.id]);

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    const urls = await Promise.all(files.map((f) => readFileAsDataUrl(f)));
    setReferenceImages((prev) => [...prev, ...urls]);
  };

  const addDefectRow = () => {
    setDefects((prev) => [...prev, { category: DEFECT_CATEGORIES[0], qty: 1, description: '' }]);
  };

  const updateDefectRow = (idx, patch) => {
    setDefects((prev) => prev.map((d, i) => (i === idx ? { ...d, ...patch } : d)));
  };

  const removeDefectRow = (idx) => {
    setDefects((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!activeInspection) return;

    const insp = Number(inspectedQty);
    const pass = Number(passedQty);
    const rej = Number(rejectedQty);
    const maxSub = activeInspection.submittedQty;

    if (Number.isNaN(insp) || Number.isNaN(pass) || Number.isNaN(rej)) {
      setValidationError('All quantity fields must be valid numbers.');
      return;
    }
    if (insp <= 0 || pass < 0 || rej < 0) {
      setValidationError('Quantities must be non-negative and Inspected Quantity must be greater than 0.');
      return;
    }
    if (insp > maxSub) {
      setValidationError(`Quantity Inspected (${insp}) cannot exceed Submitted Quantity (${maxSub}).`);
      return;
    }
    if (pass + rej !== insp) {
      setValidationError(`Passed Quantity (${pass}) + Rejected Quantity (${rej}) must equal Quantity Inspected (${insp}).`);
      return;
    }

    const cleanDefects =
      rej > 0
        ? defects
            .filter((d) => Number(d.qty) > 0 || d.description.trim() || defects.length === 1)
            .map((d) => ({
              category: d.category,
              qty: Number(d.qty) || rej,
              description: d.description || 'Quality deviation noted during inspection',
            }))
        : [];

    if (rej > 0 && cleanDefects.length === 0 && !remarks.trim()) {
      setValidationError('Please select at least one Defect Category or enter Inspection Remarks for rejected units.');
      return;
    }

    setValidationError('');
    const ok = submitQualityInspection({
      inspectionId: activeInspection.id,
      batchId: activeInspection.batchId,
      taskId: activeInspection.taskId,
      inspectedQty: insp,
      passedQty: pass,
      rejectedQty: rej,
      defects: cleanDefects,
      remarks,
      referenceImages,
      inspectionDate,
      failAction,
      reworkArtisanId: reworkArtisanId || activeInspection.artisanId,
    });

    if (ok) {
      setRemarks('');
      setReferenceImages([]);
    }
  };

  // Dynamic Quality Analytics calculated from real state.qualityInspections
  const analytics = useMemo(() => {
    const totalSubmittedBatches = new Set(state.qualityInspections.map((q) => q.batchId)).size;
    const pendingCount = pendingQueue.length;
    const approvedBatches = completedInspections.filter(
      (q) => q.status === 'Quality Approved' || q.status === 'Passed'
    ).length;
    const rejectedBatches = completedInspections.filter((q) => q.status === 'Rejected').length;
    const reworkCount =
      activeReworkTasks.length ||
      completedInspections.filter((q) => q.status === 'Rework Required' || q.status === 'Partially Passed').length;

    const totalInspected = completedInspections.reduce((s, q) => s + (q.inspectedQty || 0), 0);
    const totalPassed = completedInspections.reduce((s, q) => s + (q.passedQty || 0), 0);
    const totalRejected = completedInspections.reduce((s, q) => s + (q.rejectedQty || 0), 0);
    const passPct = totalInspected ? ((totalPassed / totalInspected) * 100).toFixed(1) : '0.0';
    const rejectPct = totalInspected ? ((totalRejected / totalInspected) * 100).toFixed(1) : '0.0';

    const defectCounts = {};
    const productStats = {};
    const artisanStats = {};

    completedInspections.forEach((q) => {
      // Defects
      if (q.defects && q.defects.length > 0) {
        q.defects.forEach((d) => {
          defectCounts[d.category] = (defectCounts[d.category] || 0) + (Number(d.qty) || 1);
        });
      } else if (q.rejectedQty > 0 && q.defectCategory && q.defectCategory !== 'None') {
        defectCounts[q.defectCategory] = (defectCounts[q.defectCategory] || 0) + q.rejectedQty;
      }

      // Product-wise
      if (!productStats[q.productName]) {
        productStats[q.productName] = { name: q.productName, inspected: 0, passed: 0, rejected: 0 };
      }
      productStats[q.productName].inspected += q.inspectedQty;
      productStats[q.productName].passed += q.passedQty;
      productStats[q.productName].rejected += q.rejectedQty;

      // Artisan-wise
      if (!artisanStats[q.artisanName]) {
        artisanStats[q.artisanName] = { name: q.artisanName, inspected: 0, passed: 0, rejected: 0, reworks: 0 };
      }
      artisanStats[q.artisanName].inspected += q.inspectedQty;
      artisanStats[q.artisanName].passed += q.passedQty;
      artisanStats[q.artisanName].rejected += q.rejectedQty;
      if (q.rejectedQty > 0) artisanStats[q.artisanName].reworks += 1;
    });

    const topDefectEntry = Object.entries(defectCounts).sort((a, b) => b[1] - a[1])[0];
    const highestRejectProduct = Object.values(productStats)
      .map((p) => ({ ...p, rejectRate: p.inspected ? (p.rejected / p.inspected) * 100 : 0 }))
      .sort((a, b) => b.rejectRate - a.rejectRate)[0];

    const defectBars = Object.entries(defectCounts).map(([cat, qty]) => ({
      cluster: cat,
      completed: qty,
      target: Math.max(15, qty + 5),
    }));

    return {
      totalSubmittedBatches,
      pendingCount,
      approvedBatches,
      rejectedBatches,
      reworkCount,
      totalInspected,
      totalPassed,
      totalRejected,
      passPct,
      rejectPct,
      defectCounts,
      defectBars,
      productRows: Object.values(productStats),
      artisanRows: Object.values(artisanStats),
      topDefectEntry,
      highestRejectProduct,
    };
  }, [state.qualityInspections, pendingQueue.length, completedInspections, activeReworkTasks.length]);

  const filteredHistory = useMemo(() => {
    if (historyFilter === 'All') return completedInspections;
    return completedInspections.filter((q) => q.status === historyFilter);
  }, [completedInspections, historyFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#252525]">{t('quality:title')}</h1>
          <p className="text-sm text-[#252525]/65">{t('quality:subtitle')}</p>
        </div>

        <div className="flex items-center bg-white p-1 rounded-xl border border-[#245B45]/15 text-xs font-bold self-start">
          <button
            type="button"
            onClick={() => setActiveTab('inspect')}
            className={`px-4 py-2 rounded-lg cursor-pointer transition-colors ${
              activeTab === 'inspect' ? 'bg-[#245B45] text-[#FFF8EB]' : 'text-[#252525]/70'
            }`}
          >
            Inspection Workbench ({pendingQueue.length} Pending)
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('analytics')}
            className={`px-4 py-2 rounded-lg cursor-pointer transition-colors ${
              activeTab === 'analytics' ? 'bg-[#245B45] text-[#FFF8EB]' : 'text-[#252525]/70'
            }`}
          >
            Quality Analytics & History
          </button>
        </div>
      </div>

      {/* 7 Quality Dashboard Statistics (Calculated Dynamically) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-7 gap-3">
        {[
          { label: 'Batches Submitted', val: analytics.totalSubmittedBatches, tone: 'text-[#252525]' },
          { label: 'Pending Inspections', val: analytics.pendingCount, tone: 'text-purple-700' },
          { label: 'Approved Batches', val: analytics.approvedBatches, tone: 'text-emerald-700' },
          { label: 'Rejected Batches', val: analytics.rejectedBatches, tone: 'text-rose-700' },
          { label: 'Rework Tasks', val: analytics.reworkCount, tone: 'text-amber-700' },
          { label: 'Quality Pass %', val: `${analytics.passPct}%`, tone: 'text-[#245B45]' },
          { label: 'Rejection %', val: `${analytics.rejectPct}%`, tone: 'text-rose-700' },
        ].map((st) => (
          <div key={st.label} className="bg-white rounded-2xl p-3.5 border border-[#245B45]/10 shadow-xs">
            <div className="text-[11px] font-semibold text-[#252525]/65">{st.label}</div>
            <div className={`text-xl font-extrabold mt-1 ${st.tone}`}>{st.val}</div>
          </div>
        ))}
      </div>

      {/* AI-Powered Quality Assistance Panel (Simulated Prototype Output) */}
      <div className="bg-[#FFF8EB] border-2 border-[#E7AE43] rounded-2xl p-4 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-extrabold text-[#245B45]">
            <Sparkles className="w-4 h-4 text-[#E7AE43]" />
            AI-Powered Quality Assistant (Simulated Analysis of Inspection History)
          </div>
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white border border-[#E7AE43] text-[10px] font-bold text-[#8F6111]">
            <Info className="w-3 h-3" /> Simulated Prototype Output • Physical Admin Inspection Primary
          </span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div className="p-3 rounded-xl bg-white border border-[#E7AE43]/40">
            <div className="font-bold text-[#245B45]">Top Recurring Defect</div>
            <p className="text-[#252525]/80 mt-0.5">
              {analytics.topDefectEntry
                ? `Recent inspections show "${analytics.topDefectEntry[0]}" (${analytics.topDefectEntry[1]} units) as the most frequent defect. Add an in-process tightness & finish check before submission.`
                : 'No recurring defects detected across inspected batches.'}
            </p>
          </div>
          <div className="p-3 rounded-xl bg-white border border-[#E7AE43]/40">
            <div className="font-bold text-[#245B45]">Product Risk Spotlight</div>
            <p className="text-[#252525]/80 mt-0.5">
              {analytics.highestRejectProduct && analytics.highestRejectProduct.rejected > 0
                ? `"${analytics.highestRejectProduct.name}" currently has a ${analytics.highestRejectProduct.rejectRate.toFixed(
                    1
                  )}% rejection rate. Recommend closer pre-packaging edge inspection.`
                : 'All product lines currently maintain 100% pass rates.'}
            </p>
          </div>
          <div className="p-3 rounded-xl bg-white border border-[#E7AE43]/40">
            <div className="font-bold text-[#245B45]">Training & Rework Insight</div>
            <p className="text-[#252525]/80 mt-0.5">
              {activeReworkTasks.length > 0
                ? `${activeReworkTasks.length} active rework task(s) in queue. Rework resubmissions retain prior inspection audit history automatically.`
                : 'Rework turnaround is healthy; accepted rework quantities automatically unlock Piece-Rate earnings.'}
            </p>
          </div>
        </div>
      </div>

      {activeTab === 'inspect' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Automatic Pending Queue + Active Rework Tasks */}
          <div className="lg:col-span-4 space-y-5">
            <div className="bg-white rounded-2xl p-5 border border-[#245B45]/10 space-y-3">
              <h2 className="text-sm font-bold text-[#252525]">
                Automatic Pending Queue ({pendingQueue.length})
              </h2>
              {pendingQueue.length === 0 ? (
                <p className="text-xs text-[#252525]/65 p-4 rounded-xl bg-[#F8F6F0]">
                  No pending inspections! When an artisan marks a task Completed (or submits rework), it appears here automatically.
                </p>
              ) : (
                pendingQueue.map((q) => (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => selectPending(q)}
                    className={`w-full text-left p-3.5 rounded-xl border cursor-pointer transition-all ${
                      activeInspection?.id === q.id
                        ? 'bg-[#FFF8EB] border-[#245B45] shadow-xs'
                        : 'bg-[#F8F6F0] border-transparent hover:border-[#245B45]/30'
                    }`}
                  >
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-extrabold text-[#245B45]">{q.id} • {q.batchId}</span>
                      <StatusBadge status={q.status} />
                    </div>
                    <div className="text-xs font-bold text-[#252525] mt-1">{q.productName}</div>
                    <div className="text-[11px] text-[#252525]/65 mt-0.5">
                      Artisan: {q.artisanName} • Submitted: <strong>{q.submittedQty} pcs</strong>
                    </div>
                    {q.isReworkSubmission && (
                      <span className="inline-flex items-center gap-1 mt-1.5 px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[10px] font-bold">
                        <RotateCcw className="w-2.5 h-2.5" /> Rework Resubmission (#{q.reworkAttempt})
                      </span>
                    )}
                  </button>
                ))
              )}
            </div>

            {/* Active Rework Tasks Monitor */}
            <div className="bg-white rounded-2xl p-5 border border-[#245B45]/10 space-y-3">
              <h2 className="text-sm font-bold text-[#252525] flex items-center gap-1.5">
                <RotateCcw className="w-4 h-4 text-amber-700" />
                Active Rework Tasks ({activeReworkTasks.length})
              </h2>
              {activeReworkTasks.length === 0 ? (
                <p className="text-xs text-[#252525]/60">No open rework tasks right now.</p>
              ) : (
                activeReworkTasks.map((rw) => (
                  <div key={rw.id} className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs space-y-1">
                    <div className="flex justify-between font-bold">
                      <span className="text-[#245B45]">{rw.id} ({rw.batchId})</span>
                      <StatusBadge status={rw.status} />
                    </div>
                    <div className="font-semibold text-[#252525]">{rw.assignedQty}× {rw.productName}</div>
                    <div className="text-[#252525]/70">Assigned to: <strong>{rw.artisanName}</strong></div>
                    <div className="text-[11px] text-amber-900">{rw.reworkReason}: {rw.reworkNotes}</div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Right Column: Detailed Quality Inspection Form */}
          <div className="lg:col-span-8 bg-white rounded-2xl p-6 border border-[#245B45]/10 shadow-xs">
            {!activeInspection ? (
              <div className="h-72 flex flex-col items-center justify-center text-center text-xs text-[#252525]/65">
                <ShieldCheck className="w-12 h-12 text-[#245B45]/30 mb-2" />
                <div className="text-sm font-bold text-[#252525]">All Pending Inspections Completed</div>
                <p className="mt-1 max-w-md">
                  Switch to the Artisan Portal to complete a production task or resubmit a rework task, and it will automatically queue here.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                {/* Auto-Populated Batch & Task Metadata */}
                <div className="p-4 rounded-2xl bg-[#F8F6F0] border border-[#245B45]/15 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div>
                    <div className="text-[10px] uppercase text-[#252525]/55 font-bold">Inspection ID</div>
                    <div className="font-extrabold text-[#245B45]">{activeInspection.id}</div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase text-[#252525]/55 font-bold">Batch / Order ID</div>
                    <div className="font-bold text-[#252525]">{activeInspection.batchId} / {activeInspection.orderId || 'Stock'}</div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase text-[#252525]/55 font-bold">Artisan</div>
                    <div className="font-bold text-[#252525]">{activeInspection.artisanName}</div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase text-[#252525]/55 font-bold">Submitted Qty</div>
                    <div className="font-extrabold text-[#245B45]">{activeInspection.submittedQty} pcs</div>
                  </div>
                  <div className="col-span-2">
                    <div className="text-[10px] uppercase text-[#252525]/55 font-bold">Product Name</div>
                    <div className="font-bold text-[#252525]">{activeInspection.productName}</div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase text-[#252525]/55 font-bold">Completion Date</div>
                    <div className="font-semibold">{formatDate(activeInspection.completionDate)}</div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase text-[#252525]/55 font-bold">Assigned Inspector</div>
                    <div className="font-semibold">{activeInspection.assignedInspector}</div>
                  </div>
                </div>

                {validationError && (
                  <div role="alert" className="p-3.5 rounded-xl bg-rose-50 border border-rose-300 text-xs text-rose-800 font-bold flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>{validationError}</span>
                  </div>
                )}

                {/* Quantities & Date */}
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <div>
                    <label htmlFor="qi-insp" className="block text-xs font-bold mb-1">
                      Qty Inspected (Max {activeInspection.submittedQty}) *
                    </label>
                    <input
                      id="qi-insp"
                      type="number"
                      min="1"
                      max={activeInspection.submittedQty}
                      required
                      value={inspectedQty}
                      onChange={(e) => {
                        const val = Math.max(0, Number(e.target.value));
                        setInspectedQty(val);
                        setValidationError('');
                      }}
                      className="w-full px-3 py-2 rounded-xl bg-[#F8F6F0] border border-[#245B45]/20 text-sm font-bold"
                    />
                  </div>
                  <div>
                    <label htmlFor="qi-pass" className="block text-xs font-bold mb-1 text-emerald-700">
                      Passed Qty *
                    </label>
                    <input
                      id="qi-pass"
                      type="number"
                      min="0"
                      required
                      value={passedQty}
                      onChange={(e) => {
                        const p = Math.max(0, Number(e.target.value));
                        setPassedQty(p);
                        setRejectedQty(Math.max(0, Number(inspectedQty) - p));
                        setValidationError('');
                      }}
                      className="w-full px-3 py-2 rounded-xl bg-[#F8F6F0] border border-emerald-300 text-sm font-bold text-emerald-800"
                    />
                  </div>
                  <div>
                    <label htmlFor="qi-rej" className="block text-xs font-bold mb-1 text-rose-700">
                      Rejected Qty *
                    </label>
                    <input
                      id="qi-rej"
                      type="number"
                      min="0"
                      required
                      value={rejectedQty}
                      onChange={(e) => {
                        const r = Math.max(0, Number(e.target.value));
                        setRejectedQty(r);
                        setValidationError('');
                      }}
                      className="w-full px-3 py-2 rounded-xl bg-rose-50 border border-rose-200 text-sm font-bold text-rose-800"
                    />
                  </div>
                  <div>
                    <label htmlFor="qi-dt" className="block text-xs font-bold mb-1">Inspection Date *</label>
                    <input
                      id="qi-dt"
                      type="date"
                      required
                      value={inspectionDate}
                      onChange={(e) => setInspectionDate(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-[#F8F6F0] border border-[#245B45]/20 text-sm"
                    />
                  </div>
                </div>

                {/* Multiple Defect Entries */}
                {Number(rejectedQty) > 0 && (
                  <div className="p-4 rounded-2xl bg-[#FFF8EB] border border-[#E7AE43] space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold text-[#8F6111]">
                        Defect Breakdown ({rejectedQty} Rejected Units)
                      </span>
                      <button
                        type="button"
                        onClick={addDefectRow}
                        className="px-2.5 py-1 rounded-lg bg-white border border-[#245B45]/20 text-[11px] font-bold text-[#245B45] flex items-center gap-1 cursor-pointer"
                      >
                        <Plus className="w-3 h-3" /> Add Defect Entry
                      </button>
                    </div>

                    <div className="space-y-2">
                      {defects.map((def, idx) => (
                        <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                          <select
                            aria-label={`Defect category ${idx + 1}`}
                            value={def.category}
                            onChange={(e) => updateDefectRow(idx, { category: e.target.value })}
                            className="sm:col-span-4 px-2.5 py-2 rounded-xl bg-white border border-[#245B45]/20 text-xs font-semibold"
                          >
                            {DEFECT_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                          </select>
                          <input
                            type="number"
                            min="1"
                            placeholder="Qty"
                            value={def.qty}
                            onChange={(e) => updateDefectRow(idx, { qty: e.target.value })}
                            className="sm:col-span-2 px-2.5 py-2 rounded-xl bg-white border border-[#245B45]/20 text-xs font-bold"
                          />
                          <input
                            placeholder="Defect description (e.g. Loose thread near inner rim)..."
                            value={def.description}
                            onChange={(e) => updateDefectRow(idx, { description: e.target.value })}
                            className="sm:col-span-5 px-2.5 py-2 rounded-xl bg-white border border-[#245B45]/20 text-xs"
                          />
                          {defects.length > 1 && (
                            <button
                              type="button"
                              onClick={() => removeDefectRow(idx)}
                              className="sm:col-span-1 p-2 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                              aria-label="Remove defect"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>

                    {/* Rework Routing & Full-Fail Action */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-[#E7AE43]/40 text-xs">
                      {Number(passedQty) === 0 && (
                        <div>
                          <label htmlFor="qi-fail" className="block font-bold mb-1">Full Failure Outcome</label>
                          <select
                            id="qi-fail"
                            value={failAction}
                            onChange={(e) => setFailAction(e.target.value)}
                            className="w-full px-3 py-2 rounded-xl bg-white border border-[#245B45]/20 font-semibold"
                          >
                            <option value="Rework Required">Send for Rework (Rework Required)</option>
                            <option value="Rejected">Reject Batch Permanently</option>
                          </select>
                        </div>
                      )}
                      {failAction !== 'Rejected' && (
                        <div>
                          <label htmlFor="qi-rw-art" className="block font-bold mb-1">Assign Rework Task To</label>
                          <select
                            id="qi-rw-art"
                            value={reworkArtisanId}
                            onChange={(e) => setReworkArtisanId(e.target.value)}
                            className="w-full px-3 py-2 rounded-xl bg-white border border-[#245B45]/20 font-semibold"
                          >
                            {state.artisans.map((a) => (
                              <option key={a.id} value={a.id}>
                                {a.name} ({a.village}) {a.id === activeInspection.artisanId ? '— Original Artisan' : ''}
                              </option>
                            ))}
                          </select>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Remarks & Sample Image Upload */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="qi-rem" className="block text-xs font-bold mb-1">Inspection Remarks</label>
                    <textarea
                      id="qi-rem"
                      rows={3}
                      value={remarks}
                      onChange={(e) => setRemarks(e.target.value)}
                      placeholder="Enter quality approval notes, packaging instructions, or rework guidance..."
                      className="w-full px-3.5 py-2 rounded-xl bg-[#F8F6F0] border border-[#245B45]/20 text-sm"
                    />
                  </div>
                  <div className="space-y-2">
                    <div className="text-xs font-bold">Reference Images (Frontend Upload Preview)</div>
                    <label className="px-3.5 py-2 rounded-xl bg-[#F8F6F0] border border-[#245B45]/20 text-xs font-semibold text-[#245B45] inline-flex items-center gap-1.5 cursor-pointer">
                      <Upload className="w-3.5 h-3.5" /> Attach Inspection Photo(s)
                      <input type="file" accept="image/*" multiple onChange={handleImageUpload} className="hidden" />
                    </label>
                    {referenceImages.length > 0 && (
                      <div className="flex flex-wrap gap-2 pt-1">
                        {referenceImages.map((src, i) => (
                          <img key={i} src={resolveBackendAssetUrl(src)} alt={`QC sample ${i + 1}`} className="w-16 h-16 object-cover rounded-lg border" />
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex justify-end pt-2 border-t border-stone-100">
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-xl bg-[#245B45] hover:bg-[#1A4433] text-white text-xs font-bold flex items-center gap-2 cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#E7AE43]" />
                    Submit Quality Inspection
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      ) : (
        /* QUALITY ANALYTICS & AUDIT HISTORY TAB */
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 bg-white rounded-2xl p-5 border border-[#245B45]/10 space-y-3">
              <h2 className="text-base font-bold text-[#252525] flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-[#245B45]" /> Frequently Occurring Defects
              </h2>
              {analytics.defectBars.length === 0 ? (
                <p className="text-xs text-[#252525]/60">No defects recorded across inspections.</p>
              ) : (
                <ClusterBarChart data={analytics.defectBars} />
              )}
            </div>

            <div className="lg:col-span-7 bg-white rounded-2xl p-5 border border-[#245B45]/10 space-y-3 overflow-x-auto">
              <h2 className="text-base font-bold text-[#252525]">Product-Wise & Artisan-Wise Quality Performance</h2>
              <table className="w-full text-left text-xs">
                <thead className="bg-[#FFF8EB] border-b border-[#245B45]/10">
                  <tr>
                    <th className="py-2.5 px-3 font-bold">Product</th>
                    <th className="py-2.5 px-3 font-bold">Inspected</th>
                    <th className="py-2.5 px-3 font-bold">Passed</th>
                    <th className="py-2.5 px-3 font-bold">Rejected</th>
                    <th className="py-2.5 px-3 font-bold">Pass Rate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {analytics.productRows.map((r) => (
                    <tr key={r.name}>
                      <td className="py-2.5 px-3 font-bold">{r.name}</td>
                      <td className="py-2.5 px-3">{r.inspected}</td>
                      <td className="py-2.5 px-3 text-emerald-700 font-bold">{r.passed}</td>
                      <td className="py-2.5 px-3 text-rose-700 font-bold">{r.rejected}</td>
                      <td className="py-2.5 px-3 font-extrabold text-[#245B45]">
                        {r.inspected ? ((r.passed / r.inspected) * 100).toFixed(1) : '100'}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <table className="w-full text-left text-xs mt-4">
                <thead className="bg-[#F8F6F0] border-b border-stone-200">
                  <tr>
                    <th className="py-2.5 px-3 font-bold">Artisan</th>
                    <th className="py-2.5 px-3 font-bold">Inspected</th>
                    <th className="py-2.5 px-3 font-bold">Accepted</th>
                    <th className="py-2.5 px-3 font-bold">Rework Events</th>
                    <th className="py-2.5 px-3 font-bold">Pass Rate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {analytics.artisanRows.map((a) => (
                    <tr key={a.name}>
                      <td className="py-2.5 px-3 font-bold">{a.name}</td>
                      <td className="py-2.5 px-3">{a.inspected}</td>
                      <td className="py-2.5 px-3 text-emerald-700 font-bold">{a.passed}</td>
                      <td className="py-2.5 px-3 text-amber-800">{a.reworks}</td>
                      <td className="py-2.5 px-3 font-extrabold text-[#245B45]">
                        {a.inspected ? ((a.passed / a.inspected) * 100).toFixed(1) : '100'}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Complete Inspection History (Preserving All Rework Iterations) */}
          <div className="bg-white rounded-2xl p-5 border border-[#245B45]/10 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-bold text-[#252525]">
                Complete Inspection & Rework Audit History ({filteredHistory.length})
              </h2>
              <div className="flex items-center gap-1.5 text-xs">
                <Filter className="w-3.5 h-3.5 text-[#245B45]" />
                {['All', 'Quality Approved', 'Partially Passed', 'Rework Required', 'Rejected'].map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setHistoryFilter(st)}
                    className={`px-2.5 py-1 rounded-full font-bold cursor-pointer ${
                      historyFilter === st ? 'bg-[#245B45] text-white' : 'bg-[#F8F6F0]'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2.5">
              {filteredHistory.map((qc) => (
                <div key={qc.id} className="p-4 rounded-xl bg-[#F8F6F0] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-extrabold text-[#245B45]">{qc.id}</span>
                      <span className="font-bold text-[#252525]">{qc.batchId} • {qc.productName}</span>
                      <StatusBadge status={qc.status} />
                      {qc.isReworkSubmission && (
                        <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[10px] font-bold">
                          Rework Resubmission #{qc.reworkAttempt}
                        </span>
                      )}
                    </div>
                    <div className="text-[#252525]/75">
                      Artisan: <strong>{qc.artisanName}</strong> • Inspected: <strong>{qc.inspectedQty}</strong> • Passed:{' '}
                      <strong className="text-emerald-700">{qc.passedQty}</strong> • Rejected:{' '}
                      <strong className="text-rose-700">{qc.rejectedQty}</strong>
                    </div>
                    {qc.defects?.length > 0 && (
                      <div className="text-[11px] text-rose-800">
                        Defects: {qc.defects.map((d) => `${d.category} (${d.qty}) — ${d.description}`).join('; ')}
                      </div>
                    )}
                    <div className="text-[#252525]/65">{qc.remarks}</div>
                  </div>
                  <div className="text-right shrink-0 text-[#252525]/55">
                    {formatDate(qc.inspectionDate)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
