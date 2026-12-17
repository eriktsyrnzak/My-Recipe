import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { request } from './guest.js';

const fetchMock = vi.fn();

const reply = (body, status = 200) => ({
  ok: status < 400,
  status,
  json: async () => body,
});

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal('fetch', fetchMock);
  localStorage.clear();
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('request', () => {
  it('робить GET і повертає JSON', async () => {
    fetchMock.mockResolvedValue(reply([{ id: 1 }]));

    const data = await request('/recipes');

    const [url, options] = fetchMock.mock.calls[0];
    expect(url).toBe('http://localhost:3000/api/recipes');
    expect(options.method).toBe('GET');
    expect(data).toEqual([{ id: 1 }]);
  });

  it('додає токен у заголовок Authorization', async () => {
    localStorage.setItem('token', 'abc');
    fetchMock.mockResolvedValue(reply({}));

    await request('/saved');

    expect(fetchMock.mock.calls[0][1].headers.Authorization).toBe('Bearer abc');
  });

  it('без токена заголовка Authorization немає', async () => {
    fetchMock.mockResolvedValue(reply({}));

    await request('/recipes');

    expect(fetchMock.mock.calls[0][1].headers.Authorization).toBeUndefined();
  });

  it('відправляє body як JSON', async () => {
    fetchMock.mockResolvedValue(reply({ ok: true }));

    await request('/auth/login', { method: 'POST', body: { email: 'a@b.com' } });

    const options = fetchMock.mock.calls[0][1];
    expect(options.method).toBe('POST');
    expect(options.body).toBe(JSON.stringify({ email: 'a@b.com' }));
  });

  it('кидає помилку з текстом від сервера', async () => {
    fetchMock.mockResolvedValue(reply({ message: 'Невірний пароль' }, 401));

    await expect(request('/auth/login')).rejects.toThrow('Невірний пароль');
  });

  it('кидає загальну помилку, якщо відповідь не JSON', async () => {
    fetchMock.mockResolvedValue({
      ok: false,
      status: 500,
      json: async () => {
        throw new Error('not json');
      },
    });

    await expect(request('/recipes')).rejects.toThrow('Помилка 500');
  });

  it('повертає null для відповіді 204', async () => {
    fetchMock.mockResolvedValue({ ok: true, status: 204, json: async () => null });

    expect(await request('/saved/1', { method: 'DELETE' })).toBeNull();
  });
});
