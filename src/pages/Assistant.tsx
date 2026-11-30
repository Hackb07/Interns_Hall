import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowUpRight,
  Bot,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  CornerDownLeft,
  ExternalLink,
  Flag,
  MessageSquare,
  RotateCcw,
  Send,
  ShieldCheck,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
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
  RichText,
  SectionHeader,
  Textarea,
} from '@/components/ui';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { useTable, useTableActions } from '@/hooks/useData';
import { AI_DISCLAIMER, BATCH } from '@/lib/constants';
import { can } from '@/lib/permissions';
import { store } from '@/lib/store';
import { daysUntil, formatDate, isOverdue, nowIso, relativeTime } from '@/lib/utils';
import {
  ROLE_LABELS,
  type AIDecision,
  type AISource,
  type AIOutput,
} from '@/types/db';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  sources?: AISource[];
  outputId?: string;
  feature?: string;
  decision?: AIDecision;
}

const SUGGESTIONS = [
  {
    group: 'Onboarding',
    icon: ClipboardCheck,
    prompts: [
      'What onboarding steps are still open for me?',
      'Where is the local development setup guide?',
      'What does the AI use policy allow me to paste?',
    ],
  },
  {
    group: 'Deadlines & delivery',
    icon: AlertTriangle,
    prompts: [
      'List at-risk tasks with ID, owner, due date and reason',
      'What is due this week?',
      'Break down the Atlas project into task cards',
    ],
  },
  {
    group: 'Reports & notes',
    icon: MessageSquare,
    prompts: [
      'Draft my weekly status report',
      'Summarise my week ahead in five lines',
      'What should I ask my mentor at our 1:1?',
    ],
  },
];

const FEATURE_LABELS: Record<string, string> = {
  'knowledge-search': 'Knowledge search',
  'weekly-report': 'Report drafter',
  'deadline-risk': 'Deadline risk',
  'task-breakdown': 'Task breakdown',
  'weekly-digest': 'Week ahead digest',
  onboarding: 'Onboarding guide',
  'meeting-summary': 'Meeting summariser',
};

const DECISION_META: Record<AIDecision, { label: string }> = {
  pending: { label: 'Needs review' },
  accepted: { label: 'Accepted' },
  edited: { label: 'Edited & used' },
  rejected: { label: 'Rejected' },
};

function featureLabel(feature?: string) {
  if (!feature) return 'Assistant';
  return FEATURE_LABELS[feature] ?? feature;
}

function sourceIcon(type: AISource['type']) {
  switch (type) {
    case 'resource':
      return 'Resource';
    case 'faq':
      return 'FAQ';
    case 'policy':
      return 'Policy';
    case 'task':
      return 'Task';
    case 'project':
      return 'Project';
    case 'event':
      return 'Event';
    default:
      return 'Source';
  }
}

export function AssistantPage() {
  const { user, role, userId } = useAuth();
  const { toast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const tasksQuery = useTable('tasks');
  const projectsQuery = useTable('projects');
  const usersQuery = useTable('users');
  const eventsQuery = useTable('events');
  const aiOutputsQuery = useTable('ai_outputs');
  const aiActions = useTableActions('ai_outputs');
  const notificationActions = useTableActions('notifications');

  const tasks = tasksQuery.data ?? [];
  const projects = projectsQuery.data ?? [];
  const users = usersQuery.data ?? [];
  const events = eventsQuery.data ?? [];
  const aiOutputs = aiOutputsQuery.data ?? [];

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [question, setQuestion] = useState('');
  const [asking, setAsking] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportTarget, setReportTarget] = useState<ChatMessage | null>(null);
  const [reportReason, setReportReason] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);
  const askedRef = useRef<string | null>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const isReviewer = can(role, 'manage_ai');
  const roleLabel = role ? ROLE_LABELS[role] : 'Member';

  const visibleOutputs = useMemo(
    () =>
      [...aiOutputs]
        .filter((output) => isReviewer || output.user_id === userId)
        .sort((a, b) => (b.created_at ?? '').localeCompare(a.created_at ?? ''))
        .slice(0, 10),
    [aiOutputs, isReviewer, userId],
  );

  const risks = useMemo(
    () =>
      tasks
        .filter((task) => {
          if (task.status === 'Done') return false;
          if (role === 'intern' && task.assignee_id !== userId) return false;
          return task.status === 'Blocked' || daysUntil(task.due_date) <= 7;
        })
        .sort((a, b) => a.due_date.localeCompare(b.due_date))
        .slice(0, 4),
    [role, tasks, userId],
  );

  const nextEvent = useMemo(
    () =>
      [...events]
        .filter((event) => new Date(event.start_at) >= new Date())
        .sort((a, b) => a.start_at.localeCompare(b.start_at))[0],
    [events],
  );

  const pendingOutputs = aiOutputs.filter((output) => output.decision === 'pending');

  const ask = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || asking || !user) return;
    const userMessage: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };
    setMessages((current) => [...current, userMessage]);
    setQuestion('');
    setAsking(true);
    try {
      const answer = await store.askAI({
        question: trimmed,
        userId: user.id,
        feature: 'knowledge-search',
      });
      setMessages((current) => [
        ...current,
        {
          id: answer.outputId,
          role: 'assistant',
          text: answer.answer,
          sources: answer.sources,
          outputId: answer.outputId,
          feature: answer.feature,
          decision: 'pending',
        },
      ]);
    } catch (error) {
      setMessages((current) => [
        ...current,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          text:
            error instanceof Error
              ? `I could not answer that: ${error.message}`
              : 'I could not reach the assistant. Try again in a moment.',
        },
      ]);
    } finally {
      setAsking(false);
    }
  };

  useEffect(() => {
    const q = searchParams.get('q');
    if (!q) return;
    if (askedRef.current === q) return;
    askedRef.current = q;
    void ask(q);
    const next = new URLSearchParams(searchParams);
    next.delete('q');
    setSearchParams(next, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!scrollRef.current) return;
    scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, asking]);

  const decide = async (message: ChatMessage, decision: AIDecision) => {
    if (!message.outputId) return;
    await aiActions.update(message.outputId, {
      decision,
      reviewed_by: userId,
    });
    setMessages((current) =>
      current.map((row) => (row.id === message.id ? { ...row, decision } : row)),
    );
    toast({
      title: decision === 'accepted' ? 'Output accepted' : 'Output rejected',
      description: 'The decision is recorded against this AI output.',
      tone: decision === 'accepted' ? 'success' : 'warning',
    });
  };

  const openReport = (message: ChatMessage) => {
    setReportTarget(message);
    setReportReason('');
    setReportOpen(true);
  };

  const submitReport = async () => {
    if (!reportReason.trim()) return;
    const aiOwner = users.find((person) => person.role_id === 'ai_owner');
    try {
      if (reportTarget?.outputId) {
        await aiActions.update(reportTarget.outputId, {
          decision: 'rejected',
          reviewed_by: userId,
        });
        setMessages((current) =>
          current.map((row) =>
            row.id === reportTarget.id ? { ...row, decision: 'rejected' } : row,
          ),
        );
      }
      await notificationActions.insert({
        user_id: aiOwner?.id ?? reportTarget?.outputId ?? '',
        type: 'ai_report_ready',
        subject: `AI answer reported: ${featureLabel(reportTarget?.feature)}`,
        body_html: `<p>${reportReason.trim()}</p><p>Reported by ${user?.name ?? 'a portal member'}.</p>`,
        payload: { href: '/ai', output_id: reportTarget?.outputId ?? '' },
        status: 'queued',
        scheduled_at: nowIso(),
        sent_at: null,
        attempts: 0,
        error: null,
      });
      toast({
        title: 'Report sent to the AI Owner',
        description: 'Thank you — the source or prompt will be reviewed.',
        tone: 'success',
      });
      setReportOpen(false);
      setReportTarget(null);
      setReportReason('');
    } catch (error) {
      toast({
        title: 'Could not send the report',
        description: error instanceof Error ? error.message : 'Try again.',
        tone: 'error',
      });
    }
  };

  const reuseOutput = (output: AIOutput) => {
    setMessages((current) => [
      ...current,
      {
        id: `hist-${output.id}`,
        role: 'assistant',
        text: output.output,
        sources: output.sources,
        outputId: output.id,
        feature: output.feature,
        decision: output.decision,
      },
    ]);
  };

  const clear = () => {
    setMessages([]);
    askedRef.current = null;
    inputRef.current?.focus();
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="AI Assistant"
        title="Grounded answers, clearly labelled"
        description="Ask about approved docs, your deadlines and your reports. Every answer cites portal sources and stays advisory until a human reviews it."
        actions={
          <div className="flex items-center gap-2">
            <Button variant="outline" icon={<RotateCcw className="h-4 w-4" />} onClick={clear}>
              New chat
            </Button>
            <Button
              icon={<Sparkles className="h-4 w-4" />}
              onClick={() => inputRef.current?.focus()}
            >
              Ask a question
            </Button>
          </div>
        }
      />

      <Card className="flex flex-col gap-3 border-amber-200 bg-amber-50 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
            <ShieldCheck className="h-4 w-4" />
          </span>
          <div>
            <p className="text-sm font-semibold text-ink-900">{AI_DISCLAIMER}</p>
            <p className="text-xs leading-relaxed text-ink-500">
              Outputs are advisory. A human owns assignment, priority, evaluation and publication.
              Never paste secrets, credentials or private feedback into a prompt.
            </p>
          </div>
        </div>
        <Badge tone="warning">
          <User2 className="h-3 w-3" /> Your view: {roleLabel}
        </Badge>
      </Card>

      <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
        <Card className="flex min-h-[640px] flex-col overflow-hidden">
          <div className="flex items-center justify-between border-b border-ink-900/[0.06] px-5 py-3.5">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#5551ff] text-white">
                <Bot className="h-4 w-4" />
              </span>
              <div>
                <p className="text-sm font-semibold text-ink-900">Portal assistant</p>
                <p className="text-[10px] text-ink-400">
                  Reads approved sources · {BATCH.name}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="flex items-center gap-1 text-[10px] text-emerald-600">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Grounded
              </span>
              <Badge tone="neutral">v1 · reviewed prompts</Badge>
            </div>
          </div>

          <div ref={scrollRef} className="flex-1 overflow-y-auto px-5 py-5 scroll-thin">
            {!messages.length && !asking ? (
              <div className="mx-auto max-w-lg py-6">
                <div className="flex flex-col items-center text-center">
                  <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#5551ff] text-white">
                    <Sparkles className="h-6 w-6" />
                  </span>
                  <p className="mt-4 display-title text-2xl text-ink-900">
                    What do you need to know?
                  </p>
                  <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-ink-500">
                    I answer from approved resources, FAQs and policies, plus the tasks and events
                    your role can already see. If it is not in the portal, I will say so.
                  </p>
                </div>

                <div className="mt-7 space-y-4">
                  {SUGGESTIONS.map((group) => (
                    <div key={group.group}>
                      <p className="mb-1.5 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-ink-400">
                        <group.icon className="h-3 w-3" /> {group.group}
                      </p>
                      <div className="space-y-1.5">
                        {group.prompts.map((prompt) => (
                          <button
                            key={prompt}
                            type="button"
                            onClick={() => ask(prompt)}
                            className="flex w-full items-center gap-2 rounded-xl border border-ink-900/[0.06] bg-white px-3 py-2 text-left text-xs text-ink-600 transition hover:border-brand-200 hover:bg-brand-50/40 hover:text-brand-800"
                          >
                            <Sparkles className="h-3 w-3 shrink-0 text-brand-400" />
                            <span className="flex-1">{prompt}</span>
                            <CornerDownLeft className="h-3 w-3 text-ink-200" />
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}

            <div className="space-y-5">
              {messages.map((message) =>
                message.role === 'user' ? (
                  <div key={message.id} className="flex justify-end gap-2.5">
                    <div className="max-w-[85%] rounded-2xl rounded-br-md bg-brand-600 px-4 py-2.5 text-sm leading-relaxed text-white shadow-sm">
                      {message.text}
                    </div>
                    <Avatar name={user?.name ?? 'You'} size="sm" />
                  </div>
                ) : (
                  <div key={message.id} className="flex gap-2.5">
                    <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#5551ff] text-white">
                      <Bot className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="mb-1.5 flex flex-wrap items-center gap-2">
                        <span className="text-[11px] font-semibold text-ink-700">
                          Portal assistant
                        </span>
                        <Badge tone="warning" className="px-2 py-0.5 text-[9px]">
                          {AI_DISCLAIMER}
                        </Badge>
                        <span className="text-[9px] text-ink-300">
                          {message.feature ? featureLabel(message.feature) : 'Answer'}
                        </span>
                      </div>
                      <div className="rounded-2xl rounded-tl-md border border-ink-900/[0.06] bg-canvas/50 px-4 py-3 text-sm text-ink-700">
                        <RichText text={message.text} />
                      </div>

                      {message.sources?.length ? (
                        <div className="mt-2.5">
                          <p className="mb-1.5 flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.12em] text-ink-400">
                            <ExternalLink className="h-2.5 w-2.5" /> Sources used
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {message.sources.map((source, index) => (
                              <a
                                key={`${source.id}-${index}`}
                                href={source.url ?? '#'}
                                className="inline-flex items-center gap-1.5 rounded-lg border border-ink-900/[0.08] bg-white px-2 py-1 text-[10px] font-medium text-ink-600 transition hover:border-brand-300 hover:text-brand-700"
                              >
                                <span className="rounded bg-canvas px-1 py-0.5 text-[8px] uppercase text-ink-400">
                                  {sourceIcon(source.type)}
                                </span>
                                <span className="max-w-[220px] truncate">{source.title}</span>
                                {source.url ? <ArrowUpRight className="h-2.5 w-2.5" /> : null}
                              </a>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <p className="mt-2 text-[10px] text-ink-400">
                          No portal sources were used for this answer — treat it as a starting
                          point and check with your mentor.
                        </p>
                      )}

                      {message.outputId ? (
                        <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                          <span className="text-[9px] text-ink-300">Was this useful?</span>
                          <button
                            type="button"
                            onClick={() => decide(message, 'accepted')}
                            disabled={message.decision === 'accepted'}
                            className={`inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-[10px] font-semibold transition ${
                              message.decision === 'accepted'
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'text-ink-400 hover:bg-emerald-50 hover:text-emerald-700'
                            }`}
                          >
                            <ThumbsUp className="h-3 w-3" /> Accept
                          </button>
                          <button
                            type="button"
                            onClick={() => decide(message, 'rejected')}
                            disabled={message.decision === 'rejected'}
                            className={`inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-[10px] font-semibold transition ${
                              message.decision === 'rejected'
                                ? 'bg-rose-50 text-rose-700'
                                : 'text-ink-400 hover:bg-rose-50 hover:text-rose-700'
                            }`}
                          >
                            <ThumbsDown className="h-3 w-3" /> Reject
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              void navigator.clipboard?.writeText(message.text);
                              toast({ title: 'Copied', description: 'Answer copied to clipboard.', tone: 'success' });
                            }}
                            className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-[10px] font-semibold text-ink-400 transition hover:bg-canvas hover:text-ink-700"
                          >
                            <Copy className="h-3 w-3" /> Copy
                          </button>
                          <button
                            type="button"
                            onClick={() => openReport(message)}
                            className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-[10px] font-semibold text-amber-600 transition hover:bg-amber-50"
                          >
                            <Flag className="h-3 w-3" /> Report wrong answer
                          </button>
                          {message.decision && message.decision !== 'pending' ? (
                            <span className="inline-flex items-center gap-1 text-[9px] text-ink-300">
                              <CheckCircle2 className="h-3 w-3" />
                              {message.decision}
                            </span>
                          ) : null}
                        </div>
                      ) : null}
                    </div>
                  </div>
                ),
              )}

              {asking ? (
                <div className="flex gap-2.5">
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#5551ff] text-white">
                    <Bot className="h-4 w-4" />
                  </span>
                  <div className="rounded-2xl rounded-tl-md border border-ink-900/[0.06] bg-canvas/50 px-4 py-3">
                    <div className="flex items-center gap-1.5">
                      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-brand-400 [animation-delay:-0.3s]" />
                      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-brand-400 [animation-delay:-0.15s]" />
                      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-brand-400" />
                      <span className="ml-1 text-[10px] text-ink-400">
                        Searching approved sources…
                      </span>
                    </div>
                  </div>
                </div>
              ) : null}
            </div>
          </div>

          <div className="border-t border-ink-900/[0.06] bg-white px-4 py-3">
            <div className="flex items-end gap-2">
              <textarea
                ref={inputRef}
                value={question}
                onChange={(event) => setQuestion(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' && !event.shiftKey) {
                    event.preventDefault();
                    void ask(question);
                  }
                }}
                rows={2}
                placeholder="Ask about onboarding, deadlines, reports or approved docs…"
                className="field-base min-h-[52px] flex-1 resize-none py-2.5 text-sm"
                disabled={asking}
              />
              <Button
                size="md"
                className="h-[52px] shrink-0 px-4"
                icon={<Send className="h-4 w-4" />}
                loading={asking}
                onClick={() => ask(question)}
                disabled={!question.trim()}
              >
                Send
              </Button>
            </div>
            <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-[9px] text-ink-300">
              <span>Enter to send · Shift + Enter for a new line</span>
              <span>Answers use only tables your role can access</span>
            </div>
          </div>
        </Card>

        <div className="space-y-5">
          <Card className="p-5">
            <SectionHeader
              title="What I can see"
              description={`Scoped to ${roleLabel.toLowerCase()} access.`}
              action={<ShieldCheck className="h-4 w-4 text-ink-300" />}
            />
            <div className="mt-4 space-y-2 text-xs">
              {[
                { label: 'Approved resources, FAQs, policies', always: true },
                { label: 'Your tasks and deadlines', always: true },
                { label: 'Projects and milestones', always: true },
                { label: 'Calendar events', always: true },
                { label: 'Your weekly reports', always: true },
                {
                  label: 'All cohort tasks and reports',
                  always: role !== 'intern',
                },
                {
                  label: 'Private feedback of others',
                  always: false,
                  denied: true,
                },
              ].map((row) => (
                <div key={row.label} className="flex items-start gap-2">
                  {row.denied ? (
                    <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-rose-50 text-[8px] font-bold text-rose-600">
                      ×
                    </span>
                  ) : (
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
                  )}
                  <span className={row.denied ? 'text-ink-300' : 'text-ink-600'}>{row.label}</span>
                </div>
              ))}
            </div>
            <p className="mt-3 rounded-xl bg-canvas px-3 py-2 text-[10px] leading-relaxed text-ink-400">
              Private feedback is never included in answers to other interns. Permissions are
              enforced by RLS before the assistant sees a row.
            </p>
          </Card>

          <Card className="p-5">
            <SectionHeader
              title="Deadline snapshot"
              description="What the risk checker is looking at."
              action={
                <Badge tone={risks.length ? 'warning' : 'success'}>{risks.length} flagged</Badge>
              }
            />
            <div className="mt-3 space-y-2">
              {risks.length ? (
                risks.map((task) => (
                  <a
                    key={task.id}
                    href={`/tasks?task=${task.id}`}
                    className="flex items-start gap-2 rounded-lg px-1 py-1.5 transition hover:bg-canvas"
                  >
                    <span
                      className={`mt-1 h-1.5 w-1.5 shrink-0 rounded-full ${
                        task.status === 'Blocked' || isOverdue(task.due_date, task.status)
                          ? 'bg-rose-500'
                          : 'bg-amber-500'
                      }`}
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[11px] font-medium text-ink-700">
                        {task.id} · {task.title}
                      </span>
                      <span className="text-[9px] text-ink-400">
                        {users.find((person) => person.id === task.assignee_id)?.name ?? 'Unassigned'} ·{' '}
                        {task.status === 'Blocked' ? 'blocked' : `due ${formatDate(task.due_date)}`}
                      </span>
                    </span>
                  </a>
                ))
              ) : (
                <p className="text-xs text-ink-400">Nothing overdue or due in the next 7 days.</p>
              )}
            </div>
            {nextEvent ? (
              <p className="mt-3 border-t border-ink-900/[0.05] pt-2.5 text-[10px] text-ink-400">
                Next event: <span className="font-medium text-ink-600">{nextEvent.title}</span> ·{' '}
                {formatDate(nextEvent.start_at, 'EEE, MMM d')}
              </p>
            ) : null}
          </Card>

          <Card className="p-5">
            <SectionHeader
              title="Recent outputs"
              description={isReviewer ? 'Across the cohort — review pending drafts.' : 'Your last answers.'}
              action={
                pendingOutputs.length ? (
                  <Badge tone="warning">{pendingOutputs.length} pending</Badge>
                ) : (
                  <Badge tone="success">All reviewed</Badge>
                )
              }
            />
            <div className="mt-3 space-y-1.5">
              {visibleOutputs.length ? (
                visibleOutputs.slice(0, 7).map((output) => {
                  const decision = DECISION_META[output.decision];
                  const author = users.find((person) => person.id === output.user_id);
                  return (
                    <button
                      key={output.id}
                      type="button"
                      onClick={() => reuseOutput(output)}
                      className="flex w-full items-start gap-2 rounded-lg px-1 py-1.5 text-left transition hover:bg-canvas"
                    >
                      <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-400" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[11px] font-medium text-ink-700">
                          {featureLabel(output.feature)}
                        </span>
                        <span className="flex items-center gap-1 text-[9px] text-ink-400">
                          {isReviewer ? `${author?.name ?? 'Member'} · ` : ''}
                          {output.created_at ? relativeTime(output.created_at) : 'just now'}
                        </span>
                      </span>
                      <span
                        className={`shrink-0 rounded px-1 py-0.5 text-[8px] font-bold uppercase ${
                          output.decision === 'accepted'
                            ? 'bg-emerald-50 text-emerald-700'
                            : output.decision === 'rejected'
                              ? 'bg-rose-50 text-rose-700'
                              : output.decision === 'edited'
                                ? 'bg-brand-50 text-brand-700'
                                : 'bg-amber-50 text-amber-700'
                        }`}
                      >
                        {decision.label}
                      </span>
                    </button>
                  );
                })
              ) : (
                <p className="text-xs text-ink-400">No AI outputs yet. Ask a question to start.</p>
              )}
            </div>
            {isReviewer && pendingOutputs.length ? (
              <p className="mt-3 rounded-xl bg-amber-50 px-3 py-2 text-[10px] leading-relaxed text-amber-800">
                You can review pending outputs from the Admin page. Accept, edit or reject — never
                publish an unreviewed draft.
              </p>
            ) : null}
          </Card>

          <Card className="border-brand-100 bg-[#e4e9ff] p-5">
            <p className="flex items-center gap-1.5 text-sm font-semibold text-ink-900">
              <Sparkles className="h-4 w-4 text-brand-600" /> Prompt guardrails
            </p>
            <ul className="mt-2.5 space-y-1.5 text-[10px] leading-relaxed text-ink-500">
              <li>• Never paste secrets, keys or client confidential data.</li>
              <li>• Check every source before acting on an answer.</li>
              <li>• Publish only after a human reviewer accepts the output.</li>
              <li>• Report wrong answers — the AI Owner reviews each one.</li>
            </ul>
            <a
              href="/resources?tab=policies"
              className="mt-3 inline-flex items-center gap-1 text-[10px] font-semibold text-brand-600 hover:text-brand-700"
            >
              Read the AI use policy <ArrowUpRight className="h-3 w-3" />
            </a>
          </Card>
        </div>
      </div>

      <Dialog
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        title="Report a wrong answer"
        description="This goes to the AI Owner with a link to the output. Be specific about what was wrong."
        footer={
          <>
            <Button variant="ghost" onClick={() => setReportOpen(false)}>
              Cancel
            </Button>
            <Button onClick={submitReport} disabled={!reportReason.trim()}>
              Send report
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          {reportTarget ? (
            <div className="rounded-xl bg-canvas px-3 py-2.5 text-[11px] leading-relaxed text-ink-500">
              <p className="font-semibold text-ink-700">
                {featureLabel(reportTarget.feature)} · {AI_DISCLAIMER}
              </p>
              <p className="mt-1 line-clamp-3">{reportTarget.text}</p>
            </div>
          ) : null}
          <Textarea
            label="What was wrong?"
            rows={5}
            value={reportReason}
            onChange={(event) => setReportReason(event.target.value)}
            placeholder="The answer linked an out-of-date policy, missed a blocker, or invented a deadline…"
          />
          <p className="flex items-start gap-2 rounded-xl bg-amber-50 px-3 py-2 text-[10px] leading-relaxed text-amber-800">
            <AlertTriangle className="mt-0.5 h-3 w-3 shrink-0" />
            The output is marked rejected and queued for the AI Owner. It is not deleted, so the
            review trail stays intact.
          </p>
        </div>
      </Dialog>
    </div>
  );
}
