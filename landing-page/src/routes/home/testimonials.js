import style from './style.module.scss';

const testimonials = [
  {
    quote: "The gorilla trekking experience organized through CitePlus was absolutely life-changing. The guides were professional, the planning was flawless, and Rwanda's beauty left me speechless.",
    name: 'Robert Wilson',
    country: 'United States',
    avatar: 'RW',
    rating: 5,
  },
  {
    quote: "Lake Kivu was more beautiful than anything I'd ever imagined. The sunset boat cruise, the kayaking, the incredible food — CitePlus made every moment perfect.",
    name: 'Maria Garcia',
    country: 'Spain',
    avatar: 'MG',
    rating: 5,
  },
  {
    quote: "As a photographer, Rwanda is a dream destination. CitePlus connected me with local planners who knew exactly where to find the most stunning views and wildlife encounters.",
    name: 'James Nakamura',
    country: 'Japan',
    avatar: 'JN',
    rating: 5,
  },
];

const Testimonials = () => {
  return (
    <section class={style.testimonialSection}>
      <div>
        <h2>Traveler Experiences</h2>
        <p>Real stories from adventurers who discovered Rwanda through CitePlus</p>
        <div class={style.testimonialContainer}>
          {testimonials.map((t) => (
            <div key={t.name} class={style.cardBox}>
              <div class={style.testimonialCardBack} />
              <div class={style.testimonialCard}>
                <div class={style.quote}><h1>"</h1></div>
                <p>{t.quote}</p>
                <div class={style.testimonialRating}>
                  {'⭐'.repeat(t.rating)}
                </div>
                <div class={style.testimonialAvatar}>
                  <span>{t.avatar}</span>
                </div>
                <h4>{t.name}</h4>
                <span class={style.testimonialCountry}>{t.country}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
