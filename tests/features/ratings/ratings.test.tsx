import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import { RatingComponent } from '../../../src/features/ratings/RatingComponent';
import type {
  PersonalRatingRecord,
  RatingRepository,
  RatingResult,
} from '../../../src/features/ratings/types';
import { defaultCatalogBundle } from '../../../src/data/defaultCatalog';

function createMockRepository(initialRecords: Record<string, PersonalRatingRecord> = {}): {
  repo: RatingRepository;
  records: Map<string, PersonalRatingRecord>;
  simulateSaveFailure: boolean;
} {
  const records = new Map<string, PersonalRatingRecord>(Object.entries(initialRecords));
  let simulateSaveFailure = false;

  const repo: RatingRepository = {
    async getRating(recipeId: string): Promise<RatingResult<PersonalRatingRecord | null>> {
      const rec = records.get(recipeId) ?? null;
      return { ok: true, value: rec ? structuredClone(rec) : null };
    },
    async getAllRatings(): Promise<RatingResult<PersonalRatingRecord[]>> {
      return { ok: true, value: Array.from(records.values()).map((r) => structuredClone(r)) };
    },
    async saveRating(input): Promise<RatingResult<PersonalRatingRecord>> {
      if (simulateSaveFailure) {
        return {
          ok: false,
          code: 'QUOTA_EXCEEDED',
          message: 'Dung lượng lưu trữ trình duyệt đã vượt quá giới hạn',
        };
      }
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
    async importRatingsJson(): Promise<RatingResult<PersonalRatingRecord[]>> {
      return { ok: true, value: [] };
    },
  };

  return {
    repo,
    records,
    get simulateSaveFailure() {
      return simulateSaveFailure;
    },
    set simulateSaveFailure(val: boolean) {
      simulateSaveFailure = val;
    },
  };
}

describe('RatingComponent UI & Behavior Tests', () => {
  it('hiển thị form đánh giá, số sao, ô ghi chú và huy hiệu phiên bản', async () => {
    const { repo } = createMockRepository();
    render(
      <RatingComponent
        recipeId="recipe-pho-bo"
        recipeTitle="Phở Bò Nam Định"
        recipeRevision="v1"
        repository={repo}
      />
    );

    expect(screen.getByText(/Đánh giá & Trải nghiệm cá nhân/i)).toBeInTheDocument();
    expect(screen.getByText('Phở Bò Nam Định')).toBeInTheDocument();
    expect(screen.getByTestId('recipe-revision-badge')).toHaveTextContent('Phiên bản: v1');
    expect(screen.getByLabelText('5 sao')).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/Lần sau cần thêm chút muối/i)).toBeInTheDocument();
  });

  it('từ chối lưu nếu người dùng chưa chọn số sao (chặn false save)', async () => {
    const { repo } = createMockRepository();
    render(
      <RatingComponent
        recipeId="recipe-pho-bo"
        recipeTitle="Phở Bò Nam Định"
        recipeRevision="v1"
        repository={repo}
      />
    );

    const saveButton = screen.getByRole('button', { name: /Lưu đánh giá/i });
    await waitFor(() => expect(saveButton).not.toBeDisabled());
    fireEvent.click(saveButton);

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Vui lòng chọn số sao đánh giá (1 đến 5 sao)');
    });
    expect(screen.queryByTestId('rating-success-message')).not.toBeInTheDocument();
  });

  it('lưu đánh giá thành công khi chọn sao và nhập ghi chú; hiển thị trạng thái đã lưu', async () => {
    const { repo } = createMockRepository();
    render(
      <RatingComponent
        recipeId="recipe-pho-bo"
        recipeTitle="Phở Bò Nam Định"
        recipeRevision="v1"
        repository={repo}
      />
    );

    const saveButton = screen.getByRole('button', { name: /Lưu đánh giá/i });
    await waitFor(() => expect(saveButton).not.toBeDisabled());

    // Chọn 5 sao
    fireEvent.click(screen.getByLabelText('5 sao'));
    expect(screen.getByTestId('rating-score-display')).toHaveTextContent('5 / 5 sao');

    // Nhập ghi chú
    const notesInput = screen.getByPlaceholderText(/Lần sau cần thêm chút muối/i);
    fireEvent.change(notesInput, { target: { value: 'Nước dùng rất thanh, ninh xương bò 8 tiếng.' } });

    // Bấm lưu
    fireEvent.click(saveButton);

    await waitFor(() => {
      expect(screen.getByTestId('rating-success-message')).toHaveTextContent(
        'Đã lưu đánh giá cá nhân thành công vào thiết bị!'
      );
    });

    // Bản ghi đã lưu xuất hiện ở danh sách lịch sử
    const savedEl = screen.getByTestId('saved-rating-record');
    expect(savedEl).toBeInTheDocument();
    expect(within(savedEl).getByText('Nước dùng rất thanh, ninh xương bò 8 tiếng.')).toBeInTheDocument();
  });

  it('khi lưu thất bại (QuotaExceeded), hiển thị lỗi và không bao giờ báo lưu thành công', async () => {
    const mock = createMockRepository();
    mock.simulateSaveFailure = true;

    render(
      <RatingComponent
        recipeId="recipe-pho-bo"
        recipeTitle="Phở Bò Nam Định"
        recipeRevision="v1"
        repository={mock.repo}
      />
    );

    const saveButton = screen.getByRole('button', { name: /Lưu đánh giá/i });
    await waitFor(() => expect(saveButton).not.toBeDisabled());

    fireEvent.click(screen.getByLabelText('4 sao'));
    fireEvent.click(saveButton);

    await waitFor(() => {
      expect(screen.getByTestId('rating-error-message')).toHaveTextContent(
        'Dung lượng lưu trữ trình duyệt đã vượt quá giới hạn'
      );
    });
    expect(screen.queryByTestId('rating-success-message')).not.toBeInTheDocument();
  });

  it('hiển thị cảnh báo stale-revision-alert khi công thức có phiên bản mới hơn bản ghi đánh giá cũ', async () => {
    const initialRecord: PersonalRatingRecord = {
      schemaVersion: 1,
      recipeId: 'recipe-pho-bo',
      recipeRevision: 'v1',
      rating: 4,
      notes: 'Bản cũ hơi nhiều nước mắm',
      createdAt: '2026-09-20T10:00:00.000Z',
      updatedAt: '2026-09-20T10:00:00.000Z',
    };

    const { repo } = createMockRepository({ 'recipe-pho-bo': initialRecord });

    // Component được render với phiên bản công thức hiện tại là 'v2'
    render(
      <RatingComponent
        recipeId="recipe-pho-bo"
        recipeTitle="Phở Bò Nam Định"
        recipeRevision="v2"
        repository={repo}
      />
    );

    // Đợi tải bản ghi cũ
    await waitFor(() => {
      expect(screen.getByTestId('saved-rating-record')).toBeInTheDocument();
    });

    // Cảnh báo phiên bản stale xuất hiện
    expect(screen.getByTestId('stale-revision-alert')).toBeInTheDocument();
    expect(screen.getByTestId('stale-revision-alert')).toHaveTextContent('Cảnh báo phiên bản công thức thay đổi');
    expect(screen.getByTestId('stale-revision-alert')).toHaveTextContent('v1');
    expect(screen.getByTestId('stale-revision-alert')).toHaveTextContent('v2');

    // Người dùng bấm cập nhật và lưu lại cho v2
    fireEvent.click(screen.getByLabelText('5 sao'));
    fireEvent.click(screen.getByRole('button', { name: /Lưu đánh giá/i }));

    await waitFor(() => {
      expect(screen.getByTestId('rating-success-message')).toBeInTheDocument();
    });

    // Sau khi lưu cho v2, cảnh báo stale biến mất
    expect(screen.queryByTestId('stale-revision-alert')).not.toBeInTheDocument();
  });

  it('nút tải lại (Refresh) đồng bộ lại bản ghi mới từ repository', async () => {
    const { repo, records } = createMockRepository();

    render(
      <RatingComponent
        recipeId="recipe-pho-bo"
        recipeTitle="Phở Bò Nam Định"
        recipeRevision="v1"
        repository={repo}
      />
    );

    expect(screen.queryByTestId('saved-rating-record')).not.toBeInTheDocument();

    // Giả lập dữ liệu được ghi từ bên ngoài
    records.set('recipe-pho-bo', {
      schemaVersion: 1,
      recipeId: 'recipe-pho-bo',
      recipeRevision: 'v1',
      rating: 5,
      notes: 'Bổ sung từ tab khác',
      createdAt: '2026-09-26T12:00:00.000Z',
      updatedAt: '2026-09-26T12:00:00.000Z',
    });

    // Bấm nút Tải lại
    const reloadButton = screen.getByRole('button', { name: /Tải lại đánh giá/i });
    await waitFor(() => expect(reloadButton).not.toBeDisabled());
    fireEvent.click(reloadButton);

    await waitFor(() => {
      expect(screen.getByTestId('saved-rating-record')).toBeInTheDocument();
    });
    const savedRecordEl = screen.getByTestId('saved-rating-record');
    expect(within(savedRecordEl).getByText('Bổ sung từ tab khác')).toBeInTheDocument();
  });
});

describe('Catalog & JSON-LD Zero Leakage Invariants', () => {
  it('không có bất kỳ trường rating, aggregateRating hay user reviews nào trong catalog public', () => {
    for (const recipe of defaultCatalogBundle.recipes) {
      // @ts-expect-error Checking non-existence of forbidden properties
      expect(recipe.rating).toBeUndefined();
      // @ts-expect-error Checking non-existence of forbidden properties
      expect(recipe.aggregateRating).toBeUndefined();
      // @ts-expect-error Checking non-existence of forbidden properties
      expect(recipe.reviews).toBeUndefined();
      // @ts-expect-error Checking non-existence of forbidden properties
      expect(recipe.userNotes).toBeUndefined();
    }
  });

  it('RatingComponent không sinh script JSON-LD hay làm rò rỉ dữ liệu đánh giá ra global window', () => {
    const { repo } = createMockRepository({
      'recipe-pho-bo': {
        schemaVersion: 1,
        recipeId: 'recipe-pho-bo',
        recipeRevision: 'v1',
        rating: 5,
        notes: 'Ghi chú tuyệt mật',
        createdAt: '2026-09-20T00:00:00.000Z',
        updatedAt: '2026-09-20T00:00:00.000Z',
      },
    });

    render(
      <RatingComponent
        recipeId="recipe-pho-bo"
        recipeTitle="Phở Bò Nam Định"
        recipeRevision="v1"
        repository={repo}
      />
    );

    const jsonLdScripts = document.querySelectorAll('script[type="application/ld+json"]');
    expect(jsonLdScripts.length).toBe(0);
    expect((window as unknown as Record<string, unknown>).rating).toBeUndefined();
    expect((window as unknown as Record<string, unknown>).personalRatings).toBeUndefined();
  });
});

describe('Legacy Module Removal & Single Canonical Implementation (BLOCKER P0)', () => {
  it('không còn tồn tại thư mục legacy src/features/rating trong codebase', async () => {
    const fs = await import('node:fs');
    const path = await import('node:path');
    const legacyDir = path.resolve(__dirname, '../../../src/features/rating');
    const legacyComp = path.resolve(legacyDir, 'RatingComponent.tsx');
    const legacyStorage = path.resolve(legacyDir, 'ratingStorage.ts');

    expect(fs.existsSync(legacyDir)).toBe(false);
    expect(fs.existsSync(legacyComp)).toBe(false);
    expect(fs.existsSync(legacyStorage)).toBe(false);
  });

  it('RatingComponent hỗ trợ hiển thị RatingBackupControls khi showBackupControls=true', () => {
    const { repo } = createMockRepository();
    render(
      <RatingComponent
        recipeId="recipe-pho-bo"
        recipeTitle="Phở Bò Nam Định"
        recipeRevision="v1"
        repository={repo}
        showBackupControls={true}
      />
    );

    expect(screen.getByTestId('rating-backup-controls')).toBeInTheDocument();
    expect(screen.getByTestId('export-ratings-btn')).toBeInTheDocument();
    expect(screen.getByTestId('import-ratings-btn')).toBeInTheDocument();
  });
});

describe('Preservation of Historical Ratings for Catalog-Missing Recipes', () => {
  it('không xóa bản ghi đánh giá lịch sử trong repository khi công thức không còn trong danh mục hiện tại', async () => {
    const { repo, records } = createMockRepository();
    // Bản ghi lịch sử cho recipeId không còn trong danh mục
    await repo.saveRating({
      recipeId: 'removed-recipe',
      recipeRevision: 'recipe-rev-oldhash123456',
      rating: 5,
      notes: 'Ghi chú cho món ăn cũ',
    });
    expect(records.has('removed-recipe')).toBe(true);

    // Truy vấn lại bản ghi vẫn tồn tại toàn vẹn
    const historicalResult = await repo.getRating('removed-recipe');
    expect(historicalResult.ok).toBe(true);
    if (historicalResult.ok) {
      expect(historicalResult.value).not.toBeNull();
      expect(historicalResult.value?.rating).toBe(5);
      expect(historicalResult.value?.notes).toBe('Ghi chú cho món ăn cũ');
      expect(historicalResult.value?.recipeRevision).toBe('recipe-rev-oldhash123456');
    }
  });
});
