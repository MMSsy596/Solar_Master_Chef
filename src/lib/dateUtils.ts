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
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    throw new RangeError('dateStr must use YYYY-MM-DD');
  }
  if (!/^\d{2}:\d{2}(?::\d{2})?$/.test(timeStr)) {
    throw new RangeError('timeStr must use HH:mm or HH:mm:ss');
  }

  const [year, month, day] = dateStr.split('-').map(Number);
  const [hours, minutes, seconds = 0] = timeStr.split(':').map(Number);

  if (
    !Number.isInteger(year) ||
    !Number.isInteger(month) ||
    !Number.isInteger(day) ||
    month < 1 ||
    month > 12 ||
    day < 1 ||
    day > 31
  ) {
    throw new RangeError('dateStr is not a valid calendar date');
  }

  const calendarCheck = new Date(Date.UTC(year, month - 1, day));
  if (
    calendarCheck.getUTCFullYear() !== year ||
    calendarCheck.getUTCMonth() !== month - 1 ||
    calendarCheck.getUTCDate() !== day
  ) {
    throw new RangeError('dateStr is not a valid calendar date');
  }

  if (
    !Number.isInteger(hours) ||
    !Number.isInteger(minutes) ||
    !Number.isInteger(seconds) ||
    hours < 0 ||
    hours > 23 ||
    minutes < 0 ||
    minutes > 59 ||
    seconds < 0 ||
    seconds > 59
  ) {
    throw new RangeError('timeStr is not a valid local time');
  }

  try {
    new Intl.DateTimeFormat('en-US', { timeZone }).format(calendarCheck);
  } catch {
    throw new RangeError(`Invalid IANA time zone: ${timeZone}`);
  }

  // Mốc thời gian nếu coi giờ địa phương là UTC
  const naiveUtcMs = Date.UTC(year, month - 1, day, hours, minutes, seconds);

  // Ước lượng và tinh chỉnh offset tại chính thời điểm đang chuyển đổi.
  const initialDate = new Date(naiveUtcMs);
  const initialOffset = getTimezoneOffsetMinutes(initialDate, timeZone);
  const adjustedUtcMs = naiveUtcMs - (initialOffset * 60000);
  const refinedOffset = getTimezoneOffsetMinutes(new Date(adjustedUtcMs), timeZone);
  const finalUtcMs = naiveUtcMs - (refinedOffset * 60000);

  return new Date(finalUtcMs).toISOString();
}
