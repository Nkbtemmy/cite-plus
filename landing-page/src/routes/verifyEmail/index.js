import { Link } from 'preact-router/match';
import { route } from 'preact-router';
import { useEffect, useState } from 'preact/hooks';
import { useAuth } from '../context/AuthContext';
import {
  ArrowLeft, MailCheck, AlertTriangle, RefreshCw, ShieldCheck, Mountain, Compass,
} from 'lucide-react';
import style from './style.module.scss';

const VerifyEmail = ({ token }) => {
  const { verifyEmail, resendVerification } = useAuth();
  const [status, setStatus] = useState('verifying'); // verifying | success | error | expired
  const [message, setMessage] = useState('');
  const [resendEmail, setResendEmail] = useState('');
  const [resendStatus, setResendStatus] = useState(null);

  useEffect(() => {
    let cancelled = false;
    async function run() {
      if (!token) {
        if (!cancelled) {
          setStatus('error');
          setMessage('No verification token was provided.');
        }
        return;
      }
      try {
        await verifyEmail(token);
        if (!cancelled) setStatus('success');
        setTimeout(() => {
          if (!cancelled) route('/');
        }, 2500);
      } catch (err) {
        if (cancelled) return;
        const code = err.response?.data?.code;
        const errMsg = err.response?.data?.error || 'Verification failed.';
        setMessage(errMsg);
        setStatus(code === 'TOKEN_EXPIRED' ? 'expired' : 'error');
      }
    }
    run();
    return () => { cancelled = true; };
  }, [token]);

  async function handleResend(e) {
    e.preventDefault();
    if (!resendEmail) return;
    setResendStatus('sending');
    try {
      await resendVerification(resendEmail);
      setResendStatus('sent');
    } catch {
      setResendStatus('error');
    }
  }

  return (
    <div class={style.authShell}>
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
            One click to <em>get started.</em>
          </h1>
          <p class={style.brandLede}>
            Email verification keeps your CitePlus account secure and lets us
            send booking confirmations and trip updates to the right place.
          </p>

          <ul class={style.brandPerks}>
            <li><span class={style.perkIcon}><ShieldCheck size={16} /></span><span>Verified accounts can book and review</span></li>
            <li><span class={style.perkIcon}><Mountain size={16} /></span><span>Get curated Rwanda picks in your inbox</span></li>
            <li><span class={style.perkIcon}><Compass size={16} /></span><span>Recover access if you forget your password</span></li>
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
            Need help? <Link href="/contact">Contact us</Link>
          </span>
        </div>

        <div class={style.formCard}>
          {status === 'verifying' && (
            <div class={style.statePanel}>
              <div class={style.iconNeutral}><span class={style.spinner} /></div>
              <span class={style.formEyebrow}>VERIFYING</span>
              <h2 class={style.formTitle}>Verifying your email…</h2>
              <p class={style.formSubtitle}>This will only take a moment.</p>
            </div>
          )}

          {status === 'success' && (
            <div class={style.statePanel}>
              <div class={style.iconSuccess}><MailCheck size={28} /></div>
              <span class={style.formEyebrow}>VERIFIED</span>
              <h2 class={style.formTitle}>You're all set!</h2>
              <p class={style.formSubtitle}>
                Your email is verified and you're now signed in.
                Redirecting you to CitePlus…
              </p>
              <Link href="/" class={style.cta}>Go to homepage now →</Link>
            </div>
          )}

          {(status === 'expired' || status === 'error') && (
            <div class={style.statePanel}>
              <div class={status === 'expired' ? style.iconWarning : style.iconError}>
                <AlertTriangle size={26} />
              </div>
              <span class={style.formEyebrow}>
                {status === 'expired' ? 'LINK EXPIRED' : 'VERIFICATION FAILED'}
              </span>
              <h2 class={style.formTitle}>
                {status === 'expired' ? 'This link has expired' : "Couldn't verify"}
              </h2>
              <p class={style.formSubtitle}>{message}</p>

              <form onSubmit={handleResend} class={style.form}>
                <div class={style.field}>
                  <label>Send a new verification link</label>
                  <div class={style.inputWrap}>
                    <input
                      required
                      type="email"
                      value={resendEmail}
                      onInput={(e) => setResendEmail(e.target.value)}
                      placeholder="you@example.com"
                      autoComplete="email"
                    />
                  </div>
                </div>
                <button type="submit" disabled={resendStatus === 'sending'} class={style.submitBtn}>
                  {resendStatus === 'sending' ? (
                    <><span class={style.spinner} /> Sending…</>
                  ) : (
                    <><RefreshCw size={16} /> Send new verification email</>
                  )}
                </button>
                {resendStatus === 'sent' && (
                  <p class={style.successMsg} role="status">
                    If that account exists, a new link is on its way.
                  </p>
                )}
                {resendStatus === 'error' && (
                  <p class={style.errorMsg} role="alert">
                    <span class={style.errorDot} /> Could not send. Try again in a minute.
                  </p>
                )}
              </form>

              <div class={style.helperRow}>
                <Link href="/login" class={style.altLink}>
                  <ArrowLeft size={14} /> Back to sign in
                </Link>
                <Link href="/" class={style.altLinkRight}>
                  Go home →
                </Link>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default VerifyEmail;
