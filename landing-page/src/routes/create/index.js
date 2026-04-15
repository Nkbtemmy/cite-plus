
import { useState } from 'preact/hooks';
import { route } from 'preact-router';
import { useAuth } from '../context/AuthContext';
import { itineraryAPI } from '../../api';
import style from './style.module.scss';

const CreateItinerary = () => {
    const { currentUser, isPlanner } = useAuth();
    const [form, setForm] = useState({
        title: '',
        description: '',
        location: '',
        duration: '',
        price: '',
        difficulty: 'EASY',
        maxParticipants: '',
        activities: '',
        highlights: '',
        inclusions: '',
        exclusions: '',
        dailyPlan: '',
        startDate: '',
        endDate: '',
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);

    if (!currentUser) {
        localStorage.setItem('citeplus_redirect', '/create');
        route('/login');
        return null;
    }

    if (!isPlanner) {
        return (
            <div class={style.createItineraryPage}>
                <div class={style.accessDenied}>
                    <h2>Access Denied</h2>
                    <p>Only planners and admins can create itineraries.</p>
                </div>
            </div>
        );
    }

    const handleChange = (field) => (e) => {
        setForm(f => ({ ...f, [field]: e.target.value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const payload = {
                ...form,
                duration: parseInt(form.duration) || 1,
                price: parseFloat(form.price) || 0,
                maxParticipants: parseInt(form.maxParticipants) || 10,
                activities: form.activities.split('\n').filter(Boolean),
                highlights: form.highlights.split('\n').filter(Boolean),
                inclusions: form.inclusions.split('\n').filter(Boolean),
                exclusions: form.exclusions.split('\n').filter(Boolean),
                startDate: form.startDate || undefined,
                endDate: form.endDate || undefined,
            };
            await itineraryAPI.create(payload);
            setSuccess(true);
            setTimeout(() => route('/itinerary'), 1500);
        } catch (err) {
            const details = err.response?.data?.details;
            setError(details ? details.join('. ') : (err.response?.data?.error || 'Failed to create itinerary.'));
        } finally {
            setLoading(false);
        }
    };

    if (success) {
        return (
            <div class={style.createItineraryPage}>
                <div class={style.successMsg}>
                    <h3>Itinerary created successfully!</h3>
                    <p>Redirecting to itineraries...</p>
                </div>
            </div>
        );
    }

    return (
        <div class={style.createItineraryPage}>
            <div class={style.formContainer}>
                <div class={style.formHeader}>
                    <h1>Create New Itinerary</h1>
                    <p>Design an unforgettable Rwanda experience</p>
                </div>

                <form onSubmit={handleSubmit}>
                    <div class={style.section}>
                        <h3>Basic Information</h3>
                        <div class={style.field}>
                            <label>Title *</label>
                            <input required type="text" placeholder="e.g. Gorilla Trekking in Volcanoes NP" value={form.title} onInput={handleChange('title')} />
                        </div>
                        <div class={style.field}>
                            <label>Description *</label>
                            <textarea required rows="4" placeholder="Describe the itinerary experience..." value={form.description} onInput={handleChange('description')} />
                        </div>
                        <div class={style.fieldRow}>
                            <div class={style.field}>
                                <label>Location *</label>
                                <input required type="text" placeholder="e.g. Musanze, Rwanda" value={form.location} onInput={handleChange('location')} />
                            </div>
                            <div class={style.field}>
                                <label>Duration (days) *</label>
                                <input required type="number" min="1" placeholder="e.g. 3" value={form.duration} onInput={handleChange('duration')} />
                            </div>
                        </div>
                        <div class={style.fieldRow}>
                            <div class={style.field}>
                                <label>Price (USD) *</label>
                                <input required type="number" min="0" step="0.01" placeholder="e.g. 1500" value={form.price} onInput={handleChange('price')} />
                            </div>
                            <div class={style.field}>
                                <label>Max Participants</label>
                                <input type="number" min="1" placeholder="e.g. 12" value={form.maxParticipants} onInput={handleChange('maxParticipants')} />
                            </div>
                        </div>
                        <div class={style.field}>
                            <label>Difficulty</label>
                            <select value={form.difficulty} onChange={handleChange('difficulty')}>
                                <option value="EASY">Easy</option>
                                <option value="MODERATE">Moderate</option>
                                <option value="CHALLENGING">Challenging</option>
                            </select>
                        </div>
                    </div>

                    <div class={style.section}>
                        <h3>Dates</h3>
                        <div class={style.fieldRow}>
                            <div class={style.field}>
                                <label>Start Date</label>
                                <input type="date" value={form.startDate} onInput={handleChange('startDate')} />
                            </div>
                            <div class={style.field}>
                                <label>End Date</label>
                                <input type="date" value={form.endDate} onInput={handleChange('endDate')} />
                            </div>
                        </div>
                    </div>

                    <div class={style.section}>
                        <h3>Details</h3>
                        <div class={style.field}>
                            <label>Activities <small>(one per line)</small></label>
                            <textarea rows="4" placeholder="Gorilla trekking&#10;Village walk&#10;Cultural dance" value={form.activities} onInput={handleChange('activities')} />
                        </div>
                        <div class={style.field}>
                            <label>Highlights <small>(one per line)</small></label>
                            <textarea rows="3" placeholder="Close encounter with mountain gorillas&#10;Scenic volcano views" value={form.highlights} onInput={handleChange('highlights')} />
                        </div>
                        <div class={style.field}>
                            <label>Day-by-Day Plan</label>
                            <textarea rows="5" placeholder="Day 1: Arrive in Musanze...&#10;Day 2: Trek to gorilla habitat..." value={form.dailyPlan} onInput={handleChange('dailyPlan')} />
                        </div>
                        <div class={style.fieldRow}>
                            <div class={style.field}>
                                <label>Inclusions <small>(one per line)</small></label>
                                <textarea rows="4" placeholder="Gorilla permit&#10;Park entrance fees&#10;Accommodation" value={form.inclusions} onInput={handleChange('inclusions')} />
                            </div>
                            <div class={style.field}>
                                <label>Exclusions <small>(one per line)</small></label>
                                <textarea rows="4" placeholder="International flights&#10;Travel insurance&#10;Personal expenses" value={form.exclusions} onInput={handleChange('exclusions')} />
                            </div>
                        </div>
                    </div>

                    {error && <div class={style.errorMsg}>{error}</div>}

                    <div class={style.actions}>
                        <button type="button" class={style.cancelBtn} onClick={() => route('/itinerary')}>Cancel</button>
                        <button type="submit" class={style.submitBtn} disabled={loading}>
                            {loading ? 'Creating...' : 'Create Itinerary'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CreateItinerary;
