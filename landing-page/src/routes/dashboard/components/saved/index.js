import { useEffect, useState } from 'preact/hooks';
import { Link } from 'preact-router/match';
import { Bookmark, Trash2, MapPin, Clock, Compass } from 'lucide-react';
import { getSaved, removeSaved, clearSaved } from './savedStore';
import style from './style.module.scss';

const SavedPage = () => {
  const [items, setItems] = useState([]);

  useEffect(() => {
    setItems(getSaved());
    const refresh = () => setItems(getSaved());
    window.addEventListener('citeplus:saved-changed', refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener('citeplus:saved-changed', refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);

  const remove = (id) => {
    removeSaved(id);
    setItems(getSaved());
  };

  const clearAll = () => {
    if (!confirm('Remove all saved itineraries?')) return;
    clearSaved();
    setItems([]);
  };

  return (
    <div class={style.savedPage}>
      <div class={style.pageHead}>
        <div>
          <h1>Saved Itineraries</h1>
          <p>Your shortlist of trips to come back to.</p>
        </div>
        {items.length > 0 && (
          <button type="button" class={style.clearBtn} onClick={clearAll}>
            <Trash2 size={15} /> Clear all
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div class={style.emptyState}>
          <div class={style.emptyIcon}>
            <Bookmark size={32} />
          </div>
          <h3>No saved trips yet</h3>
          <p>Tap the bookmark icon on any itinerary to keep it here for later.</p>
          <Link href="/itinerary" class={style.exploreBtn}>
            <Compass size={16} /> Browse Itineraries
          </Link>
        </div>
      ) : (
        <>
          <div class={style.countBar}>
            <span><strong>{items.length}</strong> saved {items.length === 1 ? 'itinerary' : 'itineraries'}</span>
          </div>

          <div class={style.grid}>
            {items.map(item => (
              <article key={item.id} class={style.card}>
                <Link href={`/itinerary/v/${item.id}`} class={style.cover}>
                  {item.coverImage ? (
                    <img src={item.coverImage} alt="" loading="lazy" />
                  ) : (
                    <div class={style.coverFallback}>
                      <Compass size={28} />
                    </div>
                  )}
                </Link>

                <div class={style.body}>
                  <Link href={`/itinerary/v/${item.id}`} class={style.title}>
                    {item.title || 'Untitled itinerary'}
                  </Link>

                  <div class={style.meta}>
                    {item.location && <span><MapPin size={13} />{item.location}</span>}
                    {item.durationDays && <span><Clock size={13} />{item.durationDays}d</span>}
                  </div>

                  <div class={style.footer}>
                    {item.price != null && <span class={style.price}>${item.price}</span>}
                    <button type="button" class={style.removeBtn} onClick={() => remove(item.id)} title="Remove from saved">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default SavedPage;
