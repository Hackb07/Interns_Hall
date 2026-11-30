import { lazy, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import {
  AlertTriangle,
  ArrowUpRight,
  CalendarClock,
  CheckCircle2,
  CircleDot,
  Flag,
  FolderKanban,
  Layers,
  Plus,
  Search,
  Target,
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
  Input,
  Progress,
  SectionHeader,
  Segmented,
  Select,
  Sheet,
  Skeleton,
  Textarea,
} from '@/components/ui';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { useTable, useTableActions } from '@/hooks/useData';
import { can } from '@/lib/permissions';
import { daysUntil, formatDate, pct } from '@/lib/utils';
import type { Project, ProjectStatus } from '@/types/db';

type ProjectFilter = 'all' | ProjectStatus;

const STATUS_META: Record<
  ProjectStatus,
  { label: string; tone: 'brand' | 'danger' | 'neutral' | 'success'; dot: string }
> = {
  active: { label: 'Active', tone: 'brand', dot: 'bg-brand-500' },
  at_risk: { label: 'At risk', tone: 'danger', dot: 'bg-rose-500' },
  planning: { label: 'Planning', tone: 'neutral', dot: 'bg-slate-400' },
  completed: { label: 'Completed', tone: 'success', dot: 'bg-emerald-500' },
};

const schema = z.object({
  name: z.string().min(3, 'Give the project a name'),
  code: z.string().min(2, 'Use 2–4 letters').max(4, 'Keep it to 4 letters'),
  goal: z.string().min(10, 'Describe the outcome in one or two sentences'),
  scope_in: z.string().min(5, 'List what is in scope'),
  scope_out: z.string().min(5, 'List what is out of scope'),
  lead_id: z.string().min(1, 'Choose a lead'),
  status: z.enum(['planning', 'active', 'at_risk', 'completed']),
});

type FormValues = z.infer<typeof schema>;

export function ProjectsPage() {
  const { role, user } = useAuth();
  const { toast } = useToast();
  const { data: projects = [], isLoading } = useTable('projects');
  const { data: milestones = [] } = useTable('milestones');
  const { data: members = [] } = useTable('project_members');
  const { data: users = [] } = useTable('users');
  const { data: tasks = [] } = useTable('tasks');
  const projectActions = useTableActions('projects');
  const milestoneActions = useTableActions('milestones');

  const [searchParams, setSearchParams] = useSearchParams();
  const [filter, setFilter] = useState<ProjectFilter>('all');
  const [search, setSearch] = useState('');
  const [createOpen, setCreateOpen] = useState(false);

  const canManage = can(role, 'manage_projects');
  const leads = users.filter((row) =>
    ['team_lead', 'coordinator', 'mentor'].includes(row.role_id),
  );

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      status: 'planning',
      lead_id: 'u-daniel',
      code: '',
    },
  });

  const selectedId = searchParams.get('project');
  const selected = projects.find((project) => project.id === selectedId) ?? null;

  const openProject = (project: Project) => {
    const next = new URLSearchParams(searchParams);
    next.set('project', project.id);
    setSearchParams(next);
  };

  const closeProject = () => {
    const next = new URLSearchParams(searchParams);
    next.delete('project');
    setSearchParams(next);
  };

  const enriched = useMemo(
    () =>
      projects.map((project) => {
        const projectMilestones = milestones.filter(
          (milestone) => milestone.project_id === project.id,
        );
        const projectTasks = tasks.filter((task) => task.project_id === project.id);
        const doneMilestones = projectMilestones.filter(
          (milestone) => milestone.status === 'done',
        ).length;
        const doneTasks = projectTasks.filter((task) => task.status === 'Done').length;
        const memberRows = members.filter((member) => member.project_id === project.id);
        const lead = users.find((person) => person.id === project.lead_id);
        const nextMilestone = [...projectMilestones]
          .filter((milestone) => milestone.status !== 'done')
          .sort((a, b) => a.due_date.localeCompare(b.due_date))[0];
        return {
          project,
          projectMilestones,
          projectTasks,
          progress: pct(doneMilestones, projectMilestones.length || projectTasks.length || 1),
          doneTasks,
          memberRows,
          lead,
          nextMilestone,
        };
      }),
    [members, milestones, projects, tasks, users],
  );

  const filtered = enriched.filter(({ project }) => {
    if (filter !== 'all' && project.status !== filter) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      project.name.toLowerCase().includes(q) ||
      project.code.toLowerCase().includes(q) ||
      project.goal.toLowerCase().includes(q)
    );
  });

  const summary = {
    active: projects.filter((project) => project.status === 'active').length,
    atRisk: projects.filter((project) => project.status === 'at_risk').length,
    milestones: milestones.filter((milestone) => milestone.status !== 'done').length,
    tasks: tasks.filter((task) => task.status !== 'Done').length,
  };

  const onCreate = async (values: FormValues) => {
    try {
      await projectActions.insert({
        name: values.name,
        code: values.code.toUpperCase(),
        goal: values.goal,
        scope_in: values.scope_in,
        scope_out: values.scope_out,
        lead_id: values.lead_id,
        status: values.status,
      });
      toast({
        title: 'Project created',
        description: `${values.name} is now on the board. Add milestones next.`,
        tone: 'success',
      });
      form.reset();
      setCreateOpen(false);
    } catch (error) {
      toast({
        title: 'Could not create the project',
        description: error instanceof Error ? error.message : 'Try again.',
        tone: 'error',
      });
    }
  };

  const toggleMilestone = async (id: string, current: string) => {
    if (!canManage) {
      toast({
        title: 'Read-only for your role',
        description: 'Only team leads and coordinators can change milestone status.',
        tone: 'warning',
      });
      return;
    }
    await milestoneActions.update(id, { status: current === 'done' ? 'upcoming' : 'done' });
    toast({
      title: current === 'done' ? 'Milestone reopened' : 'Milestone completed',
      description: 'Project progress recalculated.',
      tone: 'success',
    });
  };

  const changeStatus = async (project: Project, status: ProjectStatus) => {
    if (!canManage) return;
    await projectActions.update(project.id, { status });
    toast({ title: 'Project status updated', description: STATUS_META[status].label, tone: 'success' });
  };

  const selectedData = selected ? enriched.find((row) => row.project.id === selected.id) : null;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Projects"
        title="Project briefs and milestones"
        description="Goals, scope, team and what ships next. Every number below is read from the portal database."
        actions={
          canManage ? (
            <Button icon={<Plus className="h-4 w-4" />} onClick={() => setCreateOpen(true)}>
              New project
            </Button>
          ) : null
        }
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: 'Active projects', value: summary.active, icon: FolderKanban, tone: 'text-brand-600 bg-brand-50' },
          { label: 'At risk', value: summary.atRisk, icon: AlertTriangle, tone: 'text-rose-600 bg-rose-50' },
          { label: 'Open milestones', value: summary.milestones, icon: Flag, tone: 'text-amber-600 bg-amber-50' },
          { label: 'Open tasks', value: summary.tasks, icon: Layers, tone: 'text-emerald-600 bg-emerald-50' },
        ].map((item) => (
          <Card key={item.label} className="flex items-center gap-3 p-4">
            <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${item.tone}`}>
              <item.icon className="h-4 w-4" />
            </span>
            <div>
              <p className="text-xl font-semibold text-ink-900">{item.value}</p>
              <p className="text-[10px] font-medium uppercase tracking-wide text-ink-400">{item.label}</p>
            </div>
          </Card>
        ))}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Segmented
          value={filter}
          onChange={setFilter}
          options={[
            { value: 'all', label: 'All', count: projects.length },
            { value: 'active', label: 'Active', count: projects.filter((p) => p.status === 'active').length },
            { value: 'at_risk', label: 'At risk', count: projects.filter((p) => p.status === 'at_risk').length },
            { value: 'planning', label: 'Planning', count: projects.filter((p) => p.status === 'planning').length },
            { value: 'completed', label: 'Done', count: projects.filter((p) => p.status === 'completed').length },
          ]}
        />
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-300" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search projects…"
            className="field-base h-9 w-full py-0 pl-9 text-xs sm:w-64"
          />
        </div>
      </div>

      {isLoading ? (
        <div className="grid gap-4 lg:grid-cols-2">
          {[1, 2, 3, 4].map((index) => (
            <Skeleton key={index} className="h-[300px] rounded-2xl" />
          ))}
        </div>
      ) : filtered.length ? (
        <div className="grid gap-4 lg:grid-cols-2">
          {filtered.map(
            ({ project, projectMilestones, progress, memberRows, lead, nextMilestone, projectTasks }) => {
              const meta = STATUS_META[project.status];
              const memberNames = memberRows
                .map((member) => users.find((row) => row.id === member.user_id)?.name)
                .filter(Boolean) as string[];
              const openCount = projectTasks.filter((task) => task.status !== 'Done').length;
              return (
                <Card key={project.id} className="flex flex-col p-5 transition hover:border-brand-200 hover:shadow-lift">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#5551ff] text-[11px] font-bold text-white">
                        {project.code}
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-ink-900">{project.name}</p>
                        <div className="mt-1 flex flex-wrap items-center gap-1.5">
                          <Badge tone={meta.tone} dot={meta.dot}>
                            {meta.label}
                          </Badge>
                          <span className="text-[10px] text-ink-400">{openCount} open tasks</span>
                        </div>
                      </div>
                    </div>
                    <Avatar name={lead?.name ?? 'Lead'} size="sm" />
                  </div>

                  <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-ink-500">{project.goal}</p>

                  <div className="mt-4 rounded-xl bg-canvas/70 px-3 py-2.5">
                    <div className="flex items-center justify-between text-[10px] font-medium text-ink-400">
                      <span>Milestones</span>
                      <span>{progress}%</span>
                    </div>
                    <Progress value={progress} className="mt-1.5 h-1.5" />
                    <div className="mt-2 flex items-center gap-1.5 text-[10px] text-ink-400">
                      <CalendarClock className="h-3 w-3" />
                      {nextMilestone
                        ? `Next: ${nextMilestone.title} · ${formatDate(nextMilestone.due_date)}`
                        : 'All milestones complete'}
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <AvatarGroup names={memberNames} max={4} />
                      <span className="text-[10px] text-ink-400">
                        {memberRows.length} member{memberRows.length === 1 ? '' : 's'}
                      </span>
                    </div>
                    <Button variant="ghost" size="sm" onClick={() => openProject(project)}>
                      Open brief <ArrowUpRight className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </Card>
              );
            },
          )}
        </div>
      ) : (
        <EmptyState
          icon={<FolderKanban className="h-5 w-5" />}
          title="No projects match"
          description="Try a different status filter or clear the search."
        />
      )}

      <Sheet
        open={Boolean(selectedData)}
        onClose={closeProject}
        title={selectedData?.project.name ?? 'Project'}
        subtitle={
          selectedData ? (
            <span className="flex flex-wrap items-center gap-2">
              <Badge tone={STATUS_META[selectedData.project.status].tone}>
                {STATUS_META[selectedData.project.status].label}
              </Badge>
              <span>{selectedData.project.code}</span>
              <span>· Lead {selectedData.lead?.name}</span>
            </span>
          ) : undefined
        }
      >
        {selectedData ? (
          <div className="space-y-6">
            <div>
              <p className="field-label">Goal / outcome</p>
              <p className="text-sm leading-relaxed text-ink-700">{selectedData.project.goal}</p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4">
                <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-emerald-700">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Scope in
                </p>
                <p className="mt-2 text-xs leading-relaxed text-ink-600">{selectedData.project.scope_in}</p>
              </div>
              <div className="rounded-xl border border-rose-200 bg-rose-50/40 p-4">
                <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-rose-700">
                  <CircleDot className="h-3.5 w-3.5" /> Scope out
                </p>
                <p className="mt-2 text-xs leading-relaxed text-ink-600">{selectedData.project.scope_out}</p>
              </div>
            </div>

            <div>
              <SectionHeader
                title="Milestones"
                description={`${selectedData.progress}% complete`}
                action={
                  <Badge tone="neutral">
                    {selectedData.projectMilestones.filter((m) => m.status === 'done').length}/
                    {selectedData.projectMilestones.length}
                  </Badge>
                }
              />
              <div className="mt-4 space-y-0">
                {selectedData.projectMilestones.map((milestone, index, list) => {
                  const isLast = index === list.length - 1;
                  const remaining = daysUntil(milestone.due_date);
                  return (
                    <div key={milestone.id} className="flex gap-3">
                      <div className="flex flex-col items-center">
                        <button
                          type="button"
                          onClick={() => toggleMilestone(milestone.id, milestone.status)}
                          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full transition ${
                            milestone.status === 'done'
                              ? 'bg-emerald-500 text-white'
                              : milestone.status === 'in_progress'
                                ? 'border-2 border-brand-500 bg-brand-50 text-brand-600'
                                : 'border-2 border-ink-900/15 bg-white text-transparent hover:border-brand-300'
                          }`}
                          aria-label={
                            milestone.status === 'done' ? 'Reopen milestone' : 'Mark milestone done'
                          }
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                        </button>
                        {!isLast ? <span className="my-1 w-px flex-1 bg-ink-900/[0.08]" /> : null}
                      </div>
                      <div className="min-w-0 flex-1 pb-5">
                        <div className="flex flex-wrap items-center gap-2">
                          <p
                            className={`text-sm font-medium ${
                              milestone.status === 'done' ? 'text-ink-400 line-through' : 'text-ink-900'
                            }`}
                          >
                            {milestone.title}
                          </p>
                          {milestone.status === 'in_progress' ? (
                            <Badge tone="brand">In progress</Badge>
                          ) : null}
                          {milestone.status !== 'done' && remaining < 0 ? (
                            <Badge tone="danger">Overdue</Badge>
                          ) : null}
                        </div>
                        <p className="mt-0.5 text-[11px] text-ink-400">
                          Due {formatDate(milestone.due_date, 'MMM d, yyyy')} ·{' '}
                          {formatDate(milestone.due_date, 'EEEE')}
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-ink-500">
                          {milestone.deliverable}
                        </p>
                      </div>
                    </div>
                  );
                })}
                {!selectedData.projectMilestones.length ? (
                  <p className="text-sm text-ink-400">No milestones yet.</p>
                ) : null}
              </div>
            </div>

            <div>
              <p className="field-label">Team</p>
              <div className="space-y-2">
                {selectedData.memberRows.map((member) => {
                  const person = users.find((row) => row.id === member.user_id);
                  return (
                    <div key={member.id} className="flex items-center gap-2.5">
                      <Avatar name={person?.name ?? 'Member'} size="sm" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-medium text-ink-800">{person?.name}</p>
                        <p className="text-[10px] text-ink-400">{person?.title}</p>
                      </div>
                      <Badge tone="neutral">{member.role}</Badge>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {[
                { label: 'Tasks', value: selectedData.projectTasks.length },
                { label: 'Done', value: selectedData.doneTasks },
                {
                  label: 'Blocked',
                  value: selectedData.projectTasks.filter((task) => task.status === 'Blocked').length,
                },
              ].map((stat) => (
                <div key={stat.label} className="rounded-xl bg-canvas px-3 py-2.5 text-center">
                  <p className="text-lg font-semibold text-ink-900">{stat.value}</p>
                  <p className="text-[10px] uppercase tracking-wide text-ink-400">{stat.label}</p>
                </div>
              ))}
            </div>

            {canManage ? (
              <div className="rounded-xl border border-ink-900/[0.07] p-4">
                <Select
                  label="Project status"
                  value={selectedData.project.status}
                  onChange={(event) =>
                    changeStatus(selectedData.project, event.target.value as ProjectStatus)
                  }
                >
                  {Object.entries(STATUS_META).map(([value, meta]) => (
                    <option key={value} value={value}>
                      {meta.label}
                    </option>
                  ))}
                </Select>
                <p className="mt-2 text-[10px] text-ink-400">
                  Changes are audit-logged and visible in real time.
                </p>
              </div>
            ) : null}
          </div>
        ) : null}
      </Sheet>

      <Dialog
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="New project"
        description="Projects hold the goal, scope and milestones. Tasks and members can be added after."
        size="lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button form="create-project-form" type="submit">
              Create project
            </Button>
          </>
        }
      >
        <form id="create-project-form" onSubmit={form.handleSubmit(onCreate)} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-[1fr_140px]">
            <Input
              label="Project name"
              placeholder="Compass — Mentor Matching"
              {...form.register('name')}
              error={form.formState.errors.name?.message}
            />
            <Input
              label="Code"
              placeholder="CMP"
              maxLength={4}
              {...form.register('code')}
              error={form.formState.errors.code?.message}
            />
          </div>
          <Textarea
            label="Goal / outcome"
            rows={3}
            placeholder="What changes for the program when this ships?"
            {...form.register('goal')}
            error={form.formState.errors.goal?.message}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Textarea
              label="Scope in"
              rows={3}
              placeholder="Surfaces, data and flows included."
              {...form.register('scope_in')}
              error={form.formState.errors.scope_in?.message}
            />
            <Textarea
              label="Scope out"
              rows={3}
              placeholder="What this project explicitly will not do."
              {...form.register('scope_out')}
              error={form.formState.errors.scope_out?.message}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Select
              label="Project lead"
              {...form.register('lead_id')}
              error={form.formState.errors.lead_id?.message}
            >
              {leads.map((lead) => (
                <option key={lead.id} value={lead.id}>
                  {lead.name} · {lead.title}
                </option>
              ))}
            </Select>
            <Select label="Status" {...form.register('status')}>
              {Object.entries(STATUS_META).map(([value, meta]) => (
                <option key={value} value={value}>
                  {meta.label}
                </option>
              ))}
            </Select>
          </div>
          <p className="text-[11px] leading-relaxed text-ink-400">
            Lead: {user?.name}. New projects start without milestones — add them from the project
            brief so progress stays honest.
          </p>
        </form>
      </Dialog>
    </div>
  );
}
