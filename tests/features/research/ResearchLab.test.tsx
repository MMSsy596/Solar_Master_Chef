import { describe, expect, it } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ResearchLabPage } from '../../../src/features/research/ResearchLabPage.tsx';

describe('C07: Research Lab UI', () => {
  it('renders research lab page with title and query form', () => {
    render(<ResearchLabPage />);
    expect(screen.getByText(/Research Lab — Động Cơ Nghiên Cứu/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Tên món ăn muốn nghiên cứu/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Bắt đầu nghiên cứu/i })).toBeInTheDocument();
  });

  it('runs mock research and displays dossier results and tabs', async () => {
    render(<ResearchLabPage />);

    const submitBtn = screen.getByRole('button', { name: /Bắt đầu nghiên cứu/i });
    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(screen.getByText(/Chỉ số bao phủ bằng chứng/i)).toBeInTheDocument();
    });

    expect(screen.getByRole('button', { name: /Biến thể/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Nguồn tài liệu/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Xuất dữ liệu \/ AI Prompt/i })).toBeInTheDocument();
  });
});
