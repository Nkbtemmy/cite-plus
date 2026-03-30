import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

// Layout Components
import Sidebar from './components/layout/Sidebar';
import Navbar from './components/layout/Navbar';

// Pages
import DashboardHome from './pages/DashboardHome';
import ActivitiesList from './pages/ActivitiesList';
// Placeholder for other pages to avoid breakages
const Placeholder = ({ title }) => (
  <div className="card" style={{ padding: '40px', textAlign: 'center' }}>
    <h2>{title} Under Construction</h2>
    <p>We are working hard to build this feature for you.</p>
  </div>
);

// Auth Guard
import { authService } from './services/auth';

const PrivateRoute = ({ children }) => {
  // For demo purposes, we'll allow access if no token but show mock data
  // In real app, uncomment this:
  // const isAuthenticated = authService.isAuthenticated();
  // return isAuthenticated ? children : <Navigate to="/login" />;
  return children;
};

function App() {
  return (
    <Router>
      <div className="dashboard-layout">
        <Sidebar />
        <main className="main-content">
          <Navbar />
          <div className="content-container">
            <Routes>
              <Route path="/" element={<PrivateRoute><DashboardHome /></PrivateRoute>} />
              <Route path="/activities" element={<PrivateRoute><ActivitiesList /></PrivateRoute>} />
              <Route path="/itineraries" element={<PrivateRoute><Placeholder title="Itineraries Management" /></PrivateRoute>} />
              <Route path="/subscriptions" element={<PrivateRoute><Placeholder title="Subscriptions Management" /></PrivateRoute>} />
              <Route path="/users" element={<PrivateRoute><Placeholder title="User Management" /></PrivateRoute>} />
              <Route path="/settings" element={<PrivateRoute><Placeholder title="Settings" /></PrivateRoute>} />
              
              {/* Fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>
        </main>
        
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
      </div>
    </Router>
  );
}

export default App;
