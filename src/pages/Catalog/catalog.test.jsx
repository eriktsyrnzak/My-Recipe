import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import Catalog from './catalog.jsx';
import { useFetch } from '../../hooks/Fetch.js';

vi.mock('../../hooks/Fetch.js');
vi.mock('../../components/recipeCard/recipeCard.jsx', () => ({
  default: ({ title }) => <div>{title}</div>,
}));

const recipes = [
  { id: 1, title: 'Борщ', categories: ['Перші страви'] },
  { id: 2, title: 'Шарлотка', categories: ['Випічка та десерти'] },
];

function renderCatalog(url = '/catalog') {
  render(
    <MemoryRouter initialEntries={[url]}>
      <Catalog />
    </MemoryRouter>
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  useFetch.mockReturnValue({ data: recipes, loading: false, error: null });
});

describe('Catalog', () => {
  it('показує завантаження', () => {
    useFetch.mockReturnValue({ data: null, loading: true, error: null });
    renderCatalog();
    expect(screen.getByText('Завантаження...')).toBeTruthy();
  });

  it('показує помилку', () => {
    useFetch.mockReturnValue({ data: null, loading: false, error: 'Failed to fetch' });
    renderCatalog();
    expect(screen.getByText('Помилка: Failed to fetch')).toBeTruthy();
  });

  it('показує всі рецепти без фільтра', () => {
    renderCatalog();
    expect(screen.getByText('Усі рецепти')).toBeTruthy();
    expect(screen.getByText('Борщ')).toBeTruthy();
    expect(screen.getByText('Шарлотка')).toBeTruthy();
  });

  it('фільтрує за категорією з адреси', () => {
    renderCatalog('/catalog?category=Перші страви');
    expect(screen.getByText('Борщ')).toBeTruthy();
    expect(screen.queryByText('Шарлотка')).toBeNull();
  });

  it('показує повідомлення, якщо в категорії немає рецептів', () => {
    renderCatalog('/catalog?category=Салати');
    expect(screen.getByText('У цій категорії поки немає рецептів.')).toBeTruthy();
  });
});
