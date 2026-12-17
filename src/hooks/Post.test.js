import { renderHook, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { usePost } from './Post.js';
import { request } from '../api/guest.js';

vi.mock('../api/guest.js');

beforeEach(() => {
  vi.clearAllMocks();
});

describe('usePost', () => {
  it('відправляє дані та повертає відповідь', async () => {
    request.mockResolvedValue({ ok: true });
    const { result } = renderHook(() => usePost('/auth/login'));

    let response;
    await act(async () => {
      response = await result.current.mutate({ email: 'a@b.com' });
    });

    expect(request).toHaveBeenCalledWith('/auth/login', {
      method: 'POST',
      body: { email: 'a@b.com' },
    });
    expect(response).toEqual({ ok: true });
    expect(result.current.loading).toBe(false);
    expect(result.current.error).toBeNull();
  });

  it('використовує інший метод, якщо його передали', async () => {
    request.mockResolvedValue({});
    const { result } = renderHook(() => usePost('/items/1', 'PUT'));

    await act(async () => {
      await result.current.mutate({ a: 1 });
    });

    expect(request).toHaveBeenCalledWith('/items/1', { method: 'PUT', body: { a: 1 } });
  });

  it('зберігає текст помилки', async () => {
    request.mockRejectedValue(new Error('Невірний пароль'));
    const { result } = renderHook(() => usePost('/auth/login'));

    await act(async () => {
      await expect(result.current.mutate({})).rejects.toThrow('Невірний пароль');
    });

    expect(result.current.error).toBe('Невірний пароль');
    expect(result.current.loading).toBe(false);
  });
});
