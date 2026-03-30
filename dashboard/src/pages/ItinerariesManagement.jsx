import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Edit2, Trash2, Eye, CheckCircle, Archive, Search } from 'lucide-react';
import { adminService, authService, itineraryService } from '../services/api';
import toast from 'react-hot-toast';

const STATUS_COLORS = {
  PUBLISHED: '#22c55e',
  DRAFT: '#f59e0b',
  ARCHIVED: '#6b7280',
  CANCELLED: '#ef4444',
};

const Badge = ({ status }) => (
  <span style={{
    background: `${STATUS_COLORS[status] || '#6b7280'}20`,
    color: STATUS_COLORS[status] || '#6b7280',
    padding: '3px 12px', borderRadius: 20, fontSize: '0.78rem', fontWeight: 600,
  }}>{status}</span>
);

const ItineraryForm = ({ initial, onSave, onCancel }) => {
  const [form, setForm] = useState(initial || {
    title: '', description: '', location: '', duration: 1,
    startDate: '', endDate: '', maxParticipants: 10, price: '',
    currency: 'USD', difficulty: 'MODERATE',
    highlights: '', activities: '', inclusions: '', exclusions: '',
    requirements: '', thingsToBring: '', dailyItinerary: '',
    mealsIncluded: '', transportationMode: '', imageUrl: '', season: '',
  });

  const handle = (field) => (e) => setForm(f => ({ ...f, [field]: e.target.value }));

  const arrayField = (val) => val ? val.split('\n').filter(Boolean) : [];

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = {
      ...form,
      highlights: arrayField(form.highlights),
      activities: arrayField(form.activities),
      inclusions: arrayField(form.inclusions),
      exclusions: arrayField(form.exclusions),
      requirements: arrayField(form.requirements),
      thingsToBring: arrayField(form.thingsToBring),
      mealsIncluded: arrayField(form.mealsIncluded),
      transportationMode: arrayField(form.transportationMode),
    };
    onSave(payload);
  };

  const fieldStyle = { width: '100%', border: '1.5px solid #e2e8f0', borderRadius: 8, padding: '10px 12px', fontSize: '0.9rem', fontFamily: 'inherit', boxSizing: 'border-box' };
  const labelStyle = { display: 'block', fontWeight: 600, fontSize: '0.85rem', color: '#374151', marginBottom: 4 };

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <div style={{ gridColumn: '1/-1' }}>
          <label style={labelStyle}>Title *</label>
          <input required style={fieldStyle} value={form.title} onChange={handle('title')} placeholder="e.g. Volcanoes & Mountain Gorillas: 5-Day Immersion" />
        </div>
        <div style={{ gridColumn: '1/-1' }}>
          <label style={labelStyle}>Short Description</label>
          <input style={fieldStyle} value={form.shortDescription} onChange={handle('shortDescription')} placeholder="Brief summary (shown in cards)" />
        </div>
        <div style={{ gridColumn: '1/-1' }}>
          <label style={labelStyle}>Full Description *</label>
          <textarea required style={{ ...fieldStyle, minHeight: 100, resize: 'vertical' }} value={form.description} onChange={handle('description')} placeholder="Detailed description of the itinerary..." />
        </div>
        <div>
          <label style={labelStyle}>Location *</label>
          <input required style={fieldStyle} value={form.location} onChange={handle('location')} placeholder="e.g. Musanze, Volcanoes National Park" />
        </div>
        <div>
          <label style={labelStyle}>Difficulty</label>
          <select style={fieldStyle} value={form.difficulty} onChange={handle('difficulty')}>
            <option value="EASY">Easy</option>
            <option value="MODERATE">Moderate</option>
            <option value="HARD">Hard</option>
            <option value="EXPERT">Expert</option>
          </select>
        </div>
        <div>
          <label style={labelStyle}>Duration (days) *</label>
          <input required type="number" min="1" style={fieldStyle} value={form.duration} onChange={handle('duration')} />
        </div>
        <div>
          <label style={labelStyle}>Max Participants</label>
          <input type="number" min="1" style={fieldStyle} value={form.maxParticipants} onChange={handle('maxParticipants')} />
        </div>
        <div>
          <label style={labelStyle}>Start Date *</label>
          <input required type="date" style={fieldStyle} value={form.startDate} onChange={handle('startDate')} />
        </div>
        <div>
          <label style={labelStyle}>End Date *</label>
          <input required type="date" style={fieldStyle} value={form.endDate} onChange={handle('endDate')} />
        </div>
        <div>
          <label style={labelStyle}>Price (per person) *</label>
          <input required type="number" min="0" step="0.01" style={fieldStyle} value={form.price} onChange={handle('price')} placeholder="0.00" />
        </div>
        <div>
          <label style={labelStyle}>Currency</label>
          <select style={fieldStyle} value={form.currency} onChange={handle('currency')}>
            <option value="USD">USD</option>
            <option value="EUR">EUR</option>
            <option value="RWF">RWF</option>
          </select>
        </div>
        <div>
          <label style={labelStyle}>Cover Image URL</label>
          <input style={fieldStyle} value={form.imageUrl} onChange={handle('imageUrl')} placeholder="https://images.unsplash.com/..." />
        </div>
        <div>
          <label style={labelStyle}>Best Season</label>
          <input style={fieldStyle} value={form.season} onChange={handle('season')} placeholder="e.g. Year-round (best: Jun-Sep)" />
        </div>
        <div style={{ gridColumn: '1/-1' }}>
          <label style={labelStyle}>Daily Itinerary Plan</label>
          <textarea style={{ ...fieldStyle, minHeight: 80, resize: 'vertical' }} value={form.dailyItinerary} onChange={handle('dailyItinerary')} placeholder="Day 1: ... Day 2: ..." />
        </div>
        <div>
          <label style={labelStyle}>Highlights (one per line)</label>
          <textarea style={{ ...fieldStyle, minHeight: 80, resize: 'vertical' }} value={form.highlights} onChange={handle('highlights')} placeholder="Mountain gorilla trekking&#10;Hike Mount Karisimbi" />
        </div>
        <div>
          <label style={labelStyle}>Activities (one per line)</label>
          <textarea style={{ ...fieldStyle, minHeight: 80, resize: 'vertical' }} value={form.activities} onChange={handle('activities')} placeholder="Hiking&#10;Wildlife Viewing" />
        </div>
        <div>
          <label style={labelStyle}>Inclusions (one per line)</label>
          <textarea style={{ ...fieldStyle, minHeight: 80, resize: 'vertical' }} value={form.inclusions} onChange={handle('inclusions')} placeholder="Professional guide&#10;All meals" />
        </div>
        <div>
          <label style={labelStyle}>Exclusions (one per line)</label>
          <textarea style={{ ...fieldStyle, minHeight: 80, resize: 'vertical' }} value={form.exclusions} onChange={handle('exclusions')} placeholder="International flights&#10;Travel insurance" />
        </div>
        <div>
          <label style={labelStyle}>Requirements (one per line)</label>
          <textarea style={{ ...fieldStyle, minHeight: 60, resize: 'vertical' }} value={form.requirements} onChange={handle('requirements')} placeholder="Valid passport&#10;Good physical fitness" />
        </div>
        <div>
          <label style={labelStyle}>What to Bring (one per line)</label>
          <textarea style={{ ...fieldStyle, minHeight: 60, resize: 'vertical' }} value={form.thingsToBring} onChange={handle('thingsToBring')} placeholder="Hiking boots&#10;Rain jacket" />
        </div>
        <div>
          <label style={labelStyle}>Meals Included (one per line)</label>
          <input style={fieldStyle} value={form.mealsIncluded} onChange={handle('mealsIncluded')} placeholder="Breakfast, Lunch, Dinner" />
        </div>
        <div>
          <label style={labelStyle}>Transportation (one per line)</label>
          <input style={fieldStyle} value={form.transportationMode} onChange={handle('transportationMode')} placeholder="Private Vehicle, Hiking" />
        </div>
      </div>

      <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', paddingTop: 8 }}>
        <button type="button" onClick={onCancel} style={{ padding: '10px 24px', borderRadius: 8, border: '1.5px solid #e2e8f0', background: 'white', cursor: 'pointer', fontFamily: 'inherit', fontWeight: 600 }}>
          Cancel
        </button>
        <button type="submit" className="btn btn-primary">
          {initial ? 'Update Itinerary' : 'Create Itinerary'}
        </button>
      </div>
    </form>
  );
};

const ItinerariesManagement = () => {
  const [itineraries, setItineraries] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const isAdmin = authService.isAdmin();

  const fetchItineraries = (params = {}) => {
    setLoading(true);
    const service = isAdmin ? adminService.getAllItineraries : itineraryService.getAll;
    service({ ...params, limit: 50 })
      .then(res => {
        setItineraries(res.data.data || []);
        setTotal(res.data.total || 0);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchItineraries(); }, []);

  const handleCreate = async (data) => {
    try {
      await itineraryService.create(data);
      toast.success('Itinerary created!');
      setShowForm(false);
      fetchItineraries();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to create itinerary.');
    }
  };

  const handlePublish = async (id) => {
    try {
      await adminService.publishItinerary(id);
      toast.success('Itinerary published!');
      fetchItineraries();
    } catch (err) {
      toast.error('Failed to publish itinerary.');
    }
  };

  const handleArchive = async (id) => {
    try {
      await adminService.archiveItinerary(id);
      toast.success('Itinerary archived.');
      fetchItineraries();
    } catch (err) {
      toast.error('Failed to archive itinerary.');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this itinerary?')) return;
    try {
      await itineraryService.delete(id);
      toast.success('Itinerary deleted.');
      fetchItineraries();
    } catch (err) {
      toast.error('Failed to delete itinerary.');
    }
  };

  const filtered = itineraries.filter(it => {
    const matchSearch = !search || it.title.toLowerCase().includes(search.toLowerCase()) || it.location.toLowerCase().includes(search.toLowerCase());
    const matchStatus = !statusFilter || it.status === statusFilter;
    return matchSearch && matchStatus;
  });

  if (showForm) {
    return (
      <div className="animate-in">
        <div style={{ marginBottom: 24, display: 'flex', alignItems: 'center', gap: 12 }}>
          <button onClick={() => setShowForm(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--primary)', fontWeight: 600, fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: 6 }}>
            ← Back
          </button>
          <h2 style={{ margin: 0 }}>Create New Itinerary</h2>
        </div>
        <div className="card" style={{ padding: 32 }}>
          <ItineraryForm onSave={handleCreate} onCancel={() => setShowForm(false)} />
        </div>
      </div>
    );
  }

  return (
    <div className="animate-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2 style={{ margin: 0 }}>Itineraries</h2>
          <p style={{ margin: '4px 0 0', color: 'var(--text-muted)', fontSize: '0.9rem' }}>{total} total itineraries</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(true)}>
          <Plus size={18} /> New Itinerary
        </button>
      </div>

      <div className="card" style={{ padding: 20, marginBottom: 20 }}>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 1, minWidth: 200, border: '1.5px solid var(--border-light)', borderRadius: 8, padding: '0 12px' }}>
            <Search size={16} style={{ color: 'var(--text-muted)' }} />
            <input
              style={{ border: 'none', outline: 'none', background: 'transparent', flex: 1, padding: '10px 0', fontSize: '0.9rem', fontFamily: 'inherit', color: 'var(--text-main)' }}
              placeholder="Search by title or location..."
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
            <option value="PUBLISHED">Published</option>
            <option value="DRAFT">Draft</option>
            <option value="ARCHIVED">Archived</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-muted)' }}>Loading...</div>
      ) : filtered.length === 0 ? (
        <div className="card" style={{ padding: 60, textAlign: 'center', color: 'var(--text-muted)' }}>
          <p>No itineraries found.</p>
          <button className="btn btn-primary" onClick={() => setShowForm(true)} style={{ marginTop: 16 }}>
            <Plus size={18} /> Create First Itinerary
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {filtered.map((it) => (
            <div key={it.id} className="card" style={{ padding: 20, display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap' }}>
              <div style={{ width: 64, height: 64, borderRadius: 10, overflow: 'hidden', flexShrink: 0, background: '#e5e7eb' }}>
                <img src={it.imageUrl || 'https://images.unsplash.com/photo-1516426122078-c23e76319801?w=200'} alt={it.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </div>
              <div style={{ flex: 1, minWidth: 200 }}>
                <div style={{ fontWeight: 700, fontSize: '1rem', marginBottom: 4 }}>{it.title}</div>
                <div style={{ fontSize: '0.83rem', color: 'var(--text-muted)' }}>
                  📍 {it.location} · {it.duration} days · {it.currency} {Number(it.price).toLocaleString()}
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 2 }}>
                  By {it.planner?.firstName} {it.planner?.lastName} · {it._count?.bookings || 0} bookings
                </div>
              </div>
              <Badge status={it.status} />
              <div style={{ display: 'flex', gap: 8 }}>
                {isAdmin && it.status !== 'PUBLISHED' && (
                  <button onClick={() => handlePublish(it.id)} title="Publish" style={{ background: '#dcfce7', color: '#16a34a', border: 'none', borderRadius: 8, padding: '8px 12px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}>
                    <CheckCircle size={16} /> Publish
                  </button>
                )}
                {isAdmin && it.status === 'PUBLISHED' && (
                  <button onClick={() => handleArchive(it.id)} title="Archive" style={{ background: '#f3f4f6', color: '#6b7280', border: 'none', borderRadius: 8, padding: '8px 12px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}>
                    <Archive size={16} /> Archive
                  </button>
                )}
                <button onClick={() => handleDelete(it.id)} title="Delete" style={{ background: '#fee2e2', color: '#dc2626', border: 'none', borderRadius: 8, padding: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ItinerariesManagement;
