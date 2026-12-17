import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router';
import { describe, it, expect, vi } from 'vitest';
import ProtectedRoute from './protectedRoute.jsx';
import { useAuth } from '../../context/useAuth.js';

vi.mock('../../context/useAuth.js');

function setup() {
  render(
    <MemoryRouter initialEntries={['/saved']}>
      <Routes>
        <Route path="/login" element={<p>Login page</p>} />
        <Route element={<ProtectedRoute />}>
          <Route path="/saved" element={<p>Secret page</p>} />
        </Route>
      </Routes>
    </MemoryRouter>
  );
}

describe('ProtectedRoute', () => {
  it('перекидає гостя на /login', () => {
    useAuth.mockReturnValue({ user: null });
    setup();
    expect(screen.getByText('Login page')).toBeTruthy();
    expect(screen.queryByText('Secret page')).toBeNull();
  });

  it('пускає авторизованого користувача', () => {
    useAuth.mockReturnValue({ user: { email: 'a@b.com' } });
    setup();
    expect(screen.getByText('Secret page')).toBeTruthy();
  });
});
