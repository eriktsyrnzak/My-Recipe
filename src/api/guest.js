import { recipes } from '../data/recipes.js';

const delay = (ms) => new Promise((r) => setTimeout(r, ms));

export async function request(path, { method = 'GET', body } = {}) {
  await delay(300); // імітація запиту до сервера

  if (path === '/recipes' && method === 'GET') return recipes;

  if (path === '/auth/login' && method === 'POST') {
    if (!body?.email?.trim() || !body?.password) {
      throw new Error('Введіть email і пароль');
    }
    return { user: { email: body.email.trim() } };
  }

  throw new Error(`Маршрут ${method} ${path} не знайдено`);
}
