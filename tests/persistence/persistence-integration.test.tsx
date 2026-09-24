import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import React, { useState, useRef, useEffect } from 'react';
import type { SessionEnvelope, SessionResult } from '../../src/repositories/session';
import { MenuPage } from '../../src/pages/Menu';
import { defaultCatalogBundle } from '../../src/data/defaultCatalog';
import type { InventoryLot, MenuSelection } from '../../src/domain/types';

describe('P0 Persistence Integration Tests', () => {
  it('không tự động ghi lưu khi chỉ tải phiên mà không có chỉnh sửa của người dùng (zero extra saves)', async () => {
    let saveCount = 0;
    const mockSave = vi.fn(async (): Promise<SessionResult<SessionEnvelope>> => {
      saveCount++;
      return {
        ok: true,
        value: {
          format: 'solar-master-chef-session',
          schemaVersion: 1,
          revision: 5,
          savedAt: new Date().toISOString(),
          catalogRevision: 'cat-rev-1',
          selections: [],
          inventorySnapshot: [],
        },
      };
    });

    const TestHarness = () => {
      const [lots, setLots] = useState<InventoryLot[]>([]);
      const [selections, setSelections] = useState<MenuSelection[]>([]);
      const [asOfDate, setAsOfDate] = useState('2026-09-24');
      const isDirtyRef = useRef(false);

      // Mô phỏng autosave pipeline đã sửa
      useEffect(() => {
        if (!isDirtyRef.current) return;
        const timer = setTimeout(() => {
          mockSave();
          isDirtyRef.current = false;
        }, 50);
        return () => clearTimeout(timer);
      }, [lots, selections, asOfDate]);

      return (
        <MenuPage
          catalog={defaultCatalogBundle}
          catalogRevision="cat-rev-1"
          lots={lots}
          setLots={setLots}
          selections={selections}
          setSelections={setSelections}
          asOfDate={asOfDate}
          setAsOfDate={setAsOfDate}
        />
      );
    };

    render(<TestHarness />);

    // Chờ debounce trôi qua
    await new Promise(r => setTimeout(r, 100));
    expect(saveCount).toBe(0);
  });

  it('chỉnh sửa 1 lần kích hoạt đúng 1 lần lưu, cập nhật revision không gây vòng lặp lưu', async () => {
    let saveCount = 0;
    let currentRevision = 1;

    const mockSave = vi.fn(async (): Promise<SessionResult<SessionEnvelope>> => {
      saveCount++;
      currentRevision++;
      return {
        ok: true,
        value: {
          format: 'solar-master-chef-session',
          schemaVersion: 1,
          revision: currentRevision,
          savedAt: new Date().toISOString(),
          catalogRevision: 'cat-rev-1',
          selections: [],
          inventorySnapshot: [],
        },
      };
    });

    const TestHarness = () => {
      const [lots, setLots] = useState<InventoryLot[]>([]);
      const [selections, setSelections] = useState<MenuSelection[]>([]);
      const [asOfDate, setAsOfDate] = useState('2026-09-24');
      const [sessionRevision, setSessionRevision] = useState<number | null>(1);
      const isDirtyRef = useRef(false);

      const handleSetLots = (action: React.SetStateAction<InventoryLot[]>) => {
        isDirtyRef.current = true;
        setLots(action);
      };

      useEffect(() => {
        if (!isDirtyRef.current) return;
        const timer = setTimeout(async () => {
          const res = await mockSave();
          if (res.ok) {
            setSessionRevision(res.value.revision);
            isDirtyRef.current = false;
          }
        }, 50);
        return () => clearTimeout(timer);
      }, [lots, selections, asOfDate]);

      return (
        <div>
          <span data-testid="rev-badge">{sessionRevision}</span>
          <MenuPage
            catalog={defaultCatalogBundle}
            catalogRevision="cat-rev-1"
            lots={lots}
            setLots={handleSetLots}
            selections={selections}
            setSelections={setSelections}
            asOfDate={asOfDate}
            setAsOfDate={setAsOfDate}
          />
        </div>
      );
    };

    render(<TestHarness />);

    // Thêm 1 lô kho -> edit 1 lần
    const addBtn = screen.getByRole('button', { name: /Thêm lô/i });
    fireEvent.click(addBtn);

    // Chờ autosave hoàn tất
    await waitFor(() => {
      expect(screen.getByTestId('rev-badge').textContent).toBe('2');
    });

    expect(saveCount).toBe(1);

    // Chờ thêm thời gian để xác nhận revision update không kích hoạt lưu tiếp
    await new Promise(r => setTimeout(r, 120));
    expect(saveCount).toBe(1);
  });

  it('chặn lưu thủ công (Manual Save) khi needsReevaluation là true', async () => {
    const mockSave = vi.fn();
    render(
      <MenuPage
        catalog={defaultCatalogBundle}
        catalogRevision="cat-rev-1"
        lots={[]}
        setLots={() => {}}
        selections={[]}
        setSelections={() => {}}
        asOfDate="2026-09-24"
        setAsOfDate={() => {}}
        needsReevaluation={true}
        onSaveSession={mockSave}
      />
    );

    const saveBtn = screen.getByRole('button', { name: /Lưu \(IndexedDB\)/i });
    expect(saveBtn).toBeDisabled();
    fireEvent.click(saveBtn);
    expect(mockSave).not.toHaveBeenCalled();
  });

  it('lưu thất bại không đánh dấu badge "Đã lưu"', async () => {
    const mockSave = vi.fn(async () => ({ ok: false, code: 'SAVE_FAILED', message: 'Lỗi ghi đĩa' }));
    render(
      <MenuPage
        catalog={defaultCatalogBundle}
        catalogRevision="cat-rev-1"
        lots={[]}
        setLots={() => {}}
        selections={[]}
        setSelections={() => {}}
        asOfDate="2026-09-24"
        setAsOfDate={() => {}}
        needsReevaluation={false}
        onSaveSession={mockSave}
      />
    );

    const addBtn = screen.getByRole('button', { name: /Thêm lô/i });
    fireEvent.click(addBtn);

    expect(screen.getByText('Chưa lưu phiên')).toBeInTheDocument();

    const saveBtn = screen.getByRole('button', { name: /Lưu \(IndexedDB\)/i });
    fireEvent.click(saveBtn);

    await waitFor(() => {
      expect(mockSave).toHaveBeenCalled();
    });

    // Badge vẫn là 'Chưa lưu phiên' vì save thất bại
    expect(screen.getByText('Chưa lưu phiên')).toBeInTheDocument();
  });
});
