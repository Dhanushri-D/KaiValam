import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ErpProvider } from './context/ErpContext';
import { ProtectedRoute, PublicOnlyRoute } from './components/ProtectedRoute';
import { LandingPage } from './pages/LandingPage';
import { GetStartedPage } from './pages/GetStartedPage';
import { ArtisanSignupPage } from './pages/auth/ArtisanSignupPage';
import { SupplierSignupPage } from './pages/auth/SupplierSignupPage';
import { CustomerSignupPage } from './pages/auth/CustomerSignupPage';
import { SignInPage } from './pages/auth/SignInPage';
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage';
import { ResetPasswordPage } from './pages/auth/ResetPasswordPage';
import { PrivacyPolicyPage, TermsPage } from './pages/LegalPages';
import { ClusterAdminPortal } from './pages/ClusterAdminPortal';
import { ArtisanErpPortal } from './pages/ArtisanErpPortal';
import { SupplierPortal } from './pages/SupplierPortal';
import { MarketplacePage } from './pages/MarketplacePage';
import { SellerOnboardingModal } from './components/SellerOnboardingModal';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ErpProvider>
          <Routes>
            {/* Public Website & Authentication */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/get-started" element={<GetStartedPage />} />
            <Route path="/privacy" element={<PrivacyPolicyPage />} />
            <Route path="/terms" element={<TermsPage />} />

            <Route
              path="/signin"
              element={
                <PublicOnlyRoute>
                  <SignInPage />
                </PublicOnlyRoute>
              }
            />
            <Route
              path="/register/artisan"
              element={
                <PublicOnlyRoute>
                  <ArtisanSignupPage />
                </PublicOnlyRoute>
              }
            />
            <Route
              path="/register/supplier"
              element={
                <PublicOnlyRoute>
                  <SupplierSignupPage />
                </PublicOnlyRoute>
              }
            />
            <Route
              path="/register/customer"
              element={
                <PublicOnlyRoute>
                  <CustomerSignupPage />
                </PublicOnlyRoute>
              }
            />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />

            {/* Public & Customer Marketplace */}
            <Route path="/marketplace" element={<MarketplacePage />} />

            {/* Role-Protected Portals */}
            <Route
              path="/admin/*"
              element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <ClusterAdminPortal />
                </ProtectedRoute>
              }
            />
            <Route
              path="/artisan/*"
              element={
                <ProtectedRoute allowedRoles={['ARTISAN']}>
                  <ArtisanErpPortal />
                </ProtectedRoute>
              }
            />
            <Route
              path="/supplier/*"
              element={
                <ProtectedRoute allowedRoles={['SUPPLIER']}>
                  <SupplierPortal />
                </ProtectedRoute>
              }
            />
            <Route
              path="/customer/*"
              element={
                <ProtectedRoute allowedRoles={['CUSTOMER']}>
                  <MarketplacePage />
                </ProtectedRoute>
              }
            />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          <SellerOnboardingModal />
        </ErpProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
