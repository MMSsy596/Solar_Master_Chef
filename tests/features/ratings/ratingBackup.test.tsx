import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { RatingBackupControls } from '../../../src/features/ratings/RatingBackupControls';
import type {
  PersonalRatingRecord,
  RatingRepository,
  RatingResult,
} from '../../../src/features/ratings/types';

function createMockRepository(initialRecords: Record<string, PersonalRatingRecord> = {}): {
  repo: RatingRepository;
  records: Map<string, PersonalRatingRecord>;
  failNextExport: boolean;
  failNextImportMessage: string | null;
} {
  const records = new Map<string, PersonalRatingRecord>(Object.entries(initialRecords));
  let failNextExport = false;
  let failNextImportMessage: string | null = null;

  const repo: RatingRepository = {
    async getRating(recipeId: string): Promise<RatingResult<PersonalRatingRecord | null>> {
      return { ok: true, value: records.get(recipeId) ? structuredClone(records.get(recipeId)!) : null };
    },
    async getAllRatings(): Promise<RatingResult<PersonalRatingRecord[]>> {
      return { ok: true, value: Array.from(records.values()).map((r) => structuredClone(r)) };
    },
    async saveRating(input): Promise<RatingResult<PersonalRatingRecord>> {
      const existing = records.get(input.recipeId);
      const createdAt = existing ? existing.createdAt : new Date().toISOString();
      const updatedAt = new Date().toISOString();
      const rec: PersonalRatingRecord = {
        schemaVersion: 1,
        recipeId: input.recipeId,
        recipeRevision: input.recipeRevision,
        rating: input.rating as 1 | 2 | 3 | 4 | 5,
        notes: input.notes ?? '',
        createdAt,
        updatedAt,
      };
      records.set(input.recipeId, rec);
      return { ok: true, value: structuredClone(rec) };
    },
    async deleteRating(recipeId: string): Promise<RatingResult<boolean>> {
      records.delete(recipeId);
      return { ok: true, value: true };
    },
    async exportRatingsJson(): Promise<RatingResult<string>> {
      if (failNextExport) {
        return { ok: false, code: 'READ_FAILED', message: 'Lỗi đọc bộ nhớ khi xuất file' };
      }
      return {
        ok: true,
        value: JSON.stringify({
          format: 'solar-master-chef-ratings',
          schemaVersion: 1,
          exportedAt: new Date().toISOString(),
          ratings: Array.from(records.values()),
        }),
      };
    },
    async importRatingsJson(json: string, settings = {}): Promise<RatingResult<PersonalRatingRecord[]>> {
      if (failNextImportMessage) {
        return { ok: false, code: 'IMPORT_INVALID', message: failNextImportMessage };
      }

      let parsed: Record<string, unknown>;
      try {
        parsed = JSON.parse(json);
      } catch {
        return { ok: false, code: 'IMPORT_INVALID', message: 'Nội dung tệp không phải JSON hợp lệ' };
      }

      if (parsed.format !== 'solar-master-chef-ratings') {
        return { ok: false, code: 'IMPORT_INVALID', message: 'Định dạng format không đúng' };
      }

      const list = parsed.ratings as PersonalRatingRecord[];
      // Check duplicate ID
      const ids = new Set<string>();
      for (const item of list) {
        if (ids.has(item.recipeId)) {
          return { ok: false, code: 'DUPLICATE_ID', message: `Phát hiện ID trùng: ${item.recipeId}` };
        }
        ids.add(item.recipeId);
      }

      if (records.size > 0 && !settings.confirmReplace) {
        return { ok: false, code: 'CONFIRMATION_REQUIRED', message: 'Cần xác nhận ghi đè' };
      }

      records.clear();
      for (const item of list) {
        records.set(item.recipeId, item);
      }

      return { ok: true, value: list };
    },
  };

  return {
    repo,
    records,
    get failNextExport() {
      return failNextExport;
    },
    set failNextExport(val: boolean) {
      failNextExport = val;
    },
    get failNextImportMessage() {
      return failNextImportMessage;
    },
    set failNextImportMessage(val: string | null) {
      failNextImportMessage = val;
    },
  };
}

describe('RatingBackupControls (Xuất & Nhập sao lưu đánh giá cá nhân)', () => {
  beforeEach(() => {
    // Mock URL.createObjectURL and URL.revokeObjectURL
    if (!globalThis.URL.createObjectURL) {
      globalThis.URL.createObjectURL = vi.fn(() => 'blob:mock-url');
    }
    if (!globalThis.URL.revokeObjectURL) {
      globalThis.URL.revokeObjectURL = vi.fn();
    }
  });

  it('xuất đánh giá kích hoạt download tệp JSON với format solar-master-chef-ratings', async () => {
    const mock = createMockRepository({
      'pho-bo': {
        schemaVersion: 1,
        recipeId: 'pho-bo',
        recipeRevision: 'v1',
        rating: 5,
        notes: 'Ngon',
        createdAt: '2026-09-20T00:00:00.000Z',
        updatedAt: '2026-09-20T00:00:00.000Z',
      },
    });

    render(<RatingBackupControls repository={mock.repo} />);

    const exportBtn = screen.getByTestId('export-ratings-btn');
    fireEvent.click(exportBtn);

    await waitFor(() => {
      expect(screen.getByTestId('backup-success-message')).toHaveTextContent(
        'Đã xuất tệp sao lưu thành công (1 bản ghi đánh giá)!'
      );
    });
  });

  it('khi xuất gặp lỗi (READ_FAILED), hiển thị thông báo lỗi và không báo thành công', async () => {
    const mock = createMockRepository();
    mock.failNextExport = true;

    render(<RatingBackupControls repository={mock.repo} />);

    const exportBtn = screen.getByTestId('export-ratings-btn');
    fireEvent.click(exportBtn);

    await waitFor(() => {
      expect(screen.getByTestId('backup-error-message')).toHaveTextContent(
        'Không thể xuất đánh giá: Lỗi đọc bộ nhớ khi xuất file'
      );
    });
    expect(screen.queryByTestId('backup-success-message')).not.toBeInTheDocument();
  });

  it('nhập tệp sao lưu: khi bộ nhớ rỗng, nhập trực tiếp và gọi onImportSuccess', async () => {
    const mock = createMockRepository({}); // Bộ nhớ rỗng
    const onImportSuccess = vi.fn();

    render(<RatingBackupControls repository={mock.repo} onImportSuccess={onImportSuccess} />);

    const validBackupJson = JSON.stringify({
      format: 'solar-master-chef-ratings',
      schemaVersion: 1,
      exportedAt: '2026-09-26T12:00:00.000Z',
      ratings: [
        {
          schemaVersion: 1,
          recipeId: 'bun-bo-hue',
          recipeRevision: 'v1',
          rating: 5,
          notes: 'Cay nồng đậm đà',
          createdAt: '2026-09-26T00:00:00.000Z',
          updatedAt: '2026-09-26T00:00:00.000Z',
        },
      ],
    });

    const file = new File([validBackupJson], 'backup.json', { type: 'application/json' });
    const fileInput = screen.getByTestId('import-ratings-file-input');

    fireEvent.change(fileInput, { target: { files: [file] } });

    await waitFor(() => {
      expect(screen.getByTestId('backup-success-message')).toHaveTextContent(
        'Đã nhập thành công 1 bản ghi đánh giá cá nhân!'
      );
    });
    expect(onImportSuccess).toHaveBeenCalledTimes(1);
    expect(mock.records.has('bun-bo-hue')).toBe(true);
  });

  it('nhập tệp sao lưu: khi bộ nhớ đã có dữ liệu, hiển thị modal xác nhận và hủy không làm mất dữ liệu', async () => {
    const mock = createMockRepository({
      'old-recipe': {
        schemaVersion: 1,
        recipeId: 'old-recipe',
        recipeRevision: 'v1',
        rating: 3,
        notes: 'Dữ liệu cũ',
        createdAt: '2026-09-20T00:00:00.000Z',
        updatedAt: '2026-09-20T00:00:00.000Z',
      },
    });
    const onImportSuccess = vi.fn();

    render(<RatingBackupControls repository={mock.repo} onImportSuccess={onImportSuccess} />);

    const newBackupJson = JSON.stringify({
      format: 'solar-master-chef-ratings',
      schemaVersion: 1,
      exportedAt: '2026-09-26T12:00:00.000Z',
      ratings: [
        {
          schemaVersion: 1,
          recipeId: 'new-recipe',
          recipeRevision: 'v1',
          rating: 5,
          notes: '',
          createdAt: '2026-09-26T00:00:00.000Z',
          updatedAt: '2026-09-26T00:00:00.000Z',
        },
      ],
    });

    const file = new File([newBackupJson], 'backup.json', { type: 'application/json' });
    const fileInput = screen.getByTestId('import-ratings-file-input');

    fireEvent.change(fileInput, { target: { files: [file] } });

    // Modal xác nhận xuất hiện
    await waitFor(() => {
      expect(screen.getByTestId('confirm-replace-modal')).toBeInTheDocument();
    });
    expect(screen.getByText(/Bộ nhớ trên thiết bị hiện có dữ liệu đánh giá/i)).toBeInTheDocument();

    // Bấm Hủy (Cancel)
    const cancelBtn = screen.getByTestId('cancel-replace-btn');
    fireEvent.click(cancelBtn);

    // Modal đóng lại
    await waitFor(() => {
      expect(screen.queryByTestId('confirm-replace-modal')).not.toBeInTheDocument();
    });

    // Dữ liệu cũ vẫn được bảo toàn nguyên vẹn
    expect(mock.records.has('old-recipe')).toBe(true);
    expect(mock.records.has('new-recipe')).toBe(false);
    expect(onImportSuccess).not.toHaveBeenCalled();
  });

  it('nhập tệp sao lưu: khi bấm xác nhận ghi đè, thay thế dữ liệu thành công và gọi onImportSuccess', async () => {
    const mock = createMockRepository({
      'old-recipe': {
        schemaVersion: 1,
        recipeId: 'old-recipe',
        recipeRevision: 'v1',
        rating: 3,
        notes: 'Dữ liệu cũ',
        createdAt: '2026-09-20T00:00:00.000Z',
        updatedAt: '2026-09-20T00:00:00.000Z',
      },
    });
    const onImportSuccess = vi.fn();

    render(<RatingBackupControls repository={mock.repo} onImportSuccess={onImportSuccess} />);

    const newBackupJson = JSON.stringify({
      format: 'solar-master-chef-ratings',
      schemaVersion: 1,
      exportedAt: '2026-09-26T12:00:00.000Z',
      ratings: [
        {
          schemaVersion: 1,
          recipeId: 'new-recipe',
          recipeRevision: 'v1',
          rating: 5,
          notes: 'Mới',
          createdAt: '2026-09-26T00:00:00.000Z',
          updatedAt: '2026-09-26T00:00:00.000Z',
        },
      ],
    });

    const file = new File([newBackupJson], 'backup.json', { type: 'application/json' });
    const fileInput = screen.getByTestId('import-ratings-file-input');
    fireEvent.change(fileInput, { target: { files: [file] } });

    await waitFor(() => {
      expect(screen.getByTestId('confirm-replace-modal')).toBeInTheDocument();
    });

    // Bấm Xác nhận ghi đè
    const confirmBtn = screen.getByTestId('confirm-replace-btn');
    fireEvent.click(confirmBtn);

    await waitFor(() => {
      expect(screen.queryByTestId('confirm-replace-modal')).not.toBeInTheDocument();
      expect(screen.getByTestId('backup-success-message')).toHaveTextContent(
        'Đã nhập thành công 1 bản ghi đánh giá cá nhân!'
      );
    });

    expect(mock.records.has('old-recipe')).toBe(false);
    expect(mock.records.has('new-recipe')).toBe(true);
    expect(onImportSuccess).toHaveBeenCalledTimes(1);
  });

  it('nhập tệp sao lưu: khi tệp có ID trùng lặp hoặc format sai, báo lỗi và giữ nguyên dữ liệu', async () => {
    const mock = createMockRepository({
      'existing-dish': {
        schemaVersion: 1,
        recipeId: 'existing-dish',
        recipeRevision: 'v1',
        rating: 4,
        notes: '',
        createdAt: '2026-09-20T00:00:00.000Z',
        updatedAt: '2026-09-20T00:00:00.000Z',
      },
    });

    render(<RatingBackupControls repository={mock.repo} />);

    // Tệp chứa ID trùng lặp
    const duplicateJson = JSON.stringify({
      format: 'solar-master-chef-ratings',
      schemaVersion: 1,
      exportedAt: '2026-09-26T12:00:00.000Z',
      ratings: [
        { schemaVersion: 1, recipeId: 'dup', recipeRevision: 'v1', rating: 4, notes: '', createdAt: '', updatedAt: '' },
        { schemaVersion: 1, recipeId: 'dup', recipeRevision: 'v1', rating: 5, notes: '', createdAt: '', updatedAt: '' },
      ],
    });

    const file = new File([duplicateJson], 'bad.json', { type: 'application/json' });
    fireEvent.change(screen.getByTestId('import-ratings-file-input'), { target: { files: [file] } });

    await waitFor(() => {
      expect(screen.getByTestId('backup-error-message')).toHaveTextContent(
        'Không thể nhập tệp sao lưu: Phát hiện ID trùng: dup'
      );
    });

    // Dữ liệu cũ không bị ảnh hưởng
    expect(mock.records.has('existing-dish')).toBe(true);
    expect(screen.queryByTestId('backup-success-message')).not.toBeInTheDocument();
  });
});
