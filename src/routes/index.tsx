import type { ReactNode } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import Layout from '../components/Layout';
import LoginPage from '../pages/auth/LoginPage';
import ProprietaireDashboardPage from '../pages/proprietaire/dashboard/ProprietaireDashboardPage';
import VehiculesPage from '../pages/proprietaire/vehicules/VehiculesPage';
import VehiculeDetailPage from '../pages/proprietaire/vehicules/VehiculeDetailPage';
import AssurancesPage from '../pages/proprietaire/assurances/AssurancesPage';
import InterventionsPage from '../pages/proprietaire/interventions/InterventionsPage';
import AdminDashboardPage from '../pages/admin/dashboard/AdminDashboardPage';
import AdminUsersPage from '../pages/admin/users/AdminUsersPage';
import AdminRappelsPage from '../pages/admin/rappels/AdminRappelsPage';

export function ProtectedRoute({
  children,
  adminOnly = false,
}: {
  children: ReactNode;
  adminOnly?: boolean;
}) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          height: '100vh',
          color: 'var(--text-main)',
        }}
      >
        Chargement...
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;
  if (adminOnly && user.role !== 'ADMINISTRATEUR') return <Navigate to="/" replace />;

  return <>{children}</>;
}

export function PublicOnlyRoute({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (user) return <Navigate to="/" replace />;
  return <>{children}</>;
}

export function RoleBasedDashboard() {
  const { user } = useAuth();
  if (user?.role === 'ADMINISTRATEUR') {
    return <Navigate to="/admin/dashboard" replace />;
  }
  return <ProprietaireDashboardPage />;
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route
        path="/login"
        element={
          <PublicOnlyRoute>
            <LoginPage />
          </PublicOnlyRoute>
        }
      />

      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route index element={<RoleBasedDashboard />} />

        {/* Routes Propriétaire */}
        <Route path="vehicules" element={<VehiculesPage />} />
        <Route path="vehicules/:id" element={<VehiculeDetailPage />} />
        <Route path="assurances" element={<AssurancesPage />} />
        <Route path="interventions" element={<InterventionsPage />} />

        {/* Routes Administrateur */}
        <Route
          path="admin/dashboard"
          element={
            <ProtectedRoute adminOnly>
              <AdminDashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="admin/utilisateurs"
          element={
            <ProtectedRoute adminOnly>
              <AdminUsersPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="admin/rappels"
          element={
            <ProtectedRoute adminOnly>
              <AdminRappelsPage />
            </ProtectedRoute>
          }
        />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

