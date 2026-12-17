import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import Rating from './rating.jsx';

describe('Rating', () => {
  it('має підпис з оцінкою', () => {
    render(<Rating value={4.5} />);
    expect(screen.getByLabelText('Оцінка 4.5 з 5')).toBeTruthy();
  });

  it('малює п’ять зірок і частково заповнює останню', () => {
    render(<Rating value={2.5} />);
    const widths = screen.getAllByText('★').map((el) => el.style.width);
    expect(widths).toEqual(['100%', '100%', '50%', '0%', '0%']);
  });

  it('за замовчуванням значення 0', () => {
    render(<Rating />);
    expect(screen.getByLabelText('Оцінка 0 з 5')).toBeTruthy();
    const widths = screen.getAllByText('★').map((el) => el.style.width);
    expect(widths.every((w) => w === '0%')).toBe(true);
  });

  it('підтримує інше максимальне значення', () => {
    render(<Rating value={3} max={3} />);
    expect(screen.getAllByText('★')).toHaveLength(3);
  });
});
