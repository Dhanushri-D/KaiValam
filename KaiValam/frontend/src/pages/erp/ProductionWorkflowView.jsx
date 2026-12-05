import React, { useState } from 'react';
import {
  Plus,
  AlertTriangle,
  CheckCircle2,
  ArrowRight,
  Sliders,
  Calendar,
  Factory,
  ClipboardCheck,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useErp } from '../../context/ErpContext';
import {
  formatDate,
  calculateBomForOrder,
  TASK_STATUSES,
  formatINR,
} from '../../utils/format';
import { ProductImage } from '../../components/AppImages';
import { StatusBadge } from '../../components/StatusBadge';
import { Modal } from '../../components/Modal';

export function ProductionWorkflowView({ mode = 'production', onNavigateProcurement, onNavigateQuality }) {
  const { t } = useTranslation(['production', 'admin', 'common']);
  const {
    state,
    createProductionBatch,
    reserveAndStartBatch,
    advanceBatchStage,
    advanceBatchLifecycle,
    updateBatchStages,
    updateArtisanTask,
  } = useErp();

  const [batchModalOpen, setBatchModalOpen] = useState(false);
  const [stageEditBatch, setStageEditBatch] = useState(null);
  const [stagesText, setStagesText] = useState('');

  const [batchForm, setBatchForm] = useState({
    orderId: '',
    productId: state.products[0]?.id || 'PRD-101',
    requiredQty: 20,
    targetDate: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
    priority: 'Normal',
    assignedArtisanId: state.artisans[0]?.id || 'ART-01',
  });

  const openStageEditor = (batch) => {
    setStageEditBatch(batch);
    setStagesText(batch.stages.join('\n'));
  };

  return (
    <div className="space-y-6">
      {mode === 'production' ? (
        <>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-extrabold text-[#252525]">{t('production:title')}</h1>
              <p className="text-sm text-[#252525]/65">{t('production:subtitle')}</p>
            </div>
            <button
              type="button"
              onClick={() => setBatchModalOpen(true)}
              className="px-4 py-2.5 rounded-xl bg-[#245B45] hover:bg-[#1A4433] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer self-start"
            >
              <Plus className="w-4 h-4" /> Create Production Batch
            </button>
          </div>

          {/* Production Batches */}
          <div className="space-y-4">
            {state.productionBatches.map((batch) => {
              const prod = state.products.find((p) => p.id === batch.productId);
              const bomCheck = calculateBomForOrder(prod, batch.requiredQty, state.rawMaterials);
              const shortages = bomCheck.filter((b) => b.shortageQty > 0);
              const artisan = state.artisans.find((a) => a.id === batch.assignedArtisans[0]);

              return (
                <div key={batch.id} className="bg-white rounded-2xl p-5 border border-[#245B45]/10 shadow-xs space-y-4">
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-extrabold text-[#245B45]">{batch.id}</span>
                        {batch.orderId && (
                          <span className="text-xs font-semibold text-[#252525]/70">• Order {batch.orderId}</span>
                        )}
                        <StatusBadge status={batch.status} />
                        {batch.priority === 'Urgent' && (
                          <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 text-[10px] font-extrabold">
                            URGENT
                          </span>
                        )}
                      </div>
                      <h2 className="text-base font-extrabold text-[#252525] mt-1">
                        {batch.productName} ({batch.requiredQty} pcs)
                      </h2>
                      <div className="text-xs text-[#252525]/65 flex flex-wrap gap-3 mt-0.5">
                        <span>Artisan: <strong>{artisan?.name || 'Cluster Team'}</strong></span>
                        <span>Approved: <strong className="text-emerald-700">{batch.approvedQty || 0} / {batch.requiredQty}</strong></span>
                        <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> Target: {formatDate(batch.targetDate)}</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => openStageEditor(batch)}
                        className="px-3 py-2 rounded-xl bg-[#F8F6F0] hover:bg-[#FFF8EB] border border-[#245B45]/15 text-xs font-bold text-[#245B45] flex items-center gap-1.5 cursor-pointer"
                      >
                        <Sliders className="w-3.5 h-3.5" /> Customize Stages
                      </button>

                      {!batch.materialsReserved && (
                        shortages.length > 0 ? (
                          <button
                            type="button"
                            onClick={onNavigateProcurement}
                            className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                          >
                            <AlertTriangle className="w-3.5 h-3.5" /> Procure Short Materials
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => reserveAndStartBatch(batch.id)}
                            className="px-4 py-2 rounded-xl bg-[#245B45] hover:bg-[#1A4433] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                          >
                            <Factory className="w-3.5 h-3.5 text-[#E7AE43]" /> Reserve Materials & Start Batch
                          </button>
                        )
                      )}

                      {batch.materialsReserved && (batch.status === 'In Progress' || batch.status === 'In Production') && (
                        <button
                          type="button"
                          onClick={() => advanceBatchStage(batch.id)}
                          className="px-4 py-2 rounded-xl bg-[#E7AE43] hover:bg-[#d89e32] text-[#252525] text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
                        >
                          Advance Stage <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      )}

                      {(batch.status === 'Pending Quality Inspection' || batch.status === 'Quality Inspection' || batch.status === 'Rework Required') && onNavigateQuality && (
                        <button
                          type="button"
                          onClick={onNavigateQuality}
                          className="px-4 py-2 rounded-xl bg-purple-600 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                        >
                          <ClipboardCheck className="w-3.5 h-3.5" /> Open Quality Inspection
                        </button>
                      )}

                      {(batch.status === 'Quality Approved' || batch.status === 'Ready for Packaging') && (
                        <button
                          type="button"
                          onClick={() =>
                            advanceBatchLifecycle(
                              batch.id,
                              batch.status === 'Quality Approved' ? 'Ready for Packaging' : 'Ready for Delivery'
                            )
                          }
                          className="px-4 py-2 rounded-xl bg-[#245B45] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#E7AE43]" />
                          {batch.status === 'Quality Approved' ? 'Move to Packaging' : 'Mark Ready for Delivery'}
                        </button>
                      )}

                      {batch.status === 'Ready for Delivery' && (
                        <button
                          type="button"
                          onClick={() => advanceBatchLifecycle(batch.id, 'Completed')}
                          className="px-4 py-2 rounded-xl bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                        >
                          Mark Completed
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Material Gate Alert */}
                  {!batch.materialsReserved && shortages.length > 0 && (
                    <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex flex-wrap items-center justify-between gap-2">
                      <span className="flex items-center gap-2 font-semibold">
                        <AlertTriangle className="w-4 h-4 shrink-0" />
                        Production Blocked — Missing Materials:{' '}
                        {shortages.map((s) => `${s.materialName} (${s.shortageQty} ${s.unit} short)`).join(', ')}
                      </span>
                    </div>
                  )}

                  {/* Progress & Customizable Stages Pipeline */}
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs font-semibold">
                      <span>Current Stage: <strong className="text-[#245B45]">{batch.stages[batch.currentStageIndex]}</strong></span>
                      <span>{batch.progressPct}%</span>
                    </div>
                    <div className="h-2.5 rounded-full bg-stone-100 overflow-hidden">
                      <div className="h-full rounded-full bg-gradient-to-r from-[#245B45] to-[#E7AE43] transition-all" style={{ width: `${batch.progressPct}%` }} />
                    </div>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {batch.stages.map((st, idx) => {
                        const done = idx < batch.currentStageIndex || batch.status === 'Ready for Delivery';
                        const curr = idx === batch.currentStageIndex && batch.materialsReserved && (batch.status === 'In Progress' || batch.status === 'In Production');
                        return (
                          <button
                            key={`${st}-${idx}`}
                            type="button"
                            disabled={!batch.materialsReserved}
                            onClick={() => advanceBatchStage(batch.id, idx)}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors ${
                              done
                                ? 'bg-emerald-100 text-emerald-800'
                                : curr
                                ? 'bg-[#245B45] text-white'
                                : 'bg-[#F8F6F0] text-[#252525]/65'
                            } ${batch.materialsReserved ? 'cursor-pointer hover:opacity-85' : 'cursor-not-allowed'}`}
                          >
                            {idx + 1}. {st}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      ) : (
        /* TASK MANAGEMENT VIEW */
        <div className="space-y-6">
          <div>
            <h1 className="text-2xl font-extrabold text-[#252525]">{t('admin:nav.tasks')}</h1>
            <p className="text-sm text-[#252525]/65">
              Track individual artisan assignments, completed quantities, piece rates & rework flags
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {state.artisanTasks.map((task) => {
              const pct = Math.min(100, Math.round((task.completedQty / Math.max(1, task.assignedQty)) * 100));
              return (
                <div key={task.id} className="bg-white rounded-2xl p-5 border border-[#245B45]/10 shadow-xs space-y-3 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-extrabold text-[#245B45]">{task.id} • {task.batchId}</span>
                    <StatusBadge status={task.status} />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-[#252525]">{task.productName}</h2>
                    <div className="text-[#252525]/70 mt-0.5">
                      Artisan: <strong>{task.artisanName}</strong> • Rate: {formatINR(task.ratePerUnit)}/pc
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-[#F8F6F0] space-y-2">
                    <div className="flex justify-between">
                      <span>Assigned: <strong>{task.assignedQty}</strong></span>
                      <span>Completed: <strong>{task.completedQty}</strong></span>
                      <span className="text-emerald-700">Accepted: <strong>{task.acceptedQty}</strong></span>
                    </div>
                    <div className="h-2 rounded-full bg-white overflow-hidden">
                      <div className="h-full bg-[#245B45]" style={{ width: `${pct}%` }} />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <label className="block">
                      <span className="text-[10px] font-bold text-[#252525]/60">Update Completed Qty</span>
                      <input
                        type="number"
                        min="0"
                        max={task.assignedQty}
                        value={task.completedQty}
                        onChange={(e) => updateArtisanTask(task.id, { completedQty: Number(e.target.value) })}
                        className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-[#F8F6F0] border border-[#245B45]/20 font-bold"
                      />
                    </label>
                    <label className="block">
                      <span className="text-[10px] font-bold text-[#252525]/60">Task Status</span>
                      <select
                        value={task.status}
                        onChange={(e) => updateArtisanTask(task.id, { status: e.target.value })}
                        className="mt-1 w-full px-2 py-1.5 rounded-lg bg-[#F8F6F0] border border-[#245B45]/20 font-semibold"
                      >
                        {TASK_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </label>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Create Batch Modal */}
      <Modal open={batchModalOpen} onClose={() => setBatchModalOpen(false)} title="Create Production Batch">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            createProductionBatch(batchForm);
            setBatchModalOpen(false);
          }}
          className="space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="pb-p" className="block text-xs font-bold mb-1">Product *</label>
              <select id="pb-p" value={batchForm.productId} onChange={(e) => setBatchForm({ ...batchForm, productId: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-white border border-[#245B45]/20 text-sm">
                {state.products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="pb-q" className="block text-xs font-bold mb-1">Quantity *</label>
              <input id="pb-q" type="number" min="1" required value={batchForm.requiredQty} onChange={(e) => setBatchForm({ ...batchForm, requiredQty: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-white border border-[#245B45]/20 text-sm" />
            </div>
            <div>
              <label htmlFor="pb-a" className="block text-xs font-bold mb-1">Assign Artisan</label>
              <select id="pb-a" value={batchForm.assignedArtisanId} onChange={(e) => setBatchForm({ ...batchForm, assignedArtisanId: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-white border border-[#245B45]/20 text-sm">
                {state.artisans.map((a) => <option key={a.id} value={a.id}>{a.name} ({a.village})</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="pb-d" className="block text-xs font-bold mb-1">Target Date</label>
              <input id="pb-d" type="date" value={batchForm.targetDate} onChange={(e) => setBatchForm({ ...batchForm, targetDate: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-white border border-[#245B45]/20 text-sm" />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setBatchModalOpen(false)} className="px-4 py-2 rounded-xl border border-[#245B45]/20 text-xs font-semibold cursor-pointer">Cancel</button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-[#245B45] text-white text-xs font-bold cursor-pointer">Create Batch</button>
          </div>
        </form>
      </Modal>

      {/* Customize Workflow Stages Modal */}
      <Modal
        open={!!stageEditBatch}
        onClose={() => setStageEditBatch(null)}
        title={`Customize Craft Workflow • ${stageEditBatch?.id || ''}`}
        subtitle="Enter one production stage per line (e.g., Thread wrapping, Decoration, Finishing)"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const list = stagesText.split('\n').map((s) => s.trim()).filter(Boolean);
            if (list.length > 0 && stageEditBatch) updateBatchStages(stageEditBatch.id, list);
            setStageEditBatch(null);
          }}
          className="space-y-4"
        >
          <textarea
            rows={7}
            value={stagesText}
            onChange={(e) => setStagesText(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#245B45]/20 text-sm"
          />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setStageEditBatch(null)} className="px-4 py-2 rounded-xl border border-[#245B45]/20 text-xs font-semibold cursor-pointer">Cancel</button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-[#245B45] text-white text-xs font-bold flex items-center gap-1 cursor-pointer">
              <CheckCircle2 className="w-3.5 h-3.5" /> Save Stages
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
