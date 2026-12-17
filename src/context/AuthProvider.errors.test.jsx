import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import AuthProvider from './AuthProvider.jsx';
import { useAuth } from './useAuth.js';
import { request } from '../api/guest.js';

vi.mock('../api/guest.js');

function Consumer() {
  const { user, error, login, toggleSave, rate } = useAuth();
  return (
    <div>
      <p data-testid="user">{user ? user.email : 'guest'}</p>
      <p data-testid="error">{error ?? 'no-error'}</p>
      <button onClick={() => login({ email: 'a@b.com' })}>login</button>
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
});

describe('AuthProvider: помилки та відновлення', () => {
  it('відновлює користувача зі збереженого значення', async () => {
    localStorage.setItem('myrecipe-user', JSON.stringify({ email: 'saved@b.com' }));
    request.mockResolvedValue([]);
    renderProvider();

    expect(screen.getByTestId('user').textContent).toBe('saved@b.com');
    await waitFor(() => expect(request).toHaveBeenCalledWith('/saved'));
  });

  it('ігнорує пошкоджені дані в localStorage', () => {
    localStorage.setItem('myrecipe-user', '{broken json');
    renderProvider();
    expect(screen.getByTestId('user').textContent).toBe('guest');
  });

  it('показує помилку, якщо дані не завантажились', async () => {
    request.mockRejectedValue(new Error('Сервер недоступний'));
    renderProvider();

    fireEvent.click(screen.getByText('login'));

    await waitFor(() => expect(screen.getByTestId('error').textContent).toBe('Сервер недоступний'));
    expect(screen.getByTestId('user').textContent).toBe('a@b.com');
  });

  it('показує помилку, якщо збереження не вдалось', async () => {
    request.mockImplementation(async (path) => {
      if (path === '/saved/5') throw new Error('Помилка збереження');
      return path === '/ratings' ? {} : [];
    });
    renderProvider();
    fireEvent.click(screen.getByText('login'));

    fireEvent.click(screen.getByText('save'));

    await waitFor(() => expect(screen.getByTestId('error').textContent).toBe('Помилка збереження'));
  });

  it('показує помилку, якщо оцінка не відправилась', async () => {
    request.mockImplementation(async (path, options) => {
      if (path === '/ratings' && options) throw new Error('Помилка оцінки');
      return path === '/ratings' ? {} : [];
    });
    renderProvider();
    fireEvent.click(screen.getByText('login'));

    fireEvent.click(screen.getByText('rate'));

    await waitFor(() => expect(screen.getByTestId('error').textContent).toBe('Помилка оцінки'));
  });
});
