import { route } from 'preact-router';
import style from './style.module.scss';

const categories = [
  {
    label: 'Gorilla Trekking',
    image: 'https://images.pexels.com/photos/1695052/pexels-photo-1695052.jpeg?auto=compress&cs=tinysrgb&w=400',
    query: 'gorilla',
    icon: '🦍',
  },
  {
    label: 'Lake Adventures',
    image: 'https://images.pexels.com/photos/417074/pexels-photo-417074.jpeg?auto=compress&cs=tinysrgb&w=400',
    query: 'lake',
    icon: '🚣',
  },
  {
    label: 'City Discovery',
    image: 'https://images.pexels.com/photos/1105766/pexels-photo-1105766.jpeg?auto=compress&cs=tinysrgb&w=400',
    query: 'kigali',
    icon: '🏙️',
  },
  {
    label: 'Coffee Culture',
    image: 'https://images.pexels.com/photos/1695777/pexels-photo-1695777.jpeg?auto=compress&cs=tinysrgb&w=400',
    query: 'coffee',
    icon: '☕',
  },
];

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
