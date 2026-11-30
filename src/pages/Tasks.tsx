import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import {
  AlertTriangle,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  ChevronDown,
  CircleSlash2,
  Clock3,
  Columns3,
  Link2,
  List,
  MessageSquare,
  Plus,
  Search,
  Sparkles,
  User2,
} from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import {
  Avatar,
  Badge,
  Button,
  Card,
  Dialog,
  EmptyState,
  Input,
  Segmented,
  Select,
  Sheet,
  Skeleton,
  Textarea,
} from '@/components/ui';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { useTable, useTableActions } from '@/hooks/useData';
import { PRIORITY_META, STATUS_META } from '@/lib/constants';
import { can, canCommentOnTask, canEditTask } from '@/lib/permissions';
import {
  cn,
  daysUntil,
  dueLabel,
  formatDate,
  formatDateTime,
  isOverdue,
  relativeTime,
} from '@/lib/utils';
import {
  ROLE_LABELS,
  TASK_PRIORITIES,
  TASK_STATUSES,
  type Task,
  type TaskPriority,
  type TaskStatus,
} from '@/types/db';

const schema = z
  .object({
    title: z.string().min(4, 'Use a short action phrase'),
    project_id: z.string().min(1, 'Choose a project'),
    assignee_id: z.string().min(1, 'Choose an assignee'),
    mentor_id: z.string().min(1, 'Choose a reviewer'),
    priority: z.enum(['P0', 'P1', 'P2', 'P3']),
    status: z.enum(['Backlog', 'To Do', 'In Progress', 'In Review', 'Blocked', 'Done']),
    due_date: z.string().min(10, 'Choose a due date'),
    description: z.string().optional(),
    deliverable: z.string().optional(),
    definition_of_done: z.string().optional(),
    blocked_reason: z.string().optional(),
    blocker_owner_id: z.string().optional(),
  })
  .refine(
    (values) =>
      values.status !== 'Blocked' || (values.blocked_reason?.trim().length ?? 0) > 3,
    { message: 'Blocked tasks need a reason', path: ['blocked_reason'] },
  )
  .refine(
    (values) => values.status !== 'Blocked' || Boolean(values.blocker_owner_id),
    { message: 'Name an owner who can unblock', path: ['blocker_owner_id'] },
  );

type FormValues = z.infer<typeof schema>;

function emptyTaskDefaults(assigneeId: string, mentorId: string, projectId: string) {
  const due = new Date();
  due.setDate(due.getDate() + 7);
  return {
    title: '',
    project_id: projectId,
    assignee_id: assigneeId,
    mentor_id: mentorId,
    priority: 'P2' as TaskPriority,
    status: 'To Do' as TaskStatus,
    due_date: due.toISOString().slice(0, 10),
    description: '',
    deliverable: '',
    definition_of_done: '',
    blocked_reason: '',
    blocker_owner_id: '',
  };
}

function TaskCard({
  task,
  projectCode,
  assigneeName,
  mentorName,
  commentCount,
  canDrag,
  onOpen,
  onDragStart,
  onDragEnd,
}: {
  task: Task;
  projectCode: string;
  assigneeName: string;
  mentorName: string;
  commentCount: number;
  canDrag: boolean;
  onOpen: () => void;
  onDragStart: (event: React.DragEvent) => void;
  onDragEnd: () => void;
}) {
  const priority = PRIORITY_META[task.priority];
  const overdue = isOverdue(task.due_date, task.status);
  const flags = task.ai_flags?.length ?? 0;
  return (
    <div
      role="button"
      tabIndex={0}
      draggable={canDrag}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      onClick={onOpen}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          onOpen();
        }
      }}
      className={cn(
        'group cursor-pointer rounded-xl border border-ink-900/[0.07] bg-white p-3 shadow-sm transition hover:border-brand-200 hover:shadow-card',
        canDrag && 'active:cursor-grabbing',
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <span className="text-[10px] font-semibold text-ink-300">{task.id}</span>
        <span
          className={cn(
            'inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[9px] font-bold ring-1 ring-inset',
            priority.className,
          )}
        >
          <span className={cn('h-1 w-1 rounded-full', priority.dot)} />
          {task.priority}
        </span>
      </div>
      <p className="mt-1 line-clamp-2 text-[13px] font-medium leading-snug text-ink-900 group-hover:text-brand-700">
        {task.title}
      </p>
      <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[9px] text-ink-400">
        <span className="rounded bg-canvas px-1.5 py-0.5 font-semibold text-ink-500">{projectCode}</span>
        <span className={cn('flex items-center gap-0.5', overdue && 'font-semibold text-rose-600')}>
          <CalendarClock className="h-2.5 w-2.5" />
          {formatDate(task.due_date, 'MMM d')}
        </span>
        {task.status === 'Blocked' ? (
          <span className="flex items-center gap-0.5 font-semibold text-rose-600">
            <CircleSlash2 className="h-2.5 w-2.5" /> blocked
          </span>
        ) : null}
        {flags ? (
          <span
            className="flex items-center gap-0.5 rounded bg-amber-50 px-1 py-0.5 font-semibold text-amber-700"
            title={`${flags} advisory AI flag${flags === 1 ? '' : 's'}`}
          >
            <Sparkles className="h-2.5 w-2.5" /> AI
          </span>
        ) : null}
      </div>
      <div className="mt-2.5 flex items-center justify-between border-t border-ink-900/[0.05] pt-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <Avatar name={assigneeName} size="xs" />
          <span className="truncate text-[9px] text-ink-400">{assigneeName.split(' ')[0]}</span>
        </div>
        <div className="flex items-center gap-2 text-ink-300">
          {commentCount ? (
            <span className="flex items-center gap-0.5 text-[9px]">
              <MessageSquare className="h-2.5 w-2.5" /> {commentCount}
            </span>
          ) : null}
          <span title={`Mentor: ${mentorName}`}>
            <User2 className="h-3 w-3" />
          </span>
        </div>
      </div>
    </div>
  );
}

export function TasksPage() {
  const { user, role, userId } = useAuth();
  const { toast } = useToast();
  const { data: tasks = [], isLoading } = useTable('tasks');
  const { data: projects = [] } = useTable('projects');
  const { data: users = [] } = useTable('users');
  const { data: interns = [] } = useTable('interns');
  const { data: comments = [] } = useTable('task_comments');
  const { data: dependencies = [] } = useTable('dependencies');
  const taskActions = useTableActions('tasks');
  const commentActions = useTableActions('task_comments');

  const [searchParams, setSearchParams] = useSearchParams();
  const [filterProject, setFilterProject] = useState('all');
  const [filterAssignee, setFilterAssignee] = useState('all');
  const [filterPriority, setFilterPriority] = useState('all');
  const [search, setSearch] = useState('');
  const [view, setView] = useState<'board' | 'list'>('board');
  const [onlyRisk, setOnlyRisk] = useState(false);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dragOverStatus, setDragOverStatus] = useState<TaskStatus | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [commentBody, setCommentBody] = useState('');

  const canManageAll = can(role, 'manage_tasks');
  const internsList = users.filter((row) => row.role_id === 'intern');
  const mentors = users.filter((row) => row.role_id === 'mentor');
  const defaultProject = projects.find((project) => project.status === 'active') ?? projects[0];

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: emptyTaskDefaults(
      internsList[0]?.id ?? '',
      mentors[0]?.id ?? '',
      defaultProject?.id ?? '',
    ),
  });

  const selectedId = searchParams.get('task');
  const selected = tasks.find((task) => task.id === selectedId) ?? null;
  const selectedComments = comments
    .filter((comment) => comment.task_id === selectedId)
    .sort((a, b) => (a.created_at ?? '').localeCompare(b.created_at ?? ''));
  const selectedDeps = dependencies.filter((dependency) => dependency.task_id === selectedId);
  const blocks = dependencies.filter((dependency) => dependency.depends_on_task_id === selectedId);

  const openTask = (task: Task) => {
    const next = new URLSearchParams(searchParams);
    next.set('task', task.id);
    setSearchParams(next);
    setCommentBody('');
  };

  const closeTask = () => {
    const next = new URLSearchParams(searchParams);
    next.delete('task');
    setSearchParams(next);
  };

  const openCreate = () => {
    form.reset(
      emptyTaskDefaults(
        internsList[0]?.id ?? user?.id ?? '',
        role === 'mentor' ? user?.id ?? '' : mentors[0]?.id ?? '',
        defaultProject?.id ?? '',
      ),
    );
    setEditingTask(null);
    setFormOpen(true);
  };

  const openEdit = (task: Task) => {
    form.reset({
      title: task.title,
      project_id: task.project_id,
      assignee_id: task.assignee_id,
      mentor_id: task.mentor_id,
      priority: task.priority,
      status: task.status,
      due_date: task.due_date,
      description: task.description ?? '',
      deliverable: task.deliverable ?? '',
      definition_of_done: task.definition_of_done ?? '',
      blocked_reason: task.blocked_reason ?? '',
      blocker_owner_id: task.blocker_owner_id ?? '',
    });
    setEditingTask(task);
    setFormOpen(true);
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tasks.filter((task) => {
      if (filterProject !== 'all' && task.project_id !== filterProject) return false;
      if (filterAssignee === 'mine' && task.assignee_id !== userId) return false;
      if (
        filterAssignee !== 'all' &&
        filterAssignee !== 'mine' &&
        task.assignee_id !== filterAssignee
      )
        return false;
      if (filterPriority !== 'all' && task.priority !== filterPriority) return false;
      if (onlyRisk) {
        const risky =
          task.status === 'Blocked' ||
          (task.status !== 'Done' && daysUntil(task.due_date) <= 7);
        if (!risky) return false;
      }
      if (!q) return true;
      const project = projects.find((row) => row.id === task.project_id);
      return (
        task.title.toLowerCase().includes(q) ||
        task.id.toLowerCase().includes(q) ||
        task.description?.toLowerCase().includes(q) ||
        project?.name.toLowerCase().includes(q)
      );
    });
  }, [filterAssignee, filterPriority, filterProject, onlyRisk, projects, search, tasks, userId]);

  const grouped = useMemo(() => {
    const map = new Map<TaskStatus, Task[]>();
    for (const status of TASK_STATUSES) map.set(status, []);
    for (const task of filtered) {
      map.get(task.status)?.push(task);
    }
    for (const list of map.values()) {
      list.sort((a, b) => a.due_date.localeCompare(b.due_date));
    }
    return map;
  }, [filtered]);

  useEffect(() => {
    if (!selectedId || !selected) setCommentBody('');
  }, [selectedId, selected]);

  const changeStatus = async (task: Task, status: TaskStatus) => {
    if (!canEditTask(role, task, userId)) {
      toast({
        title: 'Read-only task',
        description: 'Only the assignee or a mentor can change this task.',
        tone: 'warning',
      });
      return;
    }
    if (status === 'Done' && !canManageAll) {
      toast({
        title: 'Mentor review required',
        description: 'Move the task to In Review, then your mentor approves it.',
        tone: 'warning',
      });
      return;
    }
    try {
      await taskActions.update(task.id, {
        status,
        blocked_reason: status === 'Blocked' ? task.blocked_reason ?? 'Needs unblock owner' : null,
      });
      toast({
        title: `Moved to ${status}`,
        description: `${task.id} · ${task.title}`,
        tone: 'success',
      });
    } catch (error) {
      toast({
        title: 'Could not move the task',
        description: error instanceof Error ? error.message : 'Try again.',
        tone: 'error',
      });
    }
  };

  const onSubmit = async (values: FormValues) => {
    const payload = {
      title: values.title.trim(),
      project_id: values.project_id,
      assignee_id: values.assignee_id,
      mentor_id: values.mentor_id,
      priority: values.priority,
      status: values.status,
      due_date: values.due_date,
      description: values.description?.trim() ?? '',
      deliverable: values.deliverable?.trim() ?? '',
      definition_of_done: values.definition_of_done?.trim() ?? '',
      blocked_reason: values.status === 'Blocked' ? values.blocked_reason?.trim() ?? '' : null,
      blocker_owner_id:
        values.status === 'Blocked' ? values.blocker_owner_id || null : null,
    };
    try {
      if (editingTask) {
        if (!canEditTask(role, editingTask, userId)) {
          toast({ title: 'Not allowed', description: 'You cannot edit this task.', tone: 'warning' });
          return;
        }
        await taskActions.update(editingTask.id, payload);
        toast({ title: 'Task updated', description: values.title, tone: 'success' });
      } else {
        await taskActions.insert({ ...payload, ai_flags: [] });
        toast({
          title: 'Task created',
          description: 'The assignee has a queued assignment notification.',
          tone: 'success',
        });
      }
      setFormOpen(false);
      setEditingTask(null);
    } catch (error) {
      toast({
        title: 'Could not save the task',
        description: error instanceof Error ? error.message : 'Check the fields and try again.',
        tone: 'error',
      });
    }
  };

  const addComment = async () => {
    if (!selected || !user || !commentBody.trim()) return;
    await commentActions.insert({
      task_id: selected.id,
      user_id: user.id,
      body: commentBody.trim(),
    });
    setCommentBody('');
    toast({ title: 'Comment added', description: 'Visible to the assignee and mentor.', tone: 'success' });
  };

  const clearFilters = () => {
    setFilterProject('all');
    setFilterAssignee('all');
    setFilterPriority('all');
    setSearch('');
    setOnlyRisk(false);
  };

  const taskCommentCount = (taskId: string) =>
    comments.filter((comment) => comment.task_id === taskId).length;

  const formStatus = form.watch('status');
  const formProject = form.watch('project_id');
  const selectedProject = projects.find((project) => project.id === selected?.project_id);
  const selectedAssignee = users.find((row) => row.id === selected?.assignee_id);
  const selectedMentor = users.find((row) => row.id === selected?.mentor_id);
  const editingAllowed = editingTask ? canEditTask(role, editingTask, userId) : canManageAll;

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Tasks"
        title="The task board"
        description="Every card is a database row. Drag to change status, open a card for the brief, dependencies and comments."
        actions={
          canManageAll ? (
            <Button icon={<Plus className="h-4 w-4" />} onClick={openCreate}>
              New task
            </Button>
          ) : null
        }
      />

      <Card className="p-3.5">
        <div className="flex flex-col gap-2.5 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <Segmented
              value={view}
              onChange={setView}
              options={[
                { value: 'board', label: 'Board' },
                { value: 'list', label: 'List' },
              ]}
            />
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-300" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search tasks…"
                className="field-base h-8 w-full py-0 pl-8 text-xs sm:w-48"
              />
            </div>
            <Select
              value={filterProject}
              onChange={(event) => setFilterProject(event.target.value)}
              className="h-8 py-0 text-xs"
              aria-label="Filter by project"
            >
              <option value="all">All projects</option>
              {projects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.code} · {project.name.split('—')[0].trim()}
                </option>
              ))}
            </Select>
            <Select
              value={filterAssignee}
              onChange={(event) => setFilterAssignee(event.target.value)}
              className="h-8 py-0 text-xs"
              aria-label="Filter by assignee"
            >
              <option value="all">Everyone</option>
              <option value="mine">Only mine</option>
              {internsList.map((intern) => (
                <option key={intern.id} value={intern.id}>
                  {intern.name}
                </option>
              ))}
            </Select>
            <Select
              value={filterPriority}
              onChange={(event) => setFilterPriority(event.target.value)}
              className="h-8 py-0 text-xs"
              aria-label="Filter by priority"
            >
              <option value="all">All priorities</option>
              {TASK_PRIORITIES.map((priority) => (
                <option key={priority} value={priority}>
                  {PRIORITY_META[priority].label}
                </option>
              ))}
            </Select>
            <button
              type="button"
              onClick={() => setOnlyRisk((value) => !value)}
              className={cn(
                'inline-flex h-8 items-center gap-1 rounded-lg border px-2.5 text-xs font-semibold transition',
                onlyRisk
                  ? 'border-rose-200 bg-rose-50 text-rose-700'
                  : 'border-ink-900/10 bg-white text-ink-500 hover:border-ink-900/20',
              )}
            >
              <AlertTriangle className="h-3 w-3" /> At risk
            </button>
            {(filterProject !== 'all' ||
              filterAssignee !== 'all' ||
              filterPriority !== 'all' ||
              search ||
              onlyRisk) ? (
              <button
                type="button"
                onClick={clearFilters}
                className="text-[11px] font-semibold text-brand-600 hover:text-brand-700"
              >
                Clear
              </button>
            ) : null}
          </div>
          <div className="flex items-center gap-2 text-[11px] text-ink-400">
            <span className="font-medium text-ink-600">{filtered.length}</span> tasks
            <span>·</span>
            <span>{filtered.filter((task) => task.status === 'Blocked').length} blocked</span>
            <span>·</span>
            <span>{filtered.filter((task) => (task.ai_flags?.length ?? 0) > 0).length} AI flags</span>
          </div>
        </div>
      </Card>

      {isLoading ? (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((index) => (
            <Skeleton key={index} className="h-[130px] rounded-xl" />
          ))}
        </div>
      ) : view === 'board' ? (
        <div className="scroll-thin -mx-1 flex gap-3 overflow-x-auto px-1 pb-3">
          {TASK_STATUSES.map((status) => {
            const meta = STATUS_META[status];
            const list = grouped.get(status) ?? [];
            return (
              <div
                key={status}
                onDragOver={(event) => {
                  event.preventDefault();
                  setDragOverStatus(status);
                }}
                onDragLeave={() => setDragOverStatus((current) => (current === status ? null : current))}
                onDrop={async (event) => {
                  event.preventDefault();
                  setDragOverStatus(null);
                  const id = event.dataTransfer.getData('text/plain');
                  setDraggingId(null);
                  const task = tasks.find((row) => row.id === id);
                  if (task && task.status !== status) await changeStatus(task, status);
                }}
                className={cn(
                  'flex min-h-[520px] w-[270px] shrink-0 flex-col rounded-2xl border bg-canvas/60 transition',
                  dragOverStatus === status
                    ? 'border-brand-400 bg-brand-50/60'
                    : 'border-ink-900/[0.06]',
                )}
              >
                <div className="flex items-center justify-between px-3 py-2.5">
                  <div className="flex items-center gap-2">
                    <span className={cn('h-2 w-2 rounded-full', meta.dot)} />
                    <p className="text-xs font-semibold text-ink-700">{status}</p>
                    <span className="rounded-full bg-white px-1.5 py-0.5 text-[9px] font-bold text-ink-400">
                      {list.length}
                    </span>
                  </div>
                  {status === 'To Do' && canManageAll ? (
                    <button
                      type="button"
                      onClick={openCreate}
                      className="rounded p-1 text-ink-300 hover:bg-white hover:text-ink-600"
                      aria-label="Add task"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  ) : null}
                </div>
                <div className="flex-1 space-y-2 overflow-y-auto px-2 pb-3 scroll-thin">
                  {list.map((task) => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      projectCode={
                        projects.find((project) => project.id === task.project_id)?.code ?? '—'
                      }
                      assigneeName={
                        users.find((row) => row.id === task.assignee_id)?.name ?? 'Unassigned'
                      }
                      mentorName={users.find((row) => row.id === task.mentor_id)?.name ?? '—'}
                      commentCount={taskCommentCount(task.id)}
                      canDrag={canEditTask(role, task, userId)}
                      onOpen={() => openTask(task)}
                      onDragStart={(event) => {
                        event.dataTransfer.setData('text/plain', task.id);
                        event.dataTransfer.effectAllowed = 'move';
                        setDraggingId(task.id);
                      }}
                      onDragEnd={() => {
                        setDraggingId(null);
                        setDragOverStatus(null);
                      }}
                    />
                  ))}
                  {!list.length ? (
                    <div className="rounded-xl border border-dashed border-ink-900/10 px-3 py-6 text-center text-[10px] text-ink-300">
                      {draggingId ? 'Drop here' : 'Nothing in this column'}
                    </div>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto scroll-thin">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead>
                <tr className="border-b border-ink-900/[0.06] bg-canvas/60 text-[10px] font-bold uppercase tracking-[0.1em] text-ink-400">
                  <th className="px-4 py-2.5">Task</th>
                  <th className="px-4 py-2.5">Project</th>
                  <th className="px-4 py-2.5">Assignee</th>
                  <th className="px-4 py-2.5">Priority</th>
                  <th className="px-4 py-2.5">Status</th>
                  <th className="px-4 py-2.5">Due</th>
                  <th className="px-4 py-2.5">AI</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-900/[0.05]">
                {filtered
                  .sort((a, b) => a.due_date.localeCompare(b.due_date))
                  .map((task) => {
                    const project = projects.find((row) => row.id === task.project_id);
                    const assignee = users.find((row) => row.id === task.assignee_id);
                    const overdue = isOverdue(task.due_date, task.status);
                    return (
                      <tr
                        key={task.id}
                        onClick={() => openTask(task)}
                        className="cursor-pointer transition hover:bg-brand-50/40"
                      >
                        <td className="max-w-[320px] px-4 py-3">
                          <p className="truncate text-xs font-medium text-ink-900">{task.title}</p>
                          <p className="text-[10px] text-ink-400">{task.id}</p>
                        </td>
                        <td className="px-4 py-3">
                          <Badge tone="neutral">{project?.code ?? '—'}</Badge>
                        </td>
                        <td className="px-4 py-3">
                          <span className="flex items-center gap-1.5">
                            <Avatar name={assignee?.name ?? '?'} size="xs" />
                            <span className="text-xs text-ink-600">{assignee?.name}</span>
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span className={cn('rounded-full px-2 py-0.5 text-[10px] font-semibold ring-1 ring-inset', PRIORITY_META[task.priority].className)}>
                            {task.priority}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span className={cn('rounded-full px-2 py-0.5 text-[10px] font-semibold ring-1 ring-inset', STATUS_META[task.status].className)}>
                            {task.status}
                          </span>
                        </td>
                        <td className={cn('px-4 py-3 text-xs text-ink-500', overdue && 'font-semibold text-rose-600')}>
                          {formatDate(task.due_date, 'MMM d')}
                        </td>
                        <td className="px-4 py-3">
                          {task.ai_flags?.length ? (
                            <Badge tone="warning">
                              <Sparkles className="h-3 w-3" /> {task.ai_flags.length}
                            </Badge>
                          ) : (
                            <span className="text-[10px] text-ink-300">—</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
          {!filtered.length ? (
            <EmptyState
              className="rounded-none border-0"
              title="No tasks match those filters"
              description="Clear the filters to see the full board."
              action={
                <Button size="sm" variant="outline" onClick={clearFilters}>
                  Clear filters
                </Button>
              }
            />
          ) : null}
        </Card>
      )}

      {!isLoading && view === 'board' && !filtered.length ? (
        <p className="text-center text-xs text-ink-400">
          No tasks match the current filters. Clear them to see the board.
        </p>
      ) : null}

      <Sheet
        open={Boolean(selected)}
        onClose={closeTask}
        title={selected?.title ?? 'Task'}
        subtitle={
          selected ? (
            <span className="flex flex-wrap items-center gap-2">
              <span className="font-medium text-ink-600">{selected.id}</span>
              <span>·</span>
              <span>{selectedProject?.name}</span>
              <span>·</span>
              <span>Due {formatDate(selected.due_date, 'MMM d')}</span>
            </span>
          ) : undefined
        }
        footer={
          selected ? (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Select
                  value={selected.status}
                  onChange={(event) => changeStatus(selected, event.target.value as TaskStatus)}
                  disabled={!canEditTask(role, selected, userId)}
                  className="h-9 w-40 py-0 text-xs"
                  aria-label="Task status"
                >
                  {TASK_STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </Select>
                {selected.status === 'In Review' && canManageAll ? (
                  <Button
                    size="sm"
                    icon={<CheckCircle2 className="h-3.5 w-3.5" />}
                    onClick={() => changeStatus(selected, 'Done')}
                  >
                    Approve & done
                  </Button>
                ) : null}
              </div>
              {canEditTask(role, selected, userId) ? (
                <Button variant="outline" size="sm" onClick={() => openEdit(selected)}>
                  Edit task
                </Button>
              ) : null}
            </div>
          ) : null
        }
      >
        {selected ? (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="brand" dot={STATUS_META[selected.status].dot}>
                {selected.status}
              </Badge>
              <span className={cn('rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset', PRIORITY_META[selected.priority].className)}>
                {PRIORITY_META[selected.priority].label}
              </span>
              {selected.status === 'Blocked' ? (
                <Badge tone="danger">
                  <AlertTriangle className="h-3 w-3" /> Blocked
                </Badge>
              ) : null}
              {isOverdue(selected.due_date, selected.status) ? (
                <Badge tone="danger">{dueLabel(selected.due_date)} · overdue</Badge>
              ) : (
                <span className="text-[11px] text-ink-400">{dueLabel(selected.due_date)}</span>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-canvas px-3 py-2.5">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-ink-300">Assignee</p>
                <div className="mt-1 flex items-center gap-1.5">
                  <Avatar name={selectedAssignee?.name ?? '?'} size="xs" />
                  <span className="text-xs font-medium text-ink-700">{selectedAssignee?.name}</span>
                </div>
              </div>
              <div className="rounded-xl bg-canvas px-3 py-2.5">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-ink-300">Mentor / reviewer</p>
                <div className="mt-1 flex items-center gap-1.5">
                  <Avatar name={selectedMentor?.name ?? '?'} size="xs" />
                  <span className="text-xs font-medium text-ink-700">{selectedMentor?.name}</span>
                </div>
              </div>
              <div className="rounded-xl bg-canvas px-3 py-2.5">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-ink-300">Deliverable</p>
                <p className="mt-1 text-xs font-medium text-ink-700">{selected.deliverable || 'Not specified'}</p>
              </div>
              <div className="rounded-xl bg-canvas px-3 py-2.5">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-ink-300">Project</p>
                <p className="mt-1 text-xs font-medium text-ink-700">{selectedProject?.name}</p>
              </div>
            </div>

            {selected.status === 'Blocked' ? (
              <div className="rounded-xl border border-rose-200 bg-rose-50/60 p-4">
                <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-rose-700">
                  <CircleSlash2 className="h-3.5 w-3.5" /> Blocker
                </p>
                <p className="mt-1.5 text-sm text-ink-700">{selected.blocked_reason}</p>
                <p className="mt-1 text-[11px] text-ink-500">
                  Unblock owner:{' '}
                  <span className="font-medium text-ink-700">
                    {users.find((row) => row.id === selected.blocker_owner_id)?.name ?? 'Not assigned'}
                  </span>
                </p>
              </div>
            ) : null}

            <div>
              <p className="field-label">Description</p>
              <p className="whitespace-pre-line text-sm leading-relaxed text-ink-600">
                {selected.description || 'No description yet.'}
              </p>
            </div>

            <div>
              <p className="field-label">Definition of done</p>
              <div className="rounded-xl border border-ink-900/[0.07] bg-canvas/50 px-4 py-3">
                <p className="whitespace-pre-line text-sm leading-relaxed text-ink-600">
                  {selected.definition_of_done || 'Acceptance criteria have not been written yet.'}
                </p>
              </div>
            </div>

            {selectedDeps.length || blocks.length ? (
              <div>
                <p className="field-label">Dependencies</p>
                <div className="space-y-1.5">
                  {selectedDeps.map((dependency) => {
                    const dependsOn = tasks.find((task) => task.id === dependency.depends_on_task_id);
                    return (
                      <button
                        key={dependency.id}
                        type="button"
                        onClick={() => dependsOn && openTask(dependsOn)}
                        className="flex w-full items-center gap-2 rounded-lg border border-ink-900/[0.06] px-3 py-2 text-left text-xs transition hover:border-brand-200"
                      >
                        <Link2 className="h-3 w-3 text-ink-300" />
                        <span className="font-medium text-ink-700">Depends on</span>
                        <span className="text-ink-500">
                          {dependsOn?.id} · {dependsOn?.title}
                        </span>
                        <ArrowRight className="ml-auto h-3 w-3 text-ink-200" />
                      </button>
                    );
                  })}
                  {blocks.map((dependency) => {
                    const blockedTask = tasks.find((task) => task.id === dependency.task_id);
                    return (
                      <button
                        key={dependency.id}
                        type="button"
                        onClick={() => blockedTask && openTask(blockedTask)}
                        className="flex w-full items-center gap-2 rounded-lg border border-ink-900/[0.06] px-3 py-2 text-left text-xs transition hover:border-brand-200"
                      >
                        <Link2 className="h-3 w-3 text-ink-300" />
                        <span className="font-medium text-ink-700">Blocks</span>
                        <span className="text-ink-500">
                          {blockedTask?.id} · {blockedTask?.title}
                        </span>
                        <ArrowRight className="ml-auto h-3 w-3 text-ink-200" />
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : null}

            {selected.ai_flags?.length ? (
              <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-4">
                <div className="flex items-center justify-between">
                  <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-amber-800">
                    <Sparkles className="h-3.5 w-3.5" /> AI flags · advisory only
                  </p>
                  <span className="text-[10px] text-amber-700">Human confirms</span>
                </div>
                <div className="mt-2 space-y-2">
                  {selected.ai_flags.map((flag, index) => (
                    <div key={index} className="flex items-start gap-2 text-xs text-amber-900">
                      <span
                        className={cn(
                          'mt-0.5 rounded px-1.5 py-0.5 text-[9px] font-bold uppercase',
                          flag.severity === 'high'
                            ? 'bg-rose-100 text-rose-700'
                            : flag.severity === 'medium'
                              ? 'bg-amber-100 text-amber-700'
                              : 'bg-white text-amber-700',
                        )}
                      >
                        {flag.kind}
                      </span>
                      <span>{flag.message}</span>
                    </div>
                  ))}
                </div>
                <p className="mt-2 text-[10px] text-amber-700">
                  AI-generated — review needed. Priority, dates and ownership are set by a human.
                </p>
              </div>
            ) : null}

            <div>
              <div className="flex items-center justify-between">
                <p className="field-label mb-0">Comments</p>
                <span className="text-[10px] text-ink-300">{selectedComments.length}</span>
              </div>
              <div className="mt-2 space-y-3">
                {selectedComments.map((comment) => {
                  const author = users.find((row) => row.id === comment.user_id);
                  return (
                    <div key={comment.id} className="flex gap-2.5">
                      <Avatar name={author?.name ?? '?'} size="sm" />
                      <div className="min-w-0 flex-1 rounded-xl bg-canvas/70 px-3 py-2">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-[11px] font-semibold text-ink-800">
                            {author?.name ?? 'Member'}
                          </p>
                          <span className="text-[9px] text-ink-300">{relativeTime(comment.created_at ?? '')}</span>
                        </div>
                        <p className="mt-0.5 whitespace-pre-line text-xs leading-relaxed text-ink-600">
                          {comment.body}
                        </p>
                      </div>
                    </div>
                  );
                })}
                {!selectedComments.length ? (
                  <p className="text-xs text-ink-400">No comments yet. Ask early, unblock faster.</p>
                ) : null}
              </div>
              {user && canCommentOnTask(role, selected, userId) ? (
                <div className="mt-3 flex items-end gap-2">
                  <textarea
                    value={commentBody}
                    onChange={(event) => setCommentBody(event.target.value)}
                    rows={2}
                    placeholder="Add a comment — blockers, questions, links…"
                    className="field-base min-h-[44px] flex-1 resize-none py-2 text-xs"
                  />
                  <Button size="sm" onClick={addComment} disabled={!commentBody.trim()}>
                    Comment
                  </Button>
                </div>
              ) : null}
            </div>

            <div className="rounded-xl bg-canvas px-3 py-2.5 text-[10px] leading-relaxed text-ink-400">
              Created {formatDateTime(selected.created_at ?? new Date().toISOString())} · Last updated{' '}
              {relativeTime(selected.updated_at ?? selected.created_at ?? new Date().toISOString())} ·
              Changes are audit-logged.
            </div>
          </div>
        ) : null}
      </Sheet>

      <Dialog
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingTask ? `Edit ${editingTask.id}` : 'New task'}
        description={
          editingTask
            ? 'Updates are audited and the mentor is notified on review or blocker changes.'
            : 'One intern per task. No task reaches Done without mentor review.'
        }
        size="lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => setFormOpen(false)}>
              Cancel
            </Button>
            <Button form="task-form" type="submit">
              {editingTask ? 'Save changes' : 'Create task'}
            </Button>
          </>
        }
      >
        <form id="task-form" onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <Input
            label="Title"
            placeholder="Build the notification preferences form"
            {...form.register('title')}
            error={form.formState.errors.title?.message}
            disabled={editingTask ? !editingAllowed : false}
          />
          <div className="grid gap-4 sm:grid-cols-3">
            <Select
              label="Project"
              {...form.register('project_id')}
              error={form.formState.errors.project_id?.message}
              disabled={!canManageAll}
            >
              {projects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.code} · {project.name}
                </option>
              ))}
            </Select>
            <Select
              label="Assignee"
              {...form.register('assignee_id')}
              error={form.formState.errors.assignee_id?.message}
              disabled={!canManageAll}
            >
              {internsList.map((intern) => (
                <option key={intern.id} value={intern.id}>
                  {intern.name}
                </option>
              ))}
            </Select>
            <Select
              label="Mentor"
              {...form.register('mentor_id')}
              error={form.formState.errors.mentor_id?.message}
              disabled={!canManageAll}
            >
              {mentors.map((mentor) => (
                <option key={mentor.id} value={mentor.id}>
                  {mentor.name}
                </option>
              ))}
            </Select>
          </div>
          <div className="grid gap-4 sm:grid-cols-4">
            <Select
              label="Priority"
              {...form.register('priority')}
              error={form.formState.errors.priority?.message}
              disabled={!canManageAll}
            >
              {TASK_PRIORITIES.map((priority) => (
                <option key={priority} value={priority}>
                  {PRIORITY_META[priority].label}
                </option>
              ))}
            </Select>
            <Select
              label="Status"
              {...form.register('status')}
              error={form.formState.errors.status?.message}
            >
              {TASK_STATUSES.map((status) => (
                <option key={status} value={status} disabled={!canManageAll && status === 'Done'}>
                  {status}
                  {!canManageAll && status === 'Done' ? ' (mentor only)' : ''}
                </option>
              ))}
            </Select>
            <Input
              label="Due date"
              type="date"
              {...form.register('due_date')}
              error={form.formState.errors.due_date?.message}
              disabled={!canManageAll}
            />
            <Input label="Deliverable" placeholder="PR / doc / demo" {...form.register('deliverable')} disabled={!canManageAll} />
          </div>
          {formStatus === 'Blocked' ? (
            <div className="grid gap-4 rounded-xl bg-rose-50/60 p-4 sm:grid-cols-2">
              <Input
                label="Blocked reason"
                placeholder="What exactly is blocking progress?"
                {...form.register('blocked_reason')}
                error={form.formState.errors.blocked_reason?.message}
              />
              <Select
                label="Who can unblock"
                {...form.register('blocker_owner_id')}
                error={form.formState.errors.blocker_owner_id?.message}
              >
                <option value="">Choose an owner</option>
                {users.map((person) => (
                  <option key={person.id} value={person.id}>
                    {person.name} · {ROLE_LABELS[person.role_id]}
                  </option>
                ))}
              </Select>
            </div>
          ) : null}
          <Textarea
            label="Description"
            rows={3}
            placeholder="Context, constraints and links. Keep it short."
            {...form.register('description')}
          />
          <Textarea
            label="Definition of done"
            rows={3}
            placeholder="Checkable acceptance criteria — one per line."
            {...form.register('definition_of_done')}
          />
          {!canManageAll && !editingTask ? (
            <p className="rounded-xl bg-amber-50 px-3 py-2 text-[11px] text-amber-800">
              Interns can update their own task status and notes. Assignment, priority and dates are
              owned by the mentor.
            </p>
          ) : null}
          {!canManageAll && editingTask ? (
            <p className="rounded-xl bg-amber-50 px-3 py-2 text-[11px] text-amber-800">
              Assignment, priority and dates are locked for interns. Move work to In Review and tag
              your mentor when it is ready.
            </p>
          ) : null}
          <p className="text-[10px] text-ink-400">
            Project: {projects.find((project) => project.id === formProject)?.name ?? '—'} · Changes
            queue notifications through <span className="font-mono">notifications</span>.
          </p>
        </form>
      </Dialog>
    </div>
  );
}
