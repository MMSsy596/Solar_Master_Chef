import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ChecklistPage } from '../../../src/features/checklist/ChecklistPage';
import { allocation, recipe, ingredient } from '../../fixtures/contract';
import type { AllocationResult, Recipe, Ingredient, MenuSelection } from '../../../src/domain/types';

describe('T13 - ChecklistPage component', () => {
  const fixtureAlloc = structuredClone(allocation) as AllocationResult;
  const fixtureRecipe = structuredClone(recipe) as Recipe;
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
      />
    );

    expect(screen.getByRole('heading', { name: /Danh sách Mua sắm & Nấu nướng/i })).toBeInTheDocument();
    expect(screen.getByText('Nguyên liệu giả lập')).toBeInTheDocument();
    expect(screen.getByText(/Lượng thiếu hụt:/i)).toBeInTheDocument();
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
    expect(screen.getByText(/Đã mua: 1 \/ 1 món/i)).toBeInTheDocument();
  });

  it('switches to cooking tab and displays scheduled steps from T09', () => {
    render(
      <ChecklistPage
        allocation={fixtureAlloc}
        selections={selections}
        recipes={[fixtureRecipe]}
        ingredients={[fixtureIng]}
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

    const ratingTabBtn = screen.getByRole('button', { name: /Đánh Giá Món Ăn/i });
    fireEvent.click(ratingTabBtn);

    expect(screen.getByText(/Đánh giá cá nhân các món đã nấu/i)).toBeInTheDocument();
    expect(screen.getByText(/Món.*giả lập/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Lưu đánh giá/i })).toBeInTheDocument();
  });

  it('cho phép mở và đóng mẹo chọn mua nguyên liệu tươi sạch cho từng món cần mua', () => {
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
    const tipBtn = screen.getByRole('button', { name: /Mẹo chọn mua tươi ngon/i });
    fireEvent.click(tipBtn);

    // Mẹo đã xuất hiện
    expect(screen.getByText(/Mẹo chọn:/i)).toBeInTheDocument();
    expect(screen.getByText(/Ưu tiên nguyên liệu có nguồn gốc rõ ràng/i)).toBeInTheDocument();

    // Bấm lại để ẩn

    const hideTipBtn = screen.getByRole('button', { name: /Ẩn mẹo chọn mua/i });
    fireEvent.click(hideTipBtn);
    expect(screen.queryByText(/Mẹo chọn:/i)).not.toBeInTheDocument();
  });

  it('hỗ trợ thêm thành viên nhóm, phân công mua sắm và lọc theo người phụ trách', () => {
    render(
      <ChecklistPage
        allocation={fixtureAlloc}
        selections={selections}
        recipes={[fixtureRecipe]}
        ingredients={[fixtureIng]}
      />
    );

    // Mở bảng phân công nhóm
    const groupToggleBtn = screen.getByRole('button', { name: /Phân công nhóm/i });
    fireEvent.click(groupToggleBtn);

    // Nhập tên thành viên mới
    const memberInput = screen.getByPlaceholderText(/Tên thành viên mới/i);
    fireEvent.change(memberInput, { target: { value: 'Nam' } });
    const addMemberBtn = screen.getByRole('button', { name: /\+ Thêm/i });
    fireEvent.click(addMemberBtn);

    // Thành viên Nam đã có trong dropdown phân công
    const assignSelect = screen.getByLabelText(/Phụ trách:/i);
    expect(assignSelect).toBeInTheDocument();
    fireEvent.change(assignSelect, { target: { value: 'Nam' } });
    expect(assignSelect).toHaveValue('Nam');

    // Lọc theo người phụ trách
    const filterSelect = screen.getByLabelText(/Lọc theo người:/i);
    fireEvent.change(filterSelect, { target: { value: 'Bản thân' } });

    // Khi lọc theo Bản thân, món được gán cho Nam sẽ bị ẩn
    expect(screen.queryByText('Nguyên liệu giả lập')).not.toBeInTheDocument();

    // Chuyển lại lọc theo Nam -> món xuất hiện
    fireEvent.change(filterSelect, { target: { value: 'Nam' } });
    expect(screen.getByText('Nguyên liệu giả lập')).toBeInTheDocument();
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

    const shareBtn = screen.getByRole('button', { name: /Chia sẻ danh sách/i });
    fireEvent.click(shareBtn);

    expect(screen.getByText(/Liên kết chia sẻ danh sách/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Sao chép liên kết/i })).toBeInTheDocument();

    // Đóng modal
    const closeBtn = screen.getByRole('button', { name: /Đóng/i });
    fireEvent.click(closeBtn);
    expect(screen.queryByText(/Liên kết chia sẻ danh sách/i)).not.toBeInTheDocument();
  });
});



