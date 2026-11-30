import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { addDays, format, parseISO } from 'date-fns';
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Circle,
  Clock3,
  FileCheck2,
  GraduationCap,
  HelpCircle,
  ShieldCheck,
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
  Progress,
  RichText,
  SectionHeader,
} from '@/components/ui';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { useTable, useTableActions } from '@/hooks/useData';
import { BATCH } from '@/lib/constants';
import { can } from '@/lib/permissions';
import { daysUntil, formatDate, formatDayMonth, pct } from '@/lib/utils';
import { ROLE_LABELS, type Policy } from '@/types/db';

const AI_SUGGESTIONS = [
  'What onboarding steps are still open for me?',
  'Where do I find the local development setup guide?',
  'What does the AI use policy allow me to paste into a prompt?',
];

function ProgressRing({ value }: { value: number }) {
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (value / 100) * circumference;
  return (
    <div className="relative h-28 w-28">
      <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
        <circle cx="50" cy="50" r={radius} fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth="8" />
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          stroke="url(#ring)"
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
        <defs>
          <linearGradient id="ring" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#a5a9ff" />
            <stop offset="100%" stopColor="#f0abfc" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl font-semibold text-white">{value}%</span>
        <span className="text-[10px] uppercase tracking-wide text-white/50">complete</span>
      </div>
    </div>
  );
}

export function OnboardingPage() {
  const { user, role, userId } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const { data: checklists = [], isLoading } = useTable('onboarding_checklists');
  const { data: policies = [] } = useTable('policies');
  const { data: users = [] } = useTable('users');
  const { data: interns = [] } = useTable('interns');
  const { data: events = [] } = useTable('events');
  const { update } = useTableActions('onboarding_checklists');
  const [selectedPolicy, setSelectedPolicy] = useState<Policy | null>(null);

  const ordered = [...checklists].sort((a, b) => a.position - b.position);
  const done = ordered.filter((step) => step.done).length;
  const completion = pct(done, ordered.length || 1);
  const nextStep = ordered.find((step) => !step.done);
  const phases = useMemo(() => {
    const map = new Map<string, typeof ordered>();
    for (const step of ordered) {
      if (!map.has(step.phase)) map.set(step.phase, []);
      map.get(step.phase)!.push(step);
    }
    return [...map.entries()];
  }, [ordered]);

  const myIntern = interns.find((intern) => intern.user_id === userId);
  const mentor = users.find((row) => row.id === myIntern?.mentor_id);
  const coordinator = users.find((row) => row.role_id === 'coordinator');
  const hr = users.find((row) => row.role_id === 'hr');
  const aiOwner = users.find((row) => row.role_id === 'ai_owner');

  const firstWeekEnd = addDays(parseISO(BATCH.start), 9);
  const firstWeekEvents = [...events]
    .filter((event) => {
      const start = parseISO(event.start_at);
      return start >= parseISO(BATCH.start) && start <= firstWeekEnd;
    })
    .sort((a, b) => a.start_at.localeCompare(b.start_at));

  const canToggleAll = can(role, 'toggle_onboarding');

  const toggleStep = async (stepId: string, nextValue: boolean, ownerId: string) => {
    if (!canToggleAll && ownerId !== userId) {
      toast({
        title: 'You cannot complete this step',
        description: 'This step is owned by the program team.',
        tone: 'warning',
      });
      return;
    }
    try {
      await update(stepId, { done: nextValue });
      toast({
        title: nextValue ? 'Step completed' : 'Step reopened',
        description: nextValue ? 'Onboarding progress updated.' : 'The step is back on the list.',
        tone: 'success',
      });
    } catch (error) {
      toast({
        title: 'Could not update the step',
        description: error instanceof Error ? error.message : 'Try again.',
        tone: 'error',
      });
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Onboarding"
        title="Your first weeks, mapped out"
        description={`${BATCH.name} · ${formatDate(BATCH.start, 'MMM d')} to ${formatDate(
          BATCH.end,
          'MMM d, yyyy',
        )}. Tick off what is done, read the policies, and ask the assistant when a step is unclear.`}
        actions={
          <Button
            icon={<Sparkles className="h-4 w-4" />}
            onClick={() => navigate('/ai?q=What%20onboarding%20steps%20are%20still%20open%3F')}
          >
            Ask onboarding AI
          </Button>
        }
      />

      <Card className="relative overflow-hidden border-transparent bg-[#27272b] p-6 text-white">
        <div className="relative flex flex-col gap-6 md:flex-row md:items-center">
          <div className="flex items-center gap-5">
            <ProgressRing value={completion} />
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-200">
                Batch {BATCH.name}
              </p>
              <h2 className="display-title mt-1 text-3xl leading-tight text-white">
                {completion >= 100
                  ? 'Onboarding complete'
                  : completion >= 60
                    ? 'Well into the groove'
                    : 'Getting started'}
              </h2>
              <p className="mt-1 max-w-md text-sm leading-relaxed text-white/55">
                {done} of {ordered.length} steps complete. Intern-owned steps can be ticked here;
                program-owned steps are updated by HR, mentors and coordinators.
              </p>
            </div>
          </div>
          <div className="grid flex-1 grid-cols-3 gap-2 md:max-w-xs md:justify-self-end">
            <div className="rounded-xl border border-white/10 bg-white/[0.05] px-3 py-3 text-center">
              <p className="text-xl font-semibold">{ordered.length - done}</p>
              <p className="text-[10px] uppercase tracking-wide text-white/40">Open</p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/[0.05] px-3 py-3 text-center">
              <p className="text-xl font-semibold">{policies.filter((policy) => policy.approved).length}</p>
              <p className="text-[10px] uppercase tracking-wide text-white/40">Policies</p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/[0.05] px-3 py-3 text-center">
              <p className="text-xl font-semibold">
                {nextStep ? Math.max(0, daysUntil(nextStep.due_date)) : 0}
              </p>
              <p className="text-[10px] uppercase tracking-wide text-white/40">Days to next</p>
            </div>
          </div>
        </div>

        {nextStep ? (
          <div className="relative mt-5 flex flex-col gap-3 rounded-xl border border-white/10 bg-white/[0.06] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <span className="mt-0.5 flex h-6 w-6 items-center justify-center rounded-full bg-amber-300/15 text-amber-200">
                <Clock3 className="h-3.5 w-3.5" />
              </span>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-white/40">
                  Up next · {nextStep.phase}
                </p>
                <p className="mt-0.5 text-sm font-medium text-white/90">{nextStep.step}</p>
                <p className="text-[11px] text-white/40">
                  Due {formatDate(nextStep.due_date, 'MMM d')} · owner{' '}
                  {users.find((row) => row.id === nextStep.owner_id)?.name}
                </p>
              </div>
            </div>
            {canToggleAll || nextStep.owner_id === userId ? (
              <Button
                size="sm"
                className="bg-white text-ink-900 hover:bg-white/90"
                onClick={() => toggleStep(nextStep.id, true, nextStep.owner_id)}
              >
                Mark complete
              </Button>
            ) : null}
          </div>
        ) : null}
      </Card>

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          <Card className="p-5">
            <SectionHeader
              title="Checklist"
              description="Grouped by phase. Hover a row to see who owns it."
              action={<Badge tone="brand">{done}/{ordered.length} done</Badge>}
            />
            <div className="mt-5 space-y-6">
              {phases.map(([phase, steps]) => {
                const phaseDone = steps.filter((step) => step.done).length;
                return (
                  <div key={phase}>
                    <div className="mb-2 flex items-center gap-3">
                      <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-ink-400">
                        {phase}
                      </p>
                      <div className="h-px flex-1 bg-ink-900/[0.06]" />
                      <span className="text-[10px] font-medium text-ink-300">
                        {phaseDone}/{steps.length}
                      </span>
                    </div>
                    <ul className="space-y-1">
                      {steps.map((step) => {
                        const owner = users.find((row) => row.id === step.owner_id);
                        const editable = canToggleAll || step.owner_id === userId;
                        const overdue = !step.done && daysUntil(step.due_date) < 0;
                        return (
                          <li
                            key={step.id}
                            className="group flex items-start gap-3 rounded-xl px-2 py-2.5 transition hover:bg-canvas/70"
                          >
                            <button
                              type="button"
                              onClick={() => toggleStep(step.id, !step.done, step.owner_id)}
                              disabled={!editable}
                              aria-label={step.done ? 'Reopen step' : 'Complete step'}
                              className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full transition ${
                                step.done
                                  ? 'bg-emerald-500 text-white'
                                  : editable
                                    ? 'border-2 border-ink-900/20 text-transparent hover:border-brand-400'
                                    : 'border-2 border-ink-900/10 text-transparent'
                              }`}
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                            </button>
                            <div className="min-w-0 flex-1">
                              <p
                                className={`text-sm ${
                                  step.done ? 'text-ink-400 line-through' : 'font-medium text-ink-800'
                                }`}
                              >
                                {step.step}
                              </p>
                              <div className="mt-1 flex flex-wrap items-center gap-2 text-[10px] text-ink-400">
                                <span className="flex items-center gap-1">
                                  <Avatar name={owner?.name ?? 'Program team'} size="xs" className="h-4 w-4 text-[7px]" />
                                  {owner?.name ?? 'Program team'}
                                </span>
                                <span>·</span>
                                <span className={overdue ? 'font-semibold text-rose-600' : ''}>
                                  {formatDate(step.due_date, 'MMM d')}
                                </span>
                                {!editable ? (
                                  <>
                                    <span>·</span>
                                    <span className="text-ink-300">program-owned</span>
                                  </>
                                ) : null}
                                {overdue ? <Badge tone="danger">Overdue</Badge> : null}
                              </div>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                );
              })}
              {!ordered.length && !isLoading ? (
                <p className="py-6 text-center text-sm text-ink-400">
                  No checklist steps for this batch yet.
                </p>
              ) : null}
            </div>
          </Card>

          <Card className="p-5">
            <SectionHeader
              title="First-week agenda"
              description="From the program calendar. Recordings and notes live in Resources."
              action={<CalendarDays className="h-4 w-4 text-ink-300" />}
            />
            <div className="mt-5 space-y-0">
              {firstWeekEvents.map((event, index) => (
                <div key={event.id} className="flex gap-4">
                  <div className="flex flex-col items-center">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-50 text-[10px] font-bold text-brand-700">
                      {format(parseISO(event.start_at), 'd')}
                    </span>
                    {index < firstWeekEvents.length - 1 ? (
                      <span className="my-1 w-px flex-1 bg-ink-900/[0.08]" />
                    ) : null}
                  </div>
                  <div className="pb-4">
                    <p className="text-sm font-medium text-ink-900">{event.title}</p>
                    <p className="mt-0.5 text-[11px] text-ink-400">
                      {formatDayMonth(event.start_at)} · {format(parseISO(event.start_at), 'h:mm a')}
                      {event.location ? ` · ${event.location}` : ''}
                    </p>
                    {event.description ? (
                      <p className="mt-1 text-xs leading-relaxed text-ink-500">{event.description}</p>
                    ) : null}
                  </div>
                </div>
              ))}
              {!firstWeekEvents.length ? (
                <p className="text-sm text-ink-400">No first-week events recorded.</p>
              ) : null}
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="p-5">
            <SectionHeader title="Your people" description="Ask early; nobody expects you to know everything." />
            <div className="mt-4 space-y-3">
              {[mentor, coordinator, hr].filter(Boolean).map((person) => (
                <div key={person!.id} className="flex items-center gap-3">
                  <Avatar name={person!.name} size="md" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-ink-900">{person!.name}</p>
                    <p className="text-[11px] text-ink-400">{ROLE_LABELS[person!.role_id]}</p>
                  </div>
                  <a
                    href={`mailto:${person!.email}`}
                    className="rounded-lg border border-ink-900/10 px-2 py-1 text-[10px] font-semibold text-ink-500 transition hover:border-brand-300 hover:text-brand-700"
                  >
                    Email
                  </a>
                </div>
              ))}
              {!mentor ? (
                <div className="flex items-center gap-3">
                  <Avatar name={user?.name ?? 'You'} size="md" />
                  <div>
                    <p className="text-sm font-medium text-ink-900">{user?.name}</p>
                    <p className="text-[11px] text-ink-400">Your profile</p>
                  </div>
                </div>
              ) : null}
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="mt-3 w-full"
              onClick={() => navigate('/people')}
            >
              Open directory <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Card>

          <Card className="p-5">
            <SectionHeader
              title="Policies"
              description="All policies are versioned and approved by HR."
              action={<ShieldCheck className="h-4 w-4 text-emerald-500" />}
            />
            <div className="mt-4 space-y-2">
              {policies.map((policy) => (
                <button
                  key={policy.id}
                  type="button"
                  onClick={() => setSelectedPolicy(policy)}
                  className="group flex w-full items-center gap-3 rounded-xl border border-ink-900/[0.06] px-3 py-2.5 text-left transition hover:border-brand-200 hover:bg-brand-50/30"
                >
                  <FileCheck2 className="h-4 w-4 shrink-0 text-ink-300 group-hover:text-brand-500" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-xs font-medium text-ink-800">{policy.title}</span>
                    <span className="text-[10px] text-ink-400">v{policy.version} · approved</span>
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 text-ink-200 group-hover:text-brand-500" />
                </button>
              ))}
            </div>
          </Card>

          <Card className="border-brand-100 bg-[#e4e9ff] p-5">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-white">
                <Sparkles className="h-4 w-4" />
              </span>
              <div>
                <p className="text-sm font-semibold text-ink-900">Onboarding assistant</p>
                <p className="text-[10px] text-ink-400">Approved sources · AI-generated</p>
              </div>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-ink-500">
              Stuck on a step? Ask the assistant. It only reads approved resources, your checklist
              and the calendar, and always shows sources.
            </p>
            <div className="mt-3 space-y-1.5">
              {AI_SUGGESTIONS.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => navigate(`/ai?q=${encodeURIComponent(suggestion)}`)}
                  className="flex w-full items-start gap-2 rounded-lg bg-white/80 px-3 py-2 text-left text-[11px] text-ink-600 ring-1 ring-ink-900/[0.06] transition hover:ring-brand-200"
                >
                  <HelpCircle className="mt-0.5 h-3 w-3 shrink-0 text-brand-500" />
                  {suggestion}
                </button>
              ))}
            </div>
            <p className="mt-3 text-[10px] text-ink-400">
              Guardrails reviewed by {aiOwner?.name ?? 'the AI Owner'}. Report wrong answers from the
              AI page.
            </p>
          </Card>

          <Card className="p-5">
            <div className="flex items-start gap-3">
              <BookOpen className="mt-0.5 h-4 w-4 text-ink-400" />
              <div>
                <p className="text-sm font-medium text-ink-900">Need the full picture?</p>
                <p className="mt-1 text-xs leading-relaxed text-ink-500">
                  The intern handbook covers hours, communication, time off and feedback. Approved
                  docs live in Resources.
                </p>
                <button
                  type="button"
                  onClick={() => navigate('/resources')}
                  className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-brand-600 hover:text-brand-700"
                >
                  Browse resources <ArrowRight className="h-3 w-3" />
                </button>
              </div>
            </div>
          </Card>
        </div>
      </div>

      <Dialog
        open={Boolean(selectedPolicy)}
        onClose={() => setSelectedPolicy(null)}
        title={selectedPolicy?.title ?? 'Policy'}
        description={
          selectedPolicy
            ? `Version ${selectedPolicy.version} · approved · owner ${
                users.find((row) => row.id === selectedPolicy.owner_id)?.name ?? 'HR'
              }`
            : undefined
        }
      >
        {selectedPolicy ? <RichText text={selectedPolicy.body} /> : null}
      </Dialog>
    </div>
  );
}
