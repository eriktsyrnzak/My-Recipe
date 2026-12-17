import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import Header from './header.jsx';
import { useAuth } from '../../context/useAuth.js';

vi.mock('../../context/useAuth.js');

const logout = vi.fn();

function renderHeader() {
  render(
    <MemoryRouter>
      <Header />
    </MemoryRouter>
  );
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe('Header', () => {
  it('для гостя показує посилання на вхід і реєстрацію', () => {
    useAuth.mockReturnValue({ user: null, logout });
    renderHeader();
    expect(screen.getByText('Вхід/Реєстрація')).toBeTruthy();
    expect(screen.queryByText('Вийти')).toBeNull();
  });

  it('показує навігацію та категорії', () => {
    useAuth.mockReturnValue({ user: null, logout });
    renderHeader();
    expect(screen.getByText('Головна')).toBeTruthy();
    expect(screen.getByText('Про нас')).toBeTruthy();
    expect(screen.getByText('Випічка та десерти')).toBeTruthy();
  });

  it('для користувача показує літеру в аватарі й меню акаунта', () => {
    useAuth.mockReturnValue({ user: { email: 'abc@b.com' }, logout });
    renderHeader();
    expect(screen.getByRole('button', { name: 'Акаунт' }).textContent).toBe('A');
    expect(screen.getByText('Збережені')).toBeTruthy();
    expect(screen.queryByText('Вхід/Реєстрація')).toBeNull();
  });

  it('кнопка «Вийти» викликає logout', () => {
    useAuth.mockReturnValue({ user: { email: 'abc@b.com' }, logout });
    renderHeader();
    fireEvent.click(screen.getByText('Вийти'));
    expect(logout).toHaveBeenCalled();
  });
});
