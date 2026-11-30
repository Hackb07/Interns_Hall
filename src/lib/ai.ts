import { addDays, differenceInCalendarDays, format, parseISO } from 'date-fns';
import type {
  AISource,
  Database,
  Project,
  Task,
  User,
} from '@/types/db';
import { daysUntil, formatDate, formatDayMonth, isOverdue, truncate } from '@/lib/utils';

const STOP_WORDS = new Set([
  'the',
  'a',
  'an',
  'and',
  'or',
  'of',
  'to',
  'in',
  'on',
  'for',
  'is',
  'are',
  'was',
  'were',
  'do',
  'does',
  'how',
  'what',
  'where',
  'when',
  'who',
  'why',
  'can',
  'i',
  'my',
  'me',
  'we',
  'our',
  'you',
  'your',
  'it',
  'this',
  'that',
  'with',
  'about',
  'from',
  'at',
  'by',
  'be',
  'should',
  'would',
  'could',
  'use',
  'using',
  'find',
  'need',
  'please',
  'give',
  'show',
  'tell',
]);

function terms(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter((word) => word.length > 2 && !STOP_WORDS.has(word));
}

function score(queryTerms: string[], text: string, titleBoost = 2) {
  const haystack = text.toLowerCase();
  return queryTerms.reduce((total, term) => {
    if (!haystack.includes(term)) return total;
    const occurrences = haystack.split(term).length - 1;
    return total + Math.min(occurrences, 4) * (titleBoost > 1 ? 1 : 1);
  }, 0);
}

function snippet(text: string, query: string, length = 220) {
  const clean = text.replace(/\s+/g, ' ').trim();
  const first = terms(query)[0];
  const index = first ? clean.toLowerCase().indexOf(first) : -1;
  if (index < 0) return truncate(clean, length);
  const start = Math.max(0, index - 70);
  return `${start > 0 ? '…' : ''}${clean.slice(start, start + length).trim()}…`;
}

interface Ranked {
  source: AISource;
  score: number;
  snippet: string;
}

export function searchApproved(db: Database, query: string): Ranked[] {
  const queryTerms = terms(query);
  if (!queryTerms.length) return [];
  const results: Ranked[] = [];

  for (const resource of db.resources.filter((row) => row.approved)) {
    const text = `${resource.title} ${resource.tags.join(' ')} ${resource.url_or_body}`;
    const value = score(queryTerms, text) + score(queryTerms, resource.title, 3);
    if (value > 0) {
      results.push({
        score: value,
        snippet: snippet(resource.url_or_body, query),
        source: {
          type: 'resource',
          id: resource.id,
          title: resource.title,
          url: `/resources?resource=${resource.id}`,
        },
      });
    }
  }

  for (const faq of db.faqs.filter((row) => row.approved)) {
    const text = `${faq.question} ${faq.answer}`;
    const value = score(queryTerms, text) + score(queryTerms, faq.question, 3);
    if (value > 0) {
      results.push({
        score: value,
        snippet: snippet(faq.answer, query),
        source: {
          type: 'faq',
          id: faq.id,
          title: faq.question,
          url: `/resources?tab=faqs&faq=${faq.id}`,
        },
      });
    }
  }

  for (const policy of db.policies.filter((row) => row.approved)) {
    const text = `${policy.title} ${policy.body}`;
    const value = score(queryTerms, text) + score(queryTerms, policy.title, 3);
    if (value > 0) {
      results.push({
        score: value,
        snippet: snippet(policy.body, query),
        source: {
          type: 'policy',
          id: policy.id,
          title: `${policy.title} (v${policy.version})`,
          url: `/resources?tab=policies&policy=${policy.id}`,
        },
      });
    }
  }

  return results.sort((a, b) => b.score - a.score).slice(0, 4);
}

export function atRiskTasks(db: Database): Task[] {
  const today = new Date();
  return db.tasks
    .filter((task) => {
      if (task.status === 'Done') return false;
      if (task.status === 'Blocked') return true;
      const due = parseISO(task.due_date);
      return due <= addDays(today, 7);
    })
    .sort((a, b) => a.due_date.localeCompare(b.due_date));
}

function riskReason(task: Task): string {
  if (task.status === 'Blocked') {
    return `Blocked: ${task.blocked_reason ?? 'no reason recorded'}`;
  }
  if (isOverdue(task.due_date, task.status)) {
    const overdueBy = Math.abs(daysUntil(task.due_date));
    return `Overdue by ${overdueBy} day${overdueBy === 1 ? '' : 's'}, still in ${task.status}`;
  }
  const remaining = daysUntil(task.due_date);
  return `Due in ${remaining} day${remaining === 1 ? '' : 's'}, still in ${task.status}`;
}

function ownerName(db: Database, id: string) {
  return db.users.find((user) => user.id === id)?.name ?? 'Unassigned';
}

function projectFor(db: Database, id: string) {
  return db.projects.find((project) => project.id === id);
}

function sourceForTask(db: Database, task: Task): AISource {
  return {
    type: 'task',
    id: task.id,
    title: `${task.id} · ${task.title}`,
    url: `/tasks?task=${task.id}`,
  };
}

function sourceForProject(project: Project): AISource {
  return {
    type: 'project',
    id: project.id,
    title: project.name,
    url: `/projects?project=${project.id}`,
  };
}

function findProject(db: Database, query: string): Project | undefined {
  const q = query.toLowerCase();
  return (
    db.projects.find(
      (project) =>
        q.includes(project.name.toLowerCase()) ||
        q.includes(project.code.toLowerCase()) ||
        project.name
          .toLowerCase()
          .split(/[^a-z]+/)
          .filter((token) => token.length > 3)
          .some((token) => q.includes(token)),
    ) ?? db.projects.find((project) => project.status === 'active')
  );
}

export function buildWeeklyDigest(db: Database, user: User): string {
  const mine = db.tasks.filter(
    (task) => task.assignee_id === user.id && task.status !== 'Done',
  );
  const dueThisWeek = mine.filter((task) => {
    const remaining = daysUntil(task.due_date);
    return remaining >= 0 && remaining <= 7;
  });
  const blocked = mine.filter((task) => task.status === 'Blocked');
  const reviews = db.tasks.filter(
    (task) => task.mentor_id === user.id && task.status === 'In Review',
  );
  const nextEvent = [...db.events]
    .filter((event) => new Date(event.start_at) >= new Date())
    .sort((a, b) => a.start_at.localeCompare(b.start_at))[0];
  const announcement = [...db.announcements].sort((a, b) =>
    b.published_at.localeCompare(a.published_at),
  )[0];

  const lines = [
    `**Your week ahead · ${format(new Date(), 'EEEE, MMM d')}**`,
    `• ${dueThisWeek.length} task${dueThisWeek.length === 1 ? '' : 's'} due in the next 7 days${
      dueThisWeek.length
        ? ` — ${dueThisWeek.map((task) => `${task.id} (${formatDate(task.due_date)})`).join(', ')}`
        : ''
    }.`,
    `• ${blocked.length} blocked task${blocked.length === 1 ? '' : 's'}${
      blocked.length
        ? ` — ${blocked.map((task) => task.id).join(', ')}. Owners are listed on the cards.`
        : ''
    }.`,
    reviews.length
      ? `• ${reviews.length} review${reviews.length === 1 ? '' : 's'} waiting on you: ${reviews
          .map((task) => task.id)
          .join(', ')}.`
      : '• No reviews waiting on you right now.',
    nextEvent
      ? `• Next on the calendar: ${nextEvent.title} — ${formatDayMonth(nextEvent.start_at)}.`
      : '• No upcoming events on the calendar.',
    announcement
      ? `• Latest announcement: “${announcement.title}”.`
      : '• No new announcements.',
  ];
  return lines.join('\n');
}

export function draftWeeklyReport(db: Database, user: User): string {
  const mine = db.tasks.filter((task) => task.assignee_id === user.id);
  const done = mine.filter((task) => task.status === 'Done');
  const inProgress = mine.filter((task) => task.status === 'In Progress');
  const toDo = mine.filter((task) => task.status === 'To Do' || task.status === 'Backlog');
  const blocked = mine.filter((task) => task.status === 'Blocked');
  const report = db.reports.find((row) => row.user_id === user.id);

  const doneLines = done.length
    ? done.map((task) => `• ${task.title} (${task.id})`).join('\n')
    : '• Nothing marked Done this week yet — add what shipped.';
  const progressLines = inProgress.length
    ? inProgress.map((task) => `• ${task.title} (${task.id}) — ${riskReason(task)}`).join('\n')
    : '• No work in progress.';
  const nextLines = toDo.length
    ? toDo.map((task) => `• ${task.title} (${task.id})`).join('\n')
    : '• Pick the next task with your mentor.';
  const blockerLines = blocked.length
    ? blocked
        .map(
          (task) =>
            `• ${task.id} — ${task.blocked_reason ?? 'blocked'} (owner: ${ownerName(
              db,
              task.blocker_owner_id ?? task.mentor_id,
            )}). Can this be unblocked before Friday?`,
        )
        .join('\n')
    : '• No blockers. Is there anything you need help with next week?';

  return [
    `**Week of ${format(new Date(), 'MMM d, yyyy')}**`,
    '',
    '**Done**',
    doneLines,
    '',
    '**In progress**',
    progressLines,
    '',
    '**Planned next week**',
    nextLines,
    '',
    '**Blockers / help needed**',
    blockerLines,
    '',
    `**Hours logged:** ${report?.hours ?? '—'} (confirm before submitting)`,
    '',
    `**AI draft reviewed by:** _pending review_`,
  ].join('\n');
}

export function buildTaskBreakdown(db: Database, query: string): { text: string; sources: AISource[] } {
  const project = findProject(db, query);
  if (!project) {
    return {
      text: 'I could not find an active project to break down. Name the project (for example “Atlas” or “Lumen”) and I will draft task cards with acceptance criteria.',
      sources: [],
    };
  }
  const shortGoal = truncate(project.goal.replace(/\.$/, ''), 110);
  const cards = [
    {
      title: `Map the data and states for ${project.code}`,
      criteria:
        'Sources listed; edge cases named; permission rules confirmed; no implementation yet.',
    },
    {
      title: `Build the primary ${project.code} flow`,
      criteria: `${shortGoal} The happy path works end to end and is demoable.`,
    },
    {
      title: `Handle empty, loading and error states`,
      criteria: 'Each state has copy and a next action; no layout shift; keyboard accessible.',
    },
    {
      title: `Add validation and negative tests`,
      criteria: 'Invalid input rejected with a clear message; tests cover the critical path.',
    },
    {
      title: `Write the demo script and usage notes`,
      criteria: 'Three-minute script, one known limitation, source links included.',
    },
  ];

  return {
    text: [
      `**Draft task cards for ${project.name}**`,
      `_Project goal: ${project.goal}_`,
      '',
      ...cards.flatMap((card, index) => [
        `**${index + 1}. ${card.title}**`,
        `Acceptance criteria: ${card.criteria}`,
        '',
      ]),
      'No owners or due dates assigned — a mentor should confirm scope and sequence before these reach the board.',
    ].join('\n'),
    sources: [sourceForProject(project)],
  };
}

export interface LocalAnswer {
  answer: string;
  sources: AISource[];
  feature: string;
}

export function generateLocalAnswer(
  db: Database,
  user: User,
  question: string,
): LocalAnswer {
  const q = question.trim();
  const lower = q.toLowerCase();

  if (!q) {
    return {
      answer:
        'Ask me about an approved resource, this week’s deadlines, your tasks, or a project breakdown. I answer from portal data and always show my sources.',
      sources: [],
      feature: 'knowledge-search',
    };
  }

  const wantsReport =
    /(weekly|status)\s+(report|update)|draft.*report|report.*draft/i.test(lower) ||
    (lower.includes('report') && /draft|write|prepare|summar/i.test(lower));

  if (wantsReport) {
    const mine = db.tasks.filter((task) => task.assignee_id === user.id);
    return {
      answer: draftWeeklyReport(db, user),
      sources: mine.slice(0, 5).map((task) => sourceForTask(db, task)),
      feature: 'weekly-report',
    };
  }

  const wantsRisk =
    /at risk|at-risk|overdue|deadline|due soon|slip|late|blocked|blocker|risk/i.test(lower);

  if (wantsRisk) {
    const risks = atRiskTasks(db);
    if (!risks.length) {
      return {
        answer:
          'No tasks are currently overdue or due within the next 7 days. Check the board again after the next standup.',
        sources: [],
        feature: 'deadline-risk',
      };
    }
    const lines = risks.map((task, index) => {
      return `${index + 1}. **${task.id} · ${task.title}** — ${ownerName(
        db,
        task.assignee_id,
      )}, due ${formatDate(task.due_date)}. ${riskReason(task)}`;
    });
    return {
      answer: [
        `**At-risk watchlist · ${formatDate(new Date().toISOString(), 'MMM d')}**`,
        '',
        ...lines,
        '',
        'Advisory only: confirm priorities and new dates at the next board review. Blocked tasks should name an owner who can unblock.',
      ].join('\n'),
      sources: risks.map((task) => sourceForTask(db, task)),
      feature: 'deadline-risk',
    };
  }

  const wantsBreakdown =
    /break.*down|task cards|task breakdown|turn.*goal|split.*task|plan.*project/i.test(lower);
  if (wantsBreakdown) {
    const result = buildTaskBreakdown(db, q);
    return { answer: result.text, sources: result.sources, feature: 'task-breakdown' };
  }

  const wantsDigest = /digest|week ahead|this week|summary|summarize|summarise/i.test(lower);
  if (wantsDigest) {
    return {
      answer: buildWeeklyDigest(db, user),
      sources: [
        ...atRiskTasks(db)
          .filter((task) => task.assignee_id === user.id)
          .slice(0, 3)
          .map((task) => sourceForTask(db, task)),
        ...db.events
          .filter((event) => new Date(event.start_at) >= new Date())
          .slice(0, 2)
          .map((event) => ({
            type: 'event' as const,
            id: event.id,
            title: event.title,
            url: '/calendar',
          })),
      ],
      feature: 'weekly-digest',
    };
  }

  if (/onboard|checklist|first week|day 1|day one/i.test(lower)) {
    const pending = db.onboarding_checklists
      .filter((step) => !step.done)
      .sort((a, b) => a.position - b.position);
    return {
      answer: [
        `**Onboarding · ${pending.length} step${pending.length === 1 ? '' : 's'} remaining**`,
        '',
        ...pending.map(
          (step) =>
            `• ${step.phase}: ${step.step} — due ${formatDate(step.due_date)} (owner: ${ownerName(
              db,
              step.owner_id,
            )})`,
        ),
        '',
        'The full checklist lives on the Onboarding page. You can mark intern-owned steps yourself; ask your mentor or HR if a step is unclear.',
      ].join('\n'),
      sources: [],
      feature: 'onboarding',
    };
  }

  const ranked = searchApproved(db, q);
  if (ranked.length) {
    return {
      answer: [
        `**Here’s what approved sources say**`,
        '',
        ...ranked.map(
          (result, index) =>
            `${index + 1}. **${result.source.title}**\n   ${result.snippet}`,
        ),
        '',
        'I only used approved resources, FAQs and policies. If something is missing, ask your mentor or use “Report wrong answer” so the AI Owner can fix the source.',
      ].join('\n'),
      sources: ranked.map((result) => result.source),
      feature: 'knowledge-search',
    };
  }

  return {
    answer: [
      'I could not find an answer in approved portal sources, so I would rather say so than guess.',
      '',
      'Try asking about:',
      '• “What is due this week?”',
      '• “Draft my weekly report.”',
      '• “Break down the Atlas project into task cards.”',
      '• “Where is the local development setup guide?”',
      '',
      'You can also ask your mentor directly or report this gap to the AI Owner.',
    ].join('\n'),
    sources: [],
    feature: 'knowledge-search',
  };
}

export function riskCountdownLabel(dueDate: string) {
  const remaining = differenceInCalendarDays(parseISO(dueDate), new Date());
  if (remaining < 0) return `${Math.abs(remaining)}d overdue`;
  if (remaining === 0) return 'Due today';
  return `${remaining}d left`;
}

export function sourceTypeLabel(type: AISource['type']) {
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
    case 'report':
      return 'Report';
    default:
      return 'Source';
  }
}
