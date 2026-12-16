import { createContext, useContext, useEffect, useState } from 'react';
import { api, getToken, setToken } from './api.js';

const AuthContext = createContext(null);

// Laiko informaciją, kas prisijungęs, ir suteikia ją visiems puslapiams
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(getToken()));

  // Jei naršyklėje yra žetonas, serveryje patikrinam, ar jis dar galioja
  useEffect(() => {
    if (!getToken()) return;
    api('/auth/me')
      .then(setUser)
      .catch((err) => err.status === 401 && setToken(null))
      .finally(() => setLoading(false));
  }, []);

  const login = async (form) => {
    const { token, user } = await api('/auth/login', { method: 'POST', body: form });
    setToken(token);
    setUser(user);
  };

  const logout = () => {
    setToken(null);
    setUser(null);
  };

  return <AuthContext.Provider value={{ user, loading, login, logout }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
