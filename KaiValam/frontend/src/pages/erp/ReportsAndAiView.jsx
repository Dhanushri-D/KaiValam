import React, { useState } from 'react';
import {
  Sparkles,
  Send,
  Info,
  BarChart3,
  Truck,
  Boxes,
  ShieldCheck,
  Users,
  RefreshCw,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useErp } from '../../context/ErpContext';
import { erpApi } from '../../api/erpApi';
import { formatINR } from '../../utils/format';
import { OrderStatusDonut, ClusterBarChart } from '../../components/Charts';

export function ReportsView() {
  const { state } = useErp();
  const { t } = useTranslation(['admin', 'common']);
  const rep = state.analyticsReports;

  const regSpend = rep?.registeredProcurementSpend ?? state.purchaseOrders
    .filter((p) => !p.isOutsidePurchase)
    .reduce((s, p) => s + p.totalCost, 0);
  const extSpend = rep?.externalProcurementSpend ?? state.purchaseOrders
    .filter((p) => p.isOutsidePurchase)
    .reduce((s, p) => s + p.totalCost, 0);
  const passRate = rep?.qualityPassRatePct ?? '100';

  const supplierChannelSegments = [
    { label: 'Registered Suppliers', value: Number(regSpend) || 1, color: '#245B45' },
    { label: 'External Local Suppliers', value: Number(extSpend) || 1, color: '#E7AE43' },
  ];

  const artisanBars = state.artisans.map((a) => {
    const paid = state.payments
      .filter((p) => p.artisanId === a.id)
      .reduce((s, p) => s + p.grossEarnings, 0);
    return {
      cluster: a.name,
      completed: paid,
      target: 8000,
    };
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#252525]">{t('admin:reports.title')}</h1>
        <p className="text-sm text-[#252525]/65">
          {t('admin:dashboard.subtitle')}
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-4 border border-[#245B45]/10">
          <div className="text-xs font-semibold text-[#252525]/65 flex items-center gap-1"><Truck className="w-3.5 h-3.5 text-[#245B45]" /> Total Procurement Spend</div>
          <div className="text-xl font-extrabold text-[#245B45] mt-1">{formatINR(Number(regSpend) + Number(extSpend))}</div>
        </div>
        <div className="bg-[#FFF8EB] rounded-2xl p-4 border border-[#E7AE43]">
          <div className="text-xs font-bold text-[#8F6111]">Inspected Units</div>
          <div className="text-xl font-extrabold text-emerald-700 mt-1">{rep?.totalInspectedUnits ?? 0}</div>
        </div>
        <div className="bg-white rounded-2xl p-4 border border-[#245B45]/10">
          <div className="text-xs font-semibold text-[#252525]/65 flex items-center gap-1"><ShieldCheck className="w-3.5 h-3.5 text-[#245B45]" /> Quality Pass Rate</div>
          <div className="text-xl font-extrabold text-[#245B45] mt-1">{passRate}%</div>
        </div>
        <div className="bg-white rounded-2xl p-4 border border-[#245B45]/10">
          <div className="text-xs font-semibold text-[#252525]/65 flex items-center gap-1"><Boxes className="w-3.5 h-3.5 text-[#245B45]" /> Stock Movements</div>
          <div className="text-xl font-extrabold text-[#252525] mt-1">{state.stockTransactions.length} txns</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white rounded-2xl p-5 border border-[#245B45]/10 flex flex-col justify-between">
          <h2 className="text-base font-bold mb-3 flex items-center gap-2"><BarChart3 className="w-4 h-4 text-[#245B45]" /> Registered vs External Procurement (₹)</h2>
          <OrderStatusDonut segments={supplierChannelSegments} />
        </div>
        <div className="lg:col-span-7 bg-white rounded-2xl p-5 border border-[#245B45]/10">
          <h2 className="text-base font-bold mb-4 flex items-center gap-2"><Users className="w-4 h-4 text-[#245B45]" /> Artisan Earnings & Productivity</h2>
          <ClusterBarChart data={artisanBars} />
        </div>
      </div>
    </div>
  );
}

export function AiClusterAssistantView({ onNavigate }) {
  const { state, aggregatedMrp } = useErp();
  const { t } = useTranslation(['admin', 'common']);
  const [chatInput, setChatInput] = useState('');
  const [asking, setAsking] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: 'Vanakkam! I provide deterministic, rule-based operational insights computed directly from your live MongoDB ERP records.',
    },
  ]);

  const shortages = aggregatedMrp.filter((m) => m.shortageQty > 0);
  const insights = state.aiInsights?.insights || [];

  const ask = async (prompt) => {
    const q = prompt.trim();
    if (!q || asking) return;
    setChatInput('');
    setMessages((prev) => [...prev, { role: 'user', text: q }]);
    setAsking(true);
    try {
      const res = await erpApi.askAiAssistant(q);
      const reply = res.data?.data?.reply || 'No operational anomalies detected.';
      setMessages((prev) => [...prev, { role: 'assistant', text: reply }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', text: 'Unable to query backend analytics right now. Please try again.' },
      ]);
    } finally {
      setAsking(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-[#252525] flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-[#E7AE43]" /> {t('admin:reports.aiTitle')}
          </h1>
          <p className="text-sm text-[#252525]/65">
            {t('common:states.simulatedAi')}
          </p>
        </div>
        <span className="px-3 py-1.5 rounded-full bg-[#FFF8EB] border border-[#E7AE43] text-xs font-bold text-[#8F6111] flex items-center gap-1.5">
          <Info className="w-3.5 h-3.5" /> Rule-Based Backend Analytics (Non-LLM)
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 text-xs">
        <div className="bg-white rounded-2xl p-4 border border-[#245B45]/10 space-y-2">
          <div className="font-extrabold text-[#245B45]">Material Shortage Watch</div>
          <p className="text-[#252525]/80">
            {shortages.length > 0
              ? shortages.map((s) => `${s.name}: short ${s.shortageQty} ${s.unit}`).join(' • ')
              : 'All current MRP lines covered by usable stock.'}
          </p>
          <button type="button" onClick={() => onNavigate('mrp')} className="text-[#245B45] font-bold hover:underline cursor-pointer">Open MRP →</button>
        </div>

        {insights.map((item, idx) => (
          <div key={idx} className="bg-white rounded-2xl p-4 border border-[#245B45]/10 space-y-2">
            <div className="font-extrabold text-[#245B45]">{item.category} • {item.severity}</div>
            <p className="text-[#252525]/80">{item.message}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl p-5 border border-[#245B45]/10 space-y-3">
        <div className="flex flex-wrap gap-2">
          {(t('admin:reports.samplePrompts', { returnObjects: true }) || []).map((chip) => (
            <button key={chip} type="button" onClick={() => ask(chip)} className="px-3 py-1 rounded-full bg-[#FFF8EB] border border-[#E7AE43]/50 text-xs font-semibold cursor-pointer">
              {chip}
            </button>
          ))}
        </div>
        <div className="h-52 overflow-y-auto thin-scroll p-3 rounded-xl bg-[#F8F6F0] space-y-2">
          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[82%] px-3.5 py-2 rounded-2xl text-xs ${m.role === 'user' ? 'bg-[#245B45] text-white' : 'bg-white border border-[#245B45]/15'}`}>
                {m.text}
              </div>
            </div>
          ))}
        </div>
        <form onSubmit={(e) => { e.preventDefault(); ask(chatInput); }} className="flex gap-2">
          <input value={chatInput} onChange={(e) => setChatInput(e.target.value)} placeholder={t('admin:reports.askPlaceholder')} className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#F8F6F0] border border-[#245B45]/20 text-sm" />
          <button type="submit" disabled={asking} className="px-4 py-2.5 rounded-xl bg-[#245B45] disabled:opacity-60 text-white text-xs font-bold flex items-center gap-1 cursor-pointer">
            <Send className="w-4 h-4" /> {t('admin:reports.askCta')}
          </button>
        </form>
      </div>
    </div>
  );
}

export function ErpSettingsView() {
  const { language, setLanguage, reloadData } = useErp();
  const { t } = useTranslation(['admin', 'common']);
  return (
    <div className="space-y-6 max-w-2xl">
      <h1 className="text-2xl font-extrabold text-[#252525]">{t('admin:settings.title')}</h1>
      <div className="bg-white rounded-2xl p-6 border border-[#245B45]/10 space-y-4 text-xs">
        <div className="flex items-center justify-between">
          <span className="font-bold">{t('admin:settings.languagePref')}</span>
          <div className="flex gap-2">
            <button type="button" onClick={() => setLanguage('en')} className={`px-3 py-1.5 rounded-lg font-bold cursor-pointer ${language === 'en' ? 'bg-[#245B45] text-white' : 'bg-[#F8F6F0]'}`}>{t('common:language.en')}</button>
            <button type="button" onClick={() => setLanguage('ta')} className={`px-3 py-1.5 rounded-lg font-bold cursor-pointer ${language === 'ta' ? 'bg-[#245B45] text-white' : 'bg-[#F8F6F0]'}`}>{t('common:language.ta')}</button>
          </div>
        </div>
        <div className="pt-4 border-t border-stone-100 flex items-center justify-between">
          <span className="text-[#252525]/70">MongoDB Atlas</span>
          <button type="button" onClick={reloadData} className="px-4 py-2 rounded-xl bg-[#FFF8EB] text-[#245B45] border border-[#245B45]/20 font-bold flex items-center gap-1.5 cursor-pointer">
            <RefreshCw className="w-3.5 h-3.5" /> {t('common:actions.refresh')}
          </button>
        </div>
      </div>
    </div>
  );
}
