import { Link } from 'preact-router/match';
import style from './style.module.scss';
import { useState } from 'preact/hooks';
import { useAuth } from '../context/AuthContext';
import { ArrowLeft, Mail, KeyRound, Send, ShieldCheck } from 'lucide-react';

const ForgetPassword = () => {
  const { forgotPassword } = useAuth();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setMessage('');
    setError('');
    setLoading(true);

    try {
      await forgotPassword(email);
      setMessage('If that email is registered, we sent a reset link to your inbox.');
    } catch (err) {
      setError(err.response?.data?.error || 'Could not send the reset link. Please try again.');
    }
    setLoading(false);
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
            Forgot your<br /> <em>password?</em>
          </h1>
          <p class={style.brandLede}>
            No worries — happens to the best of us. Enter your email and
            we'll send you a secure link to set a new one.
          </p>

          <ul class={style.brandPerks}>
            <li>
              <span class={style.perkIcon}><ShieldCheck size={16} /></span>
              <span>Secure reset link, valid for 30 minutes</span>
            </li>
            <li>
              <span class={style.perkIcon}><Send size={16} /></span>
              <span>Email arrives in seconds</span>
            </li>
            <li>
              <span class={style.perkIcon}><KeyRound size={16} /></span>
              <span>Pick any password you'll remember</span>
            </li>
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
          <div class={style.iconBadge}>
            <KeyRound size={24} />
          </div>

          <span class={style.formEyebrow}>RESET PASSWORD</span>
          <h2 class={style.formTitle}>Reset your password</h2>
          <p class={style.formSubtitle}>
            We'll email you a link to securely create a new password.
          </p>

          <form onSubmit={handleSubmit} class={style.form}>
            <div class={style.field}>
              <label>Email Address</label>
              <div class={style.inputWrap}>
                <Mail size={18} class={style.inputIcon} />
                <input
                  required
                  type="email"
                  value={email}
                  onInput={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  autoComplete="email"
                />
              </div>
            </div>

            {error && (
              <div class={style.errorMsg} role="alert">
                <span class={style.errorDot} />
                {error}
              </div>
            )}
            {message && (
              <div class={style.successMsg} role="status">
                {message}
              </div>
            )}

            <button type="submit" disabled={loading} class={style.submitBtn}>
              {loading ? (
                <>
                  <span class={style.spinner} />
                  Sending…
                </>
              ) : (
                <>
                  <Send size={18} />
                  Send reset link
                </>
              )}
            </button>
          </form>

          <div class={style.helperRow}>
            <Link href="/login" class={style.altLink}>
              <ArrowLeft size={14} /> Back to sign in
            </Link>
            <Link href="/register" class={style.altLinkRight}>
              Create account →
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
};

export default ForgetPassword;
