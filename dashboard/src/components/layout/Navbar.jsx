import React, { useState, useEffect, useRef } from 'react';
import { Bell, ChevronDown, LogOut, CalendarDays } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { authService } from '../../services/api';
import s from './Navbar.module.css';

const PAGE = {
  '/':              { title: 'Dashboard',   sub: 'Overview & key metrics' },
  '/itineraries':   { title: 'Itineraries', sub: 'Manage tour packages' },
  '/itineraries/new': { title: 'New Itinerary', sub: 'Create a new experience' },
  '/bookings':      { title: 'Bookings',    sub: 'Traveler reservations' },
  '/users':         { title: 'Users',       sub: 'Platform user management' },
};

export default function Navbar() {
  const navigate  = useNavigate();
  const location  = useLocation();
  const [user, setUser]   = useState(null);
  const [open, setOpen]   = useState(false);
  const wrapRef = useRef(null);

  useEffect(() => { setUser(authService.getCurrentUser()); }, []);

  // close dropdown on outside click
  useEffect(() => {
    const fn = (e) => { if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', fn);
    return () => document.removeEventListener('mousedown', fn);
  }, []);

  const page = PAGE[location.pathname] ?? { title: 'Dashboard', sub: '' };

  const initials = user
    ? `${user.firstName?.[0] ?? ''}${user.lastName?.[0] ?? ''}`.toUpperCase()
    : '?';

  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'short', month: 'short', day: 'numeric', year: 'numeric',
  });

  return (
    <header className={s.navbar}>

      {/* Left — page context */}
      <div className={s.left}>
        <span className={s.pageTitle}>{page.title}</span>
        {page.sub && <span className={s.pageSubtitle}>{page.sub}</span>}
      </div>

      {/* Right — actions */}
      <div className={s.right}>

        {/* Date */}
        <div className={s.datePill}>
          <CalendarDays size={13} />
          {today}
        </div>

        {/* Notifications */}
        <button className={s.iconBtn} aria-label="Notifications">
          <Bell size={16} />
          <span className={s.notifDot} />
        </button>

        <div className={s.divider} />

        {/* User dropdown */}
        <div className={s.dropWrap} ref={wrapRef}>
          <button className={s.userBtn} onClick={() => setOpen(o => !o)}>
            <div className={s.userAvatar}>{initials}</div>
            <div className={s.userMeta}>
              <span className={s.userName}>
                {user ? `${user.firstName} ${user.lastName}` : '—'}
              </span>
              <span className={s.userRole}>{user?.role?.toLowerCase()}</span>
            </div>
            <ChevronDown size={13} className={`${s.chevron}${open ? ` ${s.chevronOpen}` : ''}`} />
          </button>

          {open && (
            <div className={s.dropdown}>
              <div className={s.dropHeader}>
                <div className={s.dropName}>{user?.firstName} {user?.lastName}</div>
                <div className={s.dropEmail}>{user?.email}</div>
                <span className={s.dropRoleBadge}>{user?.role}</span>
              </div>
              <div className={s.dropBody}>
                <div className={s.dropDivider} />
                <button
                  className={`${s.dropItem} ${s.dropItemDanger}`}
                  onClick={() => { authService.logout(); navigate('/login'); setOpen(false); }}
                >
                  <LogOut size={14} />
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
