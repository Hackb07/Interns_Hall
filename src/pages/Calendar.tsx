import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useNavigate } from 'react-router-dom';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameMonth,
  isToday,
  parseISO,
  startOfMonth,
  startOfWeek,
  subMonths,
} from 'date-fns';
import {
  ArrowRight,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Flag,
  ListChecks,
  MapPin,
  Plus,
  Sparkles,
  Users,
} from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import {
  Badge,
  Button,
  Card,
  Dialog,
  Input,
  SectionHeader,
  Select,
  Textarea,
} from '@/components/ui';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { useTable, useTableActions } from '@/hooks/useData';
import { EVENT_META } from '@/lib/constants';
import { can } from '@/lib/permissions';
import { cn, formatDate, formatDayMonth } from '@/lib/utils';
import type { EventType } from '@/types/db';

const EVENT_TYPES: EventType[] = [
  'standup',
  'review',
  'demo',
  'one_on_one',
  'onboarding',
  'deadline',
  'holiday',
  'workshop',
];

const schema = z.object({
  title: z.string().min(3, 'Give the event a title'),
  type: z.enum(['standup', 'review', 'demo', 'one_on_one', 'onboarding', 'deadline', 'holiday', 'workshop']),
  start_at: z.string().min(10, 'Choose a start time'),
  end_at: z.string().optional(),
  location: z.string().optional(),
  description: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

interface CalendarItem {
  key: string;
  date: string;
  kind: 'event' | 'task' | 'milestone';
  title: string;
  meta: string;
  id: string;
  type?: string;
  projectId?: string;
}

export function CalendarPage() {
  const { role, user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const { data: events = [] } = useTable('events');
  const { data: tasks = [] } = useTable('tasks');
  const { data: milestones = [] } = useTable('milestones');
  const { data: projects = [] } = useTable('projects');
  const { data: users = [] } = useTable('users');
  const eventActions = useTableActions('events');

  const [searchParams, setSearchParams] = useSearchParams();
  const [month, setMonth] = useState<Date>(startOfMonth(new Date()));
  const [selectedDay, setSelectedDay] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [initialized, setInitialized] = useState(false);
  const [addOpen, setAddOpen] = useState(false);

  const canManage = can(role, 'publish_announcements') || role === 'team_lead';

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      type: 'workshop',
      start_at: format(new Date(), "yyyy-MM-dd'T'10:00"),
    },
  });

  const today = new Date();
  const nextEvent = useMemo(
    () =>
      [...events]
        .filter((event) => parseISO(event.start_at) >= today)
        .sort((a, b) => a.start_at.localeCompare(b.start_at))[0],
    [events, today],
  );

  useEffect(() => {
    if (initialized || !events.length) return;
    const focus = nextEvent ? parseISO(nextEvent.start_at) : new Date();
    setMonth(startOfMonth(focus));
    setSelectedDay(format(focus, 'yyyy-MM-dd'));
    setInitialized(true);
  }, [events.length, initialized, nextEvent]);

  const items = useMemo<CalendarItem[]>(() => {
    const eventItems: CalendarItem[] = events.map((event) => ({
      key: `event-${event.id}`,
      date: format(parseISO(event.start_at), 'yyyy-MM-dd'),
      kind: 'event',
      title: event.title,
      meta: `${format(parseISO(event.start_at), 'h:mm a')}${
        event.location ? ` · ${event.location}` : ''
      }`,
      id: event.id,
      type: event.type,
    }));
    const taskItems: CalendarItem[] = tasks
      .filter((task) => task.status !== 'Done')
      .map((task) => ({
        key: `task-${task.id}`,
        date: task.due_date,
        kind: 'task',
        title: `${task.id} · ${task.title}`,
        meta: `${task.status} · ${task.priority}`,
        id: task.id,
        projectId: task.project_id,
      }));
    const milestoneItems: CalendarItem[] = milestones
      .filter((milestone) => milestone.status !== 'done')
      .map((milestone) => ({
        key: `milestone-${milestone.id}`,
        date: milestone.due_date,
        kind: 'milestone',
        title: milestone.title,
        meta: projects.find((project) => project.id === milestone.project_id)?.name ?? 'Milestone',
        id: milestone.id,
        projectId: milestone.project_id,
      }));
    return [...eventItems, ...taskItems, ...milestoneItems];
  }, [events, milestones, projects, tasks]);

  const itemsByDay = useMemo(() => {
    const map = new Map<string, CalendarItem[]>();
    for (const item of items) {
      if (!map.has(item.date)) map.set(item.date, []);
      map.get(item.date)!.push(item);
    }
    for (const list of map.values()) {
      list.sort((a, b) => a.kind.localeCompare(b.kind));
    }
    return map;
  }, [items]);

  const gridStart = startOfWeek(startOfMonth(month), { weekStartsOn: 1 });
  const gridEnd = endOfWeek(endOfMonth(month), { weekStartsOn: 1 });
  const days = eachDayOfInterval({ start: gridStart, end: gridEnd });

  const selectedItems = itemsByDay.get(selectedDay) ?? [];

  const upcoming = useMemo(
    () =>
      [...items]
        .filter((item) => item.date >= format(today, 'yyyy-MM-dd'))
        .sort((a, b) => a.date.localeCompare(b.date))
        .slice(0, 8),
    [items, today],
  );

  const monthPrefix = format(month, 'yyyy-MM');
  const monthCounts = {
    events: events.filter((event) => event.start_at.startsWith(monthPrefix)).length,
    deadlines: tasks.filter(
      (task) => task.due_date.startsWith(monthPrefix) && task.status !== 'Done',
    ).length,
    milestones: milestones.filter(
      (milestone) => milestone.due_date.startsWith(monthPrefix) && milestone.status !== 'done',
    ).length,
  };

  const selectedEventId = searchParams.get('event');
  const selectedEvent = events.find((event) => event.id === selectedEventId) ?? null;

  const openEvent = (id: string) => {
    const next = new URLSearchParams(searchParams);
    next.set('event', id);
    setSearchParams(next);
  };

  const closeEvent = () => {
    const next = new URLSearchParams(searchParams);
    next.delete('event');
    setSearchParams(next);
  };

  const openItem = (item: CalendarItem) => {
    if (item.kind === 'event') {
      openEvent(item.id);
    } else if (item.kind === 'task') {
      navigate(`/tasks?task=${item.id}`);
    } else if (item.projectId) {
      navigate(`/projects?project=${item.projectId}`);
    }
  };

  const goToday = () => {
    setMonth(startOfMonth(new Date()));
    setSelectedDay(format(new Date(), 'yyyy-MM-dd'));
  };

  const onCreate = async (values: FormValues) => {
    try {
      await eventActions.insert({
        title: values.title,
        type: values.type,
        start_at: values.start_at,
        end_at: values.end_at || null,
        owner_id: user?.id ?? '',
        location: values.location ?? '',
        description: values.description ?? '',
      });
      toast({
        title: 'Event added',
        description: 'Milestone and meeting reminders will follow the calendar.',
        tone: 'success',
      });
      setAddOpen(false);
      form.reset({ type: 'workshop', start_at: format(new Date(), "yyyy-MM-dd'T'10:00") });
    } catch (error) {
      toast({
        title: 'Could not add the event',
        description: error instanceof Error ? error.message : 'Try again.',
        tone: 'error',
      });
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Calendar"
        title="Dates that matter"
        description="Standups, reviews, demos, task deadlines and milestone dates — pulled from the same tables the rest of the portal reads."
        actions={
          canManage ? (
            <Button icon={<Plus className="h-4 w-4" />} onClick={() => setAddOpen(true)}>
              Add event
            </Button>
          ) : null
        }
      />

      <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
        <Card className="overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink-900/[0.06] px-5 py-4">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setMonth(subMonths(month, 1))}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-ink-900/10 text-ink-500 transition hover:bg-canvas"
                aria-label="Previous month"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setMonth(addMonths(month, 1))}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-ink-900/10 text-ink-500 transition hover:bg-canvas"
                aria-label="Next month"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
              <h2 className="ml-1 text-base font-semibold text-ink-900">
                {format(month, 'MMMM yyyy')}
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="hidden items-center gap-1 text-[10px] text-ink-400 sm:flex">
                <CalendarDays className="h-3 w-3" /> {monthCounts.events} events
              </span>
              <span className="hidden items-center gap-1 text-[10px] text-ink-400 sm:flex">
                <ListChecks className="h-3 w-3" /> {monthCounts.deadlines} deadlines
              </span>
              <span className="hidden items-center gap-1 text-[10px] text-ink-400 sm:flex">
                <Flag className="h-3 w-3" /> {monthCounts.milestones} milestones
              </span>
              <Button variant="outline" size="sm" onClick={goToday}>
                Today
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-7 border-b border-ink-900/[0.06] bg-canvas/50">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => (
              <div
                key={day}
                className="px-2 py-2 text-center text-[10px] font-bold uppercase tracking-wide text-ink-400"
              >
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7">
            {days.map((day) => {
              const key = format(day, 'yyyy-MM-dd');
              const dayItems = itemsByDay.get(key) ?? [];
              const inMonth = isSameMonth(day, month);
              const selected = key === selectedDay;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSelectedDay(key)}
                  className={cn(
                    'min-h-[92px] border-b border-r border-ink-900/[0.045] p-1.5 text-left align-top transition sm:min-h-[104px]',
                    inMonth ? 'bg-white hover:bg-brand-50/30' : 'bg-canvas/30 text-ink-300',
                    selected && 'bg-brand-50/50 ring-1 ring-inset ring-brand-300',
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={cn(
                        'flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-semibold',
                        isToday(day)
                          ? 'bg-brand-600 text-white'
                          : inMonth
                            ? 'text-ink-600'
                            : 'text-ink-300',
                      )}
                    >
                      {format(day, 'd')}
                    </span>
                    {dayItems.length > 2 ? (
                      <span className="text-[8px] text-ink-300">+{dayItems.length - 2}</span>
                    ) : null}
                  </div>
                  <div className="mt-1 space-y-0.5">
                    {dayItems.slice(0, 2).map((item) => {
                      const meta = item.kind === 'event' ? EVENT_META[item.type ?? 'workshop'] : null;
                      return (
                        <span
                          key={item.key}
                          className={cn(
                            'flex items-center gap-1 truncate rounded px-1 py-0.5 text-[9px] font-medium',
                            item.kind === 'event'
                              ? meta?.className ?? 'bg-slate-100 text-slate-600'
                              : item.kind === 'task'
                                ? 'bg-rose-50 text-rose-700'
                                : 'bg-amber-50 text-amber-700',
                          )}
                        >
                          <span
                            className={cn(
                              'h-1 w-1 shrink-0 rounded-full',
                              item.kind === 'event'
                                ? meta?.dot ?? 'bg-slate-400'
                                : item.kind === 'task'
                                  ? 'bg-rose-500'
                                  : 'bg-amber-500',
                            )}
                          />
                          <span className="truncate">{item.title}</span>
                        </span>
                      );
                    })}
                    {dayItems.length === 0 ? (
                      <span className="block h-2" />
                    ) : null}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-3 border-t border-ink-900/[0.06] bg-canvas/40 px-4 py-2.5 text-[10px] text-ink-400">
            {Object.entries(EVENT_META)
              .filter(([key]) => ['standup', 'review', 'demo', 'one_on_one', 'holiday'].includes(key))
              .map(([key, meta]) => (
                <span key={key} className="flex items-center gap-1">
                  <span className={cn('h-1.5 w-1.5 rounded-full', meta.dot)} />
                  {meta.label}
                </span>
              ))}
            <span className="flex items-center gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-rose-500" /> Task deadline
            </span>
            <span className="flex items-center gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-500" /> Milestone
            </span>
          </div>
        </Card>

        <div className="space-y-6">
          <Card className="p-5">
            <SectionHeader
              title={format(parseISO(selectedDay), 'EEEE, MMM d')}
              description={`${selectedItems.length} item${selectedItems.length === 1 ? '' : 's'} on this day`}
              action={<CalendarDays className="h-4 w-4 text-ink-300" />}
            />
            <div className="mt-4 space-y-2">
              {selectedItems.length ? (
                selectedItems.map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => openItem(item)}
                    className="flex w-full items-start gap-2.5 rounded-xl border border-ink-900/[0.06] px-3 py-2.5 text-left transition hover:border-brand-200 hover:bg-brand-50/30"
                  >
                    <span
                      className={cn(
                        'mt-1 h-2 w-2 shrink-0 rounded-full',
                        item.kind === 'event'
                          ? EVENT_META[item.type ?? 'workshop']?.dot ?? 'bg-slate-400'
                          : item.kind === 'task'
                            ? 'bg-rose-500'
                            : 'bg-amber-500',
                      )}
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block text-xs font-medium text-ink-800">{item.title}</span>
                      <span className="mt-0.5 block text-[10px] text-ink-400">{item.meta}</span>
                    </span>
                    <Badge tone="neutral" className="capitalize">
                      {item.kind}
                    </Badge>
                  </button>
                ))
              ) : (
                <p className="rounded-xl border border-dashed border-ink-900/10 px-3 py-6 text-center text-xs text-ink-400">
                  Nothing scheduled. A clear day is a good day to close a task.
                </p>
              )}
            </div>
          </Card>

          <Card className="p-5">
            <SectionHeader
              title="Upcoming"
              description="Next eight items across every calendar source."
              action={<Clock3 className="h-4 w-4 text-ink-300" />}
            />
            <div className="mt-4 space-y-2.5">
              {upcoming.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => openItem(item)}
                  className="flex w-full items-start gap-2.5 rounded-lg px-1 py-1.5 text-left transition hover:bg-canvas"
                >
                  <span className="flex h-9 w-9 shrink-0 flex-col items-center justify-center rounded-lg bg-canvas">
                    <span className="text-[8px] font-bold uppercase text-ink-400">
                      {formatDate(item.date, 'MMM')}
                    </span>
                    <span className="text-xs font-semibold leading-none text-ink-800">
                      {formatDate(item.date, 'd')}
                    </span>
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[11px] font-medium text-ink-800">
                      {item.title}
                    </span>
                    <span className="block truncate text-[10px] text-ink-400">{item.meta}</span>
                  </span>
                  <ArrowRight className="mt-2 h-3 w-3 shrink-0 text-ink-200" />
                </button>
              ))}
            </div>
          </Card>

          <Card className="border-dashed bg-[#e4e9ff] p-5">
            <div className="flex items-start gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white">
                <Sparkles className="h-4 w-4" />
              </span>
              <div>
                <p className="text-sm font-semibold text-ink-900">Ask about this week</p>
                <p className="mt-1 text-xs leading-relaxed text-ink-500">
                  The assistant can list at-risk deadlines, summarise the week, or draft a demo
                  script from portal data.
                </p>
                <a
                  href="/ai?q=List%20at-risk%20tasks%20with%20ID%2C%20owner%2C%20due%20date%2C%20and%20reason"
                  onClick={(event) => {
                    event.preventDefault();
                    navigate('/ai?q=List%20at-risk%20tasks%20with%20ID%2C%20owner%2C%20due%20date%2C%20and%20reason');
                  }}
                  className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-brand-600 hover:text-brand-700"
                >
                  Open assistant <ArrowRight className="h-3 w-3" />
                </a>
              </div>
            </div>
          </Card>
        </div>
      </div>

      <Dialog
        open={Boolean(selectedEvent)}
        onClose={closeEvent}
        title={selectedEvent?.title ?? 'Event'}
        description={
          selectedEvent
            ? `${EVENT_META[selectedEvent.type]?.label ?? selectedEvent.type} · ${formatDayMonth(
                selectedEvent.start_at,
              )} · ${format(parseISO(selectedEvent.start_at), 'h:mm a')}`
            : undefined
        }
        footer={
          <Button variant="ghost" onClick={closeEvent}>
            Close
          </Button>
        }
      >
        {selectedEvent ? (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <Badge tone="brand">{EVENT_META[selectedEvent.type]?.label ?? selectedEvent.type}</Badge>
              <Badge tone="neutral">
                <Users className="h-3 w-3" />
                {users.find((row) => row.id === selectedEvent.owner_id)?.name ?? 'Program team'}
              </Badge>
            </div>
            {selectedEvent.location ? (
              <p className="flex items-center gap-2 text-sm text-ink-600">
                <MapPin className="h-4 w-4 text-ink-400" /> {selectedEvent.location}
              </p>
            ) : null}
            <p className="flex items-center gap-2 text-sm text-ink-600">
              <CalendarDays className="h-4 w-4 text-ink-400" /> {formatDayMonth(selectedEvent.start_at)}
              {selectedEvent.end_at
                ? ` · ${format(parseISO(selectedEvent.start_at), 'h:mm a')}–${format(
                    parseISO(selectedEvent.end_at),
                    'h:mm a',
                  )}`
                : ''}
            </p>
            {selectedEvent.description ? (
              <p className="text-sm leading-relaxed text-ink-600">{selectedEvent.description}</p>
            ) : null}
            <div className="rounded-xl bg-canvas px-3 py-2.5 text-[10px] leading-relaxed text-ink-400">
              Add this to your calendar from the event link in the weekly digest. Meeting reminders
              are queued one hour before 1:1s.
            </div>
          </div>
        ) : null}
      </Dialog>

      <Dialog
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add an event"
        description="Events appear on the calendar and in the dashboard's “this week” panel."
        footer={
          <>
            <Button variant="ghost" onClick={() => setAddOpen(false)}>
              Cancel
            </Button>
            <Button form="event-form" type="submit">
              Add event
            </Button>
          </>
        }
      >
        <form id="event-form" onSubmit={form.handleSubmit(onCreate)} className="space-y-4">
          <Input
            label="Title"
            placeholder="Design critique"
            {...form.register('title')}
            error={form.formState.errors.title?.message}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Select
              label="Type"
              {...form.register('type')}
              error={form.formState.errors.type?.message}
            >
              {EVENT_TYPES.map((type) => (
                <option key={type} value={type}>
                  {EVENT_META[type]?.label ?? type}
                </option>
              ))}
            </Select>
            <Input label="Location" placeholder="Meet · link" {...form.register('location')} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Starts"
              type="datetime-local"
              {...form.register('start_at')}
              error={form.formState.errors.start_at?.message}
            />
            <Input label="Ends (optional)" type="datetime-local" {...form.register('end_at')} />
          </div>
          <Textarea
            label="Description"
            rows={3}
            placeholder="What happens, what to bring, and who owns it."
            {...form.register('description')}
          />
        </form>
      </Dialog>
    </div>
  );
}
