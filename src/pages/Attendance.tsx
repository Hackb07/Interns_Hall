import { useEffect, useMemo, useState } from 'react';
import { CalendarCheck, CheckCircle2, Clock3, LogIn, LogOut } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Badge, Button, Card, EmptyState, Skeleton } from '@/components/ui';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { useTable, useTableActions } from '@/hooks/useData';
import {
  attendanceDateKey,
  checkInWindowState,
  formatAttendanceDate,
  formatAttendanceTime,
  isWithinCheckInWindow,
} from '@/lib/attendance';
import type { Attendance } from '@/types/db';

export function AttendancePage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const attendanceQuery = useTable('attendance');
  const attendanceActions = useTableActions('attendance');
  const [now, setNow] = useState(() => new Date());
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(timer);
  }, []);

  const today = attendanceDateKey(now);
  const records = attendanceQuery.data ?? [];
  const myRecords = useMemo(
    () =>
      records
        .filter((record) => record.user_id === user?.id)
        .sort((a, b) => b.attendance_date.localeCompare(a.attendance_date)),
    [records, user?.id],
  );
  const todayRecord = myRecords.find((record) => record.attendance_date === today);
  const windowState = checkInWindowState(now);
  const canCheckIn = !todayRecord && isWithinCheckInWindow(now);

  const checkIn = async () => {
    if (!user || !canCheckIn || saving) return;
    setSaving(true);
    try {
      await attendanceActions.insert({
        user_id: user.id,
        attendance_date: today,
        check_in_at: now.toISOString(),
        check_out_at: null,
      });
      toast({
        title: 'Checked in',
        description: `Your attendance for ${formatAttendanceDate(today)} is recorded.`,
        tone: 'success',
      });
    } catch (error) {
      toast({
        title: 'Could not check in',
        description: error instanceof Error ? error.message : 'Please try again.',
        tone: 'error',
      });
    } finally {
      setSaving(false);
    }
  };

  const checkOut = async (record: Attendance) => {
    if (saving || record.check_out_at) return;
    setSaving(true);
    try {
      await attendanceActions.update(record.id, { check_out_at: new Date().toISOString() });
      toast({
        title: 'Checked out',
        description: 'Your end-of-day attendance has been recorded.',
        tone: 'success',
      });
    } catch (error) {
      toast({
        title: 'Could not check out',
        description: error instanceof Error ? error.message : 'Please try again.',
        tone: 'error',
      });
    } finally {
      setSaving(false);
    }
  };

  const windowMessage =
    windowState === 'before'
      ? 'Check-in opens daily at 09:00.'
      : windowState === 'open'
        ? 'Check-in is open until 10:00.'
        : 'Today’s check-in window has closed.';

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Attendance"
        title="Daily check-in"
        description="Record your start and end of day. Check-in is available from 09:00 to 10:00 Asia/Kolkata."
      />

      {attendanceQuery.isLoading ? (
        <Skeleton className="h-56 rounded-[12px]" />
      ) : attendanceQuery.error ? (
        <Card className="p-5">
          <p className="text-sm font-semibold text-rose-700">Attendance could not be loaded</p>
          <p className="mt-1 text-sm text-ink-500">
            {attendanceQuery.error instanceof Error
              ? attendanceQuery.error.message
              : 'Please refresh and try again.'}
          </p>
        </Card>
      ) : (
        <>
          <Card className="p-5 sm:p-7">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[12px] bg-[#e4e9ff] text-[#5551ff]">
                  <CalendarCheck className="h-6 w-6" />
                </span>
                <div>
                  <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-ink-500">
                    Today · Asia/Kolkata
                  </p>
                  <h2 className="mt-1 text-xl font-semibold text-black">
                    {formatAttendanceDate(today)}
                  </h2>
                  {todayRecord ? (
                    <div className="mt-3 space-y-1.5 text-sm text-ink-500">
                      <p>
                        Check-in:{' '}
                        <span className="font-medium text-ink-700">
                          {formatAttendanceTime(todayRecord.check_in_at)}
                        </span>
                      </p>
                      {todayRecord.check_out_at ? (
                        <p>
                          Check-out:{' '}
                          <span className="font-medium text-ink-700">
                            {formatAttendanceTime(todayRecord.check_out_at)}
                          </span>
                        </p>
                      ) : (
                        <p>Remember to check out when you finish for the day.</p>
                      )}
                    </div>
                  ) : (
                    <p className="mt-2 text-sm text-ink-500">{windowMessage}</p>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {todayRecord ? (
                  todayRecord.check_out_at ? (
                    <Badge tone="success" className="px-3 py-1.5 text-xs">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Day complete
                    </Badge>
                  ) : (
                    <Button
                      onClick={() => void checkOut(todayRecord)}
                      loading={saving}
                      icon={<LogOut className="h-4 w-4" />}
                    >
                      Check out
                    </Button>
                  )
                ) : (
                  <Button
                    onClick={() => void checkIn()}
                    disabled={!canCheckIn}
                    loading={saving}
                    icon={<LogIn className="h-4 w-4" />}
                  >
                    Check in
                  </Button>
                )}
              </div>
            </div>

            <div className="mt-6 flex items-center gap-2 border-t border-[#e4e7ed] pt-4 text-xs text-ink-500">
              <Clock3 className="h-4 w-4 text-[#5551ff]" />
              <span>Check-in window: 09:00–10:00 · Asia/Kolkata</span>
            </div>
          </Card>

          <section className="space-y-3">
            <div className="flex items-end justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold text-black">Your attendance history</h2>
                <p className="mt-1 text-sm text-ink-500">Daily check-in and check-out records.</p>
              </div>
              <Badge tone="neutral">{myRecords.length} days</Badge>
            </div>

            {myRecords.length ? (
              <Card className="overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[560px] text-left text-sm">
                    <thead>
                      <tr className="border-b border-[#e4e7ed] bg-[#f7f7f7] text-[10px] font-medium uppercase tracking-[0.12em] text-ink-500">
                        <th className="px-4 py-3">Date</th>
                        <th className="px-4 py-3">Check-in</th>
                        <th className="px-4 py-3">Check-out</th>
                        <th className="px-4 py-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#e4e7ed]">
                      {myRecords.map((record) => (
                        <tr key={record.id}>
                          <td className="px-4 py-3 font-medium text-ink-700">
                            {formatAttendanceDate(record.attendance_date)}
                          </td>
                          <td className="px-4 py-3 text-ink-500">
                            {formatAttendanceTime(record.check_in_at)}
                          </td>
                          <td className="px-4 py-3 text-ink-500">
                            {record.check_out_at ? formatAttendanceTime(record.check_out_at) : '—'}
                          </td>
                          <td className="px-4 py-3">
                            <Badge tone={record.check_out_at ? 'success' : 'warning'}>
                              {record.check_out_at ? 'Complete' : 'Checked in'}
                            </Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            ) : (
              <EmptyState
                icon={<CalendarCheck className="h-5 w-5" />}
                title="No attendance records yet"
                description="Check in during the daily window to start your attendance history."
              />
            )}
          </section>
        </>
      )}
    </div>
  );
}
