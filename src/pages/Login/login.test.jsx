import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import Login from './login.jsx';
import { useAuth } from '../../context/useAuth.js';
import { usePost } from '../../hooks/Post.js';

vi.mock('../../context/useAuth.js');
vi.mock('../../hooks/Post.js');

const mutate = vi.fn();
const login = vi.fn();

function renderLogin(entry = '/login') {
  render(
    <MemoryRouter initialEntries={[entry]}>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<p>Home page</p>} />
        <Route path="/saved" element={<p>Saved page</p>} />
      </Routes>
    </MemoryRouter>
  );
}

function submit() {
  fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'a@b.com' } });
  fireEvent.change(screen.getByLabelText('Password'), { target: { value: '1234' } });
  fireEvent.click(screen.getByRole('button', { name: 'Sign In' }));
}

beforeEach(() => {
  vi.clearAllMocks();
  localStorage.clear();
  useAuth.mockReturnValue({ login });
  usePost.mockReturnValue({ mutate, loading: false, error: null });
});

describe('Login', () => {
  it('відображає форму входу', () => {
    renderLogin();
    expect(screen.getByLabelText('Email')).toBeTruthy();
    expect(screen.getByLabelText('Password')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Sign In' })).toBeTruthy();
  });

  it('після входу зберігає токен, викликає login і веде на головну', async () => {
    const user = { email: 'a@b.com' };
    mutate.mockResolvedValue({ user, token: 'abc' });
    renderLogin();

    submit();

    expect(await screen.findByText('Home page')).toBeTruthy();
    expect(mutate).toHaveBeenCalledWith({ email: 'a@b.com', password: '1234' });
    expect(localStorage.getItem('token')).toBe('abc');
    expect(login).toHaveBeenCalledWith(user);
  });

  it('повертає на сторінку, з якої прийшов користувач', async () => {
    mutate.mockResolvedValue({ user: { email: 'a@b.com' }, token: 'abc' });
    render(
      <MemoryRouter initialEntries={[{ pathname: '/login', state: { from: '/saved' } }]}>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/saved" element={<p>Saved page</p>} />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByText('Увійдіть, щоб переглядати рецепти')).toBeTruthy();
    submit();

    expect(await screen.findByText('Saved page')).toBeTruthy();
  });

  it('при помилці входу лишається на сторінці', async () => {
    mutate.mockRejectedValue(new Error('Невірний email або пароль'));
    renderLogin();

    submit();

    await waitFor(() => expect(mutate).toHaveBeenCalled());
    expect(login).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Sign In' })).toBeTruthy();
  });

  it('показує помилку з хука', () => {
    usePost.mockReturnValue({ mutate, loading: false, error: 'Невірний email або пароль' });
    renderLogin();
    expect(screen.getByText('Невірний email або пароль')).toBeTruthy();
  });

  it('блокує кнопку під час завантаження', () => {
    usePost.mockReturnValue({ mutate, loading: true, error: null });
    renderLogin();
    expect(screen.getByRole('button', { name: 'Вхід...' }).disabled).toBe(true);
  });
});
