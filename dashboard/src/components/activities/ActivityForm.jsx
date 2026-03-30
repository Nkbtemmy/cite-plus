import React, { useState, useEffect } from 'react';
import { 
  X, 
  Upload, 
  MapPin, 
  Calendar, 
  Users, 
  DollarSign, 
  Tag,
  Info
} from 'lucide-react';
import { activityService } from '../../services/api';
import toast from 'react-hot-toast';

const ActivityForm = ({ onClose, onSaved, activity = null }) => {
  const isEdit = !!activity;
  const [loading, setLoading] = useState(false);
  const [types, setTypes] = useState([]);
  
  const [formData, setFormData] = useState({
    title: activity?.title || '',
    description: activity?.description || '',
    type: activity?.type || 'hiking',
    status: activity?.status || 'upcoming',
    location: activity?.location || '',
    schedule_date: activity?.schedule_date || '',
    price: activity?.price || 0,
    max_participants: activity?.max_participants || 20,
    difficulty: activity?.difficulty || 'moderate',
    requirements: activity?.requirements || '',
  });

  useEffect(() => {
    const fetchTypes = async () => {
      try {
        const response = await activityService.getTypes();
        setTypes(response.data || []);
      } catch (error) {
        console.error('Error fetching types:', error);
      }
    };
    fetchTypes();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ 
      ...prev, 
      [name]: name === 'price' || name === 'max_participants' ? parseFloat(value) : value 
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      if (isEdit) {
        await activityService.update(activity.id, formData);
        toast.success('Activity updated successfully');
      } else {
        await activityService.create(formData);
        toast.success('Activity created successfully');
      }
      onSaved();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to save activity');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay animate-in">
      <div className="modal-container">
        <header className="modal-header">
          <h2>{isEdit ? 'Edit Activity' : 'Create New Activity'}</h2>
          <button className="close-btn" onClick={onClose}>
            <X size={24} />
          </button>
        </header>
        
        <form className="modal-form" onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-group full-width">
              <label>Activity Title</label>
              <div className="input-with-icon">
                <Tag size={18} />
                <input 
                  type="text" 
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="E.g. Hiking Adventure in Musanze" 
                  required 
                />
              </div>
            </div>

            <div className="form-group full-width">
              <label>Description</label>
              <textarea 
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="What should travelers expect from this experience?" 
                rows="4"
                required
              />
            </div>

            <div className="form-group">
              <label>Activity Type</label>
              <div className="input-with-icon">
                <Compass size={18} />
                <select name="type" value={formData.type} onChange={handleChange}>
                  {types.map(t => (
                    <option key={t.value} value={t.value}>{t.label}</option>
                  ))}
                  {!types.length && <option value="hiking">Hiking</option>}
                </select>
              </div>
            </div>

            <div className="form-group">
              <label>Difficulty</label>
              <div className="input-with-icon">
                <TrendingUp size={18} />
                <select name="difficulty" value={formData.difficulty} onChange={handleChange}>
                  <option value="easy">Easy</option>
                  <option value="moderate">Moderate</option>
                  <option value="hard">Hard</option>
                  <option value="expert">Expert</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label>Location</label>
              <div className="input-with-icon">
                <MapPin size={18} />
                <input 
                  type="text" 
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  placeholder="City, District" 
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label>Schedule Date</label>
              <div className="input-with-icon">
                <Calendar size={18} />
                <input 
                  type="date" 
                  name="schedule_date"
                  value={formData.schedule_date}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label>Price (USD)</label>
              <div className="input-with-icon">
                <DollarSign size={18} />
                <input 
                  type="number" 
                  name="price"
                  value={formData.price}
                  onChange={handleChange}
                  min="0"
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label>Max Slots</label>
              <div className="input-with-icon">
                <Users size={18} />
                <input 
                  type="number" 
                  name="max_participants"
                  value={formData.max_participants}
                  onChange={handleChange}
                  min="1"
                  required
                />
              </div>
            </div>

            <div className="form-group full-width">
              <label>Requirements</label>
              <div className="input-with-icon items-start">
                <Info size={18} className="mt-2" />
                <textarea 
                  name="requirements"
                  value={formData.requirements}
                  onChange={handleChange}
                  placeholder="Items or skills required (gear, physical fitness, etc.)" 
                  rows="2"
                />
              </div>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Saving...' : (isEdit ? 'Update Activity' : 'Create Activity')}
            </button>
          </div>
        </form>
      </div>

      <style jsx={true}>{`
        .modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: rgba(15, 23, 42, 0.6);
          backdrop-filter: blur(4px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 2000;
          padding: 20px;
        }

        .modal-container {
          background: var(--bg-card);
          width: 100%;
          max-width: 720px;
          max-height: 90vh;
          border-radius: 20px;
          box-shadow: var(--shadow-lg);
          display: flex;
          flex-direction: column;
          overflow: hidden;
        }

        .modal-header {
          padding: 24px 32px;
          border-bottom: 1px solid var(--border-light);
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .modal-header h2 {
          font-size: 1.5rem;
          font-weight: 700;
          margin: 0;
        }

        .close-btn {
          background: transparent;
          color: var(--text-muted);
          transition: var(--transition);
        }

        .close-btn:hover {
          color: var(--danger);
        }

        .modal-form {
          flex: 1;
          overflow-y: auto;
          padding: 32px;
        }

        .form-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 20px;
        }

        .full-width {
          grid-column: 1 / -1;
        }

        .form-group {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .form-group label {
          font-weight: 600;
          font-size: 0.85rem;
          color: var(--text-main);
        }

        .input-with-icon {
          display: flex;
          align-items: center;
          gap: 12px;
          background: var(--bg-main);
          border: 1px solid var(--border-light);
          border-radius: 10px;
          padding: 0 16px;
          transition: var(--transition);
        }

        .items-start {
          align-items: flex-start;
          padding-top: 8px;
        }

        .input-with-icon:focus-within {
          border-color: var(--primary);
          box-shadow: 0 0 0 4px rgba(18, 166, 166, 0.1);
        }

        .input-with-icon input, 
        .input-with-icon select, 
        .input-with-icon textarea {
          background: transparent;
          border: none;
          padding: 12px 0;
          width: 100%;
          color: var(--text-main);
          font-size: 0.95rem;
          outline: none;
          font-family: inherit;
        }

        textarea {
          background: var(--bg-main);
          border: 1px solid var(--border-light);
          border-radius: 10px;
          padding: 12px 16px;
          width: 100%;
          color: var(--text-main);
          font-size: 0.95rem;
          outline: none;
          resize: vertical;
          font-family: inherit;
        }

        .modal-footer {
          padding: 24px 32px;
          border-top: 1px solid var(--border-light);
          display: flex;
          justify-content: flex-end;
          gap: 16px;
        }

        .mt-2 { margin-top: 8px; }
      `}</style>
    </div>
  );
};

export default ActivityForm;
