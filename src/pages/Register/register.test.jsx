import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import Register from './register.jsx';
import { useAuth } from '../../context/useAuth.js';
import { usePost } from '../../hooks/Post.js';

vi.mock('../../context/useAuth.js');
vi.mock('../../hooks/Post.js');

const mutate = vi.fn();
const login = vi.fn();

function renderRegister() {
  render(
    <MemoryRouter initialEntries={['/register']}>
      <Routes>
        <Route path="/register" element={<Register />} />
        <Route path="/" element={<p>Home page</p>} />
        <Route path="/login" element={<p>Login page</p>} />
      </Routes>
    </MemoryRouter>
  );
}

function fillAndSubmit(values = {}) {
  const v = {
    nickname: 'erik',
    age: '18',
    email: 'a@b.com',
    password: '1234',
    confirm: '1234',
    ...values,
  };
  fireEvent.change(screen.getByLabelText('Нікнейм'), { target: { value: v.nickname } });
  fireEvent.change(screen.getByLabelText('Вік'), { target: { value: v.age } });
  fireEvent.change(screen.getByLabelText('Email'), { target: { value: v.email } });
  fireEvent.change(screen.getByLabelText('Password'), { target: { value: v.password } });
  fireEvent.change(screen.getByLabelText('Repeat password'), {
    target: { value: v.confirm },
  });
  fireEvent.submit(screen.getByRole('button', { name: 'Sign Up' }).closest('form'));
}

beforeEach(() => {
  vi.clearAllMocks();
  localStorage.clear();
  useAuth.mockReturnValue({ login });
  usePost.mockReturnValue({ mutate, loading: false, error: null });
});

describe('Register', () => {
  it('відображає всі поля форми', () => {
    renderRegister();
    expect(screen.getByLabelText('Нікнейм')).toBeTruthy();
    expect(screen.getByLabelText('Вік')).toBeTruthy();
    expect(screen.getByLabelText('Email')).toBeTruthy();
    expect(screen.getByLabelText('Password')).toBeTruthy();
    expect(screen.getByLabelText('Repeat password')).toBeTruthy();
  });

  it('перевіряє нікнейм', () => {
    renderRegister();
    fillAndSubmit({ nickname: 'a' });
    expect(screen.getByText('Нікнейм мінімум 2 символи')).toBeTruthy();
    expect(mutate).not.toHaveBeenCalled();
  });

  it('перевіряє вік', () => {
    renderRegister();
    fillAndSubmit({ age: '0' });
    expect(screen.getByText('Вкажіть вік від 1 до 120')).toBeTruthy();
    expect(mutate).not.toHaveBeenCalled();
  });

  it('перевіряє довжину пароля', () => {
    renderRegister();
    fillAndSubmit({ password: '12', confirm: '12' });
    expect(screen.getByText('Пароль мінімум 4 символи')).toBeTruthy();
    expect(mutate).not.toHaveBeenCalled();
  });

  it('перевіряє збіг паролів', () => {
    renderRegister();
    fillAndSubmit({ confirm: '9999' });
    expect(screen.getByText('Паролі не збігаються')).toBeTruthy();
    expect(mutate).not.toHaveBeenCalled();
  });

  it('успішна реєстрація: токен, login і перехід на головну', async () => {
    const user = { email: 'a@b.com', nickname: 'erik', age: 18 };
    mutate.mockResolvedValue({ user, token: 'tok' });
    renderRegister();

    fillAndSubmit();

    expect(await screen.findByText('Home page')).toBeTruthy();
    expect(mutate).toHaveBeenCalledWith({
      email: 'a@b.com',
      nickname: 'erik',
      age: 18,
      password: '1234',
    });
    expect(localStorage.getItem('token')).toBe('tok');
    expect(login).toHaveBeenCalledWith(user);
  });

  it('якщо користувач існує, показує помилку й посилання на вхід', () => {
    usePost.mockReturnValue({
      mutate,
      loading: false,
      error: 'Такий користувач уже існує',
    });
    renderRegister();
    expect(screen.getByText('Такий користувач уже існує')).toBeTruthy();
    expect(screen.getByText('Увійти з цим email')).toBeTruthy();
  });

  it('блокує кнопку під час реєстрації', () => {
    usePost.mockReturnValue({ mutate, loading: true, error: null });
    renderRegister();
    expect(screen.getByRole('button', { name: 'Реєстрація...' }).disabled).toBe(true);
  });
});
