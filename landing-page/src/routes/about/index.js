import { Link } from 'preact-router/match';
import { route } from 'preact-router';
import style from './style.module.scss';
import {
  Heart, Mountain, Users, Award, Globe2, Target, Compass, ShieldCheck,
} from 'lucide-react';

const About = () => {
  return (
    <div class={style.about}>
      {/* ── Hero ── */}
      <section class={style.hero}>
        <div class={style.heroOverlay} />
        <div class={style.heroInner}>
          <span class={style.heroEyebrow}>ABOUT US</span>
          <h1>
            Showcasing Rwanda<br />
            <em>to the world.</em>
          </h1>
          <p class={style.heroLede}>
            CitePlus is an IMAGE Rwanda product built to make discovering and booking
            authentic Rwandan experiences as effortless as the country is beautiful.
          </p>
        </div>
      </section>

      {/* ── Mission & values ── */}
      <section class={style.mission}>
        <div class={style.sectionInner}>
          <div class={style.missionGrid}>
            <div class={style.missionCopy}>
              <span class={style.eyebrow}>OUR MISSION</span>
              <h2>Connect travellers with the soul of Rwanda.</h2>
              <p>
                We work hand-in-hand with local planners, communities, and the Rwanda
                Development Board to surface the best of what Rwanda has to offer —
                from gorilla trekking and lakeside escapes to coffee plantations and
                vibrant city culture.
              </p>
              <p>
                Every itinerary is designed to be authentic, sustainable, and to
                directly benefit the communities you visit.
              </p>
              <button class={style.primaryBtn} onClick={() => route('/itinerary')}>
                Explore itineraries →
              </button>
            </div>

            <div class={style.missionStats}>
              <div>
                <strong>4+</strong>
                <span>Curated itineraries</span>
              </div>
              <div>
                <strong>100%</strong>
                <span>Local planners</span>
              </div>
              <div>
                <strong>5★</strong>
                <span>Average rating</span>
              </div>
              <div>
                <strong>1000+</strong>
                <span>Happy travellers</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Values ── */}
      <section class={style.values}>
        <div class={style.sectionInner}>
          <span class={style.eyebrow}>WHAT WE BELIEVE</span>
          <h2 class={style.sectionTitle}>Tourism that gives back.</h2>

          <div class={style.valuesGrid}>
            {[
              { icon: <Heart size={22} />, title: 'Authentic experiences', body: 'No mass-market tours. Every itinerary is co-designed with locals who know their land best.' },
              { icon: <Mountain size={22} />, title: 'Conservation first', body: 'Our gorilla and Akagera partners reinvest a share of every booking in conservation.' },
              { icon: <Users size={22} />, title: 'Community-owned', body: 'We pay planners directly and fairly — your money reaches the people you meet.' },
              { icon: <Award size={22} />, title: 'Quality, always', body: 'Every planner is vetted by IMAGE Rwanda and rated by past travellers.' },
              { icon: <Globe2 size={22} />, title: 'Open to the world', body: 'A platform built for both first-time visitors and returning Rwanda lovers.' },
              { icon: <ShieldCheck size={22} />, title: 'Trusted bookings', body: 'Secure payments, clear cancellation terms, and 24/7 traveller support.' },
            ].map((v) => (
              <div key={v.title} class={style.valueCard}>
                <div class={style.valueIcon}>{v.icon}</div>
                <h3>{v.title}</h3>
                <p>{v.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Story ── */}
      <section class={style.story}>
        <div class={style.sectionInner}>
          <div class={style.storyGrid}>
            <div class={style.storyImage}>
              <img
                src="https://images.unsplash.com/photo-1571406384350-32547b4d51c0?auto=format&fit=crop&w=900&q=70"
                alt="Rwanda landscape"
              />
            </div>
            <div class={style.storyCopy}>
              <span class={style.eyebrow}>OUR STORY</span>
              <h2>Built in Kigali, for the world.</h2>
              <p>
                IMAGE Rwanda has been documenting Rwandan culture and tourism for over
                a decade. CitePlus grew out of a simple realisation: travellers wanted
                a single place to discover, plan, and book the country we love — and
                local planners deserved a tool that put them at the centre.
              </p>
              <p>
                Today, CitePlus is the easiest way to plan a trip to Rwanda — and the
                fairest way to share its beauty with the world.
              </p>

              <div class={style.storyTags}>
                <span><Compass size={14} /> Built in Kigali</span>
                <span><Target size={14} /> Backed by IMAGE Rwanda</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section class={style.cta}>
        <div class={style.ctaInner}>
          <h2>Ready to discover Rwanda?</h2>
          <p>Browse curated itineraries or talk to our team about a custom experience.</p>
          <div class={style.ctaActions}>
            <button class={style.primaryBtn} onClick={() => route('/itinerary')}>
              Explore itineraries
            </button>
            <Link href="/contact" class={style.ghostBtn}>Contact us</Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default About;
