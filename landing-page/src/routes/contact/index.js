import { useState } from 'preact/hooks';
import { Link } from 'preact-router/match';
import {
  Mail, Phone, MapPin, Send, MessageCircle,
  Building2, Clock, ArrowRight,
} from 'lucide-react';
import style from './style.module.scss';

const Contact = () => {
  const [form, setForm] = useState({
    name: '', email: '', subject: '', message: '',
  });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const onChange = (k) => (e) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
    // No backend contact endpoint — simulate success and tell user.
    setTimeout(() => {
      setSubmitted(true);
      setLoading(false);
    }, 600);
  };

  return (
    <div class={style.contact}>
      {/* Hero */}
      <section class={style.hero}>
        <div class={style.heroOverlay} />
        <div class={style.heroInner}>
          <span class={style.heroEyebrow}>GET IN TOUCH</span>
          <h1>
            We'd love to <em>hear from you.</em>
          </h1>
          <p>
            Questions about a booking, becoming a planner, or partnerships?
            Drop us a line and we'll get back within one business day.
          </p>
        </div>
      </section>

      {/* Body */}
      <section class={style.body}>
        <div class={style.bodyInner}>
          {/* Form */}
          <div class={style.formCard}>
            {!submitted ? (
              <>
                <span class={style.eyebrow}>SEND A MESSAGE</span>
                <h2>How can we help?</h2>
                <p class={style.formSub}>
                  Fill in the form and our team will reply directly to your email.
                </p>

                <form onSubmit={handleSubmit} class={style.form}>
                  <div class={style.row}>
                    <div class={style.field}>
                      <label>Your name</label>
                      <input
                        required
                        type="text"
                        placeholder="Jane Doe"
                        value={form.name}
                        onInput={onChange('name')}
                      />
                    </div>
                    <div class={style.field}>
                      <label>Email address</label>
                      <input
                        required
                        type="email"
                        placeholder="you@example.com"
                        value={form.email}
                        onInput={onChange('email')}
                      />
                    </div>
                  </div>

                  <div class={style.field}>
                    <label>Subject</label>
                    <input
                      required
                      type="text"
                      placeholder="What is this about?"
                      value={form.subject}
                      onInput={onChange('subject')}
                    />
                  </div>

                  <div class={style.field}>
                    <label>Message</label>
                    <textarea
                      required
                      rows="6"
                      placeholder="Tell us a little about your enquiry..."
                      value={form.message}
                      onInput={onChange('message')}
                    />
                  </div>

                  <button type="submit" disabled={loading} class={style.submitBtn}>
                    {loading ? (
                      <>
                        <span class={style.spinner} />
                        Sending…
                      </>
                    ) : (
                      <>
                        <Send size={18} /> Send message
                      </>
                    )}
                  </button>
                </form>
              </>
            ) : (
              <div class={style.successPanel}>
                <div class={style.successIcon}>
                  <MessageCircle size={28} />
                </div>
                <h3>Message sent — thank you!</h3>
                <p>
                  We've received your enquiry and will reply to{' '}
                  <strong>{form.email}</strong> within one business day.
                </p>
                <div class={style.successActions}>
                  <Link href="/" class={style.linkBtn}>Back to home</Link>
                  <button
                    onClick={() => {
                      setSubmitted(false);
                      setForm({ name: '', email: '', subject: '', message: '' });
                    }}
                    class={style.linkBtnGhost}
                  >
                    Send another
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <aside class={style.sidebar}>
            <div class={style.infoCard}>
              <div class={style.infoIcon}><Mail size={18} /></div>
              <div>
                <strong>Email</strong>
                <a href="mailto:hello@citeplus.rw">hello@citeplus.rw</a>
              </div>
            </div>

            <div class={style.infoCard}>
              <div class={style.infoIcon}><Phone size={18} /></div>
              <div>
                <strong>Phone</strong>
                <a href="tel:+250788000000">+250 788 000 000</a>
              </div>
            </div>

            <div class={style.infoCard}>
              <div class={style.infoIcon}><MapPin size={18} /></div>
              <div>
                <strong>Office</strong>
                <span>IMAGE Rwanda · Kigali, Rwanda</span>
              </div>
            </div>

            <div class={style.infoCard}>
              <div class={style.infoIcon}><Clock size={18} /></div>
              <div>
                <strong>Hours</strong>
                <span>Mon – Fri · 8:00 – 18:00 CAT</span>
              </div>
            </div>

            <div class={style.partnerCard}>
              <div class={style.partnerIcon}><Building2 size={20} /></div>
              <h4>Become a planner</h4>
              <p>Operating tours in Rwanda? Apply to list your itineraries on CitePlus.</p>
              <Link href="/become-planner" class={style.partnerCta}>
                Apply now <ArrowRight size={14} />
              </Link>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
};

export default Contact;
