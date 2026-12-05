import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { LandingPage } from '../pages/LandingPage';
import { ClusterDashboardView } from '../pages/erp/ClusterDashboardView';
import { AuthProvider } from '../context/AuthContext';
import { ErpProvider } from '../context/ErpContext';
import { apiClient } from '../api/client';

vi.mock('../api/client', async () => {
  const actual = await vi.importActual('../api/client');
  return {
    ...actual,
    ensureCsrfCookie: vi.fn().mockResolvedValue(undefined),
    apiClient: {
      get: vi.fn(),
      post: vi.fn(),
      put: vi.fn(),
      patch: vi.fn(),
    },
  };
});

describe('Phase 8 KaiValam Landing & ERP Integration', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders KaiValam landing page with live backend overview stats', async () => {
    apiClient.post.mockRejectedValue({ response: { status: 401 } });
    apiClient.get.mockImplementation((url) => {
      if (url === '/public/overview') {
        return Promise.resolve({
          data: {
            data: {
              stats: { artisansCount: 12, suppliersCount: 5, productsCount: 28, ordersCount: 19 },
              featuredProducts: [],
            },
          },
        });
      }
      return Promise.resolve({ data: { data: [] } });
    });

    render(
      <MemoryRouter>
        <AuthProvider>
          <LandingPage />
        </AuthProvider>
      </MemoryRouter>
    );

    expect(await screen.findByText('12')).toBeInTheDocument();
    expect(screen.getByText('28')).toBeInTheDocument();
    expect(screen.getByText(/Empowering Village Artisan Clusters/i)).toBeInTheDocument();
  });

  it('loads real database-driven KPIs and rule-based insights in Admin Dashboard', async () => {
    apiClient.post.mockResolvedValueOnce({
      data: {
        data: {
          accessToken: 'adm-jwt',
          user: { id: 'adm1', fullName: 'Cluster Admin', email: 'admin@kaivalam.in', role: 'ADMIN' },
        },
      },
    });
    apiClient.get.mockImplementation((url) => {
      if (url === '/admin/dashboard') {
        return Promise.resolve({
          data: {
            data: {
              totalArtisans: 6,
              totalCustomers: 4,
              totalOrders: 9,
              pendingOrders: 3,
              inventoryStockValue: 18500,
              lowStockMaterialsCount: 2,
              pendingProcurementCount: 1,
              totalSuppliers: 3,
              activeProductionBatches: 2,
              pendingInspectionsCount: 1,
              presentTodayCount: 5,
              pendingArtisanPayments: 1200,
            },
          },
        });
      }
      if (url === '/analytics/ai-insights') {
        return Promise.resolve({
          data: {
            data: {
              engineMode: 'RULE_BASED_BACKEND_ANALYTICS',
              insights: [{ category: 'INVENTORY', severity: 'WARNING', message: 'Woollen Thread below reorder level' }],
            },
          },
        });
      }
      if (url === '/products' || url === '/inventory-transactions' || url === '/orders') {
        return Promise.resolve({ data: { data: { content: [] } } });
      }
      return Promise.resolve({ data: { data: [] } });
    });

    render(
      <MemoryRouter>
        <AuthProvider>
          <ErpProvider>
            <ClusterDashboardView onNavigate={() => {}} />
          </ErpProvider>
        </AuthProvider>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Woollen Thread below reorder level')).toBeInTheDocument();
    });
    expect(screen.getByText('Rule-Based Analytics')).toBeInTheDocument();
    expect(screen.getByText('5/6')).toBeInTheDocument();
  });

  it('shows inquiry confirmation message on landing contact form submission', async () => {
    apiClient.post.mockRejectedValue({ response: { status: 401 } });
    apiClient.get.mockResolvedValue({ data: { data: { stats: null, featuredProducts: [] } } });

    render(
      <MemoryRouter>
        <AuthProvider>
          <LandingPage />
        </AuthProvider>
      </MemoryRouter>
    );

    fireEvent.change(await screen.findByLabelText(/Your Name/i), { target: { value: 'Meena' } });
    fireEvent.change(screen.getByLabelText(/^Email/i), { target: { value: 'meena@example.com' } });
    fireEvent.change(screen.getByLabelText(/Message/i), { target: { value: 'Interested in cluster onboarding' } });
    fireEvent.click(screen.getByRole('button', { name: /Submit Inquiry/i }));

    expect(await screen.findByRole('status')).toBeInTheDocument();
  });
});
