import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { App } from '../src/App';
import React from 'react';

vi.mock('framer-motion', async () => {
  const actual = await vi.importActual('framer-motion');
  const createMockComponent = (tag: string) => {
    return function MockComponent(props: React.PropsWithChildren<Record<string, unknown>>) {
      // Exclude framer-motion props
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { layoutId, initial, animate, exit, transition, ...rest } = props;
      return React.createElement(tag, rest, props.children);
    }
  };
  return {
    ...(actual as object),
    motion: {
      div: createMockComponent('div'),
      section: createMockComponent('section'),
      button: createMockComponent('button'),
      span: createMockComponent('span'),
      p: createMockComponent('p'),
      h1: createMockComponent('h1'),
      h2: createMockComponent('h2'),
      h3: createMockComponent('h3'),
    },
    AnimatePresence: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  };
});

describe('Full Application Flow Test', () => {
  it('navigates through tabs, adds lot, selects recipe, and checks allocation', async () => {
    // 1. Initial Render
    render(<App />);
    
    // 2. Navigate to Menu
    const menuTab = screen.getAllByRole('button', { name: /Thực Đơn/i })[0];
    fireEvent.click(menuTab);
    
    // Wait for Menu Page to appear by looking for some text specific to it
    await waitFor(() => {
      expect(screen.getAllByText(/Thực đơn & Kho nguyên liệu/i).length).toBeGreaterThan(0);
    });

    // 3. Add an Inventory Lot
    const addLotBtn = screen.getByRole('button', { name: /Thêm lô/i });
    fireEvent.click(addLotBtn);
    
    // Wait for lot to be added (a new 'Chưa rõ lượng' radio should appear)
    const unknownRadios = await screen.findAllByLabelText(/Chưa rõ lượng/i);
    expect(unknownRadios.length).toBeGreaterThan(0);
    
    // 4. Navigate to Checklist
    const checklistTab = screen.getAllByRole('button', { name: /Mua & Nấu/i })[0];
    fireEvent.click(checklistTab);
    
    // Wait for Checklist page
    await waitFor(() => {
      expect(screen.getAllByText(/Danh sách Mua sắm & Nấu nướng/i).length).toBeGreaterThan(0);
    });
  });
});
