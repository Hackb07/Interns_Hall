import { AI_DISCLAIMER } from './http.ts';

export interface AISource {
  type: 'resource' | 'faq' | 'policy' | 'task' | 'project' | 'event' | 'report';
  id: string;
  title: string;
  url?: string;
}

export interface PortalData {
  resources: Array<Record<string, unknown>>;
  faqs: Array<Record<string, unknown>>;
  policies: Array<Record<string, unknown>>;
  tasks: Array<Record<string, unknown>>;
  events: Array<Record<string, unknown>>;
  projects: Array<Record<string, unknown>>;
  reports: Array<Record<string, unknown>>;
  onboarding_checklists: Array<Record<string, unknown>>;
  announcements: Array<Record<string, unknown>>;
  users: Array<Record<string, unknown>>;
}

const STOPWORDS = new Set([
  'the', 'a', 'an', 'and', 'or', 'to', 'of', 'for', 'in', 'on', 'at', 'is', 'are',
  'my', 'me', 'i', 'what', 'where', 'when', 'how', 'do', 'does', 'can', 'should',
  'with', 'this', 'that', 'it', 'be', 'need', 'please', 'tell', 'about', 'from',
]);

function terms(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter((word) => word.length > 2 && !STOPWORDS.has(word));
}

function score(text: string, queryTerms: string[]) {
  const haystack = text.toLowerCase();
  return queryTerms.reduce((total, term) => total + (haystack.includes(term) ? 1 : 0), 0);
}

function str(value: unknown, fallback = '') {
  return typeof value === 'string' ? value : fallback;
}

function dateOnly(value: unknown) {
  if (!value) return 'no date';
  return new Date(String(value)).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function daysUntil(value: unknown) {
  const due = new Date(String(value));
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  due.setHours(0, 0, 0, 0);
  return Math.round((due.getTime() - today.getTime()) / 86_400_000);
}

function userName(data: PortalData, id: unknown) {
  const found = data.users.find((user) => user.id === id);
  return str(found?.name, 'Unassigned');
}

function taskUrl(id: unknown) {
  return `/tasks?task=${encodeURIComponent(str(id))}`;
}

function resourceUrl(resource: Record<string, unknown>) {
  const value = str(resource.url_or_body);
  return /^https?:\/\//i.test(value) ? value : `/resources?resource=${resource.id}`;
}

function projectUrl(id: unknown) {
  return `/projects?project=${encodeURIComponent(str(id))}`;
}

function sourceList(data: PortalData, queryTerms: string[]): AISource[] {
  const candidates: Array<AISource & { body: string }> = [
    ...data.resources.map((row) => ({
      type: 'resource' as const,
      id: str(row.id),
      title: str(row.title),
      url: resourceUrl(row),
      body: `${str(row.title)} ${str(row.url_or_body)} ${(row.tags as string[] | undefined)?.join(' ') ?? ''}`,
    })),
    ...data.faqs.map((row) => ({
      type: 'faq' as const,
      id: str(row.id),
      title: str(row.question),
      url: '/resources?tab=faqs',
      body: `${str(row.question)} ${str(row.answer)}`,
    })),
    ...data.policies.map((row) => ({
      type: 'policy' as const,
      id: str(row.id),
      title: str(row.title),
      url: '/resources?tab=policies',
      body: `${str(row.title)} ${str(row.body)}`,
    })),
  ];
  return candidates
    .map((item) => ({ item, score: score(item.body, queryTerms) }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)
    .map(({ item }) => ({
      type: item.type,
      id: item.id,
      title: item.title,
      url: item.url,
    }));
}

function atRiskAnswer(data: PortalData) {
  const risks = data.tasks
    .filter((task) => {
      const status = str(task.status);
      if (status === 'Done') return false;
      return status === 'Blocked' || daysUntil(task.due_date) <= 7;
    })
    .sort((a, b) => str(a.due_date).localeCompare(str(b.due_date)))
    .slice(0, 8);

  if (!risks.length) {
    return {
      answer: `No tasks are blocked or due in the next 7 days in the rows your role can see.\n\n${AI_DISCLAIMER}.`,
      sources: [] as AISource[],
      feature: 'deadline-risk',
    };
  }

  const lines = risks.map((task) => {
    const status = str(task.status);
    const reason =
      status === 'Blocked'
        ? str(task.blocked_reason, 'Blocked — reason is not recorded.')
        : daysUntil(task.due_date) < 0
          ? `${Math.abs(daysUntil(task.due_date))} day(s) overdue.`
          : `Due in ${daysUntil(task.due_date)} day(s).`;
    return `- **${str(task.id)} — ${str(task.title)}** · ${userName(data, task.assignee_id)} · due ${dateOnly(task.due_date)} · ${status} — ${reason}`;
  });

  return {
    answer: `**At-risk tasks**\n${lines.join('\n')}\n\nThese are advisory flags from status, blockers and due dates. The Coordinator decides escalation, and the mentor confirms any date change.\n\n${AI_DISCLAIMER}.`,
    sources: risks.map((task) => ({
      type: 'task' as const,
      id: str(task.id),
      title: `${str(task.id)} — ${str(task.title)}`,
      url: taskUrl(task.id),
    })),
    feature: 'deadline-risk',
  };
}

function onboardingAnswer(data: PortalData) {
  const open = data.onboarding_checklists
    .filter((step) => !step.done)
    .sort((a, b) => Number(a.position ?? 0) - Number(b.position ?? 0))
    .slice(0, 8);
  const policy = data.policies.find((row) => /ai/i.test(str(row.title)));
  const sources: AISource[] = [
    ...open.map((step) => ({
      type: 'resource' as const,
      id: str(step.id),
      title: `Checklist: ${str(step.step)}`,
      url: '/onboarding',
    })),
    ...(policy
      ? [{
          type: 'policy' as const,
          id: str(policy.id),
          title: str(policy.title),
          url: '/resources?tab=policies',
        }]
      : []),
  ];

  const lines = open.map(
    (step) =>
      `- ${str(step.step)} — due ${dateOnly(step.due_date)} (owner: ${userName(data, step.owner_id)})`,
  );
  return {
    answer: `${open.length ? `**Open onboarding steps**\n${lines.join('\n')}` : 'All onboarding steps are complete.'}\n\n${policy ? `The **${str(policy.title)}** (v${str(policy.version)}) explains what may be pasted into AI prompts: approved docs and your own work, never credentials, personal data or client confidential information.` : ''}\n\n${AI_DISCLAIMER}.`,
    sources,
    feature: 'onboarding',
  };
}

function reportAnswer(data: PortalData, userId: string) {
  const myTasks = data.tasks.filter((task) => task.assignee_id === userId);
  const done = myTasks.filter((task) => str(task.status) === 'Done');
  const open = myTasks.filter((task) => str(task.status) !== 'Done');
  const lines = [
    `**Week of ${new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}**`,
    '',
    '**Done**',
    ...(done.length ? done.map((task) => `- ${str(task.id)} — ${str(task.title)}`) : ['- No tasks marked Done yet. Add only work you actually completed.']),
    '',
    '**In progress**',
    ...(open.length ? open.map((task) => `- ${str(task.id)} — ${str(task.title)} (${str(task.status)})`) : ['- Nothing in progress in your board.']),
    '',
    '**Planned next week**',
    '- Complete the highest-priority open task and request review before the deadline.',
    '',
    '**Blockers / help needed**',
    ...(open.filter((task) => str(task.status) === 'Blocked').map((task) => `- ${str(task.id)}: ${str(task.blocked_reason, 'blocked')} (owner: ${userName(data, task.blocker_owner_id)})`)),
    ...(open.some((task) => str(task.status) === 'Blocked') ? [] : ['- None recorded. Keep this honest — a blocker is useful information.']),
    '',
    '**Hours logged:** add your real hours before submitting.',
  ];
  return {
    answer: `${lines.join('\n')}\n\n${AI_DISCLAIMER}. Edit every line, confirm the hours, then submit as yourself.`,
    sources: myTasks.slice(0, 6).map((task) => ({
      type: 'task' as const,
      id: str(task.id),
      title: `${str(task.id)} — ${str(task.title)}`,
      url: taskUrl(task.id),
    })),
    feature: 'weekly-report',
  };
}

function breakdownAnswer(data: PortalData, project: Record<string, unknown> | undefined) {
  if (!project) {
    return {
      answer: `I can draft a breakdown, but I need a project. Open /projects, choose one, then ask again. No task cards were created.\n\n${AI_DISCLAIMER}.`,
      sources: [] as AISource[],
      feature: 'task-breakdown',
    };
  }
  const existing = data.tasks.filter((task) => task.project_id === project.id).slice(0, 4);
  const cards = [
    `Map the scope and dependencies for ${str(project.name)}. Deliverable: a one-page brief with risks.`,
    'Build the smallest end-to-end slice and demo it internally.',
    'Add acceptance criteria, edge cases and tests for the slice.',
    'Write the handover note: setup, decisions and open questions.',
    'Run a review against the definition of done and record follow-ups.',
  ];
  return {
    answer: `**Draft task cards for ${str(project.name)}**\n${cards.map((card, index) => `${index + 1}. ${card} (acceptance criteria required; no owner assigned)`).join('\n')}\n\n${existing.length ? `Existing board items to avoid duplicating: ${existing.map((task) => str(task.id)).join(', ')}.` : ''}\n\nA mentor must approve owners, priorities and dates before these go on the board.\n\n${AI_DISCLAIMER}.`,
    sources: [{
      type: 'project' as const,
      id: str(project.id),
      title: str(project.name),
      url: projectUrl(project.id),
    }],
    feature: 'task-breakdown',
  };
}

export function buildAnswer(question: string, data: PortalData, userId: string) {
  const normalized = question.toLowerCase();
  const queryTerms = terms(question);

  if (/at.?risk|overdue|deadline|due (this|next)|blocked/.test(normalized)) {
    return atRiskAnswer(data);
  }
  if (/onboard|first day|checklist|policy|policies|account|setup|ai use/.test(normalized)) {
    return onboardingAnswer(data);
  }
  if (/draft.*(report|week)|weekly (status|report)|status report/.test(normalized)) {
    return reportAnswer(data, userId);
  }
  if (/break.*down|task cards|turn .* into tasks/.test(normalized)) {
    const project = data.projects.find((row) =>
      normalized.includes(str(row.name).toLowerCase().split(' ')[0]),
    ) ?? data.projects[0];
    return breakdownAnswer(data, project);
  }

  const policies = data.policies
    .map((row) => ({ row, score: score(`${str(row.title)} ${str(row.body)}`, queryTerms) }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score);
  const faqs = data.faqs
    .map((row) => ({ row, score: score(`${str(row.question)} ${str(row.answer)}`, queryTerms) }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score);
  const resources = data.resources
    .map((row) => ({
      row,
      score: score(
        `${str(row.title)} ${str(row.url_or_body)} ${(row.tags as string[] | undefined)?.join(' ') ?? ''}`,
        queryTerms,
      ),
    }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score);

  const best = [
    policies[0] ? { kind: 'policy' as const, row: policies[0].row } : null,
    faqs[0] ? { kind: 'faq' as const, row: faqs[0].row } : null,
    resources[0] ? { kind: 'resource' as const, row: resources[0].row } : null,
  ].filter(Boolean) as Array<{ kind: 'policy' | 'faq' | 'resource'; row: Record<string, unknown> }>;

  if (!best.length) {
    return {
      answer: `I could not find an approved resource, FAQ or policy that answers that. I will not invent an answer. Ask your mentor or the Program Coordinator, or add the missing document in Resources.\n\n${AI_DISCLAIMER}.`,
      sources: [] as AISource[],
      feature: 'knowledge-search',
    };
  }

  const lines = best.map(({ kind, row }) => {
    if (kind === 'policy') {
      return `- **${str(row.title)} (v${str(row.version)})** — ${str(row.body).slice(0, 420)}${str(row.body).length > 420 ? '…' : ''}`;
    }
    if (kind === 'faq') {
      return `- **${str(row.question)}** — ${str(row.answer)}`;
    }
    return `- **${str(row.title)}** — ${str(row.url_or_body).slice(0, 380)}${str(row.url_or_body).length > 380 ? '…' : ''}`;
  });

  return {
    answer: `**Grounded in approved portal sources**\n${lines.join('\n')}\n\nCheck each source before acting. If a source is out of date, report the answer so the AI Owner can fix it.\n\n${AI_DISCLAIMER}.`,
    sources: sourceList(data, queryTerms),
    feature: 'knowledge-search',
  };
}

export function buildWeeklyDraft(data: PortalData, userId: string, weekOf: string) {
  const draft = reportAnswer(data, userId);
  return {
    text: `${draft.answer.replace(`\n\n${AI_DISCLAIMER}. Edit every line, confirm the hours, then submit as yourself.`, '')}\n\n**Week of:** ${weekOf}`,
    sources: draft.sources,
  };
}
