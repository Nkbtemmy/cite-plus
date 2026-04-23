import { useState, useEffect } from 'react';
import { Search } from 'lucide-react';
import { adminService, authService, bookingService } from '../services/api';
import toast from 'react-hot-toast';

const STATUS_MAP = {
  PENDING:   { color: '#8a7344', bg: '#fdf6e8', border: '#f0dfb4', label: 'Pending' },
  CONFIRMED: { color: '#0e8e8e', bg: '#e6f7f7', border: '#b2dfdb', label: 'Confirmed' },
  CANCELLED: { color: '#9a3c3c', bg: '#fdf0f0', border: '#f0c4c4', label: 'Cancelled' },
  COMPLETED: { color: '#4a6078', bg: '#eef2f7', border: '#cdd7e1', label: 'Completed' },
};

const StatusBadge = ({ status }) => {
  const s = STATUS_MAP[status] || { color: '#6f6f6f', bg: '#f4f4f4', border: '#ddd', label: status };
  return (
    <span style={{
      background: s.bg, color: s.color, border: `1px solid ${s.border}`,
      padding: '3px 11px', borderRadius: 4, fontSize: '0.73rem', fontWeight: 700, letterSpacing: '0.3px',
    }}>{s.label}</span>
  );
};

const BookingsManagement = () => {
  const [bookings, setBookings] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [updating, setUpdating] = useState(null);
  const isAdmin = authService.isAdmin();

  const fetchBookings = (params = {}) => {
    setLoading(true);
    const fetcher = isAdmin
      ? adminService.getAllBookings({ ...params, limit: 100 })
      : bookingService.getMyBookings();
    fetcher
      .then(res => {
        setBookings(res.data.data || []);
        setTotal(res.data.total || 0);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchBookings(); }, []);

  const handleStatusChange = async (bookingId, newStatus) => {
    setUpdating(bookingId);
    try {
      await adminService.updateBookingStatus(bookingId, newStatus);
      toast.success('Booking status updated.');
      setBookings(prev => prev.map(b => b.id === bookingId ? { ...b, status: newStatus } : b));
    } catch (err) {
      toast.error('Failed to update booking.');
    } finally {
      setUpdating(null);
    }
  };

  const filtered = bookings.filter(b => {
    const matchSearch = !search ||
      `${b.user?.firstName} ${b.user?.lastName} ${b.user?.email} ${b.itinerary?.title}`.toLowerCase().includes(search.toLowerCase());
    const matchStatus = !statusFilter || b.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const statusCounts = bookings.reduce((acc, b) => { acc[b.status] = (acc[b.status] || 0) + 1; return acc; }, {});

  return (
    <div className="animate-in">
      <div style={{ marginBottom: 24 }}>
        <h2 style={{ margin: 0 }}>{isAdmin ? 'Bookings Management' : 'My Bookings'}</h2>
        <p style={{ margin: '4px 0 0', color: 'var(--text-muted)', fontSize: '0.9rem' }}>{total} total bookings</p>
      </div>

      {/* Status summary */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: 12, marginBottom: 20 }}>
        {Object.entries(STATUS_MAP).map(([status, cfg]) => (
          <div
            key={status}
            className="card"
            style={{ padding: '14px 18px', cursor: 'pointer', borderLeft: statusFilter === status ? `3px solid ${cfg.color}` : '3px solid transparent' }}
            onClick={() => setStatusFilter(statusFilter === status ? '' : status)}
          >
            <div style={{ fontWeight: 700, fontSize: '1.4rem', color: cfg.color }}>{statusCounts[status] || 0}</div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{cfg.label}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="card" style={{ padding: 16, marginBottom: 20, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 1, minWidth: 200, border: '1.5px solid var(--border-light)', borderRadius: 8, padding: '0 12px' }}>
          <Search size={16} style={{ color: 'var(--text-muted)' }} />
          <input
            style={{ border: 'none', outline: 'none', background: 'transparent', flex: 1, padding: '10px 0', fontSize: '0.9rem', fontFamily: 'inherit', color: 'var(--text-main)' }}
            placeholder="Search by user, email, or itinerary..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          style={{ border: '1.5px solid var(--border-light)', borderRadius: 8, padding: '10px 12px', fontSize: '0.9rem', background: 'var(--bg-card)', color: 'var(--text-main)', fontFamily: 'inherit', cursor: 'pointer' }}
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">All Status</option>
          {Object.keys(STATUS_MAP).map(s => (
            <option key={s} value={s}>{STATUS_MAP[s].label}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-muted)' }}>Loading bookings...</div>
      ) : (
        <div className="card" style={{ overflow: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 700 }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-light)', background: 'var(--bg-main)' }}>
                {['Traveler', 'Itinerary', 'Participants', 'Total Price', 'Status', 'Date', ...(isAdmin ? ['Actions'] : [])].map(h => (
                  <th key={h} style={{ textAlign: 'left', padding: '12px 16px', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', whiteSpace: 'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((b) => (
                <tr key={b.id} style={{ borderBottom: '1px solid var(--border-light)' }}
                  onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-main)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                >
                  <td style={{ padding: '14px 16px' }}>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{b.user?.firstName} {b.user?.lastName}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{b.user?.email}</div>
                  </td>
                  <td style={{ padding: '14px 16px' }}>
                    <div style={{ fontSize: '0.88rem', fontWeight: 500, maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {b.itinerary?.title}
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>📍 {b.itinerary?.location}</div>
                  </td>
                  <td style={{ padding: '14px 16px', textAlign: 'center', fontWeight: 600 }}>{b.numberOfParticipants}</td>
                  <td style={{ padding: '14px 16px', fontWeight: 600, color: '#22c55e' }}>
                    ${Number(b.totalPrice).toLocaleString()}
                  </td>
                  <td style={{ padding: '14px 16px' }}><StatusBadge status={b.status} /></td>
                  <td style={{ padding: '14px 16px', fontSize: '0.83rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                    {new Date(b.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </td>
                  {isAdmin && (
                    <td style={{ padding: '14px 16px' }}>
                      <select
                        value={b.status}
                        disabled={updating === b.id}
                        onChange={(e) => handleStatusChange(b.id, e.target.value)}
                        style={{ border: '1.5px solid var(--border-light)', borderRadius: 8, padding: '6px 10px', fontSize: '0.83rem', background: 'var(--bg-card)', color: 'var(--text-main)', cursor: 'pointer', fontFamily: 'inherit' }}
                      >
                        {Object.keys(STATUS_MAP).map(s => (
                          <option key={s} value={s}>{STATUS_MAP[s].label}</option>
                        ))}
                      </select>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>No bookings found.</div>
          )}
        </div>
      )}
    </div>
  );
};

export default BookingsManagement;
