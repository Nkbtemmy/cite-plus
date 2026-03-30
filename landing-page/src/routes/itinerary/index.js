import { Link } from 'preact-router';
import style from './style.module.scss';
import { useEffect, useState, useContext } from 'preact/hooks';
import { ItineraryContext } from './context/ItineraryContext';

const difficultyColors = {
  EASY: '#22c55e',
  MODERATE: '#f59e0b',
  HARD: '#ef4444',
  EXPERT: '#7c3aed',
};

const ItineraryCard = ({ id, title, location, imageUrl, price, currency, duration, difficulty, rating, planner, bookingCount }) => (
  <div class={style.itineraryCard}>
    <div class={style.cardImage}>
      <img
        src={imageUrl || 'https://images.unsplash.com/photo-1516426122078-c23e76319801?w=600'}
        alt={title}
        loading="lazy"
      />
      <span class={style.difficultyBadge} style={{ background: difficultyColors[difficulty] || '#6b7280' }}>
        {difficulty}
      </span>
    </div>
    <div class={style.cardBody}>
      <div class={style.cardLocation}>
        <span>📍 {location}</span>
        {rating && <span class={style.rating}>⭐ {Number(rating).toFixed(1)}</span>}
      </div>
      <h3 class={style.cardTitle}>{title}</h3>
      <div class={style.cardMeta}>
        <span>🗓️ {duration} {duration === 1 ? 'day' : 'days'}</span>
        <span>👥 {bookingCount || 0} joined</span>
      </div>
      {planner && (
        <div class={style.plannerInfo}>
          By {planner.firstName} {planner.lastName}
        </div>
      )}
      <div class={style.cardFooter}>
        <div class={style.price}>
          <span class={style.priceAmount}>{currency || 'USD'} {Number(price).toLocaleString()}</span>
          <span class={style.pricePer}>/person</span>
        </div>
        <Link href={`/itinerary/v/${id}`} class={style.viewBtn}>View Details</Link>
      </div>
    </div>
  </div>
);

const SkeletonCard = () => (
  <div class={style.itineraryCard} style={{ animation: 'pulse 1.5s infinite' }}>
    <div class={style.cardImage} style={{ background: '#e5e7eb' }} />
    <div class={style.cardBody}>
      <div style={{ height: 16, background: '#e5e7eb', borderRadius: 4, marginBottom: 8 }} />
      <div style={{ height: 24, background: '#e5e7eb', borderRadius: 4, marginBottom: 8 }} />
      <div style={{ height: 16, background: '#e5e7eb', borderRadius: 4, width: '60%' }} />
    </div>
  </div>
);

const Itinerary = () => {
  const { itineraries, isLoading, total, getAllItineraries } = useContext(ItineraryContext);
  const [filter, setFilter] = useState({ difficulty: '', location: '' });

  useEffect(() => {
    getAllItineraries();
  }, []);

  const handleFilter = (e) => {
    e.preventDefault();
    getAllItineraries(filter);
  };

  const clearFilters = () => {
    setFilter({ difficulty: '', location: '' });
    getAllItineraries();
  };

  return (
    <div class={style.itineraryPage}>
      <div class={style.pageHeader}>
        <div class={style.headerContent}>
          <h1>Explore Rwanda</h1>
          <p>Discover extraordinary itineraries crafted to show you the best of the Land of a Thousand Hills</p>
        </div>
      </div>

      <div class={style.filterBar}>
        <form onSubmit={handleFilter} class={style.filterForm}>
          <input
            type="text"
            placeholder="Search by location..."
            value={filter.location}
            onInput={(e) => setFilter(f => ({ ...f, location: e.target.value }))}
            class={style.filterInput}
          />
          <select
            value={filter.difficulty}
            onChange={(e) => setFilter(f => ({ ...f, difficulty: e.target.value }))}
            class={style.filterSelect}
          >
            <option value="">All Difficulties</option>
            <option value="EASY">Easy</option>
            <option value="MODERATE">Moderate</option>
            <option value="HARD">Hard</option>
            <option value="EXPERT">Expert</option>
          </select>
          <button type="submit" class={style.filterBtn}>Search</button>
          {(filter.difficulty || filter.location) && (
            <button type="button" onClick={clearFilters} class={style.clearBtn}>Clear</button>
          )}
        </form>
        <div class={style.resultCount}>{total} itinerar{total === 1 ? 'y' : 'ies'} found</div>
      </div>

      <div class={style.itineraryGrid}>
        {isLoading ? (
          Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)
        ) : itineraries.length === 0 ? (
          <div class={style.emptyState}>
            <p>No itineraries found. Try adjusting your filters.</p>
          </div>
        ) : (
          itineraries.map((item) => <ItineraryCard key={item.id} {...item} />)
        )}
      </div>
    </div>
  );
};

export default Itinerary;
