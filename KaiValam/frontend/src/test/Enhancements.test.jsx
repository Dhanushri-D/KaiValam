import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import i18n, { LANG_STORAGE_KEY } from '../i18n';
import { AuthProvider } from '../context/AuthContext';
import { ErpProvider } from '../context/ErpContext';
import { ProtectedRoute } from '../components/ProtectedRoute';
import { PublicHeader } from '../components/PublicHeader';
import { PortalShell } from '../components/PortalShell';
import { StatusBadge } from '../components/StatusBadge';
import { ProductImage, CategoryImage, FallbackImage } from '../components/AppImages';
import { CustomerSignupPage } from '../pages/auth/CustomerSignupPage';
import { apiClient, API_BASE_URL, resolveBackendAssetUrl } from '../api/client';

vi.mock('../api/client', async () => {
  const actual = await vi.importActual('../api/client');
  return {
    ...actual,
    ensureCsrfCookie: vi.fn().mockResolvedValue(undefined),
    apiClient: {
      get: vi.fn(),
      post: vi.fn(),
      patch: vi.fn(),
      put: vi.fn(),
    },
  };
});

describe('Phase 7 KaiValam Enhancements (Images, Validation, EN/TA i18n, Logout)', () => {
  beforeEach(async () => {
    vi.clearAllMocks();
    window.localStorage.removeItem(LANG_STORAGE_KEY);
    await i18n.changeLanguage('en');
    apiClient.get.mockResolvedValue({ data: { data: [] } });
    apiClient.patch.mockResolvedValue({ data: { data: { preferredLanguage: 'ta' } } });
  });

  it('renders mapped craft images and handles image error fallbacks cleanly', () => {
    const { container } = render(
      <div>
        <ProductImage
          product={{ id: 'p1', name: 'Bridal Aari Embroidery Blouse', categoryName: 'Aari and Embroidery' }}
        />
        <CategoryImage category="Handmade Jewellery" />
        <FallbackImage src="/images/non-existent.jpg" alt="Missing craft" />
      </div>
    );

    const imgs = container.querySelectorAll('img');
    expect(imgs.length).toBe(3);
    expect(imgs[0].getAttribute('src')).toBe('/images/craft-aari-embroidery.jpg');
    expect(imgs[1].getAttribute('src')).toBe('/images/craft-jewellery.jpg');

    // Simulate broken image URL triggering fallback chain without crashing
    fireEvent.error(imgs[2]);
    expect(imgs[2].getAttribute('src')).toBe('/images/craft-bangles-pottery.jpg');
  });

  it('validates strong password rules, confirm password match, and translated validation messages', async () => {
    apiClient.post.mockRejectedValueOnce({ response: { status: 401 } });

    render(
      <MemoryRouter initialEntries={['/register/customer']}>
        <AuthProvider>
          <CustomerSignupPage />
        </AuthProvider>
      </MemoryRouter>
    );

    const passwordInput = await screen.findByLabelText(/^Password/i);
    const confirmInput = screen.getByLabelText(/^Confirm Password/i);

    fireEvent.change(passwordInput, { target: { value: 'WeakPass1' } });
    fireEvent.blur(passwordInput);
    fireEvent.change(confirmInput, { target: { value: 'Mismatch1!' } });
    fireEvent.blur(confirmInput);

    expect(
      await screen.findByText(/Use 8\+ characters with uppercase, lowercase, a number, and a special character/i)
    ).toBeInTheDocument();
    expect(await screen.findByText(/Passwords do not match/i)).toBeInTheDocument();

    // Switch language to Tamil and verify labels + validation messages update immediately
    fireEvent.click(screen.getAllByRole('button', { name: 'தமிழ்' })[0]);
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'வாடிக்கையாளர் பதிவு' })).toBeInTheDocument();
    });
  });

  it('switches UI, status badges, and persists authenticated user language preference between EN and TA', async () => {
    apiClient.post.mockResolvedValueOnce({
      data: {
        data: {
          accessToken: 'jwt-ta',
          user: { id: 'u1', fullName: 'Meena', email: 'meena@kaivalam.test', role: 'ARTISAN', preferredLanguage: 'ta' },
        },
      },
    });

    render(
      <MemoryRouter>
        <AuthProvider>
          <PublicHeader />
          <StatusBadge status="IN_PRODUCTION" />
        </AuthProvider>
      </MemoryRouter>
    );

    // Restores authenticated user's saved Tamil preference automatically
    expect(await screen.findByText('உற்பத்தியில் உள்ளது')).toBeInTheDocument();
    expect(window.localStorage.getItem(LANG_STORAGE_KEY)).toBe('ta');

    // Switching back to English restores English labels & persists preference via API
    fireEvent.click(screen.getAllByRole('button', { name: /English/i })[0]);
    await waitFor(() => {
      expect(screen.getByText('In Production')).toBeInTheDocument();
    });
    expect(apiClient.patch).toHaveBeenCalledWith('/users/me/language', { language: 'en' });
  });

  it('logs out, calls backend /auth/logout, redirects to /, and blocks protected route access', async () => {
    // Initial session restore returns ADMIN user
    apiClient.post
      .mockResolvedValueOnce({
        data: {
          data: {
            accessToken: 'admin-jwt',
            user: { id: 'adm-1', fullName: 'Demo Admin', email: 'admin.demo@kaivalam.test', role: 'ADMIN', preferredLanguage: 'en' },
          },
        },
      })
      .mockResolvedValueOnce({ data: { success: true } });

    render(
      <MemoryRouter initialEntries={['/admin']}>
        <AuthProvider>
          <ErpProvider>
            <Routes>
              <Route path="/" element={<div>Public Landing Page</div>} />
              <Route path="/signin" element={<div>Sign In Required</div>} />
              <Route
                path="/admin"
                element={
                  <ProtectedRoute allowedRoles={['ADMIN']}>
                    <PortalShell
                      portalSubtitle="Admin Control Center"
                      navItems={[]}
                      activeNav="dashboard"
                      onSelectNav={() => {}}
                    >
                      <div>Protected Admin Workspace</div>
                    </PortalShell>
                  </ProtectedRoute>
                }
              />
            </Routes>
          </ErpProvider>
        </AuthProvider>
      </MemoryRouter>
    );

    expect(await screen.findByText('Protected Admin Workspace')).toBeInTheDocument();

    // Open account dropdown and click Logout
    fireEvent.click(screen.getByRole('button', { name: /Demo Admin/i }));
    fireEvent.click(await screen.findByRole('button', { name: /Logout/i }));

    expect(await screen.findByText('Public Landing Page')).toBeInTheDocument();
    expect(apiClient.post).toHaveBeenCalledWith('/auth/logout');
    expect(screen.queryByText('Protected Admin Workspace')).not.toBeInTheDocument();
  });

  it('closes the account menu on outside click and saves editable profile fields', async () => {
    const user = {
      id: 'admin-profile-1',
      fullName: 'Demo Admin',
      email: 'admin.demo@kaivalam.test',
      phone: '+919000001001',
      role: 'ADMIN',
      profileImageUrl: '/images/hero-artisans.jpg',
      preferredLanguage: 'en',
    };
    apiClient.post.mockResolvedValueOnce({
      data: { data: { accessToken: 'admin-jwt', user } },
    });
    apiClient.patch.mockResolvedValueOnce({
      data: { data: { ...user, fullName: 'Updated Admin', phone: '+919000001002' } },
    });

    render(
      <MemoryRouter initialEntries={['/admin']}>
        <AuthProvider>
          <ErpProvider>
            <PortalShell
              portalSubtitle="Admin Control Center"
              navItems={[]}
              activeNav="dashboard"
              onSelectNav={() => {}}
            >
              <div>Admin Workspace</div>
            </PortalShell>
          </ErpProvider>
        </AuthProvider>
      </MemoryRouter>
    );

    const accountButton = await screen.findByRole('button', { name: /Demo Admin/i });
    fireEvent.click(accountButton);
    expect(screen.getByText('Signed in as')).toBeInTheDocument();
    fireEvent.pointerDown(document.body);
    await waitFor(() => expect(screen.queryByText('Signed in as')).not.toBeInTheDocument());

    fireEvent.click(accountButton);
    fireEvent.click(await screen.findByRole('button', { name: 'Edit profile' }));
    const nameField = await screen.findByLabelText('Full name');
    fireEvent.change(nameField, { target: { value: 'Updated Admin' } });
    fireEvent.change(screen.getByLabelText('Phone number'), { target: { value: '+919000001002' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(apiClient.patch).toHaveBeenCalledWith('/users/me/profile', {
      fullName: 'Updated Admin',
      phone: '+919000001002',
      profileImageUrl: '/images/hero-artisans.jpg',
    });
    expect(screen.getByRole('button', { name: /Updated Admin/i })).toBeInTheDocument();
  });

  it('resolves deployed backend API URL and backend-hosted uploaded image paths', () => {
    expect(API_BASE_URL).toBe('https://kaivalam.onrender.com/api/v1');
    expect(resolveBackendAssetUrl('/api/v1/files/avatar.jpg')).toBe(
      'https://kaivalam.onrender.com/api/v1/files/avatar.jpg'
    );
    expect(resolveBackendAssetUrl('/images/hero-artisans.jpg')).toBe('/images/hero-artisans.jpg');

    const { container } = render(
      <FallbackImage src="/api/v1/files/avatar.jpg" alt="Uploaded Avatar" />
    );
    const img = container.querySelector('img');
    expect(img).toHaveAttribute('src', 'https://kaivalam.onrender.com/api/v1/files/avatar.jpg');
  });
});
