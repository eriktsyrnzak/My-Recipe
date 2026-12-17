import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import Saved from './saved.jsx';
import { recipes } from '../../data/recipes.js';
import { useAuth } from '../../context/useAuth.js';

vi.mock('../../context/useAuth.js');
vi.mock('../../components/recipeCard/recipeCard.jsx', () => ({
  default: ({ title }) => <div>{title}</div>,
}));

function renderSaved() {
  render(
    <MemoryRouter>
      <Saved />
    </MemoryRouter>
  );
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe('Saved', () => {
  it('показує лише збережені рецепти', () => {
    useAuth.mockReturnValue({ savedIds: [recipes[0].id] });
    renderSaved();
    expect(screen.getByText(recipes[0].title)).toBeTruthy();
    expect(screen.queryByText(recipes[1].title)).toBeNull();
  });

  it('якщо нічого не збережено, показує підказку з посиланням на каталог', () => {
    useAuth.mockReturnValue({ savedIds: [] });
    renderSaved();
    expect(screen.getByText(/Ви ще нічого не зберегли/)).toBeTruthy();
    expect(screen.getByRole('link', { name: 'каталозі' }).getAttribute('href')).toBe('/catalog');
  });
});
