import { useEffect, useState } from 'preact/hooks';
import {
  Bell, Mail, MessageSquare, BookmarkCheck, Tag, Megaphone,
  ShieldAlert, CheckCircle2,
} from 'lucide-react';
import style from './style.module.scss';

const STORAGE_KEY = 'citeplus_notification_prefs';

const GROUPS = [
  {
    id: 'bookings',
    title: 'Booking updates',
    description: 'Things that happen with trips you\'ve booked.',
    icon: BookmarkCheck,
    items: [
      { key: 'bookingConfirmed', label: 'Booking confirmed',     hint: 'When a planner confirms your reservation.', defaults: { email: true,  sms: true  } },
      { key: 'bookingReminder',  label: 'Trip reminders',        hint: 'A few days before your trip starts.',       defaults: { email: true,  sms: false } },
      { key: 'bookingChanges',   label: 'Itinerary changes',     hint: 'If a planner updates trip details.',        defaults: { email: true,  sms: true  } },
      { key: 'bookingCancelled', label: 'Cancellations & refunds', hint: 'Status updates on cancelled bookings.',   defaults: { email: true,  sms: false } },
    ],
  },
  {
    id: 'discovery',
    title: 'Discovery & deals',
    description: 'Inspiration to plan your next adventure.',
    icon: Tag,
    items: [
      { key: 'newItineraries', label: 'New itineraries near you', hint: 'Fresh trips from local planners.',         defaults: { email: true,  sms: false } },
      { key: 'priceDrops',     label: 'Price drops',              hint: 'When a saved itinerary gets cheaper.',     defaults: { email: true,  sms: false } },
      { key: 'seasonalDeals',  label: 'Seasonal deals',           hint: 'Limited-time offers and packages.',        defaults: { email: false, sms: false } },
    ],
  },
  {
    id: 'community',
    title: 'Community & marketing',
    description: 'Stories, tips, and what\'s happening on CitePlus.',
    icon: Megaphone,
    items: [
      { key: 'newsletter',     label: 'Monthly newsletter',       hint: 'Curated stories from across Rwanda.',     defaults: { email: false, sms: false } },
      { key: 'productUpdates', label: 'Product updates',          hint: 'New features and improvements.',           defaults: { email: false, sms: false } },
    ],
  },
  {
    id: 'security',
    title: 'Security & account',
    description: 'Critical alerts about your account.',
    icon: ShieldAlert,
    locked: true,
    items: [
      { key: 'securityAlerts', label: 'Security alerts',          hint: 'Sign-ins from new devices, password changes. Always on.', defaults: { email: true, sms: true } },
    ],
  },
];

const buildDefaults = () => {
  const defaults = {};
  GROUPS.forEach(group => {
    group.items.forEach(item => {
      defaults[item.key] = { ...item.defaults };
    });
  });
  return defaults;
};

const Toggle = ({ checked, disabled, onChange, label }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={label}
    disabled={disabled}
    onClick={() => onChange(!checked)}
    class={`${style.toggle} ${checked ? style.toggleOn : ''} ${disabled ? style.toggleDisabled : ''}`}
  >
    <span class={style.toggleKnob} />
  </button>
);

const NotificationPage = () => {
  const [prefs, setPrefs] = useState(buildDefaults());
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const stored = JSON.parse(raw);
        setPrefs(prev => ({ ...prev, ...stored }));
      }
    } catch (_) {}
  }, []);

  const update = (key, channel, value) => {
    setPrefs(prev => {
      const next = { ...prev, [key]: { ...prev[key], [channel]: value } };
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch (_) {}
      return next;
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 1500);
  };

  return (
    <div class={style.notificationPage}>
      <div class={style.pageHead}>
        <div>
          <h1>Notifications</h1>
          <p>Choose how and when CitePlus reaches out. Critical security alerts can&apos;t be turned off.</p>
        </div>
        <div class={`${style.savedTag} ${saved ? style.savedVisible : ''}`}>
          <CheckCircle2 size={14} /> Saved
        </div>
      </div>

      <div class={style.groups}>
        {GROUPS.map(group => {
          const Icon = group.icon;
          return (
            <section key={group.id} class={style.group}>
              <div class={style.groupHead}>
                <div class={style.groupIcon}><Icon size={18} /></div>
                <div>
                  <h3>{group.title}</h3>
                  <p>{group.description}</p>
                </div>
              </div>

              <div class={style.channelHeader}>
                <span class={style.channelHeaderItem}><Mail size={14} /> Email</span>
                <span class={style.channelHeaderItem}><MessageSquare size={14} /> SMS</span>
              </div>

              <div class={style.itemList}>
                {group.items.map(item => (
                  <div key={item.key} class={style.item}>
                    <div class={style.itemBody}>
                      <span class={style.itemLabel}>{item.label}</span>
                      <span class={style.itemHint}>{item.hint}</span>
                    </div>
                    <div class={style.itemControls}>
                      <Toggle
                        checked={!!prefs[item.key]?.email}
                        disabled={group.locked}
                        onChange={(v) => update(item.key, 'email', v)}
                        label={`${item.label} email`}
                      />
                      <Toggle
                        checked={!!prefs[item.key]?.sms}
                        disabled={group.locked}
                        onChange={(v) => update(item.key, 'sms', v)}
                        label={`${item.label} SMS`}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>
          );
        })}
      </div>

      <div class={style.notice}>
        <Bell size={16} />
        <span>Preferences are saved on this device. We&apos;ll sync them to your account once notification delivery is fully wired in.</span>
      </div>
    </div>
  );
};

export default NotificationPage;
