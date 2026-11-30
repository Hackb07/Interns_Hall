import { useEffect, useMemo, useRef, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  CalendarDays,
  Clock3,
  ChevronDown,
  ClipboardList,
  Command,
  FileText,
  FolderKanban,
  GraduationCap,
  LayoutDashboard,
  Library,
  ListChecks,
  LogOut,
  Menu,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { useTable, useTableActions } from '@/hooks/useData';
import { canViewAdmin } from '@/lib/permissions';
import { ROLE_LABELS, type Notification, type NotificationPreference, type RoleName } from '@/types/db';
import { cn, formatDateTime, pct, relativeTime, stripHtml } from '@/lib/utils';
import {
  Avatar,
  Badge,
  Button,
  Dialog,
  IconButton,
  Input,
  Kbd,
  Logo,
  Select,
} from '@/components/ui';
import { APP_NAME, BATCH, NOTIFICATION_TYPE_LABELS } from '@/lib/constants';

interface NavItem {
  to: string;
  label: string;
  icon: typeof LayoutDashboard;
  end?: boolean;
}

const PRIMARY_NAV: NavItem[] = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/onboarding', label: 'Onboarding', icon: GraduationCap },
  { to: '/people', label: 'People', icon: Users },
  { to: '/projects', label: 'Projects', icon: FolderKanban },
  { to: '/tasks', label: 'Tasks', icon: ListChecks },
  { to: '/calendar', label: 'Calendar', icon: CalendarDays },
  { to: '/attendance', label: 'Attendance', icon: Clock3 },
];

const KNOWLEDGE_NAV: NavItem[] = [
  { to: '/resources', label: 'Resources', icon: Library },
  { to: '/reports', label: 'Reports', icon: ClipboardList },
  { to: '/ai', label: 'AI Assistant', icon: Sparkles },
];

function Sidebar({
  mobileOpen,
  onClose,
  openPalette,
}: {
  mobileOpen: boolean;
  onClose: () => void;
  openPalette: () => void;
}) {
  const { user, role, demoMode } = useAuth();
  const { data: checklists = [] } = useTable('onboarding_checklists');
  const done = checklists.filter((step) => step.done).length;
  const completion = pct(done, checklists.length || 1);

  const navLink = (item: NavItem) => (
    <NavLink
      key={item.to}
      to={item.to}
      end={item.end}
      onClick={onClose}
      className={({ isActive }) =>
        cn(
          'group flex items-center gap-3 rounded-[12px] px-3 py-2.5 text-sm font-medium transition',
          isActive
            ? 'bg-[#e4e9ff] text-black'
            : 'text-ink-500 hover:bg-[#f7f7f7] hover:text-black',
        )
      }
    >
      {({ isActive }) => (
        <>
          <item.icon
            className={cn(
              'h-[18px] w-[18px] shrink-0 transition',
              isActive ? 'text-[#5551ff]' : 'text-ink-300 group-hover:text-ink-500',
            )}
          />
          <span className="truncate">{item.label}</span>
          {item.to === '/tasks' ? (
            <span className="ml-auto rounded-full bg-brand-100 px-1.5 py-0.5 text-[10px] font-bold text-brand-700">
              {checklists.length ? '18' : '0'}
            </span>
          ) : null}
        </>
      )}
    </NavLink>
  );

  return (
    <>
      {mobileOpen ? (
        <div
          className="fixed inset-0 z-40 bg-ink-900/40 backdrop-blur-sm lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      ) : null}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex w-[264px] flex-col border-r border-ink-900/[0.07] bg-white transition-transform duration-300 lg:translate-x-0',
          mobileOpen ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className="flex h-[68px] shrink-0 items-center justify-between gap-2 border-b border-ink-900/[0.06] px-5">
          <div className="flex items-center gap-2.5">
            <Logo />
            <div className="leading-tight">
              <p className="text-sm font-semibold tracking-tight text-ink-900">{APP_NAME}</p>
              <p className="text-[10px] font-medium uppercase tracking-[0.12em] text-ink-300">
                {BATCH.name}
              </p>
            </div>
          </div>
          <IconButton label="Close navigation" onClick={onClose} className="lg:hidden">
            <X className="h-5 w-5" />
          </IconButton>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-4 scroll-thin">
          <button
            type="button"
            onClick={openPalette}
            className="mb-4 flex w-full items-center gap-2 rounded-[72px] border border-[#d2d4d7] bg-white px-3 py-2 text-left text-xs text-ink-400 transition hover:border-[#5551ff]"
          >
            <Search className="h-3.5 w-3.5" />
            <span className="flex-1">Search portal…</span>
            <span className="flex items-center gap-1">
              <Kbd>Ctrl</Kbd>
              <Kbd>K</Kbd>
            </span>
          </button>

          <p className="px-3 pb-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-ink-300">
            Workspace
          </p>
          <nav className="space-y-0.5">{PRIMARY_NAV.map(navLink)}</nav>

          <p className="px-3 pb-1.5 pt-5 text-[10px] font-bold uppercase tracking-[0.16em] text-ink-300">
            Knowledge
          </p>
          <nav className="space-y-0.5">{KNOWLEDGE_NAV.map(navLink)}</nav>

          {canViewAdmin(role) ? (
            <>
              <p className="px-3 pb-1.5 pt-5 text-[10px] font-bold uppercase tracking-[0.16em] text-ink-300">
                Manage
              </p>
              <nav className="space-y-0.5">
                {navLink({ to: '/admin', label: 'Admin & sync', icon: ShieldCheck })}
              </nav>
            </>
          ) : null}

          <div className="mt-6 rounded-xl border border-ink-900/[0.06] bg-[#e4e9ff] p-3.5">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-semibold text-ink-700">{BATCH.name}</p>
              <span className="text-[11px] font-bold text-brand-700">{completion}%</span>
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white">
              <div
                className="h-full rounded-full bg-[#5551ff]"
                style={{ width: `${completion}%` }}
              />
            </div>
            <p className="mt-2 text-[10px] leading-relaxed text-ink-400">
              {done} of {checklists.length} onboarding steps complete · ends Jan 29
            </p>
          </div>
        </div>

        <div className="shrink-0 border-t border-ink-900/[0.06] p-3">
          {user ? (
            <div className="flex items-center gap-2.5 rounded-xl px-2 py-2">
              <Avatar name={user.name} size="sm" />
              <div className="min-w-0 flex-1 leading-tight">
                <p className="truncate text-xs font-semibold text-ink-900">{user.name}</p>
                <p className="truncate text-[10px] text-ink-400">
                  {role ? ROLE_LABELS[role] : 'Member'}
                </p>
              </div>
              <span
                className={cn('h-2 w-2 rounded-full', demoMode ? 'bg-amber-400' : 'bg-emerald-500')}
                title={demoMode ? 'Local demo data' : 'Connected to Supabase'}
              />
            </div>
          ) : null}
        </div>
      </aside>
    </>
  );
}

/* --------------------------- Notifications menu --------------------------- */

const NON_CRITICAL_TYPES = [
  'onboarding_step',
  'weekly_digest',
  'meeting_reminder',
  'milestone_demo',
  'announcement_published',
  'ai_report_ready',
];

function Toggle({
  checked,
  onChange,
  label,
  disabled,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  label: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn(
        'relative h-5 w-9 shrink-0 rounded-full transition',
        checked ? 'bg-brand-600' : 'bg-ink-900/15',
        disabled && 'cursor-not-allowed opacity-50',
      )}
    >
      <span
        className={cn(
          'absolute top-0.5 h-4 w-4 rounded-full bg-white shadow-sm transition-all',
          checked ? 'left-[18px]' : 'left-0.5',
        )}
      />
    </button>
  );
}

function NotificationsMenu() {
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [prefsOpen, setPrefsOpen] = useState(false);
  const { data: notifications = [] } = useTable('notifications');
  const { data: preferences = [] } = useTable('notification_preferences');
  const { update: updateNotification } = useTableActions('notifications');
  const { update: updatePreference } = useTableActions('notification_preferences');

  const mine = useMemo(
    () =>
      notifications
        .filter((row) => row.user_id === user?.id)
        .sort((a, b) => b.scheduled_at.localeCompare(a.scheduled_at)),
    [notifications, user?.id],
  );
  const unread = mine.filter((row) => row.status === 'queued' || row.status === 'sent');
  const preference = preferences.find((row) => row.user_id === user?.id);

  const [draft, setDraft] = useState<NotificationPreference | null>(null);
  useEffect(() => {
    if (prefsOpen && preference) setDraft({ ...preference });
  }, [prefsOpen, preference]);

  const markRead = async (row: Notification, go = true) => {
    if (row.status !== 'read') {
      await updateNotification(row.id, { status: 'read' });
    }
    if (go && typeof row.payload?.href === 'string') {
      navigate(row.payload.href);
      setOpen(false);
    }
  };

  const markAllRead = async () => {
    await Promise.all(
      unread.map((row) => updateNotification(row.id, { status: 'read' })),
    );
    toast({ title: 'All caught up', description: 'Notifications marked as read.', tone: 'success' });
  };

  const savePrefs = async () => {
    if (!draft) return;
    await updatePreference(draft.id, draft);
    toast({ title: 'Preferences saved', description: 'Notification settings updated.', tone: 'success' });
    setPrefsOpen(false);
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label={`Notifications${unread.length ? ` (${unread.length} unread)` : ''}`}
        className="relative inline-flex h-9 w-9 items-center justify-center rounded-lg text-ink-500 transition hover:bg-ink-900/[0.05] hover:text-ink-900"
      >
        <Bell className="h-[18px] w-[18px]" />
        {unread.length ? (
          <span className="absolute right-1.5 top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-500 px-1 text-[9px] font-bold text-white ring-2 ring-white">
            {unread.length > 9 ? '9+' : unread.length}
          </span>
        ) : null}
      </button>

      {open ? (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} aria-hidden="true" />
          <div className="absolute right-0 z-50 mt-2 w-[370px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-ink-900/10 bg-white shadow-lift">
            <div className="flex items-center justify-between border-b border-ink-900/[0.06] px-4 py-3">
              <div>
                <p className="text-sm font-semibold text-ink-900">Notifications</p>
                <p className="text-[11px] text-ink-400">{unread.length} unread</p>
              </div>
              {unread.length ? (
                <button
                  type="button"
                  onClick={markAllRead}
                  className="text-[11px] font-semibold text-brand-600 hover:text-brand-700"
                >
                  Mark all read
                </button>
              ) : null}
            </div>
            <div className="max-h-[360px] overflow-y-auto scroll-thin">
              {mine.length ? (
                mine.slice(0, 12).map((row) => (
                  <button
                    key={row.id}
                    type="button"
                    onClick={() => markRead(row)}
                    className={cn(
                      'flex w-full gap-3 border-b border-ink-900/[0.04] px-4 py-3 text-left transition hover:bg-canvas/70',
                      row.status !== 'read' && 'bg-brand-50/30',
                    )}
                  >
                    <span
                      className={cn(
                        'mt-1.5 h-2 w-2 shrink-0 rounded-full',
                        row.status === 'failed'
                          ? 'bg-rose-500'
                          : row.status === 'read'
                            ? 'bg-ink-900/15'
                            : 'bg-brand-500',
                      )}
                    />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-start justify-between gap-2">
                        <span className="text-xs font-semibold text-ink-900">{row.subject}</span>
                        <span className="shrink-0 text-[10px] text-ink-300">
                          {relativeTime(row.scheduled_at)}
                        </span>
                      </span>
                      <span className="mt-0.5 block text-[11px] leading-relaxed text-ink-500">
                        {stripHtml(row.body_html)}
                      </span>
                      <span className="mt-1 inline-flex items-center gap-1 text-[10px] font-medium text-ink-400">
                        {NOTIFICATION_TYPE_LABELS[row.type] ?? row.type}
                        {row.status === 'failed' ? (
                          <span className="font-semibold text-rose-600">· delivery failed</span>
                        ) : null}
                      </span>
                    </span>
                  </button>
                ))
              ) : (
                <div className="px-4 py-10 text-center">
                  <p className="text-sm font-medium text-ink-700">No notifications yet</p>
                  <p className="mt-1 text-xs text-ink-400">
                    Assignment, review and deadline emails are queued here.
                  </p>
                </div>
              )}
            </div>
            <div className="flex items-center justify-between gap-2 border-t border-ink-900/[0.06] bg-canvas/60 px-4 py-2.5">
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  setPrefsOpen(true);
                }}
                className="text-[11px] font-semibold text-ink-600 hover:text-ink-900"
              >
                Manage preferences
              </button>
              <span className="text-[10px] text-ink-300">Email via Resend · queued</span>
            </div>
          </div>
        </>
      ) : null}

      <Dialog
        open={prefsOpen}
        onClose={() => setPrefsOpen(false)}
        title="Notification preferences"
        description="Critical notifications cannot be disabled. Quiet hours defer non-critical email until the next morning."
        footer={
          <>
            <Button variant="ghost" onClick={() => setPrefsOpen(false)}>
              Cancel
            </Button>
            <Button onClick={savePrefs} disabled={!draft}>
              Save preferences
            </Button>
          </>
        }
      >
        {draft ? (
          <div className="space-y-5">
            <div className="flex items-center justify-between rounded-xl border border-ink-900/[0.07] px-4 py-3">
              <div>
                <p className="text-sm font-medium text-ink-900">Email notifications</p>
                <p className="text-xs text-ink-400">Assignment, review and deadline emails.</p>
              </div>
              <Toggle
                checked={draft.email_enabled}
                onChange={(value) => setDraft({ ...draft, email_enabled: value })}
                label="Email notifications"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Select
                label="Digest frequency"
                value={draft.digest_frequency}
                onChange={(event) =>
                  setDraft({
                    ...draft,
                    digest_frequency: event.target.value as NotificationPreference['digest_frequency'],
                  })
                }
              >
                <option value="daily">Daily</option>
                <option value="weekly">Weekly (Friday)</option>
                <option value="off">Off</option>
              </Select>
              <Input
                label="Quiet hours"
                value={draft.quiet_hours}
                onChange={(event) => setDraft({ ...draft, quiet_hours: event.target.value })}
                placeholder="19:00–08:00"
              />
            </div>

            <div>
              <p className="field-label">Optional notification types</p>
              <div className="divide-y divide-ink-900/[0.05] rounded-xl border border-ink-900/[0.07]">
                {NON_CRITICAL_TYPES.map((type) => (
                  <div key={type} className="flex items-center justify-between px-4 py-2.5">
                    <span className="text-sm text-ink-700">
                      {NOTIFICATION_TYPE_LABELS[type] ?? type}
                    </span>
                    <Toggle
                      checked={draft.types[type] !== false}
                      onChange={(value) =>
                        setDraft({ ...draft, types: { ...draft.types, [type]: value } })
                      }
                      label={NOTIFICATION_TYPE_LABELS[type] ?? type}
                      disabled={!draft.email_enabled}
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl bg-canvas px-4 py-3 text-xs leading-relaxed text-ink-500">
              <p className="font-semibold text-ink-700">Always delivered</p>
              <p className="mt-1">
                Task assignment, due-soon, overdue, review requests, review feedback and escalated
                blockers. Quiet hours defer them to the next morning.
              </p>
            </div>
          </div>
        ) : (
          <p className="text-sm text-ink-500">No preference record found for this account.</p>
        )}
      </Dialog>
    </div>
  );
}

/* ------------------------------ Command palette ----------------------------- */

interface PaletteResult {
  id: string;
  label: string;
  sublabel: string;
  group: string;
  href: string;
}

function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const { data: tasks = [] } = useTable('tasks');
  const { data: projects = [] } = useTable('projects');
  const { data: users = [] } = useTable('users');
  const { data: resources = [] } = useTable('resources');

  useEffect(() => {
    if (open) {
      setQuery('');
      window.setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const results = useMemo<PaletteResult[]>(() => {
    const q = query.trim().toLowerCase();
    const base: PaletteResult[] = [
      ...tasks.map((task) => ({
        id: task.id,
        label: `${task.id} · ${task.title}`,
        sublabel: `${task.status} · due ${task.due_date}`,
        group: 'Tasks',
        href: `/tasks?task=${task.id}`,
      })),
      ...projects.map((project) => ({
        id: project.id,
        label: project.name,
        sublabel: project.goal,
        group: 'Projects',
        href: `/projects?project=${project.id}`,
      })),
      ...users.map((user) => ({
        id: user.id,
        label: user.name,
        sublabel: `${ROLE_LABELS[user.role_id]} · ${user.title}`,
        group: 'People',
        href: '/people',
      })),
      ...resources
        .filter((resource) => resource.approved)
        .map((resource) => ({
          id: resource.id,
          label: resource.title,
          sublabel: resource.tags.join(' · '),
          group: 'Resources',
          href: `/resources?resource=${resource.id}`,
        })),
    ];
    if (!q) {
      return [
        { id: 'nav-tasks', label: 'Task board', sublabel: 'Kanban, filters and AI flags', group: 'Go to', href: '/tasks' },
        { id: 'nav-ai', label: 'AI Assistant', sublabel: 'Ask from approved sources', group: 'Go to', href: '/ai' },
        { id: 'nav-reports', label: 'Weekly reports', sublabel: 'Drafts, feedback and 1:1 notes', group: 'Go to', href: '/reports' },
        { id: 'nav-admin', label: 'Admin & sync', sublabel: 'Sync status, audit and email log', group: 'Go to', href: '/admin' },
      ];
    }
    return base
      .filter(
        (item) =>
          item.label.toLowerCase().includes(q) || item.sublabel.toLowerCase().includes(q),
      )
      .slice(0, 12);
  }, [projects, query, resources, tasks, users]);

  const grouped = useMemo(() => {
    const map = new Map<string, PaletteResult[]>();
    for (const result of results) {
      if (!map.has(result.group)) map.set(result.group, []);
      map.get(result.group)!.push(result);
    }
    return [...map.entries()];
  }, [results]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[70] flex items-start justify-center p-4 pt-[12vh]">
      <div className="fixed inset-0 bg-ink-900/40 backdrop-blur-[3px]" onClick={onClose} aria-hidden="true" />
      <div className="relative w-full max-w-xl animate-fade-up overflow-hidden rounded-2xl border border-white/50 bg-white shadow-lift">
        <div className="flex items-center gap-3 border-b border-ink-900/[0.06] px-4 py-3">
          <Search className="h-4 w-4 text-ink-300" />
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search tasks, people, projects and docs…"
            className="flex-1 bg-transparent text-sm text-ink-900 outline-none placeholder:text-ink-300"
          />
          <Kbd>esc</Kbd>
        </div>
        <div className="max-h-[50vh] overflow-y-auto p-2 scroll-thin">
          {grouped.length ? (
            grouped.map(([group, items]) => (
              <div key={group} className="mb-1">
                <p className="px-3 pb-1 pt-2 text-[10px] font-bold uppercase tracking-[0.14em] text-ink-300">
                  {group}
                </p>
                {items.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      navigate(item.href);
                      onClose();
                    }}
                    className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left transition hover:bg-brand-50"
                  >
                    <span className="flex h-7 w-7 items-center justify-center rounded-md bg-canvas text-ink-400">
                      {item.group === 'People' ? (
                        <Users className="h-3.5 w-3.5" />
                      ) : item.group === 'Resources' ? (
                        <FileText className="h-3.5 w-3.5" />
                      ) : item.group === 'Projects' ? (
                        <FolderKanban className="h-3.5 w-3.5" />
                      ) : (
                        <ListChecks className="h-3.5 w-3.5" />
                      )}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-xs font-semibold text-ink-900">
                        {item.label}
                      </span>
                      <span className="block truncate text-[11px] text-ink-400">{item.sublabel}</span>
                    </span>
                    <span className="text-[10px] text-ink-300">↵</span>
                  </button>
                ))}
              </div>
            ))
          ) : (
            <div className="px-4 py-10 text-center">
              <p className="text-sm font-medium text-ink-700">Nothing matched “{query}”</p>
              <p className="mt-1 text-xs text-ink-400">Try a task ID like INT-101, a name, or a doc title.</p>
            </div>
          )}
        </div>
        <div className="flex items-center justify-between border-t border-ink-900/[0.06] bg-canvas/60 px-4 py-2 text-[10px] text-ink-400">
          <span className="flex items-center gap-1.5">
            <Command className="h-3 w-3" /> Search across portal data
          </span>
          <span>Enter to open</span>
        </div>
      </div>
    </div>
  );
}

/* --------------------------------- Topbar --------------------------------- */

function Topbar({
  onOpenMobile,
  onOpenPalette,
}: {
  onOpenMobile: () => void;
  onOpenPalette: () => void;
}) {
  const { user, role, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [accountOpen, setAccountOpen] = useState(false);

  const pageName = useMemo(() => {
    const all = [...PRIMARY_NAV, ...KNOWLEDGE_NAV, { to: '/admin', label: 'Admin & sync' }];
    if (location.pathname === '/') return 'Dashboard';
    return all.find((item) => item.to !== '/' && location.pathname.startsWith(item.to))?.label ?? 'Portal';
  }, [location.pathname]);

  const handleSignOut = async () => {
    await signOut();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-30 flex h-[68px] shrink-0 items-center gap-3 border-b border-[#e4e7ed] bg-white/95 px-4 backdrop-blur-md sm:px-6 lg:px-8">
      <IconButton label="Open navigation" onClick={onOpenMobile} className="lg:hidden">
        <Menu className="h-5 w-5" />
      </IconButton>

      <div className="hidden min-w-0 items-center gap-2 text-sm sm:flex">
        <span className="text-ink-300">Portal</span>
        <span className="text-ink-300">/</span>
        <span className="font-medium text-ink-900">{pageName}</span>
      </div>

      <div className="ml-auto flex items-center gap-1.5">
        <button
          type="button"
          onClick={onOpenPalette}
          className="hidden items-center gap-2 rounded-[72px] border border-[#d2d4d7] bg-white px-4 py-2 text-xs text-ink-400 transition hover:border-[#5551ff] md:flex md:w-64"
        >
          <Search className="h-3.5 w-3.5" />
          <span className="flex-1 text-left">Search portal…</span>
          <span className="flex items-center gap-1">
            <Kbd>Ctrl</Kbd>
            <Kbd>K</Kbd>
          </span>
        </button>

        <button
          type="button"
          onClick={() => navigate('/ai')}
          className="hidden h-10 items-center gap-1.5 rounded-[60px] bg-[#5551ff] px-5 text-xs font-medium text-white transition hover:bg-[#4541ea] sm:flex"
        >
          <Sparkles className="h-3.5 w-3.5" />
          Ask AI
        </button>

        <NotificationsMenu />

        <div className="relative ml-1">
          <button
            type="button"
            onClick={() => setAccountOpen((value) => !value)}
            className="flex items-center gap-2 rounded-lg p-1 pr-1.5 transition hover:bg-ink-900/[0.05]"
            aria-label="Open account menu"
          >
            <Avatar name={user?.name ?? 'Guest'} size="sm" />
            <ChevronDown className="hidden h-3.5 w-3.5 text-ink-400 sm:block" />
          </button>
          {accountOpen ? (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setAccountOpen(false)}
                aria-hidden="true"
              />
              <div className="absolute right-0 z-50 mt-2 w-64 overflow-hidden rounded-xl border border-ink-900/10 bg-white shadow-lift">
                <div className="border-b border-ink-900/[0.06] px-4 py-3">
                  <p className="truncate text-sm font-semibold text-ink-900">{user?.name}</p>
                  <p className="truncate text-xs text-ink-400">{user?.email}</p>
                  {role ? (
                    <Badge tone="brand" className="mt-2">
                      {ROLE_LABELS[role]}
                    </Badge>
                  ) : null}
                </div>
                <div className="p-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setAccountOpen(false);
                      navigate('/people');
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium text-ink-600 transition hover:bg-canvas"
                  >
                    <Users className="h-4 w-4 text-ink-400" /> View directory
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAccountOpen(false);
                      navigate('/login');
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium text-ink-600 transition hover:bg-canvas"
                  >
                    <ShieldCheck className="h-4 w-4 text-ink-400" /> Switch account
                  </button>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium text-rose-600 transition hover:bg-rose-50"
                  >
                    <LogOut className="h-4 w-4" /> Sign out
                  </button>
                </div>
              </div>
            </>
          ) : null}
        </div>
      </div>
    </header>
  );
}

/* --------------------------------- AppShell -------------------------------- */

export function AppShell() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setPaletteOpen((value) => !value);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  return (
    <div className="min-h-screen bg-canvas">
      <Sidebar
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
        openPalette={() => setPaletteOpen(true)}
      />
      <div className="lg:pl-[264px]">
        <Topbar
          onOpenMobile={() => setMobileOpen(true)}
          onOpenPalette={() => setPaletteOpen(true)}
        />
        <main className="mx-auto w-full max-w-[1200px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <Outlet />
        </main>
      </div>
      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </div>
  );
}

export function RoleBadge({ role }: { role: RoleName }) {
  return <Badge tone="brand">{ROLE_LABELS[role]}</Badge>;
}

export { formatDateTime };
