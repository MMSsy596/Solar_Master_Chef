import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ChefChatAssistant } from '../../../src/features/chat/ChefChatAssistant';
import { defaultCatalogBundle } from '../../../src/data/defaultCatalog';

describe('ChefChatAssistant UI Component', () => {
  it('renders correctly with title and quick prompt chips', () => {
    render(<ChefChatAssistant catalog={defaultCatalogBundle} />);

    expect(screen.getByText('Trợ lý Bếp Trưởng')).toBeInTheDocument();
    expect(
      screen.getByPlaceholderText(/Hôm nay thèm thịt bò/i)
    ).toBeInTheDocument();
    expect(screen.getByText('Hôm nay muốn ăn thịt bò')).toBeInTheDocument();
  });

  it('triggers recommendation when clicking a sample prompt chip', () => {
    const handleSelect = vi.fn();
    render(
      <ChefChatAssistant
        catalog={defaultCatalogBundle}
        onSelectRecipeForMenu={handleSelect}
      />
    );

    // Click chip "Hôm nay muốn ăn thịt bò"
    const beefChip = screen.getByText('Hôm nay muốn ăn thịt bò');
    fireEvent.click(beefChip);

    // Hiển thị lời nhắn của Bếp Trưởng và các nhóm món
    expect(screen.getByText(/Bếp Trưởng đã tìm thấy các món thơm ngon/i)).toBeInTheDocument();
    expect(screen.getByText('Món Chính Đậm Đà')).toBeInTheDocument();
    expect(screen.getByText('Món Canh & Rau Tươi Mát')).toBeInTheDocument();
    expect(screen.getByText('Đồ Uống & Tráng Miệng Kèm Theo')).toBeInTheDocument();

    // Tìm và bấm nút "+ Thêm vào mâm"
    const addButtons = screen.getAllByRole('button', { name: /\+ Thêm vào mâm/i });
    expect(addButtons.length).toBeGreaterThan(0);
    fireEvent.click(addButtons[0]);

    expect(handleSelect).toHaveBeenCalledTimes(1);
  });

  it('handles manual typed query and submit via Enter or button', () => {
    const handleSelect = vi.fn();
    render(
      <ChefChatAssistant
        catalog={defaultCatalogBundle}
        onSelectRecipeForMenu={handleSelect}
      />
    );

    const input = screen.getByPlaceholderText(/Hôm nay thèm thịt bò/i);
    fireEvent.change(input, { target: { value: 'Bữa tối thanh đạm ít calo' } });

    const submitBtn = screen.getByRole('button', { name: /Gợi ý ngay/i });
    fireEvent.click(submitBtn);

    expect(screen.getByText(/thanh đạm, giàu chất xơ/i)).toBeInTheDocument();
  });
});
