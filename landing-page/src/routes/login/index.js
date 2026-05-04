import { Link } from 'preact-router/match';
import style from './style.module.scss';
import { useAuth } from '../context/AuthContext';
import { route } from 'preact-router';
import { useState } from 'preact/hooks';
import { Eye, EyeOff, ArrowLeft, Mail, Lock, Mountain, Compass, Heart } from 'lucide-react';

const Login = () => {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const user = await login(email, password);
      const stored = localStorage.getItem('citeplus_redirect');
      localStorage.removeItem('citeplus_redirect');

      let redirectTo = stored && stored !== '/dashboard' && !stored.startsWith('/dashboard/')
        ? stored
        : null;

      if (!redirectTo) {
        if (user?.role === 'ADMIN' || user?.role === 'PLANNER') {
          window.location.href = '/dashboard/';
          return;
        }
        redirectTo = '/bookings';
      }

      route(redirectTo);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to log in. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div class={style.authShell}>
      {/* ── Brand panel ── */}
      <aside class={style.brandPanel}>
        <div class={style.brandPanelImage}>
          <img
            src="https://www.visitrwanda.com/wp-content/uploads/fly-images/1544/Visit-Rwanda-Kwita-Izina-Baby-Gorilla-3-1920x1280.jpg?auto=compress&cs=tinysrgb&w=1200"
            alt="Rwanda landscape"
          />
          <div class={style.brandPanelGradient} />
        </div>

        <Link href="/" class={style.backHome} aria-label="Back to homepage">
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
            Welcome back to the<br />
            <em>land of a thousand hills.</em>
          </h1>
          <p class={style.brandLede}>
            Sign in to continue planning unforgettable Rwandan adventures —
            from gorillas in the mist to lakeside escapes.
          </p>

          <ul class={style.brandPerks}>
            <li>
              <span class={style.perkIcon}><Mountain size={16} /></span>
              <span>Curated by expert local planners</span>
            </li>
            <li>
              <span class={style.perkIcon}><Compass size={16} /></span>
              <span>4+ unique itineraries across Rwanda</span>
            </li>
            <li>
              <span class={style.perkIcon}><Heart size={16} /></span>
              <span>100% authentic local experiences</span>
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
            New here? <Link href="/register">Create an account</Link>
          </span>
        </div>

        <div class={style.formCard}>
          <span class={style.formEyebrow}>SIGN IN</span>
          <h2 class={style.formTitle}>Welcome back</h2>
          <p class={style.formSubtitle}>
            Enter your credentials to access your CitePlus account.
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

            <div class={style.field}>
              <div class={style.fieldLabelRow}>
                <label>Password</label>
                <Link href="/forgetpassword" class={style.forgotInline}>
                  Forgot?
                </Link>
              </div>
              <div class={style.inputWrap}>
                <Lock size={18} class={style.inputIcon} />
                <input
                  required
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onInput={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  autoComplete="current-password"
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
                  Signing in…
                </>
              ) : (
                'Sign In'
              )}
            </button>
          </form>

          <div class={style.divider}><span>OR</span></div>

          <div class={style.altActions}>
            <Link href="/register" class={style.altSignup}>
              Create a new account
            </Link>
          </div>

          <p class={style.legal}>
            By signing in you agree to our <Link href="/terms">Terms</Link> and <Link href="/privacy">Privacy Policy</Link>.
          </p>
        </div>
      </main>
    </div>
  );
};

export default Login;
