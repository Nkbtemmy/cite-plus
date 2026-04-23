import { useEffect, useState } from 'preact/hooks';
import { Camera, ChevronLeft, ChevronRight, Maximize2 } from 'lucide-react';
import ImageCarousel from '../imageCarousel';
import PhotoAlbum from '../photoAlbum';
import style from './style.module.scss';

/**
 * HeroGallery — travel-grade image hero.
 *
 * - Desktop with 5+ photos: 1 large + 4 tile mosaic, "Show all photos" CTA
 * - Desktop with 2-4 photos: simple grid (1 large + side stack)
 * - Mobile (or 1 photo): falls back to swipeable ImageCarousel
 *
 * Tapping any tile opens the fullscreen PhotoAlbum starting at that index.
 */
const HeroGallery = ({ images = [], alt = 'Image', fallback }) => {
  const list = (images && images.length ? images : fallback ? [fallback] : []).filter(Boolean);
  const total = list.length;

  const [albumOpen, setAlbumOpen] = useState(false);
  const [albumStartIndex, setAlbumStartIndex] = useState(0);
  const [isMobile, setIsMobile] = useState(typeof window !== 'undefined' && window.innerWidth < 768);

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const openAlbum = (i = 0) => {
    setAlbumStartIndex(i);
    setAlbumOpen(true);
  };

  if (total === 0) return null;

  // Mobile or single photo — keep the existing swipe carousel UX
  if (isMobile || total === 1) {
    return (
      <>
        <div class={style.mobileWrap}>
          <ImageCarousel images={list} alt={alt} fallback={fallback} />
          {total > 1 && (
            <button
              type="button"
              class={style.mobileAlbumBtn}
              onClick={() => openAlbum(0)}
              aria-label={`See all ${total} photos`}
            >
              <Camera size={14} /> See all {total} photos
            </button>
          )}
        </div>
        {albumOpen && (
          <PhotoAlbum
            images={list}
            alt={alt}
            startIndex={albumStartIndex}
            onClose={() => setAlbumOpen(false)}
          />
        )}
      </>
    );
  }

  // Desktop: mosaic
  // Layout: left 1 large photo, right grid of up to 4 tiles
  const tiles = list.slice(1, 5); // tiles after the hero
  const overflowCount = Math.max(0, total - 5);

  return (
    <>
      <div class={style.mosaic} data-tiles={tiles.length}>
        <button
          type="button"
          class={`${style.mosaicTile} ${style.heroTile}`}
          onClick={() => openAlbum(0)}
          aria-label={`Open photo album, image 1 of ${total}`}
        >
          <img src={list[0]} alt={`${alt} 1`} loading="eager" />
        </button>

        {tiles.map((src, i) => {
          const realIndex = i + 1;
          const isLastTile = i === tiles.length - 1;
          const showOverlay = isLastTile && overflowCount > 0;
          return (
            <button
              key={realIndex}
              type="button"
              class={style.mosaicTile}
              onClick={() => openAlbum(realIndex)}
              aria-label={`Open photo album, image ${realIndex + 1} of ${total}`}
            >
              <img src={src} alt={`${alt} ${realIndex + 1}`} loading="lazy" />
              {showOverlay && (
                <span class={style.overflowBadge}>+{overflowCount}</span>
              )}
            </button>
          );
        })}

        {/* Show-all photos CTA */}
        <button
          type="button"
          class={style.showAllBtn}
          onClick={() => openAlbum(0)}
          aria-label={`Show all ${total} photos`}
        >
          <Camera size={15} />
          <span>Show all {total} photos</span>
        </button>

        {/* Tiny prev/next on the hero — quickly cycle through the first photo */}
        {total > 1 && (
          <>
            <button
              type="button"
              class={`${style.heroNavBtn} ${style.heroPrev}`}
              onClick={() => openAlbum(total - 1)}
              aria-label="View previous photo in album"
            >
              <ChevronLeft size={20} />
            </button>
            <button
              type="button"
              class={`${style.heroNavBtn} ${style.heroNext}`}
              onClick={() => openAlbum(1)}
              aria-label="View next photo in album"
            >
              <ChevronRight size={20} />
            </button>
          </>
        )}

        <button
          type="button"
          class={style.expandBtn}
          onClick={() => openAlbum(0)}
          aria-label="Open fullscreen viewer"
          title="Fullscreen"
        >
          <Maximize2 size={15} />
        </button>
      </div>

      {albumOpen && (
        <PhotoAlbum
          images={list}
          alt={alt}
          startIndex={albumStartIndex}
          onClose={() => setAlbumOpen(false)}
        />
      )}
    </>
  );
};

export default HeroGallery;
