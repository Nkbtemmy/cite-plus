import { useState, useEffect } from 'react';
import { Search, Shield, User, Briefcase } from 'lucide-react';
import { adminService } from '../services/api';
import toast from 'react-hot-toast';

const ROLE_CONFIG = {
  ADMIN: { color: '#6b4c8e', bg: '#f3eef8', border: '#d8cce8', label: 'Admin', icon: <Shield size={14} /> },
  PLANNER: { color: '#15803d', bg: '#dcfce7', border: '#86efac', label: 'Planner', icon: <Briefcase size={14} /> },
  USER: { color: '#6f6f6f', bg: '#f4f4f4', border: '#ddd', label: 'User', icon: <User size={14} /> },
};

const RoleBadge = ({ role }) => {
  const cfg = ROLE_CONFIG[role] || ROLE_CONFIG.USER;
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 4,
      background: cfg.bg, color: cfg.color, border: `1px solid ${cfg.border}`,
      padding: '3px 10px', borderRadius: 4, fontSize: '0.73rem', fontWeight: 700, letterSpacing: '0.3px',
    }}>
      {cfg.icon} {cfg.label}
    </span>
  );
};

const UsersManagement = () => {
  const [users, setUsers] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [updating, setUpdating] = useState(null);

  const fetchUsers = (params = {}) => {
    setLoading(true);
    adminService.getUsers({ ...params, limit: 100 })
      .then(res => {
        setUsers(res.data.data || []);
        setTotal(res.data.total || 0);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchUsers(); }, []);

  const handleRoleChange = async (userId, newRole) => {
    setUpdating(userId);
    try {
      await adminService.updateUserRole(userId, newRole);
      toast.success('Role updated successfully.');
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, role: newRole } : u));
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to update role.');
    } finally {
      setUpdating(null);
    }
  };

  const handleDelete = async (userId, name) => {
    if (!confirm(`Delete user "${name}"? This cannot be undone.`)) return;
    try {
      await adminService.deleteUser(userId);
      toast.success('User deleted.');
      setUsers(prev => prev.filter(u => u.id !== userId));
      setTotal(t => t - 1);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to delete user.');
    }
  };

  const filtered = users.filter(u => {
    const matchSearch = !search || `${u.firstName} ${u.lastName} ${u.email}`.toLowerCase().includes(search.toLowerCase());
    const matchRole = !roleFilter || u.role === roleFilter;
    return matchSearch && matchRole;
  });

  const roleCounts = users.reduce((acc, u) => { acc[u.role] = (acc[u.role] || 0) + 1; return acc; }, {});

  return (
    <div className="animate-in">
      <div style={{ marginBottom: 24 }}>
        <h2 style={{ margin: 0 }}>User Management</h2>
        <p style={{ margin: '4px 0 0', color: 'var(--text-muted)', fontSize: '0.9rem' }}>{total} total users</p>
      </div>

      {/* Role summary */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 12, marginBottom: 20 }}>
        {Object.entries(ROLE_CONFIG).map(([role, cfg]) => (
          <div key={role} className="card" style={{ padding: '14px 18px', display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 36, height: 36, borderRadius: 8, background: `${cfg.color}20`, color: cfg.color, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              {cfg.icon}
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: '1.2rem' }}>{roleCounts[role] || 0}</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{cfg.label}s</div>
            </div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="card" style={{ padding: 16, marginBottom: 20, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 1, minWidth: 200, border: '1.5px solid var(--border-light)', borderRadius: 8, padding: '0 12px' }}>
          <Search size={16} style={{ color: 'var(--text-muted)' }} />
          <input
            style={{ border: 'none', outline: 'none', background: 'transparent', flex: 1, padding: '10px 0', fontSize: '0.9rem', fontFamily: 'inherit', color: 'var(--text-main)' }}
            placeholder="Search users..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          style={{ border: '1.5px solid var(--border-light)', borderRadius: 8, padding: '10px 12px', fontSize: '0.9rem', background: 'var(--bg-card)', color: 'var(--text-main)', fontFamily: 'inherit', cursor: 'pointer' }}
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
        >
          <option value="">All Roles</option>
          <option value="ADMIN">Admin</option>
          <option value="PLANNER">Planner</option>
          <option value="USER">User</option>
        </select>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-muted)' }}>Loading users...</div>
      ) : (
        <div className="card" style={{ overflowX: 'auto', padding: 0 }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 700 }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-light)', background: 'var(--bg-main)' }}>
                {['User', 'Email', 'Role', 'Bookings', 'Itineraries', 'Actions'].map(h => (
                  <th key={h} style={{ textAlign: 'left', padding: '12px 16px', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((u) => (
                <tr key={u.id} style={{ borderBottom: '1px solid var(--border-light)' }}
                  onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-main)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                >
                  <td style={{ padding: '14px 16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'var(--primary)20', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.85rem', flexShrink: 0 }}>
                        {u.firstName?.[0]}{u.lastName?.[0]}
                      </div>
                      <div>
                        <div style={{ fontWeight: 600 }}>{u.firstName} {u.lastName}</div>
                        {u.isVerified && <span style={{ fontSize: '0.7rem', color: '#22c55e' }}>✓ Verified</span>}
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: '14px 16px', fontSize: '0.88rem', color: 'var(--text-muted)' }}>{u.email}</td>
                  <td style={{ padding: '14px 16px' }}>
                    <select
                      value={u.role}
                      disabled={updating === u.id}
                      onChange={(e) => handleRoleChange(u.id, e.target.value)}
                      style={{ border: '1.5px solid var(--border-light)', borderRadius: 8, padding: '6px 10px', fontSize: '0.85rem', background: 'var(--bg-card)', color: 'var(--text-main)', cursor: 'pointer', fontFamily: 'inherit' }}
                    >
                      <option value="USER">User</option>
                      <option value="PLANNER">Planner</option>
                      <option value="ADMIN">Admin</option>
                    </select>
                  </td>
                  <td style={{ padding: '14px 16px', textAlign: 'center', fontWeight: 600 }}>{u._count?.bookings || 0}</td>
                  <td style={{ padding: '14px 16px', textAlign: 'center', fontWeight: 600 }}>{u._count?.createdItineraries || 0}</td>
                  <td style={{ padding: '14px 16px' }}>
                    <button
                      onClick={() => handleDelete(u.id, `${u.firstName} ${u.lastName}`)}
                      style={{ background: 'transparent', color: '#9a3c3c', border: '1px solid #f0c4c4', borderRadius: 6, padding: '5px 12px', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit', transition: 'background 0.15s' }}
                      onMouseEnter={e => e.currentTarget.style.background = '#fdf0f0'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>No users found.</div>
          )}
        </div>
      )}
    </div>
  );
};

export default UsersManagement;
