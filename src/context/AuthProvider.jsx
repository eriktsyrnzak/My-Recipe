import { useEffect, useState } from 'react';
import { AuthContext } from './authContext.js';

const STORAGE_KEY = 'myrecipe-state';
const emptyState = { user: null, saved: {}, ratings: {} };

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? { ...emptyState, ...JSON.parse(raw) } : emptyState;
  } catch {
    return emptyState;
  }
}

export default function AuthProvider({ children }) {
  const [state, setState] = useState(loadState);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const user = state.user;
  const savedIds = user ? (state.saved[user.email] ?? []) : [];
  const myRatings = user ? (state.ratings[user.email] ?? {}) : {};

  const login = (email) => setState((s) => ({ ...s, user: { email } }));

  const logout = () => setState((s) => ({ ...s, user: null }));

  const toggleSave = (id) => {
    if (!user) return;
    setState((s) => {
      const list = s.saved[user.email] ?? [];
      const next = list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
      return { ...s, saved: { ...s.saved, [user.email]: next } };
    });
  };

  const rate = (id, value) => {
    if (!user) return;
    setState((s) => {
      const mine = s.ratings[user.email] ?? {};
      return {
        ...s,
        ratings: { ...s.ratings, [user.email]: { ...mine, [id]: value } },
      };
    });
  };

  const value = { user, savedIds, myRatings, login, logout, toggleSave, rate };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
