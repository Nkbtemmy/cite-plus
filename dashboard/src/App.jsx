import React, { useState, useEffect } from 'react';
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  Outlet,
  useLocation,
} from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

/* ── Scroll to top on route change ── */
const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    const container = document.querySelector('.content-container');
    if (container) container.scrollTop = 0;
  }, [pathname]);
  return null;
};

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
  const location = useLocation();
  if (!authService.isAuthenticated()) {
    return <Navigate to={`/dashboard/login?redirect=${encodeURIComponent(location.pathname)}`} replace />;
  }
  if (adminOnly && !authService.isAdmin()) return <Navigate to="/dashboard" replace />;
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
    <Router>
      <ScrollToTop />
      <Routes>
        {/* Public */}
        <Route
          path="/dashboard/login"
          element={
            authService.isAuthenticated()
              ? <Navigate to="/dashboard" replace />
              : <Login />
          }
        />

        {/* Protected — single DashboardLayout wraps all pages */}
        <Route element={<ProtectedRoute />}>
          <Route element={<DashboardLayout />}>
            <Route path="/dashboard"                  element={<DashboardHome />} />
            <Route path="/dashboard/itineraries"     element={<ItinerariesManagement />} />
            <Route path="/dashboard/itineraries/new" element={<ItinerariesManagement />} />
            <Route path="/dashboard/bookings"        element={<BookingsManagement />} />
            <Route path="/dashboard/profile"         element={<Profile />} />

            {/* Admin-only nested guard */}
            <Route element={<ProtectedRoute adminOnly />}>
              <Route path="/dashboard/users" element={<UsersManagement />} />
              <Route path="/dashboard/applications" element={<PlannerApplicationsManagement />} />
            </Route>
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/dashboard" replace />} />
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
