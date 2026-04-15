import { Link } from 'preact-router/match';
import style from './style.module.scss';
import { useState } from 'preact/hooks';
import { route } from 'preact-router';
import { useAuth } from '../context/AuthContext';
import { Eye, EyeOff } from 'lucide-react';

const Register = () => {
  const { signup } = useAuth();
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

  const handleChange = (field) => (e) => {
    setForm(f => ({ ...f, [field]: e.target.value }));
  };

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
      await signup(form.firstName, form.lastName, form.email, form.password, form.phone);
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

  return (
    <div class={style.login}>
      <div class={style.loginContainer}>
        <div class={style.loginHeader}>
          <h2>Create Account</h2>
          <p>Join thousands discovering Rwanda's beauty</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div class={style.fieldRow}>
            <div class={style.textField}>
              <label>First Name</label>
              <input
                required
                type="text"
                placeholder="First name"
                value={form.firstName}
                onInput={handleChange('firstName')}
              />
            </div>
            <div class={style.textField}>
              <label>Last Name</label>
              <input
                required
                type="text"
                placeholder="Last name"
                value={form.lastName}
                onInput={handleChange('lastName')}
              />
            </div>
          </div>

          <div class={style.textField}>
            <label>Email Address</label>
            <input
              required
              type="email"
              placeholder="Enter your email"
              value={form.email}
              onInput={handleChange('email')}
            />
          </div>

          <div class={style.textField}>
            <label>Phone (optional)</label>
            <input
              type="tel"
              placeholder="+250 7XX XXX XXX"
              value={form.phone}
              onInput={handleChange('phone')}
            />
          </div>

          <div class={style.textField} style={{ position: 'relative' }}>
            <label>Password</label>
            <input
              required
              type={showPassword ? 'text' : 'password'}
              placeholder="Min. 8 characters"
              value={form.password}
              onInput={handleChange('password')}
              style={{ paddingRight: '48px' }}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              style={{
                position: 'absolute',
                right: '10px',
                top: '50%',
                transform: 'translateY(-50%)',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                fontSize: '1.2rem',
                padding: '4px',
                zIndex: 1,
              }}
            >
              {showPassword ? <Eye size={20} /> : <EyeOff size={20} />}
            </button>
          </div>

          <div class={style.textField} style={{ position: 'relative' }}>
            <label>Confirm Password</label>
            <input
              required
              type={showConfirmPassword ? 'text' : 'password'}
              placeholder="Repeat your password"
              value={form.confirmPassword}
              onInput={handleChange('confirmPassword')}
              style={{ paddingRight: '48px' }}
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              style={{
                position: 'absolute',
                right: '10px',
                top: '50%',
                transform: 'translateY(-50%)',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                fontSize: '1.2rem',
                padding: '4px',
                zIndex: 1,
              }}
            >
              {showConfirmPassword ? <Eye size={20} /> : <EyeOff size={20} />}
            </button>
          </div>

          {error && <div class={style.errorMsg}>{error}</div>}

          <div class={style.buttonHolder}>
            <button type="submit" disabled={loading}>
              {loading ? 'Creating account...' : 'Create Account'}
            </button>
          </div>
        </form>

        <div class={style.otherLinks}>
          <div>
            <span>Already have an account? </span>
            <Link href="/login">Sign In</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
