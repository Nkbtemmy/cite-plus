import { useEffect, useState } from 'preact/hooks';
import { Link } from 'preact-router/match';
import { bookingAPI } from '../../../../api';
import style from './style.module.scss';

const STATUS_COLORS = {
  PENDING: '#f59e0b',
  CONFIRMED: '#16a34a',
  CANCELLED: '#dc2626',
  COMPLETED: '#0ea5e9',
};

const DashboardPage = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    bookingAPI.getMyBookings()
      .then(res => setBookings(res.data?.bookings || res.data || []))
      .catch(() => setError('Failed to load bookings.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div class={style.dashboardPage}><p>Loading your bookings...</p></div>;

  return (
    <div class={style.dashboardPage}>
      <div class={style.pageHeader}>
        <h1>My Bookings</h1>
        <Link href="/itinerary" class={style.exploreBtn}>Explore Itineraries</Link>
      </div>

      {error && <p class={style.error}>{error}</p>}

      {bookings.length === 0 ? (
        <div class={style.emptyState}>
          <h3>No bookings yet</h3>
          <p>Explore Rwanda's best itineraries and book your adventure!</p>
          <Link href="/itinerary" class={style.exploreBtn}>Browse Itineraries</Link>
        </div>
      ) : (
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
      )}
    </div>
  );
};

export default DashboardPage;
