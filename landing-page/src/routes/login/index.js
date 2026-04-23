import { Link } from 'preact-router/match';
import style from './style.module.scss';
import { useAuth } from '../context/AuthContext';
import { route } from 'preact-router';
import { useState } from 'preact/hooks';
import { Eye, EyeOff } from 'lucide-react';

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

      // /dashboard belongs to the React admin app served by nginx — never route
      // a logged-in landing-page user back into that path via the SPA router.
      let redirectTo = stored && stored !== '/dashboard' && !stored.startsWith('/dashboard/')
        ? stored
        : null;

      if (!redirectTo) {
        // Admins and planners get the back-office app; everyone else lands on bookings.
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
    <div class={style.login}>
      <div class={style.loginContainer}>
        <div class={style.loginHeader}>
          <h2>Welcome Back</h2>
          <p>Sign in to continue exploring Rwanda</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div class={style.textField}>
            <label>Email Address</label>
            <input
              required
              type="email"
              value={email}
              onInput={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
            />
          </div>
          <div class={style.textField} style={{ position: 'relative' }}>
            <label>Password</label>
            <input
              required
              type={showPassword ? 'text' : 'password'}
              value={password}
              onInput={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              style={{ paddingRight: '48px' }}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              style={{
                position: 'absolute',
                right: '10px',
                top: '70%',
                transform: 'translateY(-50%)',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                padding: '4px',
                zIndex: 1,
                color: '#64748b',
                display: 'flex',
                alignItems: 'center',
              }}
            >
              {showPassword ? <Eye size={20} /> : <EyeOff size={20} />}
            </button>
          </div>

          {error && <div class={style.errorMsg}>{error}</div>}

          <div class={style.buttonHolder}>
            <button type="submit" disabled={loading}>
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </div>
        </form>

        <div class={style.otherLinks}>
          <Link href="/forgetpassword">Forgot password?</Link>
          <div>
            <span>Don't have an account? </span>
            <Link href="/register">Sign Up</Link>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Login;
