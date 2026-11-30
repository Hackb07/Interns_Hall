import { useMemo, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import {
  Briefcase,
  GraduationCap,
  Mail,
  MapPin,
  Plus,
  Search,
  Sparkles,
  Users,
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
} from '@/components/ui';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { useTable, useTableActions } from '@/hooks/useData';
import { BATCH } from '@/lib/constants';
import { can } from '@/lib/permissions';
import { cn, formatDate, pct, roleInitialsClass } from '@/lib/utils';
import { ROLE_LABELS, type RoleName, type User } from '@/types/db';

type FilterValue = 'all' | 'intern' | 'mentor' | 'team_lead' | 'program';

const FOCUS_AREAS = ['frontend', 'backend', 'data', 'design', 'QA', 'documentation'];

const schema = z.object({
  name: z.string().min(2, 'Use the full name'),
  email: z.string().email('Enter a valid work email'),
  role_id: z.enum(['intern', 'mentor', 'team_lead', 'coordinator', 'hr', 'ai_owner', 'data_admin']),
  title: z.string().min(2, 'Add a short title'),
  team_id: z.string().min(1, 'Choose a team'),
  location: z.string().optional(),
  mentor_id: z.string().optional(),
  focus_area: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

export function PeoplePage() {
  const { role, userId } = useAuth();
  const { toast } = useToast();
  const { data: users = [], isLoading } = useTable('users');
  const { data: teams = [] } = useTable('teams');
  const { data: interns = [] } = useTable('interns');
  const { data: skills = [] } = useTable('intern_skills');
  const { data: projects = [] } = useTable('projects');
  const { data: members = [] } = useTable('project_members');
  const { data: tasks = [] } = useTable('tasks');
  const userActions = useTableActions('users');
  const internActions = useTableActions('interns');

  const [filter, setFilter] = useState<FilterValue>('all');
  const [search, setSearch] = useState('');
  const [teamFilter, setTeamFilter] = useState('all');
  const [selected, setSelected] = useState<User | null>(null);
  const [addOpen, setAddOpen] = useState(false);

  const canManage = can(role, 'manage_people');
  const mentors = users.filter((row) => row.role_id === 'mentor');

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      role_id: 'intern',
      team_id: 'team-platform',
      focus_area: 'frontend',
      mentor_id: 'u-sara',
      title: 'Intern',
    },
  });
  const watchedRole = form.watch('role_id');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((person) => {
      if (!person.active) return false;
      if (filter === 'intern' && person.role_id !== 'intern') return false;
      if (filter === 'mentor' && person.role_id !== 'mentor') return false;
      if (filter === 'team_lead' && person.role_id !== 'team_lead') return false;
      if (
        filter === 'program' &&
        !['coordinator', 'hr', 'ai_owner', 'data_admin'].includes(person.role_id)
      )
        return false;
      if (teamFilter !== 'all' && person.team_id !== teamFilter) return false;
      if (!q) return true;
      const personSkills = skills.filter((skill) => skill.user_id === person.id);
      return (
        person.name.toLowerCase().includes(q) ||
        person.title.toLowerCase().includes(q) ||
        person.email.toLowerCase().includes(q) ||
        (person.location ?? '').toLowerCase().includes(q) ||
        personSkills.some((skill) => skill.skill.toLowerCase().includes(q))
      );
    });
  }, [filter, search, skills, teamFilter, users]);

  const selectedIntern = interns.find((intern) => intern.user_id === selected?.id);
  const selectedMentor = users.find((row) => row.id === selectedIntern?.mentor_id);
  const selectedSkills = skills.filter((skill) => skill.user_id === selected?.id);
  const selectedProjects = members
    .filter((member) => member.user_id === selected?.id)
    .map((member) => projects.find((project) => project.id === member.project_id))
    .filter(Boolean);
  const selectedTasks = tasks.filter((task) => task.assignee_id === selected?.id);
  const selectedMentees = interns
    .filter((intern) => intern.mentor_id === selected?.id)
    .map((intern) => users.find((row) => row.id === intern.user_id))
    .filter(Boolean);

  const counts = {
    all: users.filter((row) => row.active).length,
    intern: users.filter((row) => row.active && row.role_id === 'intern').length,
    mentor: users.filter((row) => row.active && row.role_id === 'mentor').length,
    team_lead: users.filter((row) => row.active && row.role_id === 'team_lead').length,
    program: users.filter(
      (row) =>
        row.active && ['coordinator', 'hr', 'ai_owner', 'data_admin'].includes(row.role_id),
    ).length,
  };

  const onSubmit = async (values: FormValues) => {
    try {
      const created = await userActions.insert({
        name: values.name,
        email: values.email,
        role_id: values.role_id as RoleName,
        team_id: values.team_id,
        title: values.title,
        active: true,
        location: values.location ?? null,
        bio: null,
      });
      if (values.role_id === 'intern') {
        await internActions.insert({
          user_id: created.id,
          mentor_id: values.mentor_id || mentors[0]?.id || 'u-sara',
          start_date: BATCH.start,
          end_date: BATCH.end,
          focus_area: values.focus_area ?? 'frontend',
        });
      }
      toast({
        title: 'Person added',
        description: `${values.name} can sign in once their Supabase profile is linked.`,
        tone: 'success',
      });
      form.reset();
      setAddOpen(false);
    } catch (error) {
      toast({
        title: 'Could not add the person',
        description: error instanceof Error ? error.message : 'Check the fields and try again.',
        tone: 'error',
      });
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="People"
        title="The cohort directory"
        description="Interns, mentors, team leads and the program team — with focus areas, skills and who to ask for what."
        actions={
          canManage ? (
            <Button icon={<Plus className="h-4 w-4" />} onClick={() => setAddOpen(true)}>
              Add person
            </Button>
          ) : null
        }
      />

      <Card className="p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <Segmented
            value={filter}
            onChange={setFilter}
            options={[
              { value: 'all', label: 'Everyone', count: counts.all },
              { value: 'intern', label: 'Interns', count: counts.intern },
              { value: 'mentor', label: 'Mentors', count: counts.mentor },
              { value: 'team_lead', label: 'Team leads', count: counts.team_lead },
              { value: 'program', label: 'Program team', count: counts.program },
            ]}
          />
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-300" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search name, skill or title…"
                className="field-base h-9 w-full py-0 pl-9 text-xs sm:w-64"
              />
            </div>
            <Select
              value={teamFilter}
              onChange={(event) => setTeamFilter(event.target.value)}
              className="h-9 py-0 text-xs sm:w-44"
              aria-label="Filter by team"
            >
              <option value="all">All teams</option>
              {teams.map((team) => (
                <option key={team.id} value={team.id}>
                  {team.name}
                </option>
              ))}
            </Select>
          </div>
        </div>
      </Card>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((index) => (
            <Skeleton key={index} className="h-[230px] rounded-2xl" />
          ))}
        </div>
      ) : filtered.length ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((person) => {
            const team = teams.find((row) => row.id === person.team_id);
            const personSkills = skills.filter((skill) => skill.user_id === person.id);
            const personIntern = interns.find((intern) => intern.user_id === person.id);
            const mentor = users.find((row) => row.id === personIntern?.mentor_id);
            const isMe = person.id === userId;
            return (
              <button
                key={person.id}
                type="button"
                onClick={() => setSelected(person)}
                className={cn(
                  'group flex flex-col rounded-2xl border bg-white p-5 text-left shadow-card transition hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-lift',
                  isMe ? 'border-brand-200 ring-1 ring-brand-100' : 'border-ink-900/[0.07]',
                )}
              >
                <div className="flex items-start gap-3">
                  <Avatar name={person.name} size="lg" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <p className="truncate text-sm font-semibold text-ink-900">{person.name}</p>
                      {isMe ? <Badge tone="brand">You</Badge> : null}
                    </div>
                    <p className="truncate text-xs text-ink-500">{person.title}</p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                      <span
                        className={cn(
                          'rounded-full px-2 py-0.5 text-[10px] font-semibold ring-1 ring-inset',
                          roleInitialsClass(person.role_id),
                        )}
                      >
                        {ROLE_LABELS[person.role_id]}
                      </span>
                      {team ? <span className="text-[10px] text-ink-400">{team.name}</span> : null}
                    </div>
                  </div>
                </div>

                <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-ink-500">{person.bio}</p>

                {personSkills.length ? (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {personSkills.slice(0, 4).map((skill) => (
                      <span
                        key={skill.id}
                        className="rounded-md bg-canvas px-2 py-0.5 text-[10px] font-medium text-ink-500"
                      >
                        {skill.skill}
                      </span>
                    ))}
                    {personSkills.length > 4 ? (
                      <span className="rounded-md bg-canvas px-2 py-0.5 text-[10px] font-medium text-ink-400">
                        +{personSkills.length - 4}
                      </span>
                    ) : null}
                  </div>
                ) : null}

                <div className="mt-auto flex items-center justify-between gap-2 pt-4 text-[10px] text-ink-400">
                  <span className="flex items-center gap-1">
                    <MapPin className="h-3 w-3" />
                    {person.location ?? 'Remote'}
                  </span>
                  {mentor ? (
                    <span className="flex items-center gap-1">
                      <GraduationCap className="h-3 w-3" />
                      {mentor.name.split(' ')[0]}
                    </span>
                  ) : (
                    <span className="flex items-center gap-1">
                      <Briefcase className="h-3 w-3" />
                      {personIntern?.focus_area ?? team?.name ?? 'Program'}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      ) : (
        <EmptyState
          icon={<Users className="h-5 w-5" />}
          title="No people match those filters"
          description="Try clearing the search or switching teams."
          action={
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setSearch('');
                setFilter('all');
                setTeamFilter('all');
              }}
            >
              Clear filters
            </Button>
          }
        />
      )}

      <Sheet
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.name ?? 'Profile'}
        subtitle={
          selected ? (
            <span>
              {ROLE_LABELS[selected.role_id]} · {selected.title}
            </span>
          ) : undefined
        }
      >
        {selected ? (
          <div className="space-y-6">
            <div className="flex items-center gap-4">
              <Avatar name={selected.name} size="xl" />
              <div className="min-w-0">
                <p className="text-base font-semibold text-ink-900">{selected.name}</p>
                <p className="text-sm text-ink-500">{selected.title}</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  <Badge tone="brand">{ROLE_LABELS[selected.role_id]}</Badge>
                  {selected.role_id === 'intern' ? <Badge tone="violet">Intern</Badge> : null}
                  <Badge tone="neutral">
                    {teams.find((row) => row.id === selected.team_id)?.name ?? 'Program'}
                  </Badge>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl bg-canvas px-3 py-2.5">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-ink-300">Email</p>
                <a
                  href={`mailto:${selected.email}`}
                  className="mt-0.5 flex items-center gap-1 truncate font-medium text-brand-600"
                >
                  <Mail className="h-3 w-3 shrink-0" /> {selected.email}
                </a>
              </div>
              <div className="rounded-xl bg-canvas px-3 py-2.5">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-ink-300">Location</p>
                <p className="mt-0.5 flex items-center gap-1 font-medium text-ink-700">
                  <MapPin className="h-3 w-3" /> {selected.location ?? 'Remote'}
                </p>
              </div>
              {selectedIntern ? (
                <>
                  <div className="rounded-xl bg-canvas px-3 py-2.5">
                    <p className="text-[10px] font-semibold uppercase tracking-wide text-ink-300">Mentor</p>
                    <p className="mt-0.5 font-medium text-ink-700">{selectedMentor?.name ?? '—'}</p>
                  </div>
                  <div className="rounded-xl bg-canvas px-3 py-2.5">
                    <p className="text-[10px] font-semibold uppercase tracking-wide text-ink-300">Duration</p>
                    <p className="mt-0.5 font-medium text-ink-700">
                      {formatDate(selectedIntern.start_date)} – {formatDate(selectedIntern.end_date)}
                    </p>
                  </div>
                </>
              ) : null}
            </div>

            {selected.bio ? <p className="text-sm leading-relaxed text-ink-600">{selected.bio}</p> : null}

            {selectedSkills.length ? (
              <div>
                <p className="field-label">Skills & evidence</p>
                <div className="space-y-2">
                  {selectedSkills.map((skill) => (
                    <div
                      key={skill.id}
                      className="flex items-center justify-between rounded-xl border border-ink-900/[0.06] px-3 py-2"
                    >
                      <div>
                        <p className="text-xs font-medium text-ink-800">{skill.skill}</p>
                        {skill.evidence_url ? (
                          <a
                            href={skill.evidence_url}
                            target="_blank"
                            rel="noreferrer"
                            className="text-[10px] text-brand-600 hover:underline"
                          >
                            View evidence
                          </a>
                        ) : (
                          <p className="text-[10px] text-ink-300">No evidence link yet</p>
                        )}
                      </div>
                      <Badge
                        tone={
                          skill.level === 'advanced'
                            ? 'success'
                            : skill.level === 'intermediate'
                              ? 'sky'
                              : 'neutral'
                        }
                      >
                        {skill.level}
                      </Badge>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}

            {selectedProjects.length ? (
              <div>
                <p className="field-label">Projects</p>
                <div className="flex flex-wrap gap-1.5">
                  {selectedProjects.map((project) => (
                    <Badge key={project!.id} tone="violet">
                      {project!.code} · {project!.name.split('—')[0].trim()}
                    </Badge>
                  ))}
                </div>
              </div>
            ) : null}

            {selected.role_id === 'intern' ? (
              <div className="rounded-xl border border-ink-900/[0.06] bg-canvas/60 p-4">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold text-ink-800">Task progress</p>
                  <span className="text-[10px] text-ink-400">
                    {selectedTasks.filter((task) => task.status === 'Done').length}/
                    {selectedTasks.length} done
                  </span>
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white">
                  <div
                    className="h-full rounded-full bg-brand-500"
                    style={{
                      width: `${pct(
                        selectedTasks.filter((task) => task.status === 'Done').length,
                        selectedTasks.length || 1,
                      )}%`,
                    }}
                  />
                </div>
                <p className="mt-2 text-[10px] text-ink-400">
                  Focus area: {selectedIntern?.focus_area ?? '—'} · Open:{' '}
                  {selectedTasks.filter((task) => task.status !== 'Done').length}
                </p>
              </div>
            ) : null}

            {selectedMentees.length ? (
              <div>
                <p className="field-label">Mentees</p>
                <div className="space-y-2">
                  {selectedMentees.map((mentee) => (
                    <div key={mentee!.id} className="flex items-center gap-2">
                      <Avatar name={mentee!.name} size="sm" />
                      <div>
                        <p className="text-xs font-medium text-ink-800">{mentee!.name}</p>
                        <p className="text-[10px] text-ink-400">{mentee!.title}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        ) : null}
      </Sheet>

      <Dialog
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add a person"
        description="Creates a profile and role row. They still need a Supabase auth account to sign in."
        footer={
          <>
            <Button variant="ghost" onClick={() => setAddOpen(false)}>
              Cancel
            </Button>
            <Button form="add-person-form" type="submit">
              Add person
            </Button>
          </>
        }
      >
        <form id="add-person-form" onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Full name"
              placeholder="Alex Morgan"
              {...form.register('name')}
              error={form.formState.errors.name?.message}
            />
            <Input
              label="Work email"
              type="email"
              placeholder="alex@northwind.dev"
              {...form.register('email')}
              error={form.formState.errors.email?.message}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Select
              label="Role"
              {...form.register('role_id')}
              error={form.formState.errors.role_id?.message}
            >
              {Object.entries(ROLE_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </Select>
            <Select
              label="Team"
              {...form.register('team_id')}
              error={form.formState.errors.team_id?.message}
            >
              {teams.map((team) => (
                <option key={team.id} value={team.id}>
                  {team.name}
                </option>
              ))}
            </Select>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Title"
              placeholder="Frontend Intern"
              {...form.register('title')}
              error={form.formState.errors.title?.message}
            />
            <Input label="Location" placeholder="Bengaluru" {...form.register('location')} />
          </div>
          {watchedRole === 'intern' ? (
            <div className="grid gap-4 rounded-xl bg-canvas p-4 sm:grid-cols-2">
              <Select label="Mentor" {...form.register('mentor_id')}>
                <option value="">Assign later</option>
                {mentors.map((mentor) => (
                  <option key={mentor.id} value={mentor.id}>
                    {mentor.name}
                  </option>
                ))}
              </Select>
              <Select label="Focus area" {...form.register('focus_area')}>
                {FOCUS_AREAS.map((area) => (
                  <option key={area} value={area}>
                    {area}
                  </option>
                ))}
              </Select>
              <p className="text-[11px] leading-relaxed text-ink-400 sm:col-span-2">
                The intern record uses the current batch dates ({formatDate(BATCH.start)} –{' '}
                {formatDate(BATCH.end)}). You can change them in the database.
              </p>
            </div>
          ) : null}
          <div className="flex items-start gap-2 rounded-xl bg-brand-50/60 px-3 py-2.5 text-[11px] leading-relaxed text-brand-800">
            <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            Permissions come from the role, enforced by RLS. Changing roles later also requires a
            `user_roles` update.
          </div>
        </form>
      </Dialog>
    </div>
  );
}
