import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  ShoppingBag,
  UserCheck,
  ClipboardList,
  Users,
  Scale,
  Truck,
  Sparkles,
  Boxes,
  Factory,
  Hammer,
  CheckSquare,
  ShieldCheck,
  CalendarCheck,
  IndianRupee,
  BarChart3,
  Bot,
  Store,
  Settings,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useErp } from '../context/ErpContext';
import { PortalShell } from '../components/PortalShell';
import { ClusterDashboardView } from './erp/ClusterDashboardView';
import { OrdersView, CustomersView } from './erp/OrdersCustomersView';
import { ProcurementView } from './erp/ProcurementView';
import { InventoryView } from './erp/InventoryView';
import { ProductionWorkflowView } from './erp/ProductionWorkflowView';
import { QualityMonitoringView } from './erp/QualityMonitoringView';
import { ArtisanHrPaymentsView } from './erp/ArtisanHrPaymentsView';
import { ReportsView, AiClusterAssistantView, ErpSettingsView } from './erp/ReportsAndAiView';

export function ClusterAdminPortal() {
  const {
    state,
    aggregatedMrp,
    clusterNav,
    setClusterNav,
  } = useErp();
  const { t } = useTranslation(['admin', 'common']);
  const navigate = useNavigate();

  const shortageCount = aggregatedMrp.filter((m) => m.shortageQty > 0).length;
  const qcCount = state.qualityInspections.filter((q) => q.status === 'Pending Inspection').length;

  const navItems = [
    { key: 'dashboard', label: t('admin:nav.dashboard'), icon: LayoutDashboard },
    { key: 'orders', label: t('admin:nav.orders'), icon: ShoppingBag },
    { key: 'customers', label: t('admin:nav.customers'), icon: UserCheck },
    { key: 'mrp', label: t('admin:nav.mrp'), icon: ClipboardList, badge: shortageCount || null, dividerBefore: true },
    { key: 'suppliers', label: t('admin:nav.suppliers'), icon: Users },
    { key: 'comparison', label: t('admin:nav.comparison'), icon: Scale },
    { key: 'procurement', label: t('admin:nav.procurement'), icon: Truck },
    { key: 'bulk', label: t('admin:nav.bulk'), icon: Sparkles },
    { key: 'inventory', label: t('admin:nav.inventory'), icon: Boxes },
    { key: 'production', label: t('admin:nav.production'), icon: Factory, dividerBefore: true },
    { key: 'artisans', label: t('admin:nav.artisans'), icon: Hammer },
    { key: 'tasks', label: t('admin:nav.tasks'), icon: CheckSquare },
    { key: 'quality', label: t('admin:nav.quality'), icon: ShieldCheck, badge: qcCount || null },
    { key: 'attendance', label: t('admin:nav.attendance'), icon: CalendarCheck },
    { key: 'payments', label: t('admin:nav.payments'), icon: IndianRupee },
    { key: 'reports', label: t('admin:nav.reports'), icon: BarChart3, dividerBefore: true },
    { key: 'aiAssistant', label: t('admin:nav.aiAssistant'), icon: Bot },
    { key: 'marketplace', label: t('admin:nav.marketplace'), icon: Store },
    { key: 'settings', label: t('admin:nav.settings'), icon: Settings },
  ];

  const handleSelectNav = (key) => {
    if (key === 'marketplace') {
      navigate('/marketplace');
    } else {
      setClusterNav(key);
    }
  };

  const renderContent = () => {
    switch (clusterNav) {
      case 'dashboard':
        return <ClusterDashboardView onNavigate={setClusterNav} />;
      case 'orders':
        return (
          <OrdersView
            onNavigateMrp={() => setClusterNav('mrp')}
            onNavigateProduction={() => setClusterNav('production')}
          />
        );
      case 'customers':
        return <CustomersView />;
      case 'mrp':
      case 'suppliers':
      case 'comparison':
      case 'procurement':
      case 'bulk':
        return <ProcurementView section={clusterNav} onNavigateSection={setClusterNav} />;
      case 'inventory':
        return <InventoryView onProcureMaterial={() => setClusterNav('comparison')} />;
      case 'production':
        return (
          <ProductionWorkflowView
            mode="production"
            onNavigateProcurement={() => setClusterNav('mrp')}
            onNavigateQuality={() => setClusterNav('quality')}
          />
        );
      case 'tasks':
        return <ProductionWorkflowView mode="tasks" />;
      case 'artisans':
      case 'attendance':
      case 'payments':
        return <ArtisanHrPaymentsView section={clusterNav} />;
      case 'quality':
        return <QualityMonitoringView />;
      case 'reports':
        return <ReportsView />;
      case 'aiAssistant':
        return <AiClusterAssistantView onNavigate={setClusterNav} />;
      case 'settings':
        return <ErpSettingsView />;
      default:
        return <ClusterDashboardView onNavigate={setClusterNav} />;
    }
  };

  return (
    <PortalShell
      portalSubtitle={t('admin:portalSubtitle')}
      navItems={navItems}
      activeNav={clusterNav}
      onSelectNav={handleSelectNav}
      sidebarHeaderExtra={
        <div className="p-3 rounded-xl bg-white/10 border border-white/10 text-xs">
          <div className="text-[10px] uppercase text-[#E7AE43] font-bold">{t('admin:portalTitle')}</div>
          <div className="font-bold truncate mt-0.5">{t('common:brandName')}</div>
          <div className="text-[11px] text-[#FFF8EB]/70">
            {state.artisans.length} {t('common:roles.ARTISAN')}
          </div>
        </div>
      }
    >
      {renderContent()}
    </PortalShell>
  );
}
