import { createContext, useContext, useEffect, useState } from 'react';
import { api, getToken, setToken } from './api.js';

const AuthContext = createContext(null);

// Laiko informaciją, kas prisijungęs, ir suteikia ją visiems puslapiams
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(getToken()));

  const logout = () => {
    setToken(null);
    setUser(null);
  };

  // Jei naršyklėje yra žetonas, serveryje patikrinam, ar jis dar galioja
  useEffect(() => {
    window.addEventListener('session-ended', logout);
    if (getToken()) {
      api('/auth/me')
        .then(setUser)
        .catch(() => {}) // 401 atveju atjungia "session-ended"
        .finally(() => setLoading(false));
    }
    return () => window.removeEventListener('session-ended', logout);
  }, []);

  const login = async (form) => {
    const { token, user } = await api('/auth/login', { method: 'POST', body: form });
    setToken(token);
    setUser(user);
  };

  return <AuthContext.Provider value={{ user, loading, login, logout }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
