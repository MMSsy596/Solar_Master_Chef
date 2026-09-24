import { describe, it, expect } from 'vitest';
import { getLocalDateString, localDateTimeToUtc } from '../../src/lib/dateUtils';

describe('dateUtils - Timezone & Local Date Handling', () => {
  it('chuyển đổi 10:00:00 giờ Việt Nam (Asia/Ho_Chi_Minh UTC+7) sang chính xác 03:00:00 UTC', () => {
    const utcIso = localDateTimeToUtc('2026-09-24', '10:00:00', 'Asia/Ho_Chi_Minh');
    expect(utcIso).toBe('2026-09-24T03:00:00.000Z');
  });

  it('chuyển đổi 05:00:00 sáng tại Việt Nam sang 22:00:00 UTC ngày hôm trước', () => {
    const utcIso = localDateTimeToUtc('2026-09-24', '05:00:00', 'Asia/Ho_Chi_Minh');
    expect(utcIso).toBe('2026-09-23T22:00:00.000Z');
  });

  it('lấy ngày YYYY-MM-DD theo múi giờ Việt Nam', () => {
    // 2026-09-23 23:30:00 UTC là 2026-09-24 06:30:00 tại Việt Nam (+7)
    const lateUtcDate = new Date('2026-09-23T23:30:00.000Z');
    const localDate = getLocalDateString('Asia/Ho_Chi_Minh', lateUtcDate);
    expect(localDate).toBe('2026-09-24');

    // Cùng thời điểm đó nhưng lấy theo UTC (toISOString) sẽ là 2026-09-23
    expect(lateUtcDate.toISOString().split('T')[0]).toBe('2026-09-23');
  });

  it('từ chối ngày, giờ hoặc múi giờ không hợp lệ thay vì dùng fallback hard-code', () => {
    expect(() => localDateTimeToUtc('', '10:00:00', 'Asia/Ho_Chi_Minh')).toThrow(RangeError);
    expect(() => localDateTimeToUtc('2026-02-30', '10:00:00', 'Asia/Ho_Chi_Minh')).toThrow(RangeError);
    expect(() => localDateTimeToUtc('2026-09-24', '25:00:00', 'Asia/Ho_Chi_Minh')).toThrow(RangeError);
    expect(() => localDateTimeToUtc('2026-09-24', '10:00:00', 'Invalid/Zone')).toThrow(RangeError);
  });
});
