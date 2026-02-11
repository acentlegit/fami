import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider, useAuth } from './context/AuthContext';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import AcceptInvite from './pages/AcceptInvite';
import Dashboard from './pages/Dashboard';
import Families from './pages/Families';
import Members from './pages/Members';
import FamilyTree from './pages/FamilyTree';
import Memories from './pages/Memories';
import MediaGallery from './pages/MediaGallery';
import Events from './pages/Events';
import VideoCalls from './pages/VideoCalls';
import Settings from './pages/Settings';
import Notifications from './pages/Notifications';
import AdminPanel from './pages/AdminPanel';
import AdminDashboard from './pages/AdminDashboard';
import SuperAdmin from './pages/SuperAdmin';
import Onboarding from './pages/Onboarding';
import GoogleDriveCallback from './pages/GoogleDriveCallback';

const queryClient = new QueryClient();

const PrivateRoute: React.FC<{ children: React.ReactElement }> = ({ children }) => {
  const { token, loading } = useAuth();

  console.log('🔍 PrivateRoute - Rendering component');
  console.log('🔍 Current URL:', window.location.pathname);

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh'
      }}>
        <div className="spinner" />
      </div>
    );
  }

  return token ? children : <Navigate to="/login" />;
};

const RootRedirect: React.FC = () => {
  const { user, loading } = useAuth();

  console.log('🔍 RootRedirect - User:', user?.email, 'Role:', user?.role, 'isSuperAdmin:', user?.isSuperAdmin);

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh'
      }}>
        <div className="spinner" />
      </div>
    );
  }

  // Redirect based on user role
  if (user) {
    if (user.role === 'SUPER_ADMIN' || user.isSuperAdmin) {
      console.log('✅ RootRedirect - Redirecting Super Admin to /super-admin');
      return <Navigate to="/super-admin" replace />;
    } else if (user.role === 'ADMIN') {
      console.log('✅ RootRedirect - Redirecting Admin to /admin-dashboard');
      return <Navigate to="/admin-dashboard" replace />;
    }
  }

  console.log('✅ RootRedirect - Redirecting to /dashboard');
  return <Navigate to="/dashboard" replace />;
};

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <Router>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password/:token" element={<ResetPassword />} />
            <Route path="/accept-invite/:token" element={<AcceptInvite />} />
            <Route
              path="/super-admin"
              element={
                <PrivateRoute>
                  <SuperAdmin />
                </PrivateRoute>
              }
            />
            <Route
              path="/admin-dashboard"
              element={
                <PrivateRoute>
                  <AdminDashboard />
                </PrivateRoute>
              }
            />
            <Route
              path="/dashboard"
              element={
                <PrivateRoute>
                  <Dashboard />
                </PrivateRoute>
              }
            />
            <Route
              path="/families"
              element={
                <PrivateRoute>
                  <Families />
                </PrivateRoute>
              }
            />
            <Route
              path="/members"
              element={
                <PrivateRoute>
                  <Members />
                </PrivateRoute>
              }
            />
            <Route
              path="/family-tree"
              element={
                <PrivateRoute>
                  <FamilyTree />
                </PrivateRoute>
              }
            />
            <Route
              path="/memories"
              element={
                <PrivateRoute>
                  <Memories />
                </PrivateRoute>
              }
            />
            <Route
              path="/media"
              element={
                <PrivateRoute>
                  <MediaGallery />
                </PrivateRoute>
              }
            />
            <Route
              path="/events"
              element={
                <PrivateRoute>
                  <Events />
                </PrivateRoute>
              }
            />
            <Route
              path="/video-calls"
              element={
                <PrivateRoute>
                  <VideoCalls />
                </PrivateRoute>
              }
            />
            <Route
              path="/settings"
              element={
                <PrivateRoute>
                  <Settings />
                </PrivateRoute>
              }
            />
            <Route
              path="/notifications"
              element={
                <PrivateRoute>
                  <Notifications />
                </PrivateRoute>
              }
            />
            <Route
              path="/admin"
              element={
                <PrivateRoute>
                  <AdminPanel />
                </PrivateRoute>
              }
            />
            <Route
              path="/admin/:familyId"
              element={
                <PrivateRoute>
                  <AdminPanel />
                </PrivateRoute>
              }
            />
            <Route path="/onboarding" element={<Onboarding />} />
            <Route
              path="/auth/google/callback"
              element={
                <PrivateRoute>
                  <GoogleDriveCallback />
                </PrivateRoute>
              }
            />
            <Route path="/" element={<RootRedirect />} />
          </Routes>
        </Router>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
