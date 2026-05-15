import { route } from 'preact-router';
import style from './style.module.scss';
import { exploreTiles as categories } from '../../data/visitRwandaImages';

const Explore = () => {
  return (
    <section class={style.exploreSection}>
      <div class={style.patternHolderOne}>
        <img src="../../assets/icons/pattern1.png" alt="" />
      </div>
      <div class={style.exploreContent}>
        <h2>Explore Rwanda</h2>
        <p>The Land of a Thousand Hills awaits — from misty mountain gorillas to crystal-clear lakes and vibrant city life.</p>
        <div class={style.exploreCards}>
          {categories.map((cat) => (
            <div
              key={cat.label}
              class={style.exploreCard}
              onClick={() => route(`/itinerary?location=${cat.query}`)}
              style={{ cursor: 'pointer' }}
            >
              <div class={style.exploreCardImage}>
                <img alt={cat.label} src={cat.image} loading="lazy" />
                <div class={style.cardOverlay}>
                  <span class={style.categoryIcon}>{cat.icon}</span>
                </div>
              </div>
              <p>{cat.label}</p>
            </div>
          ))}
        </div>
        <button class={style.exploreAllBtn} onClick={() => route('/itinerary')}>
          View All Itineraries →
        </button>
      </div>
      <div class={style.patternHolderTwo}>
        <img src="../../assets/icons/pattern1.png" alt="" />
      </div>
    </section>
  );
};

export default Explore;
