import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../services/api';

const Login = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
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
        // Clear token without redirecting — we're already on the login page
        localStorage.removeItem('dashboard_token');
        localStorage.removeItem('dashboard_user');
        setError('Access denied. Only admins and planners can access the dashboard.');
        setLoading(false);
        return;
      }

      navigate('/');
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <div style={styles.logoArea}>
          <div style={styles.logo}>🌍</div>
          <h1 style={styles.title}>CitePlus Dashboard</h1>
          <p style={styles.subtitle}>Image Rwanda — Visit Rwanda</p>
        </div>

        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.field}>
            <label style={styles.label}>Email Address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              required
              style={styles.input}
            />
          </div>
          <div style={styles.field}>
            <label style={styles.label}>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
              style={styles.input}
            />
          </div>

          {error && <div style={styles.errorBox}>{error}</div>}

          <button type="submit" disabled={loading} style={styles.button}>
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div style={styles.demoBox}>
          <p style={{ margin: '0 0 8px', fontWeight: 600, color: '#374151' }}>Demo Credentials</p>
          <p style={styles.demoItem}>Admin: admin@imagerwanda.com / Admin@123456</p>
          <p style={styles.demoItem}>Planner: johndoe@citeplus.rw / Planner@123456</p>
        </div>
      </div>
    </div>
  );
};

const styles = {
  page: {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #0ea5e9 0%, #0369a1 100%)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  card: {
    background: 'white',
    borderRadius: 16,
    padding: '48px 40px',
    width: '100%',
    maxWidth: 420,
    boxShadow: '0 20px 60px rgba(0,0,0,0.2)',
  },
  logoArea: {
    textAlign: 'center',
    marginBottom: 32,
  },
  logo: {
    fontSize: 48,
    marginBottom: 12,
  },
  title: {
    fontSize: '1.6rem',
    fontWeight: 700,
    color: '#0f172a',
    margin: '0 0 4px',
  },
  subtitle: {
    color: '#64748b',
    fontSize: '0.9rem',
    margin: 0,
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: 20,
  },
  field: {
    display: 'flex',
    flexDirection: 'column',
    gap: 6,
  },
  label: {
    fontWeight: 600,
    fontSize: '0.9rem',
    color: '#374151',
  },
  input: {
    border: '1.5px solid #e2e8f0',
    borderRadius: 8,
    padding: '12px 16px',
    fontSize: '1rem',
    outline: 'none',
    transition: 'border-color 0.2s',
    fontFamily: 'inherit',
  },
  button: {
    background: 'linear-gradient(135deg, #0ea5e9, #0369a1)',
    color: 'white',
    border: 'none',
    borderRadius: 10,
    padding: '14px',
    fontSize: '1rem',
    fontWeight: 600,
    cursor: 'pointer',
    marginTop: 4,
    fontFamily: 'inherit',
  },
  errorBox: {
    background: '#fef2f2',
    border: '1px solid #fecaca',
    color: '#b91c1c',
    borderRadius: 8,
    padding: '12px 16px',
    fontSize: '0.9rem',
  },
  demoBox: {
    marginTop: 24,
    padding: 16,
    background: '#f0f9ff',
    borderRadius: 10,
    border: '1px solid #bae6fd',
  },
  demoItem: {
    margin: '4px 0',
    fontSize: '0.8rem',
    color: '#475569',
    fontFamily: 'monospace',
  },
};

export default Login;
