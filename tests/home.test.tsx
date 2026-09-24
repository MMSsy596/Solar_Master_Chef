import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App } from '../src/App';

describe('homepage smoke', () => {
  it('shows the project title and renders the ChefChatAssistant by default', () => {
    render(<App />);
    expect(screen.getByText('Solar Master')).toBeInTheDocument();
    expect(screen.getByText('Chef Assistant')).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/Ví dụ: Hôm nay thèm thịt bò/i)).toBeInTheDocument();
  });
});
