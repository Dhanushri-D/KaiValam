import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth, getDashboardPathForRole } from '../context/AuthContext';

export function ProtectedRoute({ allowedRoles, children }) {
  const { user, loading, isAuthenticated } = useAuth();
  const { t } = useTranslation('common');
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-dvh flex items-center justify-center bg-[#F8F6F0] text-[#245B45]">
        <div className="text-center space-y-2">
          <div className="w-10 h-10 rounded-full border-4 border-[#245B45]/20 border-t-[#245B45] animate-spin mx-auto" />
          <p className="text-xs font-bold">{t('states.loading')}</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/signin" state={{ from: location.pathname }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={getDashboardPathForRole(user.role)} replace />;
  }

  return children;
}

export function PublicOnlyRoute({ children }) {
  const { user, loading, isAuthenticated } = useAuth();

  if (loading) {
    return (
      <div className="min-h-dvh flex items-center justify-center bg-[#F8F6F0] text-[#245B45]">
        <div className="w-8 h-8 rounded-full border-4 border-[#245B45]/20 border-t-[#245B45] animate-spin" />
      </div>
    );
  }

  if (isAuthenticated && user) {
    return <Navigate to={getDashboardPathForRole(user.role)} replace />;
  }

  return children;
}

