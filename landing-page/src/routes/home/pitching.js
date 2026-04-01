import { route } from 'preact-router';
import style from './style.module.scss';

const Pitching = () => {
  return (
    <section class={style.pitchSection}>
      <div class={style.pitchContainer}>
        <div
          class={style.pitchBack}
          style={{ backgroundImage: 'url("https://images.pexels.com/photos/1695052/pexels-photo-1695052.jpeg?auto=compress&cs=tinysrgb&w=1200")' }}
        />
        <div class={style.pitchInfo}>
          <span class={style.pitchTag}>Visit Rwanda</span>
          <h1>Plan Your Perfect Rwandan Adventure</h1>
          <p>
            Whether you're seeking mountain gorillas, pristine lakes, vibrant city life, or authentic cultural experiences —
            CitePlus connects you with expert local planners who bring Rwanda to life.
          </p>
          <div class={style.pitchActions}>
            <button onClick={() => route('/itinerary')} class={style.primaryBtn}>
              Browse Itineraries
            </button>
            <button onClick={() => route('/register')} class={style.secondaryBtn}>
              Join Free
            </button>
          </div>
          <div class={style.pitchStats}>
            <div class={style.pitchStat}>
              <strong>50+</strong>
              <span>Itineraries</span>
            </div>
            <div class={style.pitchStat}>
              <strong>1,200+</strong>
              <span>Happy Travelers</span>
            </div>
            <div class={style.pitchStat}>
              <strong>Expert</strong>
              <span>Local Guides</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Pitching;
