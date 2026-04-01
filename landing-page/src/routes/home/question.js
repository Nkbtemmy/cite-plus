import style from './style.module.scss';

const FAQS = [
  {
    id: 'faq1',
    q: 'What is CitePlus and how does it work?',
    a: 'CitePlus is Rwanda\'s tourism platform connecting travelers with expert local planners. Browse curated itineraries, book directly through the platform, and enjoy a fully guided experience — from gorilla trekking in Volcanoes National Park to lakeside retreats on Lake Kivu.',
  },
  {
    id: 'faq2',
    q: 'How do I book an itinerary?',
    a: 'Create a free account, browse our itineraries, and click "Book Now" on any listing. You\'ll select your travel dates and number of participants, then confirm your booking. Your assigned planner will reach out within 24 hours to finalize the details.',
  },
  {
    id: 'faq3',
    q: 'Are the planners vetted and approved?',
    a: 'Yes. Every planner on CitePlus goes through a manual review process by our admin team. We verify their professional experience, language skills, regional expertise, and motivation before approving their profile. You can trust every planner listed on our platform.',
  },
  {
    id: 'faq4',
    q: 'Do I need a visa to visit Rwanda?',
    a: 'Citizens of most African Union countries can enter Rwanda visa-free. Travelers from other countries can obtain a visa on arrival or apply online through the Rwanda e-visa portal. We recommend checking the latest entry requirements at migration.gov.rw before your trip.',
  },
  {
    id: 'faq5',
    q: 'What is the best time to visit Rwanda?',
    a: 'Rwanda is a year-round destination. The dry seasons (June–September and December–February) are ideal for gorilla trekking and wildlife safaris. The rainy seasons (March–May and October–November) bring lush green landscapes and are perfect for birdwatching and photography.',
  },
  {
    id: 'faq6',
    q: 'How do I become a planner on CitePlus?',
    a: 'Click "Become a Planner" on the homepage, create an account, and complete the application form with your professional bio, specializations, languages, and regions of operation. Our team reviews applications within 3–5 business days. Once approved, you can publish your own itineraries and accept bookings.',
  },
];

const QuestionAndAns = () => (
  <section class={style.questionSection}>
    <div class={style.questionContainer}>
      <div>
        <h2>Frequently Asked Questions</h2>
        <p class={style.questionSubtitle}>Everything you need to know before you travel.</p>
      </div>
      <div class={style.questions}>
        {FAQS.map(({ id, q, a }) => (
          <div key={id} class={style.questionCard}>
            <div class={style.tab}>
              <input type="checkbox" id={id} />
              <label class={style.tabLabel} for={id}>{q}</label>
              <div class={style.tabContent}>{a}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  </section>
);

export default QuestionAndAns;
