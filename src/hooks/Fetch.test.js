import { renderHook, waitFor, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { useFetch } from './Fetch.js';
import { request } from '../api/guest.js';

vi.mock('../api/guest.js');

beforeEach(() => {
  vi.clearAllMocks();
});

describe('useFetch', () => {
  it('завантажує дані', async () => {
    request.mockResolvedValue([{ id: 1 }]);
    const { result } = renderHook(() => useFetch('/recipes'));

    expect(result.current.loading).toBe(true);
    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(result.current.data).toEqual([{ id: 1 }]);
    expect(result.current.error).toBeNull();
  });

  it('повертає помилку, якщо запит впав', async () => {
    request.mockRejectedValue(new Error('Помилка 500'));
    const { result } = renderHook(() => useFetch('/recipes'));

    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(result.current.error).toBe('Помилка 500');
    expect(result.current.data).toBeNull();
  });

  it('ігнорує AbortError', async () => {
    const abort = new Error('aborted');
    abort.name = 'AbortError';
    request.mockRejectedValue(abort);
    const { result } = renderHook(() => useFetch('/recipes'));

    await act(async () => {
      await Promise.resolve();
    });

    expect(result.current.error).toBeNull();
  });

  it('refetch робить запит ще раз', async () => {
    request.mockResolvedValue([]);
    const { result } = renderHook(() => useFetch('/recipes'));
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(request).toHaveBeenCalledTimes(1);

    act(() => result.current.refetch());

    await waitFor(() => expect(request).toHaveBeenCalledTimes(2));
  });

  it('при зміні адреси завантажує нові дані', async () => {
    request.mockImplementation(async (path) => path);
    const { result, rerender } = renderHook(({ path }) => useFetch(path), {
      initialProps: { path: '/a' },
    });
    await waitFor(() => expect(result.current.data).toBe('/a'));

    rerender({ path: '/b' });

    await waitFor(() => expect(result.current.data).toBe('/b'));
  });
});
