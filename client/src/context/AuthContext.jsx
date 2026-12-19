import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authApi } from '../api/endpoints.js';
import { setUnauthorizedHandler, tokenStore } from '../api/client.js';

const AuthContext = createContext(null);

// Knows who is logged in. The JWT is kept in localStorage so a page refresh keeps you logged in.
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(() => !!tokenStore.get()); // true while /me is loading

  const logout = useCallback(() => {
    tokenStore.clear();
    setUser(null);
    window.google?.accounts?.id?.disableAutoSelect();
  }, []);

  // On first load: if a token is saved, ask the server whose it is (and whether it is still valid).
  useEffect(() => {
    setUnauthorizedHandler(logout);
    if (!tokenStore.get()) return;
    authApi.me()
      .then(setUser)
      .catch(() => tokenStore.clear())
      .finally(() => setChecking(false));
  }, [logout]);

  const accept = useCallback(({ token, user: u }) => {
    tokenStore.set(token);
    setUser(u);
    return u;
  }, []);

  const value = useMemo(() => ({
    user,
    checking,
    login: (email, password) => authApi.login({ email, password }).then(accept),
    register: (name, email, password) => authApi.register({ name, email, password }).then(accept),
    loginWithGoogle: credential => authApi.google(credential).then(accept),
    logout,
  }), [user, checking, accept, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
