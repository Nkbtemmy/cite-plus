import { route } from 'preact-router';
import style from './style.module.scss';
import { useState } from 'preact/hooks';
import Explore from './explore';
import Testimonials from './testimonials';
import Pitching from './pitching';
import Experience from './experience';
import QuestionAndAns from './question';

const Home = () => {
  const [isVideoOpen, setVideoOpen] = useState(false);

  return (
    <div class={style.home}>
      <section class={style.heroSection}>
        <div class={style.artwork}>
          <img
            alt="Rwanda Mountain Gorillas"
            src="https://www.visitrwanda.com/wp-content/uploads/fly-images/1544/Visit-Rwanda-Kwita-Izina-Baby-Gorilla-3-1920x1280.jpg?auto=compress&cs=tinysrgb&w=1200"
          />
          <div class={style.heroGradient} />
        </div>
        <div class={style.heroMessage}>
          <span class={style.heroTag}>🌍 Image Rwanda | CitePlus</span>
          <h1>
            Discover the Land of<br />
            a Thousand Hills
          </h1>
          <p class={style.heroSubtitle}>
            Extraordinary itineraries crafted by expert local planners. From mountain gorillas to pristine lakes — Rwanda awaits you.
          </p>
          <div class={style.callToAction}>
            <button class={style.joinButton} onClick={() => route('/itinerary')}>
              Explore Itineraries
            </button>
            <button class={style.secondaryBtn} onClick={() => route('/become-planner')}>
              Become a Planner
            </button>
            <button class={style.whyButton} onClick={() => setVideoOpen(true)}>
              <img src="../../assets/icons/play_circle.png" alt="Play" />
              Watch Rwanda
            </button>
          </div>
          <div class={style.heroStats}>
            <div class={style.heroStat}>
              <strong>4+</strong><span>Unique Itineraries</span>
            </div>
            <div class={style.heroStat}>
              <strong>Expert</strong><span>Local Planners</span>
            </div>
            <div class={style.heroStat}>
              <strong>100%</strong><span>Authentic Rwanda</span>
            </div>
          </div>
        </div>
        <div class={style.heroZigzag} aria-hidden="true" />
      </section>

      <Explore />
      <Testimonials />
      <Pitching />
      <Experience />
      <QuestionAndAns />

      {isVideoOpen && (
        <div class={style.videoOverlay} onClick={() => setVideoOpen(false)}>
          <div class={style.videoContainer} onClick={e => e.stopPropagation()}>
            <button class={style.videoClose} onClick={() => setVideoOpen(false)}>✕</button>
            <iframe
              width="100%"
              height="100%"
              src="https://www.youtube.com/embed/u1Vxs1-D7Tc?autoplay=1&controls=1"
              title="Visit Rwanda"
              frameborder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowfullscreen
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default Home;
