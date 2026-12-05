import React, { useState } from 'react';
import {
  Sparkles,
  Calculator,
  Share2,
  Tags,
  Languages,
  Lightbulb,
  Copy,
  Info,
} from 'lucide-react';
import { useErp } from '../../context/ErpContext';
import { formatINR } from '../../utils/format';

export function SellerAiAssistantView() {
  const { currentSeller, pushToast } = useErp();

  // A. Product Description Generator
  const [itemInput, setItemInput] = useState('Silk Thread Bangles with Kundan Stones');
  const [materialInput, setMaterialInput] = useState('Pure silk thread, antique kundan beads, eco resin base');
  const [generatedDesc, setGeneratedDesc] = useState(null);

  // B. Pricing Assistant
  const [pricing, setPricing] = useState({
    materialCost: 220,
    labourCost: 180,
    otherCost: 50,
    marginPct: 35,
  });

  // C. Marketing Caption
  const [captionPlatform, setCaptionPlatform] = useState('Instagram');
  const [captionProduct, setCaptionProduct] = useState('Custom Bridal Silk Thread Bangles');

  const totalCost =
    (Number(pricing.materialCost) || 0) +
    (Number(pricing.labourCost) || 0) +
    (Number(pricing.otherCost) || 0);
  const suggestedPrice = Math.round(totalCost * (1 + (Number(pricing.marginPct) || 0) / 100));
  const profitPerUnit = suggestedPrice - totalCost;

  const generateDescription = (e) => {
    e.preventDefault();
    const clean = itemInput.trim() || 'Handmade Craft';
    const mat = materialInput.trim() || 'natural artisan materials';
    const lower = clean.toLowerCase();

    let suggestedCategory = currentSeller.category || 'Traditional Crafts';
    if (lower.includes('bangle')) suggestedCategory = 'Thread Bangles';
    else if (lower.includes('aari') || lower.includes('blouse') || lower.includes('embroid')) suggestedCategory = 'Aari and Embroidery';
    else if (lower.includes('crochet') || lower.includes('wool')) suggestedCategory = 'Woollen and Crochet';
    else if (lower.includes('plate') || lower.includes('lippan')) suggestedCategory = 'Decorative Plates';
    else if (lower.includes('basket') || lower.includes('bamboo')) suggestedCategory = 'Handmade Baskets';
    else if (lower.includes('pot') || lower.includes('clay')) suggestedCategory = 'Pottery';

    setGeneratedDesc({
      title: `Artisan ${clean} — Handcrafted by ${currentSeller.businessName}`,
      en: `Bring home timeless warmth with our ${clean}, lovingly handcrafted from home in ${currentSeller.city}. Made using ${mat}, each piece celebrates authentic Indian craftsmanship and can be customized for weddings, festive gifting, and daily elegance.`,
      ta: `${currentSeller.city} பகுதியைச் சேர்ந்த ${currentSeller.businessName} கைவண்ணத்தில் உருவான நேர்த்தியான "${clean}". உயர்தர ${mat} கொண்டு அன்புடன் கைகளால் தயாரிக்கப்பட்டது — திருமணம் மற்றும் பண்டிகை பரிசுகளுக்கு ஏற்ற தனித்துவமான படைப்பு!`,
      suggestedCategory,
    });
  };

  const getCaption = () => {
    if (captionPlatform === 'WhatsApp') {
      return `Vanakkam! New handmade batch ready at ${currentSeller.businessName} (${currentSeller.city}): *${captionProduct}* — crafted with care & available for custom colour matching. Browse & order directly on our store: https://${currentSeller.storeUrl}`;
    }
    if (captionPlatform === 'Facebook') {
      return `Support local women entrepreneurs! Discover ${captionProduct}, handmade from home by ${currentSeller.ownerName} at ${currentSeller.businessName}. Direct orders & custom requests open at https://${currentSeller.storeUrl}`;
    }
    return `Handcrafted magic from ${currentSeller.city}! Meet our ${captionProduct} — made in small batches with love and zero factory shortcuts. Tap our KaiValam store link to order or customize yours: https://${currentSeller.storeUrl} #HandmadeInIndia #SupportSmallBusiness #WomenEntrepreneurs #KaiValam`;
  };

  const copyText = (text) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    pushToast('Copied simulated AI output to clipboard!');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-[#252525] flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-[#E7AE43]" />
            AI Business Assistant
          </h1>
          <p className="text-sm text-[#252525]/65">
            Smart helper tools designed for home-based creators — write listings, price fairly & market online
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FFF8EB] border border-[#E7AE43] text-xs font-bold text-[#8F6111] self-start sm:self-auto">
          <Info className="w-3.5 h-3.5" />
          Simulated AI Demo Outputs (Frontend Prototype)
        </span>
      </div>

      {/* A, D, E: Description, Category & Tamil/English Generator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white rounded-2xl p-5 border border-[#245B45]/10 shadow-xs space-y-4">
          <h2 className="text-base font-bold text-[#252525] flex items-center gap-2">
            <Languages className="w-4 h-4 text-[#245B45]" />
            A, D & E. Product Description, Category & Tamil/English Helper
          </h2>

          <form onSubmit={generateDescription} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="ai-item" className="block text-xs font-bold mb-1">What are you making?</label>
                <input
                  id="ai-item"
                  value={itemInput}
                  onChange={(e) => setItemInput(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-[#F8F6F0] border border-[#245B45]/20 text-sm"
                />
              </div>
              <div>
                <label htmlFor="ai-mat" className="block text-xs font-bold mb-1">Materials / Speciality</label>
                <input
                  id="ai-mat"
                  value={materialInput}
                  onChange={(e) => setMaterialInput(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-[#F8F6F0] border border-[#245B45]/20 text-sm"
                />
              </div>
            </div>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[#245B45] hover:bg-[#1A4433] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#E7AE43]" />
              Generate Title, Category & Bilingual Descriptions
            </button>
          </form>

          {generatedDesc && (
            <div className="space-y-3 pt-2">
              <div className="p-3.5 rounded-xl bg-[#FFF8EB] border border-[#E7AE43]/50 space-y-1.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#245B45] flex items-center gap-1">
                    <Tags className="w-3.5 h-3.5" /> Suggested Category: {generatedDesc.suggestedCategory}
                  </span>
                  <button type="button" onClick={() => copyText(generatedDesc.en)} className="text-[#245B45] font-bold flex items-center gap-1 cursor-pointer">
                    <Copy className="w-3 h-3" /> Copy EN
                  </button>
                </div>
                <div className="font-extrabold text-sm text-[#252525]">{generatedDesc.title}</div>
                <p className="text-[#252525]/85">{generatedDesc.en}</p>
              </div>

              <div className="p-3.5 rounded-xl bg-[#F8F6F0] border border-[#245B45]/15 space-y-1 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#245B45]">தமிழ் விளக்கம் (Tamil Description Example)</span>
                  <button type="button" onClick={() => copyText(generatedDesc.ta)} className="text-[#245B45] font-bold flex items-center gap-1 cursor-pointer">
                    <Copy className="w-3 h-3" /> Copy தமிழ்
                  </button>
                </div>
                <p className="text-[#252525]/85 leading-relaxed">{generatedDesc.ta}</p>
              </div>
            </div>
          )}
        </div>

        {/* B. Product Pricing Assistant */}
        <div className="lg:col-span-5 bg-white rounded-2xl p-5 border border-[#245B45]/10 shadow-xs space-y-4">
          <h2 className="text-base font-bold text-[#252525] flex items-center gap-2">
            <Calculator className="w-4 h-4 text-[#245B45]" />
            B. Fair Product Pricing Assistant
          </h2>
          <p className="text-xs text-[#252525]/65">
            Never underprice your handmade effort — calculate costs + fair profit margin.
          </p>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <label htmlFor="pr-mat" className="block font-bold mb-1">Raw Material Cost (₹)</label>
              <input id="pr-mat" type="number" min="0" value={pricing.materialCost} onChange={(e) => setPricing({ ...pricing, materialCost: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-[#F8F6F0] border border-[#245B45]/20 text-sm" />
            </div>
            <div>
              <label htmlFor="pr-lab" className="block font-bold mb-1">Artisan Labour Cost (₹)</label>
              <input id="pr-lab" type="number" min="0" value={pricing.labourCost} onChange={(e) => setPricing({ ...pricing, labourCost: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-[#F8F6F0] border border-[#245B45]/20 text-sm" />
            </div>
            <div>
              <label htmlFor="pr-oth" className="block font-bold mb-1">Packaging / Other (₹)</label>
              <input id="pr-oth" type="number" min="0" value={pricing.otherCost} onChange={(e) => setPricing({ ...pricing, otherCost: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-[#F8F6F0] border border-[#245B45]/20 text-sm" />
            </div>
            <div>
              <label htmlFor="pr-mar" className="block font-bold mb-1">Desired Margin (%)</label>
              <input id="pr-mar" type="number" min="5" max="200" value={pricing.marginPct} onChange={(e) => setPricing({ ...pricing, marginPct: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-[#F8F6F0] border border-[#245B45]/20 text-sm" />
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-gradient-to-br from-[#245B45] to-[#1A4433] text-[#FFF8EB] space-y-1.5">
            <div className="text-[11px] uppercase tracking-wider text-[#E7AE43] font-bold">
              Recommended Selling Price (Simulated)
            </div>
            <div className="text-3xl font-extrabold">{formatINR(suggestedPrice)}</div>
            <div className="text-xs text-[#FFF8EB]/80">
              Total Cost: {formatINR(totalCost)} • Profit per unit: <strong className="text-[#E7AE43]">{formatINR(profitPerUnit)}</strong>
            </div>
          </div>
        </div>
      </div>

      {/* C. Marketing Caption Generator + F. Business Tips */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 bg-white rounded-2xl p-5 border border-[#245B45]/10 shadow-xs space-y-4">
          <h2 className="text-base font-bold text-[#252525] flex items-center gap-2">
            <Share2 className="w-4 h-4 text-[#245B45]" />
            C. Social Media Caption Generator
          </h2>

          <div className="flex flex-wrap gap-2">
            {['WhatsApp', 'Instagram', 'Facebook'].map((plat) => (
              <button
                key={plat}
                type="button"
                onClick={() => setCaptionPlatform(plat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold cursor-pointer ${
                  captionPlatform === plat ? 'bg-[#245B45] text-white' : 'bg-[#F8F6F0] text-[#252525]/75'
                }`}
              >
                {plat}
              </button>
            ))}
          </div>

          <input
            value={captionProduct}
            onChange={(e) => setCaptionProduct(e.target.value)}
            placeholder="Product name to promote..."
            className="w-full px-3.5 py-2 rounded-xl bg-[#F8F6F0] border border-[#245B45]/20 text-sm"
          />

          <div className="p-4 rounded-xl bg-[#FFF8EB] border border-[#E7AE43]/50 text-xs text-[#252525] leading-relaxed space-y-2">
            <p>{getCaption()}</p>
            <button
              type="button"
              onClick={() => copyText(getCaption())}
              className="px-3 py-1.5 rounded-lg bg-white border border-[#245B45]/20 font-bold text-[#245B45] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" /> Copy {captionPlatform} Caption
            </button>
          </div>
        </div>

        <div className="lg:col-span-6 bg-white rounded-2xl p-5 border border-[#245B45]/10 shadow-xs space-y-3">
          <h2 className="text-base font-bold text-[#252525] flex items-center gap-2">
            <Lightbulb className="w-4 h-4 text-[#E7AE43]" />
            F. Personalized Business Growth Tips (Simulated)
          </h2>
          <div className="space-y-2.5 text-xs">
            {[
              {
                title: 'Use Natural Morning Light for Product Photos',
                tip: 'Photograph bangles, crochet flowers, and pottery near a sunny window on a plain cream cloth to increase Marketplace clicks by ~30%.',
              },
              {
                title: 'Enable "Made-to-Order" on Festive Items',
                tip: 'Bridal and return-gift buyers love choosing exact saree-matching thread colours. Keep Customization turned ON for top listings.',
              },
              {
                title: 'Convert Exhibition Stall Visitors into Repeat Buyers',
                tip: 'Place your printed KaiValam QR Store Card on your fair table and offer ₹50 off their first online custom order.',
              },
            ].map((b) => (
              <div key={b.title} className="p-3.5 rounded-xl bg-[#F8F6F0] border border-[#245B45]/10">
                <div className="font-bold text-[#245B45]">{b.title}</div>
                <p className="text-[#252525]/75 mt-0.5">{b.tip}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
