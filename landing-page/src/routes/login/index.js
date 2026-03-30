import { Link } from 'preact-router/match';
import style from './style.module.scss';
import { useAuth } from '../context/AuthContext';
import { route } from 'preact-router';
import { useState } from 'preact/hooks';

const Login = () => {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(email, password);
      route('/');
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
          <div class={style.textField}>
            <label>Password</label>
            <input
              required
              type="password"
              value={password}
              onInput={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
            />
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

        <div class={style.demoCredentials}>
          <p><strong>Demo accounts:</strong></p>
          <p>Admin: admin@imagerwanda.com / Admin@123456</p>
          <p>Planner: johndoe@citeplus.rw / Planner@123456</p>
          <p>User: robert.wilson@example.com / User@123456</p>
        </div>
      </div>
    </div>
  );
};

export default Login;
