import { createContext } from 'preact';
import { useContext, useEffect, useState } from 'preact/hooks';
import { route } from 'preact-router';
import { authAPI } from '../../api';

const AuthContext = createContext();

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const stored = localStorage.getItem('citeplus_user');
      if (stored) {
        setCurrentUser(JSON.parse(stored));
      }
    } catch (_) {}
    setLoading(false);
  }, []);

  function persistSession(token, user) {
    localStorage.setItem('citeplus_token', token);
    localStorage.setItem('citeplus_user', JSON.stringify(user));
    setCurrentUser(user);
  }

  async function signup(firstName, lastName, email, password, phone) {
    const res = await authAPI.signup({ firstName, lastName, email, password, phone });
    // Server may withhold the auth token until email is verified.
    if (res.data.token && res.data.user) {
      persistSession(res.data.token, res.data.user);
    }
    return res.data;
  }

  async function login(email, password) {
    const res = await authAPI.login({ email, password });
    const { token, user } = res.data;
    persistSession(token, user);
    return user;
  }

  async function logout() {
    try {
      await authAPI.logout();
    } catch (_) {}
    localStorage.removeItem('citeplus_token');
    localStorage.removeItem('citeplus_user');
    setCurrentUser(null);
    route('/');
  }

  async function forgotPassword(email) {
    const res = await authAPI.forgotPassword(email);
    return res.data;
  }

  async function resendVerification(email) {
    const res = await authAPI.resendVerification(email);
    return res.data;
  }

  async function verifyEmail(token) {
    const res = await authAPI.verifyEmail(token);
    if (res.data?.token && res.data?.user) {
      persistSession(res.data.token, res.data.user);
    }
    return res.data;
  }

  async function resetPassword(token, password, confirmPassword) {
    const res = await authAPI.resetPassword(token, password, confirmPassword);
    if (res.data?.token && res.data?.user) {
      persistSession(res.data.token, res.data.user);
    }
    return res.data;
  }

  const value = {
    currentUser,
    signup,
    login,
    logout,
    forgotPassword,
    resendVerification,
    verifyEmail,
    resetPassword,
    isAuthenticated: !!currentUser,
    isAdmin: currentUser?.role === 'ADMIN',
    isPlanner: currentUser?.role === 'PLANNER' || currentUser?.role === 'ADMIN',
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}
