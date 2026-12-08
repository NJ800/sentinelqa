import { useState, useEffect } from 'react';
import { login as apiLogin, signup as apiSignup, getMe } from '../api/auth';
import { AuthContext } from './useAuth';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('sentinel_token'));
  // Only "loading" while a stored token is being validated on first load.
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem('sentinel_token')));

  useEffect(() => {
    if (!token) return;
    getMe()
      .then((res) => setUser(res.data))
      .catch(() => {
        localStorage.removeItem('sentinel_token');
        setToken(null);
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, [token]);

  const login = async (email, password) => {
    const res = await apiLogin(email, password);
    const t = res.data.access_token;
    localStorage.setItem('sentinel_token', t);
    setToken(t);
    const me = await getMe();
    setUser(me.data);
    return me.data;
  };

  const signup = async (name, email, password) => {
    await apiSignup({ name, email, password });
    return login(email, password);
  };

  const logout = () => {
    localStorage.removeItem('sentinel_token');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, login, signup, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}
