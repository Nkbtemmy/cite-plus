import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Compass, 
  Map as MapIcon, 
  TrendingUp, 
  TrendingDown, 
  ArrowRight,
  Plus
} from 'lucide-react';
import { activityService } from '../services/api';

const DashboardHome = () => {
  const [stats, setStats] = useState({
    totalActivities: 0,
    totalSubscribers: 0,
    activeItineraries: 0,
    revenue: 0,
  });

  const [recentActivities, setRecentActivities] = useState([]);

  useEffect(() => {
    // Fetch dashboard data
    const fetchStats = async () => {
      try {
        const activities = await activityService.getAll();
        setStats({
          totalActivities: activities.total || 0,
          totalSubscribers: 145, // Demo data
          activeItineraries: 12, // Demo data
          revenue: 5400, // Demo data
        });
        setRecentActivities(activities.data?.slice(0, 5) || []);
      } catch (error) {
        console.error('Error fetching dashboard stats:', error);
      }
    };
    fetchStats();
  }, []);

  const statCards = [
    { label: 'Total Activities', value: stats.totalActivities, icon: <Compass size={24} />, color: 'var(--primary)', trend: '+12%', isUp: true },
    { label: 'Total Subscribers', value: stats.totalSubscribers, icon: <Users size={24} />, color: 'var(--info)', trend: '+5%', isUp: true },
    { label: 'Active Itineraries', value: stats.activeItineraries, icon: <MapIcon size={24} />, color: 'var(--accent)', trend: '-2%', isUp: false },
    { label: 'Estimated Revenue', value: `$${stats.revenue}`, icon: <TrendingUp size={24} />, color: 'var(--success)', trend: '+18%', isUp: true },
  ];

  return (
    <div className="dashboard-home animate-in">
      <header className="page-header">
        <div className="header-text">
          <h1>Welcome Back, Rwanda Explorer</h1>
          <p>Here's what's happening with your tourism platform today.</p>
        </div>
        <button className="btn btn-primary">
          <Plus size={20} /> Create New Activity
        </button>
      </header>

      <section className="stats-grid">
        {statCards.map((card, i) => (
          <div key={i} className="card stat-card">
            <div className="stat-content">
              <span className="stat-label">{card.label}</span>
              <span className="stat-value">{card.value}</span>
              <div className={`stat-trend ${card.isUp ? 'trend-up' : 'trend-down'}`}>
                {card.isUp ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                <span>{card.trend} from last month</span>
              </div>
            </div>
            <div className="stat-icon" style={{ background: `${card.color}15`, color: card.color }}>
              {card.icon}
            </div>
          </div>
        ))}
      </section>

      <section className="main-grid">
        <div className="card grid-content recent-activities">
          <div className="card-header">
            <h3>Recent Activities</h3>
            <button className="btn-text">View All <ArrowRight size={16} /></button>
          </div>
          <div className="activity-list">
            {recentActivities.map((activity) => (
              <div key={activity.id} className="activity-item">
                <div className="activity-icon">
                  <Compass size={20} />
                </div>
                <div className="activity-details">
                  <span className="activity-title">{activity.title}</span>
                  <span className="activity-meta">{activity.type} • {activity.status}</span>
                </div>
                <div className="activity-participants">
                  <span className="participant-count">{activity.currentParticipants || 0}</span>
                  <span className="participant-label">Participants</span>
                </div>
              </div>
            ))}
            {recentActivities.length === 0 && (
              <div className="empty-state">
                <p>No recent activities found.</p>
              </div>
            )}
          </div>
        </div>

        <div className="card grid-content quick-actions">
          <div className="card-header">
            <h3>Quick Actions</h3>
          </div>
          <div className="action-buttons">
            <button className="action-block">
              <div className="action-icon" style={{ background: 'var(--primary)15', color: 'var(--primary)' }}>
                <Plus size={24} />
              </div>
              <span>Add Event</span>
            </button>
            <button className="action-block">
              <div className="action-icon" style={{ background: 'var(--info)15', color: 'var(--info)' }}>
                <Users size={24} />
              </div>
              <span>Manage Users</span>
            </button>
            <button className="action-block">
              <div className="action-icon" style={{ background: 'var(--accent)15', color: 'var(--accent)' }}>
                <MapIcon size={24} />
              </div>
              <span>New Itinerary</span>
            </button>
            <button className="action-block">
              <div className="action-icon" style={{ background: 'var(--danger)15', color: 'var(--danger)' }}>
                <TrendingUp size={24} />
              </div>
              <span>View Analytics</span>
            </button>
          </div>
        </div>
      </section>

      <style jsx={true}>{`
        .dashboard-home {
          display: flex;
          flex-direction: column;
          gap: 32px;
        }

        .page-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .page-header h1 {
          font-size: 1.75rem;
          font-weight: 700;
          color: var(--text-main);
          margin: 0;
        }

        .page-header p {
          color: var(--text-muted);
          font-size: 0.95rem;
          margin-top: 4px;
        }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
          gap: 24px;
        }

        .stat-card {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 24px;
        }

        .stat-label {
          display: block;
          font-size: 0.85rem;
          font-weight: 600;
          color: var(--text-muted);
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .stat-value {
          display: block;
          font-size: 1.75rem;
          font-weight: 700;
          color: var(--text-main);
          margin: 4px 0;
        }

        .stat-trend {
          display: flex;
          align-items: center;
          gap: 4px;
          font-size: 0.8rem;
          font-weight: 500;
        }

        .trend-up {
          color: var(--success);
        }

        .trend-down {
          color: var(--danger);
        }

        .stat-icon {
          width: 54px;
          height: 54px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .main-grid {
          display: grid;
          grid-template-columns: 2fr 1fr;
          gap: 24px;
        }

        .card-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 24px;
        }

        .card-header h3 {
          font-size: 1.1rem;
          font-weight: 700;
        }

        .btn-text {
          display: flex;
          align-items: center;
          gap: 4px;
          background: transparent;
          color: var(--primary);
          font-weight: 600;
          font-size: 0.9rem;
          transition: var(--transition);
        }

        .btn-text:hover {
          gap: 8px;
        }

        .activity-list {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .activity-item {
          display: flex;
          align-items: center;
          gap: 16px;
          padding: 12px;
          border-radius: 12px;
          transition: var(--transition);
          border: 1px solid transparent;
        }

        .activity-item:hover {
          background: var(--bg-main);
          border: 1px solid var(--border-light);
        }

        .activity-icon {
          width: 40px;
          height: 40px;
          background: var(--bg-main);
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--primary);
        }

        .activity-details {
          flex: 1;
          display: flex;
          flex-direction: column;
        }

        .activity-title {
          font-weight: 600;
          font-size: 0.95rem;
        }

        .activity-meta {
          font-size: 0.8rem;
          color: var(--text-muted);
          text-transform: capitalize;
        }

        .activity-participants {
          text-align: right;
          display: flex;
          flex-direction: column;
        }

        .participant-count {
          font-weight: 700;
          font-size: 1rem;
          color: var(--text-main);
        }

        .participant-label {
          font-size: 0.75rem;
          color: var(--text-muted);
        }

        .action-buttons {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 16px;
        }

        .action-block {
          background: var(--bg-main);
          border: 1px solid var(--border-light);
          padding: 20px;
          border-radius: 12px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 12px;
          transition: var(--transition);
        }

        .action-block:hover {
          transform: translateY(-4px);
          box-shadow: var(--shadow-md);
          background: var(--bg-card);
        }

        .action-icon {
          width: 48px;
          height: 48px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .action-block span {
          font-weight: 600;
          font-size: 0.85rem;
          color: var(--text-main);
        }

        .empty-state {
          padding: 40px 0;
          text-align: center;
          color: var(--text-muted);
          font-size: 0.9rem;
        }

        @media (max-width: 1024px) {
          .main-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
};

export default DashboardHome;
