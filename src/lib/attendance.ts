export const ATTENDANCE_TIME_ZONE = 'Asia/Kolkata';
export const ATTENDANCE_WINDOW_START_MINUTE = 9 * 60;
export const ATTENDANCE_WINDOW_END_MINUTE = 10 * 60;

function minutesSinceMidnightInKolkata(date: Date) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: ATTENDANCE_TIME_ZONE,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date);
  const hour = Number(parts.find((part) => part.type === 'hour')?.value);
  const minute = Number(parts.find((part) => part.type === 'minute')?.value);
  return hour * 60 + minute;
}

export function attendanceDateKey(date: Date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: ATTENDANCE_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((item) => item.type === type)?.value ?? '';
  return `${part('year')}-${part('month')}-${part('day')}`;
}

export function isWithinCheckInWindow(date: Date = new Date()) {
  const totalMinutes = minutesSinceMidnightInKolkata(date);
  return (
    totalMinutes >= ATTENDANCE_WINDOW_START_MINUTE &&
    totalMinutes < ATTENDANCE_WINDOW_END_MINUTE
  );
}

export function checkInWindowState(date: Date = new Date()): 'before' | 'open' | 'closed' {
  const totalMinutes = minutesSinceMidnightInKolkata(date);
  if (totalMinutes < ATTENDANCE_WINDOW_START_MINUTE) return 'before';
  return totalMinutes < ATTENDANCE_WINDOW_END_MINUTE ? 'open' : 'closed';
}

export function formatAttendanceTime(value: string) {
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: ATTENDANCE_TIME_ZONE,
    hour: 'numeric',
    minute: '2-digit',
    timeZoneName: 'short',
  }).format(new Date(value));
}

export function formatAttendanceDate(value: string) {
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: ATTENDANCE_TIME_ZONE,
    dateStyle: 'full',
  }).format(new Date(`${value}T12:00:00+05:30`));
}
