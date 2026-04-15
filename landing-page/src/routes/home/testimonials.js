import { useState } from 'preact/hooks';
import style from './style.module.scss';

const testimonials = [
  {
    quote: "The gorilla trekking experience organized through CitePlus was absolutely life-changing. The guides were professional, the planning was flawless, and Rwanda's beauty left me speechless.",
    name: 'Robert Wilson',
    trip: 'Gorilla Trek · 5 days',
    country: 'United States',
    initials: 'RW',
    color: '#12a6a6',
  },
  {
    quote: "Lake Kivu was more beautiful than anything I'd ever imagined. The sunset boat cruise, the kayaking, the incredible food — CitePlus made every moment perfect.",
    name: 'Maria Garcia',
    trip: 'Lake Kivu Escape · 3 days',
    country: 'Spain',
    initials: 'MG',
    color: '#f08700',
  },
  {
    quote: "As a photographer, Rwanda is a dream destination. CitePlus connected me with local planners who knew exactly where to find the most stunning views and wildlife encounters.",
    name: 'James Nakamura',
    trip: 'Photo Safari · 7 days',
    country: 'Japan',
    initials: 'JN',
    color: '#6b4c8e',
  },
];

const Testimonials = () => {
  const [active, setActive] = useState(0);

  return (
    <section class={style.tSection}>
      <div class={style.tInner}>
        <div class={style.tHeader}>
          <span class={style.tTag}>Traveler stories</span>
          <h2>Experiences that <em>speak</em> for themselves</h2>
        </div>

        {/* Cards */}
        <div class={style.tGrid}>
          {testimonials.map((t, i) => (
            <div
              key={t.name}
              class={`${style.tCard} ${i === active ? style.tCardActive : ''}`}
              onClick={() => setActive(i)}
            >
              <div class={style.tCardQuote}>
                <svg width="24" height="18" viewBox="0 0 24 18" fill="none">
                  <path d="M5.6 18C3.9 18 2.5 17.4 1.4 16.1C0.5 14.9 0 13.3 0 11.4C0 8.9 0.7 6.7 2.2 4.7C3.6 2.7 5.8 1.2 8.6 0.2L9.6 1.8C7.6 2.7 6.1 3.9 5.2 5.3C4.3 6.7 3.8 8.2 3.8 9.8C4.2 9.5 4.8 9.4 5.5 9.4C6.7 9.4 7.7 9.8 8.5 10.7C9.3 11.5 9.7 12.6 9.7 13.8C9.7 15 9.3 16.1 8.4 16.9C7.5 17.6 6.6 18 5.6 18ZM19.2 18C17.5 18 16.1 17.4 15 16.1C14.1 14.9 13.6 13.3 13.6 11.4C13.6 8.9 14.3 6.7 15.8 4.7C17.2 2.7 19.4 1.2 22.2 0.2L23.2 1.8C21.2 2.7 19.7 3.9 18.8 5.3C17.9 6.7 17.4 8.2 17.4 9.8C17.8 9.5 18.4 9.4 19.1 9.4C20.3 9.4 21.3 9.8 22.1 10.7C22.9 11.5 23.3 12.6 23.3 13.8C23.3 15 22.9 16.1 22 16.9C21.1 17.6 20.2 18 19.2 18Z" fill="currentColor"/>
                </svg>
              </div>
              <p class={style.tCardText}>{t.quote}</p>
              <div class={style.tCardFooter}>
                <div class={style.tAvatar} style={{ background: t.color }}>
                  {t.initials}
                </div>
                <div class={style.tCardMeta}>
                  <strong>{t.name}</strong>
                  <span>{t.trip} · {t.country}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Dots */}
        <div class={style.tDots}>
          {testimonials.map((_, i) => (
            <button
              key={i}
              class={`${style.tDot} ${i === active ? style.tDotActive : ''}`}
              onClick={() => setActive(i)}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
