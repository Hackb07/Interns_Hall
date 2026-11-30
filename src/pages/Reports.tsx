import { useMemo, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { format, startOfWeek } from 'date-fns';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Download,
  Eye,
  FileText,
  MessageSquare,
  PenLine,
  Plus,
  Send,
  Sparkles,
  ThumbsUp,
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
import { AI_DISCLAIMER, BATCH } from '@/lib/constants';
import { can, canViewFeedback, canViewReport } from '@/lib/permissions';
import { store } from '@/lib/store';
import { downloadText, formatDate, relativeTime } from '@/lib/utils';
import type { Feedback, MeetingNote, Report, ReportStatus } from '@/types/db';

type Tab = 'reports' | 'notes' | 'feedback';

const REPORT_STATUS_META: Record<
  ReportStatus,
  { label: string; tone: 'neutral' | 'warning' | 'success' }
> = {
  draft: { label: 'Draft', tone: 'neutral' },
  submitted: { label: 'Submitted', tone: 'warning' },
  reviewed: { label: 'Reviewed', tone: 'success' },
};

const reportSchema = z.object({
  user_id: z.string().min(1, 'Choose who this report belongs to'),
  week_of: z.string().min(10, 'Choose the week'),
  done: z.string().min(5, 'List what shipped this week'),
  in_progress: z.string().min(3, 'List what is in progress'),
  next_week: z.string().min(3, 'List what is planned next week'),
  blockers: z.string().optional(),
  hours: z
    .string()
    .min(1, 'Add hours logged')
    .refine((value) => Number(value) >= 0 && Number(value) <= 80, 'Use 0–80 hours'),
});

type ReportValues = z.infer<typeof reportSchema>;

const noteSchema = z.object({
  title: z.string().min(3, 'Give the note a title'),
  date: z.string().min(10, 'Choose a date'),
  attendees: z.array(z.string()).min(1, 'Pick at least one attendee'),
  discussion: z.string().min(10, 'Summarise the discussion'),
  decisions: z.string().min(3, 'Record the decisions'),
  action_items: z.string().min(3, 'List the action items'),
});

type NoteValues = z.infer<typeof noteSchema>;

const feedbackSchema = z.object({
  user_id: z.string().min(1, 'Choose who the feedback is for'),
  period: z.string().min(2, 'Use a period label'),
  strengths: z.string().min(5, 'What went well?'),
  improvements: z.string().min(5, 'What should improve?'),
  support: z.string().min(3, 'What support is needed?'),
  goal: z.string().min(3, 'Set a goal'),
  visibility: z.enum(['private', 'shared']),
});

type FeedbackValues = z.infer<typeof feedbackSchema>;

function extractSection(text: string, label: string) {
  const start = text.indexOf(`**${label}**`);
  if (start < 0) return '';
  const after = text.slice(start + label.length + 4).replace(/^\s*\n/, '');
  const next = after.search(/\n\*\*[^*]+\*\*/);
  return (next < 0 ? after : after.slice(0, next)).trim();
}

function toMarkdown(report: Report, author?: string) {
  return [
    `# Weekly status report — ${author ?? report.user_id}`,
    '',
    `**Week of:** ${formatDate(report.week_of, 'MMM d, yyyy')}`,
    `**Status:** ${REPORT_STATUS_META[report.status].label}`,
    `**Hours logged:** ${report.hours}`,
    '',
    '**Done**',
    report.done,
    '',
    '**In progress**',
    report.in_progress,
    '',
    '**Planned next week**',
    report.next_week,
    '',
    '**Blockers / help needed**',
    report.blockers || 'None recorded',
    '',
    `**AI draft reviewed by:** ${report.ai_draft_reviewed_by ?? 'not an AI draft'}`,
  ].join('\n');
}

export function ReportsPage() {
  const { user, role, userId } = useAuth();
  const { toast } = useToast();
  const reportsQuery = useTable('reports');
  const notesQuery = useTable('meeting_notes');
  const feedbackQuery = useTable('feedback');
  const usersQuery = useTable('users');
  const internsQuery = useTable('interns');
  const tasksQuery = useTable('tasks');
  const aiOutputsQuery = useTable('ai_outputs');
  const reportActions = useTableActions('reports');
  const noteActions = useTableActions('meeting_notes');
  const feedbackActions = useTableActions('feedback');
  const aiActions = useTableActions('ai_outputs');

  const reports = reportsQuery.data ?? [];
  const notes = notesQuery.data ?? [];
  const feedback = feedbackQuery.data ?? [];
  const users = usersQuery.data ?? [];
  const interns = internsQuery.data ?? [];
  const tasks = tasksQuery.data ?? [];
  const aiOutputs = aiOutputsQuery.data ?? [];

  const [tab, setTab] = useState<Tab>('reports');
  const [internFilter, setInternFilter] = useState('all');
  const [composerOpen, setComposerOpen] = useState(false);
  const [editing, setEditing] = useState<Report | null>(null);
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  const [noteOpen, setNoteOpen] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [drafting, setDrafting] = useState(false);
  const [usedAI, setUsedAI] = useState(false);
  const [aiPreview, setAiPreview] = useState<string | null>(null);
  const [aiOutputId, setAiOutputId] = useState<string | null>(null);

  const canManageReports = can(role, 'manage_reports');
  const canGiveFeedback = can(role, 'give_feedback');
  const internUsers = users.filter((row) => row.role_id === 'intern');
  const myIntern = interns.find((row) => row.user_id === userId);

  const visibleReports = useMemo(
    () =>
      reports
        .filter((report) => canViewReport(role, report, userId))
        .filter((report) => internFilter === 'all' || report.user_id === internFilter)
        .sort((a, b) => b.week_of.localeCompare(a.week_of)),
    [internFilter, reports, role, userId],
  );

  const latestWeek = [...reports].sort((a, b) => b.week_of.localeCompare(a.week_of))[0]?.week_of;
  const weekReports = reports.filter((report) => report.week_of === latestWeek);
  const pendingReview = reports.filter((report) => report.status === 'submitted');
  const myReports = reports.filter((report) => report.user_id === userId);
  const myLatest = [...myReports].sort((a, b) => b.week_of.localeCompare(a.week_of))[0];
  const visibleFeedback = feedback.filter((row) => canViewFeedback(role, row, userId));

  const myTasksDone = tasks.filter(
    (task) => task.assignee_id === userId && task.status === 'Done',
  ).length;
  const myOpenTasks = tasks.filter(
    (task) => task.assignee_id === userId && task.status !== 'Done',
  ).length;

  const reportForm = useForm<ReportValues>({
    resolver: zodResolver(reportSchema),
    defaultValues: {
      user_id: role === 'intern' ? userId ?? '' : internUsers[0]?.id ?? '',
      week_of: format(startOfWeek(new Date(), { weekStartsOn: 1 }), 'yyyy-MM-dd'),
      done: '',
      in_progress: '',
      next_week: '',
      blockers: '',
      hours: '40',
    },
  });

  const noteForm = useForm<NoteValues>({
    resolver: zodResolver(noteSchema),
    defaultValues: {
      title: '',
      date: format(new Date(), 'yyyy-MM-dd'),
      attendees: userId ? [userId] : [],
      discussion: '',
      decisions: '',
      action_items: '',
    },
  });

  const feedbackForm = useForm<FeedbackValues>({
    resolver: zodResolver(feedbackSchema),
    defaultValues: {
      user_id: internUsers[0]?.id ?? '',
      period: `Week ${Math.max(1, Math.ceil((new Date().getDate() + 8) / 7))}`,
      strengths: '',
      improvements: '',
      support: '',
      goal: '',
      visibility: 'private',
    },
  });

  const openComposer = (report?: Report) => {
    setEditing(report ?? null);
    setAiPreview(null);
    setAiOutputId(null);
    setUsedAI(false);
    if (report) {
      reportForm.reset({
        user_id: report.user_id,
        week_of: report.week_of,
        done: report.done,
        in_progress: report.in_progress,
        next_week: report.next_week,
        blockers: report.blockers ?? '',
        hours: String(report.hours),
      });
    } else {
      reportForm.reset({
        user_id: role === 'intern' ? userId ?? '' : internUsers[0]?.id ?? '',
        week_of: format(startOfWeek(new Date(), { weekStartsOn: 1 }), 'yyyy-MM-dd'),
        done: '',
        in_progress: '',
        next_week: '',
        blockers: '',
        hours: '40',
      });
    }
    setComposerOpen(true);
  };

  const draftWithAI = async () => {
    if (!user) return;
    setDrafting(true);
    try {
      const answer = await store.askAI({
        question: 'Draft my weekly status report from my tasks and notes',
        userId: user.id,
        feature: 'weekly-report',
      });
      const text = answer.answer;
      reportForm.setValue('done', extractSection(text, 'Done') || reportForm.getValues('done'));
      reportForm.setValue(
        'in_progress',
        extractSection(text, 'In progress') || reportForm.getValues('in_progress'),
      );
      reportForm.setValue(
        'next_week',
        extractSection(text, 'Planned next week') || reportForm.getValues('next_week'),
      );
      reportForm.setValue(
        'blockers',
        extractSection(text, 'Blockers / help needed') || reportForm.getValues('blockers'),
      );
      setAiPreview(text);
      setAiOutputId(answer.outputId);
      setUsedAI(true);
      toast({
        title: 'Draft generated',
        description: 'Review and edit every line before submitting. AI-generated — review needed.',
        tone: 'info',
      });
    } catch (error) {
      toast({
        title: 'Could not draft the report',
        description: error instanceof Error ? error.message : 'Try again.',
        tone: 'error',
      });
    } finally {
      setDrafting(false);
    }
  };

  const saveReport = async (values: ReportValues, status: ReportStatus) => {
    const payload = {
      user_id: values.user_id,
      week_of: values.week_of,
      done: values.done.trim(),
      in_progress: values.in_progress.trim(),
      next_week: values.next_week.trim(),
      blockers: values.blockers?.trim() ?? '',
      hours: Number(values.hours),
      status,
      ai_draft_reviewed_by: usedAI ? userId : editing?.ai_draft_reviewed_by ?? null,
    };
    try {
      if (editing) {
        await reportActions.update(editing.id, payload);
        if (aiOutputId) {
          await aiActions.update(aiOutputId, { decision: 'edited', reviewed_by: userId });
        }
        toast({ title: 'Report saved', description: values.week_of, tone: 'success' });
      } else {
        await reportActions.insert(payload);
        if (aiOutputId) {
          await aiActions.update(aiOutputId, { decision: 'edited', reviewed_by: userId });
        }
        toast({
          title: status === 'submitted' ? 'Report submitted' : 'Draft saved',
          description:
            status === 'submitted'
              ? 'Your mentor has a review request in their notification queue.'
              : 'Only you and your mentor can see it until you submit.',
          tone: 'success',
        });
      }
      setComposerOpen(false);
      setEditing(null);
    } catch (error) {
      toast({
        title: 'Could not save the report',
        description: error instanceof Error ? error.message : 'Try again.',
        tone: 'error',
      });
    }
  };

  const markReviewed = async (report: Report) => {
    if (!canManageReports) return;
    await reportActions.update(report.id, { status: 'reviewed' });
    setSelectedReport({ ...report, status: 'reviewed' });
    toast({
      title: 'Report marked reviewed',
      description: 'The intern sees the new status on their next visit.',
      tone: 'success',
    });
  };

  const saveNote = async (values: NoteValues) => {
    try {
      await noteActions.insert({
        title: values.title.trim(),
        date: values.date,
        attendees: values.attendees,
        discussion: values.discussion.trim(),
        decisions: values.decisions.trim(),
        action_items: values.action_items.trim(),
        ai_summary_confirmed_by: null,
        created_by: userId ?? '',
      });
      toast({
        title: '1:1 notes saved',
        description: 'Visible to everyone in the meeting. AI summaries need attendee confirmation.',
        tone: 'success',
      });
      noteForm.reset({
        title: '',
        date: format(new Date(), 'yyyy-MM-dd'),
        attendees: userId ? [userId] : [],
        discussion: '',
        decisions: '',
        action_items: '',
      });
      setNoteOpen(false);
    } catch (error) {
      toast({
        title: 'Could not save the notes',
        description: error instanceof Error ? error.message : 'Try again.',
        tone: 'error',
      });
    }
  };

  const saveFeedback = async (values: FeedbackValues) => {
    try {
      await feedbackActions.insert({
        user_id: values.user_id,
        from_user_id: userId ?? '',
        period: values.period,
        strengths: values.strengths.trim(),
        improvements: values.improvements.trim(),
        support: values.support.trim(),
        goal: values.goal.trim(),
        visibility: values.visibility,
      });
      toast({
        title: 'Feedback saved',
        description:
          values.visibility === 'private'
            ? 'Private to the intern, mentor and coordinator.'
            : 'Shared with the intern and their mentor.',
        tone: 'success',
      });
      feedbackForm.reset({
        user_id: internUsers[0]?.id ?? '',
        period: feedbackForm.getValues('period'),
        strengths: '',
        improvements: '',
        support: '',
        goal: '',
        visibility: 'private',
      });
      setFeedbackOpen(false);
    } catch (error) {
      toast({
        title: 'Could not save feedback',
        description: error instanceof Error ? error.message : 'Try again.',
        tone: 'error',
      });
    }
  };

  const confirmAiSummary = async (note: MeetingNote) => {
    await noteActions.update(note.id, { ai_summary_confirmed_by: userId });
    toast({
      title: 'AI summary confirmed',
      description: 'Your name is now attached to the summary as reviewer.',
      tone: 'success',
    });
  };

  const loading = reportsQuery.isLoading || notesQuery.isLoading || usersQuery.isLoading;
  const personName = (id: string) => users.find((row) => row.id === id)?.name ?? 'Unknown';

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Reports"
        title="Weekly reports, notes and feedback"
        description="One source of truth for what shipped, what slipped and what support is needed. AI drafts are advisory until a human reviews them."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {canGiveFeedback ? (
              <Button
                variant="outline"
                icon={<ThumbsUp className="h-4 w-4" />}
                onClick={() => setFeedbackOpen(true)}
              >
                Give feedback
              </Button>
            ) : null}
            {canManageReports ? (
              <Button
                variant="outline"
                icon={<BookOpen className="h-4 w-4" />}
                onClick={() => setNoteOpen(true)}
              >
                Add 1:1 notes
              </Button>
            ) : null}
            <Button icon={<PenLine className="h-4 w-4" />} onClick={() => openComposer()}>
              {role === 'intern' ? 'Write my report' : 'New report'}
            </Button>
          </div>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            label: 'Reports this week',
            value: weekReports.length,
            hint: latestWeek ? `Week of ${formatDate(latestWeek)}` : 'No reports yet',
            icon: ClipboardList,
            tone: 'bg-brand-50 text-brand-600',
          },
          {
            label: 'Awaiting review',
            value: pendingReview.length,
            hint: 'Submitted by interns',
            icon: Eye,
            tone: 'bg-amber-50 text-amber-600',
          },
          {
            label: 'Hours logged',
            value: weekReports.reduce((total, report) => total + report.hours, 0),
            hint: 'Across this week’s reports',
            icon: CalendarClock,
            tone: 'bg-sky-50 text-sky-600',
          },
          {
            label: role === 'intern' ? 'My tasks' : 'Feedback notes',
            value: role === 'intern' ? `${myTasksDone}/${myTasksDone + myOpenTasks}` : feedback.length,
            hint: role === 'intern' ? 'Done / assigned' : 'Across the cohort',
            icon: role === 'intern' ? CheckCircle2 : MessageSquare,
            tone: 'bg-emerald-50 text-emerald-600',
          },
        ].map((stat) => (
          <Card key={stat.label} className="flex items-start gap-3 p-4">
            <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${stat.tone}`}>
              <stat.icon className="h-4 w-4" />
            </span>
            <div>
              <p className="text-2xl font-semibold tracking-tight text-ink-900">{stat.value}</p>
              <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-ink-400">
                {stat.label}
              </p>
              <p className="mt-0.5 text-[10px] text-ink-300">{stat.hint}</p>
            </div>
          </Card>
        ))}
      </div>

      {role === 'intern' && !myLatest ? (
        <Card className="flex flex-col gap-3 border-brand-100 bg-[#e4e9ff] p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
            <div>
              <p className="text-sm font-semibold text-ink-900">Your first report is due Friday</p>
              <p className="text-xs leading-relaxed text-ink-500">
                Draft it from your task updates, then edit before submitting. The AI never submits
                for you.
              </p>
            </div>
          </div>
          <Button size="sm" onClick={() => openComposer()}>
            Start a draft
          </Button>
        </Card>
      ) : null}

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <Segmented
          value={tab}
          onChange={setTab}
          options={[
            { value: 'reports', label: 'Weekly reports', count: visibleReports.length },
            { value: 'notes', label: '1:1 & meeting notes', count: notes.length },
            { value: 'feedback', label: 'Feedback', count: visibleFeedback.length },
          ]}
        />
        {tab === 'reports' && canManageReports ? (
          <Select
            value={internFilter}
            onChange={(event) => setInternFilter(event.target.value)}
            className="h-9 py-0 text-xs sm:w-52"
            aria-label="Filter by intern"
          >
            <option value="all">All interns</option>
            {internUsers.map((intern) => (
              <option key={intern.id} value={intern.id}>
                {intern.name}
              </option>
            ))}
          </Select>
        ) : null}
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((index) => (
            <Skeleton key={index} className="h-28 rounded-2xl" />
          ))}
        </div>
      ) : null}

      {!loading && tab === 'reports' ? (
        <div className="grid gap-6 xl:grid-cols-[1fr_320px]">
          <div className="space-y-3">
            {visibleReports.length ? (
              visibleReports.map((report) => {
                const meta = REPORT_STATUS_META[report.status];
                const author = users.find((row) => row.id === report.user_id);
                const mine = report.user_id === userId;
                const editable =
                  (mine && report.status !== 'reviewed') || canManageReports;
                return (
                  <Card key={report.id} className="p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <Avatar name={author?.name ?? 'Intern'} size="md" />
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="text-sm font-semibold text-ink-900">
                              {mine ? 'Your report' : author?.name}
                            </p>
                            <Badge tone={meta.tone}>{meta.label}</Badge>
                            {report.ai_draft_reviewed_by ? (
                              <Badge tone="violet">
                                <Sparkles className="h-3 w-3" /> AI draft reviewed
                              </Badge>
                            ) : null}
                          </div>
                          <p className="mt-0.5 text-[11px] text-ink-400">
                            Week of {formatDate(report.week_of, 'MMM d, yyyy')} · {report.hours} hrs
                            {report.updated_at ? ` · updated ${relativeTime(report.updated_at)}` : ''}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Button
                          variant="ghost"
                          size="sm"
                          icon={<Download className="h-3.5 w-3.5" />}
                          onClick={() =>
                            downloadText(
                              `weekly-report-${author?.name ?? 'intern'}-${report.week_of}.md`,
                              toMarkdown(report, author?.name),
                            )
                          }
                        >
                          Export
                        </Button>
                        {editable ? (
                          <Button
                            variant="outline"
                            size="sm"
                            icon={<PenLine className="h-3.5 w-3.5" />}
                            onClick={() => openComposer(report)}
                          >
                            Edit
                          </Button>
                        ) : null}
                        <Button variant="secondary" size="sm" onClick={() => setSelectedReport(report)}>
                          Open <ArrowRight className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>

                    <div className="mt-4 grid gap-4 sm:grid-cols-2">
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-emerald-600">
                          Done
                        </p>
                        <p className="mt-1.5 whitespace-pre-line text-xs leading-relaxed text-ink-600">
                          {report.done}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-brand-600">
                          In progress
                        </p>
                        <p className="mt-1.5 whitespace-pre-line text-xs leading-relaxed text-ink-600">
                          {report.in_progress}
                        </p>
                      </div>
                    </div>

                    {report.blockers ? (
                      <div className="mt-3 flex items-start gap-2 rounded-xl bg-rose-50/60 px-3 py-2">
                        <AlertTriangle className="mt-0.5 h-3 w-3 shrink-0 text-rose-500" />
                        <p className="whitespace-pre-line text-[11px] leading-relaxed text-rose-800">
                          {report.blockers}
                        </p>
                      </div>
                    ) : null}
                  </Card>
                );
              })
            ) : (
              <EmptyState
                icon={<ClipboardList className="h-5 w-5" />}
                title="No reports here yet"
                description={
                  role === 'intern'
                    ? 'Write your first weekly report. It only takes five minutes when your board is up to date.'
                    : 'Interviews and reports will appear here once interns submit them.'
                }
                action={
                  <Button size="sm" onClick={() => openComposer()}>
                    Write a report
                  </Button>
                }
              />
            )}
          </div>

          <div className="space-y-5">
            <Card className="p-5">
              <SectionHeader
                title="Report rhythm"
                description="Friday by 17:00, review by Monday."
                action={<CalendarClock className="h-4 w-4 text-ink-300" />}
              />
              <div className="mt-4 space-y-3">
                {[
                  { label: 'Draft', copy: 'Intern notes what shipped and what slipped.' },
                  { label: 'Submit', copy: 'Mentor is notified and reviews within one business day.' },
                  { label: 'Review', copy: 'Feedback and next steps are recorded, then the week closes.' },
                ].map((step, index) => (
                  <div key={step.label} className="flex items-start gap-3">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-50 text-[10px] font-bold text-brand-700">
                      {index + 1}
                    </span>
                    <div>
                      <p className="text-xs font-semibold text-ink-800">{step.label}</p>
                      <p className="mt-0.5 text-[11px] leading-relaxed text-ink-400">{step.copy}</p>
                    </div>
                  </div>
                ))}
              </div>
              <p className="mt-3 rounded-xl bg-canvas px-3 py-2 text-[10px] leading-relaxed text-ink-400">
                Batch {BATCH.name} · reports roll into the midpoint review on Dec 18.
              </p>
            </Card>

            {role === 'intern' ? (
              <Card className="p-5">
                <SectionHeader
                  title="Your context"
                  description="What the AI drafter reads."
                  action={<Sparkles className="h-4 w-4 text-brand-500" />}
                />
                <div className="mt-3 space-y-2 text-xs">
                  <p className="flex items-center justify-between">
                    <span className="text-ink-500">Focus area</span>
                    <span className="font-medium text-ink-800">{myIntern?.focus_area ?? '—'}</span>
                  </p>
                  <p className="flex items-center justify-between">
                    <span className="text-ink-500">Tasks done</span>
                    <span className="font-medium text-ink-800">{myTasksDone}</span>
                  </p>
                  <p className="flex items-center justify-between">
                    <span className="text-ink-500">Open tasks</span>
                    <span className="font-medium text-ink-800">{myOpenTasks}</span>
                  </p>
                  <p className="flex items-center justify-between">
                    <span className="text-ink-500">AI drafts</span>
                    <span className="font-medium text-ink-800">
                      {aiOutputs.filter((row) => row.user_id === userId).length}
                    </span>
                  </p>
                </div>
                <p className="mt-3 rounded-xl bg-brand-50/60 px-3 py-2 text-[10px] leading-relaxed text-brand-800">
                  {AI_DISCLAIMER}. You are the author of record; edit every line before submitting.
                </p>
              </Card>
            ) : null}

            {pendingReview.length ? (
              <Card className="p-5">
                <SectionHeader
                  title="Reviews waiting"
                  description="Oldest first."
                  action={<Badge tone="warning">{pendingReview.length}</Badge>}
                />
                <div className="mt-3 space-y-2">
                  {[...pendingReview]
                    .sort((a, b) => a.week_of.localeCompare(b.week_of))
                    .slice(0, 5)
                    .map((report) => (
                      <button
                        key={report.id}
                        type="button"
                        onClick={() => setSelectedReport(report)}
                        className="flex w-full items-center gap-2 rounded-lg px-1 py-1.5 text-left transition hover:bg-canvas"
                      >
                        <Avatar name={personName(report.user_id)} size="xs" />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[11px] font-medium text-ink-700">
                            {personName(report.user_id)}
                          </span>
                          <span className="text-[9px] text-ink-400">
                            Week of {formatDate(report.week_of)}
                          </span>
                        </span>
                        <ArrowRight className="h-3 w-3 text-ink-200" />
                      </button>
                    ))}
                </div>
              </Card>
            ) : null}
          </div>
        </div>
      ) : null}

      {!loading && tab === 'notes' ? (
        <div className="space-y-3">
          {[...notes]
            .sort((a, b) => b.date.localeCompare(a.date))
            .map((note) => (
              <Card key={note.id} className="p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-ink-900">{note.title}</p>
                    <p className="mt-0.5 text-[11px] text-ink-400">
                      {formatDate(note.date, 'EEEE, MMM d')} · {note.attendees.length} attendees · added
                      by {personName(note.created_by)}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {note.ai_summary_confirmed_by ? (
                      <Badge tone="success">
                        <CheckCircle2 className="h-3 w-3" /> AI summary confirmed
                      </Badge>
                    ) : (
                      <Badge tone="warning">AI summary unconfirmed</Badge>
                    )}
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  {note.attendees.map((id) => (
                    <span
                      key={id}
                      className="inline-flex items-center gap-1.5 rounded-full bg-canvas px-2 py-0.5 text-[10px] font-medium text-ink-600"
                    >
                      <Avatar name={personName(id)} size="xs" className="h-4 w-4 text-[7px]" />
                      {personName(id)}
                    </span>
                  ))}
                </div>

                <div className="mt-4 grid gap-4 lg:grid-cols-3">
                  <div className="lg:col-span-1">
                    <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-ink-400">
                      Discussion
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-ink-600">{note.discussion}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-brand-600">
                      Decisions
                    </p>
                    <p className="mt-1.5 whitespace-pre-line text-xs leading-relaxed text-ink-600">
                      {note.decisions}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-amber-600">
                      Action items
                    </p>
                    <p className="mt-1.5 whitespace-pre-line text-xs leading-relaxed text-ink-600">
                      {note.action_items}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-ink-900/[0.05] pt-3">
                  <p className="text-[10px] text-ink-400">
                    AI summaries are drafts until an attendee confirms them.
                  </p>
                  {!note.ai_summary_confirmed_by &&
                  (note.attendees.includes(userId ?? '') || canManageReports) ? (
                    <Button size="sm" variant="outline" onClick={() => confirmAiSummary(note)}>
                      Confirm summary
                    </Button>
                  ) : null}
                </div>
              </Card>
            ))}
          {!notes.length ? (
            <EmptyState
              icon={<BookOpen className="h-5 w-5" />}
              title="No meeting notes yet"
              description="Mentors can capture decisions and action items after each 1:1."
            />
          ) : null}
        </div>
      ) : null}

      {!loading && tab === 'feedback' ? (
        <div className="grid gap-4 lg:grid-cols-2">
          {visibleFeedback.length ? (
            visibleFeedback
              .sort((a, b) => (b.created_at ?? '').localeCompare(a.created_at ?? ''))
              .map((row) => {
                const intern = users.find((person) => person.id === row.user_id);
                const author = users.find((person) => person.id === row.from_user_id);
                return (
                  <Card key={row.id} className="p-5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <Avatar name={intern?.name ?? 'Intern'} size="md" />
                        <div>
                          <p className="text-sm font-semibold text-ink-900">{intern?.name}</p>
                          <p className="text-[10px] text-ink-400">
                            {row.period} · from {author?.name}
                          </p>
                        </div>
                      </div>
                      <Badge tone={row.visibility === 'shared' ? 'brand' : 'neutral'}>
                        {row.visibility}
                      </Badge>
                    </div>
                    <dl className="mt-4 space-y-3 text-xs">
                      <div>
                        <dt className="font-semibold text-emerald-700">What went well</dt>
                        <dd className="mt-0.5 leading-relaxed text-ink-600">{row.strengths}</dd>
                      </div>
                      <div>
                        <dt className="font-semibold text-amber-700">What to improve</dt>
                        <dd className="mt-0.5 leading-relaxed text-ink-600">{row.improvements}</dd>
                      </div>
                      <div>
                        <dt className="font-semibold text-brand-700">Support needed</dt>
                        <dd className="mt-0.5 leading-relaxed text-ink-600">{row.support}</dd>
                      </div>
                      <div>
                        <dt className="font-semibold text-ink-700">Goal</dt>
                        <dd className="mt-0.5 leading-relaxed text-ink-600">{row.goal}</dd>
                      </div>
                    </dl>
                  </Card>
                );
              })
          ) : (
            <EmptyState
              className="lg:col-span-2"
              icon={<ThumbsUp className="h-5 w-5" />}
              title="No feedback visible to you"
              description="Feedback is private by default. Mentors can share a summary after each review."
            />
          )}
        </div>
      ) : null}

      {/* ------------------------------- Composer ------------------------------- */}
      <Dialog
        open={composerOpen}
        onClose={() => setComposerOpen(false)}
        title={editing ? 'Edit weekly report' : 'New weekly report'}
        description="Status, blockers and hours come from you. The AI draft is a starting point, not a submission."
        size="xl"
        footer={
          <>
            <Button variant="ghost" onClick={() => setComposerOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="outline"
              onClick={reportForm.handleSubmit((values) => saveReport(values, 'draft'))}
            >
              Save draft
            </Button>
            <Button
              icon={<Send className="h-4 w-4" />}
              onClick={reportForm.handleSubmit((values) => saveReport(values, 'submitted'))}
            >
              Submit for review
            </Button>
          </>
        }
      >
        <form onSubmit={reportForm.handleSubmit((values) => saveReport(values, 'submitted'))} className="space-y-4">
          <div className="flex flex-col gap-3 rounded-xl border border-brand-100 bg-[#e4e9ff] p-3.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-2.5">
              <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
              <div>
                <p className="text-xs font-semibold text-ink-900">Draft from my board</p>
                <p className="text-[10px] leading-relaxed text-ink-500">
                  Reads your tasks and next calendar item. Never invents hours or outcomes.
                </p>
              </div>
            </div>
            <Button
              type="button"
              size="sm"
              variant="secondary"
              loading={drafting}
              onClick={draftWithAI}
            >
              {usedAI ? 'Regenerate draft' : 'Draft with AI'}
            </Button>
          </div>

          {aiPreview ? (
            <div className="rounded-xl border border-violet-200 bg-violet-50/50 p-4">
              <div className="flex items-center justify-between">
                <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wide text-violet-700">
                  <Sparkles className="h-3 w-3" /> {AI_DISCLAIMER}
                </p>
                <button
                  type="button"
                  onClick={() => setAiPreview(null)}
                  className="text-[10px] font-semibold text-violet-700 hover:underline"
                >
                  Hide
                </button>
              </div>
              <RichText text={aiPreview} className="mt-2 text-xs" />
              <p className="mt-2 text-[10px] text-violet-700">
                Fields below were filled from this draft. Edit them, then submit. Saving records you
                as the reviewer.
              </p>
            </div>
          ) : null}

          <div className="grid gap-4 sm:grid-cols-2">
            <Select
              label="Report for"
              {...reportForm.register('user_id')}
              error={reportForm.formState.errors.user_id?.message}
              disabled={!canManageReports}
            >
              {internUsers.map((intern) => (
                <option key={intern.id} value={intern.id}>
                  {intern.name}
                </option>
              ))}
            </Select>
            <Input
              label="Week of"
              type="date"
              {...reportForm.register('week_of')}
              error={reportForm.formState.errors.week_of?.message}
            />
          </div>

          <Textarea
            label="Done"
            rows={4}
            placeholder="• Shipped the notification preferences form (#142)"
            {...reportForm.register('done')}
            error={reportForm.formState.errors.done?.message}
          />
          <Textarea
            label="In progress"
            rows={3}
            placeholder="• Onboarding checklist component — 60% complete"
            {...reportForm.register('in_progress')}
            error={reportForm.formState.errors.in_progress?.message}
          />
          <Textarea
            label="Planned next week"
            rows={3}
            placeholder="• Finish the checklist and demo it at the Friday review"
            {...reportForm.register('next_week')}
            error={reportForm.formState.errors.next_week?.message}
          />
          <div className="grid gap-4 sm:grid-cols-[1fr_140px]">
            <Textarea
              label="Blockers / help needed"
              rows={3}
              placeholder="• Need the Lumen token date from Leah before I can finish the keyboard fix."
              {...reportForm.register('blockers')}
            />
            <Input
              label="Hours logged"
              type="number"
              min={0}
              max={80}
              step={0.5}
              {...reportForm.register('hours')}
              error={reportForm.formState.errors.hours?.message}
            />
          </div>
          <p className="text-[10px] leading-relaxed text-ink-400">
            Submitting notifies your mentor. Reports are visible to the intern, their mentor, the
            program coordinator and HR. Private feedback never appears in reports or AI answers.
          </p>
        </form>
      </Dialog>

      {/* ------------------------------ Report detail ---------------------------- */}
      <Sheet
        open={Boolean(selectedReport)}
        onClose={() => setSelectedReport(null)}
        title={
          selectedReport
            ? `${personName(selectedReport.user_id)} · week of ${formatDate(
                selectedReport.week_of,
                'MMM d',
              )}`
            : 'Report'
        }
        subtitle={
          selectedReport ? (
            <span className="flex flex-wrap items-center gap-2">
              <Badge tone={REPORT_STATUS_META[selectedReport.status].tone}>
                {REPORT_STATUS_META[selectedReport.status].label}
              </Badge>
              <span>{selectedReport.hours} hours logged</span>
              {selectedReport.ai_draft_reviewed_by ? (
                <span>· AI draft reviewed by {personName(selectedReport.ai_draft_reviewed_by)}</span>
              ) : null}
            </span>
          ) : undefined
        }
        footer={
          selectedReport ? (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Button
                variant="ghost"
                size="sm"
                icon={<Download className="h-3.5 w-3.5" />}
                onClick={() =>
                  downloadText(
                    `weekly-report-${selectedReport.week_of}.md`,
                    toMarkdown(selectedReport, personName(selectedReport.user_id)),
                  )
                }
              >
                Export markdown
              </Button>
              <div className="flex items-center gap-2">
                {(selectedReport.user_id === userId || canManageReports) &&
                selectedReport.status !== 'reviewed' ? (
                  <Button variant="outline" size="sm" onClick={() => openComposer(selectedReport)}>
                    Edit
                  </Button>
                ) : null}
                {canManageReports && selectedReport.status === 'submitted' ? (
                  <Button
                    size="sm"
                    icon={<CheckCircle2 className="h-3.5 w-3.5" />}
                    onClick={() => markReviewed(selectedReport)}
                  >
                    Mark reviewed
                  </Button>
                ) : null}
              </div>
            </div>
          ) : null
        }
      >
        {selectedReport ? (
          <div className="space-y-6">
            {[
              { label: 'Done', value: selectedReport.done, tone: 'text-emerald-700' },
              { label: 'In progress', value: selectedReport.in_progress, tone: 'text-brand-700' },
              { label: 'Planned next week', value: selectedReport.next_week, tone: 'text-violet-700' },
            ].map((section) => (
              <div key={section.label}>
                <p className={`text-[11px] font-bold uppercase tracking-[0.1em] ${section.tone}`}>
                  {section.label}
                </p>
                <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-ink-600">
                  {section.value}
                </p>
              </div>
            ))}
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-rose-600">
                Blockers / help needed
              </p>
              <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-ink-600">
                {selectedReport.blockers || 'None recorded.'}
              </p>
            </div>
            <div className="rounded-xl bg-canvas px-4 py-3 text-[10px] leading-relaxed text-ink-400">
              Status changes and reviews are audit-logged. AI drafts are labelled and must be
              reviewed by the intern before submission.
            </div>
          </div>
        ) : null}
      </Sheet>

      {/* -------------------------------- Note dialog ---------------------------- */}
      <Dialog
        open={noteOpen}
        onClose={() => setNoteOpen(false)}
        title="Add 1:1 or meeting notes"
        description="Capture decisions and action items while they are fresh. AI summaries need attendee confirmation."
        size="lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => setNoteOpen(false)}>
              Cancel
            </Button>
            <Button form="note-form" type="submit">
              Save notes
            </Button>
          </>
        }
      >
        <form id="note-form" onSubmit={noteForm.handleSubmit(saveNote)} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-[1fr_160px]">
            <Input
              label="Title"
              placeholder="1:1 — Arjun × Sara"
              {...noteForm.register('title')}
              error={noteForm.formState.errors.title?.message}
            />
            <Input
              label="Date"
              type="date"
              {...noteForm.register('date')}
              error={noteForm.formState.errors.date?.message}
            />
          </div>
          <div>
            <p className="field-label">Attendees</p>
            <div className="grid max-h-36 gap-1.5 overflow-y-auto rounded-xl border border-ink-900/[0.07] p-2.5 scroll-thin sm:grid-cols-2">
              {users
                .filter((person) => person.active)
                .map((person) => {
                  const selected = (noteForm.watch('attendees') ?? []).includes(person.id);
                  return (
                    <label
                      key={person.id}
                      className="flex cursor-pointer items-center gap-2 rounded-lg px-1.5 py-1 text-xs text-ink-600 hover:bg-canvas"
                    >
                      <input
                        type="checkbox"
                        checked={selected}
                        onChange={(event) => {
                          const current = noteForm.getValues('attendees') ?? [];
                          noteForm.setValue(
                            'attendees',
                            event.target.checked
                              ? [...current, person.id]
                              : current.filter((id) => id !== person.id),
                            { shouldValidate: true },
                          );
                        }}
                        className="h-3.5 w-3.5 rounded border-ink-900/20 text-brand-600"
                      />
                      {person.name}
                    </label>
                  );
                })}
            </div>
            {noteForm.formState.errors.attendees ? (
              <p className="mt-1 text-xs font-medium text-rose-600">
                {noteForm.formState.errors.attendees.message}
              </p>
            ) : null}
          </div>
          <Textarea
            label="Discussion"
            rows={3}
            placeholder="What was covered? Keep it factual."
            {...noteForm.register('discussion')}
            error={noteForm.formState.errors.discussion?.message}
          />
          <Textarea
            label="Decisions"
            rows={2}
            placeholder="One decision per line."
            {...noteForm.register('decisions')}
            error={noteForm.formState.errors.decisions?.message}
          />
          <Textarea
            label="Action items"
            rows={3}
            placeholder="Owner — action — due date"
            {...noteForm.register('action_items')}
            error={noteForm.formState.errors.action_items?.message}
          />
        </form>
      </Dialog>

      {/* ------------------------------- Feedback form --------------------------- */}
      <Dialog
        open={feedbackOpen}
        onClose={() => setFeedbackOpen(false)}
        title="Give structured feedback"
        description="Private by default. Never include confidential client details or medical information."
        size="lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => setFeedbackOpen(false)}>
              Cancel
            </Button>
            <Button form="feedback-form" type="submit">
              Save feedback
            </Button>
          </>
        }
      >
        <form id="feedback-form" onSubmit={feedbackForm.handleSubmit(saveFeedback)} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <Select
              label="Intern"
              {...feedbackForm.register('user_id')}
              error={feedbackForm.formState.errors.user_id?.message}
            >
              {internUsers.map((intern) => (
                <option key={intern.id} value={intern.id}>
                  {intern.name}
                </option>
              ))}
            </Select>
            <Input
              label="Period"
              placeholder="Week 3"
              {...feedbackForm.register('period')}
              error={feedbackForm.formState.errors.period?.message}
            />
            <Select label="Visibility" {...feedbackForm.register('visibility')}>
              <option value="private">Private (intern, mentor, coordinator)</option>
              <option value="shared">Shared with mentor</option>
            </Select>
          </div>
          <Textarea
            label="What went well"
            rows={3}
            {...feedbackForm.register('strengths')}
            error={feedbackForm.formState.errors.strengths?.message}
          />
          <Textarea
            label="What to improve"
            rows={3}
            {...feedbackForm.register('improvements')}
            error={feedbackForm.formState.errors.improvements?.message}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Textarea
              label="Support needed"
              rows={2}
              {...feedbackForm.register('support')}
              error={feedbackForm.formState.errors.support?.message}
            />
            <Textarea
              label="Goal for next period"
              rows={2}
              {...feedbackForm.register('goal')}
              error={feedbackForm.formState.errors.goal?.message}
            />
          </div>
          <p className="flex items-start gap-2 rounded-xl bg-canvas px-3 py-2 text-[10px] leading-relaxed text-ink-400">
            <FileText className="mt-0.5 h-3 w-3 shrink-0" />
            Feedback is about the work, never the person. The midpoint review on Dec 18 pulls these
            themes into one summary.
          </p>
        </form>
      </Dialog>
    </div>
  );
}
