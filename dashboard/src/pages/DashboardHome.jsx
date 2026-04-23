import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users, Map, BookOpen, Star, TrendingUp, ArrowRight, Plus, FileText,
  DollarSign, Activity, Calendar, Award, BarChart3,
} from 'lucide-react';
import { adminService, authService, itineraryService, bookingService } from '../services/api';
import { AreaChart, Donut, BarRows, KPI, bucketByDay } from '../components/charts/Charts';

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

const STATUS_PALETTE = {
  PENDING:   '#f59e0b',
  CONFIRMED: '#12a6a6',
  COMPLETED: '#3b82f6',
  CANCELLED: '#dc2626',
};

const formatMoney = (n) => {
  if (n == null || isNaN(n)) return '$0';
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `$${(n / 1_000).toFixed(1)}k`;
  return `$${Math.round(n).toLocaleString()}`;
};

const DashboardHome = () => {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [itineraries, setItineraries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [range, setRange] = useState(30);
  const user = authService.getCurrentUser();
  const isAdmin = authService.isAdmin();

  useEffect(() => {
    const load = async () => {
      try {
        if (isAdmin) {
          const [statsRes, bookingsRes, itinerariesRes] = await Promise.all([
            adminService.getStats(),
            adminService.getAllBookings({ limit: 200 }).catch(() => ({ data: { data: [] } })),
            adminService.getAllItineraries({ limit: 200 }).catch(() => ({ data: { data: [] } })),
          ]);
          setData(statsRes.data.data);
          setBookings(bookingsRes.data.data || []);
          setItineraries(itinerariesRes.data.data || []);
        } else {
          const [itRes, bkRes] = await Promise.all([
            itineraryService.getAll({ limit: 200 }),
            bookingService.getMyBookings(),
          ]);
          const its = itRes.data.data || [];
          const bks = bkRes.data.data || [];
          setItineraries(its);
          setBookings(bks);
          setData({
            stats: {
              totalItineraries: its.length,
              publishedItineraries: its.filter(i => i.status === 'PUBLISHED').length,
              totalBookings: bks.length,
              pendingBookings: bks.filter(b => b.status === 'PENDING').length,
            },
            recentItineraries: its.slice(0, 5),
            recentBookings: bks.slice(0, 5),
          });
        }
      } catch (_) {
        setError('Could not load dashboard data.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [isAdmin]);

  // Derived analytics — recompute when bookings/itineraries/range change.
  const analytics = useMemo(() => {
    const series = bucketByDay(bookings, range);

    const statusCounts = bookings.reduce((acc, b) => {
      acc[b.status] = (acc[b.status] || 0) + 1;
      return acc;
    }, {});
    const statusSegments = ['PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED']
      .filter(s => statusCounts[s])
      .map(s => ({ label: s.charAt(0) + s.slice(1).toLowerCase(), value: statusCounts[s], color: STATUS_PALETTE[s] }));

    const revenueAll = bookings
      .filter(b => b.status === 'CONFIRMED' || b.status === 'COMPLETED')
      .reduce((sum, b) => sum + (Number(b.totalPrice) || 0), 0);

    const today = new Date();
    const inLastDays = (date, days) => {
      if (!date) return false;
      const d = new Date(date);
      const diff = (today - d) / (1000 * 60 * 60 * 24);
      return diff >= 0 && diff <= days;
    };
    const recentRevenue = bookings
      .filter(b => (b.status === 'CONFIRMED' || b.status === 'COMPLETED') && inLastDays(b.createdAt, range))
      .reduce((sum, b) => sum + (Number(b.totalPrice) || 0), 0);
    const priorRevenue = bookings
      .filter(b => {
        if (b.status !== 'CONFIRMED' && b.status !== 'COMPLETED') return false;
        if (!b.createdAt) return false;
        const d = new Date(b.createdAt);
        const diff = (today - d) / (1000 * 60 * 60 * 24);
        return diff > range && diff <= range * 2;
      })
      .reduce((sum, b) => sum + (Number(b.totalPrice) || 0), 0);
    const revenueDelta = priorRevenue > 0
      ? Math.round(((recentRevenue - priorRevenue) / priorRevenue) * 100)
      : null;

    const recentBookingsCount = bookings.filter(b => inLastDays(b.createdAt, range)).length;
    const priorBookingsCount = bookings.filter(b => {
      if (!b.createdAt) return false;
      const d = new Date(b.createdAt);
      const diff = (today - d) / (1000 * 60 * 60 * 24);
      return diff > range && diff <= range * 2;
    }).length;
    const bookingsDelta = priorBookingsCount > 0
      ? Math.round(((recentBookingsCount - priorBookingsCount) / priorBookingsCount) * 100)
      : null;

    const confirmed = (statusCounts.CONFIRMED || 0) + (statusCounts.COMPLETED || 0);
    const conversionRate = bookings.length
      ? Math.round((confirmed / bookings.length) * 100)
      : 0;

    const avgBookingValue = confirmed
      ? Math.round(revenueAll / confirmed)
      : 0;

    // Top itineraries by booking count.
    const itineraryBookings = bookings.reduce((acc, b) => {
      const id = b.itinerary?.id;
      const title = b.itinerary?.title;
      if (!id || !title) return acc;
      if (!acc[id]) acc[id] = { id, label: title, value: 0 };
      acc[id].value += 1;
      return acc;
    }, {});
    const topItineraries = Object.values(itineraryBookings)
      .sort((a, b) => b.value - a.value)
      .slice(0, 5);

    // Top destinations (location).
    const destinationCounts = bookings.reduce((acc, b) => {
      const loc = b.itinerary?.location;
      if (!loc) return acc;
      acc[loc] = (acc[loc] || 0) + 1;
      return acc;
    }, {});
    const topDestinations = Object.entries(destinationCounts)
      .map(([label, value]) => ({ label, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 5);

    // Itinerary status (admin only — for planners we show their own).
    const itineraryStatusCounts = itineraries.reduce((acc, it) => {
      acc[it.status] = (acc[it.status] || 0) + 1;
      return acc;
    }, {});
    const itineraryStatusSegments = [
      { key: 'PUBLISHED', color: '#12a6a6' },
      { key: 'DRAFT',     color: '#f59e0b' },
      { key: 'ARCHIVED',  color: '#94a3b8' },
    ]
      .filter(s => itineraryStatusCounts[s.key])
      .map(s => ({
        label: s.key.charAt(0) + s.key.slice(1).toLowerCase(),
        value: itineraryStatusCounts[s.key],
        color: s.color,
      }));

    return {
      series,
      statusSegments,
      revenueAll,
      recentRevenue,
      revenueDelta,
      recentBookingsCount,
      bookingsDelta,
      conversionRate,
      avgBookingValue,
      topItineraries,
      topDestinations,
      itineraryStatusSegments,
    };
  }, [bookings, itineraries, range]);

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

      {/* Analytics Section */}
      <section className="card analytics-card">
        <div className="card-header analytics-header">
          <div>
            <h3><BarChart3 size={18} style={{ verticalAlign: -3, marginRight: 6 }} />Performance Analytics</h3>
            <p className="analytics-sub">
              {isAdmin ? 'Platform-wide booking activity and revenue.' : 'Your booking activity over time.'}
            </p>
          </div>
          <div className="range-toggle">
            {[7, 30, 90].map(r => (
              <button key={r}
                onClick={() => setRange(r)}
                className={range === r ? 'active' : ''}>
                {r}d
              </button>
            ))}
          </div>
        </div>

        <div className="kpi-grid">
          <KPI
            label={`Revenue · ${range}d`}
            value={formatMoney(analytics.recentRevenue)}
            delta={analytics.revenueDelta}
            accent="#12a6a6"
            icon={<DollarSign size={16} />}
          />
          <KPI
            label={`Bookings · ${range}d`}
            value={analytics.recentBookingsCount}
            delta={analytics.bookingsDelta}
            accent="#f08700"
            icon={<Activity size={16} />}
          />
          <KPI
            label="Conversion"
            value={`${analytics.conversionRate}%`}
            deltaLabel="confirmed"
            accent="#3b82f6"
            icon={<TrendingUp size={16} />}
          />
          <KPI
            label="Avg booking value"
            value={formatMoney(analytics.avgBookingValue)}
            accent="#8b5cf6"
            icon={<Award size={16} />}
          />
        </div>

        <div className="chart-block">
          <div className="chart-block-header">
            <span className="chart-title">Bookings — last {range} days</span>
            <span className="chart-legend">
              <span className="legend-dot" style={{ background: '#12a6a6' }} /> Bookings created
            </span>
          </div>
          <AreaChart
            data={analytics.series}
            height={180}
            color="#12a6a6"
            accent="#f08700"
            formatTooltip={(p) => `${p.label} · ${p.value} booking${p.value === 1 ? '' : 's'}`}
          />
        </div>

        <div className="split-grid">
          <div className="split-card">
            <h4 className="split-title">Booking Status</h4>
            {analytics.statusSegments.length === 0 ? (
              <p className="empty-msg">No bookings to break down yet.</p>
            ) : (
              <Donut segments={analytics.statusSegments} centerLabel="Bookings" size={150} thickness={20} />
            )}
          </div>

          {isAdmin && (
            <div className="split-card">
              <h4 className="split-title">Itinerary Pipeline</h4>
              {analytics.itineraryStatusSegments.length === 0 ? (
                <p className="empty-msg">No itineraries yet.</p>
              ) : (
                <Donut segments={analytics.itineraryStatusSegments} centerLabel="Itineraries" size={150} thickness={20} />
              )}
            </div>
          )}

          <div className="split-card">
            <h4 className="split-title">Top Itineraries</h4>
            <BarRows items={analytics.topItineraries} color="#12a6a6" valueLabel="bookings" />
          </div>

          <div className="split-card">
            <h4 className="split-title">Top Destinations</h4>
            <BarRows items={analytics.topDestinations} color="#f08700" valueLabel="bookings" />
          </div>
        </div>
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

        .analytics-card { padding: 24px; }
        .analytics-header { align-items: flex-start; margin-bottom: 20px; }
        .analytics-sub { font-size: 0.82rem; color: var(--text-muted); margin: 4px 0 0; }
        .range-toggle { display: inline-flex; background: var(--bg-main); border: 1px solid var(--border-light); border-radius: 8px; padding: 3px; gap: 2px; }
        .range-toggle button {
          background: transparent; border: none; padding: 6px 12px; border-radius: 6px;
          font-size: 0.78rem; font-weight: 600; color: var(--text-muted); cursor: pointer;
          transition: all 0.15s; font-family: inherit;
        }
        .range-toggle button.active { background: #fff; color: var(--primary); box-shadow: 0 1px 3px rgba(0,0,0,0.06); }
        .range-toggle button:hover:not(.active) { color: var(--text-main); }

        .kpi-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 14px; margin-bottom: 24px; }

        .chart-block { margin-bottom: 24px; }
        .chart-block-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; }
        .chart-title { font-size: 0.88rem; font-weight: 700; color: var(--text-main); }
        .chart-legend { font-size: 0.78rem; color: var(--text-muted); display: inline-flex; align-items: center; gap: 6px; }
        .legend-dot { width: 8px; height: 8px; border-radius: 2px; display: inline-block; }

        .split-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 18px; }
        .split-card { background: var(--bg-main); border: 1px solid var(--border-light); border-radius: 12px; padding: 18px; }
        .split-title { font-size: 0.85rem; font-weight: 700; color: var(--text-main); margin: 0 0 14px; }
        .empty-msg { color: var(--text-muted); font-size: 0.85rem; text-align: center; padding: 20px 0; margin: 0; }

        @media (max-width: 900px) { .main-grid { grid-template-columns: 1fr; } }
        @media (max-width: 640px) {
          .dashboard-home { gap: 20px; }
          .stats-grid { grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 12px; }
          .stat-card { padding: 16px; }
          .stat-value { font-size: 1.4rem; }
          .stat-icon { width: 42px; height: 42px; }
          .grid-content { padding: 18px; }
          .analytics-card { padding: 18px; }
          .page-header h1 { font-size: 1.3rem; }
          .page-header p { font-size: 0.82rem; }
          .kpi-grid { grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 10px; }
        }
        @media (max-width: 420px) {
          .stats-grid { grid-template-columns: 1fr 1fr; }
          .kpi-grid { grid-template-columns: 1fr 1fr; }
          .page-header { gap: 10px; }
          .page-header > div { flex: 1 1 100%; }
        }
      `}</style>
    </div>
  );
};

export default DashboardHome;
