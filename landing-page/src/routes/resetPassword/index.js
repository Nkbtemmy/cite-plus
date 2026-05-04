import { Link } from 'preact-router/match';
import { route } from 'preact-router';
import { useState } from 'preact/hooks';
import { useAuth } from '../context/AuthContext';
import {
  Eye, EyeOff, ArrowLeft, Lock, KeyRound, ShieldCheck, Send,
} from 'lucide-react';
import style from './style.module.scss';

const ResetPassword = ({ token }) => {
  const { resetPassword } = useAuth();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  // Strength meter (0–4)
  const strength = (() => {
    if (!password) return 0;
    let s = 0;
    if (password.length >= 8) s++;
    if (/[A-Z]/.test(password) && /[a-z]/.test(password)) s++;
    if (/[0-9]/.test(password)) s++;
    if (/[^A-Za-z0-9]/.test(password)) s++;
    return s;
  })();
  const strengthLabel = ['Too short', 'Weak', 'Okay', 'Strong', 'Excellent'][strength];
  const strengthColor = ['#e2e8f0', '#f87171', '#f59e0b', '#22c55e', '#16a34a'][strength];

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (password.length < 8) {
      return setError('Password must be at least 8 characters.');
    }
    if (password !== confirmPassword) {
      return setError('Passwords do not match.');
    }
    if (!token) {
      return setError('Reset token is missing from the URL.');
    }

    setLoading(true);
    try {
      await resetPassword(token, password, confirmPassword);
      setSuccess(true);
      setTimeout(() => route('/'), 2200);
    } catch (err) {
      const code = err.response?.data?.code;
      const msg = err.response?.data?.error || 'Could not reset password.';
      setError(code === 'TOKEN_EXPIRED'
        ? 'This reset link has expired. Please request a new one.'
        : msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div class={style.authShell}>
      <aside class={style.brandPanel}>
        <div class={style.brandPanelImage}>
          <img
            src="https://images.unsplash.com/photo-1604608672516-f1b9b1d1f1f0?auto=format&fit=crop&w=1600&q=70"
            alt="Rwanda landscape"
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
            Pick a new<br /> <em>password.</em>
          </h1>
          <p class={style.brandLede}>
            Choose something you'll remember — at least 8 characters, with a mix
            of letters, numbers and symbols for the strongest protection.
          </p>

          <ul class={style.brandPerks}>
            <li><span class={style.perkIcon}><ShieldCheck size={16} /></span><span>Securely hashed — we never see your password</span></li>
            <li><span class={style.perkIcon}><Send size={16} /></span><span>Confirmation lands in your inbox</span></li>
            <li><span class={style.perkIcon}><KeyRound size={16} /></span><span>Old password is invalidated immediately</span></li>
          </ul>
        </div>

        <div class={style.brandFooter}>
          <span>Powered by</span>
          <strong>IMAGE Rwanda</strong>
        </div>
      </aside>

      <main class={style.formPanel}>
        <div class={style.formPanelTopbar}>
          <Link href="/" class={style.backHomeMobile}>
            <ArrowLeft size={16} /> Home
          </Link>
          <span class={style.formPanelHelp}>
            Remember it? <Link href="/login">Sign in</Link>
          </span>
        </div>

        <div class={style.formCard}>
          {success ? (
            <div class={style.statePanel}>
              <div class={style.iconSuccess}><ShieldCheck size={28} /></div>
              <span class={style.formEyebrow}>PASSWORD UPDATED</span>
              <h2 class={style.formTitle}>You're back in.</h2>
              <p class={style.formSubtitle}>
                Your password has been reset and you're now signed in.
                Redirecting you to CitePlus…
              </p>
              <Link href="/" class={style.cta}>Go to homepage now →</Link>
            </div>
          ) : (
            <>
              <div class={style.iconBadge}><KeyRound size={24} /></div>
              <span class={style.formEyebrow}>RESET PASSWORD</span>
              <h2 class={style.formTitle}>Choose a new password</h2>
              <p class={style.formSubtitle}>
                Enter your new password below. The old one will stop working immediately.
              </p>

              <form onSubmit={handleSubmit} class={style.form}>
                <div class={style.field}>
                  <label>New password</label>
                  <div class={style.inputWrap}>
                    <Lock size={18} class={style.inputIcon} />
                    <input
                      required
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onInput={(e) => setPassword(e.target.value)}
                      placeholder="At least 8 characters"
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
                  {password && (
                    <div class={style.strengthMeter}>
                      <div class={style.strengthBar}>
                        {[0, 1, 2, 3].map(i => (
                          <span key={i} style={{ background: i < strength ? strengthColor : '#e2e8f0' }} />
                        ))}
                      </div>
                      <span class={style.strengthLabel} style={{ color: strengthColor }}>
                        {strengthLabel}
                      </span>
                    </div>
                  )}
                </div>

                <div class={style.field}>
                  <label>Confirm new password</label>
                  <div class={style.inputWrap}>
                    <Lock size={18} class={style.inputIcon} />
                    <input
                      required
                      type={showPassword ? 'text' : 'password'}
                      value={confirmPassword}
                      onInput={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Repeat your new password"
                      autoComplete="new-password"
                    />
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
                    <><span class={style.spinner} /> Saving…</>
                  ) : (
                    'Save new password'
                  )}
                </button>
              </form>

              <div class={style.helperRow}>
                <Link href="/forgetpassword" class={style.altLink}>
                  <ArrowLeft size={14} /> Request a new link
                </Link>
                <Link href="/login" class={style.altLinkRight}>
                  Back to sign in →
                </Link>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
};

export default ResetPassword;
