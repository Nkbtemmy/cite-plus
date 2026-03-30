import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Map, CalendarCheck, Users, LogOut } from 'lucide-react';
import { authService } from '../../services/api';
import s from './Sidebar.module.css';

const NAV = [
  { to: '/',            label: 'Dashboard',   icon: LayoutDashboard, end: true },
  { to: '/itineraries', label: 'Itineraries', icon: Map },
  { to: '/bookings',    label: 'Bookings',    icon: CalendarCheck },
];

const ADMIN_NAV = [
  { to: '/users', label: 'Users', icon: Users },
];

const NavItem = ({ to, label, Icon, end }) => (
  <NavLink
    to={to}
    end={end}
    className={({ isActive }) => `${s.navItem}${isActive ? ` ${s.active}` : ''}`}
  >
    <span className={s.navIcon}><Icon size={16} /></span>
    <span className={s.navLabel}>{label}</span>
  </NavLink>
);

const Sidebar = () => {
  const navigate = useNavigate();
  const isAdmin = authService.isAdmin();
  const user    = authService.getCurrentUser();

  const initials = user
    ? `${user.firstName?.[0] ?? ''}${user.lastName?.[0] ?? ''}`.toUpperCase()
    : '?';

  return (
    <aside className={s.sidebar}>

      {/* Brand */}
      <div className={s.brand}>
        <div className={s.brandIcon}>
          {/* compass needle SVG */}
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
            stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10"/>
            <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/>
          </svg>
        </div>
        <div className={s.brandWords}>
          <span className={s.brandName}>CitePlus</span>
          <span className={s.brandSub}>Visit Rwanda</span>
        </div>
      </div>

      {/* Navigation */}
      <nav className={s.nav}>
        <div className={s.navGroup}>
          <span className={s.navGroupLabel}>Main</span>
          {NAV.map(({ to, label, icon: Icon, end }) => (
            <NavItem key={to} to={to} label={label} Icon={Icon} end={end} />
          ))}
        </div>

        {isAdmin && (
          <div className={s.navGroup}>
            <span className={s.navGroupLabel}>Administration</span>
            {ADMIN_NAV.map(({ to, label, icon: Icon }) => (
              <NavItem key={to} to={to} label={label} Icon={Icon} />
            ))}
          </div>
        )}
      </nav>

      {/* User + Logout */}
      <div className={s.footer}>
        {user && (
          <div className={s.userCard}>
            <div className={s.avatar}>{initials}</div>
            <div className={s.userInfo}>
              <div className={s.userName}>{user.firstName} {user.lastName}</div>
              <div className={s.userRole}>{user.role?.toLowerCase()}</div>
            </div>
          </div>
        )}
        <button className={s.logoutBtn} onClick={() => { authService.logout(); navigate('/login'); }}>
          <LogOut size={15} />
          Sign out
        </button>
      </div>

    </aside>
  );
};

export default Sidebar;
