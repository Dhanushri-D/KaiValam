export function formatINR(amount) {
  const num = Number(amount) || 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(num);
}

export function formatDate(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function slugify(text) {
  return (text || 'my-craft-store')
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
}

export const PRODUCT_CATEGORIES = [
  'Thread Bangles',
  'Aari and Embroidery',
  'Woollen and Crochet',
  'Decorative Plates',
  'Handmade Baskets',
  'Pottery',
  'Handmade Jewellery',
  'Home Decor',
  'Handmade Gifts',
  'Traditional Crafts',
];

export const BUSINESS_CATEGORIES = [
  'Handmade Jewellery',
  'Thread Bangles',
  'Aari Work and Embroidery',
  'Woollen and Crochet Crafts',
  'Decorative Plates',
  'Basket Making',
  'Pottery',
  'Home Decor',
  'Handmade Gifts',
  'Traditional Handicrafts',
  'Other Home Businesses',
];

export const ERP_ORDER_STATUSES = [
  'New',
  'Confirmed',
  'Materials Required',
  'Waiting for Materials',
  'In Progress',
  'Pending Quality Inspection',
  'Rework Required',
  'Quality Approved',
  'Ready for Packaging',
  'Ready for Delivery',
  'Delivered',
  'Completed',
  'Cancelled',
];

export const BATCH_WORKFLOW_STAGES = [
  'Planned',
  'Waiting for Materials',
  'Ready for Production',
  'In Progress',
  'Work Completed',
  'Pending Quality Inspection',
  'Rework Required',
  'Quality Approved',
  'Ready for Packaging',
  'Ready for Delivery',
  'Completed',
];

export const PROCUREMENT_STATUSES = [
  'Draft',
  'Requested',
  'Supplier Accepted',
  'Processing',
  'Dispatched',
  'Partially Received',
  'Received',
  'Cancelled',
];

export const TASK_STATUSES = [
  'Assigned',
  'Accepted',
  'In Progress',
  'Partially Completed',
  'Completed',
  'Pending Quality Inspection',
  'Rework Required',
];

export const DEFECT_CATEGORIES = [
  'Incorrect Dimensions',
  'Colour Mismatch',
  'Loose Stitching',
  'Loose Thread Wrapping',
  'Broken Decoration',
  'Uneven Finishing',
  'Material Defects',
  'Damaged Products',
  'Incomplete Work',
  'Other',
];

export function getStatusBadgeClass(status) {
  const map = {
    New: 'bg-amber-100 text-amber-800 border-amber-200',
    'New Order': 'bg-amber-100 text-amber-800 border-amber-200',
    Confirmed: 'bg-sky-100 text-sky-800 border-sky-200',
    Accepted: 'bg-sky-100 text-sky-800 border-sky-200',
    'Materials Required': 'bg-rose-100 text-rose-800 border-rose-200',
    'Waiting for Materials': 'bg-amber-100 text-amber-900 border-amber-300',
    Planned: 'bg-stone-100 text-stone-700 border-stone-200',
    'Ready for Production': 'bg-sky-100 text-sky-800 border-sky-200',
    'In Production': 'bg-indigo-100 text-indigo-800 border-indigo-200',
    'In Progress': 'bg-indigo-100 text-indigo-800 border-indigo-200',
    'Work Completed': 'bg-teal-100 text-teal-800 border-teal-200',
    'Partially Completed': 'bg-sky-100 text-sky-800 border-sky-200',
    'Quality Inspection': 'bg-purple-100 text-purple-800 border-purple-200',
    'Pending Quality Inspection': 'bg-purple-100 text-purple-800 border-purple-200',
    'Quality Review': 'bg-purple-100 text-purple-800 border-purple-200',
    'Quality Approved': 'bg-emerald-100 text-emerald-800 border-emerald-200',
    'Quality Passed': 'bg-emerald-100 text-emerald-800 border-emerald-200',
    'Ready for Packaging': 'bg-teal-100 text-teal-800 border-teal-200',
    'Ready for Delivery': 'bg-emerald-100 text-emerald-800 border-emerald-200',
    'Ready to Ship': 'bg-emerald-100 text-emerald-800 border-emerald-200',
    Delivered: 'bg-[#245B45]/15 text-[#245B45] border-[#245B45]/25',
    Completed: 'bg-[#245B45]/15 text-[#245B45] border-[#245B45]/25',
    Passed: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    'Partially Passed': 'bg-amber-100 text-amber-800 border-amber-200',
    'Rework Required': 'bg-rose-100 text-rose-800 border-rose-200',
    Cancelled: 'bg-stone-200 text-stone-700 border-stone-300',
    Rejected: 'bg-rose-100 text-rose-800 border-rose-200',
    Verified: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    Approved: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    Pending: 'bg-amber-100 text-amber-800 border-amber-200',
    'Pending Inspection': 'bg-purple-100 text-purple-800 border-purple-200',
    Draft: 'bg-stone-200 text-stone-700 border-stone-300',
    Requested: 'bg-amber-100 text-amber-800 border-amber-200',
    'Supplier Accepted': 'bg-sky-100 text-sky-800 border-sky-200',
    Processing: 'bg-indigo-100 text-indigo-800 border-indigo-200',
    Dispatched: 'bg-teal-100 text-teal-800 border-teal-200',
    'Partially Received': 'bg-amber-100 text-amber-900 border-amber-300',
    Received: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    'Outside Purchase': 'bg-[#FFF8EB] text-[#8F6111] border-[#E7AE43]',
    Registered: 'bg-[#245B45]/10 text-[#245B45] border-[#245B45]/25',
    External: 'bg-[#FFF8EB] text-[#8F6111] border-[#E7AE43]',
    'In Stock': 'bg-emerald-100 text-emerald-800 border-emerald-200',
    'Low Stock': 'bg-amber-100 text-amber-800 border-amber-200',
    'Out of Stock': 'bg-rose-100 text-rose-800 border-rose-200',
    Present: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    Absent: 'bg-rose-100 text-rose-800 border-rose-200',
    'Half-Day': 'bg-amber-100 text-amber-800 border-amber-200',
    Leave: 'bg-stone-200 text-stone-700 border-stone-300',
    Paid: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    'Partially Paid': 'bg-amber-100 text-amber-800 border-amber-200',
    Active: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    Published: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    Quoted: 'bg-sky-100 text-sky-800 border-sky-200',
    'Pending Quote': 'bg-amber-100 text-amber-800 border-amber-200',
    'Accepted by Customer': 'bg-emerald-100 text-emerald-800 border-emerald-200',
    'Paid (Simulated)': 'bg-emerald-100 text-emerald-800 border-emerald-200',
    'COD Pending': 'bg-amber-100 text-amber-800 border-amber-200',
    'Ready to Ship ': 'bg-emerald-100 text-emerald-800 border-emerald-200',
    'Made to Order': 'bg-[#FFF8EB] text-[#8F6111] border-[#E7AE43]',
  };
  return map[status] || 'bg-stone-100 text-stone-700 border-stone-200';
}

export function getStockStatus(usableQty, minLevel) {
  if (usableQty <= 0) return 'Out of Stock';
  if (usableQty <= minLevel) return 'Low Stock';
  return 'In Stock';
}

/**
 * Calculates required raw materials for a given product & order quantity using its BOM.
 */
export function calculateBomForOrder(product, quantity, rawMaterials) {
  if (!product?.bom) return [];
  const qty = Math.max(1, Number(quantity) || 1);
  return product.bom.map((line) => {
    const mat = rawMaterials.find((m) => m.id === line.materialId);
    const requiredQty = Number((line.qtyPerUnit * qty).toFixed(2));
    const usableQty = mat ? Math.max(0, Number((mat.availableQty - mat.reservedQty).toFixed(2))) : 0;
    const shortageQty = Math.max(0, Number((requiredQty - usableQty).toFixed(2)));
    return {
      materialId: line.materialId,
      materialName: mat?.name || line.materialId,
      unit: mat?.unit || 'units',
      requiredQty,
      usableQty,
      shortageQty,
    };
  });
}

/**
 * Simulated AI Best-Value Supplier Evaluation:
 * Scores Registered + External quotes fairly using total landed cost, quality grade, stock availability & delivery time.
 */
export function evaluateSupplierQuotes(quotes, requiredQty) {
  if (!quotes || quotes.length === 0) return [];
  const qty = Math.max(1, Number(requiredQty) || 1);

  const enriched = quotes.map((q) => {
    const materialCost = Number((q.unitPrice * qty).toFixed(0));
    const deliveryCost = Number(q.deliveryCharge) || 0;
    const totalCost = materialCost + deliveryCost;
    const hasStock = q.availableQty >= qty;
    const gradeScore = q.qualityGrade === 'Grade A+' ? 22 : q.qualityGrade === 'Grade A' ? 18 : 13;
    const deliveryScore = q.deliveryDays <= 2 ? 20 : q.deliveryDays <= 4 ? 15 : 9;
    const reliabilityScore = Math.round(((q.reliability || 4.5) / 5) * 18);
    const stockScore = hasStock ? 15 : 4;

    return {
      ...q,
      materialCost,
      deliveryCost,
      totalCost,
      hasStock,
      _baseScore: gradeScore + deliveryScore + reliabilityScore + stockScore,
    };
  });

  const minTotal = Math.min(...enriched.map((e) => e.totalCost));
  const maxTotal = Math.max(...enriched.map((e) => e.totalCost));
  const span = Math.max(1, maxTotal - minTotal);

  return enriched
    .map((e) => {
      const priceScore = Math.round((1 - (e.totalCost - minTotal) / span) * 25);
      const aiScore = Math.min(99, e._baseScore + priceScore);
      const reasons = [
        `Landed cost ${formatINR(e.totalCost)} (${formatINR(e.unitPrice)}/${e.unit || 'unit'} + ${formatINR(e.deliveryCost)} delivery)`,
        `${e.qualityGrade} quality • ${e.deliveryDays} day(s) ETA`,
        e.hasStock ? `Full stock ready (${e.availableQty})` : `Partial stock (${e.availableQty})`,
      ];
      return { ...e, aiScore, reasons };
    })
    .sort((a, b) => b.aiScore - a.aiScore);
}

export function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
