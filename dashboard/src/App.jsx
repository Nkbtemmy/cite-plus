import React, { useState } from 'react';
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  Outlet,
} from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

import Sidebar from './components/layout/Sidebar';
import Navbar from './components/layout/Navbar';
import DashboardHome from './pages/DashboardHome';
import ItinerariesManagement from './pages/ItinerariesManagement';
import UsersManagement from './pages/UsersManagement';
import PlannerApplicationsManagement from './pages/PlannerApplicationsManagement';
import BookingsManagement from './pages/BookingsManagement';
import Profile from './pages/Profile';
import Login from './pages/Login';
import { authService } from './services/api';

/* ── Route guards ── */
const ProtectedRoute = ({ adminOnly = false }) => {
  if (!authService.isAuthenticated()) return <Navigate to="/login" replace />;
  if (adminOnly && !authService.isAdmin()) return <Navigate to="/" replace />;
  return <Outlet />;
};

/* ── Shared layout — one instance, state persists across routes ── */
const DashboardLayout = () => {
  const [collapsed, setCollapsed]   = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div
      className="dashboard-layout"
      style={{ '--sidebar-w': collapsed ? '64px' : '260px' }}
    >
      <Sidebar
        collapsed={collapsed}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        onToggleCollapse={() => setCollapsed(c => !c)}
      />

      <main className="main-content">
        <Navbar
          collapsed={collapsed}
          onMobileMenuClick={() => setMobileOpen(o => !o)}
          onToggleCollapse={() => setCollapsed(c => !c)}
        />
        <div className="content-container">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

/* ── App ── */
function App() {
  return (
    <Router basename="/dashboard">
      <Routes>
        {/* Public */}
        <Route
          path="/login"
          element={
            authService.isAuthenticated()
              ? <Navigate to="/" replace />
              : <Login />
          }
        />

        {/* Protected — single DashboardLayout wraps all pages */}
        <Route element={<ProtectedRoute />}>
          <Route element={<DashboardLayout />}>
            <Route index                  element={<DashboardHome />} />
            <Route path="itineraries"     element={<ItinerariesManagement />} />
            <Route path="itineraries/new" element={<ItinerariesManagement />} />
            <Route path="bookings"        element={<BookingsManagement />} />
            <Route path="profile"         element={<Profile />} />

            {/* Admin-only nested guard */}
            <Route element={<ProtectedRoute adminOnly />}>
              <Route path="users" element={<UsersManagement />} />
              <Route path="applications" element={<PlannerApplicationsManagement />} />
            </Route>
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#ffffff',
            color: '#0f172a',
            border: '1px solid #e2e8f0',
            borderRadius: '10px',
            padding: '12px 20px',
            boxShadow: '0 10px 30px rgba(0,0,0,0.12)',
          },
        }}
      />
    </Router>
  );
}

export default App;
