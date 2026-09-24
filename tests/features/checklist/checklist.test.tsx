import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ChecklistPage } from '../../../src/features/checklist/ChecklistPage';
import { allocation, recipe, ingredient } from '../../fixtures/contract';
import type { AllocationResult, Recipe, Ingredient, MenuSelection } from '../../../src/domain/types';

describe('T13 - ChecklistPage component', () => {
  const fixtureAlloc = structuredClone(allocation) as AllocationResult;
  const fixtureRecipe = structuredClone(recipe) as Recipe;
  fixtureRecipe.safetyReview = { reviewedAt: '2026-09-01T00:00:00Z', reviewedBy: 'tester' };

  const testAnnotations = {
    'fixture-dish': {
      'prep': { stage: 'prep' as const, handlingType: 'raw' as const, passiveMinutes: 0 },
      'cook': { stage: 'cook' as const, handlingType: 'cooked' as const, passiveMinutes: 0 },
    },
  };

  const fixtureIng = structuredClone(ingredient) as Ingredient;

  const selections: MenuSelection[] = [
    { schemaVersion: 1, selectionId: 'selection-a', recipeId: 'fixture-dish', servings: 4 },
  ];

  it('renders shopping checklist with shortage items from allocation', () => {
    render(
      <ChecklistPage
        allocation={fixtureAlloc}
        selections={selections}
        recipes={[fixtureRecipe]}
        ingredients={[fixtureIng]}
        annotations={testAnnotations}
      />
    );

    expect(screen.getByRole('heading', { name: /Danh sách Mua sắm & Nấu nướng/i })).toBeInTheDocument();
    expect(screen.getByText('Nguyên liệu giả lập')).toBeInTheDocument();
    expect(screen.getByText(/Thiếu:/i)).toBeInTheDocument();
  });

  it('allows checking off shopping items', () => {
    render(
      <ChecklistPage
        allocation={fixtureAlloc}
        selections={selections}
        recipes={[fixtureRecipe]}
        ingredients={[fixtureIng]}
      />
    );

    const checkbox = screen.getByRole('checkbox');
    expect(checkbox).not.toBeChecked();

    fireEvent.click(checkbox);
    expect(checkbox).toBeChecked();
    expect(screen.getByText((_, el) => el?.textContent?.trim() === 'Đã mua: 1 / 1 món')).toBeInTheDocument();
  });

  it('switches to cooking tab and displays scheduled steps from T09', () => {
    render(
      <ChecklistPage
        allocation={fixtureAlloc}
        selections={selections}
        recipes={[fixtureRecipe]}
        ingredients={[fixtureIng]}
        annotations={testAnnotations}
        asOfDate="2026-09-24"
      />
    );

    const cookingTabBtn = screen.getByRole('button', { name: /Lịch Nấu Tuần Tự/i });
    fireEvent.click(cookingTabBtn);

    expect(screen.getByText(/Lịch trình nấu nướng tuần tự/i)).toBeInTheDocument();
    expect(screen.getByText(/Bước giả lập A/i)).toBeInTheDocument();
    expect(screen.getByText(/Bước giả lập B/i)).toBeInTheDocument();

    // Check off step A
    const checkboxes = screen.getAllByRole('checkbox');
    fireEvent.click(checkboxes[0]);
    expect(checkboxes[0]).toBeChecked();
  });

  it('calls onNavigateToMenu when back button is clicked', () => {
    const onNavMock = vi.fn();
    render(
      <ChecklistPage
        allocation={fixtureAlloc}
        selections={selections}
        recipes={[fixtureRecipe]}
        ingredients={[fixtureIng]}
        onNavigateToMenu={onNavMock}
      />
    );

    const backBtn = screen.getByRole('button', { name: /Quay lại Thực đơn/i });
    fireEvent.click(backBtn);
    expect(onNavMock).toHaveBeenCalled();
  });

  it('chuyển sang tab đánh giá và hiển thị form đánh giá cho các món trong thực đơn', () => {
    render(
      <ChecklistPage
        allocation={fixtureAlloc}
        selections={selections}
        recipes={[fixtureRecipe]}
        ingredients={[fixtureIng]}
      />
    );

    const ratingTabBtn = screen.getByRole('button', { name: /Đánh Giá/i });
    fireEvent.click(ratingTabBtn);

    expect(screen.getByText(/Đánh giá món ăn/i)).toBeInTheDocument();
    expect(screen.getByText(/Món.*giả lập/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Lưu đánh giá/i })).toBeInTheDocument();
  });

  it('hiển thị thông tin chọn mua trung thực khi chưa có hướng dẫn được kiểm duyệt', () => {
    render(
      <ChecklistPage
        allocation={fixtureAlloc}
        selections={selections}
        recipes={[fixtureRecipe]}
        ingredients={[fixtureIng]}
      />
    );

    // Ban đầu chưa mở mẹo
    expect(screen.queryByText(/Mẹo chọn:/i)).not.toBeInTheDocument();

    // Bấm nút xem mẹo
    const tipBtn = screen.getByRole('button', { name: /Thông tin chọn mua/i });
    fireEvent.click(tipBtn);

    // Mẹo đã xuất hiện
    expect(screen.getByText(/💡 Mẹo:/i)).toBeInTheDocument();
    expect(screen.getByText(/Chưa có hướng dẫn chọn mua đã được kiểm duyệt/i)).toBeInTheDocument();

    // Bấm lại để ẩn

    const hideTipBtn = screen.getByRole('button', { name: /Ẩn mẹo/i });
    fireEvent.click(hideTipBtn);
    expect(screen.queryByText(/Mẹo chọn:/i)).not.toBeInTheDocument();
  });

  it('hỗ trợ thêm thành viên nhóm, phân công mua sắm và lọc theo người phụ trách', async () => {
    render(
      <ChecklistPage
        allocation={fixtureAlloc}
        selections={selections}
        recipes={[fixtureRecipe]}
        ingredients={[fixtureIng]}
      />
    );

    // Mở bảng phân công nhóm
    const groupToggleBtn = screen.getByRole('button', { name: /Phân công/i });
    fireEvent.click(groupToggleBtn);

    // Nhập tên thành viên mới
    const memberInput = screen.getByPlaceholderText(/Thêm người/i);
    fireEvent.change(memberInput, { target: { value: 'Nam' } });
    const addMemberBtn = screen.getByRole('button', { name: /\+ Thêm/i });
    fireEvent.click(addMemberBtn);

    // Thành viên Nam đã có trong dropdown phân công
    const assignSelect = screen.getByLabelText(/Giao cho:/i);
    expect(assignSelect).toBeInTheDocument();
    fireEvent.change(assignSelect, { target: { value: 'Nam' } });
    expect(assignSelect).toHaveValue('Nam');

    // Lọc theo người phụ trách
    const filterSelect = screen.getByLabelText(/Lọc người phụ trách:/i);
    fireEvent.change(filterSelect, { target: { value: 'Bản thân' } });

    // Khi lọc theo Bản thân, món được gán cho Nam sẽ bị ẩn
    await waitFor(() => {
      expect(screen.queryByText('Nguyên liệu giả lập')).not.toBeInTheDocument();
    });

    // Chuyển lại lọc theo Nam -> món xuất hiện
    fireEvent.change(filterSelect, { target: { value: 'Nam' } });
    await waitFor(() => {
      expect(screen.getByText('Nguyên liệu giả lập')).toBeInTheDocument();
    });
  });

  it('cho phép mở modal chia sẻ và nhập mã chia sẻ nhóm', () => {
    render(
      <ChecklistPage
        allocation={fixtureAlloc}
        selections={selections}
        recipes={[fixtureRecipe]}
        ingredients={[fixtureIng]}
      />
    );

    const shareBtn = screen.getByRole('button', { name: /Chia sẻ/i });
    fireEvent.click(shareBtn);

    expect(screen.getByText(/Dữ liệu được đóng gói/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Sao chép/i })).toBeInTheDocument();

    // Đóng modal
    const closeBtn = screen.getByRole('button', { name: /Đóng/i });
    fireEvent.click(closeBtn);
    expect(screen.queryByText(/Liên kết chia sẻ danh sách/i)).not.toBeInTheDocument();
  });
});



