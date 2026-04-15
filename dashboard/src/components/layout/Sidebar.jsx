import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Map,
  CalendarCheck,
  Users,
  Info,
  UserCircle,
  LogOut,
  ChevronLeft,
} from 'lucide-react';
import { authService } from '../../services/api';
import s from './Sidebar.module.css';

const NAV_MAIN = [
  { to: '/dashboard',              label: 'Dashboard',   icon: LayoutDashboard, end: true },
  { to: '/dashboard/itineraries',  label: 'Itineraries', icon: Map },
  { to: '/dashboard/bookings',     label: 'Bookings',    icon: CalendarCheck },
  { to: '/dashboard/profile',      label: 'Profile',     icon: UserCircle },
];

const NAV_ADMIN = [
  { to: '/dashboard/users',        label: 'Users',        icon: Users },
  { to: '/dashboard/applications', label: 'Applications', icon: Info },
];

const NavItem = ({ to, label, icon: Icon, end }) => (
  <NavLink
    to={to}
    end={end}
    data-label={label}
    className={({ isActive }) =>
      `${s.navItem}${isActive ? ` ${s.active}` : ''}`
    }
  >
    <span className={s.navIcon}><Icon size={18} strokeWidth={1.8} /></span>
    <span className={s.navLabel}>{label}</span>
  </NavLink>
);

const Sidebar = ({ collapsed, mobileOpen, onCloseMobile, onToggleCollapse }) => {
  const isAdmin  = authService.isAdmin();
  const user     = authService.getCurrentUser();

  const initials = user
    ? `${user.firstName?.[0] ?? ''}${user.lastName?.[0] ?? ''}`.toUpperCase()
    : '?';

  const sidebarClass = [
    s.sidebar,
    collapsed  ? s.collapsed  : '',
    mobileOpen ? s.mobileOpen : '',
  ].filter(Boolean).join(' ');

  return (
    <>
      {/* Mobile backdrop */}
      {mobileOpen && (
        <div
          className={s.overlay}
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside className={sidebarClass}>
        {/* ── Brand ── */}
        <div
          className={s.brand}
          onClick={collapsed ? onToggleCollapse : undefined}
          style={collapsed ? { cursor: 'pointer' } : undefined}
          title={collapsed ? 'Expand sidebar' : undefined}
        >
          <div className={s.brandLogo}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
              stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" />
            </svg>
          </div>

          <div className={s.brandText}>
            <span className={s.brandName}>CitePlus</span>
            <span className={s.brandTagline}>Visit Rwanda</span>
          </div>

          {/* Desktop collapse button — hidden when collapsed (brand area expands instead) */}
          {!collapsed && (
            <button
              className={s.collapseBtn}
              onClick={onToggleCollapse}
              aria-label="Collapse sidebar"
            >
              <ChevronLeft size={15} />
            </button>
          )}
        </div>

        {/* ── Navigation ── */}
        <nav className={s.nav} aria-label="Main navigation">
          <div className={s.navSection}>
            <span className={s.sectionLabel}>Main Menu</span>
            {NAV_MAIN.map(item => (
              <NavItem key={item.to} {...item} />
            ))}
          </div>

          {isAdmin && (
            <div className={s.navSection}>
              <span className={s.sectionLabel}>Administration</span>
              {NAV_ADMIN.map(item => (
                <NavItem key={item.to} {...item} />
              ))}
            </div>
          )}
        </nav>

        {/* ── Footer ── */}
        <div className={s.footer}>
          {user && (
            <NavLink to="/dashboard/profile" className={s.userCard} style={{ textDecoration: 'none', color: 'inherit', cursor: 'pointer' }}>
              <div className={s.avatar}>{initials}</div>
              <div className={s.userDetails}>
                <div className={s.userName}>
                  {user.firstName} {user.lastName}
                </div>
                <div className={s.userRole}>{user.role?.toLowerCase()}</div>
              </div>
            </NavLink>
          )}

          <button
            className={s.logoutBtn}
            onClick={() => authService.logout()}
          >
            <LogOut size={16} strokeWidth={1.8} />
            <span className={s.logoutLabel}>Sign out</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
