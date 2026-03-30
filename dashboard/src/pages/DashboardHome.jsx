import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, Map, BookOpen, Star, TrendingUp, ArrowRight, Plus, CheckCircle, Clock } from 'lucide-react';
import { adminService, authService } from '../services/api';

const StatCard = ({ label, value, icon, color, trend, sub }) => (
  <div className="card stat-card">
    <div className="stat-content">
      <span className="stat-label">{label}</span>
      <span className="stat-value">{value}</span>
      {sub && <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{sub}</span>}
      {trend && (
        <div className="stat-trend trend-up">
          <TrendingUp size={14} />
          <span>{trend}</span>
        </div>
      )}
    </div>
    <div className="stat-icon" style={{ background: `${color}20`, color }}>
      {icon}
    </div>
  </div>
);

const StatusBadge = ({ status }) => {
  const map = {
    PUBLISHED: { color: '#22c55e', label: 'Published' },
    DRAFT: { color: '#f59e0b', label: 'Draft' },
    ARCHIVED: { color: '#6b7280', label: 'Archived' },
    PENDING: { color: '#f59e0b', label: 'Pending' },
    CONFIRMED: { color: '#22c55e', label: 'Confirmed' },
    CANCELLED: { color: '#ef4444', label: 'Cancelled' },
    COMPLETED: { color: '#3b82f6', label: 'Completed' },
  };
  const s = map[status] || { color: '#6b7280', label: status };
  return (
    <span style={{
      background: `${s.color}20`,
      color: s.color,
      padding: '3px 10px',
      borderRadius: 20,
      fontSize: '0.78rem',
      fontWeight: 600,
    }}>{s.label}</span>
  );
};

const DashboardHome = () => {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const user = authService.getCurrentUser();

  useEffect(() => {
    adminService.getStats()
      .then(res => setData(res.data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="dashboard-home animate-in">
        <div style={{ padding: '60px', textAlign: 'center', color: 'var(--text-muted)' }}>
          Loading dashboard...
        </div>
      </div>
    );
  }

  const stats = data?.stats || {};
  const recentBookings = data?.recentBookings || [];
  const recentItineraries = data?.recentItineraries || [];

  return (
    <div className="dashboard-home animate-in">
      <header className="page-header">
        <div className="header-text">
          <h1>Welcome, {user?.firstName || 'Admin'} 👋</h1>
          <p>Here's what's happening on CitePlus Rwanda today.</p>
        </div>
        <button className="btn btn-primary" onClick={() => navigate('/itineraries/new')}>
          <Plus size={18} /> New Itinerary
        </button>
      </header>

      <section className="stats-grid">
        <StatCard label="Total Users" value={stats.totalUsers ?? '—'} icon={<Users size={22} />} color="#3b82f6" />
        <StatCard label="Total Itineraries" value={stats.totalItineraries ?? '—'} icon={<Map size={22} />} color="#0ea5e9" sub={`${stats.publishedItineraries ?? 0} published`} />
        <StatCard label="Total Bookings" value={stats.totalBookings ?? '—'} icon={<BookOpen size={22} />} color="#22c55e" />
        <StatCard label="Total Reviews" value={stats.totalReviews ?? '—'} icon={<Star size={22} />} color="#f59e0b" />
      </section>

      <section className="main-grid">
        {/* Recent Bookings */}
        <div className="card grid-content">
          <div className="card-header">
            <h3>Recent Bookings</h3>
            <button className="btn-text" onClick={() => navigate('/bookings')}>
              View All <ArrowRight size={16} />
            </button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {recentBookings.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '20px 0' }}>No bookings yet.</p>
            ) : recentBookings.map((b) => (
              <div key={b.id} style={{
                display: 'flex', alignItems: 'center', gap: 12,
                padding: 12, borderRadius: 10, border: '1px solid var(--border-light)'
              }}>
                <div style={{
                  width: 36, height: 36, borderRadius: '50%',
                  background: 'var(--bg-main)', display: 'flex', alignItems: 'center',
                  justifyContent: 'center', fontWeight: 700, color: 'var(--primary)',
                  fontSize: '0.8rem', flexShrink: 0,
                }}>
                  {b.user?.firstName?.[0]}{b.user?.lastName?.[0]}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {b.user?.firstName} {b.user?.lastName}
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {b.itinerary?.title}
                  </div>
                </div>
                <StatusBadge status={b.status} />
              </div>
            ))}
          </div>
        </div>

        {/* Recent Itineraries */}
        <div className="card grid-content">
          <div className="card-header">
            <h3>Recent Itineraries</h3>
            <button className="btn-text" onClick={() => navigate('/itineraries')}>
              View All <ArrowRight size={16} />
            </button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {recentItineraries.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '20px 0' }}>No itineraries yet.</p>
            ) : recentItineraries.map((it) => (
              <div key={it.id} style={{
                padding: 12, borderRadius: 10, border: '1px solid var(--border-light)',
                display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8,
              }}>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {it.title}
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    by {it.planner?.firstName} {it.planner?.lastName} · {it._count?.bookings || 0} bookings
                  </div>
                </div>
                <StatusBadge status={it.status} />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="card" style={{ padding: 24 }}>
        <h3 style={{ marginBottom: 20 }}>Quick Actions</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16 }}>
          {[
            { label: 'New Itinerary', icon: <Plus size={22} />, color: '#0ea5e9', action: () => navigate('/itineraries/new') },
            { label: 'Manage Users', icon: <Users size={22} />, color: '#3b82f6', action: () => navigate('/users') },
            { label: 'All Bookings', icon: <BookOpen size={22} />, color: '#22c55e', action: () => navigate('/bookings') },
            { label: 'All Itineraries', icon: <Map size={22} />, color: '#f59e0b', action: () => navigate('/itineraries') },
          ].map((a) => (
            <button key={a.label} onClick={a.action} style={{
              background: 'var(--bg-main)', border: '1px solid var(--border-light)',
              borderRadius: 12, padding: '20px 16px', display: 'flex', flexDirection: 'column',
              alignItems: 'center', gap: 10, cursor: 'pointer', transition: 'all 0.2s',
              fontFamily: 'inherit',
            }}
              onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-4px)'}
              onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
            >
              <div style={{ width: 46, height: 46, borderRadius: 12, background: `${a.color}20`, color: a.color, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {a.icon}
              </div>
              <span style={{ fontWeight: 600, fontSize: '0.85rem', color: 'var(--text-main)' }}>{a.label}</span>
            </button>
          ))}
        </div>
      </section>

      <style>{`
        .dashboard-home { display: flex; flex-direction: column; gap: 32px; }
        .page-header { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 16px; }
        .page-header h1 { font-size: 1.75rem; font-weight: 700; margin: 0; }
        .page-header p { color: var(--text-muted); font-size: 0.95rem; margin: 4px 0 0; }
        .stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 20px; }
        .stat-card { display: flex; justify-content: space-between; align-items: center; padding: 24px; }
        .stat-label { display: block; font-size: 0.8rem; font-weight: 600; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.5px; }
        .stat-value { display: block; font-size: 1.9rem; font-weight: 700; margin: 4px 0; }
        .stat-icon { width: 52px; height: 52px; border-radius: 12px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
        .stat-trend { display: flex; align-items: center; gap: 4px; font-size: 0.8rem; margin-top: 4px; }
        .trend-up { color: var(--success, #22c55e); }
        .main-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; }
        .card-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; }
        .card-header h3 { font-size: 1.05rem; font-weight: 700; margin: 0; }
        .btn-text { display: flex; align-items: center; gap: 4px; background: transparent; color: var(--primary); font-weight: 600; font-size: 0.88rem; border: none; cursor: pointer; }
        @media (max-width: 900px) { .main-grid { grid-template-columns: 1fr; } }
      `}</style>
    </div>
  );
};

export default DashboardHome;
