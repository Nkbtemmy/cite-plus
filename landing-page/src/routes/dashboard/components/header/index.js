import { Link } from 'preact-router/match';
import { route } from 'preact-router';
import { useAuth } from '../../../context/AuthContext';
import {
  Calendar, User, Bookmark, Bell, LogOut, Compass, Briefcase,
} from 'lucide-react';
import style from './style.module.scss';

const NAV = [
  { href: '/bookings',     label: 'My Bookings',  icon: Calendar },
  { href: '/account',      label: 'Account',      icon: User },
  { href: '/saved',        label: 'Saved',        icon: Bookmark },
  { href: '/notification', label: 'Notifications', icon: Bell },
];

const initialsOf = (u) => {
  if (!u) return '👤';
  const a = u.firstName?.[0] || '';
  const b = u.lastName?.[0]  || '';
  return (a + b).toUpperCase() || u.email?.[0]?.toUpperCase() || '👤';
};

const DashHeader = ({ user, currentPath }) => {
  const { logout, isPlanner, isAdmin } = useAuth();

  const handleLogout = async () => {
    try { await logout(); } catch (_) { route('/'); }
  };

  const fullName = [user?.firstName, user?.lastName].filter(Boolean).join(' ') || 'Traveler';
  const roleLabel = isAdmin ? 'Admin' : isPlanner ? 'Planner' : 'Traveler';

  return (
    <aside class={style.sidebar}>
      <div class={style.profileCard}>
        <div class={style.avatar}>
          {user?.profileImage ? (
            <img src={user.profileImage} alt={fullName} />
          ) : (
            <span class={style.avatarInitial}>{initialsOf(user)}</span>
          )}
          <span class={`${style.roleBadge} ${isAdmin ? style.roleAdmin : isPlanner ? style.rolePlanner : style.roleTraveler}`}>
            {roleLabel}
          </span>
        </div>
        <div class={style.profileMeta}>
          <h2>{fullName}</h2>
          <p>{user?.email || 'No email on file'}</p>
        </div>
      </div>

      <nav class={style.nav} aria-label="Account navigation">
        {NAV.map(({ href, label, icon: Icon }) => {
          const active = currentPath === href;
          return (
            <Link key={href} href={href} class={`${style.navItem} ${active ? style.active : ''}`}>
              <Icon size={18} />
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>

      {!isPlanner && (
        <Link href="/become-planner" class={style.upsellCard}>
          <div class={style.upsellIcon}><Briefcase size={20} /></div>
          <div>
            <strong>Become a Planner</strong>
            <p>Design itineraries, host travelers, and earn.</p>
          </div>
        </Link>
      )}

      {(isPlanner || isAdmin) && (
        <a href="/dashboard/" class={style.upsellCard}>
          <div class={style.upsellIcon}><Compass size={20} /></div>
          <div>
            <strong>Open {isAdmin ? 'Admin' : 'Planner'} Dashboard</strong>
            <p>Manage itineraries, bookings, and analytics.</p>
          </div>
        </a>
      )}

      <button type="button" onClick={handleLogout} class={style.logoutBtn}>
        <LogOut size={16} />
        <span>Sign out</span>
      </button>
    </aside>
  );
};

export default DashHeader;
