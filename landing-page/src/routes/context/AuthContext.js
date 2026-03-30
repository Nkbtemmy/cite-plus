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

  async function signup(firstName, lastName, email, password, phone) {
    const res = await authAPI.signup({ firstName, lastName, email, password, phone });
    const { token, user } = res.data;
    if (token) {
      localStorage.setItem('citeplus_token', token);
      localStorage.setItem('citeplus_user', JSON.stringify(user));
      setCurrentUser(user);
    }
    return res.data;
  }

  async function login(email, password) {
    const res = await authAPI.login({ email, password });
    const { token, user } = res.data;
    localStorage.setItem('citeplus_token', token);
    localStorage.setItem('citeplus_user', JSON.stringify(user));
    setCurrentUser(user);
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

  const value = {
    currentUser,
    signup,
    login,
    logout,
    forgotPassword,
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
