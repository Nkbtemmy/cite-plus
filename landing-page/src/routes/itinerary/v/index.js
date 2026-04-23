import { Link, route } from 'preact-router';
import { useEffect, useMemo, useState } from 'preact/hooks';
import {
  ArrowLeft, MapPin, Calendar, Users, Clock, Mountain, Sun, Star, Heart,
  Share2, ShieldCheck, RefreshCw, BadgeCheck, Bus, Utensils, Accessibility,
  CheckCircle2, XCircle, Info, Backpack, Sparkles, MessageSquare, ChevronRight,
} from 'lucide-react';
import { itineraryAPI, bookingAPI } from '../../../api';
import { useAuth } from '../../context/AuthContext';
import HeroGallery from '../components/heroGallery';
import {
  toggleSaved as toggleSavedItinerary,
  isSaved as isSavedItinerary,
} from '../../dashboard/components/saved/savedStore';
import style from './style.module.scss';

const FALLBACK_IMG = 'https://images.unsplash.com/photo-1516426122078-c23e76319801?w=1200';

const DIFFICULTY_META = {
  EASY:     { label: 'Easy',     color: '#16a34a' },
  MODERATE: { label: 'Moderate', color: '#f59e0b' },
  HARD:     { label: 'Hard',     color: '#ef4444' },
  EXPERT:   { label: 'Expert',   color: '#7c3aed' },
};

const buildImageList = (itinerary) => {
  if (!itinerary) return [];
  const cover = itinerary.imageUrl || '';
  const gallery = Array.isArray(itinerary.imageUrls) ? itinerary.imageUrls.filter(Boolean) : [];
  return cover ? [cover, ...gallery.filter(u => u !== cover)] : gallery;
};

// dailyItinerary may arrive as a single string. Try to split it into days.
// Patterns: "Day 1: ...\nDay 2: ..." or numbered lines or blank-line separated.
const parseDailyItinerary = (text) => {
  if (!text || typeof text !== 'string') return null;
  const trimmed = text.trim();
  if (!trimmed) return null;

  // Try "Day N:" / "Day N -" splits
  const dayPattern = /(?:^|\n)\s*Day\s+(\d+)\s*[:.\-—]?\s*/gi;
  const parts = [];
  let match;
  let lastIndex = 0;
  let lastDay = null;

  while ((match = dayPattern.exec(trimmed)) !== null) {
    if (lastDay !== null) {
      parts.push({ day: lastDay, content: trimmed.slice(lastIndex, match.index).trim() });
    }
    lastDay = parseInt(match[1], 10);
    lastIndex = match.index + match[0].length;
  }
  if (lastDay !== null) {
    parts.push({ day: lastDay, content: trimmed.slice(lastIndex).trim() });
  }

  if (parts.length > 1) return parts;

  // Fallback: blank-line-separated paragraphs as Day 1, 2, 3…
  const paras = trimmed.split(/\n{2,}/).map(p => p.trim()).filter(Boolean);
  if (paras.length > 1) {
    return paras.map((content, i) => ({ day: i + 1, content }));
  }

  return null; // fall back to raw text rendering
};

const formatDate = (d, opts = { month: 'long', day: 'numeric', year: 'numeric' }) =>
  d ? new Date(d).toLocaleDateString('en-US', opts) : null;

const StatPill = ({ icon: Icon, label, value, accent }) => (
  <div class={style.statPill}>
    <span class={style.statPillIcon} style={{ background: `${accent}1a`, color: accent }}>
      <Icon size={16} />
    </span>
    <div>
      <span class={style.statPillLabel}>{label}</span>
      <span class={style.statPillValue}>{value}</span>
    </div>
  </div>
);

const RatingDistribution = ({ reviews }) => {
  if (!reviews?.length) return null;
  const buckets = [5, 4, 3, 2, 1].map(rating => ({
    rating,
    count: reviews.filter(r => Math.round(r.rating) === rating).length,
  }));
  const max = Math.max(1, ...buckets.map(b => b.count));
  return (
    <div class={style.ratingDist}>
      {buckets.map(b => (
        <div key={b.rating} class={style.ratingBar}>
          <span class={style.ratingBarLabel}>{b.rating}★</span>
          <div class={style.ratingBarTrack}>
            <div class={style.ratingBarFill} style={{ width: `${(b.count / max) * 100}%` }} />
          </div>
          <span class={style.ratingBarCount}>{b.count}</span>
        </div>
      ))}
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
  const [saved, setSaved] = useState(false);
  const [shareToast, setShareToast] = useState(false);
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    if (!id) return;
    setIsLoading(true);
    itineraryAPI.getPublicOne(id)
      .then(res => {
        const data = res.data?.data;
        setItinerary(data);
        setSaved(isSavedItinerary(data?.id));
      })
      .catch(() => setError('Itinerary not found.'))
      .finally(() => setIsLoading(false));
  }, [id]);

  const imageList = useMemo(() => buildImageList(itinerary), [itinerary]);
  const dailyDays = useMemo(() => parseDailyItinerary(itinerary?.dailyItinerary), [itinerary]);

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

  const toggleSave = () => {
    if (!itinerary) return;
    const nowSaved = toggleSavedItinerary({
      id: itinerary.id,
      title: itinerary.title,
      location: itinerary.location,
      price: itinerary.price,
      durationDays: itinerary.duration,
      coverImage: itinerary.imageUrl || imageList[0],
    });
    setSaved(nowSaved);
  };

  const handleShare = async () => {
    const url = typeof window !== 'undefined' ? window.location.href : '';
    if (navigator.share) {
      try { await navigator.share({ title: itinerary?.title, text: itinerary?.description?.slice(0, 120), url }); return; }
      catch (_) { /* user cancelled — fall through */ }
    }
    try {
      await navigator.clipboard.writeText(url);
      setShareToast(true);
      setTimeout(() => setShareToast(false), 2200);
    } catch (_) {}
  };

  if (isLoading) {
    return (
      <div class={style.viewItineraryPage}>
        <div class={style.container}>
          <div class={style.skeleton}>
            <div class={style.skelHero} />
            <div class={style.skelTitle} />
            <div class={style.skelStats} />
            <div class={style.skelBody} />
          </div>
        </div>
      </div>
    );
  }

  if (error && !itinerary) {
    return (
      <div class={style.viewItineraryPage}>
        <div class={style.container} style={{ padding: '80px 20px', textAlign: 'center' }}>
          <h2>Itinerary Not Found</h2>
          <p style={{ color: '#64748b' }}>{error}</p>
          <Link href="/itinerary" class={style.backLink}><ArrowLeft size={16} /> All itineraries</Link>
        </div>
      </div>
    );
  }

  if (!itinerary) return null;

  const daysUntilStart = itinerary.startDate
    ? Math.ceil((new Date(itinerary.startDate) - new Date()) / (1000 * 60 * 60 * 24))
    : null;

  const totalPrice = Number(itinerary.price) * participants;
  const spotsLeft = itinerary.maxParticipants && itinerary.bookingCount != null
    ? Math.max(0, itinerary.maxParticipants - itinerary.bookingCount)
    : null;
  const lowAvailability = spotsLeft != null && spotsLeft > 0 && spotsLeft <= 5;

  const difficulty = DIFFICULTY_META[itinerary.difficulty] || { label: itinerary.difficulty || 'Any', color: '#64748b' };
  const reviews = itinerary.reviews || [];
  const avgRating = itinerary.rating
    ? Number(itinerary.rating).toFixed(1)
    : (reviews.length ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1) : null);

  return (
    <div class={style.viewItineraryPage}>
      <div class={style.container}>

        <Link href="/itinerary" class={style.backLink}>
          <ArrowLeft size={15} /> All itineraries
        </Link>

        {/* HERO GALLERY */}
        <div class={style.heroBlock}>
          <HeroGallery images={imageList} alt={itinerary.title} fallback={FALLBACK_IMG} />
        </div>

        {/* TITLE + ACTIONS */}
        <header class={style.titleRow}>
          <div class={style.titleMeta}>
            <div class={style.metaTopLine}>
              <span class={style.locationTag}><MapPin size={14} /> {itinerary.location}</span>
              {avgRating && (
                <span class={style.ratingTag}>
                  <Star size={14} fill="#f59e0b" stroke="#f59e0b" />
                  <strong>{avgRating}</strong>
                  {itinerary.reviewCount != null && (
                    <span class={style.ratingCount}>({itinerary.reviewCount} review{itinerary.reviewCount === 1 ? '' : 's'})</span>
                  )}
                </span>
              )}
              {itinerary.bookingCount != null && itinerary.bookingCount > 0 && (
                <span class={style.bookingsTag}>
                  <Sparkles size={13} /> {itinerary.bookingCount} traveler{itinerary.bookingCount === 1 ? '' : 's'} booked
                </span>
              )}
            </div>
            <h1>{itinerary.title}</h1>
          </div>

          <div class={style.titleActions}>
            <button
              type="button"
              class={`${style.actionBtn} ${saved ? style.actionBtnActive : ''}`}
              onClick={toggleSave}
              aria-label={saved ? 'Remove from saved' : 'Save itinerary'}
              aria-pressed={saved}
            >
              <Heart size={16} fill={saved ? '#dc2626' : 'transparent'} stroke={saved ? '#dc2626' : 'currentColor'} />
              <span>{saved ? 'Saved' : 'Save'}</span>
            </button>
            <button type="button" class={style.actionBtn} onClick={handleShare} aria-label="Share itinerary">
              <Share2 size={16} />
              <span>Share</span>
            </button>
          </div>
        </header>

        {/* STATS STRIP */}
        <div class={style.statsStrip}>
          {itinerary.duration != null && (
            <StatPill icon={Clock} label="Duration"  value={`${itinerary.duration} ${itinerary.duration === 1 ? 'day' : 'days'}`} accent="#0f766e" />
          )}
          {itinerary.maxParticipants != null && (
            <StatPill icon={Users} label="Group size" value={`Up to ${itinerary.maxParticipants}`} accent="#0ea5e9" />
          )}
          <StatPill icon={Mountain} label="Difficulty" value={difficulty.label} accent={difficulty.color} />
          {itinerary.season && (
            <StatPill icon={Sun} label="Best season" value={itinerary.season} accent="#f59e0b" />
          )}
          {itinerary.startDate && (
            <StatPill icon={Calendar} label="Starts" value={formatDate(itinerary.startDate, { month: 'short', day: 'numeric' })} accent="#7c3aed" />
          )}
        </div>

        {/* TRUST RIBBON */}
        <div class={style.trustRibbon}>
          <span><BadgeCheck size={16} /> Verified planner</span>
          <span><RefreshCw size={16} /> Free cancellation up to 48h</span>
          <span><ShieldCheck size={16} /> Secure booking</span>
          <span><CheckCircle2 size={16} /> Instant request confirmation</span>
        </div>

        {/* TWO-COLUMN LAYOUT */}
        <div class={style.contentGrid}>
          <main class={style.mainColumn}>

            {/* About */}
            <section class={style.section}>
              <h2 class={style.sectionTitle}>About this experience</h2>
              <p class={style.description}>{itinerary.description}</p>
            </section>

            {/* Highlights */}
            {itinerary.highlights?.length > 0 && (
              <section class={style.section}>
                <h2 class={style.sectionTitle}>What you&apos;ll love</h2>
                <ul class={style.highlightGrid}>
                  {itinerary.highlights.map((h, i) => (
                    <li key={i} class={style.highlightItem}>
                      <span class={style.highlightIcon}><Sparkles size={16} /></span>
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* Activities */}
            {itinerary.activities?.length > 0 && (
              <section class={style.section}>
                <h2 class={style.sectionTitle}>Activities</h2>
                <div class={style.chipList}>
                  {itinerary.activities.map((a, i) => (
                    <span key={i} class={style.chip}>{a}</span>
                  ))}
                </div>
              </section>
            )}

            {/* Day-by-day */}
            {itinerary.dailyItinerary && (
              <section class={style.section}>
                <h2 class={style.sectionTitle}>Day-by-day plan</h2>
                {dailyDays ? (
                  <ol class={style.dayList}>
                    {dailyDays.map(d => (
                      <li key={d.day} class={style.dayCard}>
                        <div class={style.dayBadge}>Day {d.day}</div>
                        <p class={style.dayContent}>{d.content}</p>
                      </li>
                    ))}
                  </ol>
                ) : (
                  <p class={style.dailyPlanFallback}>{itinerary.dailyItinerary}</p>
                )}
              </section>
            )}

            {/* Inclusions / Exclusions */}
            {(itinerary.inclusions?.length > 0 || itinerary.exclusions?.length > 0) && (
              <section class={style.section}>
                <h2 class={style.sectionTitle}>What&apos;s included</h2>
                <div class={style.inclusionGrid}>
                  {itinerary.inclusions?.length > 0 && (
                    <div class={`${style.inclusionCard} ${style.includedCard}`}>
                      <h4><CheckCircle2 size={16} /> Included</h4>
                      <ul>
                        {itinerary.inclusions.map((it, i) => <li key={i}>{it}</li>)}
                      </ul>
                    </div>
                  )}
                  {itinerary.exclusions?.length > 0 && (
                    <div class={`${style.inclusionCard} ${style.excludedCard}`}>
                      <h4><XCircle size={16} /> Not included</h4>
                      <ul>
                        {itinerary.exclusions.map((it, i) => <li key={i}>{it}</li>)}
                      </ul>
                    </div>
                  )}
                </div>
              </section>
            )}

            {/* Things to bring + Requirements */}
            {(itinerary.thingsToBring?.length > 0 || itinerary.requirements?.length > 0) && (
              <section class={style.section}>
                <h2 class={style.sectionTitle}>Before you go</h2>
                <div class={style.beforeYouGoGrid}>
                  {itinerary.thingsToBring?.length > 0 && (
                    <div class={style.beforeCard}>
                      <h4><Backpack size={16} /> What to bring</h4>
                      <ul>{itinerary.thingsToBring.map((it, i) => <li key={i}>{it}</li>)}</ul>
                    </div>
                  )}
                  {itinerary.requirements?.length > 0 && (
                    <div class={style.beforeCard}>
                      <h4><Info size={16} /> Requirements</h4>
                      <ul>{itinerary.requirements.map((it, i) => <li key={i}>{it}</li>)}</ul>
                    </div>
                  )}
                </div>
              </section>
            )}

            {/* Logistics */}
            {(itinerary.transportationMode?.length > 0 || itinerary.mealsIncluded?.length > 0 || itinerary.accessibility) && (
              <section class={style.section}>
                <h2 class={style.sectionTitle}>Logistics</h2>
                <div class={style.logisticsGrid}>
                  {itinerary.transportationMode?.length > 0 && (
                    <div class={style.logisticItem}>
                      <span class={style.logisticIcon}><Bus size={18} /></span>
                      <div>
                        <span class={style.logisticLabel}>Transport</span>
                        <span class={style.logisticValue}>{itinerary.transportationMode.join(', ')}</span>
                      </div>
                    </div>
                  )}
                  {itinerary.mealsIncluded?.length > 0 && (
                    <div class={style.logisticItem}>
                      <span class={style.logisticIcon}><Utensils size={18} /></span>
                      <div>
                        <span class={style.logisticLabel}>Meals</span>
                        <span class={style.logisticValue}>{itinerary.mealsIncluded.join(', ')}</span>
                      </div>
                    </div>
                  )}
                  {itinerary.accessibility && (
                    <div class={style.logisticItem}>
                      <span class={style.logisticIcon}><Accessibility size={18} /></span>
                      <div>
                        <span class={style.logisticLabel}>Accessibility</span>
                        <span class={style.logisticValue}>{itinerary.accessibility}</span>
                      </div>
                    </div>
                  )}
                </div>
              </section>
            )}

            {/* Planner */}
            {itinerary.planner && (
              <section class={style.section}>
                <h2 class={style.sectionTitle}>Meet your planner</h2>
                <div class={style.plannerCard}>
                  <div class={style.plannerAvatar}>
                    {itinerary.planner.profileImage
                      ? <img src={itinerary.planner.profileImage} alt={`${itinerary.planner.firstName} ${itinerary.planner.lastName}`} />
                      : <span>{itinerary.planner.firstName?.[0]}{itinerary.planner.lastName?.[0]}</span>
                    }
                  </div>
                  <div class={style.plannerBody}>
                    <h3>
                      {itinerary.planner.firstName} {itinerary.planner.lastName}
                      <span class={style.verifiedBadge}><BadgeCheck size={14} /> Verified</span>
                    </h3>
                    {itinerary.planner.bio && <p>{itinerary.planner.bio}</p>}
                  </div>
                </div>
              </section>
            )}

            {/* Reviews */}
            {reviews.length > 0 && (
              <section class={style.section}>
                <h2 class={style.sectionTitle}>
                  <MessageSquare size={18} style={{ verticalAlign: -3, marginRight: 6 }} />
                  Traveler reviews
                </h2>
                <div class={style.reviewsHeader}>
                  <div class={style.reviewsAggregate}>
                    <div class={style.reviewsScore}>
                      <Star size={22} fill="#f59e0b" stroke="#f59e0b" />
                      <span>{avgRating}</span>
                    </div>
                    <span class={style.reviewsCount}>
                      Based on <strong>{reviews.length}</strong> traveler review{reviews.length === 1 ? '' : 's'}
                    </span>
                  </div>
                  <RatingDistribution reviews={reviews} />
                </div>
                <div class={style.reviewsList}>
                  {reviews.map(review => (
                    <article key={review.id} class={style.reviewCard}>
                      <div class={style.reviewHeader}>
                        <div class={style.reviewerAvatar}>
                          {review.user?.profileImage
                            ? <img src={review.user.profileImage} alt="" />
                            : <span>{review.user?.firstName?.[0]}{review.user?.lastName?.[0]}</span>
                          }
                        </div>
                        <div class={style.reviewerMeta}>
                          <strong>{review.user?.firstName} {review.user?.lastName}</strong>
                          <span class={style.reviewDate}>{formatDate(review.createdAt, { month: 'short', year: 'numeric' })}</span>
                        </div>
                        <span class={style.reviewStars}>
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star key={i} size={14}
                              fill={i < review.rating ? '#f59e0b' : 'transparent'}
                              stroke={i < review.rating ? '#f59e0b' : '#cbd5e1'} />
                          ))}
                        </span>
                      </div>
                      {review.title && <h5 class={style.reviewTitle}>{review.title}</h5>}
                      {review.comment && <p class={style.reviewBody}>{review.comment}</p>}
                    </article>
                  ))}
                </div>
              </section>
            )}
          </main>

          {/* BOOKING CARD (sticky on desktop) */}
          <aside class={style.bookingColumn}>
            <div class={style.bookingCard}>
              <div class={style.priceBlock}>
                <span class={style.priceFrom}>From</span>
                <div class={style.priceLine}>
                  <span class={style.priceAmount}>
                    {itinerary.currency || 'USD'} {Number(itinerary.price).toLocaleString()}
                  </span>
                  <span class={style.priceUnit}>/ person</span>
                </div>
              </div>

              {itinerary.startDate && (
                <div class={style.dateRow}>
                  <div class={style.dateChip}>
                    <span class={style.dateChipLabel}>Starts</span>
                    <span class={style.dateChipValue}>
                      {formatDate(itinerary.startDate, { month: 'short', day: 'numeric' })}
                    </span>
                  </div>
                  {itinerary.endDate && (
                    <>
                      <ChevronRight size={16} color="#cbd5e1" />
                      <div class={style.dateChip}>
                        <span class={style.dateChipLabel}>Ends</span>
                        <span class={style.dateChipValue}>
                          {formatDate(itinerary.endDate, { month: 'short', day: 'numeric' })}
                        </span>
                      </div>
                    </>
                  )}
                </div>
              )}

              {daysUntilStart > 0 && (
                <div class={style.countdownLine}>
                  <Calendar size={14} />
                  <span><strong>{daysUntilStart}</strong> day{daysUntilStart === 1 ? '' : 's'} away</span>
                </div>
              )}

              {lowAvailability && (
                <div class={style.urgencyBanner}>
                  <Sparkles size={14} />
                  <span>Only <strong>{spotsLeft}</strong> spot{spotsLeft === 1 ? '' : 's'} left at this price</span>
                </div>
              )}

              {itinerary.isExpired ? (
                <div class={style.expiredMsg}>
                  <h4>This itinerary has ended</h4>
                  <p>Browse other available adventures across Rwanda.</p>
                  <Link href="/itinerary" class={style.bookBtn}>Explore alternatives</Link>
                </div>
              ) : !bookingSuccess ? (
                <>
                  <div class={style.participantSelector}>
                    <label>Travelers</label>
                    <div class={style.counter}>
                      <button
                        type="button"
                        onClick={() => setParticipants(p => Math.max(1, p - 1))}
                        disabled={participants <= 1}
                        aria-label="Decrease travelers"
                      >−</button>
                      <span>{participants}</span>
                      <button
                        type="button"
                        onClick={() => setParticipants(p => Math.min(itinerary.maxParticipants || 99, p + 1))}
                        disabled={spotsLeft != null && participants >= spotsLeft}
                        aria-label="Increase travelers"
                      >+</button>
                    </div>
                  </div>

                  <div class={style.totalRow}>
                    <span>{itinerary.currency || 'USD'} {Number(itinerary.price).toLocaleString()} × {participants} traveler{participants === 1 ? '' : 's'}</span>
                    <strong>{itinerary.currency || 'USD'} {totalPrice.toLocaleString()}</strong>
                  </div>

                  {error && <div class={style.errorMsg}>{error}</div>}

                  <button class={style.bookBtn} onClick={handleBook} disabled={booking}>
                    {booking
                      ? 'Processing…'
                      : isAuthenticated
                        ? 'Request to book'
                        : 'Sign in to book'}
                  </button>

                  <p class={style.chargeNote}>
                    <ShieldCheck size={13} /> You won&apos;t be charged yet — the planner reviews your request first.
                  </p>
                </>
              ) : (
                <div class={style.successMsg}>
                  <div class={style.successIcon}><CheckCircle2 size={26} /></div>
                  <h4>Booking request sent!</h4>
                  <p>Your planner will confirm shortly. Track it from <Link href="/bookings">My Bookings</Link>.</p>
                </div>
              )}
            </div>
          </aside>
        </div>
      </div>

      {/* MOBILE STICKY CTA */}
      {!itinerary.isExpired && !bookingSuccess && (
        <div class={style.mobileCta}>
          <div class={style.mobileCtaPrice}>
            <span class={style.mobileCtaAmount}>
              {itinerary.currency || 'USD'} {Number(itinerary.price).toLocaleString()}
            </span>
            <span class={style.mobileCtaUnit}>/ person</span>
          </div>
          <button class={style.mobileCtaBtn} onClick={handleBook} disabled={booking}>
            {booking ? 'Processing…' : isAuthenticated ? 'Book now' : 'Sign in to book'}
          </button>
        </div>
      )}

      {shareToast && (
        <div class={style.shareToast}>
          <CheckCircle2 size={16} /> Link copied to clipboard
        </div>
      )}
    </div>
  );
}

export default ViewItinerary;
