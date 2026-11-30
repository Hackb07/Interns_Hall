import { describe, expect, it } from 'vitest';
import {
  attendanceDateKey,
  formatAttendanceDate,
  isWithinCheckInWindow,
} from '../src/lib/attendance';

describe('attendance time zone helpers', () => {
  it('uses the Asia/Kolkata date even when UTC is still on the previous day', () => {
    expect(attendanceDateKey(new Date('2026-11-30T20:00:00.000Z'))).toBe('2026-12-01');
  });

  it('accepts check-ins from 09:00 inclusive to 10:00 exclusive in Kolkata', () => {
    expect(isWithinCheckInWindow(new Date('2026-11-30T03:30:00.000Z'))).toBe(true);
    expect(isWithinCheckInWindow(new Date('2026-11-30T04:29:00.000Z'))).toBe(true);
    expect(isWithinCheckInWindow(new Date('2026-11-30T03:29:00.000Z'))).toBe(false);
    expect(isWithinCheckInWindow(new Date('2026-11-30T04:30:00.000Z'))).toBe(false);
  });

  it('formats the saved date in the configured time zone', () => {
    const formatted = formatAttendanceDate('2026-12-01');
    expect(formatted).toContain('1');
    expect(formatted).toContain('December');
    expect(formatted).toContain('2026');
  });
});
