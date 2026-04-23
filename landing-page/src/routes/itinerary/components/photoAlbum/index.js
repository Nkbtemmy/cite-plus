import { useEffect, useState, useRef, useCallback } from 'preact/hooks';
import { X, ChevronLeft, ChevronRight, Grid3x3, Image as ImageIcon } from 'lucide-react';
import style from './style.module.scss';

/**
 * PhotoAlbum — fullscreen photo viewer with two modes:
 *   - "grid": browseable thumbnail grid (default if startIndex === 0 and many photos)
 *   - "single": one-up zoom view with prev/next/keyboard
 *
 * Closes on ESC, click backdrop, or close button. Locks body scroll while open.
 */
const PhotoAlbum = ({ images = [], alt = 'Image', startIndex = 0, onClose }) => {
  const total = images.length;
  const [mode, setMode] = useState('grid'); // 'grid' | 'single'
  const [index, setIndex] = useState(startIndex);
  const touchStartX = useRef(null);

  // Open straight into single view if user tapped a specific tile (startIndex > 0).
  useEffect(() => {
    if (startIndex > 0) setMode('single');
  }, [startIndex]);

  const close = useCallback(() => {
    if (typeof onClose === 'function') onClose();
  }, [onClose]);

  const go = useCallback((i) => {
    if (total === 0) return;
    const next = ((i % total) + total) % total;
    setIndex(next);
  }, [total]);

  const prev = useCallback(() => go(index - 1), [go, index]);
  const next = useCallback(() => go(index + 1), [go, index]);

  // Body scroll lock + keyboard
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKey = (e) => {
      if (e.key === 'Escape') {
        if (mode === 'single' && total > 1) { setMode('grid'); }
        else { close(); }
      }
      if (mode === 'single') {
        if (e.key === 'ArrowLeft')  { e.preventDefault(); prev(); }
        if (e.key === 'ArrowRight') { e.preventDefault(); next(); }
      }
    };
    window.addEventListener('keydown', onKey);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [mode, total, prev, next, close]);

  const onTouchStart = (e) => { touchStartX.current = e.touches[0].clientX; };
  const onTouchEnd = (e) => {
    if (touchStartX.current == null) return;
    const dx = (e.changedTouches?.[0]?.clientX ?? 0) - touchStartX.current;
    if (Math.abs(dx) > 50) {
      if (dx > 0) prev(); else next();
    }
    touchStartX.current = null;
  };

  if (total === 0) return null;

  return (
    <div class={style.album} role="dialog" aria-modal="true" aria-label="Photo album">
      <header class={style.header}>
        <div class={style.headerLeft}>
          <ImageIcon size={18} />
          <span>
            {mode === 'grid'
              ? <><strong>{total}</strong> photos</>
              : <><strong>{index + 1}</strong> / {total}</>
            }
          </span>
        </div>

        <div class={style.headerRight}>
          {total > 1 && (
            <button
              type="button"
              class={style.modeBtn}
              onClick={() => setMode(mode === 'grid' ? 'single' : 'grid')}
              aria-label={mode === 'grid' ? 'View one at a time' : 'View as grid'}
            >
              {mode === 'grid' ? <ImageIcon size={16} /> : <Grid3x3 size={16} />}
              <span>{mode === 'grid' ? 'Slideshow' : 'All photos'}</span>
            </button>
          )}
          <button type="button" class={style.closeBtn} onClick={close} aria-label="Close album">
            <X size={20} />
          </button>
        </div>
      </header>

      {mode === 'grid' ? (
        <div class={style.gridScroll}>
          <div class={style.grid}>
            {images.map((src, i) => (
              <button
                key={i}
                type="button"
                class={style.gridTile}
                onClick={() => { setIndex(i); setMode('single'); }}
                aria-label={`Open photo ${i + 1}`}
              >
                <img src={src} alt={`${alt} ${i + 1}`} loading={i < 6 ? 'eager' : 'lazy'} />
                <span class={style.tileNumber}>{i + 1}</span>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div
          class={style.single}
          onClick={close}
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
        >
          <img
            src={images[index]}
            alt={`${alt} ${index + 1}`}
            class={style.singleImg}
            onClick={(e) => e.stopPropagation()}
            loading="eager"
          />

          {total > 1 && (
            <>
              <button
                type="button"
                class={`${style.singleNav} ${style.singlePrev}`}
                onClick={(e) => { e.stopPropagation(); prev(); }}
                aria-label="Previous photo"
              >
                <ChevronLeft size={28} />
              </button>
              <button
                type="button"
                class={`${style.singleNav} ${style.singleNext}`}
                onClick={(e) => { e.stopPropagation(); next(); }}
                aria-label="Next photo"
              >
                <ChevronRight size={28} />
              </button>

              <div class={style.singleStrip} onClick={(e) => e.stopPropagation()}>
                {images.map((src, i) => (
                  <button
                    key={i}
                    type="button"
                    class={`${style.stripThumb} ${i === index ? style.stripThumbActive : ''}`}
                    onClick={() => go(i)}
                    aria-label={`Show photo ${i + 1}`}
                  >
                    <img src={src} alt="" loading="lazy" />
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default PhotoAlbum;
