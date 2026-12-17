import { renderHook, act } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { useFetch } from './Fetch.js';
import { request } from '../api/guest.js';

vi.mock('../api/guest.js');

describe('useFetch: відповідь після закриття сторінки', () => {
  it('не оновлює стан, якщо компонент уже розмонтовано', async () => {
    let resolveRequest;
    request.mockReturnValue(
      new Promise((resolve) => {
        resolveRequest = resolve;
      })
    );

    const { result, unmount } = renderHook(() => useFetch('/recipes'));
    expect(result.current.loading).toBe(true);

    unmount();
    await act(async () => {
      resolveRequest([{ id: 1 }]);
      await Promise.resolve();
    });

    expect(result.current.data).toBeNull();
  });
});
