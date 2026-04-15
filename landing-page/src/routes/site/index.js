import { Link } from 'preact-router';
import { useEffect, useState, useContext } from 'preact/hooks';
import { ItineraryContext } from '../itinerary/context/ItineraryContext';
import style from './style.module.scss';

const difficultyColors = {
  EASY: '#22c55e',
  MODERATE: '#f59e0b',
  HARD: '#ef4444',
  EXPERT: '#7c3aed',
};

const SiteCard = ({ id, title, location, imageUrl, price, currency, duration, difficulty, rating, planner, shortDescription }) => (
  <Link href={`/itinerary/v/${id}`} class={style.siteCard}>
    <div class={style.siteCardImage}>
      <img
        src={imageUrl || 'https://images.unsplash.com/photo-1516426122078-c23e76319801?w=600'}
        alt={title}
        loading="lazy"
      />
      <div class={style.badgeRow}>
        <span class={style.difficultyBadge} style={{ background: difficultyColors[difficulty] || '#6b7280' }}>
          {difficulty}
        </span>
        {rating && <span class={style.ratingBadge}>⭐ {Number(rating).toFixed(1)}</span>}
      </div>
    </div>
    <div class={style.siteCardBody}>
      <div class={style.siteCardTop}>
        <span class={style.siteCardLocation}>📍 {location}</span>
        <span class={style.siteCardDuration}>🗓️ {duration}d</span>
      </div>
      <h3 class={style.siteCardTitle}>{title}</h3>
      {shortDescription && <p class={style.siteCardDesc}>{shortDescription}</p>}
      {planner && (
        <div class={style.siteCardPlanner}>By {planner.firstName} {planner.lastName}</div>
      )}
      <div class={style.siteCardFooter}>
        <div class={style.siteCardPrice}>
          <strong>{currency || 'USD'} {Number(price).toLocaleString()}</strong>
          <span>/person</span>
        </div>
        <span class={style.viewLink}>Explore →</span>
      </div>
    </div>
  </Link>
);

const SkeletonCard = () => (
  <div class={style.siteCard} style={{ pointerEvents: 'none' }}>
    <div class={style.siteCardImage} style={{ background: '#e5e7eb' }} />
    <div class={style.siteCardBody}>
      <div style={{ height: 14, background: '#e5e7eb', borderRadius: 4, width: '40%', marginBottom: 10 }} />
      <div style={{ height: 20, background: '#e5e7eb', borderRadius: 4, marginBottom: 10 }} />
      <div style={{ height: 14, background: '#e5e7eb', borderRadius: 4, width: '70%' }} />
    </div>
  </div>
);

const Sites = () => {
  const { itineraries, isLoading, getAllItineraries } = useContext(ItineraryContext);
  const [activeFilter, setActiveFilter] = useState('all');

  useEffect(() => {
    getAllItineraries();
  }, []);

  const difficulties = ['all', ...new Set(itineraries.map(i => i.difficulty).filter(Boolean))];

  const filtered = activeFilter === 'all'
    ? itineraries
    : itineraries.filter(i => i.difficulty === activeFilter);

  // Unique locations for the stats bar
  const locations = [...new Set(filtered.map(i => i.location).filter(Boolean))];

  return (
    <div class={style.sitePage}>
      {/* Hero */}
      <div class={style.siteHero}>
        <h1>Explore <span>Sites</span></h1>
        <p>Discover Rwanda's most extraordinary destinations — handpicked by expert local planners</p>
        <div class={style.heroStats}>
          <div class={style.heroStat}><strong>{filtered.length}</strong> Experiences</div>
          <div class={style.heroStat}><strong>{locations.length}</strong> Locations</div>
        </div>
      </div>

      {/* Filter pills */}
      <div class={style.filterBar}>
        <div class={style.filterPills}>
          {difficulties.map((d) => (
            <button
              key={d}
              class={`${style.pill} ${activeFilter === d ? style.pillActive : ''}`}
              onClick={() => setActiveFilter(d)}
            >
              {d === 'all' ? 'All' : d.charAt(0) + d.slice(1).toLowerCase()}
            </button>
          ))}
        </div>
        <span class={style.resultCount}>{filtered.length} result{filtered.length !== 1 ? 's' : ''}</span>
      </div>

      {/* Cards */}
      <div class={style.pageContainer}>
        {isLoading ? (
          <div class={style.siteGrid}>
            {Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : filtered.length === 0 ? (
          <div class={style.emptyState}>
            <h3>No experiences found</h3>
            <p>Try a different filter or check back soon for new itineraries.</p>
            <Link href="/itinerary" class={style.browseLink}>Browse All Itineraries</Link>
          </div>
        ) : (
          <div class={style.siteGrid}>
            {filtered.map((item) => (
              <SiteCard key={item.id} {...item} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Sites;
