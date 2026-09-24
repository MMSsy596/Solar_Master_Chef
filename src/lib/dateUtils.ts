/**
 * @file dateUtils.ts
 * Tiện ích xử lý ngày và giờ theo múi giờ địa phương IANA (đặc biệt là Việt Nam Asia/Ho_Chi_Minh).
 * Giải quyết các vấn đề:
 * - Tránh lệch ngày do toISOString() khi chạy ở Việt Nam trong khung giờ 00:00 - 07:00 (UTC là ngày hôm trước).
 * - Chuyển đổi chính xác thời gian nấu địa phương sang mốc thời gian UTC (ví dụ 10:00 sáng VN -> 03:00Z).
 */

/**
 * Lấy độ lệch (phút) giữa múi giờ chỉ định và UTC tại một thời điểm nhất định.
 * Giá trị dương nghĩa là múi giờ đi trước UTC (ví dụ Asia/Ho_Chi_Minh trả về +420).
 */
export function getTimezoneOffsetMinutes(date: Date, timeZone: string): number {
  try {
    const dtf = new Intl.DateTimeFormat('en-US', {
      timeZone,
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      hour: 'numeric',
      minute: 'numeric',
      second: 'numeric',
      hour12: false,
    });
    const parts = dtf.formatToParts(date);
    let year = 0, month = 0, day = 0, hour = 0, minute = 0, second = 0;
    for (const part of parts) {
      if (part.type === 'year') year = parseInt(part.value, 10);
      if (part.type === 'month') month = parseInt(part.value, 10);
      if (part.type === 'day') day = parseInt(part.value, 10);
      if (part.type === 'hour') hour = parseInt(part.value, 10);
      if (part.type === 'minute') minute = parseInt(part.value, 10);
      if (part.type === 'second') second = parseInt(part.value, 10);
    }
    if (hour === 24) hour = 0;
    const asUtcMs = Date.UTC(year, month - 1, day, hour, minute, second);
    return Math.round((asUtcMs - date.getTime()) / 60000);
  } catch {
    // Dự phòng mặc định UTC+7 cho Asia/Ho_Chi_Minh
    return timeZone === 'Asia/Ho_Chi_Minh' ? 420 : 0;
  }
}

/**
 * Lấy chuỗi ngày YYYY-MM-DD theo múi giờ địa phương chỉ định.
 * Định dạng chuẩn quốc tế ISO 8601 YYYY-MM-DD (en-CA).
 */
export function getLocalDateString(timeZone = 'Asia/Ho_Chi_Minh', date: Date = new Date()): string {
  try {
    const formatter = new Intl.DateTimeFormat('en-CA', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
    return formatter.format(date);
  } catch {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
}

/**
 * Chuyển đổi ngày và giờ địa phương sang ISO UTC timestamp chuẩn xác theo múi giờ IANA.
 * @param dateStr Chuỗi ngày YYYY-MM-DD
 * @param timeStr Chuỗi giờ HH:mm hoặc HH:mm:ss
 * @param timeZone Múi giờ IANA (mặc định Asia/Ho_Chi_Minh)
 * @returns Chuỗi ISO UTC (ví dụ '2026-09-24T03:00:00.000Z')
 */
export function localDateTimeToUtc(
  dateStr: string,
  timeStr: string,
  timeZone = 'Asia/Ho_Chi_Minh'
): string {
  const [yearStr, monthStr, dayStr] = dateStr.split('-');
  const [hoursStr = '0', minutesStr = '0', secondsStr = '0'] = timeStr.split(':');

  const year = parseInt(yearStr || '2026', 10);
  const month = parseInt(monthStr || '1', 10);
  const day = parseInt(dayStr || '1', 10);
  const hours = parseInt(hoursStr, 10);
  const minutes = parseInt(minutesStr, 10);
  const seconds = parseInt(secondsStr, 10);

  // Mốc thời gian nếu coi giờ địa phương là UTC
  const naiveUtcMs = Date.UTC(year, month - 1, day, hours, minutes, seconds);

  // Ước lượng mốc thời gian thực để tính độ lệch múi giờ
  const initialDate = new Date(naiveUtcMs);
  const initialOffset = getTimezoneOffsetMinutes(initialDate, timeZone);

  // Tinh chỉnh độ lệch tại thời điểm tính toán
  const adjustedUtcMs = naiveUtcMs - (initialOffset * 60000);
  const refinedOffset = getTimezoneOffsetMinutes(new Date(adjustedUtcMs), timeZone);
  const finalUtcMs = naiveUtcMs - (refinedOffset * 60000);

  return new Date(finalUtcMs).toISOString();
}
