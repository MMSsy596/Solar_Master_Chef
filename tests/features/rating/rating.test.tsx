import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { RatingComponent } from '../../../src/features/rating/RatingComponent';
import { getRecipeRatings, saveRecipeRating } from '../../../src/features/rating/ratingStorage';



describe('RatingComponent (Đánh giá cá nhân & Ghi chú)', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('lưu và lấy đánh giá cá nhân thành công trong storage cục bộ', () => {
    const recipeId = 'recipe-pho-bo';
    saveRecipeRating({
      recipeId,
      rating: 5,
      notes: 'Nước dùng rất trong và ngọt tự nhiên',
      createdAt: '2026-09-22T10:00:00Z',
    });

    const ratings = getRecipeRatings(recipeId);
    expect(ratings).toHaveLength(1);
    expect(ratings[0].rating).toBe(5);
    expect(ratings[0].notes).toBe('Nước dùng rất trong và ngọt tự nhiên');
  });

  it('cho phép người dùng chọn số sao, nhập ghi chú và bấm lưu', () => {
    const recipeId = 'recipe-bo-xao';
    render(<RatingComponent recipeId={recipeId} recipeTitle="Thịt bò xào hành tây" />);

    // Kiểm tra hiển thị tiêu đề món
    expect(screen.getByText(/Đánh giá & Trải nghiệm/i)).toBeInTheDocument();
    expect(screen.getByText(/Thịt bò xào hành tây/i)).toBeInTheDocument();

    // Chọn 4 sao
    const star4 = screen.getByLabelText('4 sao');
    fireEvent.click(star4);

    // Nhập ghi chú
    const notesInput = screen.getByPlaceholderText(/Lần sau cần thêm chút muối/i);
    fireEvent.change(notesInput, { target: { value: 'Bò mềm, ướp vừa miệng' } });

    // Bấm nút Lưu đánh giá
    const saveButton = screen.getByRole('button', { name: /Lưu đánh giá/i });
    fireEvent.click(saveButton);

    // Kiểm tra hiển thị trong danh sách lịch sử đánh giá
    expect(screen.getByText(/Bò mềm, ướp vừa miệng/i)).toBeInTheDocument();
    expect(screen.getByText(/Đã lưu đánh giá thành công/i)).toBeInTheDocument();
  });

  it('không cho phép lưu nếu chưa chọn số sao', () => {
    const recipeId = 'recipe-bo-xao';
    render(<RatingComponent recipeId={recipeId} recipeTitle="Thịt bò xào hành tây" />);

    const saveButton = screen.getByRole('button', { name: /Lưu đánh giá/i });
    fireEvent.click(saveButton);

    expect(screen.getByText(/Vui lòng chọn số sao đánh giá/i)).toBeInTheDocument();
  });
});
