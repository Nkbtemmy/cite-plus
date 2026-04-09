import { useState, useEffect, useRef, useCallback } from 'react';
import { Plus, Edit2, Trash2, CheckCircle, Archive, Search, Upload, X } from 'lucide-react';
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

/* ═══════════════════════════════════════
   ACTIVITY CATEGORY COLORS
   Auto-categorize activities into groups
═══════════════════════════════════════ */
const ACTIVITY_CATEGORIES = [
  { keywords: ['cook', 'eat', 'dining', 'tasting', 'food', 'coffee', 'wine', 'beer', 'culinary', 'restaurant', 'meal', 'brunch', 'lunch', 'dinner', 'breakfast', 'farm-to-table', 'barbecue', 'picnic'], color: '#22c55e', bg: '#dcfce7', label: 'Food & Drink' },
  { keywords: ['hik', 'climb', 'raft', 'kayak', 'bik', 'cycl', 'zipline', 'bungee', 'paraglid', 'trek', 'mountain', 'adventure', 'canopy', 'abseil', 'rock', 'trail'], color: '#f97316', bg: '#ffedd5', label: 'Adventure' },
  { keywords: ['gorilla', 'safari', 'bird', 'wildlife', 'animal', 'nature', 'forest', 'chimp', 'monkey', 'primate', 'game drive', 'game walk'], color: '#059669', bg: '#d1fae5', label: 'Wildlife' },
  { keywords: ['museum', 'art', 'craft', 'dance', 'music', 'cultural', 'heritage', 'history', 'festival', 'tradition', 'village', 'ceremony', 'genocide', 'memorial'], color: '#3b82f6', bg: '#dbeafe', label: 'Cultural' },
  { keywords: ['swim', 'div', 'snorkel', 'boat', 'fish', 'lake', 'beach', 'surf', 'water', 'canoe', 'sail', 'cruise'], color: '#06b6d4', bg: '#cffafe', label: 'Water' },
  { keywords: ['yoga', 'spa', 'meditation', 'wellness', 'retreat', 'relax', 'massage'], color: '#8b5cf6', bg: '#ede9fe', label: 'Wellness' },
  { keywords: ['photo', 'camera', 'shoot', 'film', 'video', 'drone'], color: '#ec4899', bg: '#fce7f3', label: 'Photography' },
  { keywords: ['shop', 'market', 'souvenir', 'buy', 'bazaar'], color: '#a855f7', bg: '#f3e8ff', label: 'Shopping' },
];

function categorizeActivity(name) {
  const lower = name.toLowerCase();
  for (const cat of ACTIVITY_CATEGORIES) {
    if (cat.keywords.some(kw => lower.includes(kw))) {
      return { color: cat.color, bg: cat.bg, label: cat.label };
    }
  }
  return { color: '#6b7280', bg: '#f1f5f9', label: 'General' };
}

/* ═══════════════════════════════════════
   TAG INPUT — type + Enter to add tags
═══════════════════════════════════════ */
const TagInput = ({ tags, onChange, placeholder, categorize }) => {
  const [input, setInput] = useState('');

  const addTag = (value) => {
    const trimmed = value.trim();
    if (trimmed && !tags.includes(trimmed)) {
      onChange([...tags, trimmed]);
    }
    setInput('');
  };

  const removeTag = (index) => {
    onChange(tags.filter((_, i) => i !== index));
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addTag(input);
    }
    if (e.key === 'Backspace' && !input && tags.length) {
      removeTag(tags.length - 1);
    }
  };

  return (
    <div style={{
      border: '1.5px solid #e2e8f0', borderRadius: 8, padding: '6px 8px',
      display: 'flex', flexWrap: 'wrap', gap: 6, minHeight: 42, alignItems: 'center',
      background: 'white', cursor: 'text',
    }}
    onClick={(e) => e.currentTarget.querySelector('input')?.focus()}
    >
      {tags.map((tag, i) => {
        const cat = categorize ? categorizeActivity(tag) : { color: '#0ea5e9', bg: '#e0f2fe' };
        return (
          <span key={i} style={{
            background: cat.bg, color: cat.color, padding: '3px 8px 3px 10px',
            borderRadius: 16, fontSize: '0.8rem', fontWeight: 600,
            display: 'inline-flex', alignItems: 'center', gap: 4, whiteSpace: 'nowrap',
          }}>
            {tag}
            <button
              type="button"
              onClick={() => removeTag(i)}
              style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, lineHeight: 1, color: cat.color, opacity: 0.7, display: 'flex' }}
            >
              <X size={13} />
            </button>
          </span>
        );
      })}
      <input
        type="text"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={handleKeyDown}
        onBlur={() => input && addTag(input)}
        placeholder={tags.length === 0 ? placeholder : ''}
        style={{
          border: 'none', outline: 'none', flex: 1, minWidth: 120,
          padding: '4px 0', fontSize: '0.85rem', fontFamily: 'inherit', background: 'transparent',
        }}
      />
    </div>
  );
};

/* ═══════════════════════════════════════
   IMAGE UPLOAD — drag & drop or click
═══════════════════════════════════════ */
const ImageUpload = ({ value, onChange }) => {
  const [preview, setPreview] = useState(value || '');
  const [dragging, setDragging] = useState(false);
  const fileRef = useRef(null);

  useEffect(() => { setPreview(value || ''); }, [value]);

  const handleFile = useCallback((file) => {
    if (!file || !file.type.startsWith('image/')) {
      toast.error('Please select an image file.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image must be under 5 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target.result;
      setPreview(dataUrl);
      onChange(dataUrl);
    };
    reader.readAsDataURL(file);
  }, [onChange]);

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  const clear = () => {
    setPreview('');
    onChange('');
    if (fileRef.current) fileRef.current.value = '';
  };

  return (
    <div>
      {preview ? (
        <div style={{ position: 'relative', borderRadius: 12, overflow: 'hidden', background: '#f1f5f9' }}>
          <img src={preview} alt="Cover" style={{ width: '100%', height: 200, objectFit: 'cover', display: 'block' }} />
          <button
            type="button"
            onClick={clear}
            style={{
              position: 'absolute', top: 8, right: 8, background: 'rgba(0,0,0,0.6)',
              color: 'white', border: 'none', borderRadius: '50%', width: 28, height: 28,
              cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}
          >
            <X size={14} />
          </button>
        </div>
      ) : (
        <div
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          onClick={() => fileRef.current?.click()}
          style={{
            border: `2px dashed ${dragging ? '#0ea5e9' : '#e2e8f0'}`,
            borderRadius: 12, padding: '32px 20px', textAlign: 'center',
            cursor: 'pointer', background: dragging ? '#f0f9ff' : '#fafbfc',
            transition: 'all 0.2s',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 48, height: 48, borderRadius: 12, background: '#e0f2fe', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Upload size={22} color="#0ea5e9" />
            </div>
            <div>
              <p style={{ margin: 0, fontWeight: 600, fontSize: '0.9rem', color: '#0f172a' }}>
                Drop an image here or <span style={{ color: '#0ea5e9' }}>browse</span>
              </p>
              <p style={{ margin: '4px 0 0', fontSize: '0.78rem', color: '#94a3b8' }}>
                PNG, JPG up to 5 MB
              </p>
            </div>
          </div>
        </div>
      )}
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        style={{ display: 'none' }}
        onChange={(e) => e.target.files[0] && handleFile(e.target.files[0])}
      />
    </div>
  );
};

/* ═══════════════════════════════════════
   ITINERARY FORM
═══════════════════════════════════════ */
const ItineraryForm = ({ initial, onSave, onCancel }) => {
  const [form, setForm] = useState(initial || {
    title: '', description: '', shortDescription: '', location: '', duration: 1,
    startDate: '', endDate: '', maxParticipants: 10, price: '',
    currency: 'USD', difficulty: 'MODERATE',
    highlights: [], activities: [], inclusions: [], exclusions: [],
    requirements: [], thingsToBring: [],
    dailyItinerary: '',
    mealsIncluded: [], transportationMode: [],
    imageUrl: '', season: '',
  });

  const handle = (field) => (e) => setForm(f => ({ ...f, [field]: e.target.value }));
  const handleArray = (field) => (value) => setForm(f => ({ ...f, [field]: value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({ ...form });
  };

  const fieldStyle = { width: '100%', border: '1.5px solid #e2e8f0', borderRadius: 8, padding: '10px 12px', fontSize: '0.9rem', fontFamily: 'inherit', boxSizing: 'border-box' };
  const labelStyle = { display: 'block', fontWeight: 600, fontSize: '0.85rem', color: '#374151', marginBottom: 4 };

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>

        {/* Cover image upload */}
        <div style={{ gridColumn: '1/-1' }}>
          <label style={labelStyle}>Cover Image</label>
          <ImageUpload value={form.imageUrl} onChange={(url) => setForm(f => ({ ...f, imageUrl: url }))} />
        </div>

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
          <label style={labelStyle}>Best Season</label>
          <input style={fieldStyle} value={form.season} onChange={handle('season')} placeholder="e.g. Year-round (best: Jun-Sep)" />
        </div>
        <div style={{ gridColumn: '1/-1' }}>
          <label style={labelStyle}>Daily Itinerary Plan</label>
          <textarea style={{ ...fieldStyle, minHeight: 80, resize: 'vertical' }} value={form.dailyItinerary} onChange={handle('dailyItinerary')} placeholder="Day 1: Arrival and welcome dinner... Day 2: ..." />
        </div>

        {/* Activities — smart tag input with auto-categorization */}
        <div style={{ gridColumn: '1/-1' }}>
          <label style={labelStyle}>
            Activities
            <span style={{ fontWeight: 400, fontSize: '0.75rem', color: '#94a3b8', marginLeft: 6 }}>
              Type and press Enter — auto-colored by category
            </span>
          </label>
          <TagInput tags={form.activities} onChange={handleArray('activities')} placeholder="e.g. Hiking, Cooking, Wildlife Viewing..." categorize />
          {form.activities.length > 0 && (
            <div style={{ display: 'flex', gap: 8, marginTop: 6, flexWrap: 'wrap' }}>
              {[...new Set(form.activities.map(a => categorizeActivity(a).label))].map(label => {
                const cat = ACTIVITY_CATEGORIES.find(c => c.label === label) || { color: '#6b7280', bg: '#f1f5f9' };
                return (
                  <span key={label} style={{ fontSize: '0.7rem', color: cat.color, fontWeight: 600 }}>
                    ● {label}
                  </span>
                );
              })}
            </div>
          )}
        </div>

        <div>
          <label style={labelStyle}>Highlights</label>
          <TagInput tags={form.highlights} onChange={handleArray('highlights')} placeholder="e.g. Gorilla trekking, Sunrise views..." />
        </div>
        <div>
          <label style={labelStyle}>Inclusions</label>
          <TagInput tags={form.inclusions} onChange={handleArray('inclusions')} placeholder="e.g. Professional guide, All meals..." />
        </div>
        <div>
          <label style={labelStyle}>Exclusions</label>
          <TagInput tags={form.exclusions} onChange={handleArray('exclusions')} placeholder="e.g. International flights, Tips..." />
        </div>
        <div>
          <label style={labelStyle}>Requirements</label>
          <TagInput tags={form.requirements} onChange={handleArray('requirements')} placeholder="e.g. Valid passport, Good fitness..." />
        </div>
        <div>
          <label style={labelStyle}>What to Bring</label>
          <TagInput tags={form.thingsToBring} onChange={handleArray('thingsToBring')} placeholder="e.g. Hiking boots, Rain jacket..." />
        </div>
        <div>
          <label style={labelStyle}>Meals Included</label>
          <TagInput tags={form.mealsIncluded} onChange={handleArray('mealsIncluded')} placeholder="e.g. Breakfast, Lunch, Dinner" />
        </div>
        <div>
          <label style={labelStyle}>Transportation</label>
          <TagInput tags={form.transportationMode} onChange={handleArray('transportationMode')} placeholder="e.g. Private Vehicle, Boat, Hiking" />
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

/* ═══════════════════════════════════════
   ITINERARIES LIST PAGE
═══════════════════════════════════════ */
const ItinerariesManagement = () => {
  const [itineraries, setItineraries] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null); // null = create, object = edit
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

  const handleUpdate = async (data) => {
    try {
      await itineraryService.update(editing.id, data);
      toast.success('Itinerary updated!');
      setEditing(null);
      setShowForm(false);
      fetchItineraries();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to update itinerary.');
    }
  };

  const openEdit = (it) => {
    // Convert the itinerary data into form shape
    setEditing(it);
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditing(null);
  };

  const handlePublish = async (id) => {
    try {
      await adminService.publishItinerary(id);
      toast.success('Itinerary published!');
      fetchItineraries();
    } catch (err) { toast.error('Failed to publish itinerary.'); }
  };

  const handleArchive = async (id) => {
    try {
      await adminService.archiveItinerary(id);
      toast.success('Itinerary archived.');
      fetchItineraries();
    } catch (err) { toast.error('Failed to archive itinerary.'); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this itinerary?')) return;
    try {
      await itineraryService.delete(id);
      toast.success('Itinerary deleted.');
      fetchItineraries();
    } catch (err) { toast.error('Failed to delete itinerary.'); }
  };

  const filtered = itineraries.filter(it => {
    const matchSearch = !search || it.title.toLowerCase().includes(search.toLowerCase()) || it.location.toLowerCase().includes(search.toLowerCase());
    const matchStatus = !statusFilter || it.status === statusFilter;
    return matchSearch && matchStatus;
  });

  if (showForm) {
    const isEdit = !!editing;
    // Prepare initial values for the form
    const initial = isEdit ? {
      ...editing,
      startDate: editing.startDate?.slice?.(0, 10) || '',
      endDate: editing.endDate?.slice?.(0, 10) || '',
      highlights: Array.isArray(editing.highlights) ? editing.highlights : [],
      activities: Array.isArray(editing.activities) ? editing.activities : [],
      inclusions: Array.isArray(editing.inclusions) ? editing.inclusions : [],
      exclusions: Array.isArray(editing.exclusions) ? editing.exclusions : [],
      requirements: Array.isArray(editing.requirements) ? editing.requirements : [],
      thingsToBring: Array.isArray(editing.thingsToBring) ? editing.thingsToBring : [],
      mealsIncluded: Array.isArray(editing.mealsIncluded) ? editing.mealsIncluded : [],
      transportationMode: Array.isArray(editing.transportationMode) ? editing.transportationMode : [],
    } : undefined;

    return (
      <div className="animate-in">
        <div style={{ marginBottom: 24, display: 'flex', alignItems: 'center', gap: 12 }}>
          <button onClick={closeForm} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--primary)', fontWeight: 600, fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: 6 }}>
            ← Back
          </button>
          <h2 style={{ margin: 0 }}>{isEdit ? 'Edit Itinerary' : 'Create New Itinerary'}</h2>
        </div>
        <div className="card" style={{ padding: 32 }}>
          <ItineraryForm
            initial={initial}
            onSave={isEdit ? handleUpdate : handleCreate}
            onCancel={closeForm}
          />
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
                <button onClick={() => openEdit(it)} title="Edit" style={{ background: '#e0f2fe', color: '#0369a1', border: 'none', borderRadius: 8, padding: '8px 12px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}>
                  <Edit2 size={16} /> Edit
                </button>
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
