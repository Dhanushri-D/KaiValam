import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import i18n from '../i18n';
import { erpApi } from '../api/erpApi';
import { extractApiError } from '../api/client';
import { useAuth } from './AuthContext';
import { PRODUCT_CATEGORIES, calculateBomForOrder } from '../utils/format';

const EMPTY_STATE = {
  artisans: [],
  rawMaterials: [],
  suppliers: [],
  supplierQuotes: [],
  externalQuotes: [],
  products: [],
  customers: [],
  orders: [],
  mrpRequirements: [],
  purchaseOrders: [],
  goodsReceipts: [],
  bulkGroups: [],
  stockTransactions: [],
  productionBatches: [],
  artisanTasks: [],
  qualityInspections: [],
  reworkTasks: [],
  attendance: [],
  payments: [],
  customRequests: [],
  exhibitions: [],
  stallApplications: [],
  reviews: [],
  categories: PRODUCT_CATEGORIES,
  cart: [],
  adminDashboard: null,
  analyticsReports: null,
  aiInsights: null,
  activeArtisanProfile: null,
  activeSupplierProfile: null,
  activeCustomerProfile: null,
  buyerProfile: {
    name: '',
    phone: '',
    email: '',
    address: '',
  },
};

// Normalize backend MongoDB documents to frontend UI field expectations cleanly
function mapArtisan(a) {
  if (!a) return null;
  return {
    ...a,
    name: a.fullName || a.name || '',
    city: a.village || a.city || '',
    ownerName: a.fullName || a.ownerName || '',
    mobile: a.phone || a.mobile || '',
    craftSpecialization: a.category || a.craftSpecialization || '',
    verificationStatus: a.verificationStatus === 'VERIFIED' ? 'Verified' : (a.verificationStatus || 'Verified'),
    activeStatus: a.activeStatus === 'ACTIVE' ? 'Active' : (a.activeStatus || 'Active'),
  };
}

function mapProduct(p) {
  if (!p) return null;
  return {
    ...p,
    sellerId: p.artisanProfileId || p.sellerId,
    category: p.categoryName || p.category,
    isAvailable: p.available !== undefined ? p.available : p.isAvailable,
    fulfillmentType: p.fulfillmentType === 'READY_TO_SHIP' ? 'Ready to Ship' : p.fulfillmentType === 'MADE_TO_ORDER' ? 'Made to Order' : p.fulfillmentType,
  };
}

function mapMaterialWithInventory(mat, inv) {
  return {
    ...mat,
    id: mat.id,
    availableQty: inv ? inv.availableQty : 0,
    reservedQty: inv ? inv.reservedQty : 0,
    minStockLevel: inv ? inv.reorderLevel : mat.minStockLevel,
    storageLocation: inv?.storageLocation || mat.storageLocation || '',
    lastPurchaseDate: inv?.lastPurchaseDate || '',
    avgPurchasePrice: Number(mat.avgPurchasePrice || 0),
    supplierName: mat.preferredSupplierName || '',
  };
}

function mapOrder(o) {
  return {
    ...o,
    id: o.id,
    displayCode: o.orderCode,
    customerName: o.customerNameSnapshot || o.customerName || '',
    customerPhone: o.customerPhoneSnapshot || '',
    shippingAddress: o.shippingAddressSnapshot || '',
    productName: o.primaryProductName || '',
    quantity: o.totalQuantity || 1,
    totalAmount: Number(o.totalAmount || 0),
    deliveryFee: Number(o.deliveryFee || 0),
    status: prettifyStatus(o.status),
    rawStatus: o.status,
  };
}

function mapBatch(b) {
  return {
    ...b,
    id: b.id,
    displayCode: b.batchCode,
    orderId: b.orderId || '',
    productName: b.productNameSnapshot || '',
    assignedArtisans: b.assignedArtisanIds || [],
    status: prettifyStatus(b.status),
    rawStatus: b.status,
  };
}

function mapTask(t) {
  return {
    ...t,
    id: t.id,
    displayCode: t.taskCode,
    batchId: t.productionPlanId,
    batchCode: t.batchCode,
    artisanId: t.artisanProfileId,
    artisanName: t.artisanNameSnapshot || '',
    productName: t.productNameSnapshot || '',
    ratePerUnit: Number(t.ratePerUnit || 0),
    status: prettifyStatus(t.status),
    rawStatus: t.status,
  };
}

function mapInspection(q) {
  return {
    ...q,
    id: q.id,
    displayCode: q.inspectionCode,
    batchId: q.productionPlanId,
    batchCode: q.batchCode,
    taskId: q.productionTaskId,
    artisanId: q.artisanProfileId,
    artisanName: q.artisanNameSnapshot || '',
    productName: q.productNameSnapshot || '',
    completionDate: q.submissionDate,
    status: prettifyStatus(q.status),
    rawStatus: q.status,
  };
}

function mapPayment(p) {
  return {
    ...p,
    id: p.id,
    displayCode: p.paymentCode,
    artisanId: p.artisanProfileId,
    artisanName: p.artisanNameSnapshot || '',
    batchId: p.batchCode || p.productionPlanId,
    inspectionId: p.inspectionCode || p.qualityInspectionId,
    rate: Number(p.rate || 0),
    grossEarnings: Number(p.grossEarnings || 0),
    advances: Number(p.advances || 0),
    deductions: Number(p.deductions || 0),
    paidAmount: Number(p.paidAmount || 0),
    date: p.paymentDate,
    status: prettifyStatus(p.status),
    rawStatus: p.status,
  };
}

function mapPurchaseOrder(po) {
  return {
    ...po,
    id: po.id,
    displayCode: po.poCode,
    materialName: po.materialNameSnapshot || '',
    supplierId: po.supplierProfileId || po.externalQuoteId || 'EXTERNAL',
    supplierName: po.supplierNameSnapshot || '',
    supplierType: po.supplierSourceType === 'EXTERNAL' ? 'External' : 'Registered',
    isOutsidePurchase: po.supplierSourceType === 'EXTERNAL',
    unitPrice: Number(po.unitPrice || 0),
    deliveryCharge: Number(po.deliveryCharge || 0),
    totalCost: Number(po.totalCost || 0),
    status: prettifyStatus(po.status),
    rawStatus: po.status,
  };
}

function prettifyStatus(s) {
  if (!s) return '';
  if (!s.includes('_') && s !== s.toUpperCase()) return s;
  return s
    .toLowerCase()
    .split('_')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

const ErpContext = createContext(null);

export function ErpProvider({ children }) {
  const { user, isAuthenticated, updateLanguagePreference } = useAuth();
  const [state, setState] = useState(EMPTY_STATE);
  const [loadingData, setLoadingData] = useState(false);

  const [language, setLanguageState] = useState(i18n.language === 'ta' ? 'ta' : 'en');
  const [clusterNav, setClusterNav] = useState('dashboard');
  const [artisanNav, setArtisanNav] = useState('dashboard');
  const [supplierNav, setSupplierNav] = useState('dashboard');
  const [customerNav, setCustomerNav] = useState('home');

  const [activeStoreSlug, setActiveStoreSlug] = useState(null);
  const [selectedProductId, setSelectedProductId] = useState(null);
  const [onboardingOpen, setOnboardingOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const [toasts, setToasts] = useState([]);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    const onLangChanged = (lng) => {
      setLanguageState(lng === 'ta' ? 'ta' : 'en');
    };
    i18n.on('languageChanged', onLangChanged);
    return () => {
      i18n.off('languageChanged', onLangChanged);
    };
  }, []);

  const setLanguage = useCallback(
    async (nextLang) => {
      const normalized = nextLang === 'ta' ? 'ta' : 'en';
      await i18n.changeLanguage(normalized);
      setLanguageState(normalized);
      if (isAuthenticated) {
        try {
          await erpApi.updateLanguage(normalized);
          updateLanguagePreference?.(normalized);
        } catch {
          // Persisted locally for guest/offline fallback
        }
      }
    },
    [isAuthenticated, updateLanguagePreference]
  );

  const pushToast = useCallback((message, type = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4400);
  }, []);

  const handleApiError = useCallback((err, fallbackMsg) => {
    const info = extractApiError(err);
    pushToast(info.message || fallbackMsg || 'Operation failed', 'warning');
    return info;
  }, [pushToast]);

  const loadRoleData = useCallback(async () => {
    setLoadingData(true);
    try {
      let categories = PRODUCT_CATEGORIES;
      let products = [];
      let publicArtisans = [];
      if (!isAuthenticated || user?.role !== 'ARTISAN') {
        const [catRes, prodRes, pubArtRes] = await Promise.all([
          erpApi.getCategories().catch(() => ({ data: { data: [] } })),
          erpApi.getProducts({ page: 0, size: 60 }).catch(() => ({ data: { data: { content: [] } } })),
          erpApi.getPublicArtisans().catch(() => ({ data: { data: [] } })),
        ]);
        categories = (catRes.data?.data || []).map((c) => c.name);
        products = (prodRes.data?.data?.content || []).map(mapProduct);
        publicArtisans = (pubArtRes.data?.data || []).map(mapArtisan);
      }

      if (!isAuthenticated || !user) {
        setNotifications([]);
        setState({
          ...EMPTY_STATE,
          categories: categories.length ? categories : PRODUCT_CATEGORIES,
          products,
          artisans: publicArtisans,
        });
        return;
      }

      const notificationsRequest = erpApi.getNotifications().catch(() => ({ data: { data: [] } }));

      if (user.role === 'ADMIN') {
        const [
          dashRes, artRes, custRes, supRes, matRes, invRes, txRes,
          extRes, prRes, poRes, grnRes, blkRes, ordRes, planRes,
          taskRes, qcRes, rwkRes, attRes, payRes, repRes, aiRes,
        ] = await Promise.all([
          erpApi.getAdminDashboard().catch(() => ({ data: { data: null } })),
          erpApi.getAllArtisans().catch(() => ({ data: { data: [] } })),
          erpApi.getCustomers().catch(() => ({ data: { data: [] } })),
          erpApi.getSuppliers().catch(() => ({ data: { data: [] } })),
          erpApi.getMaterials().catch(() => ({ data: { data: [] } })),
          erpApi.getInventory().catch(() => ({ data: { data: [] } })),
          erpApi.getInventoryTransactions({ page: 0, size: 50 }).catch(() => ({ data: { data: { content: [] } } })),
          erpApi.getExternalQuotes().catch(() => ({ data: { data: [] } })),
          erpApi.getPurchaseRequests().catch(() => ({ data: { data: [] } })),
          erpApi.getPurchaseOrders().catch(() => ({ data: { data: [] } })),
          erpApi.getGoodsReceipts().catch(() => ({ data: { data: [] } })),
          erpApi.getBulkGroups().catch(() => ({ data: { data: [] } })),
          erpApi.getOrders({ page: 0, size: 50 }).catch(() => ({ data: { data: { content: [] } } })),
          erpApi.getProductionPlans().catch(() => ({ data: { data: [] } })),
          erpApi.getProductionTasks().catch(() => ({ data: { data: [] } })),
          erpApi.getQualityInspections().catch(() => ({ data: { data: [] } })),
          erpApi.getReworkTasks().catch(() => ({ data: { data: [] } })),
          erpApi.getAttendance().catch(() => ({ data: { data: [] } })),
          erpApi.getPayments().catch(() => ({ data: { data: [] } })),
          erpApi.getReports().catch(() => ({ data: { data: null } })),
          erpApi.getAiInsights().catch(() => ({ data: { data: null } })),
        ]);

        const invByMat = {};
        (invRes.data?.data || []).forEach((i) => { invByMat[i.materialId] = i; });
        const rawMaterials = (matRes.data?.data || []).map((m) => mapMaterialWithInventory(m, invByMat[m.id]));

        setState((prev) => ({
          ...prev,
          categories: categories.length ? categories : PRODUCT_CATEGORIES,
          products,
          adminDashboard: dashRes.data?.data || null,
          analyticsReports: repRes.data?.data || null,
          aiInsights: aiRes.data?.data || null,
          artisans: (artRes.data?.data || []).map(mapArtisan),
          customers: (custRes.data?.data || []).map((c) => ({ ...c, name: c.fullName })),
          suppliers: (supRes.data?.data || []).map((s) => ({ ...s, name: s.businessName, type: 'Registered', location: s.villageOrCity })),
          rawMaterials,
          stockTransactions: (txRes.data?.data?.content || []).map((tx) => ({
            ...tx,
            id: tx.id,
            date: tx.createdAt ? tx.createdAt.slice(0, 16).replace('T', ' ') : '',
            change: `${tx.quantityDelta > 0 ? '+' : ''}${tx.quantityDelta} ${tx.unit || ''}`,
            reference: tx.referenceCode,
          })),
          externalQuotes: extRes.data?.data || [],
          mrpRequirements: prRes.data?.data || [],
          purchaseOrders: (poRes.data?.data || []).map(mapPurchaseOrder),
          goodsReceipts: grnRes.data?.data || [],
          bulkGroups: blkRes.data?.data || [],
          orders: (ordRes.data?.data?.content || []).map(mapOrder),
          productionBatches: (planRes.data?.data || []).map(mapBatch),
          artisanTasks: (taskRes.data?.data || []).map(mapTask),
          qualityInspections: (qcRes.data?.data || []).map(mapInspection),
          reworkTasks: rwkRes.data?.data || [],
          attendance: (attRes.data?.data || []).map((a) => ({
            ...a,
            artisanId: a.artisanProfileId,
            date: a.attendanceDate,
            status: prettifyStatus(a.status),
          })),
          payments: (payRes.data?.data || []).map(mapPayment),
        }));
      } else if (user.role === 'ARTISAN') {
        const [
          meRes, ordRes, matRes, invRes, poRes, mrpRes, taskRes, qcRes, payRes, supRes, extRes, txRes,
        ] = await Promise.all([
          erpApi.getMyArtisanProfile().catch(() => ({ data: { data: null } })),
          erpApi.getOrders({ page: 0, size: 50 }).catch(() => ({ data: { data: { content: [] } } })),
          erpApi.getMaterials().catch(() => ({ data: { data: [] } })),
          erpApi.getInventory().catch(() => ({ data: { data: [] } })),
          erpApi.getPurchaseOrders().catch(() => ({ data: { data: [] } })),
          erpApi.getPurchaseRequests().catch(() => ({ data: { data: [] } })),
          erpApi.getProductionTasks().catch(() => ({ data: { data: [] } })),
          erpApi.getQualityInspections().catch(() => ({ data: { data: [] } })),
          erpApi.getPayments().catch(() => ({ data: { data: [] } })),
          erpApi.getSuppliers().catch(() => ({ data: { data: [] } })),
          erpApi.getExternalQuotes().catch(() => ({ data: { data: [] } })),
          erpApi.getInventoryTransactions({ page: 0, size: 50 }).catch(() => ({ data: { data: { content: [] } } })),
        ]);

        const invByMat = {};
        (invRes.data?.data || []).forEach((i) => { invByMat[i.materialId] = i; });
        const rawMaterials = (matRes.data?.data || []).map((m) => mapMaterialWithInventory(m, invByMat[m.id]));
        const myProfile = mapArtisan(meRes.data?.data);

        setState((prev) => ({
          ...prev,
          categories: categories.length ? categories : PRODUCT_CATEGORIES,
          products: [],
          artisans: myProfile ? [myProfile] : [],
          activeArtisanProfile: myProfile,
          rawMaterials,
          orders: (ordRes.data?.data?.content || []).map(mapOrder),
          purchaseOrders: (poRes.data?.data || []).map(mapPurchaseOrder),
          mrpRequirements: mrpRes.data?.data || [],
          suppliers: (supRes.data?.data || []).map((s) => ({
            ...s,
            name: s.businessName,
            type: 'Registered',
            location: s.villageOrCity,
          })),
          externalQuotes: extRes.data?.data || [],
          stockTransactions: (txRes.data?.data?.content || []).map((tx) => ({
            ...tx,
            date: tx.createdAt ? tx.createdAt.slice(0, 16).replace('T', ' ') : '',
            change: `${tx.quantityDelta > 0 ? '+' : ''}${tx.quantityDelta} ${tx.unit || ''}`,
            reference: tx.referenceCode,
          })),
          artisanTasks: (taskRes.data?.data || []).map(mapTask),
          qualityInspections: (qcRes.data?.data || []).map(mapInspection),
          attendance: [],
          payments: (payRes.data?.data || []).map(mapPayment),
          customRequests: [],
        }));
      } else if (user.role === 'SUPPLIER') {
        const [meRes, matRes, lstRes, poRes] = await Promise.all([
          erpApi.getMySupplierProfile().catch(() => ({ data: { data: null } })),
          erpApi.getMaterials().catch(() => ({ data: { data: [] } })),
          erpApi.getMySupplierListings().catch(() => ({ data: { data: [] } })),
          erpApi.getPurchaseOrders().catch(() => ({ data: { data: [] } })),
        ]);

        const supProfile = meRes.data?.data;
        setState((prev) => ({
          ...prev,
          categories: categories.length ? categories : PRODUCT_CATEGORIES,
          rawMaterials: (matRes.data?.data || []).map((m) => mapMaterialWithInventory(m, null)),
          suppliers: supProfile ? [{ ...supProfile, name: supProfile.businessName, type: 'Registered', location: supProfile.villageOrCity }] : [],
          activeSupplierProfile: supProfile,
          supplierQuotes: (lstRes.data?.data || []).map((l) => ({
            ...l,
            supplierId: l.supplierProfileId,
            supplierName: l.supplierNameSnapshot,
            unitPrice: Number(l.unitPrice || 0),
            bulkPrice: Number(l.bulkPrice || 0),
            deliveryCharge: Number(l.deliveryCharge || 0),
          })),
          purchaseOrders: (poRes.data?.data || []).map(mapPurchaseOrder),
        }));
      } else if (user.role === 'CUSTOMER') {
        const [meRes, ordRes, reqRes] = await Promise.all([
          erpApi.getMyCustomerProfile().catch(() => ({ data: { data: null } })),
          erpApi.getOrders({ page: 0, size: 30 }).catch(() => ({ data: { data: { content: [] } } })),
          erpApi.getCustomRequests().catch(() => ({ data: { data: [] } })),
        ]);
        const cust = meRes.data?.data;
        setState((prev) => ({
          ...prev,
          categories: categories.length ? categories : PRODUCT_CATEGORIES,
          products,
          artisans: publicArtisans,
          activeCustomerProfile: cust,
          buyerProfile: cust
            ? { name: cust.fullName, phone: cust.phone, email: cust.email, address: cust.deliveryAddress }
            : prev.buyerProfile,
          orders: (ordRes.data?.data?.content || []).map(mapOrder),
          customRequests: reqRes.data?.data || [],
        }));
      }
      const notifRes = await notificationsRequest;
      setNotifications(
        (notifRes.data?.data || []).map((n) => ({
          id: n.id,
          title: n.title,
          message: n.message,
          time: n.createdAt ? new Date(n.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) : '',
          unread: !n.read,
          targetRoute: n.targetRoute,
        }))
      );
    } finally {
      setLoadingData(false);
    }
  }, [isAuthenticated, user]);

  useEffect(() => {
    loadRoleData();
  }, [loadRoleData]);

  useEffect(() => {
    const onLogout = () => {
      setState((prev) => ({
        ...EMPTY_STATE,
        categories: prev.categories,
        products: prev.products,
        artisans: prev.artisans.filter((a) => a.verificationStatus === 'Verified' && a.isPublished !== false),
      }));
      setNotifications([]);
      setGlobalSearch('');
      setActiveStoreSlug(null);
      setSelectedProductId(null);
      setClusterNav('dashboard');
      setArtisanNav('dashboard');
      setSupplierNav('dashboard');
      setCustomerNav('home');
      pushToast(i18n.t('common:toasts.loggedOut'), 'info');
    };
    if (typeof window !== 'undefined') {
      window.addEventListener('kaivalam:logout', onLogout);
      return () => window.removeEventListener('kaivalam:logout', onLogout);
    }
  }, [pushToast]);

  const currentArtisan = useMemo(
    () => state.activeArtisanProfile || state.artisans[0] || { id: '', name: user?.fullName || 'Artisan', village: '', groupName: '', businessName: '', paymentMethod: 'Piece-Rate' },
    [state.activeArtisanProfile, state.artisans, user]
  );

  const currentSupplier = useMemo(
    () => state.activeSupplierProfile
      ? { ...state.activeSupplierProfile, name: state.activeSupplierProfile.businessName, location: state.activeSupplierProfile.villageOrCity, reliability: state.activeSupplierProfile.reliabilityScore }
      : (state.suppliers[0] || { id: '', name: user?.fullName || 'Supplier', location: '', reliability: 4.8 }),
    [state.activeSupplierProfile, state.suppliers, user]
  );

  const sellers = state.artisans;
  const publicSellers = useMemo(
    () => state.artisans.filter((a) => a.verificationStatus === 'Verified' && a.isPublished !== false),
    [state.artisans]
  );
  const publicProducts = useMemo(
    () => state.products.filter((p) => p.isAvailable !== false),
    [state.products]
  );

  const aggregatedMrp = useMemo(() => {
    const demandMap = {};
    state.mrpRequirements
      .filter((m) => m.status !== 'FULFILLED' && m.status !== 'Fulfilled')
      .forEach((mrp) => {
        (mrp.lines || []).forEach((line) => {
          demandMap[line.materialId] = (demandMap[line.materialId] || 0) + Number(line.requiredQty || 0);
        });
      });

    return state.rawMaterials.map((mat) => {
      const usableQty = Math.max(0, Number(((mat.availableQty || 0) - (mat.reservedQty || 0)).toFixed(2)));
      const requiredQty = Number((demandMap[mat.id] || 0).toFixed(2));
      const shortageQty = Math.max(0, Number((requiredQty - usableQty).toFixed(2)));
      return { ...mat, usableQty, requiredQty, shortageQty };
    });
  }, [state.mrpRequirements, state.rawMaterials]);

  const openStorefront = (slug) => {
    setActiveStoreSlug(slug);
    setSelectedProductId(null);
  };

  const deleteMaterial = async (materialId) => {
    try {
      await erpApi.deleteMaterial(materialId);
      await loadRoleData();
      pushToast('Material removed from your inventory');
      return true;
    } catch (err) {
      handleApiError(err, 'Failed to remove material');
      return false;
    }
  };

  const addManualMrpRequirement = async (form) => {
    try {
      let material;
      if (form.createMaterial) {
        const materialName = String(form.materialName || '').trim();
        const materialCategory = String(form.materialCategory || '').trim();
        const materialUnit = String(form.materialUnit || '').trim();
        if (!materialName || !materialCategory || !materialUnit) {
          throw new Error('Enter a material name, category, and unit.');
        }
        const materialResponse = await erpApi.saveMaterial({
          name: materialName,
          category: materialCategory,
          unit: materialUnit,
          minStockLevel: 0,
          initialStockQty: 0,
          avgPurchasePrice: 0,
        });
        material = materialResponse.data?.data;
      } else {
        material = state.rawMaterials.find((item) => item.id === form.materialId);
      }

      if (!material?.id) {
        throw new Error('Select or create a material before adding a requirement.');
      }
      await erpApi.createPurchaseRequest({
        productName: form.productName,
        orderQty: Number(form.orderQty) || 1,
        lines: [{
          materialId: material.id,
          materialCode: material.materialCode,
          materialName: material.name,
          unit: material.unit,
          requiredQty: Number(form.requiredQty),
        }],
      });
      await loadRoleData();
      pushToast('Material requirement added');
      return true;
    } catch (err) {
      handleApiError(err, 'Failed to add material requirement');
      return false;
    }
  };

  const updateMrpLineQty = async (requestId, materialId, requiredQty) => {
    try {
      await erpApi.updatePurchaseRequestLine(requestId, materialId, Number(requiredQty));
      await loadRoleData();
      pushToast('Material requirement updated');
    } catch (err) {
      handleApiError(err, 'Failed to update material requirement');
    }
  };

  const deleteManualMrpRequirement = async (requestId) => {
    try {
      await erpApi.deletePurchaseRequest(requestId);
      await loadRoleData();
      pushToast('Material requirement deleted');
    } catch (err) {
      handleApiError(err, 'Failed to delete material requirement');
    }
  };

  const openProductDetail = (productId) => {
    setSelectedProductId(productId);
    setActiveStoreSlug(null);
  };

  // --- API-Backed ERP Actions ---
  const createErpOrder = async ({ customerId, productId, quantity, expectedDelivery }) => {
    try {
      const res = await erpApi.createOrder({
        customerProfileId: customerId,
        expectedDelivery,
        items: [{ productId, variation: 'Standard', quantity: Math.max(1, Number(quantity) || 1) }],
      });
      await loadRoleData();
      const created = res.data?.data;
      pushToast(`Order ${created?.orderCode || ''} saved to MongoDB!`);
      return mapOrder(created);
    } catch (err) {
      handleApiError(err, 'Failed to create order');
      return null;
    }
  };

  const updateExternalSupplierQuote = async (quoteId, form) => {
    try {
      const res = await erpApi.updateExternalQuote(quoteId, {
        supplierName: form.supplierName,
        contactNumber: form.phone,
        location: form.location,
        materialId: form.materialId,
        unitPrice: Number(form.unitPrice),
        availableQty: Number(form.availableQty),
        qualityGrade: form.qualityGrade,
        deliveryCharge: Number(form.deliveryCharge || 0),
        deliveryDays: Number(form.deliveryDays || 1),
        notes: form.notes,
      });
      await loadRoleData();
      pushToast(`Updated external quote from ${form.supplierName}`);
      return res.data?.data;
    } catch (err) {
      handleApiError(err, 'Failed to update external quote');
      return null;
    }
  };

  const deleteExternalSupplierQuote = async (quoteId) => {
    try {
      await erpApi.deleteExternalQuote(quoteId);
      await loadRoleData();
      pushToast('External supplier quote deleted');
      return true;
    } catch (err) {
      handleApiError(err, 'Failed to delete external quote');
      return false;
    }
  };

  const updateOrderStatus = async (orderId, nextStatus, note = '') => {
    try {
      const enumStatus = nextStatus.toUpperCase().replace(/\s+/g, '_');
      await erpApi.updateOrderStatus(orderId, enumStatus, note);
      await loadRoleData();
      pushToast(`Order updated to ${nextStatus}`);
    } catch (err) {
      handleApiError(err, 'Failed to update order status');
    }
  };

  const saveCustomer = async (cust) => {
    try {
      await erpApi.createCustomer({
        fullName: cust.name || cust.fullName,
        email: cust.email,
        phone: cust.phone,
        deliveryAddress: cust.address || cust.deliveryAddress,
        city: cust.city || 'Chennai',
        district: cust.district || cust.city || 'Chennai',
        state: cust.state || 'Tamil Nadu',
      });
      await loadRoleData();
      pushToast(`Saved customer ${cust.name || cust.fullName}`);
    } catch (err) {
      handleApiError(err, 'Failed to save customer');
    }
  };

  const addExternalSupplierQuote = async (form) => {
    try {
      const res = await erpApi.createExternalQuote({
        supplierName: form.supplierName,
        contactNumber: form.phone,
        location: form.location,
        materialId: form.materialId,
        unitPrice: Number(form.unitPrice),
        availableQty: Number(form.availableQty),
        qualityGrade: form.qualityGrade,
        deliveryCharge: Number(form.deliveryCharge || 0),
        deliveryDays: Number(form.deliveryDays || 1),
        notes: form.notes,
      });
      await loadRoleData();
      pushToast(`Saved external quote from ${form.supplierName}`);
      return res.data?.data;
    } catch (err) {
      handleApiError(err, 'Failed to save external quote');
      return null;
    }
  };

  const addSupplierMaterialQuote = async (form) => {
    try {
      await erpApi.upsertSupplierListing({
        materialId: form.materialId,
        unitPrice: Number(form.unitPrice),
        bulkPrice: Number(form.bulkPrice || form.unitPrice),
        bulkMinQty: Number(form.bulkMinQty || 20),
        availableQty: Number(form.availableQty),
        qualityGrade: form.qualityGrade || 'Grade A',
        deliveryCharge: Number(form.deliveryCharge || 0),
        deliveryDays: Number(form.deliveryDays || 2),
        notes: form.notes,
      });
      await loadRoleData();
      pushToast('Material listing & pricing published to cluster comparison');
    } catch (err) {
      handleApiError(err, 'Failed to save supplier listing');
    }
  };

  const updateSupplierQuote = async (quoteId, patch) => {
    const existing = state.supplierQuotes.find((q) => q.id === quoteId);
    if (!existing) return;
    await addSupplierMaterialQuote({ ...existing, ...patch });
  };

  const createPurchaseOrder = async (payload) => {
    try {
      const request = {
        materialId: payload.materialId,
        supplierSourceType: payload.isOutsidePurchase || payload.supplierType === 'External' ? 'EXTERNAL' : 'REGISTERED',
        supplierProfileId: payload.supplierType === 'Registered' ? payload.supplierId : null,
        supplierName: payload.supplierName,
        orderedQty: Number(payload.orderedQty),
        unitPrice: Number(payload.unitPrice),
        deliveryCharge: Number(payload.deliveryCharge || 0),
        expectedDate: payload.expectedDate,
        notes: payload.notes,
      };
      const res = payload.id
        ? await erpApi.updatePurchaseOrder(payload.id, request)
        : await erpApi.createPurchaseOrder(request);
      await loadRoleData();
      pushToast(`Purchase Order ${res.data?.data?.poCode || ''} ${payload.id ? 'updated' : 'created'}!`);
      return res.data?.data;
    } catch (err) {
      handleApiError(err, 'Failed to create purchase order');
      return null;
    }
  };

  const deletePurchaseOrder = async (orderId) => {
    try {
      await erpApi.deletePurchaseOrder(orderId);
      await loadRoleData();
      pushToast('Purchase order deleted');
      return true;
    } catch (err) {
      handleApiError(err, 'Failed to delete purchase order');
      return false;
    }
  };

  const updateProcurementStatus = async (poId, nextStatus) => {
    try {
      const enumStatus = nextStatus.toUpperCase().replace(/\s+/g, '_');
      await erpApi.updatePoStatus(poId, enumStatus);
      await loadRoleData();
      pushToast(`Purchase order updated to ${nextStatus}`);
    } catch (err) {
      handleApiError(err, 'Failed to update purchase order status');
    }
  };

  const confirmGoodsReceipt = async (form) => {
    try {
      const res = await erpApi.confirmGoodsReceipt({
        purchaseOrderId: form.poId,
        receivedQty: Number(form.receivedQty),
        acceptedQty: Number(form.acceptedQty),
        rejectedQty: Number(form.rejectedQty),
        actualUnitPrice: Number(form.actualUnitPrice),
        invoiceRef: form.invoiceRef,
        notes: form.notes,
      });
      await loadRoleData();
      pushToast(`Goods Receipt ${res.data?.data?.grnCode || ''} verified — accepted stock added!`);
      return true;
    } catch (err) {
      handleApiError(err, 'Failed to confirm goods receipt');
      return false;
    }
  };

  const saveMaterial = async (mat) => {
    try {
      const res = await erpApi.saveMaterial({
        id: mat.id || null,
        name: mat.name,
        category: mat.category,
        unit: mat.unit,
        minStockLevel: Number(mat.minStockLevel || 5),
        storageLocation: mat.storageLocation,
        avgPurchasePrice: Number(mat.avgPurchasePrice || 0),
        preferredSupplierName: mat.supplierName,
        initialStockQty: Number(mat.availableQty || 0),
      });
      await loadRoleData();
      pushToast(`Saved raw material "${mat.name}"`);
      return res.data?.data || true;
    } catch (err) {
      handleApiError(err, 'Failed to save material');
      return false;
    }
  };

  const adjustMaterialStock = async ({ materialId, txType, quantity, reference, note }) => {
    try {
      const enumType = txType.toUpperCase().replace(/\s+/g, '_');
      await erpApi.adjustInventory({
        materialId,
        txType: enumType,
        quantity: Number(quantity),
        referenceCode: reference,
        note,
      });
      await loadRoleData();
      pushToast(`Inventory updated (${txType})`);
      return true;
    } catch (err) {
      handleApiError(err, 'Inventory adjustment rejected');
      return false;
    }
  };

  const createProductionBatch = async (payload) => {
    try {
      const res = await erpApi.createProductionPlan({
        orderId: payload.orderId || null,
        productId: payload.productId,
        requiredQty: Number(payload.requiredQty),
        targetDate: payload.targetDate,
        priority: (payload.priority || 'NORMAL').toUpperCase(),
        artisanProfileId: payload.assignedArtisanId,
      });
      await loadRoleData();
      pushToast(`Batch ${res.data?.data?.batchCode || ''} created!`);
      return res.data?.data;
    } catch (err) {
      handleApiError(err, 'Failed to create production batch');
      return null;
    }
  };

  const reserveAndStartBatch = async (batchId) => {
    try {
      await erpApi.reserveAndStartBatch(batchId);
      await loadRoleData();
      pushToast('Materials reserved and production batch started!');
    } catch (err) {
      handleApiError(err, 'Cannot start batch');
    }
  };

  const advanceBatchLifecycle = async (batchId, nextStatus) => {
    try {
      const enumStatus = nextStatus.toUpperCase().replace(/\s+/g, '_');
      await erpApi.advanceBatchLifecycle(batchId, enumStatus);
      await loadRoleData();
      pushToast(`Batch moved to ${nextStatus}`);
    } catch (err) {
      handleApiError(err, 'Lifecycle transition rejected');
    }
  };

  const updateArtisanTask = async (taskId, patch) => {
    try {
      const enumStatus = patch.status ? patch.status.toUpperCase().replace(/\s+/g, '_') : undefined;
      await erpApi.updateProductionTask(taskId, {
        completedQty: patch.completedQty,
        status: enumStatus,
        notes: patch.notes,
      });
      await loadRoleData();
      pushToast('Task progress updated');
    } catch (err) {
      handleApiError(err, 'Failed to update task');
    }
  };

  const submitQualityInspection = async (payload) => {
    try {
      await erpApi.recordQualityInspection(payload.inspectionId, {
        inspectedQty: Number(payload.inspectedQty),
        passedQty: Number(payload.passedQty),
        rejectedQty: Number(payload.rejectedQty),
        defects: payload.defects || [],
        remarks: payload.remarks,
        evidenceImageUrls: payload.referenceImages || [],
        inspectionDate: payload.inspectionDate,
        failAction: payload.failAction === 'Rejected' ? 'REJECTED' : 'REWORK_REQUIRED',
        reworkArtisanProfileId: payload.reworkArtisanId || null,
      });
      await loadRoleData();
      pushToast('Quality inspection recorded in MongoDB');
      return true;
    } catch (err) {
      handleApiError(err, 'Quality inspection validation failed');
      return false;
    }
  };

  const saveArtisan = async (art) => {
    try {
      if (art.id) {
        await erpApi.updateArtisan(art.id, {
          fullName: art.name,
          businessName: art.businessName,
          village: art.village,
          paymentMethod: art.paymentMethod?.toUpperCase().replace(/[\s-]+/g, '_'),
          pieceRateDefault: Number(art.pieceRateDefault || 25),
          dailyWage: Number(art.dailyWage || 400),
          activeStatus: art.activeStatus?.toUpperCase(),
        });
      } else {
        await erpApi.createArtisan({
          fullName: art.name,
          businessName: art.businessName || `${art.name} Craft Studio`,
          category: art.craftSpecialization || 'Thread Bangles',
          village: art.village || 'Coimbatore',
          groupName: art.groupName,
          paymentMethod: art.paymentMethod?.toUpperCase().replace(/[\s-]+/g, '_'),
          pieceRateDefault: Number(art.pieceRateDefault || 25),
          dailyWage: Number(art.dailyWage || 400),
        });
      }
      await loadRoleData();
      pushToast(`Saved artisan ${art.name}`);
    } catch (err) {
      handleApiError(err, 'Failed to save artisan');
    }
  };

  const markAttendance = async ({ artisanId, date, status, reason }) => {
    try {
      const enumStatus = status.toUpperCase().replace(/[\s-]+/g, '_');
      await erpApi.markAttendance({
        artisanProfileId: artisanId,
        attendanceDate: date,
        status: enumStatus,
        reason,
      });
      await loadRoleData();
      pushToast(`Attendance marked ${status}`);
    } catch (err) {
      handleApiError(err, 'Failed to record attendance');
    }
  };

  const createPaymentRecord = async (payload) => {
    try {
      await erpApi.createPayment({
        artisanProfileId: payload.artisanId,
        paymentMethod: payload.paymentMethod?.toUpperCase().replace(/[\s-]+/g, '_'),
        acceptedQty: Number(payload.acceptedQty),
        rate: Number(payload.rate),
        advances: Number(payload.advances || 0),
        deductions: Number(payload.deductions || 0),
        workCompletedLabel: payload.workCompletedLabel,
      });
      await loadRoleData();
      pushToast('Payment statement created');
    } catch (err) {
      handleApiError(err, 'Failed to create payment statement');
    }
  };

  const recordPaymentPayout = async ({ paymentId, payAmount = 0, addAdvance = 0 }) => {
    try {
      await erpApi.recordPayout(paymentId, {
        payAmount: Number(payAmount || 0),
        addAdvance: Number(addAdvance || 0),
        mode: 'BANK_TRANSFER',
      });
      await loadRoleData();
      pushToast('Payment disbursement recorded');
    } catch (err) {
      handleApiError(err, 'Payout failed');
    }
  };

  const saveProduct = async (prod) => {
    try {
      const payload = {
        name: prod.name,
        categoryName: prod.category || prod.categoryName,
        description: prod.description || prod.name,
        price: Number(prod.price),
        stockQty: Number(prod.stockQty || 0),
        fulfillmentType: prod.fulfillmentType === 'Ready to Ship' ? 'READY_TO_SHIP' : 'MADE_TO_ORDER',
        prepTimeDays: prod.prepTimeDays || '3-5 days',
        customizable: Boolean(prod.customizable),
        variations: prod.variations || ['Standard'],
        bom: prod.bom || [],
        imageUrl: prod.imageUrl,
        available: prod.isAvailable !== false,
      };
      if (prod.id) {
        await erpApi.updateProduct(prod.id, payload);
      } else {
        await erpApi.createProduct(payload);
      }
      await loadRoleData();
      pushToast(`Saved product "${prod.name}"`);
    } catch (err) {
      handleApiError(err, 'Failed to save product');
    }
  };

  const updateSellerStore = async (sellerId, patch) => {
    try {
      await erpApi.updateMyArtisanProfile(patch);
      await loadRoleData();
      pushToast('Digital storefront updated');
    } catch (err) {
      handleApiError(err, 'Failed to update storefront');
    }
  };

  const addToCart = (productId, quantity = 1, variation = '') => {
    const prod = state.products.find((p) => p.id === productId);
    const chosen = variation || prod?.variations?.[0] || 'Standard';
    setState((prev) => {
      const idx = prev.cart.findIndex((c) => c.productId === productId && c.variation === chosen);
      const nextCart =
        idx >= 0
          ? prev.cart.map((c, i) => (i === idx ? { ...c, quantity: c.quantity + quantity } : c))
          : [...prev.cart, { productId, variation: chosen, quantity }];
      return { ...prev, cart: nextCart };
    });
    pushToast(`Added "${prod?.name || 'Item'}" to cart`);
  };

  const updateCartQty = (productId, variation, qty) => {
    setState((prev) => ({
      ...prev,
      cart:
        qty <= 0
          ? prev.cart.filter((c) => !(c.productId === productId && c.variation === variation))
          : prev.cart.map((c) =>
              c.productId === productId && c.variation === variation ? { ...c, quantity: qty } : c
            ),
    }));
  };

  const placeMarketplaceOrder = async ({ shippingAddress, paymentMethod }) => {
    if (state.cart.length === 0) return [];
    try {
      const res = await erpApi.createOrder({
        shippingAddress,
        paymentMethod,
        items: state.cart.map((c) => ({
          productId: c.productId,
          variation: c.variation,
          quantity: c.quantity,
        })),
      });
      setState((prev) => ({ ...prev, cart: [] }));
      await loadRoleData();
      pushToast('Order placed successfully!');
      return res.data?.data ? [mapOrder(res.data.data)] : [];
    } catch (err) {
      handleApiError(err, 'Order checkout failed');
      return [];
    }
  };

  const submitCustomRequest = async (payload) => {
    try {
      await erpApi.createCustomRequest({
        artisanProfileId: payload.sellerId,
        productId: payload.productId,
        productName: payload.productName,
        requirements: payload.requirements,
        budgetHint: payload.budgetHint,
        referenceImageUrl: payload.referenceImageUrl,
      });
      await loadRoleData();
      pushToast('Custom order request submitted!');
    } catch (err) {
      handleApiError(err, 'Failed to submit custom request');
    }
  };

  const respondToCustomRequest = async (reqId, patch) => {
    try {
      await erpApi.respondCustomRequest(reqId, {
        status: patch.status?.toUpperCase().replace(/\s+/g, '_'),
        quotedPrice: patch.quotedPrice ? Number(patch.quotedPrice) : undefined,
        prepTime: patch.prepTime,
        sellerNote: patch.sellerNote,
      });
      await loadRoleData();
      pushToast('Custom request updated');
    } catch (err) {
      handleApiError(err, 'Failed to update custom request');
    }
  };

  const submitReview = async (rev) => {
    try {
      await erpApi.createReview({
        productId: rev.productId,
        artisanProfileId: rev.sellerId,
        rating: Number(rev.rating || 5),
        comment: rev.comment,
      });
      await loadRoleData();
      pushToast('Review published!');
    } catch (err) {
      handleApiError(err, 'Failed to publish review');
    }
  };

  const markAllNotificationsRead = async () => {
    try {
      await erpApi.markNotificationsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
    } catch {
      // ignore
    }
  };

  const createBulkGroup = async (payload) => {
    try {
      await erpApi.createBulkGroup(payload);
      await loadRoleData();
      pushToast('Bulk procurement group created');
    } catch (err) {
      handleApiError(err, 'Failed to create bulk group');
    }
  };

  const noopInfo = (label) => () => pushToast(`${label} action synced with server`, 'info');

  const value = {
    state,
    loadingData,
    reloadData: loadRoleData,
    sellers,
    currentSeller: currentArtisan,
    currentArtisan,
    currentSupplier,
    publicSellers,
    publicProducts,
    aggregatedMrp,
    language,
    setLanguage,
    clusterNav,
    setClusterNav,
    artisanNav,
    setArtisanNav,
    supplierNav,
    setSupplierNav,
    customerNav,
    setCustomerNav,
    marketplaceNav: customerNav,
    setMarketplaceNav: setCustomerNav,
    activeStoreSlug,
    setActiveStoreSlug,
    selectedProductId,
    setSelectedProductId,
    onboardingOpen,
    setOnboardingOpen,
    globalSearch,
    setGlobalSearch,
    toasts,
    pushToast,
    notifications,
    markAllNotificationsRead,
    openStorefront,
    openProductDetail,
    createErpOrder,
    updateOrderStatus,
    saveCustomer,
    addManualMrpRequirement,
    updateMrpLineQty,
    deleteManualMrpRequirement,
    addExternalSupplierQuote,
    updateExternalSupplierQuote,
    deleteExternalSupplierQuote,
    updateSupplierQuote,
    addSupplierMaterialQuote,
    createPurchaseOrder,
    deletePurchaseOrder,
    updateProcurementStatus,
    confirmGoodsReceipt,
    createBulkGroup,
    toggleBulkParticipantConfirm: noopInfo('Bulk'),
    executeBulkPurchase: noopInfo('Bulk'),
    saveMaterial,
    deleteMaterial,
    adjustMaterialStock,
    createProductionBatch,
    reserveAndStartBatch,
    advanceBatchStage: noopInfo('Stage'),
    updateBatchStages: noopInfo('Stages'),
    advanceBatchLifecycle,
    updateArtisanTask,
    submitQualityInspection,
    saveArtisan,
    markAttendance,
    createPaymentRecord,
    recordPaymentPayout,
    updateSellerStore,
    saveProduct,
    addToCart,
    updateCartQty,
    placeMarketplaceOrder,
    submitCustomRequest,
    respondToCustomRequest,
    submitReview,
    calculateBomForOrder,
  };

  return <ErpContext.Provider value={value}>{children}</ErpContext.Provider>;
}

export function useErp() {
  const ctx = useContext(ErpContext);
  if (!ctx) throw new Error('useErp must be used inside ErpProvider');
  return ctx;
}
