import { Link } from 'preact-router/match';
import style from './style.module.scss';
import { useState } from 'preact/hooks';
import { route } from 'preact-router';
import { useAuth } from '../context/AuthContext';
import {
  Eye, EyeOff, ArrowLeft, Mail, Lock, User, Phone,
  Sparkles, ShieldCheck, Globe2, MailCheck, RefreshCw,
} from 'lucide-react';

const Register = () => {
  const { signup, resendVerification } = useAuth();
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // After successful signup, the server may ask the user to verify email.
  const [verificationRequired, setVerificationRequired] = useState(false);
  const [verificationEmail, setVerificationEmail] = useState('');
  const [resendStatus, setResendStatus] = useState(null); // 'sending' | 'sent' | 'error'

  const handleChange = (field) => (e) => {
    setForm(f => ({ ...f, [field]: e.target.value }));
  };

  // Light-weight password strength meter (0–4)
  const strength = (() => {
    const p = form.password;
    if (!p) return 0;
    let s = 0;
    if (p.length >= 8) s++;
    if (/[A-Z]/.test(p) && /[a-z]/.test(p)) s++;
    if (/[0-9]/.test(p)) s++;
    if (/[^A-Za-z0-9]/.test(p)) s++;
    return s;
  })();
  const strengthLabel = ['Too short', 'Weak', 'Okay', 'Strong', 'Excellent'][strength];
  const strengthColor = ['#e2e8f0', '#f87171', '#f59e0b', '#22c55e', '#16a34a'][strength];

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (form.password !== form.confirmPassword) {
      return setError('Passwords do not match.');
    }
    if (form.password.length < 8) {
      return setError('Password must be at least 8 characters.');
    }

    setLoading(true);
    try {
      const data = await signup(form.firstName, form.lastName, form.email, form.password, form.phone);

      // If the server requires email verification, show the "check inbox" panel
      // instead of redirecting. Otherwise redirect into the app.
      if (data?.requiresVerification) {
        setVerificationEmail(form.email);
        setVerificationRequired(true);
        return;
      }

      const redirectTo = localStorage.getItem('citeplus_redirect') || '/';
      localStorage.removeItem('citeplus_redirect');
      route(redirectTo);
    } catch (err) {
      const details = err.response?.data?.details;
      setError(details ? details.join('. ') : (err.response?.data?.error || 'Failed to create account.'));
    } finally {
      setLoading(false);
    }
  }

  async function handleResend() {
    setResendStatus('sending');
    try {
      await resendVerification(verificationEmail);
      setResendStatus('sent');
    } catch (_) {
      setResendStatus('error');
    }
  }

  return (
    <div class={style.authShell}>
      {/* ── Brand panel ── */}
      <aside class={style.brandPanel}>
        <div class={style.brandPanelImage}>
          <img
            src="https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1600&q=70"
            alt="Rwanda views"
          />
          <div class={style.brandPanelGradient} />
        </div>

        <Link href="/" class={style.backHome}>
          <ArrowLeft size={16} />
          <span>Back to home</span>
        </Link>

        <div class={style.brandPanelContent}>
          <Link href="/" class={style.brandLockup}>
            <span class={style.brandMark}>
              <img src="/assets/citeplus.png" alt="" />
            </span>
            <span class={style.brandWordmark}>CitePlus</span>
          </Link>

          <h1 class={style.brandHeadline}>
            Start exploring<br />
            <em>Rwanda your way.</em>
          </h1>
          <p class={style.brandLede}>
            Create a free account to save itineraries, book experiences,
            and connect with expert local planners across Rwanda.
          </p>

          <ul class={style.brandPerks}>
            <li>
              <span class={style.perkIcon}><Sparkles size={16} /></span>
              <span>Personalised itinerary recommendations</span>
            </li>
            <li>
              <span class={style.perkIcon}><Globe2 size={16} /></span>
              <span>Discover hidden gems & lesser-known sites</span>
            </li>
            <li>
              <span class={style.perkIcon}><ShieldCheck size={16} /></span>
              <span>Secure bookings — pay only when confirmed</span>
            </li>
          </ul>
        </div>

        <div class={style.brandFooter}>
          <span>Powered by</span>
          <strong>IMAGE Rwanda</strong>
        </div>
      </aside>

      {/* ── Form panel ── */}
      <main class={style.formPanel}>
        <div class={style.formPanelTopbar}>
          <Link href="/" class={style.backHomeMobile}>
            <ArrowLeft size={16} /> Home
          </Link>
          <span class={style.formPanelHelp}>
            Already have an account? <Link href="/login">Sign in</Link>
          </span>
        </div>

        <div class={style.formCard}>
          {verificationRequired ? (
            <div class={style.verifyPanel}>
              <div class={style.verifyIcon}><MailCheck size={28} /></div>
              <span class={style.formEyebrow}>CHECK YOUR INBOX</span>
              <h2 class={style.formTitle}>Verify your email</h2>
              <p class={style.formSubtitle}>
                We sent a verification link to <strong>{verificationEmail}</strong>.
                Tap it to activate your account. The link is valid for 24&nbsp;hours.
              </p>

              <div class={style.verifyTips}>
                <span>Didn't get the email?</span>
                <ul>
                  <li>Check your spam or promotions folder.</li>
                  <li>Make sure <strong>{verificationEmail}</strong> is correct.</li>
                  <li>Wait a minute — sometimes it takes a moment to arrive.</li>
                </ul>
              </div>

              <button
                type="button"
                class={style.submitBtn}
                onClick={handleResend}
                disabled={resendStatus === 'sending'}
              >
                {resendStatus === 'sending' ? (
                  <><span class={style.spinner} /> Sending…</>
                ) : (
                  <><RefreshCw size={16} /> Resend verification email</>
                )}
              </button>

              {resendStatus === 'sent' && (
                <p class={style.verifySent}>A new verification email is on the way.</p>
              )}
              {resendStatus === 'error' && (
                <p class={style.errorMsg}><span class={style.errorDot} /> Could not send. Try again in a minute.</p>
              )}

              <div class={style.helperRow}>
                <Link href="/login" class={style.altLink}>
                  <ArrowLeft size={14} /> Back to sign in
                </Link>
                <Link href="/" class={style.altLinkRight}>
                  Go home →
                </Link>
              </div>
            </div>
          ) : (
          <>
          <span class={style.formEyebrow}>CREATE ACCOUNT</span>
          <h2 class={style.formTitle}>Join CitePlus</h2>
          <p class={style.formSubtitle}>
            Plan, book, and discover Rwanda — all in one place.
          </p>

          <form onSubmit={handleSubmit} class={style.form}>
            <div class={style.fieldRow}>
              <div class={style.field}>
                <label>First Name</label>
                <div class={style.inputWrap}>
                  <User size={18} class={style.inputIcon} />
                  <input
                    required
                    type="text"
                    placeholder="Jane"
                    value={form.firstName}
                    onInput={handleChange('firstName')}
                    autoComplete="given-name"
                  />
                </div>
              </div>
              <div class={style.field}>
                <label>Last Name</label>
                <div class={style.inputWrap}>
                  <User size={18} class={style.inputIcon} />
                  <input
                    required
                    type="text"
                    placeholder="Doe"
                    value={form.lastName}
                    onInput={handleChange('lastName')}
                    autoComplete="family-name"
                  />
                </div>
              </div>
            </div>

            <div class={style.field}>
              <label>Email Address</label>
              <div class={style.inputWrap}>
                <Mail size={18} class={style.inputIcon} />
                <input
                  required
                  type="email"
                  placeholder="you@example.com"
                  value={form.email}
                  onInput={handleChange('email')}
                  autoComplete="email"
                />
              </div>
            </div>

            <div class={style.field}>
              <label>Phone <span class={style.optional}>(optional)</span></label>
              <div class={style.inputWrap}>
                <Phone size={18} class={style.inputIcon} />
                <input
                  type="tel"
                  placeholder="+250 7XX XXX XXX"
                  value={form.phone}
                  onInput={handleChange('phone')}
                  autoComplete="tel"
                />
              </div>
            </div>

            <div class={style.field}>
              <label>Password</label>
              <div class={style.inputWrap}>
                <Lock size={18} class={style.inputIcon} />
                <input
                  required
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Min. 8 characters"
                  value={form.password}
                  onInput={handleChange('password')}
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  class={style.inputAction}
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {form.password && (
                <div class={style.strengthMeter}>
                  <div class={style.strengthBar}>
                    {[0, 1, 2, 3].map(i => (
                      <span
                        key={i}
                        style={{
                          background: i < strength ? strengthColor : '#e2e8f0',
                        }}
                      />
                    ))}
                  </div>
                  <span class={style.strengthLabel} style={{ color: strengthColor }}>
                    {strengthLabel}
                  </span>
                </div>
              )}
            </div>

            <div class={style.field}>
              <label>Confirm Password</label>
              <div class={style.inputWrap}>
                <Lock size={18} class={style.inputIcon} />
                <input
                  required
                  type={showConfirmPassword ? 'text' : 'password'}
                  placeholder="Repeat your password"
                  value={form.confirmPassword}
                  onInput={handleChange('confirmPassword')}
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  class={style.inputAction}
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                >
                  {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {error && (
              <div class={style.errorMsg} role="alert">
                <span class={style.errorDot} />
                {error}
              </div>
            )}

            <button type="submit" disabled={loading} class={style.submitBtn}>
              {loading ? (
                <>
                  <span class={style.spinner} />
                  Creating account…
                </>
              ) : (
                'Create Account'
              )}
            </button>
          </form>

          <p class={style.legal}>
            By creating an account you agree to our <Link href="/terms">Terms</Link> and <Link href="/privacy">Privacy Policy</Link>.
          </p>
          </>
          )}
        </div>
      </main>
    </div>
  );
};

export default Register;
