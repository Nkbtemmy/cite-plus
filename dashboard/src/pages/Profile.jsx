import { useState, useEffect, useRef } from 'react';
import { User, Mail, Phone, FileText, Camera, Save, Shield, Calendar, MapPin } from 'lucide-react';
import { authService } from '../services/api';
import api from '../services/api';
import toast from 'react-hot-toast';

const Profile = () => {
  const stored = authService.getCurrentUser();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ firstName: '', lastName: '', phone: '', bio: '', profileImage: '' });
  const fileRef = useRef(null);

  useEffect(() => {
    api.get('/user/profile')
      .then(res => {
        const u = res.data.user;
        setUser(u);
        setForm({
          firstName: u.firstName || '',
          lastName: u.lastName || '',
          phone: u.phone || '',
          bio: u.bio || '',
          profileImage: u.profileImage || '',
        });
      })
      .catch(() => {
        // Fallback to stored data
        if (stored) {
          setUser(stored);
          setForm({
            firstName: stored.firstName || '',
            lastName: stored.lastName || '',
            phone: stored.phone || '',
            bio: stored.bio || '',
            profileImage: stored.profileImage || '',
          });
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const handleChange = (field) => (e) => setForm(f => ({ ...f, [field]: e.target.value }));

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file.');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      toast.error('Image must be under 2 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      setForm(f => ({ ...f, profileImage: ev.target.result }));
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await api.patch('/user/profile', form);
      const updated = res.data.user;
      setUser(prev => ({ ...prev, ...updated }));
      setEditing(false);
      toast.success('Profile updated!');

      // Update localStorage so Sidebar/Navbar reflect changes
      const storedUser = authService.getCurrentUser();
      if (storedUser) {
        localStorage.setItem('dashboard_user', JSON.stringify({ ...storedUser, ...updated }));
      }
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-muted)' }}>Loading profile...</div>;
  }

  if (!user) {
    return <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-muted)' }}>Could not load profile.</div>;
  }

  const initials = `${user.firstName?.[0] || ''}${user.lastName?.[0] || ''}`.toUpperCase();
  const roleColor = { ADMIN: '#7c3aed', PLANNER: '#12a6a6', USER: '#475569' }[user.role] || '#475569';
  const roleBg = { ADMIN: '#ede9fe', PLANNER: '#e6f7f7', USER: '#f1f5f9' }[user.role] || '#f1f5f9';

  return (
    <div className="animate-in">
      <h2 style={{ margin: '0 0 24px' }}>My Profile</h2>

      <div className="profile-grid" style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: 24, alignItems: 'start' }}>
        <style>{`
          @media (max-width: 960px) {
            .profile-grid { grid-template-columns: 1fr !important; }
          }
          @media (max-width: 560px) {
            .profile-fields { grid-template-columns: 1fr !important; gap: 14px !important; }
          }
          @media (max-width: 640px) {
            .profile-card-left, .profile-card-right { padding: 22px !important; }
          }
        `}</style>

        {/* Left — Avatar card */}
        <div className="card profile-card-left" style={{ padding: 32, textAlign: 'center' }}>
          <div style={{ position: 'relative', display: 'inline-block', marginBottom: 16 }}>
            {form.profileImage ? (
              <img
                src={form.profileImage}
                alt="Avatar"
                style={{ width: 100, height: 100, borderRadius: '50%', objectFit: 'cover', border: '3px solid #e2e8f0' }}
              />
            ) : (
              <div style={{
                width: 100, height: 100, borderRadius: '50%',
                background: `linear-gradient(135deg, ${roleColor}30, ${roleColor}15)`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '2rem', fontWeight: 700, color: roleColor,
                border: '3px solid #e2e8f0',
              }}>
                {initials}
              </div>
            )}
            {editing && (
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                style={{
                  position: 'absolute', bottom: 0, right: 0,
                  width: 32, height: 32, borderRadius: '50%',
                  background: 'var(--primary)', color: 'white',
                  border: '2px solid white', cursor: 'pointer',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}
              >
                <Camera size={14} />
              </button>
            )}
            <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleImageUpload} />
          </div>

          <h3 style={{ margin: '0 0 4px', fontSize: '1.15rem' }}>{user.firstName} {user.lastName}</h3>
          <p style={{ margin: '0 0 12px', fontSize: '0.85rem', color: 'var(--text-muted)' }}>{user.email}</p>

          <span style={{
            display: 'inline-block', background: roleBg, color: roleColor,
            padding: '4px 14px', borderRadius: 20, fontSize: '0.78rem', fontWeight: 700,
          }}>
            <Shield size={12} style={{ display: 'inline', verticalAlign: -1, marginRight: 4 }} />
            {user.role}
          </span>

          {user._count && (
            <div style={{ display: 'flex', justifyContent: 'center', gap: 24, marginTop: 20, paddingTop: 16, borderTop: '1px solid #f1f5f9' }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '1.4rem', fontWeight: 700 }}>{user._count?.createdItineraries || 0}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Itineraries</div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '1.4rem', fontWeight: 700 }}>{user._count?.bookings || 0}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Bookings</div>
              </div>
            </div>
          )}

          {user.createdAt && (
            <div style={{ marginTop: 16, fontSize: '0.78rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
              <Calendar size={13} />
              Joined {new Date(user.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            </div>
          )}
        </div>

        {/* Right — Details / Edit form */}
        <div className="card profile-card-right" style={{ padding: 32 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
            <h3 style={{ margin: 0, fontSize: '1.05rem' }}>
              {editing ? 'Edit Profile' : 'Profile Details'}
            </h3>
            {!editing ? (
              <button className="btn btn-primary" onClick={() => setEditing(true)} style={{ padding: '8px 16px', fontSize: '0.85rem' }}>
                Edit
              </button>
            ) : (
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  onClick={() => {
                    setEditing(false);
                    setForm({
                      firstName: user.firstName || '',
                      lastName: user.lastName || '',
                      phone: user.phone || '',
                      bio: user.bio || '',
                      profileImage: user.profileImage || '',
                    });
                  }}
                  style={{ padding: '8px 16px', borderRadius: 8, border: '1.5px solid #e2e8f0', background: 'white', cursor: 'pointer', fontFamily: 'inherit', fontWeight: 600, fontSize: '0.85rem' }}
                >
                  Cancel
                </button>
                <button className="btn btn-primary" onClick={handleSave} disabled={saving} style={{ padding: '8px 16px', fontSize: '0.85rem' }}>
                  <Save size={14} /> {saving ? 'Saving...' : 'Save'}
                </button>
              </div>
            )}
          </div>

          <div className="profile-fields" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
            <div className="form-field">
              <label><User size={13} style={{ display: 'inline', verticalAlign: -2, marginRight: 4 }} /> First Name</label>
              {editing ? (
                <input value={form.firstName} onChange={handleChange('firstName')} />
              ) : (
                <div style={{ padding: '10px 0', fontSize: '0.9rem', color: 'var(--text-main)' }}>{user.firstName}</div>
              )}
            </div>

            <div className="form-field">
              <label><User size={13} style={{ display: 'inline', verticalAlign: -2, marginRight: 4 }} /> Last Name</label>
              {editing ? (
                <input value={form.lastName} onChange={handleChange('lastName')} />
              ) : (
                <div style={{ padding: '10px 0', fontSize: '0.9rem', color: 'var(--text-main)' }}>{user.lastName}</div>
              )}
            </div>

            <div className="form-field">
              <label><Mail size={13} style={{ display: 'inline', verticalAlign: -2, marginRight: 4 }} /> Email</label>
              <div style={{ padding: '10px 0', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                {user.email}
                {user.isVerified && <span style={{ marginLeft: 8, color: '#22c55e', fontSize: '0.78rem', fontWeight: 600 }}>✓ Verified</span>}
              </div>
            </div>

            <div className="form-field">
              <label><Phone size={13} style={{ display: 'inline', verticalAlign: -2, marginRight: 4 }} /> Phone</label>
              {editing ? (
                <input value={form.phone} onChange={handleChange('phone')} placeholder="+250 7XX XXX XXX" />
              ) : (
                <div style={{ padding: '10px 0', fontSize: '0.9rem', color: user.phone ? 'var(--text-main)' : 'var(--text-muted)' }}>
                  {user.phone || 'Not set'}
                </div>
              )}
            </div>

            <div className="form-field" style={{ gridColumn: '1/-1' }}>
              <label><FileText size={13} style={{ display: 'inline', verticalAlign: -2, marginRight: 4 }} /> Bio</label>
              {editing ? (
                <textarea
                  value={form.bio}
                  onChange={handleChange('bio')}
                  placeholder="Tell us about yourself..."
                  style={{ minHeight: 80, resize: 'vertical' }}
                />
              ) : (
                <div style={{ padding: '10px 0', fontSize: '0.9rem', color: user.bio ? 'var(--text-main)' : 'var(--text-muted)', lineHeight: 1.6 }}>
                  {user.bio || 'No bio yet.'}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
