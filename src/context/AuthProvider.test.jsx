import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import AuthProvider from './AuthProvider.jsx';
import { useAuth } from './useAuth.js';
import { request } from '../api/guest.js';

vi.mock('../api/guest.js');

function Consumer() {
  const { user, savedIds, myRatings, login, logout, toggleSave, rate } = useAuth();
  return (
    <div>
      <p data-testid="user">{user ? user.email : 'guest'}</p>
      <p data-testid="saved">{savedIds.join(',')}</p>
      <p data-testid="ratings">{JSON.stringify(myRatings)}</p>
      <button onClick={() => login({ email: 'a@b.com' })}>login</button>
      <button onClick={() => login('s@b.com')}>login-string</button>
      <button onClick={logout}>logout</button>
      <button onClick={() => toggleSave(5)}>save</button>
      <button onClick={() => rate(5, 4)}>rate</button>
    </div>
  );
}

function renderProvider() {
  render(
    <AuthProvider>
      <Consumer />
    </AuthProvider>
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  localStorage.clear();
  request.mockImplementation(async (path, options) => {
    if (path === '/saved' && !options) return [1, 2];
    if (path === '/ratings' && !options) return { 1: 5 };
    if (path === '/saved/5') return [1, 2, 5];
    if (path === '/ratings') return { 1: 5, 5: 4 };
    return null;
  });
});

describe('AuthProvider', () => {
  it('спочатку користувач гість', () => {
    renderProvider();
    expect(screen.getByTestId('user').textContent).toBe('guest');
    expect(screen.getByTestId('saved').textContent).toBe('');
  });

  it('після входу підтягує збережене й оцінки з сервера', async () => {
    renderProvider();
    fireEvent.click(screen.getByText('login'));

    await waitFor(() => expect(screen.getByTestId('saved').textContent).toBe('1,2'));
    expect(screen.getByTestId('user').textContent).toBe('a@b.com');
    expect(screen.getByTestId('ratings').textContent).toBe('{"1":5}');
  });

  it('login приймає і рядок з email', async () => {
    renderProvider();
    fireEvent.click(screen.getByText('login-string'));
    expect(screen.getByTestId('user').textContent).toBe('s@b.com');
    await waitFor(() => expect(screen.getByTestId('saved').textContent).toBe('1,2'));
  });

  it('toggleSave надсилає запит і оновлює список', async () => {
    renderProvider();
    fireEvent.click(screen.getByText('login'));
    await waitFor(() => expect(screen.getByTestId('saved').textContent).toBe('1,2'));

    fireEvent.click(screen.getByText('save'));

    await waitFor(() => expect(screen.getByTestId('saved').textContent).toBe('1,2,5'));
    expect(request).toHaveBeenCalledWith('/saved/5', { method: 'POST' });
  });

  it('rate надсилає оцінку й оновлює оцінки', async () => {
    renderProvider();
    fireEvent.click(screen.getByText('login'));
    await waitFor(() => expect(screen.getByTestId('saved').textContent).toBe('1,2'));

    fireEvent.click(screen.getByText('rate'));

    await waitFor(() => expect(screen.getByTestId('ratings').textContent).toBe('{"1":5,"5":4}'));
    expect(request).toHaveBeenCalledWith('/ratings', {
      method: 'POST',
      body: { recipeId: 5, value: 4 },
    });
  });

  it('для гостя toggleSave і rate нічого не роблять', () => {
    renderProvider();
    fireEvent.click(screen.getByText('save'));
    fireEvent.click(screen.getByText('rate'));
    expect(request).not.toHaveBeenCalled();
  });

  it('logout видаляє токен і користувача', async () => {
    localStorage.setItem('token', 'abc');
    renderProvider();
    fireEvent.click(screen.getByText('login'));
    await waitFor(() => expect(screen.getByTestId('user').textContent).toBe('a@b.com'));

    fireEvent.click(screen.getByText('logout'));

    expect(screen.getByTestId('user').textContent).toBe('guest');
    expect(localStorage.getItem('token')).toBeNull();
  });

  it('виходить з акаунта, якщо сервер відповів про відсутність авторизації', async () => {
    request.mockRejectedValue(new Error('Потрібна авторизація'));
    localStorage.setItem('token', 'old');
    renderProvider();

    fireEvent.click(screen.getByText('login'));

    await waitFor(() => expect(screen.getByTestId('user').textContent).toBe('guest'));
    expect(localStorage.getItem('token')).toBeNull();
  });
});
