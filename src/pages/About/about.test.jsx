import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import About from './about.jsx';

describe('About', () => {
  it('показує заголовок і історію', () => {
    render(<About />);
    expect(screen.getByRole('heading', { level: 1, name: 'Про нас' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Наша історія' })).toBeTruthy();
  });

  it('показує статистику', () => {
    render(<About />);
    expect(screen.getByText('500+')).toBeTruthy();
    expect(screen.getByText('Рецептів')).toBeTruthy();
    expect(screen.getByText('4.8')).toBeTruthy();
  });
});
