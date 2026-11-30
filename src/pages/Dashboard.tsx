import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { differenceInCalendarDays, format, parseISO } from 'date-fns';
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  CalendarClock,
  CheckCircle2,
  ChevronRight,
  CircleDot,
  Clock3,
  Flame,
  ListChecks,
  MapPin,
  Megaphone,
  MessagesSquare,
  Sparkles,
  TrendingUp,
  Users,
} from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import {
  Avatar,
  AvatarGroup,
  Badge,
  Button,
  Card,
  Dialog,
  EmptyState,
  Progress,
  RichText,
  SectionHeader,
  Skeleton,
} from '@/components/ui';
import { useAuth } from '@/context/AuthContext';
import { useTable } from '@/hooks/useData';
import { AI_DISCLAIMER, BATCH, EVENT_META, PRIORITY_META, STATUS_META } from '@/lib/constants';
import { daysUntil, formatDate, isOverdue, pct, relativeTime, truncate } from '@/lib/utils';
import { ROLE_LABELS, type Announcement, type Task } from '@/types/db';

function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone,
}: {
  label: string;
  value: string | number;
  hint: string;
  icon: typeof ListChecks;
  tone: 'brand' | 'amber' | 'rose' | 'emerald';
}) {
  const tones = {
    brand: 'bg-brand-50 text-brand-600',
    amber: 'bg-amber-50 text-amber-600',
    rose: 'bg-rose-50 text-rose-600',
    emerald: 'bg-emerald-50 text-emerald-600',
  };
  return (
    <Card className="p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-ink-400">{label}</p>
          <p className="mt-2 text-3xl font-semibold tracking-tight text-ink-900">{value}</p>
          <p className="mt-1 text-[11px] text-ink-400">{hint}</p>
        </div>
        <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${tones[tone]}`}>
          <Icon className="h-4 w-4" />
        </span>
      </div>
    </Card>
  );
}

function riskReason(task: Task) {
  if (task.status === 'Blocked') return task.blocked_reason ?? 'Blocked — owner needed';
  if (isOverdue(task.due_date, task.status)) {
    const days = Math.abs(daysUntil(task.due_date));
    return `${days}d overdue, still ${task.status}`;
  }
  const days = daysUntil(task.due_date);
  if (days === 0) return 'Due today';
  return `Due in ${days}d, still ${task.status}`;
}

export function DashboardPage() {
  const { user, role } = useAuth();
  const navigate = useNavigate();
  const tasksQuery = useTable('tasks');
  const projectsQuery = useTable('projects');
  const usersQuery = useTable('users');
  const teamsQuery = useTable('teams');
  const internsQuery = useTable('interns');
  const eventsQuery = useTable('events');
  const announcementsQuery = useTable('announcements');
  const milestonesQuery = useTable('milestones');
  const reportsQuery = useTable('reports');
  const [selectedAnnouncement, setSelectedAnnouncement] = useState<Announcement | null>(null);

  const tasks = tasksQuery.data ?? [];
  const projects = projectsQuery.data ?? [];
  const users = usersQuery.data ?? [];
  const teams = teamsQuery.data ?? [];
  const interns = internsQuery.data ?? [];
  const events = eventsQuery.data ?? [];
  const announcements = announcementsQuery.data ?? [];
  const milestones = milestonesQuery.data ?? [];
  const reports = reportsQuery.data ?? [];

  const now = new Date();
  const isIntern = role === 'intern';
  const myTasks = tasks.filter((task) => task.assignee_id === user?.id);
  const scopedTasks = isIntern ? myTasks : tasks;
  const openTasks = scopedTasks.filter((task) => task.status !== 'Done');
  const dueSoon = openTasks.filter((task) => {
    const remaining = daysUntil(task.due_date);
    return remaining >= 0 && remaining <= 7;
  });
  const blocked = openTasks.filter((task) => task.status === 'Blocked');
  const inReview = scopedTasks.filter((task) => task.status === 'In Review');

  const myLatestReport = [...reports]
    .filter((report) => report.user_id === user?.id)
    .sort((a, b) => b.week_of.localeCompare(a.week_of))[0];
  const latestWeek = [...reports].sort((a, b) => b.week_of.localeCompare(a.week_of))[0]?.week_of;
  const latestHours = reports
    .filter((report) => report.week_of === latestWeek)
    .reduce((total, report) => total + report.hours, 0);

  const weekNumber = Math.max(
    1,
    Math.floor(differenceInCalendarDays(now, parseISO(BATCH.start)) / 7) + 1,
  );

  const upcomingEvents = useMemo(
    () =>
      [...events]
        .filter((event) => {
          const date = new Date(event.start_at);
          return date >= new Date(now.getFullYear(), now.getMonth(), now.getDate());
        })
        .sort((a, b) => a.start_at.localeCompare(b.start_at))
        .slice(0, 4),
    [events, now],
  );

  const risks = useMemo(
    () =>
      (isIntern ? myTasks : tasks)
        .filter((task) => {
          if (task.status === 'Done') return false;
          if (task.status === 'Blocked') return true;
          const remaining = daysUntil(task.due_date);
          return remaining <= 7;
        })
        .sort((a, b) => a.due_date.localeCompare(b.due_date))
        .slice(0, 3),
    [isIntern, myTasks, tasks],
  );

  const importantDates = useMemo(() => {
    const milestoneRows = milestones
      .filter((milestone) => milestone.status !== 'done')
      .map((milestone) => {
        const project = projects.find((row) => row.id === milestone.project_id);
        return {
          id: milestone.id,
          date: milestone.due_date,
          label: `${project?.code ?? 'Project'} · ${milestone.title}`,
          type: 'milestone' as const,
        };
      });
    return [...milestoneRows]
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(0, 5);
  }, [milestones, projects]);

  const pinned = [...announcements].sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
    return b.published_at.localeCompare(a.published_at);
  });

  const cohort = interns.map((intern) => {
    const person = users.find((row) => row.id === intern.user_id);
    const personTasks = tasks.filter((task) => task.assignee_id === intern.user_id);
    const done = personTasks.filter((task) => task.status === 'Done').length;
    return {
      intern,
      person,
      open: personTasks.length - done,
      progress: pct(done, personTasks.length || 1),
      team: teams.find((team) => team.id === person?.team_id),
    };
  });

  const greeting =
    now.getHours() < 12 ? 'Good morning' : now.getHours() < 17 ? 'Good afternoon' : 'Good evening';
  const firstName = user?.name.split(' ')[0] ?? 'there';

  const loading = tasksQuery.isLoading || usersQuery.isLoading || eventsQuery.isLoading;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={`${BATCH.name} · Week ${weekNumber}`}
        title={`${greeting}, ${firstName}`}
        description={`${format(now, 'EEEE, MMMM d')} · ${
          isIntern
            ? 'Your tasks, deadlines and the help you need this week.'
            : 'The cohort pulse, risky deadlines and what needs a decision this week.'
        }`}
        actions={
          <>
            <Button
              variant="outline"
              icon={<ListChecks className="h-4 w-4" />}
              onClick={() => navigate('/tasks')}
            >
              Open board
            </Button>
            <Button icon={<Sparkles className="h-4 w-4" />} onClick={() => navigate('/ai')}>
              Ask AI
            </Button>
          </>
        }
      />

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((index) => (
            <Skeleton key={index} className="h-[124px] rounded-2xl" />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label={isIntern ? 'My open tasks' : 'Open tasks'}
            value={openTasks.length}
            hint={`${scopedTasks.filter((task) => task.status === 'In Progress').length} in progress`}
            icon={ListChecks}
            tone="brand"
          />
          <StatCard
            label="Due in 7 days"
            value={dueSoon.length}
            hint={dueSoon.length ? `Next: ${formatDate(dueSoon[0]?.due_date ?? '', 'MMM d')}` : 'Nothing urgent'}
            icon={CalendarClock}
            tone="amber"
          />
          <StatCard
            label="Blocked"
            value={blocked.length}
            hint={blocked.length ? 'Named unblock owners on cards' : 'No blockers — keep it that way'}
            icon={AlertTriangle}
            tone="rose"
          />
          <StatCard
            label={isIntern ? 'Awaiting review' : 'Reviews waiting'}
            value={inReview.length}
            hint={
              isIntern
                ? `${latestHours || myLatestReport?.hours || 0} hrs in your latest report`
                : `${latestHours} hrs logged across latest reports`
            }
            icon={MessagesSquare}
            tone="emerald"
          />
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          <Card className="relative overflow-hidden border-transparent bg-[#27272b] p-5 text-white">
            <div className="relative">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 ring-1 ring-white/20">
                    <Sparkles className="h-4 w-4 text-brand-200" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold">Morning digest</p>
                    <p className="text-[11px] text-white/50">Today · from portal data only</p>
                  </div>
                </div>
                <span className="rounded-full border border-amber-300/25 bg-amber-300/10 px-2.5 py-1 text-[10px] font-semibold text-amber-200">
                  {AI_DISCLAIMER}
                </span>
              </div>

              <div className="mt-4 space-y-2">
                {risks.length ? (
                  risks.map((task) => (
                    <button
                      key={task.id}
                      type="button"
                      onClick={() => navigate(`/tasks?task=${task.id}`)}
                      className="flex w-full items-start gap-3 rounded-xl border border-white/10 bg-white/[0.045] px-3 py-2.5 text-left transition hover:bg-white/[0.08]"
                    >
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-rose-400/15 text-[10px] font-bold text-rose-200">
                        <Flame className="h-3 w-3" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-semibold text-white/90">
                            {task.id} · {task.title}
                          </span>
                          <span className="text-[10px] text-white/40">{formatDate(task.due_date)}</span>
                        </span>
                        <span className="mt-0.5 block text-[11px] text-white/50">{riskReason(task)}</span>
                      </span>
                      <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-white/30" />
                    </button>
                  ))
                ) : (
                  <p className="rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-xs text-white/60">
                    Nothing at risk in the next 7 days. The digest checks task age, status, blockers
                    and dependencies.
                  </p>
                )}
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <p className="text-[11px] text-white/40">
                  {risks.length} of {openTasks.length} open tasks need attention · advisory only
                </p>
                <Link
                  to="/ai"
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand-200 hover:text-white"
                >
                  Open assistant <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            </div>
          </Card>

          <Card className="p-5">
            <SectionHeader
              title={isIntern ? 'My tasks' : 'Tasks in flight'}
              description="Sorted by due date. Blocked cards name an unblock owner."
              action={
                <Button variant="ghost" size="sm" onClick={() => navigate('/tasks')}>
                  View board <ChevronRight className="h-3.5 w-3.5" />
                </Button>
              }
            />
            <div className="mt-4 divide-y divide-ink-900/[0.05]">
              {(isIntern ? myTasks : tasks)
                .filter((task) => task.status !== 'Done')
                .sort((a, b) => a.due_date.localeCompare(b.due_date))
                .slice(0, 5)
                .map((task) => {
                  const project = projects.find((row) => row.id === task.project_id);
                  const status = STATUS_META[task.status];
                  const priority = PRIORITY_META[task.priority];
                  return (
                    <button
                      key={task.id}
                      type="button"
                      onClick={() => navigate(`/tasks?task=${task.id}`)}
                      className="group flex w-full items-center gap-3 py-3 text-left"
                    >
                      <span className={`h-2 w-2 shrink-0 rounded-full ${status.dot}`} />
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-2">
                          <span className="truncate text-sm font-medium text-ink-900 group-hover:text-brand-700">
                            {task.title}
                          </span>
                        </span>
                        <span className="mt-0.5 flex items-center gap-2 text-[11px] text-ink-400">
                          <span>{project?.code ?? '—'}</span>
                          <span>·</span>
                          <span className={isOverdue(task.due_date, task.status) ? 'font-semibold text-rose-600' : ''}>
                            {formatDate(task.due_date)}
                          </span>
                          <span>·</span>
                          <span>{task.id}</span>
                        </span>
                      </span>
                      <span className={`hidden items-center gap-1.5 rounded-full px-2 py-0.5 text-[10px] font-semibold ring-1 ring-inset sm:inline-flex ${priority.className}`}>
                        <span className={`h-1.5 w-1.5 rounded-full ${priority.dot}`} />
                        {task.priority}
                      </span>
                      <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold ring-1 ring-inset ${status.className}`}>
                        {task.status}
                      </span>
                      <ChevronRight className="h-4 w-4 shrink-0 text-ink-200 transition group-hover:text-ink-400" />
                    </button>
                  );
                })}
              {openTasks.length === 0 ? (
                <EmptyState
                  className="border-0 bg-transparent py-8"
                  icon={<CheckCircle2 className="h-5 w-5" />}
                  title="Nothing open"
                  description="Every assigned task is done. Check the backlog for the next one with your mentor."
                  action={
                    <Button size="sm" variant="outline" onClick={() => navigate('/tasks')}>
                      Open board
                    </Button>
                  }
                />
              ) : null}
            </div>
          </Card>

          <Card className="p-5">
            <SectionHeader
              title="Announcements"
              description="Published by the program coordinator and team leads."
              action={
                <Badge tone="brand">
                  <Megaphone className="h-3 w-3" /> {announcements.length}
                </Badge>
              }
            />
            <div className="mt-4 space-y-3">
              {pinned.slice(0, 3).map((announcement) => {
                const author = users.find((row) => row.id === announcement.author_id);
                return (
                  <button
                    key={announcement.id}
                    type="button"
                    onClick={() => setSelectedAnnouncement(announcement)}
                    className="group w-full rounded-xl border border-ink-900/[0.06] bg-canvas/40 px-4 py-3 text-left transition hover:border-brand-200 hover:bg-brand-50/30"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      {announcement.pinned ? (
                        <Badge tone="amber">Pinned</Badge>
                      ) : (
                        <Badge tone="neutral">{announcement.tag}</Badge>
                      )}
                      <span className="text-[10px] text-ink-300">
                        {relativeTime(announcement.published_at)}
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm font-semibold text-ink-900 group-hover:text-brand-700">
                      {announcement.title}
                    </p>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-ink-500">
                      {announcement.body}
                    </p>
                    <div className="mt-2 flex items-center gap-2">
                      <Avatar name={author?.name ?? 'Program team'} size="xs" />
                      <span className="text-[10px] text-ink-400">{author?.name ?? 'Program team'}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="p-5">
            <SectionHeader
              title="This week"
              description="Standups, reviews, demos and 1:1s."
              action={<CalendarClock className="h-4 w-4 text-ink-300" />}
            />
            <div className="mt-4 space-y-2.5">
              {upcomingEvents.length ? (
                upcomingEvents.map((event) => {
                  const meta = EVENT_META[event.type] ?? EVENT_META.workshop;
                  const date = new Date(event.start_at);
                  return (
                    <button
                      key={event.id}
                      type="button"
                      onClick={() => navigate(`/calendar?event=${event.id}`)}
                      className="flex w-full items-start gap-3 rounded-xl px-2 py-2 text-left transition hover:bg-canvas"
                    >
                      <span className="flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-lg border border-ink-900/[0.07] bg-white">
                        <span className="text-[9px] font-bold uppercase tracking-wide text-ink-400">
                          {format(date, 'MMM')}
                        </span>
                        <span className="text-sm font-semibold leading-none text-ink-900">
                          {format(date, 'd')}
                        </span>
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-xs font-semibold text-ink-900">
                          {event.title}
                        </span>
                        <span className="mt-0.5 flex items-center gap-1.5 text-[10px] text-ink-400">
                          <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
                          {meta.label} · {format(date, 'h:mm a')}
                        </span>
                        {event.location ? (
                          <span className="mt-0.5 flex items-center gap-1 text-[10px] text-ink-300">
                            <MapPin className="h-2.5 w-2.5" /> {event.location}
                          </span>
                        ) : null}
                      </span>
                    </button>
                  );
                })
              ) : (
                <p className="text-xs text-ink-400">No upcoming events. Check the calendar.</p>
              )}
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="mt-3 w-full"
              onClick={() => navigate('/calendar')}
            >
              Open calendar <ChevronRight className="h-3.5 w-3.5" />
            </Button>
          </Card>

          <Card className="p-5">
            <SectionHeader
              title="Important dates"
              description="Milestones and program deadlines."
              action={<CircleDot className="h-4 w-4 text-ink-300" />}
            />
            <div className="mt-4 space-y-3">
              {importantDates.map((item) => {
                const remaining = daysUntil(item.date);
                return (
                  <div key={item.id} className="flex items-start gap-3">
                    <div className="flex h-9 w-9 shrink-0 flex-col items-center justify-center rounded-lg bg-brand-50 text-brand-700">
                      <span className="text-[9px] font-bold uppercase">{formatDate(item.date, 'MMM')}</span>
                      <span className="text-xs font-bold leading-none">{formatDate(item.date, 'd')}</span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-medium text-ink-800">{item.label}</p>
                      <p className="text-[10px] text-ink-400">
                        {remaining < 0
                          ? 'Past due'
                          : remaining === 0
                            ? 'Today'
                            : `${remaining} day${remaining === 1 ? '' : 's'} away`}
                      </p>
                    </div>
                  </div>
                );
              })}
              <div className="flex items-start gap-3 border-t border-ink-900/[0.05] pt-3">
                <div className="flex h-9 w-9 shrink-0 flex-col items-center justify-center rounded-lg bg-ink-900/[0.04] text-ink-500">
                  <span className="text-[9px] font-bold uppercase">Jan</span>
                  <span className="text-xs font-bold leading-none">29</span>
                </div>
                <div>
                  <p className="text-xs font-medium text-ink-800">Batch ends · Exit checklist</p>
                  <p className="text-[10px] text-ink-400">Handover, feedback and access revocation</p>
                </div>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="mt-3 w-full"
              onClick={() => navigate('/projects')}
            >
              See milestones <ChevronRight className="h-3.5 w-3.5" />
            </Button>
          </Card>

          <Card className="p-5">
            <SectionHeader
              title="Cohort pulse"
              description="Open work per intern."
              action={<Users className="h-4 w-4 text-ink-300" />}
            />
            <div className="mt-4 space-y-3.5">
              {cohort.map(({ intern, person, open, progress, team }) => (
                <div key={intern.id} className="flex items-center gap-3">
                  <Avatar name={person?.name ?? 'Intern'} size="sm" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-xs font-medium text-ink-800">{person?.name}</p>
                      <span className="text-[10px] text-ink-400">{open} open</span>
                    </div>
                    <div className="mt-1 flex items-center gap-2">
                      <Progress value={progress} className="h-1.5 flex-1" />
                      <span className="text-[9px] font-semibold text-ink-300">{progress}%</span>
                    </div>
                    <p className="mt-0.5 text-[10px] text-ink-300">
                      {team?.name ?? 'Program'} · {intern.focus_area}
                    </p>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap gap-1.5 border-t border-ink-900/[0.05] pt-3">
              <Link to="/people" className="rounded-lg bg-canvas px-2.5 py-1.5 text-[10px] font-semibold text-ink-500 hover:bg-brand-50 hover:text-brand-700">
                Directory
              </Link>
              <Link to="/reports" className="rounded-lg bg-canvas px-2.5 py-1.5 text-[10px] font-semibold text-ink-500 hover:bg-brand-50 hover:text-brand-700">
                Reports
              </Link>
              <Link to="/resources" className="rounded-lg bg-canvas px-2.5 py-1.5 text-[10px] font-semibold text-ink-500 hover:bg-brand-50 hover:text-brand-700">
                Resources
              </Link>
              <Link to="/onboarding" className="rounded-lg bg-canvas px-2.5 py-1.5 text-[10px] font-semibold text-ink-500 hover:bg-brand-50 hover:text-brand-700">
                Onboarding
              </Link>
            </div>
          </Card>
        </div>
      </div>

      <Dialog
        open={Boolean(selectedAnnouncement)}
        onClose={() => setSelectedAnnouncement(null)}
        title={selectedAnnouncement?.title ?? 'Announcement'}
        description={
          selectedAnnouncement
            ? `${selectedAnnouncement.tag} · ${relativeTime(selectedAnnouncement.published_at)} · ${
                users.find((row) => row.id === selectedAnnouncement.author_id)?.name ?? 'Program team'
              }`
            : undefined
        }
      >
        {selectedAnnouncement ? (
          <RichText text={selectedAnnouncement.body} />
        ) : null}
      </Dialog>
    </div>
  );
}
