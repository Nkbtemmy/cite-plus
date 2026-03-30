import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

import Sidebar from './components/layout/Sidebar';
import Navbar from './components/layout/Navbar';
import DashboardHome from './pages/DashboardHome';
import ItinerariesManagement from './pages/ItinerariesManagement';
import UsersManagement from './pages/UsersManagement';
import BookingsManagement from './pages/BookingsManagement';
import Login from './pages/Login';
import { authService } from './services/api';

const ProtectedRoute = ({ children, adminOnly = false }) => {
  const authenticated = authService.isAuthenticated();
  if (!authenticated) {
    return <Navigate to="/login" replace />;
  }
  if (adminOnly && !authService.isAdmin()) {
    return <Navigate to="/" replace />;
  }
  return children;
};

const DashboardLayout = ({ children }) => (
  <div className="dashboard-layout">
    <Sidebar />
    <main className="main-content">
      <Navbar />
      <div className="content-container">
        {children}
      </div>
    </main>
  </div>
);

function App() {
  return (
    <Router basename="/dashboard">
      <Routes>
        {/* Login page - no layout */}
        <Route path="/login" element={
          authService.isAuthenticated()
            ? <Navigate to="/" replace />
            : <Login />
        } />

        {/* Dashboard pages with layout */}
        <Route path="/" element={
          <ProtectedRoute>
            <DashboardLayout>
              <DashboardHome />
            </DashboardLayout>
          </ProtectedRoute>
        } />

        <Route path="/itineraries" element={
          <ProtectedRoute>
            <DashboardLayout>
              <ItinerariesManagement />
            </DashboardLayout>
          </ProtectedRoute>
        } />

        <Route path="/itineraries/new" element={
          <ProtectedRoute>
            <DashboardLayout>
              <ItinerariesManagement />
            </DashboardLayout>
          </ProtectedRoute>
        } />

        <Route path="/users" element={
          <ProtectedRoute adminOnly>
            <DashboardLayout>
              <UsersManagement />
            </DashboardLayout>
          </ProtectedRoute>
        } />

        <Route path="/bookings" element={
          <ProtectedRoute>
            <DashboardLayout>
              <BookingsManagement />
            </DashboardLayout>
          </ProtectedRoute>
        } />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: 'var(--bg-card)',
            color: 'var(--text-main)',
            border: '1px solid var(--border-light)',
            borderRadius: '10px',
            padding: '12px 20px',
            boxShadow: 'var(--shadow-lg)',
          },
        }}
      />
    </Router>
  );
}

export default App;
