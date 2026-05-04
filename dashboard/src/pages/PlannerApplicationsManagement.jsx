import { useState, useEffect, useCallback } from 'react';
import {
  CheckCircle, XCircle, Clock, ChevronDown, ChevronUp,
  User, Globe, Briefcase, MapPin, Languages, Star,
  Search, RefreshCw, FileText,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { adminService } from '../services/api';

/* ── Helpers ── */
const STATUS_CFG = {
  PENDING:  { label: 'Pending',  color: '#8a7344', bg: '#fdf6e8', border: '#f0dfb4', Icon: Clock },
  APPROVED: { label: 'Approved', color: '#15803d', bg: '#dcfce7', border: '#86efac', Icon: CheckCircle },
  REJECTED: { label: 'Rejected', color: '#9a3c3c', bg: '#fdf0f0', border: '#f0c4c4', Icon: XCircle },
};

const StatusBadge = ({ status }) => {
  const cfg = STATUS_CFG[status] || STATUS_CFG.PENDING;
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 5,
      padding: '3px 10px', borderRadius: 4,
      background: cfg.bg, color: cfg.color, border: `1px solid ${cfg.border}`,
      fontSize: '0.73rem', fontWeight: 700, letterSpacing: '0.3px',
    }}>
      <cfg.Icon size={11} /> {cfg.label}
    </span>
  );
};

const InfoBlock = ({ icon, label, children }) => (
  <div>
    <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginBottom: 5 }}>
      {icon && <span style={{ color: '#16a34a' }}>{icon}</span>}
      <span style={{ fontSize: '0.65rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.8px', color: '#94a3b8' }}>
        {label}
      </span>
    </div>
    <div style={{ fontSize: '0.875rem', color: '#334155', lineHeight: 1.65 }}>{children}</div>
  </div>
);

/* ── Reject modal ── */
const RejectModal = ({ app, onClose, onConfirm, busy }) => {
  const [notes, setNotes] = useState('');
  return (
    <div className="modal-overlay">
      <div className="modal-container" style={{ maxWidth: 480 }}>
        <div style={{ padding: '20px 24px', borderBottom: '1px solid #e2e8f0' }}>
          <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 700 }}>Reject Application</h3>
          <p style={{ margin: '4px 0 0', fontSize: '0.83rem', color: '#94a3b8' }}>
            {app.user.firstName} {app.user.lastName} — {app.user.email}
          </p>
        </div>
        <div style={{ padding: 24 }}>
          <div className="form-field">
            <label>Feedback / reason (optional but recommended)</label>
            <textarea
              rows={4}
              placeholder="Explain what they can improve for a future application..."
              value={notes}
              onChange={e => setNotes(e.target.value)}
            />
          </div>
        </div>
        <div style={{ padding: '12px 24px', borderTop: '1px solid #e2e8f0', display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <button className="btn btn-ghost" onClick={onClose} disabled={busy}>Cancel</button>
          <button className="btn btn-danger" onClick={() => onConfirm(notes)} disabled={busy}>
            {busy ? 'Rejecting...' : 'Reject Application'}
          </button>
        </div>
      </div>
    </div>
  );
};

/* ── Single application row ── */
const AppRow = ({ app, onApprove, onReject }) => {
  const [open, setOpen] = useState(false);
  const fmt  = (arr) => arr?.join(', ') || '—';
  const date = (d)   => new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });

  return (
    <div style={{ border: '1px solid #e2e8f0', borderRadius: 12, overflow: 'hidden', background: 'white' }}>

      {/* Summary header — click to expand */}
      <div
        style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '16px 20px', cursor: 'pointer' }}
        onClick={() => setOpen(v => !v)}
      >
        <div style={{
          width: 40, height: 40, borderRadius: 10, flexShrink: 0,
          background: 'linear-gradient(135deg,#16a34a,#15803d)',
          color: 'white', fontWeight: 700, fontSize: '0.85rem',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          {app.user.firstName?.[0]}{app.user.lastName?.[0]}
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontWeight: 700, fontSize: '0.95rem', color: '#0f172a' }}>
            {app.user.firstName} {app.user.lastName}
          </div>
          <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: 1 }}>
            {app.user.email}
            {' · '}{app.yearsExperience} yr{app.yearsExperience !== 1 ? 's' : ''} exp.
            {app.companyName ? ` · ${app.companyName}` : ''}
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
          <StatusBadge status={app.status} />
          <span style={{ fontSize: '0.74rem', color: '#94a3b8', whiteSpace: 'nowrap' }}>{date(app.createdAt)}</span>
          {open ? <ChevronUp size={15} color="#94a3b8" /> : <ChevronDown size={15} color="#94a3b8" />}
        </div>
      </div>

      {/* Expanded detail */}
      {open && (
        <div style={{ borderTop: '1px solid #f1f5f9', padding: '22px 24px', background: '#fafbfd' }}>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 20, marginBottom: 20 }}>
            <InfoBlock icon={<User size={14} />} label="Bio">{app.bio}</InfoBlock>
            <InfoBlock icon={<Star size={14} />} label="Specializations">{fmt(app.specializations)}</InfoBlock>
            <InfoBlock icon={<Languages size={14} />} label="Languages">{fmt(app.languages)}</InfoBlock>
            <InfoBlock icon={<MapPin size={14} />} label="Regions of Operation">{fmt(app.regionsOfOperation)}</InfoBlock>
            {app.companyName && (
              <InfoBlock icon={<Briefcase size={14} />} label="Company / Organisation">{app.companyName}</InfoBlock>
            )}
            {(app.portfolioUrl || app.websiteUrl || app.linkedinUrl) && (
              <InfoBlock icon={<Globe size={14} />} label="Online Presence">
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  {app.portfolioUrl && <a href={app.portfolioUrl} target="_blank" rel="noreferrer" style={{ color: '#16a34a', fontSize: '0.83rem' }}>Portfolio ↗</a>}
                  {app.websiteUrl   && <a href={app.websiteUrl}   target="_blank" rel="noreferrer" style={{ color: '#16a34a', fontSize: '0.83rem' }}>Website ↗</a>}
                  {app.linkedinUrl  && <a href={app.linkedinUrl}  target="_blank" rel="noreferrer" style={{ color: '#16a34a', fontSize: '0.83rem' }}>LinkedIn ↗</a>}
                </div>
              </InfoBlock>
            )}
          </div>

          <InfoBlock icon={<FileText size={14} />} label="Motivation Letter">
            <p style={{ whiteSpace: 'pre-wrap', margin: '6px 0 0', lineHeight: 1.75, color: '#334155', fontSize: '0.875rem' }}>
              {app.motivationLetter}
            </p>
          </InfoBlock>

          {app.reviewNotes && (
            <div style={{ marginTop: 16, padding: '12px 16px', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 8 }}>
              <div style={{ fontSize: '0.7rem', fontWeight: 700, color: '#ef4444', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Rejection Notes</div>
              <p style={{ margin: 0, fontSize: '0.875rem', color: '#374151' }}>{app.reviewNotes}</p>
            </div>
          )}

          {/* Action buttons for pending */}
          {app.status === 'PENDING' && (
            <div style={{ display: 'flex', gap: 10, marginTop: 22, justifyContent: 'flex-end' }}>
              <button
                onClick={() => onReject(app)}
                style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'transparent', color: '#9a3c3c', border: '1px solid #f0c4c4', borderRadius: 6, padding: '8px 16px', fontSize: '0.82rem', fontWeight: 600, fontFamily: 'inherit', cursor: 'pointer', transition: 'background 0.15s' }}
                onMouseEnter={e => e.currentTarget.style.background = '#fdf0f0'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
              >
                <XCircle size={15} /> Reject
              </button>
              <button className="btn btn-primary" style={{ gap: 6 }} onClick={() => onApprove(app)}>
                <CheckCircle size={15} /> Approve as Planner
              </button>
            </div>
          )}

          {app.status !== 'PENDING' && app.reviewedBy && (
            <p style={{ marginTop: 14, fontSize: '0.78rem', color: '#94a3b8' }}>
              Reviewed by {app.reviewedBy.firstName} {app.reviewedBy.lastName} on {date(app.reviewedAt)}
            </p>
          )}
        </div>
      )}
    </div>
  );
};

/* ══ Page ══════════════════════════════════════════════════════ */
export default function PlannerApplicationsManagement() {
  const [apps, setApps]       = useState([]);
  const [counts, setCounts]   = useState({ pending: 0, approved: 0, rejected: 0 });
  const [filter, setFilter]   = useState('');
  const [search, setSearch]   = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy]       = useState(false);
  const [rejectTarget, setRejectTarget] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = { limit: 100 };
      if (filter) params.status = filter;
      const res = await adminService.getPlannerApplications(params);
      setApps(res.data.data || []);
      setCounts(res.data.counts || { pending: 0, approved: 0, rejected: 0 });
    } catch {
      toast.error('Failed to load applications.');
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => { load(); }, [load]);

  const handleApprove = async (app) => {
    if (!window.confirm(`Approve ${app.user.firstName} ${app.user.lastName} as a Planner?`)) return;
    setBusy(true);
    try {
      await adminService.approvePlannerApplication(app.id);
      toast.success(`${app.user.firstName} ${app.user.lastName} is now a Planner!`);
      load();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to approve.');
    } finally {
      setBusy(false);
    }
  };

  const handleRejectConfirm = async (notes) => {
    setBusy(true);
    try {
      await adminService.rejectPlannerApplication(rejectTarget.id, notes);
      toast.success('Application rejected.');
      setRejectTarget(null);
      load();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to reject.');
    } finally {
      setBusy(false);
    }
  };

  const visible = apps.filter(a => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      a.user.firstName?.toLowerCase().includes(q) ||
      a.user.lastName?.toLowerCase().includes(q)  ||
      a.user.email?.toLowerCase().includes(q)      ||
      a.companyName?.toLowerCase().includes(q)     ||
      a.specializations?.some(s => s.toLowerCase().includes(q))
    );
  });

  const total = counts.pending + counts.approved + counts.rejected;

  return (
    <div className="animate-in" style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>

      {/* Header */}
      <div className="page-header">
        <div>
          <h1>Planner Applications</h1>
          <p>Review requests from users who want to become tour planners on CitePlus.</p>
        </div>
        <button className="btn btn-ghost" onClick={load} disabled={loading}>
          <RefreshCw size={15} style={{ animation: loading ? 'spin 0.8s linear infinite' : 'none' }} />
          Refresh
        </button>
      </div>

      {/* Status tabs */}
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        {[
          { key: '',         label: 'All',      count: total,           color: '#16a34a' },
          { key: 'PENDING',  label: 'Pending',  count: counts.pending,  color: '#8a7344' },
          { key: 'APPROVED', label: 'Approved', count: counts.approved, color: '#15803d' },
          { key: 'REJECTED', label: 'Rejected', count: counts.rejected, color: '#9a3c3c' },
        ].map(({ key, label, count, color }) => (
          <button
            key={key}
            onClick={() => setFilter(key)}
            style={{
              padding: '8px 16px',
              borderRadius: 8,
              border: `1.5px solid ${filter === key ? color : '#e2e8f0'}`,
              background: filter === key ? `${color}12` : 'white',
              color: filter === key ? color : '#475569',
              fontWeight: 600, fontSize: '0.84rem',
              cursor: 'pointer', fontFamily: 'inherit',
              display: 'flex', alignItems: 'center', gap: 7,
              transition: 'all 0.15s',
            }}
          >
            {label}
            <span style={{
              background: filter === key ? color : '#e2e8f0',
              color: filter === key ? 'white' : '#64748b',
              borderRadius: 20, padding: '1px 7px',
              fontSize: '0.72rem', fontWeight: 700,
            }}>{count}</span>
          </button>
        ))}
      </div>

      {/* Search */}
      <div style={{ position: 'relative', maxWidth: 380 }}>
        <Search size={14} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
        <input
          type="text"
          placeholder="Search by name, email, specialization..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{
            width: '100%', padding: '9px 12px 9px 36px',
            border: '1.5px solid #e2e8f0', borderRadius: 8,
            fontSize: '0.875rem', outline: 'none', fontFamily: 'inherit',
          }}
        />
      </div>

      {/* Application list */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px 0', color: '#94a3b8' }}>Loading applications...</div>
      ) : visible.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '60px 0', color: '#94a3b8' }}>
          No applications found.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {visible.map(app => (
            <AppRow
              key={app.id}
              app={app}
              onApprove={handleApprove}
              onReject={setRejectTarget}
            />
          ))}
        </div>
      )}

      {/* Reject modal */}
      {rejectTarget && (
        <RejectModal
          app={rejectTarget}
          onClose={() => setRejectTarget(null)}
          onConfirm={handleRejectConfirm}
          busy={busy}
        />
      )}

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
