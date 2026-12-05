import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import { ProtectedRoute } from '../components/ProtectedRoute';
import { SignInPage } from '../pages/auth/SignInPage';
import { ArtisanSignupPage } from '../pages/auth/ArtisanSignupPage';
import { GetStartedPage } from '../pages/GetStartedPage';
import { apiClient } from '../api/client';

vi.mock('../api/client', async () => {
  const actual = await vi.importActual('../api/client');
  return {
    ...actual,
    ensureCsrfCookie: vi.fn().mockResolvedValue(undefined),
    apiClient: {
      get: vi.fn(),
      post: vi.fn(),
    },
  };
});

describe('Phase 3 Authentication & Role-Protected Routing', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Default silent refresh returns 401 (unauthenticated visitor)
    apiClient.post.mockRejectedValue({ response: { status: 401, data: { message: 'Unauthorized' } } });
  });

  it('renders Get Started role selection cards without public Admin registration', async () => {
    render(
      <MemoryRouter initialEntries={['/get-started']}>
        <AuthProvider>
          <GetStartedPage />
        </AuthProvider>
      </MemoryRouter>
    );

    expect(await screen.findByRole('heading', { name: 'Artisan Registration' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Supplier Registration' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Customer Registration' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Admin Login' })).toBeInTheDocument();
    expect(screen.queryByText('Register as Admin')).not.toBeInTheDocument();
  });

  it('redirects unauthenticated users from protected routes to /signin', async () => {
    render(
      <MemoryRouter initialEntries={['/admin']}>
        <AuthProvider>
          <Routes>
            <Route path="/signin" element={<div>Sign In Screen</div>} />
            <Route
              path="/admin"
              element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <div>Secret Admin Portal</div>
                </ProtectedRoute>
              }
            />
          </Routes>
        </AuthProvider>
      </MemoryRouter>
    );

    expect(await screen.findByText('Sign In Screen')).toBeInTheDocument();
    expect(screen.queryByText('Secret Admin Portal')).not.toBeInTheDocument();
  });

  it('prevents ARTISAN from accessing /admin and redirects to /artisan', async () => {
    apiClient.post.mockResolvedValueOnce({
      data: {
        data: {
          accessToken: 'jwt-token-1',
          user: { id: 'u1', fullName: 'Meena', email: 'meena@kaivalam.in', role: 'ARTISAN' },
        },
      },
    });

    render(
      <MemoryRouter initialEntries={['/admin']}>
        <AuthProvider>
          <Routes>
            <Route path="/artisan" element={<div>Artisan Dashboard</div>} />
            <Route
              path="/admin"
              element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <div>Secret Admin Portal</div>
                </ProtectedRoute>
              }
            />
          </Routes>
        </AuthProvider>
      </MemoryRouter>
    );

    expect(await screen.findByText('Artisan Dashboard')).toBeInTheDocument();
    expect(screen.queryByText('Secret Admin Portal')).not.toBeInTheDocument();
  });

  it('shows API error banner on failed Sign In and redirects by backend role on success', async () => {
    // 1) Initial refresh 401
    apiClient.post.mockRejectedValueOnce({ response: { status: 401 } });
    // 2) Failed login attempt
    apiClient.post.mockRejectedValueOnce({
      response: { status: 401, data: { message: 'Invalid credentials' } },
    });
    // 3) Successful login attempt returning SUPPLIER role
    apiClient.post.mockResolvedValueOnce({
      data: {
        data: {
          accessToken: 'sup-jwt',
          user: { id: 'u2', fullName: 'Cauvery Yarns', email: 'cauvery@kaivalam.in', role: 'SUPPLIER' },
        },
      },
    });

    render(
      <MemoryRouter initialEntries={['/signin']}>
        <AuthProvider>
          <Routes>
            <Route path="/signin" element={<SignInPage />} />
            <Route path="/supplier" element={<div>Supplier Portal</div>} />
          </Routes>
        </AuthProvider>
      </MemoryRouter>
    );

    const idInput = await screen.findByLabelText(/Email or Phone Number/i);
    const pwInput = screen.getByLabelText(/^Password/i);
    const submitBtn = screen.getByRole('button', { name: /^Sign In$/i });

    fireEvent.change(idInput, { target: { value: 'cauvery@kaivalam.in' } });
    fireEvent.change(pwInput, { target: { value: 'WrongPass1' } });
    fireEvent.click(submitBtn);

    expect(await screen.findByText('Invalid credentials')).toBeInTheDocument();

    fireEvent.change(pwInput, { target: { value: 'CorrectPass1' } });
    fireEvent.click(submitBtn);

    expect(await screen.findByText('Supplier Portal')).toBeInTheDocument();
  });

  it('validates Artisan signup fields client-side before sending API request', async () => {
    render(
      <MemoryRouter initialEntries={['/register/artisan']}>
        <AuthProvider>
          <ArtisanSignupPage />
        </AuthProvider>
      </MemoryRouter>
    );

    const submitBtn = await screen.findByRole('button', { name: /Create Artisan Account/i });
    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(screen.getByText(/Please review the highlighted fields/i)).toBeInTheDocument();
    });
    expect(screen.getByText(/Full name is required/i)).toBeInTheDocument();
  });
});
