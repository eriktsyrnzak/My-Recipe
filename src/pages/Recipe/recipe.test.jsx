import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import Recipe from './recipe.jsx';
import { recipes } from '../../data/recipes.js';
import { useAuth } from '../../context/useAuth.js';

vi.mock('../../context/useAuth.js');
vi.mock('../../components/userRating/userRating.jsx', () => ({
  default: ({ value, onChange }) => <button onClick={() => onChange(4)}>stars:{value}</button>,
}));

const toggleSave = vi.fn();
const rate = vi.fn();
const first = recipes[0];

function renderRecipe(id = first.id) {
  render(
    <MemoryRouter initialEntries={[`/recipe/${id}`]}>
      <Routes>
        <Route path="/recipe/:id" element={<Recipe />} />
      </Routes>
    </MemoryRouter>
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  useAuth.mockReturnValue({ savedIds: [], toggleSave, myRatings: {}, rate });
});

describe('Recipe', () => {
  it('показує назву, інгредієнти й кроки', () => {
    renderRecipe();
    expect(screen.getByRole('heading', { level: 1, name: first.title })).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Інгредієнти' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Приготування' })).toBeTruthy();
    expect(screen.getByText('Змішайте яйця з цукром і молоком.')).toBeTruthy();
  });

  it('показує повідомлення, якщо рецепта немає', () => {
    renderRecipe(9999);
    expect(screen.getByText('Рецепт не знайдено')).toBeTruthy();
    expect(screen.getByText('До списку рецептів')).toBeTruthy();
  });

  it('кнопка «Зберегти» викликає toggleSave', () => {
    renderRecipe();
    fireEvent.click(screen.getByRole('button', { name: 'Зберегти' }));
    expect(toggleSave).toHaveBeenCalledWith(first.id);
  });

  it('для збереженого рецепта кнопка має текст «Збережено»', () => {
    useAuth.mockReturnValue({ savedIds: [first.id], toggleSave, myRatings: {}, rate });
    renderRecipe();
    expect(screen.getByRole('button', { name: 'Збережено' })).toBeTruthy();
  });

  it('показує оцінку користувача й відправляє нову', () => {
    useAuth.mockReturnValue({
      savedIds: [],
      toggleSave,
      myRatings: { [first.id]: 3 },
      rate,
    });
    renderRecipe();

    fireEvent.click(screen.getByText('stars:3'));

    expect(rate).toHaveBeenCalledWith(first.id, 4);
  });

  it('без оцінки користувача значення 0', () => {
    renderRecipe();
    expect(screen.getByText('stars:0')).toBeTruthy();
  });
});
