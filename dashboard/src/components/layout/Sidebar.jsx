import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  ClipboardList, 
  Users, 
  Map, 
  Settings, 
  LogOut, 
  Compass
} from 'lucide-react';
import { authService } from '../../services/auth';

const Sidebar = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    authService.logout();
    navigate('/login');
  };

  const navItems = [
    { name: 'Dashboard', icon: <LayoutDashboard size={20} />, path: '/' },
    { name: 'Activities', icon: <Compass size={20} />, path: '/activities' },
    { name: 'Itineraries', icon: <Map size={20} />, path: '/itineraries' },
    { name: 'Subscriptions', icon: <ClipboardList size={20} />, path: '/subscriptions' },
    { name: 'Users', icon: <Users size={20} />, path: '/users' },
    { name: 'Settings', icon: <Settings size={20} />, path: '/settings' },
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <Compass className="brand-icon" size={32} />
        <div className="brand-name">
          <span>Cite</span>Plus
        </div>
      </div>

      <nav className="sidebar-nav">
        {navItems.map((item) => (
          <NavLink 
            key={item.name} 
            to={item.path} 
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            end={item.path === '/'}
          >
            {item.icon}
            <span className="nav-text">{item.name}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <button className="logout-btn" onClick={handleLogout}>
          <LogOut size={20} />
          <span>Logout</span>
        </button>
      </div>

    </aside>
  );
};

export default Sidebar;
