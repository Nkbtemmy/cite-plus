import { useState } from 'preact/hooks';
import { route } from 'preact-router';
import { useAuth } from '../context/AuthContext';
import { plannerAPI } from '../../api';
import style from './style.module.scss';

const SPECIALIZATIONS = [
  'Gorilla Trekking', 'Wildlife Safari', 'Cultural Tours', 'Eco Tourism',
  'Adventure Sports', 'Lake & Water Activities', 'City Tours', 'Agritourism',
  'Photography Tours', 'Honeymoon & Romance', 'Family Trips', 'Historical Tours',
];

const LANGUAGES = [
  'English', 'French', 'Kinyarwanda', 'Swahili',
  'German', 'Spanish', 'Portuguese', 'Mandarin', 'Arabic',
];

const REGIONS = [
  'Kigali', 'Volcanoes National Park', 'Nyungwe Forest', 'Akagera National Park',
  'Lake Kivu (Karongi)', 'Lake Kivu (Rubavu)', 'Musanze', 'Huye (Butare)',
  'Eastern Province', 'Southern Province', 'Northern Province', 'Western Province',
];

const CheckGroup = ({ options, selected, onChange }) => (
  <div class={style.checkGrid}>
    {options.map(opt => (
      <label key={opt} class={[style.checkItem, selected.includes(opt) ? style.checked : ''].join(' ')}>
        <input
          type="checkbox"
          value={opt}
          checked={selected.includes(opt)}
          onChange={e => {
            if (e.target.checked) onChange([...selected, opt]);
            else onChange(selected.filter(s => s !== opt));
          }}
        />
        <span>{opt}</span>
      </label>
    ))}
  </div>
);

const BecomePlanner = () => {
  const { currentUser, isAuthenticated } = useAuth();

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    bio: '',
    yearsExperience: '',
    specializations: [],
    languages: [],
    regionsOfOperation: [],
    companyName: '',
    phone: '',
    portfolioUrl: '',
    websiteUrl: '',
    linkedinUrl: '',
    motivationLetter: '',
  });

  const set = field => e => setForm(f => ({ ...f, [field]: e.target.value }));
  const setArr = field => val => setForm(f => ({ ...f, [field]: val }));

  const canNext1 = form.bio.trim().length >= 50 && form.yearsExperience !== '' && form.specializations.length > 0;
  const canNext2 = form.languages.length > 0 && form.regionsOfOperation.length > 0;
  const canSubmit = form.motivationLetter.trim().length >= 100;

  const handleSubmit = async e => {
    e.preventDefault();
    if (!isAuthenticated) { localStorage.setItem('citeplus_redirect', '/become-planner'); route('/login'); return; }
    setError('');
    setLoading(true);
    try {
      await plannerAPI.submitApplication({
        bio: form.bio.trim(),
        yearsExperience: parseInt(form.yearsExperience, 10),
        specializations: form.specializations,
        languages: form.languages,
        regionsOfOperation: form.regionsOfOperation,
        motivationLetter: form.motivationLetter.trim(),
        phone: form.phone.trim() || null,
        portfolioUrl: form.portfolioUrl.trim() || null,
        websiteUrl: form.websiteUrl.trim() || null,
        linkedinUrl: form.linkedinUrl.trim() || null,
        companyName: form.companyName.trim() || null,
      });
      setSuccess(true);
    } catch (err) {
      setError(err.response?.data?.error || 'Submission failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div class={style.page}>
        <div class={style.successWrap}>
          <div class={style.successIcon}>✓</div>
          <h2>Application Submitted!</h2>
          <p>
            Thank you{currentUser ? `, ${currentUser.firstName}` : ''}! Your application is under review.
            Our team will respond within 3–5 business days.
          </p>
          <button class={style.primaryBtn} onClick={() => route('/')}>Back to Home</button>
        </div>
      </div>
    );
  }

  const STEPS = ['Your Profile', 'Expertise', 'Online Presence', 'Motivation'];

  return (
    <div class={style.page}>
      {/* Hero */}
      <div class={style.hero}>
        <img
          src="https://imgs.search.brave.com/7rjSP8rhcU3XKTGTiPOG52PRJ1DaSxZ8nESwGM9HHx0/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly9pYmVy/ZXJ5YWJpZ29nd2Uu/Y29tL3N0b3JhZ2Uv/aG9tZV9pbWFnZXMv/WDZ1QklqdFNoN1Jp/ZlVhU1FWZ0doc3VX/Y0NUUDFxLW1ldGFT/MFZXVXpVME5qVXVh/bkJuLS5qcGc?auto=compress&cs=tinysrgb&w=1400"
          alt="Rwanda mountains"
          class={style.heroBg}
        />
        <div class={style.heroOverlay} />
        <div class={style.heroText}>
          <span class={style.heroTag}>CitePlus Rwanda</span>
          <h1>Become a Planner</h1>
          <p>Share your passion for Rwanda and craft extraordinary journeys for travelers worldwide.</p>
        </div>
      </div>

      <div class={style.container}>

        {/* Stepper */}
        <div class={style.stepper}>
          {STEPS.map((label, i) => (
            <div key={label} class={[
              style.stepItem,
              step === i + 1 ? style.active : '',
              step > i + 1 ? style.done : '',
            ].join(' ')}>
              <div class={style.stepCircle}>{step > i + 1 ? '✓' : i + 1}</div>
              <span class={style.stepLabel}>{label}</span>
              {i < STEPS.length - 1 && <div class={style.stepLine} />}
            </div>
          ))}
        </div>

        {!isAuthenticated && (
          <div class={style.authNotice}>
            You need to{' '}
            <a onClick={() => { localStorage.setItem('citeplus_redirect', '/become-planner'); route('/login'); }}>sign in</a> or{' '}
            <a onClick={() => { localStorage.setItem('citeplus_redirect', '/become-planner'); route('/register'); }}>create an account</a>{' '}
            to submit an application.
          </div>
        )}

        <form onSubmit={handleSubmit} class={style.card}>

          {/* ─── Step 1: Profile ─── */}
          {step === 1 && (
            <div class={style.stepBody}>
              <h3>Tell us about yourself</h3>

              <div class={style.field}>
                <label>Professional Bio <span class={style.req}>*</span></label>
                <small>Minimum 50 characters — describe your background and what makes you unique.</small>
                <textarea
                  rows={5}
                  placeholder="I am a passionate guide with deep knowledge of Rwanda's national parks..."
                  value={form.bio}
                  onInput={set('bio')}
                  required
                />
                <span class={style.count}>{form.bio.length} chars</span>
              </div>

              <div class={style.row}>
                <div class={style.field}>
                  <label>Years of Experience <span class={style.req}>*</span></label>
                  <input
                    type="number"
                    min="0"
                    max="50"
                    placeholder="e.g. 5"
                    value={form.yearsExperience}
                    onInput={set('yearsExperience')}
                    required
                  />
                </div>
                <div class={style.field}>
                  <label>Company / Organisation</label>
                  <input
                    type="text"
                    placeholder="Rwanda Adventures Ltd (optional)"
                    value={form.companyName}
                    onInput={set('companyName')}
                  />
                </div>
              </div>

              <div class={style.field}>
                <label>Phone Number</label>
                <input
                  type="tel"
                  placeholder="+250 7XX XXX XXX (optional)"
                  value={form.phone}
                  onInput={set('phone')}
                />
              </div>

              <div class={style.field}>
                <label>Specializations <span class={style.req}>*</span></label>
                <small>Select all areas where you have expertise.</small>
                <CheckGroup
                  options={SPECIALIZATIONS}
                  selected={form.specializations}
                  onChange={setArr('specializations')}
                />
              </div>

              <div class={style.nav}>
                <span />
                <button type="button" class={style.primaryBtn} disabled={!canNext1} onClick={() => setStep(2)}>
                  Continue →
                </button>
              </div>
            </div>
          )}

          {/* ─── Step 2: Expertise ─── */}
          {step === 2 && (
            <div class={style.stepBody}>
              <h3>Languages & Regions</h3>

              <div class={style.field}>
                <label>Languages you guide in <span class={style.req}>*</span></label>
                <CheckGroup
                  options={LANGUAGES}
                  selected={form.languages}
                  onChange={setArr('languages')}
                />
              </div>

              <div class={style.field}>
                <label>Regions of Operation <span class={style.req}>*</span></label>
                <CheckGroup
                  options={REGIONS}
                  selected={form.regionsOfOperation}
                  onChange={setArr('regionsOfOperation')}
                />
              </div>

              <div class={style.nav}>
                <button type="button" class={style.ghostBtn} onClick={() => setStep(1)}>← Back</button>
                <button type="button" class={style.primaryBtn} disabled={!canNext2} onClick={() => setStep(3)}>
                  Continue →
                </button>
              </div>
            </div>
          )}

          {/* ─── Step 3: Links ─── */}
          {step === 3 && (
            <div class={style.stepBody}>
              <h3>Online Presence</h3>
              <p class={style.stepDesc}>Help travelers discover your work (all optional).</p>

              <div class={style.field}>
                <label>Portfolio URL</label>
                <input type="url" placeholder="https://yourportfolio.com" value={form.portfolioUrl} onInput={set('portfolioUrl')} />
              </div>
              <div class={style.field}>
                <label>Website URL</label>
                <input type="url" placeholder="https://yourwebsite.com" value={form.websiteUrl} onInput={set('websiteUrl')} />
              </div>
              <div class={style.field}>
                <label>LinkedIn URL</label>
                <input type="url" placeholder="https://linkedin.com/in/yourprofile" value={form.linkedinUrl} onInput={set('linkedinUrl')} />
              </div>

              <div class={style.nav}>
                <button type="button" class={style.ghostBtn} onClick={() => setStep(2)}>← Back</button>
                <button type="button" class={style.primaryBtn} onClick={() => setStep(4)}>
                  Continue →
                </button>
              </div>
            </div>
          )}

          {/* ─── Step 4: Motivation ─── */}
          {step === 4 && (
            <div class={style.stepBody}>
              <h3>Motivation Letter</h3>
              <p class={style.stepDesc}>
                Tell us why you want to be a CitePlus planner and how you'll create exceptional
                experiences for travelers. Minimum 100 characters.
              </p>

              <div class={style.field}>
                <label>Motivation Letter <span class={style.req}>*</span></label>
                <textarea
                  rows={9}
                  placeholder="I want to share the magic of Rwanda with the world. My experience guiding international travelers has taught me..."
                  value={form.motivationLetter}
                  onInput={set('motivationLetter')}
                  required
                />
                <span class={style.count}>{form.motivationLetter.length} chars</span>
              </div>

              {error && <div class={style.errorMsg}>{error}</div>}

              <div class={style.nav}>
                <button type="button" class={style.ghostBtn} onClick={() => setStep(3)}>← Back</button>
                <button
                  type="submit"
                  class={style.primaryBtn}
                  disabled={!canSubmit || loading || !isAuthenticated}
                >
                  {loading ? 'Submitting...' : 'Submit Application'}
                </button>
              </div>
            </div>
          )}

        </form>
      </div>
    </div>
  );
};

export default BecomePlanner;
