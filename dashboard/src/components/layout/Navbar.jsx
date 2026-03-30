import React, { useState, useEffect } from 'react';
import { Bell, Search, User, ChevronDown, Settings as SettingsIcon } from 'lucide-react';
import { authService } from '../../services/auth';

const Navbar = () => {
  const [currentUser, setCurrentUser] = useState(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  useEffect(() => {
    setCurrentUser(authService.getCurrentUser());
  }, []);

  return (
    <header className="navbar">
      <div className="navbar-search">
        <label htmlFor="search-input" className="search-label">
          <Search size={18} />
          <input 
            id="search-input"
            type="text" 
            placeholder="Search activities, users..." 
            className="search-input"
          />
        </label>
      </div>

      <div className="navbar-actions">
        <button className="action-btn">
          <Bell size={20} />
          <span className="badge">3</span>
        </button>

        <div className="user-profile">
          <div 
            className="user-trigger" 
            onClick={() => setDropdownOpen(!dropdownOpen)}
          >
            <div className="avatar">
              {currentUser?.first_name?.charAt(0)}
            </div>
            <div className="user-info">
              <span className="user-name">{currentUser?.first_name} {currentUser?.last_name}</span>
              <span className="user-role">{currentUser?.role || 'Admin'}</span>
            </div>
            <ChevronDown size={16} />
          </div>

          {dropdownOpen && (
            <div className="user-dropdown animate-in">
              <div className="dropdown-header">
                <span className="dropdown-title">Account Info</span>
              </div>
              <button className="dropdown-item">
                <User size={16} /> Profile Settings
              </button>
              <button className="dropdown-item">
                <SettingsIcon size={16} /> Preferences
              </button>
              <div className="dropdown-divider"></div>
              <button className="dropdown-item logout" onClick={() => authService.logout()}>
                Sign Out
              </button>
            </div>
          )}
        </div>
      </div>

      <style jsx={true}>{`
        .navbar {
          height: var(--navbar-height);
          position: fixed;
          top: 0;
          right: 0;
          left: var(--sidebar-width);
          background: rgba(255, 255, 255, 0.8);
          backdrop-filter: blur(8px);
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 32px;
          border-bottom: 1px solid var(--border-light);
          z-index: 900;
        }

        .navbar-search {
          flex: 1;
          max-width: 400px;
        }

        .search-label {
          display: flex;
          align-items: center;
          gap: 12px;
          background: rgba(0, 0, 0, 0.05);
          padding: 8px 16px;
          border-radius: 20px;
          color: var(--text-muted);
        }

        .search-input {
          background: transparent;
          border: none;
          color: var(--text-main);
          width: 100%;
          outline: none;
        }

        .navbar-actions {
          display: flex;
          align-items: center;
          gap: 24px;
        }

        .action-btn {
          position: relative;
          background: transparent;
          color: var(--text-muted);
          transition: var(--transition);
        }

        .action-btn:hover {
          color: var(--primary);
        }

        .badge {
          position: absolute;
          top: -2px;
          right: -2px;
          background: var(--danger);
          color: white;
          font-size: 10px;
          min-width: 16px;
          height: 16px;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 0 4px;
          border: 2px solid white;
        }

        .user-profile {
          position: relative;
          cursor: pointer;
        }

        .user-trigger {
          display: flex;
          align-items: center;
          gap: 12px;
          color: var(--text-main);
        }

        .avatar {
          width: 38px;
          height: 38px;
          background: var(--primary);
          color: white;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 600;
          font-size: 14px;
          box-shadow: 0 4px 10px rgba(18, 166, 166, 0.3);
        }

        .user-info {
          display: flex;
          flex-direction: column;
        }

        .user-name {
          font-weight: 600;
          font-size: 0.9rem;
          line-height: 1.2;
        }

        .user-role {
          font-size: 0.75rem;
          color: var(--text-muted);
          text-transform: capitalize;
        }

        .user-dropdown {
          position: absolute;
          right: 0;
          top: calc(100% + 12px);
          width: 220px;
          background: var(--bg-card);
          border-radius: var(--border-radius);
          box-shadow: var(--shadow-lg);
          padding: 8px;
          border: 1px solid var(--border-light);
        }

        .dropdown-header {
          padding: 8px 12px;
          border-bottom: 1px solid var(--border-light);
          margin-bottom: 8px;
        }

        .dropdown-title {
          font-size: 0.75rem;
          color: var(--text-muted);
          text-transform: uppercase;
          font-weight: 700;
          letter-spacing: 0.5px;
        }

        .dropdown-item {
          display: flex;
          align-items: center;
          gap: 12px;
          width: 100%;
          padding: 10px 12px;
          border-radius: 6px;
          font-size: 0.85rem;
          font-weight: 500;
          color: var(--text-main);
          background: transparent;
          text-align: left;
          transition: var(--transition);
        }

        .dropdown-item:hover {
          background: var(--bg-main);
          color: var(--primary);
        }

        .dropdown-item.logout {
          color: var(--danger);
        }

        .dropdown-item.logout:hover {
          background: rgba(229, 83, 83, 0.1);
          color: var(--danger);
        }

        .dropdown-divider {
          height: 1px;
          background: var(--border-light);
          margin: 8px 0;
        }

        @media (prefers-color-scheme: dark) {
          .navbar { background: rgba(15, 23, 42, 0.8); }
          .search-label { background: rgba(255, 255, 255, 0.05); }
          .badge { border-color: var(--bg-card); }
        }
      `}</style>
    </header>
  );
};

export default Navbar;
