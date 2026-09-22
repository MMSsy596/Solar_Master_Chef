import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MenuPage } from '../../src/pages/Menu';
import { ingredient, recipe, source } from '../fixtures/contract';
import type { Ingredient, Recipe, Source, InventoryLot, MenuSelection } from '../../src/domain/types';

describe('T12 - MenuPage component', () => {
  const baseCatalog = {
    ingredients: [structuredClone(ingredient) as Ingredient],
    recipes: [structuredClone(recipe) as Recipe],
    sources: [structuredClone(source) as Source],
  };

  it('renders pantry and menu selection sections', () => {
    render(<MenuPage catalog={baseCatalog} catalogRevision="rev-1" />);
    expect(screen.getByRole('heading', { name: /Thực đơn & Kho nguyên liệu/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Kho nguyên liệu có sẵn/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Món ăn trong thực đơn/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Phân bổ kho/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Tổng hợp mua sắm/i })).toBeInTheDocument();
  });

  it('adds an inventory lot and updates quantity and stock kind', () => {
    render(<MenuPage catalog={baseCatalog} catalogRevision="rev-1" />);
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
      <MenuPage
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
      <MenuPage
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
      <MenuPage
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
});
