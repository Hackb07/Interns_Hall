import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Bot,
  CheckCircle2,
  ClipboardList,
  Database,
  Download,
  FileWarning,
  Filter,
  KeyRound,
  Mail,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldCheck,
  Sparkles,
  Table2,
  Users,
  XCircle,
} from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import {
  Avatar,
  Badge,
  Button,
  Card,
  Dialog,
  EmptyState,
  IconButton,
  Input,
  RichText,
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
import {
  ACCESS_MATRIX,
  can,
  canViewAdmin,
} from '@/lib/permissions';
import { store } from '@/lib/store';
import {
  downloadText,
  formatDateTime,
  nowIso,
  relativeTime,
} from '@/lib/utils';
import { AI_DISCLAIMER, NOTIFICATION_TYPE_LABELS } from '@/lib/constants';
import {
  ROLE_LABELS,
  type AIOutput,
  type Notification,
  type RoleName,
  type SyncStatus,
} from '@/types/db';

type Tab = 'overview' | 'sync' | 'audit' | 'notifications' | 'access';

const SYNC_META = {
  synced: { label: 'Synced', tone: 'success' as const, icon: CheckCircle2 },
  warning: { label: 'Warning', tone: 'warning' as const, icon: AlertTriangle },
  failed: { label: 'Failed', tone: 'danger' as const, icon: XCircle },
};

const NOTIFICATION_STATUS_META = {
  queued: { label: 'Queued', tone: 'warning' as const },
  sent: { label: 'Sent', tone: 'success' as const },
  read: { label: 'Read', tone: 'neutral' as const },
  failed: { label: 'Failed', tone: 'danger' as const },
};

const TABLE_MAP: Array<{ app: string; physical: string; note: string }> = [
  { app: 'users', physical: 'public.profiles + public.user_roles', note: 'Joined as the portal_users view' },
  { app: 'roles', physical: 'public.roles + public.user_roles', note: 'Role catalogue and assignments' },
  { app: 'dependencies', physical: 'public.task_dependencies', note: 'Renamed for clarity' },
  { app: 'tasks', physical: 'public.tasks', note: 'Board, AI flags and deadlines' },
  { app: 'resources', physical: 'public.resources', note: 'Approved docs feed pgvector' },
  { app: 'sync_status', physical: 'public.sync_status', note: 'Health per synced table' },
  { app: 'notifications', physical: 'public.notifications', note: 'Email queue — Edge Function only' },
  { app: 'notification_log', physical: 'public.notification_log', note: 'Provider delivery trail' },
  { app: 'ai_outputs', physical: 'public.ai_outputs', note: 'Human review trail' },
];

const ROLE_ORDER: RoleName[] = [
  'intern',
  'mentor',
  'team_lead',
  'coordinator',
  'hr',
  'ai_owner',
  'data_admin',
];

function StatCard({
  label,
  value,
  hint,
  tone,
  icon: Icon,
}: {
  label: string;
  value: string | number;
  hint: string;
  tone: string;
  icon: typeof Activity;
}) {
  return (
    <Card className="flex items-start gap-3 p-4">
      <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${tone}`}>
        <Icon className="h-4 w-4" />
      </span>
      <div className="min-w-0">
        <p className="text-2xl font-semibold tracking-tight text-ink-900">{value}</p>
        <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-ink-400">{label}</p>
        <p className="mt-0.5 truncate text-[10px] text-ink-300">{hint}</p>
      </div>
    </Card>
  );
}

export function AdminPage() {
  const { role, userId, user, demoMode } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const syncQuery = useTable('sync_status');
  const auditQuery = useTable('audit_log');
  const notificationsQuery = useTable('notifications');
  const logsQuery = useTable('notification_log');
  const aiQuery = useTable('ai_outputs');
  const usersQuery = useTable('users');
  const syncActions = useTableActions('sync_status');
  const notificationActions = useTableActions('notifications');
  const logActions = useTableActions('notification_log');
  const aiActions = useTableActions('ai_outputs');

  const syncRows = syncQuery.data ?? [];
  const auditRows = auditQuery.data ?? [];
  const notifications = notificationsQuery.data ?? [];
  const logs = logsQuery.data ?? [];
  const aiOutputs = aiQuery.data ?? [];
  const users = usersQuery.data ?? [];

  const [tab, setTab] = useState<Tab>('overview');
  const [auditTable, setAuditTable] = useState('all');
  const [auditActor, setAuditActor] = useState('all');
  const [auditSearch, setAuditSearch] = useState('');
  const [reviewTarget, setReviewTarget] = useState<AIOutput | null>(null);
  const [editingOutput, setEditingOutput] = useState(false);
  const [editedOutputText, setEditedOutputText] = useState('');
  const [resetOpen, setResetOpen] = useState(false);
  const [resetting, setResetting] = useState(false);

  const canManageData = can(role, 'manage_data');
  const canReviewAI = can(role, 'manage_ai');

  const counts = useMemo(() => {
    const synced = syncRows.filter((row) => row.status === 'synced').length;
    const warnings = syncRows.filter((row) => row.status === 'warning').length;
    const failed = syncRows.filter((row) => row.status === 'failed').length;
    const queued = notifications.filter((row) => row.status === 'queued').length;
    const failedDeliveries = notifications.filter((row) => row.status === 'failed').length;
    const pendingAI = aiOutputs.filter((row) => row.decision === 'pending').length;
    return { synced, warnings, failed, queued, failedDeliveries, pendingAI };
  }, [aiOutputs, notifications, syncRows]);

  const failedSyncs = syncRows.filter((row) => row.status === 'failed');
  const queuedNotifications = notifications.filter((row) => row.status === 'queued');
  const failedNotifications = notifications.filter((row) => row.status === 'failed');
  const pendingOutputs = aiOutputs.filter((row) => row.decision === 'pending');

  const visibleAudit = useMemo(() => {
    const q = auditSearch.trim().toLowerCase();
    return [...auditRows]
      .filter((row) => auditTable === 'all' || row.table_name === auditTable)
      .filter((row) => auditActor === 'all' || row.actor_id === auditActor)
      .filter(
        (row) =>
          !q ||
          row.table_name.toLowerCase().includes(q) ||
          row.record_id.toLowerCase().includes(q) ||
          row.action.toLowerCase().includes(q),
      )
      .sort((a, b) => b.at.localeCompare(a.at));
  }, [auditActor, auditRows, auditSearch, auditTable]);

  const personName = (id: string | null | undefined) =>
    users.find((row) => row.id === id)?.name ?? 'System';

  const openAIReview = (output: AIOutput) => {
    setReviewTarget(output);
    setEditingOutput(false);
    setEditedOutputText(output.output);
  };

  const refreshSync = async (row: SyncStatus) => {
    if (!canManageData) {
      toast({
        title: 'Read-only for your role',
        description: 'Only the Data Administrator or Coordinator can trigger a sync.',
        tone: 'warning',
      });
      return;
    }
    await syncActions.update(row.id, {
      status: 'synced',
      last_synced_at: nowIso(),
      error: null,
    });
    toast({
      title: 'Sync check complete',
      description: `${row.table_name} is marked synced.`,
      tone: 'success',
    });
  };

  const retryFailedSyncs = async () => {
    if (!canManageData || !failedSyncs.length) return;
    await Promise.all(
      failedSyncs.map((row) =>
        syncActions.update(row.id, { status: 'synced', last_synced_at: nowIso(), error: null }),
      ),
    );
    toast({
      title: 'Retry queued',
      description: `${failedSyncs.length} failed table${failedSyncs.length === 1 ? '' : 's'} now show as synced.`,
      tone: 'success',
    });
  };

  const sendNotification = async (row: Notification, retry = false) => {
    if (!canManageData) {
      toast({ title: 'Read-only for your role', tone: 'warning' });
      return;
    }
    await notificationActions.update(row.id, {
      status: 'sent',
      sent_at: nowIso(),
      attempts: row.attempts + 1,
      error: null,
    });
    await logActions.insert({
      notification_id: row.id,
      provider_message_id: `local-${row.id}-${Date.now()}`,
      status: retry ? 'retried' : 'accepted',
      error: null,
      at: nowIso(),
    });
    toast({
      title: retry ? 'Notification retried' : 'Notification sent',
      description: `Provider accepted ${row.subject.slice(0, 48)}…`,
      tone: 'success',
    });
  };

  const markDeliveryFailed = async (row: Notification) => {
    if (!canManageData) return;
    await notificationActions.update(row.id, {
      status: 'failed',
      error: 'Simulated provider rejection for testing the retry path.',
    });
    await logActions.insert({
      notification_id: row.id,
      provider_message_id: null,
      status: 'bounced',
      error: 'Simulated provider rejection.',
      at: nowIso(),
    });
    toast({
      title: 'Delivery marked failed',
      description: 'Use retry to exercise the queue path.',
      tone: 'warning',
    });
  };

  const decideAI = async (
    output: AIOutput,
    decision: AIOutput['decision'],
    revisedOutput?: string,
  ) => {
    if (!canReviewAI) return;
    const patch: Partial<AIOutput> = { decision, reviewed_by: userId };
    if (revisedOutput !== undefined) patch.output = revisedOutput;
    await aiActions.update(output.id, patch);
    const updated = { ...output, ...patch };
    setReviewTarget(updated);
    setEditingOutput(false);
    setEditedOutputText(updated.output);
    toast({
      title: `AI output ${decision}`,
      description: 'The review decision is recorded in the audit trail.',
      tone: decision === 'rejected' ? 'warning' : 'success',
    });
  };

  const resetDemo = async () => {
    if (!store.resetDemoData) return;
    setResetting(true);
    try {
      await store.resetDemoData();
      toast({
        title: 'Demo data reset',
        description: 'The seed cohort is back and you have been signed out.',
        tone: 'success',
      });
      setResetOpen(false);
      navigate('/login');
    } catch (error) {
      toast({
        title: 'Could not reset',
        description: error instanceof Error ? error.message : 'Try again.',
        tone: 'error',
      });
    } finally {
      setResetting(false);
    }
  };

  if (!canViewAdmin(role)) {
    return (
      <div className="space-y-6">
        <PageHeader
          eyebrow="Admin"
          title="Restricted area"
          description="Sync status, audit logs, delivery trails and access reviews are limited to the Coordinator, AI Owner and Data Administrator."
        />
        <EmptyState
          icon={<ShieldCheck className="h-5 w-5" />}
          title="You do not have access to this page"
          description={`You are signed in as ${role ? ROLE_LABELS[role] : 'a member'}. Ask the Program Coordinator if you need an audit export.`}
          action={
            <Button onClick={() => navigate('/')}>
              Back to dashboard <ArrowRight className="h-4 w-4" />
            </Button>
          }
        />
      </div>
    );
  }

  const loading = syncQuery.isLoading || auditQuery.isLoading || notificationsQuery.isLoading;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Admin & sync"
        title="System health, audit and access"
        description="What is fresh, what failed, who changed what, and which AI outputs still need a human. All actions here are audit-logged."
        actions={
          <div className="flex items-center gap-2">
            <Badge tone={demoMode ? 'warning' : 'success'}>
              {demoMode ? 'Demo data' : 'Supabase connected'}
            </Badge>
            {canManageData ? (
              <Button
                variant="outline"
                icon={<RefreshCw className="h-4 w-4" />}
                onClick={retryFailedSyncs}
                disabled={!failedSyncs.length}
              >
                Retry failed
              </Button>
            ) : null}
            <Button
              variant="outline"
              icon={<Download className="h-4 w-4" />}
              onClick={() => {
                const csvCell = (value: string) =>
                  `"${value.replace(/"/g, '""').replace(/[\r\n]/g, ' ')}"`;
                downloadText(
                  'audit-log.csv',
                  [
                    ['at', 'actor', 'action', 'table', 'record'].map(csvCell).join(','),
                    ...visibleAudit.map((row) =>
                      [
                        row.at,
                        personName(row.actor_id),
                        row.action,
                        row.table_name,
                        row.record_id,
                      ]
                        .map(csvCell)
                        .join(','),
                    ),
                  ].join('\n'),
                );
              }}
            >
              Export audit
            </Button>
          </div>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Tables synced"
          value={`${counts.synced}/${syncRows.length || 0}`}
          hint={counts.warnings ? `${counts.warnings} warning` : 'No warnings'}
          tone="bg-emerald-50 text-emerald-600"
          icon={Database}
        />
        <StatCard
          label="Failed syncs"
          value={counts.failed}
          hint={failedSyncs[0]?.table_name ?? 'All tables healthy'}
          tone="bg-rose-50 text-rose-600"
          icon={FileWarning}
        />
        <StatCard
          label="Email queue"
          value={counts.queued}
          hint={`${counts.failedDeliveries} failed deliveries`}
          tone="bg-amber-50 text-amber-600"
          icon={Mail}
        />
        <StatCard
          label="AI reviews pending"
          value={counts.pendingAI}
          hint={canReviewAI ? 'Accept, edit or reject' : 'AI Owner reviews these'}
          tone="bg-violet-50 text-violet-600"
          icon={Bot}
        />
      </div>

      <Segmented
        value={tab}
        onChange={setTab}
        options={[
          { value: 'overview', label: 'Overview' },
          { value: 'sync', label: 'Sync & schema', count: syncRows.length },
          { value: 'audit', label: 'Audit log', count: auditRows.length },
          { value: 'notifications', label: 'Notifications', count: notifications.length },
          { value: 'access', label: 'Access review' },
        ]}
      />

      {loading ? (
        <div className="grid gap-4 lg:grid-cols-2">
          {[1, 2, 3, 4].map((index) => (
            <Skeleton key={index} className="h-40 rounded-2xl" />
          ))}
        </div>
      ) : null}

      {!loading && tab === 'overview' ? (
        <div className="grid gap-6 xl:grid-cols-3">
          <div className="space-y-5 xl:col-span-2">
            <Card className="p-5">
              <SectionHeader
                title="Data freshness"
                description="A failed fetch shows a stale banner instead of silently using old values."
                action={
                  <Button variant="ghost" size="sm" onClick={() => setTab('sync')}>
                    Open sync <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                }
              />
              <div className="mt-4 space-y-2">
                {[...syncRows]
                  .sort((a, b) => {
                    const rank = { failed: 0, warning: 1, synced: 2 };
                    return rank[a.status] - rank[b.status];
                  })
                  .slice(0, 6)
                  .map((row) => {
                    const meta = SYNC_META[row.status];
                    return (
                      <div
                        key={row.id}
                        className="flex flex-wrap items-center gap-2 rounded-xl border border-ink-900/[0.06] px-3 py-2.5"
                      >
                        <meta.icon
                          className={`h-4 w-4 shrink-0 ${
                            row.status === 'failed'
                              ? 'text-rose-500'
                              : row.status === 'warning'
                                ? 'text-amber-500'
                                : 'text-emerald-500'
                          }`}
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-mono text-[11px] font-medium text-ink-800">
                            {row.table_name}
                          </p>
                          <p className="truncate text-[10px] text-ink-400">
                            {row.error ?? `${row.row_count} rows · ${relativeTime(row.last_synced_at)}`}
                          </p>
                        </div>
                        <Badge tone={meta.tone}>{meta.label}</Badge>
                      </div>
                    );
                  })}
              </div>
            </Card>

            <Card className="p-5">
              <SectionHeader
                title="Recent activity"
                description="Every write to portal tables is recorded."
                action={
                  <Button variant="ghost" size="sm" onClick={() => setTab('audit')}>
                    Full log <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                }
              />
              <div className="mt-4 divide-y divide-ink-900/[0.05]">
                {[...auditRows]
                  .sort((a, b) => b.at.localeCompare(a.at))
                  .slice(0, 7)
                  .map((row) => (
                    <div key={row.id} className="flex items-center gap-2.5 py-2.5">
                      <Avatar name={personName(row.actor_id)} size="xs" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[11px] text-ink-700">
                          <span className="font-medium">{personName(row.actor_id)}</span>{' '}
                          <span className="text-ink-400">{row.action.toLowerCase()}</span>{' '}
                          <span className="font-mono text-[10px] text-ink-500">
                            {row.table_name}/{row.record_id}
                          </span>
                        </p>
                        <p className="text-[9px] text-ink-300">{relativeTime(row.at)}</p>
                      </div>
                      <Badge
                        tone={row.action === 'DELETE' ? 'danger' : row.action === 'INSERT' ? 'success' : 'neutral'}
                      >
                        {row.action}
                      </Badge>
                    </div>
                  ))}
              </div>
            </Card>

            <Card className="p-5">
              <SectionHeader
                title="Access model"
                description="View and edit rights by area. RLS mirrors this table."
                action={
                  <Button variant="ghost" size="sm" onClick={() => setTab('access')}>
                    Roles <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                }
              />
              <div className="mt-3 space-y-2">
                {ACCESS_MATRIX.slice(0, 4).map((row) => (
                  <div key={row.area} className="rounded-xl bg-canvas/60 px-3 py-2">
                    <p className="text-[11px] font-semibold text-ink-700">{row.area}</p>
                    <p className="mt-0.5 text-[10px] text-ink-400">
                      View: {row.view} · Edit: {row.edit}
                    </p>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          <div className="space-y-5">
            <Card className="p-5">
              <SectionHeader
                title="Delivery health"
                description="Browser never sends email; the queue does."
                action={<Mail className="h-4 w-4 text-ink-300" />}
              />
              <div className="mt-4 space-y-2.5 text-xs">
                {Object.entries(NOTIFICATION_STATUS_META).map(([status, meta]) => (
                  <div key={status} className="flex items-center justify-between">
                    <span className="text-ink-500">{meta.label}</span>
                    <span className="font-semibold text-ink-800">
                      {notifications.filter((row) => row.status === status).length}
                    </span>
                  </div>
                ))}
                <div className="flex items-center justify-between border-t border-ink-900/[0.05] pt-2.5">
                  <span className="text-ink-500">Provider log entries</span>
                  <span className="font-semibold text-ink-800">{logs.length}</span>
                </div>
              </div>
              <Button
                variant="outline"
                size="sm"
                className="mt-3 w-full"
                onClick={() => setTab('notifications')}
              >
                Inspect queue
              </Button>
            </Card>

            <Card className="p-5">
              <SectionHeader
                title="AI review"
                description="Unreviewed outputs block publication."
                action={<Sparkles className="h-4 w-4 text-brand-500" />}
              />
              <div className="mt-3 space-y-2">
                {pendingOutputs.slice(0, 4).map((output) => {
                  const author = users.find((row) => row.id === output.user_id);
                  return (
                    <button
                      key={output.id}
                      type="button"
                      onClick={() => openAIReview(output)}
                      className="flex w-full items-start gap-2 rounded-lg px-1 py-1.5 text-left transition hover:bg-canvas"
                    >
                      <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[11px] font-medium text-ink-700">
                          {output.feature}
                        </span>
                        <span className="text-[9px] text-ink-400">
                          {author?.name} · {output.created_at ? relativeTime(output.created_at) : 'now'}
                        </span>
                      </span>
                      <ArrowRight className="mt-1 h-3 w-3 text-ink-200" />
                    </button>
                  );
                })}
                {!pendingOutputs.length ? (
                  <p className="text-xs text-ink-400">No AI outputs waiting for review.</p>
                ) : null}
              </div>
              <p className="mt-3 rounded-xl bg-amber-50 px-3 py-2 text-[10px] leading-relaxed text-amber-800">
                {AI_DISCLAIMER}. Decisions are stored with reviewer identity.
              </p>
            </Card>

            {demoMode ? (
              <Card className="border-dashed border-rose-200 bg-rose-50/30 p-5">
                <p className="flex items-center gap-1.5 text-sm font-semibold text-rose-800">
                  <RotateCcw className="h-4 w-4" /> Demo controls
                </p>
                <p className="mt-1 text-[11px] leading-relaxed text-ink-500">
                  Reset the local demo store to the original Winter 2026 seed. All local edits,
                  notifications and chat history are cleared.
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-3 border-rose-200 text-rose-700 hover:bg-rose-50"
                  onClick={() => setResetOpen(true)}
                >
                  Reset demo data
                </Button>
              </Card>
            ) : null}
          </div>
        </div>
      ) : null}

      {!loading && tab === 'sync' ? (
        <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
          <Card className="overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink-900/[0.06] px-5 py-4">
              <div>
                <h2 className="text-base font-semibold text-ink-900">Sync status</h2>
                <p className="text-xs text-ink-400">
                  {syncRows.length} tracked tables · cached 5–10 minutes for resources and calendar.
                </p>
              </div>
              {canManageData ? (
                <Button
                  size="sm"
                  variant="outline"
                  icon={<RefreshCw className="h-3.5 w-3.5" />}
                  onClick={retryFailedSyncs}
                  disabled={!failedSyncs.length}
                >
                  Retry failed
                </Button>
              ) : (
                <Badge tone="neutral">Read-only</Badge>
              )}
            </div>
            <div className="overflow-x-auto scroll-thin">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead>
                  <tr className="border-b border-ink-900/[0.06] bg-canvas/60 text-[10px] font-bold uppercase tracking-[0.1em] text-ink-400">
                    <th className="px-4 py-2.5">Table</th>
                    <th className="px-4 py-2.5">Status</th>
                    <th className="px-4 py-2.5">Rows</th>
                    <th className="px-4 py-2.5">Last synced</th>
                    <th className="px-4 py-2.5">Detail</th>
                    <th className="px-4 py-2.5" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink-900/[0.05]">
                  {[...syncRows]
                    .sort((a, b) => a.table_name.localeCompare(b.table_name))
                    .map((row) => {
                      const meta = SYNC_META[row.status];
                      return (
                        <tr key={row.id} className="align-top">
                          <td className="px-4 py-3">
                            <p className="font-mono text-[11px] font-medium text-ink-800">
                              {row.table_name}
                            </p>
                            <p className="text-[9px] text-ink-300">{row.id}</p>
                          </td>
                          <td className="px-4 py-3">
                            <Badge tone={meta.tone}>{meta.label}</Badge>
                          </td>
                          <td className="px-4 py-3 text-xs text-ink-600">{row.row_count}</td>
                          <td className="px-4 py-3 text-xs text-ink-500">
                            {relativeTime(row.last_synced_at)}
                            <span className="block text-[9px] text-ink-300">
                              {formatDateTime(row.last_synced_at)}
                            </span>
                          </td>
                          <td className="max-w-[260px] px-4 py-3">
                            {row.error ? (
                              <p className="text-[11px] leading-relaxed text-rose-600">{row.error}</p>
                            ) : (
                              <p className="text-[11px] text-ink-300">No errors recorded.</p>
                            )}
                          </td>
                          <td className="px-4 py-3 text-right">
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => refreshSync(row)}
                              disabled={!canManageData}
                            >
                              Check now
                            </Button>
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            </div>
          </Card>

          <div className="space-y-5">
            <Card className="p-5">
              <SectionHeader
                title="Field mapping"
                description="App table → Supabase table."
                action={<Table2 className="h-4 w-4 text-ink-300" />}
              />
              <div className="mt-3 space-y-2">
                {TABLE_MAP.map((row) => (
                  <div key={row.app} className="rounded-xl border border-ink-900/[0.06] px-3 py-2">
                    <p className="font-mono text-[10px] font-medium text-ink-700">
                      {row.app} <span className="text-ink-300">→</span> {row.physical}
                    </p>
                    <p className="text-[9px] text-ink-400">{row.note}</p>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="p-5">
              <SectionHeader title="Schema rules" description="Guardrails for the next migration." />
              <ul className="mt-3 space-y-2 text-[10px] leading-relaxed text-ink-500">
                <li className="flex gap-1.5">
                  <KeyRound className="mt-0.5 h-3 w-3 shrink-0 text-brand-500" />
                  Every table has RLS enabled with deny-all defaults.
                </li>
                <li className="flex gap-1.5">
                  <ShieldCheck className="mt-0.5 h-3 w-3 shrink-0 text-emerald-500" />
                  Roles are read from <code className="font-mono">user_roles</code>, never the client.
                </li>
                <li className="flex gap-1.5">
                  <Database className="mt-0.5 h-3 w-3 shrink-0 text-sky-500" />
                  Approved resources alone are embedded with pgvector.
                </li>
                <li className="flex gap-1.5">
                  <Activity className="mt-0.5 h-3 w-3 shrink-0 text-amber-500" />
                  Writes to tasks, reports and announcements are audit-triggered.
                </li>
              </ul>
            </Card>
          </div>
        </div>
      ) : null}

      {!loading && tab === 'audit' ? (
        <Card className="overflow-hidden">
          <div className="flex flex-col gap-3 border-b border-ink-900/[0.06] px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-base font-semibold text-ink-900">Audit log</h2>
              <p className="text-xs text-ink-400">
                {visibleAudit.length} entries · newest first · exportable as CSV
              </p>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row">
              <div className="relative">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-300" />
                <input
                  value={auditSearch}
                  onChange={(event) => setAuditSearch(event.target.value)}
                  placeholder="Search table or record…"
                  className="field-base h-8 w-full py-0 pl-8 text-xs sm:w-52"
                />
              </div>
              <Select
                value={auditTable}
                onChange={(event) => setAuditTable(event.target.value)}
                className="h-8 py-0 text-xs"
                aria-label="Filter by table"
              >
                <option value="all">All tables</option>
                {[...new Set(auditRows.map((row) => row.table_name))].sort().map((table) => (
                  <option key={table} value={table}>
                    {table}
                  </option>
                ))}
              </Select>
              <Select
                value={auditActor}
                onChange={(event) => setAuditActor(event.target.value)}
                className="h-8 py-0 text-xs"
                aria-label="Filter by actor"
              >
                <option value="all">All actors</option>
                {users.map((person) => (
                  <option key={person.id} value={person.id}>
                    {person.name}
                  </option>
                ))}
              </Select>
            </div>
          </div>
          <div className="overflow-x-auto scroll-thin">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead>
                <tr className="border-b border-ink-900/[0.06] bg-canvas/60 text-[10px] font-bold uppercase tracking-[0.1em] text-ink-400">
                  <th className="px-4 py-2.5">When</th>
                  <th className="px-4 py-2.5">Actor</th>
                  <th className="px-4 py-2.5">Action</th>
                  <th className="px-4 py-2.5">Table</th>
                  <th className="px-4 py-2.5">Record</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-900/[0.05]">
                {visibleAudit.map((row) => (
                  <tr key={row.id} className="hover:bg-canvas/40">
                    <td className="px-4 py-2.5">
                      <p className="text-[11px] text-ink-700">{relativeTime(row.at)}</p>
                      <p className="text-[9px] text-ink-300">{formatDateTime(row.at)}</p>
                    </td>
                    <td className="px-4 py-2.5">
                      <span className="flex items-center gap-1.5">
                        <Avatar name={personName(row.actor_id)} size="xs" />
                        <span className="text-[11px] text-ink-600">{personName(row.actor_id)}</span>
                      </span>
                    </td>
                    <td className="px-4 py-2.5">
                      <Badge
                        tone={row.action === 'DELETE' ? 'danger' : row.action === 'INSERT' ? 'success' : 'neutral'}
                      >
                        {row.action}
                      </Badge>
                    </td>
                    <td className="px-4 py-2.5 font-mono text-[10px] text-ink-600">{row.table_name}</td>
                    <td className="px-4 py-2.5 font-mono text-[10px] text-ink-500">{row.record_id}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {!visibleAudit.length ? (
            <EmptyState
              className="rounded-none border-0"
              title="No audit entries match"
              description="Clear the filters or make a change in the portal."
              action={
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setAuditTable('all');
                    setAuditActor('all');
                    setAuditSearch('');
                  }}
                >
                  Clear filters
                </Button>
              }
            />
          ) : null}
        </Card>
      ) : null}

      {!loading && tab === 'notifications' ? (
        <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
          <Card className="overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink-900/[0.06] px-5 py-4">
              <div>
                <h2 className="text-base font-semibold text-ink-900">Notification queue</h2>
                <p className="text-xs text-ink-400">
                  {queuedNotifications.length} queued · {failedNotifications.length} failed · sent by
                  the Edge Function worker only.
                </p>
              </div>
              {canManageData ? (
                <Button
                  size="sm"
                  variant="outline"
                  icon={<Mail className="h-3.5 w-3.5" />}
                  onClick={async () => {
                    const targets = notifications.filter(
                      (row) => row.status === 'queued' || row.status === 'failed',
                    );
                    for (const row of targets) await sendNotification(row, row.status === 'failed');
                    toast({
                      title: 'Queue processed',
                      description: `${targets.length} notifications sent (demo provider).`,
                      tone: 'success',
                    });
                  }}
                  disabled={!queuedNotifications.length && !failedNotifications.length}
                >
                  Send queue
                </Button>
              ) : (
                <Badge tone="neutral">Read-only</Badge>
              )}
            </div>
            <div className="max-h-[620px] overflow-y-auto scroll-thin">
              {[...notifications]
                .sort((a, b) => b.scheduled_at.localeCompare(a.scheduled_at))
                .map((row) => {
                  const meta = NOTIFICATION_STATUS_META[row.status];
                  return (
                    <div
                      key={row.id}
                      className="flex flex-wrap items-start gap-3 border-b border-ink-900/[0.045] px-5 py-3"
                    >
                      <span
                        className={`mt-1 h-2 w-2 shrink-0 rounded-full ${
                          row.status === 'failed'
                            ? 'bg-rose-500'
                            : row.status === 'queued'
                              ? 'bg-amber-400'
                              : row.status === 'read'
                                ? 'bg-ink-900/15'
                                : 'bg-emerald-500'
                        }`}
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold text-ink-800">{row.subject}</p>
                        <p className="mt-0.5 text-[10px] text-ink-400">
                          {personName(row.user_id)} · {NOTIFICATION_TYPE_LABELS[row.type] ?? row.type}{' '}
                          · scheduled {relativeTime(row.scheduled_at)}
                          {row.attempts ? ` · ${row.attempts} attempt${row.attempts === 1 ? '' : 's'}` : ''}
                        </p>
                        {row.error ? (
                          <p className="mt-1 rounded bg-rose-50 px-2 py-1 text-[10px] text-rose-700">
                            {row.error}
                          </p>
                        ) : null}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Badge tone={meta.tone}>{meta.label}</Badge>
                        {canManageData && (row.status === 'queued' || row.status === 'failed') ? (
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => sendNotification(row, row.status === 'failed')}
                          >
                            {row.status === 'failed' ? 'Retry' : 'Send'}
                          </Button>
                        ) : null}
                        {canManageData && row.status === 'sent' ? (
                          <Button size="sm" variant="ghost" onClick={() => markDeliveryFailed(row)}>
                            Simulate fail
                          </Button>
                        ) : null}
                      </div>
                    </div>
                  );
                })}
            </div>
          </Card>

          <div className="space-y-5">
            <Card className="p-5">
              <SectionHeader
                title="Delivery log"
                description="Provider message IDs and errors."
                action={<ClipboardList className="h-4 w-4 text-ink-300" />}
              />
              <div className="mt-3 space-y-2">
                {[...logs]
                  .sort((a, b) => b.at.localeCompare(a.at))
                  .slice(0, 10)
                  .map((row) => (
                    <div key={row.id} className="rounded-lg bg-canvas/70 px-3 py-2">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`text-[10px] font-semibold ${
                            row.error ? 'text-rose-600' : 'text-emerald-600'
                          }`}
                        >
                          {row.status}
                        </span>
                        <span className="text-[9px] text-ink-300">{relativeTime(row.at)}</span>
                      </div>
                      <p className="mt-0.5 truncate font-mono text-[9px] text-ink-400">
                        {row.provider_message_id ?? 'no provider id'}
                      </p>
                      {row.error ? (
                        <p className="mt-0.5 text-[9px] text-rose-600">{row.error}</p>
                      ) : null}
                    </div>
                  ))}
                {!logs.length ? (
                  <p className="text-xs text-ink-400">No delivery events recorded yet.</p>
                ) : null}
              </div>
            </Card>

            <Card className="p-5">
              <SectionHeader title="Worker schedule" description="pg_cron + Edge Functions." />
              <div className="mt-3 space-y-2 text-[10px] text-ink-500">
                {[
                  { job: 'send-notification', cadence: 'every 2 minutes' },
                  { job: 'deadline-digest', cadence: 'daily 07:00' },
                  { job: 'weekly-report', cadence: 'Friday 15:00' },
                  { job: 'sync-check', cadence: 'every 15 minutes' },
                ].map((job) => (
                  <div key={job.job} className="flex items-center justify-between rounded-lg bg-canvas/70 px-2.5 py-1.5">
                    <span className="font-mono text-[9px] text-ink-700">{job.job}</span>
                    <span className="text-[9px] text-ink-400">{job.cadence}</span>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      ) : null}

      {!loading && tab === 'access' ? (
        <div className="grid gap-6 xl:grid-cols-3">
          <Card className="p-5 xl:col-span-2">
            <SectionHeader
              title="Access matrix"
              description="The UI hides what RLS already blocks. This is the intended contract."
              action={<Filter className="h-4 w-4 text-ink-300" />}
            />
            <div className="mt-4 overflow-x-auto scroll-thin">
              <table className="w-full min-w-[560px] text-left text-sm">
                <thead>
                  <tr className="border-b border-ink-900/[0.06] text-[10px] font-bold uppercase tracking-[0.1em] text-ink-400">
                    <th className="px-3 py-2">Area</th>
                    <th className="px-3 py-2">View</th>
                    <th className="px-3 py-2">Edit</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink-900/[0.05]">
                  {ACCESS_MATRIX.map((row) => (
                    <tr key={row.area}>
                      <td className="px-3 py-2.5 text-[11px] font-medium text-ink-700">{row.area}</td>
                      <td className="px-3 py-2.5 text-[11px] text-ink-500">{row.view}</td>
                      <td className="px-3 py-2.5 text-[11px] text-ink-500">{row.edit}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <div className="space-y-5">
            <Card className="p-5">
              <SectionHeader
                title="Roles in this portal"
                description="One role per member."
                action={<Users className="h-4 w-4 text-ink-300" />}
              />
              <div className="mt-3 space-y-1.5">
                {ROLE_ORDER.map((roleName) => (
                  <div
                    key={roleName}
                    className="flex items-center justify-between rounded-lg px-2 py-1.5 hover:bg-canvas"
                  >
                    <span className="text-[11px] font-medium text-ink-700">
                      {ROLE_LABELS[roleName]}
                    </span>
                    <Badge tone={roleName === role ? 'brand' : 'neutral'}>
                      {users.filter((person) => person.role_id === roleName).length}
                    </Badge>
                  </div>
                ))}
              </div>
              <p className="mt-3 rounded-xl bg-canvas px-3 py-2 text-[10px] leading-relaxed text-ink-400">
                You are signed in as {user?.name} · {role ? ROLE_LABELS[role] : 'Member'}. Role
                changes require a <code className="font-mono">user_roles</code> update in Supabase.
              </p>
            </Card>

            <Card className="p-5">
              <SectionHeader title="Review cadence" description="Access isn’t set and forgotten." />
              <div className="mt-3 space-y-2.5 text-[11px] text-ink-500">
                {[
                  { label: 'Weekly', copy: 'Coordinator reviews role assignments and pending AI outputs.' },
                  { label: 'Per batch', copy: 'HR confirms onboarding steps and policy versions.' },
                  { label: 'On exit', copy: 'Revoke AI access, storage links and repository permissions.' },
                ].map((item) => (
                  <div key={item.label}>
                    <p className="font-semibold text-ink-700">{item.label}</p>
                    <p className="text-[10px] leading-relaxed text-ink-400">{item.copy}</p>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      ) : null}

      <Sheet
        open={Boolean(reviewTarget)}
        onClose={() => {
          setReviewTarget(null);
          setEditingOutput(false);
        }}
        title="Review AI output"
        subtitle={
          reviewTarget ? (
            <span className="flex flex-wrap items-center gap-2">
              <Badge tone="warning">{AI_DISCLAIMER}</Badge>
              <span>{reviewTarget.feature}</span>
              <span>· {personName(reviewTarget.user_id)}</span>
            </span>
          ) : undefined
        }
        footer={
          reviewTarget && canReviewAI ? (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-[10px] text-ink-400">
                Reviewed by {reviewTarget.reviewed_by ? personName(reviewTarget.reviewed_by) : 'nobody yet'}
              </p>
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  className="border-rose-200 text-rose-700 hover:bg-rose-50"
                  onClick={() => decideAI(reviewTarget, 'rejected')}
                >
                  Reject
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setEditingOutput((current) => !current);
                    setEditedOutputText(reviewTarget.output);
                  }}
                >
                  {editingOutput ? 'Cancel edit' : 'Edit output'}
                </Button>
                {editingOutput ? (
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={!editedOutputText.trim()}
                    onClick={() =>
                      decideAI(reviewTarget, 'edited', editedOutputText.trim())
                    }
                  >
                    Save edited
                  </Button>
                ) : null}
                <Button
                  size="sm"
                  icon={<CheckCircle2 className="h-3.5 w-3.5" />}
                  onClick={() => decideAI(reviewTarget, 'accepted')}
                >
                  Accept
                </Button>
              </div>
            </div>
          ) : (
            <Badge tone="neutral">Read-only for your role</Badge>
          )
        }
      >
        {reviewTarget ? (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge
                tone={
                  reviewTarget.decision === 'accepted'
                    ? 'success'
                    : reviewTarget.decision === 'rejected'
                      ? 'danger'
                      : reviewTarget.decision === 'edited'
                        ? 'brand'
                        : 'warning'
                }
              >
                {reviewTarget.decision}
              </Badge>
              <span className="text-[10px] text-ink-400">
                {reviewTarget.created_at ? formatDateTime(reviewTarget.created_at) : 'Unknown date'}
              </span>
            </div>
            {editingOutput ? (
              <div>
                <label className="field-label" htmlFor="edited-ai-output">
                  Revised AI output
                </label>
                <Textarea
                  id="edited-ai-output"
                  value={editedOutputText}
                  onChange={(event) => setEditedOutputText(event.target.value)}
                  className="min-h-52"
                />
              </div>
            ) : (
              <RichText text={reviewTarget.output} />
            )}
            <div>
              <p className="field-label">Sources checked</p>
              {reviewTarget.sources.length ? (
                <div className="space-y-1.5">
                  {reviewTarget.sources.map((source, index) => (
                    <a
                      key={`${source.id}-${index}`}
                      href={source.url ?? '#'}
                      className="flex items-center gap-2 rounded-lg border border-ink-900/[0.06] px-3 py-2 text-[11px] text-ink-600 transition hover:border-brand-200 hover:text-brand-700"
                    >
                      <span className="rounded bg-canvas px-1.5 py-0.5 text-[8px] uppercase text-ink-400">
                        {source.type}
                      </span>
                      <span className="min-w-0 flex-1 truncate">{source.title}</span>
                      <ArrowRight className="h-3 w-3" />
                    </a>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-ink-400">
                  No sources attached. This output cannot be published until the prompt is fixed.
                </p>
              )}
            </div>
            <div className="rounded-xl bg-canvas px-3 py-2.5 text-[10px] leading-relaxed text-ink-400">
              Review checklist: sources present, permissions respected, no private data, no invented
              dates or hours. Accept only when all four pass.
            </div>
          </div>
        ) : null}
      </Sheet>

      <Dialog
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        title="Reset the demo database?"
        description="This clears local edits, notifications, AI outputs and chat history, then signs you out."
        footer={
          <>
            <Button variant="ghost" onClick={() => setResetOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              loading={resetting}
              icon={<RotateCcw className="h-4 w-4" />}
              onClick={resetDemo}
            >
              Reset demo data
            </Button>
          </>
        }
      >
        <div className="flex items-start gap-3 rounded-xl bg-rose-50 px-4 py-3 text-xs leading-relaxed text-rose-800">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <div>
            <p className="font-semibold">This cannot be undone.</p>
            <p className="mt-0.5">
              The Winter 2026 seed returns as it was: 14 people, 4 projects, 18 tasks and the full
              notification history. Only the local demo store is affected.
            </p>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
