import { useState, useMemo } from 'preact/hooks';
import { Link } from 'preact-router/match';
import {
  User, Mail, Phone, FileText, Pencil, X, Check,
  CheckCircle2, Camera, Briefcase,
} from 'lucide-react';
import { authAPI } from '../../../../api';
import { useAuth } from '../../../context/AuthContext';
import style from './style.module.scss';

const FIELDS = [
  { key: 'firstName', label: 'First name', icon: User,     type: 'text',  placeholder: 'e.g. Jean' },
  { key: 'lastName',  label: 'Last name',  icon: User,     type: 'text',  placeholder: 'e.g. Mugisha' },
  { key: 'email',     label: 'Email',      icon: Mail,     type: 'email', readonly: true,
    hint: 'Email is your sign-in identity. Contact support to change it.' },
  { key: 'phone',     label: 'Phone',      icon: Phone,    type: 'tel',   placeholder: '+250 78 000 0000' },
  { key: 'bio',       label: 'About you',  icon: FileText, type: 'text',  placeholder: 'A line about your travel style — planners see this.' },
];

const FieldRow = ({ field, value, onSave }) => {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value || '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const Icon = field.icon;

  const start = () => {
    setDraft(value || '');
    setError('');
    setEditing(true);
  };

  const cancel = () => {
    setEditing(false);
    setError('');
  };

  const submit = async (e) => {
    e?.preventDefault();
    if (saving) return;
    if ((draft || '') === (value || '')) { cancel(); return; }
    setSaving(true);
    setError('');
    try {
      await onSave(field.key, draft);
      setEditing(false);
    } catch (err) {
      setError(err.response?.data?.error || 'Could not save. Try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div class={style.field}>
      <div class={style.fieldIcon}><Icon size={18} /></div>
      <div class={style.fieldBody}>
        <span class={style.fieldLabel}>{field.label}</span>

        {!editing ? (
          <span class={style.fieldValue}>
            {value ? value : <em class={style.fieldEmpty}>Not set</em>}
          </span>
        ) : (
          <form onSubmit={submit} class={style.editForm}>
            <input
              autoFocus
              type={field.type}
              value={draft}
              placeholder={field.placeholder}
              onInput={(e) => setDraft(e.target.value)}
              disabled={saving}
            />
            {error && <span class={style.fieldError}>{error}</span>}
          </form>
        )}

        {field.hint && !editing && <span class={style.fieldHint}>{field.hint}</span>}
      </div>

      <div class={style.fieldActions}>
        {!field.readonly && !editing && (
          <button type="button" class={style.iconBtn} onClick={start} aria-label={`Edit ${field.label}`}>
            <Pencil size={16} />
          </button>
        )}
        {editing && (
          <>
            <button type="button" class={`${style.iconBtn} ${style.iconBtnPrimary}`} onClick={submit} disabled={saving} aria-label="Save">
              <Check size={16} />
            </button>
            <button type="button" class={style.iconBtn} onClick={cancel} disabled={saving} aria-label="Cancel">
              <X size={16} />
            </button>
          </>
        )}
      </div>
    </div>
  );
};

const AccountPage = ({ user }) => {
  const { isPlanner } = useAuth();
  const [profile, setProfile] = useState(user || {});
  const [toast, setToast] = useState(null);

  const completeness = useMemo(() => {
    const required = ['firstName', 'lastName', 'email', 'phone', 'bio'];
    const filled = required.filter(k => !!profile?.[k]).length;
    return Math.round((filled / required.length) * 100);
  }, [profile]);

  const saveField = async (key, value) => {
    const res = await authAPI.updateProfile({ [key]: value });
    const updated = res.data?.user || res.data?.data || { ...profile, [key]: value };
    setProfile(updated);
    try {
      const stored = JSON.parse(localStorage.getItem('citeplus_user') || '{}');
      localStorage.setItem('citeplus_user', JSON.stringify({ ...stored, ...updated }));
    } catch (_) {}
    setToast({ kind: 'success', text: 'Saved.' });
    setTimeout(() => setToast(null), 1800);
  };

  const initials = (
    (profile.firstName?.[0] || '') + (profile.lastName?.[0] || '')
  ).toUpperCase() || profile.email?.[0]?.toUpperCase() || '👤';

  return (
    <div class={style.accountPage}>
      <div class={style.pageHead}>
        <div>
          <h1>Account</h1>
          <p>Manage your personal details, security, and how CitePlus knows you.</p>
        </div>
      </div>

      {toast && (
        <div class={`${style.toast} ${toast.kind === 'success' ? style.toastOk : style.toastErr}`}>
          <CheckCircle2 size={16} />
          <span>{toast.text}</span>
        </div>
      )}

      {/* Profile completion + avatar block */}
      <div class={style.heroCard}>
        <div class={style.heroLeft}>
          <div class={style.heroAvatar}>
            {profile.profileImage ? (
              <img src={profile.profileImage} alt="" />
            ) : (
              <span>{initials}</span>
            )}
            <button type="button" class={style.cameraBtn} aria-label="Change photo" disabled title="Photo upload coming soon">
              <Camera size={14} />
            </button>
          </div>
          <div class={style.heroMeta}>
            <h2>{profile.firstName || ''} {profile.lastName || ''}</h2>
            <p>{profile.email}</p>
          </div>
        </div>

        <div class={style.heroRight}>
          <div class={style.completionRow}>
            <span class={style.completionLabel}>Profile completion</span>
            <span class={style.completionPct}>{completeness}%</span>
          </div>
          <div class={style.progressTrack}>
            <div class={style.progressFill} style={{ width: `${completeness}%` }} />
          </div>
          <p class={style.completionHint}>
            {completeness === 100
              ? 'Your profile is complete — planners can reach you easily.'
              : 'Complete your profile so planners can confirm bookings faster.'}
          </p>
        </div>
      </div>

      {/* Personal info card */}
      <div class={style.card}>
        <div class={style.cardHead}>
          <div>
            <h3><User size={18} /> Personal information</h3>
            <p>Tap any field to update it. Changes save instantly.</p>
          </div>
        </div>

        <div class={style.fieldList}>
          {FIELDS.map(f => (
            <FieldRow key={f.key} field={f} value={profile?.[f.key]} onSave={saveField} />
          ))}
        </div>
      </div>

      {!isPlanner && (
        <Link href="/become-planner" class={style.becomePlannerCard}>
          <div class={style.bpIcon}><Briefcase size={22} /></div>
          <div class={style.bpBody}>
            <strong>Become a Rwanda CitePlus Planner</strong>
            <p>Build itineraries, host travelers from around the world, and grow a sustainable tourism business.</p>
          </div>
          <span class={style.bpArrow}>→</span>
        </Link>
      )}
    </div>
  );
};

export default AccountPage;
