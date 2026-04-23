import { useEffect, useMemo, useState } from 'preact/hooks';
import { Link } from 'preact-router/match';
import { bookingAPI } from '../../../../api';
import style from './style.module.scss';

const STATUS_COLORS = {
  PENDING: '#f59e0b',
  CONFIRMED: '#16a34a',
  CANCELLED: '#dc2626',
  COMPLETED: '#0ea5e9',
};

const formatMoney = (n) => {
  if (n == null || isNaN(n)) return '$0';
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `$${(n / 1_000).toFixed(1)}k`;
  return `$${Math.round(n).toLocaleString()}`;
};

const StatusDonut = ({ segments, size = 120, thickness = 16 }) => {
  const total = segments.reduce((s, x) => s + x.value, 0) || 1;
  const radius = size / 2 - thickness / 2;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  return (
    <div class={style.donutWrap}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="#eef0f3" stroke-width={thickness} />
        {segments.map((s, i) => {
          const length = (s.value / total) * circumference;
          const dasharray = `${length} ${circumference - length}`;
          const dashoffset = -offset;
          offset += length;
          return (
            <circle key={i} cx={size / 2} cy={size / 2} r={radius} fill="none"
                    stroke={s.color} stroke-width={thickness}
                    stroke-dasharray={dasharray} stroke-dashoffset={dashoffset} />
          );
        })}
      </svg>
      <div class={style.donutCenter}>
        <span class={style.donutValue}>{total}</span>
        <span class={style.donutLabel}>Trips</span>
      </div>
    </div>
  );
};

const Sparkline = ({ data = [], color = '#0ea5e9' }) => {
  if (!data.length) return null;
  const w = 200;
  const h = 40;
  const max = Math.max(1, ...data.map(d => d.value));
  const stepX = data.length > 1 ? w / (data.length - 1) : 0;
  const points = data.map((d, i) => {
    const x = i * stepX;
    const y = h - (d.value / max) * h * 0.85 - 4;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(' ');
  const areaPath = `M0,${h} L ${points.split(' ').join(' L ')} L ${w},${h} Z`;

  return (
    <svg viewBox={`0 0 ${w} ${h}`} width="100%" height={h} preserveAspectRatio="none" style={{ display: 'block' }}>
      <defs>
        <linearGradient id="sparkFill" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stop-color={color} stop-opacity="0.35" />
          <stop offset="100%" stop-color={color} stop-opacity="0" />
        </linearGradient>
      </defs>
      <path d={areaPath} fill="url(#sparkFill)" />
      <polyline points={points} fill="none" stroke={color} stroke-width="2" stroke-linejoin="round" stroke-linecap="round" />
    </svg>
  );
};

const DashboardPage = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    bookingAPI.getMyBookings()
      .then(res => setBookings(res.data?.bookings || res.data?.data || res.data || []))
      .catch(() => setError('Failed to load bookings.'))
      .finally(() => setLoading(false));
  }, []);

  const analytics = useMemo(() => {
    const now = new Date();
    const counts = bookings.reduce((acc, b) => {
      acc[b.status] = (acc[b.status] || 0) + 1;
      return acc;
    }, {});

    const segments = ['PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED']
      .filter(s => counts[s])
      .map(s => ({
        label: s.charAt(0) + s.slice(1).toLowerCase(),
        value: counts[s],
        color: STATUS_COLORS[s],
      }));

    const totalSpent = bookings
      .filter(b => b.status === 'CONFIRMED' || b.status === 'COMPLETED')
      .reduce((sum, b) => sum + (Number(b.totalPrice) || 0), 0);

    const upcoming = bookings.filter(b => {
      if (!b.startDate) return false;
      if (b.status === 'CANCELLED' || b.status === 'COMPLETED') return false;
      return new Date(b.startDate) >= now;
    }).sort((a, b) => new Date(a.startDate) - new Date(b.startDate));

    const completed = counts.COMPLETED || 0;
    const totalParticipants = bookings.reduce((s, b) => s + (Number(b.numberOfParticipants) || 0), 0);

    // Destination tally
    const destTally = bookings.reduce((acc, b) => {
      const loc = b.itinerary?.location;
      if (!loc) return acc;
      acc[loc] = (acc[loc] || 0) + 1;
      return acc;
    }, {});
    const topDestinations = Object.entries(destTally)
      .map(([label, value]) => ({ label, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 4);

    // Activity sparkline — last 90 days, by week
    const weeks = 12;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const series = Array.from({ length: weeks }, (_, i) => {
      const start = new Date(today);
      start.setDate(start.getDate() - (weeks - 1 - i) * 7);
      const end = new Date(start);
      end.setDate(end.getDate() + 7);
      const value = bookings.filter(b => {
        if (!b.createdAt) return false;
        const d = new Date(b.createdAt);
        return d >= start && d < end;
      }).length;
      return { label: start.toISOString().slice(5, 10), value };
    });

    const nextTrip = upcoming[0];
    const daysUntilNext = nextTrip
      ? Math.max(0, Math.ceil((new Date(nextTrip.startDate) - now) / (1000 * 60 * 60 * 24)))
      : null;

    return {
      segments,
      totalSpent,
      upcoming,
      completed,
      totalParticipants,
      topDestinations,
      series,
      nextTrip,
      daysUntilNext,
    };
  }, [bookings]);

  if (loading) return <div class={style.dashboardPage}><div class={style.loadingState}>Loading your dashboard…</div></div>;

  const hasBookings = bookings.length > 0;

  return (
    <div class={style.dashboardPage}>
      <div class={style.pageHeader}>
        <div>
          <h1>My Travel Dashboard</h1>
          <p class={style.subtitle}>Your adventures across Rwanda — at a glance.</p>
        </div>
        <Link href="/itinerary" class={style.exploreBtn}>Explore Itineraries</Link>
      </div>

      {error && <p class={style.error}>{error}</p>}

      {!hasBookings ? (
        <div class={style.emptyState}>
          <h3>No bookings yet</h3>
          <p>Explore Rwanda's best itineraries and book your first adventure!</p>
          <Link href="/itinerary" class={style.exploreBtn}>Browse Itineraries</Link>
        </div>
      ) : (
        <>
          <div class={style.kpiGrid}>
            <div class={`${style.kpiCard} ${style.kpiPrimary}`}>
              <span class={style.kpiLabel}>Total Spent</span>
              <span class={style.kpiValue}>{formatMoney(analytics.totalSpent)}</span>
              <span class={style.kpiHint}>across {bookings.length} booking{bookings.length === 1 ? '' : 's'}</span>
            </div>
            <div class={style.kpiCard}>
              <span class={style.kpiLabel}>Upcoming Trips</span>
              <span class={style.kpiValue}>{analytics.upcoming.length}</span>
              {analytics.daysUntilNext != null && (
                <span class={style.kpiHint}>
                  {analytics.daysUntilNext === 0 ? 'today' : `next in ${analytics.daysUntilNext}d`}
                </span>
              )}
            </div>
            <div class={style.kpiCard}>
              <span class={style.kpiLabel}>Completed</span>
              <span class={style.kpiValue}>{analytics.completed}</span>
              <span class={style.kpiHint}>{analytics.completed === 1 ? 'adventure' : 'adventures'}</span>
            </div>
            <div class={style.kpiCard}>
              <span class={style.kpiLabel}>Travelers</span>
              <span class={style.kpiValue}>{analytics.totalParticipants}</span>
              <span class={style.kpiHint}>people booked</span>
            </div>
          </div>

          <div class={style.analyticsRow}>
            <div class={style.analyticsCard}>
              <div class={style.analyticsHead}>
                <h3>Booking Status</h3>
                <span class={style.analyticsHint}>Where each trip stands</span>
              </div>
              <div class={style.donutLayout}>
                <StatusDonut segments={analytics.segments} />
                <div class={style.legendList}>
                  {analytics.segments.map(s => (
                    <div key={s.label} class={style.legendRow}>
                      <span class={style.legendDot} style={{ background: s.color }} />
                      <span class={style.legendLabel}>{s.label}</span>
                      <span class={style.legendValue}>{s.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div class={style.analyticsCard}>
              <div class={style.analyticsHead}>
                <h3>Booking Activity</h3>
                <span class={style.analyticsHint}>Last 12 weeks</span>
              </div>
              <Sparkline data={analytics.series} color="#0ea5e9" />
              <div class={style.activityFooter}>
                <span><strong>{analytics.series.reduce((s, x) => s + x.value, 0)}</strong> bookings</span>
                <span class={style.muted}>peak: {Math.max(...analytics.series.map(s => s.value))}/wk</span>
              </div>
            </div>

            {analytics.nextTrip && (
              <div class={`${style.analyticsCard} ${style.nextTripCard}`}>
                <div class={style.analyticsHead}>
                  <h3>Your Next Trip</h3>
                  <span class={style.analyticsHint}>
                    {analytics.daysUntilNext === 0 ? 'Today!' : `In ${analytics.daysUntilNext} day${analytics.daysUntilNext === 1 ? '' : 's'}`}
                  </span>
                </div>
                <h4 class={style.nextTripTitle}>{analytics.nextTrip.itinerary?.title}</h4>
                <p class={style.nextTripMeta}>
                  {analytics.nextTrip.itinerary?.location} ·{' '}
                  {new Date(analytics.nextTrip.startDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                </p>
                <div class={style.nextTripFooter}>
                  <span class={style.statusBadge} style={{ background: STATUS_COLORS[analytics.nextTrip.status] || '#94a3b8' }}>
                    {analytics.nextTrip.status}
                  </span>
                  <Link href={`/itinerary/v/${analytics.nextTrip.itinerary?.id}`} class={style.viewBtn}>View</Link>
                </div>
              </div>
            )}

            {analytics.topDestinations.length > 0 && (
              <div class={style.analyticsCard}>
                <div class={style.analyticsHead}>
                  <h3>Top Destinations</h3>
                  <span class={style.analyticsHint}>Where you've been booking</span>
                </div>
                <div class={style.barList}>
                  {analytics.topDestinations.map(d => {
                    const max = Math.max(...analytics.topDestinations.map(x => x.value));
                    const pct = (d.value / max) * 100;
                    return (
                      <div key={d.label} class={style.barRow}>
                        <div class={style.barRowHead}>
                          <span title={d.label}>{d.label}</span>
                          <span class={style.barRowValue}>{d.value}</span>
                        </div>
                        <div class={style.barTrack}>
                          <div class={style.barFill} style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <div class={style.bookingsSection}>
            <div class={style.sectionHead}>
              <h2>All Bookings</h2>
              <span class={style.muted}>{bookings.length} total</span>
            </div>
            <div class={style.bookingsList}>
              {bookings.map(b => (
                <div key={b.id} class={style.bookingCard}>
                  <div class={style.bookingInfo}>
                    <h3>{b.itinerary?.title || 'Itinerary'}</h3>
                    <p>{b.itinerary?.location}</p>
                    <p class={style.meta}>
                      {b.numberOfParticipants} participant{b.numberOfParticipants !== 1 ? 's' : ''} &nbsp;|&nbsp;
                      {b.startDate ? new Date(b.startDate).toLocaleDateString() : 'Date TBD'}
                    </p>
                  </div>
                  <div class={style.bookingRight}>
                    <span class={style.statusBadge} style={{ background: STATUS_COLORS[b.status] || '#94a3b8' }}>
                      {b.status}
                    </span>
                    <div class={style.price}>${b.totalPrice}</div>
                    <Link href={`/itinerary/v/${b.itinerary?.id}`} class={style.viewBtn}>View</Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default DashboardPage;
