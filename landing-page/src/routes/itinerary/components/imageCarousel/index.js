import { useState, useEffect, useRef, useCallback } from 'preact/hooks';
import style from './style.module.scss';

/**
 * ImageCarousel — swipe-enabled gallery with prev/next + dots + keyboard.
 *
 * Props:
 *   images: string[]   // list of image URLs, first is shown initially
 *   alt: string        // base alt text (index appended automatically)
 *   fallback: string   // URL to show when images is empty
 */
const ImageCarousel = ({ images = [], alt = 'Image', fallback }) => {
  const list = (images && images.length ? images : fallback ? [fallback] : []).filter(Boolean);
  const [index, setIndex] = useState(0);
  const [lightbox, setLightbox] = useState(false);
  const touchStartX = useRef(null);
  const touchDeltaX = useRef(0);
  const frameRef = useRef(null);

  const total = list.length;
  const hasMany = total > 1;

  const go = useCallback((i) => {
    if (total === 0) return;
    const next = ((i % total) + total) % total;
    setIndex(next);
  }, [total]);

  const prev = useCallback(() => go(index - 1), [go, index]);
  const next = useCallback(() => go(index + 1), [go, index]);

  // Reset index when image list changes
  useEffect(() => {
    if (index >= total) setIndex(0);
  }, [total, index]);

  // Keyboard nav when focused on carousel OR when lightbox is open
  useEffect(() => {
    const onKey = (e) => {
      if (!lightbox && document.activeElement !== frameRef.current) return;
      if (e.key === 'ArrowLeft')  { e.preventDefault(); prev(); }
      if (e.key === 'ArrowRight') { e.preventDefault(); next(); }
      if (e.key === 'Escape' && lightbox) setLightbox(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [prev, next, lightbox]);

  // Prevent background scroll while lightbox is open
  useEffect(() => {
    if (!lightbox) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prevOverflow; };
  }, [lightbox]);

  const onTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
    touchDeltaX.current = 0;
  };
  const onTouchMove = (e) => {
    if (touchStartX.current == null) return;
    touchDeltaX.current = e.touches[0].clientX - touchStartX.current;
  };
  const onTouchEnd = () => {
    const d = touchDeltaX.current;
    if (Math.abs(d) > 50) {
      if (d > 0) prev(); else next();
    }
    touchStartX.current = null;
    touchDeltaX.current = 0;
  };

  if (total === 0) return null;

  return (
    <>
      <div
        class={style.carousel}
        ref={frameRef}
        tabIndex={0}
        role="region"
        aria-label="Image gallery"
        aria-roledescription="carousel"
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
      >
        <div
          class={style.track}
          style={{ transform: `translateX(-${index * 100}%)` }}
        >
          {list.map((src, i) => (
            <div
              class={style.slide}
              key={i}
              aria-roledescription="slide"
              aria-label={`${alt} ${i + 1} of ${total}`}
            >
              <img
                src={src}
                alt={`${alt} ${i + 1}`}
                onClick={() => setLightbox(true)}
                loading={i === 0 ? 'eager' : 'lazy'}
              />
            </div>
          ))}
        </div>

        {hasMany && (
          <>
            <button
              type="button"
              class={[style.navBtn, style.prev].join(' ')}
              onClick={prev}
              aria-label="Previous image"
            >
              ‹
            </button>
            <button
              type="button"
              class={[style.navBtn, style.next].join(' ')}
              onClick={next}
              aria-label="Next image"
            >
              ›
            </button>

            <div class={style.counter}>
              {index + 1} / {total}
            </div>

            <div class={style.dots} role="tablist" aria-label="Select image">
              {list.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  class={[style.dot, i === index ? style.dotActive : ''].join(' ')}
                  onClick={() => go(i)}
                  aria-label={`Go to image ${i + 1}`}
                  aria-selected={i === index}
                  role="tab"
                />
              ))}
            </div>
          </>
        )}
      </div>

      {/* Thumbnails (hidden on mobile) */}
      {hasMany && (
        <div class={style.thumbnails}>
          {list.map((src, i) => (
            <button
              key={i}
              type="button"
              class={[style.thumb, i === index ? style.thumbActive : ''].join(' ')}
              onClick={() => go(i)}
              aria-label={`Show image ${i + 1}`}
            >
              <img src={src} alt="" loading="lazy" />
            </button>
          ))}
        </div>
      )}

      {/* Lightbox */}
      {lightbox && (
        <div
          class={style.lightbox}
          onClick={() => setLightbox(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Image viewer"
        >
          <button
            type="button"
            class={style.lightboxClose}
            onClick={(e) => { e.stopPropagation(); setLightbox(false); }}
            aria-label="Close viewer"
          >
            ✕
          </button>

          <img
            src={list[index]}
            alt={`${alt} ${index + 1}`}
            class={style.lightboxImg}
            onClick={(e) => e.stopPropagation()}
          />

          {hasMany && (
            <>
              <button
                type="button"
                class={[style.lightboxNav, style.lightboxPrev].join(' ')}
                onClick={(e) => { e.stopPropagation(); prev(); }}
                aria-label="Previous image"
              >
                ‹
              </button>
              <button
                type="button"
                class={[style.lightboxNav, style.lightboxNext].join(' ')}
                onClick={(e) => { e.stopPropagation(); next(); }}
                aria-label="Next image"
              >
                ›
              </button>

              <div class={style.lightboxCounter} onClick={(e) => e.stopPropagation()}>
                {index + 1} / {total}
              </div>
            </>
          )}
        </div>
      )}
    </>
  );
};

export default ImageCarousel;
