import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Eye, EyeOff, ArrowLeft, Mail, Lock, ShieldCheck, BarChart3, Users,
} from 'lucide-react';
import { authService } from '../services/api';

const Login = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectTo = searchParams.get('redirect') || '/dashboard';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const data = await authService.login(email, password);
      const user = data.user;

      if (user.role !== 'ADMIN' && user.role !== 'PLANNER') {
        localStorage.removeItem('dashboard_token');
        localStorage.removeItem('dashboard_user');
        setError('Access denied. Only admins and planners can access the dashboard.');
        setLoading(false);
        return;
      }

      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-shell">
      {/* ── Brand panel ── */}
      <aside className="brand-panel">
        <div className="brand-bg">
          <img
            src="https://www.visitrwanda.com/wp-content/uploads/fly-images/1544/Visit-Rwanda-Kwita-Izina-Baby-Gorilla-3-1920x1280.jpg?auto=compress&cs=tinysrgb&w=1200"
            alt=""
          />
          <div className="brand-grad" />
        </div>

        <a href="/" className="back-home">
          <ArrowLeft size={16} />
          <span>Back to landing page</span>
        </a>

        <div className="brand-content">
          <a href="/" className="brand-lockup">
            <span className="brand-mark">
              <img src={`${import.meta.env.BASE_URL}citeplus.png`} alt="" />
            </span>
            <span className="brand-word">CitePlus</span>
          </a>

          <h1 className="brand-headline">
            Run your tourism<br />
            <em>business beautifully.</em>
          </h1>
          <p className="brand-lede">
            The CitePlus operations dashboard for planners and admins —
            manage itineraries, bookings, and traveller experiences.
          </p>

          <ul className="brand-perks">
            <li><span className="perk-icon"><BarChart3 size={16} /></span><span>Real-time bookings & revenue analytics</span></li>
            <li><span className="perk-icon"><Users size={16} /></span><span>Manage travellers, planners, and reviews</span></li>
            <li><span className="perk-icon"><ShieldCheck size={16} /></span><span>Role-based access — secure by default</span></li>
          </ul>
        </div>

        <div className="brand-footer">
          <span>Powered by</span>
          <strong>IMAGE Rwanda</strong>
        </div>
      </aside>

      {/* ── Form panel ── */}
      <main className="form-panel">
        <div className="form-topbar">
          <a href="/" className="back-home-mobile">
            <ArrowLeft size={16} /> Home
          </a>
          <span className="form-help">
            Need help? <a href="mailto:hello@imagerwanda.com">Contact us</a>
          </span>
        </div>

        <div className="form-card">
          <span className="form-eyebrow">DASHBOARD ACCESS</span>
          <h2 className="form-title">Sign in to dashboard</h2>
          <p className="form-subtitle">
            Admins and planners only. Travelers can{' '}
            <a href="/login" style={{ color: '#16a34a', fontWeight: 700, textDecoration: 'none' }}>
              sign in here
            </a>.
          </p>

          <form onSubmit={handleSubmit} className="form">
            <div className="field">
              <label>Email Address</label>
              <div className="input-wrap">
                <Mail size={18} className="input-icon" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                  autoComplete="email"
                />
              </div>
            </div>

            <div className="field">
              <label>Password</label>
              <div className="input-wrap">
                <Lock size={18} className="input-icon" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  required
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  className="input-action"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {error && (
              <div className="error-msg" role="alert">
                <span className="error-dot" />
                {error}
              </div>
            )}

            <button type="submit" disabled={loading} className="submit-btn">
              {loading ? (
                <>
                  <span className="spinner" />
                  Signing in…
                </>
              ) : 'Sign In'}
            </button>
          </form>

          <p className="legal">
            Secure access powered by <strong>IMAGE Rwanda</strong>.
          </p>
        </div>
      </main>

      <style>{`
        .auth-shell {
          position: fixed;
          inset: 0;
          display: grid;
          grid-template-columns: 1.05fr 1fr;
          background: #fafafa;
          overflow: hidden;
          font-family: 'Montserrat', 'Poppins', sans-serif;
        }
        @media (max-width: 980px) {
          .auth-shell { position: relative; grid-template-columns: 1fr; min-height: 100vh; }
        }

        .brand-panel {
          position: relative;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          padding: 36px 48px;
          color: #fff;
          overflow: hidden;
          isolation: isolate;
        }
        @media (max-width: 980px) { .brand-panel { min-height: 320px; padding: 28px 24px; } }
        @media (max-width: 520px) { .brand-panel { min-height: 240px; padding: 22px 18px; } }

        .brand-bg { position: absolute; inset: 0; z-index: -2; }
        .brand-bg img { width: 100%; height: 100%; object-fit: cover; transform: scale(1.05); }
        .brand-grad {
          position: absolute; inset: 0; z-index: -1;
          background:
            linear-gradient(135deg, rgba(5, 46, 22, 0.95) 0%, rgba(21, 128, 61, 0.85) 55%, rgba(5, 46, 22, 0.95) 100%),
            radial-gradient(circle at top right, rgba(22, 163, 74, 0.22), transparent 55%);
        }

        .back-home {
          align-self: flex-start;
          display: inline-flex; align-items: center; gap: 8px;
          padding: 8px 14px; border-radius: 999px;
          background: rgba(255, 255, 255, 0.12);
          backdrop-filter: blur(8px);
          border: 1px solid rgba(255, 255, 255, 0.22);
          color: #fff; font-size: 0.83rem; font-weight: 600;
          text-decoration: none;
          transition: background 0.2s, transform 0.2s;
        }
        .back-home:hover { background: rgba(255, 255, 255, 0.2); transform: translateX(-2px); }
        @media (max-width: 980px) { .back-home { display: none; } }

        .brand-content { display: flex; flex-direction: column; gap: 20px; max-width: 480px; }

        .brand-lockup {
          display: inline-flex; align-items: center; gap: 12px;
          text-decoration: none; color: #fff; margin-bottom: 12px;
        }
        .brand-mark {
          width: 44px; height: 44px; border-radius: 12px;
          background: rgba(255, 255, 255, 0.95);
          display: inline-flex; align-items: center; justify-content: center;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.18);
        }
        .brand-mark img { width: 30px; height: 30px; object-fit: contain; }
        .brand-word { font-size: 1.4rem; font-weight: 900; letter-spacing: -0.5px; color: #fff; }

        .brand-headline {
          font-size: clamp(1.7rem, 3.2vw, 2.6rem);
          font-weight: 800; line-height: 1.15; margin: 0; color: #fff;
          text-shadow: 0 2px 12px rgba(0, 0, 0, 0.25);
        }
        .brand-headline em {
          font-style: normal; font-weight: 800; color: #bbf7d0;
          text-shadow: 0 2px 12px rgba(0, 0, 0, 0.35);
        }
        @media (max-width: 520px) { .brand-headline { font-size: 1.5rem; } }

        .brand-lede {
          font-size: 1rem; line-height: 1.6;
          color: rgba(255, 255, 255, 0.92);
          margin: 0; max-width: 440px;
          text-shadow: 0 1px 6px rgba(0, 0, 0, 0.25);
        }
        @media (max-width: 520px) { .brand-lede { font-size: 0.92rem; } }

        .brand-perks {
          list-style: none; padding: 0; margin: 8px 0 0;
          display: flex; flex-direction: column; gap: 10px;
        }
        .brand-perks li { display: flex; align-items: center; gap: 12px; font-size: 0.92rem; color: rgba(255, 255, 255, 0.92); }
        @media (max-width: 980px) { .brand-perks { display: none; } }

        .perk-icon {
          width: 30px; height: 30px; border-radius: 9px;
          background: rgba(255, 255, 255, 0.16);
          border: 1px solid rgba(255, 255, 255, 0.22);
          display: inline-flex; align-items: center; justify-content: center;
          flex-shrink: 0; color: #fff;
        }

        .brand-footer {
          display: inline-flex; align-items: center; gap: 8px;
          font-size: 0.78rem; color: rgba(255, 255, 255, 0.75);
        }
        .brand-footer strong { color: #fff; font-weight: 700; }
        @media (max-width: 980px) { .brand-footer { display: none; } }

        .form-panel {
          position: relative; display: flex; flex-direction: column;
          align-items: center; background: #ffffff;
          padding: 36px 32px; overflow-y: auto; height: 100vh;
        }
        @media (max-width: 980px) { .form-panel { height: auto; padding: 24px 20px 60px; } }

        .form-topbar {
          width: 100%; max-width: 460px;
          display: flex; justify-content: space-between; align-items: center;
          margin-bottom: 32px; font-size: 0.85rem;
        }
        @media (max-width: 980px) { .form-topbar { margin-bottom: 22px; } }

        .back-home-mobile {
          display: none; align-items: center; gap: 6px;
          color: #475569; font-weight: 600; text-decoration: none;
          padding: 6px 10px; border-radius: 8px;
          border: 1px solid #e2e8f0; background: #ffffff; font-size: 0.8rem;
        }
        .back-home-mobile:hover { background: #f8fafc; }
        @media (max-width: 980px) { .back-home-mobile { display: inline-flex; } }

        .form-help { margin-left: auto; color: #6b7280; }
        .form-help a { color: #16a34a; font-weight: 700; text-decoration: none; margin-left: 4px; }
        .form-help a:hover { text-decoration: underline; }

        .form-card { width: 100%; max-width: 460px; display: flex; flex-direction: column; margin: auto 0; }

        .form-eyebrow {
          font-size: 0.72rem; font-weight: 800; letter-spacing: 2px;
          color: #16a34a; text-transform: uppercase;
        }
        .form-title {
          font-size: clamp(1.6rem, 2.5vw, 2rem);
          font-weight: 800; color: #052e16;
          margin: 6px 0 4px; letter-spacing: -0.5px;
        }
        .form-subtitle { margin: 0 0 22px; color: #64748b; font-size: 0.95rem; line-height: 1.5; }

        .form { display: flex; flex-direction: column; gap: 14px; }

        .field { display: flex; flex-direction: column; gap: 6px; }
        .field label { font-weight: 600; font-size: 0.82rem; color: #334155; }

        .input-wrap {
          display: flex; align-items: center;
          height: 52px; padding: 0 6px 0 14px; gap: 12px;
          background: #f8fafc; border: 1.5px solid #e2e8f0;
          border-radius: 12px;
          transition: border-color 0.18s, background 0.18s, box-shadow 0.18s;
        }
        .input-wrap:focus-within {
          border-color: #16a34a; background: #ffffff;
          box-shadow: 0 0 0 4px rgba(22, 163, 74, 0.12);
        }
        .input-wrap input {
          flex: 1; min-width: 0; height: 100%;
          background: transparent; border: none; outline: none;
          padding: 0; font-size: 0.95rem;
          color: #052e16; font-family: inherit;
        }
        .input-wrap input::placeholder { color: #94a3b8; }
        .input-wrap input:-webkit-autofill {
          -webkit-text-fill-color: #052e16;
          box-shadow: 0 0 0 1000px #f8fafc inset;
        }
        .input-icon {
          flex-shrink: 0; width: 18px; height: 18px;
          color: #94a3b8;
          display: inline-flex; align-items: center; justify-content: center;
        }
        .input-action {
          flex-shrink: 0;
          display: inline-flex; align-items: center; justify-content: center;
          width: 38px; height: 38px; border-radius: 10px;
          background: transparent; border: none; color: #64748b;
          cursor: pointer; transition: background 0.15s, color 0.15s;
        }
        .input-action:hover { background: #eef2f7; color: #052e16; }

        .error-msg {
          display: flex; align-items: center; gap: 10px;
          background: #fef2f2; border: 1px solid #fecaca;
          border-radius: 10px; color: #b91c1c;
          font-size: 0.85rem; font-weight: 500;
          padding: 10px 14px; margin-top: 4px;
        }
        .error-dot { width: 8px; height: 8px; border-radius: 50%; background: #dc2626; flex-shrink: 0; }

        .submit-btn {
          margin-top: 8px;
          display: inline-flex; align-items: center; justify-content: center; gap: 10px;
          width: 100%; height: 50px;
          background: linear-gradient(135deg, #16a34a 0%, #15803d 100%);
          color: #fff; border: none; border-radius: 12px;
          font-size: 0.98rem; font-weight: 700; cursor: pointer;
          font-family: inherit; letter-spacing: 0.2px;
          box-shadow: 0 8px 22px rgba(22, 163, 74, 0.28);
          transition: transform 0.15s, box-shadow 0.18s, opacity 0.18s;
        }
        .submit-btn:hover:not(:disabled) {
          transform: translateY(-1px);
          box-shadow: 0 12px 28px rgba(22, 163, 74, 0.34);
        }
        .submit-btn:disabled { opacity: 0.7; cursor: not-allowed; box-shadow: none; transform: none; }

        .spinner {
          width: 16px; height: 16px; border-radius: 50%;
          border: 2px solid rgba(255,255,255,0.4);
          border-top-color: #fff;
          animation: spin 0.7s linear infinite;
        }
        @keyframes spin { to { transform: rotate(360deg); } }

        .legal {
          margin: 22px 0 0; font-size: 0.78rem;
          color: #94a3b8; text-align: center;
        }
        .legal strong { color: #64748b; font-weight: 700; }
      `}</style>
    </div>
  );
};

export default Login;
