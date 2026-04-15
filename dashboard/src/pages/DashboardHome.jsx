import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, Map, BookOpen, Star, TrendingUp, ArrowRight, Plus, FileText } from 'lucide-react';
import { adminService, authService, itineraryService, bookingService } from '../services/api';

const StatCard = ({ label, value, icon, color, sub }) => (
  <div className="card stat-card">
    <div className="stat-content">
      <span className="stat-label">{label}</span>
      <span className="stat-value">{value}</span>
      {sub && <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{sub}</span>}
    </div>
    <div className="stat-icon" style={{ background: `${color}20`, color }}>
      {icon}
    </div>
  </div>
);

const StatusBadge = ({ status }) => {
  const map = {
    PUBLISHED: { color: '#0e8e8e', bg: '#e6f7f7', border: '#b2dfdb' },
    DRAFT:     { color: '#8a7344', bg: '#fdf6e8', border: '#f0dfb4' },
    ARCHIVED:  { color: '#6f6f6f', bg: '#f4f4f4', border: '#ddd' },
    PENDING:   { color: '#8a7344', bg: '#fdf6e8', border: '#f0dfb4' },
    CONFIRMED: { color: '#0e8e8e', bg: '#e6f7f7', border: '#b2dfdb' },
    CANCELLED: { color: '#9a3c3c', bg: '#fdf0f0', border: '#f0c4c4' },
    COMPLETED: { color: '#4a6078', bg: '#eef2f7', border: '#cdd7e1' },
  };
  const s = map[status] || { color: '#6f6f6f', bg: '#f4f4f4', border: '#ddd' };
  return (
    <span style={{
      background: s.bg, color: s.color, border: `1px solid ${s.border}`,
      padding: '3px 10px', borderRadius: 4, fontSize: '0.73rem', fontWeight: 700, letterSpacing: '0.3px',
    }}>{status}</span>
  );
};

const DashboardHome = () => {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const user = authService.getCurrentUser();
  const isAdmin = authService.isAdmin();

  useEffect(() => {
    if (isAdmin) {
      // Admin — full platform stats
      adminService.getStats()
        .then(res => setData(res.data.data))
        .catch(() => setError('Could not load stats.'))
        .finally(() => setLoading(false));
    } else {
      // Planner — own itineraries + bookings
      Promise.all([
        itineraryService.getAll({ limit: 50 }),
        bookingService.getMyBookings(),
      ])
        .then(([itRes, bkRes]) => {
          const itineraries = itRes.data.data || [];
          const bookings = bkRes.data.data || [];
          setData({
            stats: {
              totalItineraries: itineraries.length,
              publishedItineraries: itineraries.filter(i => i.status === 'PUBLISHED').length,
              totalBookings: bookings.length,
              pendingBookings: bookings.filter(b => b.status === 'PENDING').length,
            },
            recentItineraries: itineraries.slice(0, 5),
            recentBookings: bookings.slice(0, 5),
          });
        })
        .catch(() => setError('Could not load data.'))
        .finally(() => setLoading(false));
    }
  }, []);

  if (loading) {
    return (
      <div className="dashboard-home animate-in">
        <div style={{ padding: 60, textAlign: 'center', color: 'var(--text-muted)' }}>Loading dashboard...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard-home animate-in">
        <div className="card" style={{ padding: 60, textAlign: 'center' }}>
          <p style={{ color: 'var(--text-muted)', marginBottom: 16 }}>{error}</p>
          <button className="btn btn-primary" onClick={() => window.location.reload()}>Retry</button>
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
        <div>
          <h1>Welcome, {user?.firstName || 'User'}</h1>
          <p>{isAdmin ? "Here's what's happening on CitePlus Rwanda." : 'Your itineraries and bookings at a glance.'}</p>
        </div>
        <button className="btn btn-primary" onClick={() => navigate('/dashboard/itineraries')}>
          <Plus size={18} /> New Itinerary
        </button>
      </header>

      <section className="stats-grid">
        {isAdmin ? (
          <>
            <StatCard label="Total Users" value={stats.totalUsers ?? '—'} icon={<Users size={22} />} color="#3b82f6" />
            <StatCard label="Total Itineraries" value={stats.totalItineraries ?? '—'} icon={<Map size={22} />} color="#12a6a6" sub={`${stats.publishedItineraries ?? 0} published`} />
            <StatCard label="Total Bookings" value={stats.totalBookings ?? '—'} icon={<BookOpen size={22} />} color="#22c55e" />
            <StatCard label="Total Reviews" value={stats.totalReviews ?? '—'} icon={<Star size={22} />} color="#f59e0b" />
          </>
        ) : (
          <>
            <StatCard label="My Itineraries" value={stats.totalItineraries ?? 0} icon={<Map size={22} />} color="#12a6a6" sub={`${stats.publishedItineraries ?? 0} published`} />
            <StatCard label="My Bookings" value={stats.totalBookings ?? 0} icon={<BookOpen size={22} />} color="#22c55e" sub={stats.pendingBookings ? `${stats.pendingBookings} pending` : null} />
          </>
        )}
      </section>

      <section className="main-grid">
        {/* Recent Bookings */}
        <div className="card grid-content">
          <div className="card-header">
            <h3>Recent Bookings</h3>
            <button className="btn-text" onClick={() => navigate('/dashboard/bookings')}>
              View All <ArrowRight size={16} />
            </button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {recentBookings.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '20px 0' }}>No bookings yet.</p>
            ) : recentBookings.map((b) => (
              <div key={b.id} style={{
                display: 'flex', alignItems: 'center', gap: 12,
                padding: 12, borderRadius: 10, border: '1px solid var(--border-light)',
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
            <button className="btn-text" onClick={() => navigate('/dashboard/itineraries')}>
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
                    {it.planner ? `by ${it.planner.firstName} ${it.planner.lastName} · ` : ''}{it._count?.bookings || 0} bookings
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
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 16 }}>
          {[
            { label: 'New Itinerary', icon: <Plus size={22} />, color: '#12a6a6', path: '/dashboard/itineraries' },
            { label: 'My Bookings', icon: <BookOpen size={22} />, color: '#22c55e', path: '/dashboard/bookings' },
            ...(isAdmin
              ? [
                  { label: 'Manage Users', icon: <Users size={22} />, color: '#3b82f6', path: '/dashboard/users' },
                  { label: 'Applications', icon: <FileText size={22} />, color: '#8b5cf6', path: '/dashboard/applications' },
                ]
              : [
                  { label: 'All Itineraries', icon: <Map size={22} />, color: '#f59e0b', path: '/dashboard/itineraries' },
                ]
            ),
          ].map((a) => (
            <button key={a.label} onClick={() => navigate(a.path)} style={{
              background: 'var(--bg-main)', border: '1px solid var(--border-light)',
              borderRadius: 12, padding: '20px 16px', display: 'flex', flexDirection: 'column',
              alignItems: 'center', gap: 10, cursor: 'pointer', transition: 'all 0.2s',
              fontFamily: 'inherit',
            }}
              onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-3px)'}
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
        .dashboard-home { display: flex; flex-direction: column; gap: 28px; }
        .page-header { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 16px; }
        .page-header h1 { font-size: 1.6rem; font-weight: 700; margin: 0; }
        .page-header p { color: var(--text-muted); font-size: 0.9rem; margin: 4px 0 0; }
        .stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; }
        .stat-card { display: flex; justify-content: space-between; align-items: center; padding: 22px; }
        .stat-label { display: block; font-size: 0.78rem; font-weight: 600; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.5px; }
        .stat-value { display: block; font-size: 1.8rem; font-weight: 700; margin: 4px 0; }
        .stat-icon { width: 50px; height: 50px; border-radius: 12px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
        .main-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
        .grid-content { padding: 24px; }
        .card-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
        .card-header h3 { font-size: 1rem; font-weight: 700; margin: 0; }
        .btn-text { display: flex; align-items: center; gap: 4px; background: transparent; color: var(--primary); font-weight: 600; font-size: 0.85rem; border: none; cursor: pointer; }
        @media (max-width: 900px) { .main-grid { grid-template-columns: 1fr; } }
      `}</style>
    </div>
  );
};

export default DashboardHome;
