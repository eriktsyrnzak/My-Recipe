import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import RecipeCard from './recipeCard.jsx';
import { useAuth } from '../../context/useAuth.js';

const navigate = vi.hoisted(() => vi.fn());

vi.mock('react-router', async (importOriginal) => ({
  ...(await importOriginal()),
  useNavigate: () => navigate,
}));
vi.mock('../../context/useAuth.js');

const toggleSave = vi.fn();
const recipe = { id: 3, title: 'Шарлотка', rating: 5, color: '#e9c98b' };

function renderCard(url = '/catalog?category=Десерти') {
  render(
    <MemoryRouter initialEntries={[url]}>
      <RecipeCard {...recipe} />
    </MemoryRouter>
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  useAuth.mockReturnValue({ user: { email: 'a@b.com' }, savedIds: [], toggleSave });
});

describe('RecipeCard', () => {
  it('показує назву, рейтинг і посилання на рецепт', () => {
    renderCard();
    expect(screen.getByText('Шарлотка')).toBeTruthy();
    expect(screen.getByLabelText('Оцінка 5 з 5')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Шарлотка' }).getAttribute('href')).toBe('/recipe/3');
  });

  it('користувач зберігає рецепт', () => {
    renderCard();
    fireEvent.click(screen.getByRole('button', { name: 'Зберегти рецепт' }));
    expect(toggleSave).toHaveBeenCalledWith(3);
    expect(navigate).not.toHaveBeenCalled();
  });

  it('збережений рецепт позначений і має інший підпис', () => {
    useAuth.mockReturnValue({ user: { email: 'a@b.com' }, savedIds: [3], toggleSave });
    renderCard();
    const button = screen.getByRole('button', { name: 'Прибрати зі збережених' });
    expect(button.getAttribute('aria-pressed')).toBe('true');
  });

  it('гість перенаправляється на вхід і нічого не зберігає', () => {
    useAuth.mockReturnValue({ user: null, savedIds: [], toggleSave });
    renderCard('/catalog?category=Десерти');

    fireEvent.click(screen.getByRole('button', { name: 'Зберегти рецепт' }));

    expect(toggleSave).not.toHaveBeenCalled();
    expect(navigate).toHaveBeenCalledWith('/login', {
      state: { from: '/catalog?category=Десерти' },
    });
  });
});
