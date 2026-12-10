import { useCallback, useEffect, useState } from 'react';
import { AuthContext } from './authContext.js';
import { request } from '../api/guest.js';

const USER_KEY = 'myrecipe-user';

function loadUser() {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY)) ?? null;
  } catch {
    return null;
  }
}

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(loadUser);
  // дані з сервера; email показує, чий це набір (щоб не змішати користувачів)
  const [data, setData] = useState({ email: null, saved: [], ratings: {} });
  const [error, setError] = useState(null);

  const email = user?.email;

  // запам'ятовуємо користувача між перезавантаженнями сторінки
  useEffect(() => {
    if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
    else localStorage.removeItem(USER_KEY);
  }, [user]);

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    setUser(null);
  }, []);

  // при вході (і при відкритті сторінки) підтягуємо збережене й оцінки з сервера
  useEffect(() => {
    if (!email) return;
    let ignore = false;

    Promise.all([request('/saved'), request('/ratings')])
      .then(([saved, ratings]) => {
        if (!ignore) setData({ email, saved, ratings });
      })
      .catch((e) => {
        if (ignore) return;
        // токен недійсний або відсутній → виходимо
        if (/авторизац|токен/i.test(e.message)) logout();
        else setError(e.message);
      });

    return () => {
      ignore = true;
    };
  }, [email, logout]);

  const login = (u) => setUser(typeof u === 'string' ? { email: u } : u);

  const toggleSave = useCallback(
    async (recipeId) => {
      if (!email) return;
      try {
        const saved = await request(`/saved/${recipeId}`, { method: 'POST' });
        setData((d) => ({
          email,
          saved,
          ratings: d.email === email ? d.ratings : {},
        }));
      } catch (e) {
        setError(e.message);
      }
    },
    [email]
  );

  const rate = useCallback(
    async (recipeId, value) => {
      if (!email) return;
      try {
        const ratings = await request('/ratings', {
          method: 'POST',
          body: { recipeId, value },
        });
        setData((d) => ({
          email,
          saved: d.email === email ? d.saved : [],
          ratings,
        }));
      } catch (e) {
        setError(e.message);
      }
    },
    [email]
  );

  // дані показуємо лише якщо вони належать поточному користувачу
  const mine = data.email === email;
  const savedIds = mine ? data.saved : [];
  const myRatings = mine ? data.ratings : {};

  const value = {
    user,
    savedIds,
    myRatings,
    error,
    login,
    logout,
    toggleSave,
    rate,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
