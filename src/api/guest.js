const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api';

export async function request(path, { method = 'GET', body, signal } = {}) {
  const token = localStorage.getItem('token');

  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    signal,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || `Помилка ${res.status}`);
  }

  return res.status === 204 ? null : res.json();
}
