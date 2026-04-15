import { Link } from 'preact-router';
import style from './style.module.scss';
import { useEffect, useState } from 'preact/hooks';
import { itineraryAPI, bookingAPI } from '../../../api';
import { useAuth } from '../../context/AuthContext';
import { route } from 'preact-router';

const DifficultyBadge = ({ level }) => {
  const colors = { EASY: '#22c55e', MODERATE: '#f59e0b', HARD: '#ef4444', EXPERT: '#7c3aed' };
  return (
    <span style={{
      background: colors[level] || '#6b7280',
      color: 'white',
      padding: '4px 12px',
      borderRadius: 20,
      fontSize: '0.8rem',
      fontWeight: 600,
    }}>
      {level}
    </span>
  );
};

const TagList = ({ title, items, icon = '✓' }) => {
  if (!items || items.length === 0) return null;
  return (
    <div class={style.tagSection}>
      <h4>{title}</h4>
      <ul class={style.tagList}>
        {items.map((item, i) => (
          <li key={i}><span>{icon}</span> {item}</li>
        ))}
      </ul>
    </div>
  );
};

function ViewItinerary({ id }) {
  const [itinerary, setItinerary] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [booking, setBooking] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [participants, setParticipants] = useState(1);
  const { currentUser, isAuthenticated } = useAuth();

  useEffect(() => {
    if (!id) return;
    setIsLoading(true);
    itineraryAPI.getPublicOne(id)
      .then(res => setItinerary(res.data?.data))
      .catch(() => setError('Itinerary not found.'))
      .finally(() => setIsLoading(false));
  }, [id]);

  const handleBook = async () => {
    if (!isAuthenticated) {
      localStorage.setItem('citeplus_redirect', window.location.pathname);
      route('/login');
      return;
    }
    setBooking(true);
    try {
      await bookingAPI.book(id, { numberOfParticipants: participants });
      setBookingSuccess(true);
    } catch (err) {
      setError(err.response?.data?.error || 'Booking failed. Please try again.');
    } finally {
      setBooking(false);
    }
  };

  if (isLoading) {
    return (
      <div class={style.viewItineraryPage}>
        <div class={style.container} style={{ padding: '80px 20px', textAlign: 'center' }}>
          <div class={style.loader}>Loading itinerary...</div>
        </div>
      </div>
    );
  }

  if (error && !itinerary) {
    return (
      <div class={style.viewItineraryPage}>
        <div class={style.container} style={{ padding: '80px 20px', textAlign: 'center' }}>
          <h2>Itinerary Not Found</h2>
          <p>{error}</p>
          <Link href="/itinerary">← Back to all itineraries</Link>
        </div>
      </div>
    );
  }

  if (!itinerary) return null;

  const daysUntilStart = itinerary.startDate
    ? Math.ceil((new Date(itinerary.startDate) - new Date()) / (1000 * 60 * 60 * 24))
    : null;

  const totalPrice = Number(itinerary.price) * participants;

  return (
    <div class={style.viewItineraryPage}>
      <div class={style.container}>
        <div class={style.navigationContainer}>
          <Link href="/itinerary">← All Itineraries</Link>
          <span class={style.breadcrumb}> / {itinerary.title}</span>
        </div>

        {/* Hero Image */}
        <div class={style.heroImage}>
          <img
            src={itinerary.imageUrl || 'https://images.unsplash.com/photo-1516426122078-c23e76319801?w=1200'}
            alt={itinerary.title}
          />
          <div class={style.heroOverlay}>
            <DifficultyBadge level={itinerary.difficulty} />
            {itinerary.rating && (
              <span class={style.ratingBadge}>⭐ {Number(itinerary.rating).toFixed(1)} ({itinerary.reviewCount} reviews)</span>
            )}
          </div>
        </div>

        <div class={style.itineraryInfoContainer}>
          <div class={style.itineraryHeader}>
            <h1>{itinerary.title}</h1>
            <div class={style.locationRow}>
              <span>📍 {itinerary.location}</span>
              {itinerary.season && <span>🌤️ Best: {itinerary.season}</span>}
            </div>
          </div>

          <div class={style.itineraryInfoRow}>
            <div class={style.itineraryInformationLeft}>
              {/* Description */}
              <div class={style.section}>
                <h3>About This Itinerary</h3>
                <p class={style.description}>{itinerary.description}</p>
              </div>

              {/* Activities */}
              {itinerary.activities && itinerary.activities.length > 0 && (
                <div class={style.section}>
                  <h3>Activities</h3>
                  <div class={style.chipList}>
                    {itinerary.activities.map((a, i) => (
                      <span key={i} class={style.chip}>{a}</span>
                    ))}
                  </div>
                </div>
              )}

              {/* Daily Itinerary */}
              {itinerary.dailyItinerary && (
                <div class={style.section}>
                  <h3>Day-by-Day Plan</h3>
                  <p class={style.dailyPlan}>{itinerary.dailyItinerary}</p>
                </div>
              )}

              {/* Highlights */}
              <TagList title="Highlights" items={itinerary.highlights} icon="⭐" />

              {/* Inclusions & Exclusions */}
              <div class={style.inclusionGrid}>
                <TagList title="What's Included" items={itinerary.inclusions} icon="✅" />
                <TagList title="Not Included" items={itinerary.exclusions} icon="❌" />
              </div>

              {/* Requirements */}
              <TagList title="Requirements" items={itinerary.requirements} icon="ℹ️" />
              <TagList title="What to Bring" items={itinerary.thingsToBring} icon="🎒" />

              {/* Transportation & Meals */}
              {(itinerary.transportationMode?.length > 0 || itinerary.mealsIncluded?.length > 0) && (
                <div class={style.section}>
                  <h3>Logistics</h3>
                  {itinerary.transportationMode?.length > 0 && (
                    <p><strong>Transport:</strong> {itinerary.transportationMode.join(', ')}</p>
                  )}
                  {itinerary.mealsIncluded?.length > 0 && (
                    <p><strong>Meals:</strong> {itinerary.mealsIncluded.join(', ')}</p>
                  )}
                  {itinerary.accessibility && (
                    <p><strong>Accessibility:</strong> {itinerary.accessibility}</p>
                  )}
                </div>
              )}

              {/* Planner Info */}
              {itinerary.planner && (
                <div class={style.plannerSection}>
                  <h3>Your Guide</h3>
                  <div class={style.plannerCard}>
                    <div class={style.plannerAvatar}>
                      {itinerary.planner.profileImage
                        ? <img src={itinerary.planner.profileImage} alt="Guide" />
                        : <div class={style.avatarPlaceholder}>
                            {itinerary.planner.firstName?.[0]}{itinerary.planner.lastName?.[0]}
                          </div>
                      }
                    </div>
                    <div>
                      <h4>{itinerary.planner.firstName} {itinerary.planner.lastName}</h4>
                      {itinerary.planner.bio && <p>{itinerary.planner.bio}</p>}
                    </div>
                  </div>
                </div>
              )}

              {/* Reviews */}
              {itinerary.reviews && itinerary.reviews.length > 0 && (
                <div class={style.section}>
                  <h3>Traveler Reviews</h3>
                  <div class={style.reviewsList}>
                    {itinerary.reviews.map((review) => (
                      <div key={review.id} class={style.reviewCard}>
                        <div class={style.reviewHeader}>
                          <strong>{review.user?.firstName} {review.user?.lastName}</strong>
                          <span class={style.reviewRating}>{'⭐'.repeat(review.rating)}</span>
                        </div>
                        {review.title && <h5>{review.title}</h5>}
                        {review.comment && <p>{review.comment}</p>}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Booking Panel */}
            <div class={style.itineraryInformationRight}>
              <div class={style.bookingCard}>
                <div class={style.priceDisplay}>
                  <span class={style.priceAmount}>
                    {itinerary.currency || 'USD'} {Number(itinerary.price).toLocaleString()}
                  </span>
                  <span class={style.priceLabel}>/person</span>
                </div>

                <div class={style.quickStats}>
                  <div class={style.stat}>
                    <span class={style.statValue}>{itinerary.duration}</span>
                    <span class={style.statLabel}>{itinerary.duration === 1 ? 'Day' : 'Days'}</span>
                  </div>
                  <div class={style.stat}>
                    <span class={style.statValue}>{itinerary.maxParticipants}</span>
                    <span class={style.statLabel}>Max Group</span>
                  </div>
                  <div class={style.stat}>
                    <span class={style.statValue}>{itinerary.bookingCount || 0}</span>
                    <span class={style.statLabel}>Booked</span>
                  </div>
                </div>

                {itinerary.startDate && (
                  <div class={style.dateInfo}>
                    <div>
                      <strong>Start:</strong>{' '}
                      {new Date(itinerary.startDate).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                    </div>
                    <div>
                      <strong>End:</strong>{' '}
                      {new Date(itinerary.endDate).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                    </div>
                    {daysUntilStart > 0 && (
                      <div class={style.daysLeft}><span>{daysUntilStart}</span> days away</div>
                    )}
                  </div>
                )}

                {itinerary.isExpired ? (
                  <div class={style.expiredMsg}>
                    <h4>This itinerary has ended</h4>
                    <p>The dates for this experience have passed. Browse other available itineraries.</p>
                    <a href="/itinerary" class={style.bookBtn} style={{ display: 'block', textAlign: 'center', textDecoration: 'none', marginTop: 10 }}>
                      Browse Itineraries
                    </a>
                  </div>
                ) : !bookingSuccess ? (
                  <>
                    <div class={style.participantSelector}>
                      <label>Participants</label>
                      <div class={style.counter}>
                        <button onClick={() => setParticipants(p => Math.max(1, p - 1))}>-</button>
                        <span>{participants}</span>
                        <button onClick={() => setParticipants(p => Math.min(itinerary.maxParticipants, p + 1))}>+</button>
                      </div>
                    </div>

                    <div class={style.totalPrice}>
                      Total: <strong>{itinerary.currency || 'USD'} {totalPrice.toLocaleString()}</strong>
                    </div>

                    {error && <div class={style.errorMsg}>{error}</div>}

                    <button
                      class={style.bookBtn}
                      onClick={handleBook}
                      disabled={booking}
                    >
                      {booking ? 'Processing...' : isAuthenticated ? 'Book This Itinerary' : 'Login to Book'}
                    </button>
                  </>
                ) : (
                  <div class={style.successMsg}>
                    <h4>Booking Request Sent!</h4>
                    <p>Your booking is pending confirmation. We'll be in touch soon.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ViewItinerary;
