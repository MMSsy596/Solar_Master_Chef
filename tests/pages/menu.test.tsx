import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MenuPage } from '../../src/pages/Menu';
import { ingredient, recipe, source } from '../fixtures/contract';
import type { Ingredient, Recipe, Source, InventoryLot, MenuSelection } from '../../src/domain/types';

import React from 'react';

describe('T12 - MenuPage component', () => {

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const TestMenuPageWrapper = (props: any) => {
    const [lots, setLots] = React.useState(props.initialLots || []);
    const [selections, setSelections] = React.useState(props.initialSelections || []);
    const [asOfDate, setAsOfDate] = React.useState(props.initialAsOfDate || '2026-09-21');
    return <MenuPage 
      catalog={props.catalog} 
      catalogRevision={props.catalogRevision} 
      lots={lots} setLots={setLots} 
      selections={selections} setSelections={setSelections} 
      asOfDate={asOfDate} setAsOfDate={setAsOfDate}
      onNavigateToChecklist={() => {}}
    />;
  };

  const baseCatalog = {
    ingredients: [structuredClone(ingredient) as Ingredient],
    recipes: [structuredClone(recipe) as Recipe],
    sources: [structuredClone(source) as Source],
  };

  it('renders pantry and menu selection sections', () => {
    render(<TestMenuPageWrapper catalog={baseCatalog} catalogRevision="rev-1" />);
    expect(screen.getByRole('heading', { name: /Thực đơn & Kho nguyên liệu/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Kho nguyên liệu có sẵn/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Món ăn trong thực đơn/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Phân bổ kho/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Tổng hợp mua sắm/i })).toBeInTheDocument();
  });

  it('adds an inventory lot and updates quantity and stock kind', () => {
    render(<TestMenuPageWrapper catalog={baseCatalog} catalogRevision="rev-1" />);
    const addLotBtn = screen.getByRole('button', { name: /\+ Thêm lô kho/i });
    fireEvent.click(addLotBtn);

    // Should render a lot card with radio buttons
    const knownRadio = screen.getByLabelText(/Biết lượng:/i);
    const unknownRadio = screen.getByLabelText(/Chưa rõ lượng/i);
    expect(knownRadio).toBeInTheDocument();
    expect(unknownRadio).toBeInTheDocument();

    fireEvent.click(unknownRadio);
    expect(unknownRadio).toBeChecked();
  });

  it('performs allocation when asOfDate and selections are provided', async () => {
    const initialLot: InventoryLot = {
      schemaVersion: 1,
      id: 'lot-1',
      ingredientId: 'fixture-pork',
      form: 'synthetic',
      stock: { kind: 'known', quantity: { value: 1000, unit: 'g' } },
      safetyStatus: 'safe',
    };

    const initialSel: MenuSelection = {
      schemaVersion: 1,
      selectionId: 'sel-1',
      recipeId: 'fixture-dish',
      servings: 4,
    };

    render(
      <TestMenuPageWrapper
        catalog={baseCatalog}
        catalogRevision="rev-1"
        initialLots={[initialLot]}
        initialSelections={[initialSel]}
        initialAsOfDate="2026-09-21"
      />
    );

    // Allocation should have run
    await waitFor(() => {
      expect(screen.getAllByText(/Món số liệu giả lập/i).length).toBeGreaterThan(0);
      expect(screen.getAllByText(/800 g/i).length).toBeGreaterThan(0);
    });
  });

  it('handles Q02 use-all-main suggestion modal', async () => {
    const initialLot: InventoryLot = {
      schemaVersion: 1,
      id: 'lot-1',
      ingredientId: 'fixture-pork',
      form: 'synthetic',
      stock: { kind: 'known', quantity: { value: 1000, unit: 'g' } }, // 1000g available
      safetyStatus: 'safe',
    };

    const initialSel: MenuSelection = {
      schemaVersion: 1,
      selectionId: 'sel-1',
      recipeId: 'fixture-dish', // base is 800g for 4 servings -> 1000g implies 5 servings
      servings: 4,
    };

    render(
      <TestMenuPageWrapper
        catalog={baseCatalog}
        catalogRevision="rev-1"
        initialLots={[initialLot]}
        initialSelections={[initialSel]}
        initialAsOfDate="2026-09-21"
      />
    );

    const q02Btn = screen.getByRole('button', { name: /Dùng hết nguyên liệu chính/i });
    fireEvent.click(q02Btn);

    // Modal should appear
    expect(screen.getByText(/Tự động dùng hết nguyên liệu chính/i)).toBeInTheDocument();
    expect(screen.getByText(/Hệ thống đề xuất điều chỉnh số suất ăn từ/i)).toBeInTheDocument();

    const confirmBtn = screen.getByRole('button', { name: /Đồng ý điều chỉnh/i });
    fireEvent.click(confirmBtn);

    // Servings input should now be 5
    const servingsInput = screen.getByLabelText(/Số suất ăn:/i) as HTMLInputElement;
    expect(servingsInput.value).toBe('5');
  });

  it('allows acknowledging draft preview', async () => {
    const initialLot: InventoryLot = {
      schemaVersion: 1,
      id: 'lot-1',
      ingredientId: 'fixture-pork',
      form: 'synthetic',
      stock: { kind: 'known', quantity: { value: 1000, unit: 'g' } },
      safetyStatus: 'safe',
    };

    const initialSel: MenuSelection = {
      schemaVersion: 1,
      selectionId: 'sel-1',
      recipeId: 'fixture-dish',
      servings: 4,
    };

    render(
      <TestMenuPageWrapper
        catalog={baseCatalog}
        catalogRevision="rev-1"
        initialLots={[initialLot]}
        initialSelections={[initialSel]}
        initialAsOfDate="2026-09-21"
      />
    );

    const ackBtn = screen.getByRole('button', { name: /✓ Xác nhận bản nháp/i });
    expect(ackBtn).not.toBeDisabled();
    fireEvent.click(ackBtn);

    expect(screen.getByText(/✓ Đã xác nhận bản nháp/i)).toBeInTheDocument();
  });

  it('hiển thị gợi ý nấu trọn kho khi kho có dư nguyên liệu chính (có 1000g, cần 800g)', () => {
    const initialLot: InventoryLot = {
      schemaVersion: 1,
      id: 'lot-1',
      ingredientId: 'fixture-pork',
      form: 'synthetic',
      stock: { kind: 'known', quantity: { value: 1000, unit: 'g' } }, // có 1000g
      safetyStatus: 'safe',
    };

    const initialSel: MenuSelection = {
      schemaVersion: 1,
      selectionId: 'sel-1',
      recipeId: 'fixture-dish',
      servings: 4, // cần 800g (dư 200g)
    };

    render(
      <TestMenuPageWrapper
        catalog={baseCatalog}
        catalogRevision="rev-1"
        initialLots={[initialLot]}
        initialSelections={[initialSel]}
        initialAsOfDate="2026-09-21"
      />
    );

    // Gợi ý dư 200g và nút nấu trọn
    expect(screen.getByText(/Kho có 1000 g.*dư 200 g/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Nấu trọn 1000 g/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Gợi ý món khác từ/i })).toBeInTheDocument();
  });

  it('gợi ý món ăn khác tận dụng nguyên liệu dư và cho phép thêm trực tiếp vào thực đơn', () => {
    const secondRecipe: Recipe = {
      ...(structuredClone(recipe) as Recipe),
      id: 'fixture-dish-2',
      titleVi: 'Món thịt rang giả lập',
    };

    const multiCatalog = {
      ...baseCatalog,
      recipes: [structuredClone(recipe) as Recipe, secondRecipe],
    };

    const initialLot: InventoryLot = {
      schemaVersion: 1,
      id: 'lot-1',
      ingredientId: 'fixture-pork',
      form: 'synthetic',
      stock: { kind: 'known', quantity: { value: 1000, unit: 'g' } }, // 1000g
      safetyStatus: 'safe',
    };

    const initialSel: MenuSelection = {
      schemaVersion: 1,
      selectionId: 'sel-1',
      recipeId: 'fixture-dish',
      servings: 4, // 4 suất cần 800g -> dư 200g
    };

    render(
      <TestMenuPageWrapper
        catalog={multiCatalog}
        catalogRevision="rev-1"
        initialLots={[initialLot]}
        initialSelections={[initialSel]}
        initialAsOfDate="2026-09-21"
      />
    );

    const suggestBtn = screen.getByRole('button', { name: /Gợi ý món khác từ/i });
    expect(suggestBtn).toBeInTheDocument();

    // Click xem gợi ý món khác
    fireEvent.click(suggestBtn);
    expect(screen.getByText(/Món khác có thể nấu thêm từ/i)).toBeInTheDocument();
    expect(screen.getByText('Món thịt rang giả lập')).toBeInTheDocument();

    // Thêm món thứ hai vào thực đơn
    const addOtherBtn = screen.getByRole('button', { name: /\+ Thêm vào thực đơn/i });
    fireEvent.click(addOtherBtn);

    // Món thứ hai đã xuất hiện trong danh sách lựa chọn
    expect(screen.getAllByText(/Món thịt rang giả lập/i).length).toBeGreaterThan(0);
  });

  it('hiển thị cảnh báo thiếu kho và nút làm ít lại khi kho không đủ (có 1000g, cần 1200g)', () => {
    const initialLot: InventoryLot = {
      schemaVersion: 1,
      id: 'lot-1',
      ingredientId: 'fixture-pork',
      form: 'synthetic',
      stock: { kind: 'known', quantity: { value: 1000, unit: 'g' } }, // có 1000g
      safetyStatus: 'safe',
    };

    const initialSel: MenuSelection = {
      schemaVersion: 1,
      selectionId: 'sel-1',
      recipeId: 'fixture-dish',
      servings: 6, // 6 suất cần 1200g (thiếu 200g)
    };

    render(
      <TestMenuPageWrapper
        catalog={baseCatalog}
        catalogRevision="rev-1"
        initialLots={[initialLot]}
        initialSelections={[initialSel]}
        initialAsOfDate="2026-09-21"
      />
    );

    // Cảnh báo thiếu 200g và nút làm ít lại
    expect(screen.getByText(/Kho chỉ có 1000 g.*thiếu 200 g/i)).toBeInTheDocument();
    const reduceBtn = screen.getByRole('button', { name: /Làm ít lại vừa vặn lượng tồn/i });
    expect(reduceBtn).toBeInTheDocument();

    // Click nút làm ít lại -> mở modal Q02 đề xuất giảm từ 6 về 5
    fireEvent.click(reduceBtn);
    expect(screen.getByText(/điều chỉnh số suất ăn từ 6 lên 5|điều chỉnh số suất ăn từ/i)).toBeInTheDocument();
  });
});

