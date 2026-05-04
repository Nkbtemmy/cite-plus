import { useState, useEffect, useRef } from 'react';
import {
  Bell,
  ChevronDown,
  LogOut,
  UserCircle,
  CalendarDays,
  Menu,
  Home,
  ExternalLink,
} from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { authService } from '../../services/api';
import s from './Navbar.module.css';

const PAGE_MAP = {
  '/dashboard':                { title: 'Dashboard',    sub: 'Overview & key metrics' },
  '/dashboard/itineraries':     { title: 'Itineraries',  sub: 'Manage tour packages' },
  '/dashboard/itineraries/new': { title: 'New Itinerary', sub: 'Create a new experience' },
  '/dashboard/bookings':        { title: 'Bookings',     sub: 'Traveler reservations' },
  '/dashboard/users':           { title: 'Users',        sub: 'Platform user management' },
  '/dashboard/applications':    { title: 'Applications', sub: 'Planner application reviews' },
  '/dashboard/profile':         { title: 'Profile',      sub: 'Your account settings' },
};

export default function Navbar({ onMobileMenuClick, onToggleCollapse }) {
  const location   = useLocation();
  const navigate   = useNavigate();
  const [user, setUser]         = useState(null);
  const [dropOpen, setDropOpen] = useState(false);
  const dropRef = useRef(null);

  useEffect(() => { setUser(authService.getCurrentUser()); }, [location.pathname]);

  useEffect(() => {
    const fn = e => {
      if (dropRef.current && !dropRef.current.contains(e.target)) setDropOpen(false);
    };
    document.addEventListener('mousedown', fn);
    return () => document.removeEventListener('mousedown', fn);
  }, []);

  const page = PAGE_MAP[location.pathname] ?? { title: 'Dashboard', sub: '' };

  const initials = user
    ? `${user.firstName?.[0] ?? ''}${user.lastName?.[0] ?? ''}`.toUpperCase()
    : '?';

  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'short', month: 'short', day: 'numeric', year: 'numeric',
  });

  return (
    <header className={s.navbar}>

      {/* Left */}
      <div className={s.left}>
        <button
          className={s.menuBtn}
          onClick={() => {
            // Tablet/Mobile (≤1024): open/close slide-in drawer. Desktop: collapse/expand sidebar.
            if (window.innerWidth <= 1024) {
              onMobileMenuClick();
            } else {
              onToggleCollapse();
            }
          }}
          aria-label="Toggle navigation"
        >
          <Menu size={20} strokeWidth={1.8} />
        </button>

        <div className={s.pageInfo}>
          <span className={s.pageTitle}>{page.title}</span>
          {page.sub && <span className={s.pageSub}>{page.sub}</span>}
        </div>
      </div>

      {/* Right */}
      <div className={s.right}>
        <a
          href="/"
          className={s.viewSiteBtn}
          title="Open the public CitePlus site"
        >
          <Home size={14} strokeWidth={2} />
          <span>View site</span>
          <ExternalLink size={12} strokeWidth={2} className={s.viewSiteExt} />
        </a>

        <div className={s.datePill}>
          <CalendarDays size={13} />
          <span>{today}</span>
        </div>

        <button className={s.iconBtn} aria-label="Notifications">
          <Bell size={17} strokeWidth={1.8} />
        </button>

        <div className={s.sep} />

        {/* User dropdown */}
        <div className={s.dropWrap} ref={dropRef}>
          <button
            className={s.userBtn}
            onClick={() => setDropOpen(o => !o)}
            aria-expanded={dropOpen}
          >
            <div className={s.userAvatar}>{initials}</div>
            <div className={s.userMeta}>
              <span className={s.userName}>
                {user ? `${user.firstName} ${user.lastName}` : '—'}
              </span>
              <span className={s.userRole}>{user?.role?.toLowerCase()}</span>
            </div>
            <ChevronDown
              size={13}
              className={`${s.chevron}${dropOpen ? ` ${s.chevronOpen}` : ''}`}
            />
          </button>

          {dropOpen && (
            <div className={s.dropdown}>
              <div className={s.dropHead}>
                <div className={s.dropAvatar}>{initials}</div>
                <div className={s.dropInfo}>
                  <div className={s.dropName}>{user?.firstName} {user?.lastName}</div>
                  <div className={s.dropEmail}>{user?.email}</div>
                  <span className={s.dropRoleBadge}>{user?.role}</span>
                </div>
              </div>
              <div className={s.dropBody}>
                <button
                  className={s.dropItem}
                  onClick={() => { setDropOpen(false); navigate('/dashboard/profile'); }}
                >
                  <UserCircle size={14} strokeWidth={1.8} />
                  My Profile
                </button>
                <a
                  href="/"
                  className={s.dropItem}
                  onClick={() => setDropOpen(false)}
                >
                  <Home size={14} strokeWidth={1.8} />
                  Public site
                </a>
                <button
                  className={`${s.dropItem} ${s.dropDanger}`}
                  onClick={() => authService.logout()}
                >
                  <LogOut size={14} strokeWidth={1.8} />
                  Sign out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
