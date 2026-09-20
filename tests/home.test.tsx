import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App } from '../src/App';

describe('homepage smoke', () => {
  it('shows the project title and describes the upcoming wiki without pretending recipes exist', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: 'Solar Master Chef' })).toBeInTheDocument();
    expect(screen.getByText(/đang xây dựng/i)).toBeInTheDocument();
  });
});
