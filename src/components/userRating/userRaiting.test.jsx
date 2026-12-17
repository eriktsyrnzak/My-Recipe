import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import UserRating from './userRating.jsx';

describe('UserRating', () => {
  it('показує п’ять зірок', () => {
    render(<UserRating value={3} onChange={() => {}} />);
    expect(screen.getAllByRole('button')).toHaveLength(5);
  });

  it('викликає onChange з номером вибраної зірки', () => {
    const onChange = vi.fn();
    render(<UserRating value={0} onChange={onChange} />);

    fireEvent.click(screen.getAllByRole('button')[3]);

    expect(onChange).toHaveBeenCalledWith(4);
  });
});
