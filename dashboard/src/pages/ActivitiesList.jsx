import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Search, 
  Filter, 
  MoreVertical, 
  MapPin, 
  Calendar, 
  Users, 
  Edit2, 
  Trash2, 
  Eye,
  Compass
} from 'lucide-react';
import { activityService } from '../services/api';
import toast from 'react-hot-toast';
import ActivityForm from '../components/activities/ActivityForm';

const ActivitiesList = () => {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingActivity, setEditingActivity] = useState(null);

  const fetchActivities = async () => {
    try {
      setLoading(true);
      const response = await activityService.getAll();
      setActivities(response.data || []);
    } catch (error) {
      toast.error('Failed to load activities');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchActivities();
  }, []);

  const handleCreate = () => {
    setEditingActivity(null);
    setIsFormOpen(true);
  };

  const handleEdit = (activity) => {
    setEditingActivity(activity);
    setIsFormOpen(true);
  };

  const handleSaved = () => {
    setIsFormOpen(false);
    fetchActivities();
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this activity?')) {
      try {
        await activityService.delete(id);
        setActivities(activities.filter(a => a.id !== id));
        toast.success('Activity deleted successfully');
      } catch (error) {
        toast.error('Failed to delete activity');
      }
    }
  };

  const filteredActivities = activities.filter(activity => {
    const matchesSearch = activity.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterType === 'all' || activity.type === filterType;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="activities-page animate-in">
      <header className="page-header">
        <div className="header-text">
          <h1>Tourism Activities</h1>
          <p>Manage and monitor all touristic experiences in the system.</p>
        </div>
        <button className="btn btn-primary">
          <Plus size={20} /> Create New Activity
        </button>
      </header>

      <section className="activities-controls">
        <div className="search-bar">
          <Search size={18} />
          <input 
            type="text" 
            placeholder="Search activities..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="filter-group">
          <label htmlFor="type-filter" className="filter-label">Filter by type:</label>
          <select 
            id="type-filter"
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="filter-select"
          >
            <option value="all">All Types</option>
            <option value="hiking">Hiking</option>
            <option value="cultural_visit">Cultural Visit</option>
            <option value="wildlife">Wildlife Safari</option>
            <option value="adventure">Adventure</option>
          </select>
        </div>
      </section>

      <div className="activities-grid">
        {loading ? (
          <div className="loading-state">
            <div className="spinner"></div>
            <p>Loading activities...</p>
          </div>
        ) : filteredActivities.length === 0 ? (
          <div className="empty-state card">
            <Compass size={48} />
            <h3>No activities found</h3>
            <p>Try adjusting your search or filters.</p>
          </div>
        ) : (
          filteredActivities.map((activity) => (
            <div key={activity.id} className="card activity-card">
              <div className="card-image">
                {activity.images && activity.images[0] ? (
                  <img src={activity.images[0]} alt={activity.title} />
                ) : (
                  <div className="image-placeholder">
                    <MapPin size={32} />
                  </div>
                )}
                <div className={`status-badge ${activity.status}`}>
                  {activity.status}
                </div>
              </div>
              
              <div className="card-content">
                <div className="activity-type">{activity.type?.replace('_', ' ')}</div>
                <h3 className="activity-title">{activity.title}</h3>
                
                <div className="activity-info">
                  <div className="info-item">
                    <Calendar size={14} />
                    <span>{new Date(activity.schedule_date || activity.createdAt).toLocaleDateString()}</span>
                  </div>
                  <div className="info-item">
                    <MapPin size={14} />
                    <span>{activity.location || 'Rwanda'}</span>
                  </div>
                  <div className="info-item">
                    <Users size={14} />
                    <span>{activity.currentParticipants || 0} / {activity.max_participants || '∞'}</span>
                  </div>
                </div>

                <div className="card-actions">
                  <button className="btn-icon" title="View Details">
                    <Eye size={18} />
                  </button>
                  <button className="btn-icon" title="Edit Activity">
                    <Edit2 size={18} />
                  </button>
                  <button className="btn-icon danger" onClick={() => handleDelete(activity.id)} title="Delete">
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      <style jsx={true}>{`
        .activities-page {
          display: flex;
          flex-direction: column;
          gap: 32px;
        }

        .activities-controls {
          display: flex;
          justify-content: space-between;
          gap: 24px;
        }

        .search-bar {
          background: var(--bg-card);
          border: 1px solid var(--border-light);
          padding: 10px 16px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          gap: 12px;
          flex: 1;
          max-width: 400px;
        }

        .search-bar input {
          background: transparent;
          border: none;
          color: var(--text-main);
          width: 100%;
          outline: none;
        }

        .filter-group {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .filter-label {
          font-weight: 600;
          font-size: 0.9rem;
          color: var(--text-muted);
        }

        .filter-select {
          background: var(--bg-card);
          border: 1px solid var(--border-light);
          padding: 8px 16px;
          border-radius: 8px;
          color: var(--text-main);
          font-weight: 500;
          outline: none;
          min-width: 160px;
        }

        .activities-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
          gap: 24px;
          min-height: 400px;
        }

        .activity-card {
          padding: 0;
          overflow: hidden;
          transition: var(--transition);
          display: flex;
          flex-direction: column;
        }

        .activity-card:hover {
          transform: translateY(-8px);
          box-shadow: var(--shadow-lg);
          border-color: var(--primary);
        }

        .card-image {
          height: 180px;
          background: var(--bg-main);
          position: relative;
        }

        .card-image img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .image-placeholder {
          width: 100%;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--text-muted);
          background: linear-gradient(135deg, rgba(18,166,166,0.1) 0%, rgba(22,23,29,0.1) 100%);
        }

        .status-badge {
          position: absolute;
          top: 12px;
          right: 12px;
          padding: 4px 12px;
          border-radius: 20px;
          font-size: 0.75rem;
          font-weight: 700;
          text-transform: uppercase;
          backdrop-filter: blur(4px);
        }

        .status-badge.upcoming { background: rgba(46, 184, 92, 0.9); color: white; }
        .status-badge.ongoing { background: var(--info); color: white; }
        .status-badge.cancelled { background: var(--danger); color: white; }
        .status-badge.completed { background: var(--text-muted); color: white; }

        .card-content {
          padding: 20px;
          flex: 1;
          display: flex;
          flex-direction: column;
        }

        .activity-type {
          font-size: 0.75rem;
          font-weight: 800;
          color: var(--primary);
          text-transform: uppercase;
          letter-spacing: 1px;
          margin-bottom: 8px;
        }

        .activity-title {
          font-size: 1.15rem;
          font-weight: 700;
          color: var(--text-h);
          margin-bottom: 16px;
          line-height: 1.3;
        }

        .activity-info {
          display: flex;
          flex-direction: column;
          gap: 10px;
          margin-bottom: 24px;
        }

        .info-item {
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 0.85rem;
          color: var(--text-muted);
        }

        .card-actions {
          display: flex;
          gap: 12px;
          margin-top: auto;
          padding-top: 16px;
          border-top: 1px solid var(--border-light);
        }

        .btn-icon {
          width: 38px;
          height: 38px;
          border-radius: 8px;
          background: var(--bg-main);
          color: var(--text-muted);
          display: flex;
          align-items: center;
          justify-content: center;
          transition: var(--transition);
        }

        .btn-icon:hover {
          background: var(--primary);
          color: white;
        }

        .btn-icon.danger:hover {
          background: var(--danger);
        }

        .loading-state, .empty-state {
          grid-column: 1 / -1;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 20px;
          padding: 80px 0;
          color: var(--text-muted);
        }

        .spinner {
          width: 40px;
          height: 40px;
          border: 3px solid var(--border-light);
          border-top-color: var(--primary);
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .empty-state h3 {
          color: var(--text-main);
          margin-bottom: 8px;
        }
      `}</style>
    </div>
  );
};

export default ActivitiesList;
