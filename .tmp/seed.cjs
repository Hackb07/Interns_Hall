var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/lib/seed.ts
var seed_exports = {};
__export(seed_exports, {
  DEMO_ACCOUNT_ORDER: () => DEMO_ACCOUNT_ORDER,
  createSeedDatabase: () => createSeedDatabase
});
module.exports = __toCommonJS(seed_exports);
var users = [
  {
    id: "u-priya",
    name: "Priya Raman",
    email: "priya.raman@northwind.dev",
    role_id: "coordinator",
    team_id: "team-program",
    title: "Program Coordinator",
    active: true,
    location: "Bengaluru",
    bio: "Runs the intern program, owns the portal, calendar and access reviews."
  },
  {
    id: "u-daniel",
    name: "Daniel Okafor",
    email: "daniel.okafor@northwind.dev",
    role_id: "team_lead",
    team_id: "team-platform",
    title: "Platform Team Lead",
    active: true,
    location: "Lagos",
    bio: "Sets project scope and acceptance criteria for the Atlas and Relay workstreams."
  },
  {
    id: "u-nadia",
    name: "Nadia Haddad",
    email: "nadia.haddad@northwind.dev",
    role_id: "team_lead",
    team_id: "team-data",
    title: "Data & Insights Lead",
    active: true,
    location: "Tunis",
    bio: "Owns the metrics layer and reviews every Signal deliverable."
  },
  {
    id: "u-leah",
    name: "Leah Park",
    email: "leah.park@northwind.dev",
    role_id: "team_lead",
    team_id: "team-design",
    title: "Design Lead",
    active: true,
    location: "Seoul",
    bio: "Leads the Lumen refresh and the accessibility bar for every surface."
  },
  {
    id: "u-sara",
    name: "Sara Iyer",
    email: "sara.iyer@northwind.dev",
    role_id: "mentor",
    team_id: "team-platform",
    title: "Engineering Mentor",
    active: true,
    location: "Pune",
    bio: "Mentors Arjun and Emma, reviews PRs and keeps the board honest."
  },
  {
    id: "u-marcus",
    name: "Marcus Chen",
    email: "marcus.chen@northwind.dev",
    role_id: "mentor",
    team_id: "team-data",
    title: "Data Mentor",
    active: true,
    location: "Singapore",
    bio: "Mentors Ravi on modelling, SQL and data quality."
  },
  {
    id: "u-owen",
    name: "Owen Brooks",
    email: "owen.brooks@northwind.dev",
    role_id: "mentor",
    team_id: "team-design",
    title: "Design Mentor",
    active: true,
    location: "Manchester",
    bio: "Mentors Chloe on systems thinking, prototypes and critique habits."
  },
  {
    id: "u-meera",
    name: "Meera Shah",
    email: "meera.shah@northwind.dev",
    role_id: "hr",
    team_id: "team-program",
    title: "People Operations",
    active: true,
    location: "Ahmedabad",
    bio: "Owns onboarding paperwork, policies and the exit checklist."
  },
  {
    id: "u-karthik",
    name: "Karthik Rao",
    email: "karthik.rao@northwind.dev",
    role_id: "data_admin",
    team_id: "team-program",
    title: "Data Administrator",
    active: true,
    location: "Hyderabad",
    bio: "Maintains schema, RLS, sync jobs and backups for the portal."
  },
  {
    id: "u-lena",
    name: "Lena Fischer",
    email: "lena.fischer@northwind.dev",
    role_id: "ai_owner",
    team_id: "team-program",
    title: "AI Program Owner",
    active: true,
    location: "Berlin",
    bio: "Configures the assistant, reviews outputs and owns the guardrails."
  },
  {
    id: "u-arjun",
    name: "Arjun Mehta",
    email: "arjun.mehta@northwind.dev",
    role_id: "intern",
    team_id: "team-platform",
    title: "Frontend Intern",
    active: true,
    location: "Bengaluru",
    bio: "Frontend intern on Atlas. Loves accessible interfaces and small, sharp PRs."
  },
  {
    id: "u-emma",
    name: "Emma Wilson",
    email: "emma.wilson@northwind.dev",
    role_id: "intern",
    team_id: "team-platform",
    title: "Backend Intern",
    active: true,
    location: "Dublin",
    bio: "Backend intern split between Atlas and the Relay notification service."
  },
  {
    id: "u-ravi",
    name: "Ravi Patel",
    email: "ravi.patel@northwind.dev",
    role_id: "intern",
    team_id: "team-data",
    title: "Data Intern",
    active: true,
    location: "Toronto",
    bio: "Data intern building the Signal cohort metrics with an eye on lineage."
  },
  {
    id: "u-chloe",
    name: "Chloe Dubois",
    email: "chloe.dubois@northwind.dev",
    role_id: "intern",
    team_id: "team-design",
    title: "Design Intern",
    active: true,
    location: "Paris",
    bio: "Design intern refreshing Lumen, from tokens to empty-state illustrations."
  }
];
var roles = [
  {
    id: "role-intern",
    name: "intern",
    label: "Intern",
    description: "Owns assigned tasks, reports and their own profile details.",
    permissions: ["read:portal", "write:own-tasks", "write:own-reports"]
  },
  {
    id: "role-mentor",
    name: "mentor",
    label: "Mentor",
    description: "Assigns and reviews intern work, gives feedback and unblocks.",
    permissions: ["read:portal", "write:tasks", "review:tasks", "write:feedback"]
  },
  {
    id: "role-team-lead",
    name: "team_lead",
    label: "Team Lead",
    description: "Defines project scope, milestones and acceptance criteria.",
    permissions: ["read:portal", "write:projects", "write:resources", "review:tasks"]
  },
  {
    id: "role-coordinator",
    name: "coordinator",
    label: "Program Coordinator",
    description: "Runs the program, people, calendar, announcements and access.",
    permissions: ["admin:program", "write:portal", "publish:announcements"]
  },
  {
    id: "role-hr",
    name: "hr",
    label: "People / HR",
    description: "Owns onboarding, policies, compliance and exit paperwork.",
    permissions: ["read:portal", "write:people", "write:onboarding"]
  },
  {
    id: "role-ai-owner",
    name: "ai_owner",
    label: "AI Owner",
    description: "Configures the assistant, reviews outputs and maintains guardrails.",
    permissions: ["read:portal", "admin:ai", "read:ai-audit"]
  },
  {
    id: "role-data-admin",
    name: "data_admin",
    label: "Data Administrator",
    description: "Maintains schema, RLS, sync jobs, backups and notification delivery.",
    permissions: ["read:portal", "admin:data", "read:audit"]
  }
];
var teams = [
  { id: "team-platform", name: "Platform Engineering", lead_id: "u-daniel" },
  { id: "team-data", name: "Data & Insights", lead_id: "u-nadia" },
  { id: "team-design", name: "Product Design", lead_id: "u-leah" },
  { id: "team-program", name: "Program Office", lead_id: "u-priya" }
];
var interns = [
  {
    id: "in-arjun",
    user_id: "u-arjun",
    mentor_id: "u-sara",
    start_date: "2026-11-09",
    end_date: "2027-01-29",
    focus_area: "frontend"
  },
  {
    id: "in-emma",
    user_id: "u-emma",
    mentor_id: "u-sara",
    start_date: "2026-11-09",
    end_date: "2027-01-29",
    focus_area: "backend"
  },
  {
    id: "in-ravi",
    user_id: "u-ravi",
    mentor_id: "u-marcus",
    start_date: "2026-11-09",
    end_date: "2027-01-29",
    focus_area: "data"
  },
  {
    id: "in-chloe",
    user_id: "u-chloe",
    mentor_id: "u-owen",
    start_date: "2026-11-09",
    end_date: "2027-01-29",
    focus_area: "design"
  }
];
var intern_skills = [
  {
    id: "sk-1",
    user_id: "u-arjun",
    skill: "React",
    level: "advanced",
    evidence_url: "https://github.com/example/intern-portal/pull/138"
  },
  {
    id: "sk-2",
    user_id: "u-arjun",
    skill: "TypeScript",
    level: "intermediate",
    evidence_url: null
  },
  {
    id: "sk-3",
    user_id: "u-arjun",
    skill: "Supabase",
    level: "beginner",
    evidence_url: null
  },
  {
    id: "sk-4",
    user_id: "u-arjun",
    skill: "Accessibility",
    level: "beginner",
    evidence_url: "https://github.com/example/intern-portal/pull/142"
  },
  {
    id: "sk-5",
    user_id: "u-emma",
    skill: "Node.js",
    level: "intermediate",
    evidence_url: null
  },
  {
    id: "sk-6",
    user_id: "u-emma",
    skill: "PostgreSQL",
    level: "intermediate",
    evidence_url: null
  },
  {
    id: "sk-7",
    user_id: "u-emma",
    skill: "Testing",
    level: "beginner",
    evidence_url: null
  },
  {
    id: "sk-8",
    user_id: "u-ravi",
    skill: "SQL",
    level: "advanced",
    evidence_url: null
  },
  {
    id: "sk-9",
    user_id: "u-ravi",
    skill: "Python",
    level: "intermediate",
    evidence_url: null
  },
  {
    id: "sk-10",
    user_id: "u-ravi",
    skill: "dbt",
    level: "beginner",
    evidence_url: null
  },
  {
    id: "sk-11",
    user_id: "u-chloe",
    skill: "Figma",
    level: "advanced",
    evidence_url: null
  },
  {
    id: "sk-12",
    user_id: "u-chloe",
    skill: "Design systems",
    level: "intermediate",
    evidence_url: null
  },
  {
    id: "sk-13",
    user_id: "u-chloe",
    skill: "Prototyping",
    level: "intermediate",
    evidence_url: null
  }
];
var projects = [
  {
    id: "p-atlas",
    name: "Atlas \u2014 Onboarding Hub",
    code: "ATL",
    goal: "Turn intern onboarding into a guided, self-serve portal experience that a new cohort can complete without chasing links.",
    scope_in: "Onboarding checklist, policy library, first-week agenda, role-aware dashboard, People directory.",
    scope_out: "Payroll, HRIS integrations, native mobile app, custom email branding.",
    lead_id: "u-daniel",
    status: "active"
  },
  {
    id: "p-signal",
    name: "Signal \u2014 Metrics Explorer",
    code: "SIG",
    goal: "Give program leads a trusted, documented view of cohort health and delivery metrics.",
    scope_in: "Cohort retention, task throughput, report completeness, warehouse conventions and RLS tests.",
    scope_out: "Customer analytics, billing data, external client dashboards.",
    lead_id: "u-nadia",
    status: "active"
  },
  {
    id: "p-lumen",
    name: "Lumen \u2014 Design System Refresh",
    code: "LUM",
    goal: "Refresh the portal UI kit, raise accessibility to WCAG AA and ship reusable tokens.",
    scope_in: "Color, type, component states, contrast audit, empty-state illustrations, token export.",
    scope_out: "Marketing site, native apps, full rebrand.",
    lead_id: "u-leah",
    status: "at_risk"
  },
  {
    id: "p-relay",
    name: "Relay \u2014 Notification Service",
    code: "RLY",
    goal: "Centralize product notifications into a queued, retryable email pipeline with a clear audit trail.",
    scope_in: "Queue schema, retry policy, Resend integration, failure alerts, preference centre.",
    scope_out: "SMS, push notifications, marketing campaigns.",
    lead_id: "u-daniel",
    status: "planning"
  }
];
var project_members = [
  { id: "pm-1", project_id: "p-atlas", user_id: "u-daniel", role: "Lead" },
  { id: "pm-2", project_id: "p-atlas", user_id: "u-sara", role: "Mentor" },
  { id: "pm-3", project_id: "p-atlas", user_id: "u-arjun", role: "Frontend" },
  { id: "pm-4", project_id: "p-atlas", user_id: "u-emma", role: "Backend" },
  { id: "pm-5", project_id: "p-signal", user_id: "u-nadia", role: "Lead" },
  { id: "pm-6", project_id: "p-signal", user_id: "u-marcus", role: "Mentor" },
  { id: "pm-7", project_id: "p-signal", user_id: "u-ravi", role: "Data" },
  { id: "pm-8", project_id: "p-lumen", user_id: "u-leah", role: "Lead" },
  { id: "pm-9", project_id: "p-lumen", user_id: "u-owen", role: "Mentor" },
  { id: "pm-10", project_id: "p-lumen", user_id: "u-chloe", role: "Design" },
  { id: "pm-11", project_id: "p-relay", user_id: "u-daniel", role: "Lead" },
  { id: "pm-12", project_id: "p-relay", user_id: "u-emma", role: "Backend" },
  { id: "pm-13", project_id: "p-relay", user_id: "u-sara", role: "Mentor" }
];
var milestones = [
  {
    id: "ms-atl-1",
    project_id: "p-atlas",
    title: "Checklist + auth flows",
    due_date: "2026-12-10",
    deliverable: "Working sign-in and persisted onboarding checklist, demoed live.",
    status: "in_progress"
  },
  {
    id: "ms-atl-2",
    project_id: "p-atlas",
    title: "Dashboard + People directory",
    due_date: "2027-01-08",
    deliverable: "Role-aware dashboard, directory search and profile cards.",
    status: "upcoming"
  },
  {
    id: "ms-atl-3",
    project_id: "p-atlas",
    title: "Launch & handover",
    due_date: "2027-01-22",
    deliverable: "Runbook, RLS review and handover walkthrough with the program team.",
    status: "upcoming"
  },
  {
    id: "ms-sig-1",
    project_id: "p-signal",
    title: "Source schema mapped",
    due_date: "2026-12-04",
    deliverable: "Reviewed schema map and metric definitions.",
    status: "in_progress"
  },
  {
    id: "ms-sig-2",
    project_id: "p-signal",
    title: "Explorer v1",
    due_date: "2027-01-12",
    deliverable: "Cohort retention and task throughput views with tests.",
    status: "upcoming"
  },
  {
    id: "ms-lum-1",
    project_id: "p-lumen",
    title: "Contrast audit report",
    due_date: "2026-12-09",
    deliverable: "Annotated audit of every dashboard surface with fixes.",
    status: "in_progress"
  },
  {
    id: "ms-lum-2",
    project_id: "p-lumen",
    title: "Component kit v1",
    due_date: "2027-01-15",
    deliverable: "Token export, component library and usage docs.",
    status: "upcoming"
  },
  {
    id: "ms-rly-1",
    project_id: "p-relay",
    title: "Queue + worker spike",
    due_date: "2026-12-18",
    deliverable: "Working queue and worker proof of concept with failure handling.",
    status: "upcoming"
  }
];
var tasks = [
  {
    id: "INT-101",
    project_id: "p-atlas",
    title: "Build onboarding checklist component",
    description: "Render the checklist from `onboarding_checklists`, persist completion, and show phase progress. The component should be reused on the onboarding page and dashboard.",
    assignee_id: "u-arjun",
    mentor_id: "u-sara",
    priority: "P1",
    status: "In Progress",
    due_date: "2026-12-04",
    deliverable: "Pull request #142",
    definition_of_done: "Steps render from the database; toggling persists; progress recalculates; keyboard accessible; unit test for progress helper.",
    ai_flags: [
      {
        kind: "risk",
        severity: "medium",
        message: "No linked updates in 4 days \u2014 due date is at risk."
      }
    ],
    blocked_reason: null,
    blocker_owner_id: null,
    created_at: "2026-11-17T09:15:00.000Z",
    updated_at: "2026-11-26T16:40:00.000Z"
  },
  {
    id: "INT-102",
    project_id: "p-atlas",
    title: "Wire Supabase magic-link sign in",
    description: "Connect the login page to Supabase Auth magic links, load the profile and role, and redirect signed-out users.",
    assignee_id: "u-arjun",
    mentor_id: "u-sara",
    priority: "P1",
    status: "To Do",
    due_date: "2026-12-08",
    deliverable: "Pull request + auth notes",
    definition_of_done: "Magic link signs in; role loads from `user_roles`; signed-out redirect works; session expiry handled.",
    ai_flags: [
      {
        kind: "criteria",
        severity: "low",
        message: "Acceptance criteria do not mention expired sessions."
      }
    ],
    blocked_reason: null,
    blocker_owner_id: null,
    created_at: "2026-11-18T10:00:00.000Z",
    updated_at: "2026-11-24T11:05:00.000Z"
  },
  {
    id: "INT-103",
    project_id: "p-atlas",
    title: "Subscribe task board to Realtime updates",
    description: "Add a Supabase Realtime subscription so task moves appear on every open board without a refresh.",
    assignee_id: "u-emma",
    mentor_id: "u-sara",
    priority: "P1",
    status: "In Progress",
    due_date: "2026-12-05",
    deliverable: "Pull request #145",
    definition_of_done: "Changes appear in under 2 seconds; channel unsubscribes on unmount; reconnect handled.",
    ai_flags: [],
    blocked_reason: null,
    blocker_owner_id: null,
    created_at: "2026-11-18T10:10:00.000Z",
    updated_at: "2026-11-28T09:20:00.000Z"
  },
  {
    id: "INT-104",
    project_id: "p-signal",
    title: "Map metrics source schema",
    description: "Document every table and column feeding the cohort metrics, note nullability and ownership.",
    assignee_id: "u-ravi",
    mentor_id: "u-marcus",
    priority: "P1",
    status: "In Review",
    due_date: "2026-12-03",
    deliverable: "schema-map.md",
    definition_of_done: "Every metric column mapped; nulls documented; reviewed by Nadia; linked from project brief.",
    ai_flags: [
      {
        kind: "risk",
        severity: "high",
        message: "Warehouse access still pending \u2014 escalate if not unblocked today."
      }
    ],
    blocked_reason: null,
    blocker_owner_id: null,
    created_at: "2026-11-16T08:30:00.000Z",
    updated_at: "2026-11-29T15:10:00.000Z"
  },
  {
    id: "INT-105",
    project_id: "p-lumen",
    title: "Audit dashboard color contrast",
    description: "Audit every dashboard surface for WCAG AA contrast and annotate issues in Figma by component.",
    assignee_id: "u-chloe",
    mentor_id: "u-owen",
    priority: "P1",
    status: "In Review",
    due_date: "2026-12-02",
    deliverable: "Figma annotations + audit summary",
    definition_of_done: "All text \u2265 4.5:1; non-text \u2265 3:1; issues tagged by component; summary linked in Lumen brief.",
    ai_flags: [],
    blocked_reason: null,
    blocker_owner_id: null,
    created_at: "2026-11-17T09:00:00.000Z",
    updated_at: "2026-11-29T12:00:00.000Z"
  },
  {
    id: "INT-106",
    project_id: "p-atlas",
    title: "Add empty states to People page",
    description: "Design and implement empty, loading and error states for the directory with clear next actions.",
    assignee_id: "u-arjun",
    mentor_id: "u-sara",
    priority: "P2",
    status: "Done",
    due_date: "2026-11-27",
    deliverable: "Pull request #138",
    definition_of_done: "Empty, loading and error states verified; copy reviewed; no layout shift.",
    ai_flags: [],
    blocked_reason: null,
    blocker_owner_id: null,
    created_at: "2026-11-13T09:00:00.000Z",
    updated_at: "2026-11-27T17:25:00.000Z"
  },
  {
    id: "INT-107",
    project_id: "p-atlas",
    title: "Build notification preferences UI",
    description: "Let members choose non-critical notification types, digest frequency and quiet hours. Critical types stay locked on.",
    assignee_id: "u-emma",
    mentor_id: "u-sara",
    priority: "P2",
    status: "To Do",
    due_date: "2026-12-11",
    deliverable: "Pull request + screenshots",
    definition_of_done: "Critical types locked on; quiet hours saved; copy reviewed; accessible toggles.",
    ai_flags: [
      {
        kind: "criteria",
        severity: "low",
        message: "Definition of done has no copy review step."
      }
    ],
    blocked_reason: null,
    blocker_owner_id: null,
    created_at: "2026-11-20T10:30:00.000Z",
    updated_at: "2026-11-25T14:10:00.000Z"
  },
  {
    id: "INT-108",
    project_id: "p-relay",
    title: "Design email queue retry policy",
    description: "Write the ADR for queued email retries: attempt limits, backoff, deduplication and failure alerts.",
    assignee_id: "u-emma",
    mentor_id: "u-daniel",
    priority: "P2",
    status: "Backlog",
    due_date: "2026-12-18",
    deliverable: "ADR-004",
    definition_of_done: "Max 3 attempts; exponential backoff; dedupe on notification id; failure alert surfaced in /admin.",
    ai_flags: [],
    blocked_reason: null,
    blocker_owner_id: null,
    created_at: "2026-11-21T10:00:00.000Z",
    updated_at: "2026-11-21T10:00:00.000Z"
  },
  {
    id: "INT-109",
    project_id: "p-signal",
    title: "Build cohort retention query",
    description: "Create the dbt model for weekly cohort retention and validate it against the manual spreadsheet.",
    assignee_id: "u-ravi",
    mentor_id: "u-marcus",
    priority: "P1",
    status: "To Do",
    due_date: "2026-12-09",
    deliverable: "dbt model + tests",
    definition_of_done: "Matches manual numbers; documented; uniqueness test added; reviewed by Nadia.",
    ai_flags: [],
    blocked_reason: null,
    blocker_owner_id: null,
    created_at: "2026-11-19T09:00:00.000Z",
    updated_at: "2026-11-26T10:00:00.000Z"
  },
  {
    id: "INT-110",
    project_id: "p-lumen",
    title: "Design empty-state illustration kit",
    description: "Create four empty-state illustrations for the portal, exported for light and dark surfaces.",
    assignee_id: "u-chloe",
    mentor_id: "u-owen",
    priority: "P2",
    status: "In Progress",
    due_date: "2026-12-12",
    deliverable: "Figma link + SVG export",
    definition_of_done: "Four states covered; light and dark variants; exported SVGs; usage notes.",
    ai_flags: [],
    blocked_reason: null,
    blocker_owner_id: null,
    created_at: "2026-11-20T09:00:00.000Z",
    updated_at: "2026-11-28T13:45:00.000Z"
  },
  {
    id: "INT-111",
    project_id: "p-signal",
    title: "Document warehouse conventions",
    description: "Capture naming, partitioning and ownership conventions for the analytics warehouse.",
    assignee_id: "u-ravi",
    mentor_id: "u-marcus",
    priority: "P3",
    status: "Done",
    due_date: "2026-11-25",
    deliverable: "Notion doc",
    definition_of_done: "Naming, partitions and ownership documented; reviewed by Marcus; linked from Signal brief.",
    ai_flags: [],
    blocked_reason: null,
    blocker_owner_id: null,
    created_at: "2026-11-12T12:00:00.000Z",
    updated_at: "2026-11-25T16:00:00.000Z"
  },
  {
    id: "INT-112",
    project_id: "p-atlas",
    title: "Fix keyboard navigation on task board",
    description: "Make the kanban board fully keyboard operable, including a non-drag fallback for moving cards.",
    assignee_id: "u-arjun",
    mentor_id: "u-sara",
    priority: "P0",
    status: "Blocked",
    due_date: "2026-12-02",
    deliverable: "Pull request + accessibility notes",
    definition_of_done: "Logical tab order; keyboard move fallback; screen reader labels; verified with NVDA.",
    ai_flags: [
      {
        kind: "dependency",
        severity: "high",
        message: "Waiting on Lumen focus-ring tokens before the final review."
      }
    ],
    blocked_reason: "Needs Lumen focus-ring tokens v0.9 before visual review.",
    blocker_owner_id: "u-leah",
    created_at: "2026-11-21T09:00:00.000Z",
    updated_at: "2026-11-29T09:30:00.000Z"
  },
  {
    id: "INT-113",
    project_id: "p-lumen",
    title: "Prototype onboarding illustrations",
    description: "Sketch three directions for the onboarding welcome illustration and present them at critique.",
    assignee_id: "u-chloe",
    mentor_id: "u-owen",
    priority: "P3",
    status: "Backlog",
    due_date: "2026-12-19",
    deliverable: "Figma concepts",
    definition_of_done: "Three concepts reviewed by Leah; one direction selected.",
    ai_flags: [
      {
        kind: "priority",
        severity: "low",
        message: "Lower impact than the contrast audit \u2014 consider sequencing later."
      }
    ],
    blocked_reason: null,
    blocker_owner_id: null,
    created_at: "2026-11-22T09:00:00.000Z",
    updated_at: "2026-11-22T09:00:00.000Z"
  },
  {
    id: "INT-114",
    project_id: "p-atlas",
    title: "Add role-based empty states to admin",
    description: "Explain permission-denied states in /admin so members know who can grant access.",
    assignee_id: "u-emma",
    mentor_id: "u-sara",
    priority: "P2",
    status: "Backlog",
    due_date: "2026-12-16",
    deliverable: "Pull request",
    definition_of_done: "Permission-denied views explain the next step and link to the access matrix.",
    ai_flags: [],
    blocked_reason: null,
    blocker_owner_id: null,
    created_at: "2026-11-23T09:00:00.000Z",
    updated_at: "2026-11-23T09:00:00.000Z"
  },
  {
    id: "INT-115",
    project_id: "p-relay",
    title: "Spike Resend webhook handling",
    description: "Test bounce and complaint webhooks from Resend and record payloads for the notification log.",
    assignee_id: "u-emma",
    mentor_id: "u-daniel",
    priority: "P1",
    status: "To Do",
    due_date: "2026-12-15",
    deliverable: "Spike notes + payload samples",
    definition_of_done: "Bounce and complaint events stored in notification_log; replay tested.",
    ai_flags: [],
    blocked_reason: null,
    blocker_owner_id: null,
    created_at: "2026-11-24T10:00:00.000Z",
    updated_at: "2026-11-27T10:00:00.000Z"
  },
  {
    id: "INT-116",
    project_id: "p-signal",
    title: "Validate RLS on metrics tables",
    description: "Write negative tests proving one intern cannot read another intern\u2019s private reports or tasks.",
    assignee_id: "u-ravi",
    mentor_id: "u-nadia",
    priority: "P1",
    status: "Blocked",
    due_date: "2026-12-02",
    deliverable: "RLS test suite",
    definition_of_done: "Cross-intern reads blocked; policies tested; results recorded in /admin access review.",
    ai_flags: [
      {
        kind: "risk",
        severity: "high",
        message: "Blocked by the production key rotation window."
      }
    ],
    blocked_reason: "Production key rotation scheduled for Dec 2.",
    blocker_owner_id: "u-karthik",
    created_at: "2026-11-24T11:00:00.000Z",
    updated_at: "2026-11-29T10:15:00.000Z"
  },
  {
    id: "INT-117",
    project_id: "p-atlas",
    title: "Write onboarding copy review checklist",
    description: "Create a short checklist for reviewing onboarding copy: tone, clarity, source links and translation readiness.",
    assignee_id: "u-arjun",
    mentor_id: "u-sara",
    priority: "P2",
    status: "In Review",
    due_date: "2026-12-06",
    deliverable: "docs/copy-review.md",
    definition_of_done: "Checklist covers tone, clarity, source links and reading level; reviewed by Priya.",
    ai_flags: [],
    blocked_reason: null,
    blocker_owner_id: null,
    created_at: "2026-11-25T09:00:00.000Z",
    updated_at: "2026-11-28T17:00:00.000Z"
  },
  {
    id: "INT-118",
    project_id: "p-lumen",
    title: "Publish Lumen tokens v0.9",
    description: "Export the focus, color, spacing and type tokens and publish a changelog for consuming teams.",
    assignee_id: "u-chloe",
    mentor_id: "u-leah",
    priority: "P1",
    status: "In Progress",
    due_date: "2026-12-08",
    deliverable: "tokens.json + changelog",
    definition_of_done: "Tokens exported; changelog published; Atlas consumes the focus ring tokens.",
    ai_flags: [],
    blocked_reason: null,
    blocker_owner_id: null,
    created_at: "2026-11-25T10:00:00.000Z",
    updated_at: "2026-11-29T11:30:00.000Z"
  }
];
var dependencies = [
  { id: "dep-1", task_id: "INT-112", depends_on_task_id: "INT-118" },
  { id: "dep-2", task_id: "INT-109", depends_on_task_id: "INT-104" },
  { id: "dep-3", task_id: "INT-103", depends_on_task_id: "INT-102" },
  { id: "dep-4", task_id: "INT-107", depends_on_task_id: "INT-103" }
];
var task_comments = [
  {
    id: "tc-1",
    task_id: "INT-101",
    user_id: "u-sara",
    body: "Progress looks good. Please add the keyboard test before you request review \u2014 the board is our showcase page.",
    created_at: "2026-11-27T10:12:00.000Z"
  },
  {
    id: "tc-2",
    task_id: "INT-101",
    user_id: "u-arjun",
    body: "Added the progress helper test. Keyboard test is next; waiting on the final checklist copy from Priya.",
    created_at: "2026-11-28T08:20:00.000Z"
  },
  {
    id: "tc-3",
    task_id: "INT-112",
    user_id: "u-leah",
    body: "Focus-ring tokens land in v0.9 on Dec 5. I\u2019ll comment here when the export is ready.",
    created_at: "2026-11-29T09:42:00.000Z"
  },
  {
    id: "tc-4",
    task_id: "INT-104",
    user_id: "u-marcus",
    body: "Schema map is solid. One gap: define what \u201Cactive intern\u201D means for retention weeks.",
    created_at: "2026-11-29T15:05:00.000Z"
  },
  {
    id: "tc-5",
    task_id: "INT-105",
    user_id: "u-owen",
    body: "Ready for your review, Chloe. Please include dark-mode surfaces in the summary.",
    created_at: "2026-11-29T12:30:00.000Z"
  }
];
var events = [
  {
    id: "ev-1",
    title: "Platform standup",
    type: "standup",
    start_at: "2026-12-01T09:30:00",
    end_at: "2026-12-01T09:40:00",
    owner_id: "u-sara",
    location: "Meet \xB7 platform-standup",
    description: "Ten minutes. Blockers go on the board, not in the meeting."
  },
  {
    id: "ev-2",
    title: "1:1 \u2014 Arjun \xD7 Sara",
    type: "one_on_one",
    start_at: "2026-12-01T15:00:00",
    end_at: "2026-12-01T15:30:00",
    owner_id: "u-sara",
    location: "Meet \xB7 sara-arjun",
    description: "Weekly progress, blockers, and one thing to learn next."
  },
  {
    id: "ev-3",
    title: "Platform standup",
    type: "standup",
    start_at: "2026-12-02T09:30:00",
    end_at: "2026-12-02T09:40:00",
    owner_id: "u-sara",
    location: "Meet \xB7 platform-standup"
  },
  {
    id: "ev-4",
    title: "1:1 \u2014 Ravi \xD7 Marcus",
    type: "one_on_one",
    start_at: "2026-12-02T14:00:00",
    end_at: "2026-12-02T14:30:00",
    owner_id: "u-marcus",
    location: "Meet \xB7 marcus-ravi"
  },
  {
    id: "ev-5",
    title: "Platform standup",
    type: "standup",
    start_at: "2026-12-03T09:30:00",
    end_at: "2026-12-03T09:40:00",
    owner_id: "u-sara",
    location: "Meet \xB7 platform-standup"
  },
  {
    id: "ev-6",
    title: "1:1 \u2014 Chloe \xD7 Owen",
    type: "one_on_one",
    start_at: "2026-12-03T11:00:00",
    end_at: "2026-12-03T11:30:00",
    owner_id: "u-owen",
    location: "Meet \xB7 owen-chloe"
  },
  {
    id: "ev-7",
    title: "Platform standup",
    type: "standup",
    start_at: "2026-12-04T09:30:00",
    end_at: "2026-12-04T09:40:00",
    owner_id: "u-sara",
    location: "Meet \xB7 platform-standup"
  },
  {
    id: "ev-8",
    title: "Weekly board review",
    type: "review",
    start_at: "2026-12-04T16:00:00",
    end_at: "2026-12-04T16:45:00",
    owner_id: "u-priya",
    location: "Meet \xB7 board-review",
    description: "Re-prioritize, adjust dates, and escalate anything overdue."
  },
  {
    id: "ev-9",
    title: "Atlas milestone 1 demo",
    type: "demo",
    start_at: "2026-12-10T14:00:00",
    end_at: "2026-12-10T14:45:00",
    owner_id: "u-daniel",
    location: "Meet \xB7 atlas-demo",
    description: "Checklist and auth flows. Bring a working build and demo notes."
  },
  {
    id: "ev-10",
    title: "Design critique",
    type: "workshop",
    start_at: "2026-12-15T13:00:00",
    end_at: "2026-12-15T14:00:00",
    owner_id: "u-leah",
    location: "Meet \xB7 design-critique",
    description: "Lumen tokens and empty-state illustrations. Bring questions, not finished work."
  },
  {
    id: "ev-11",
    title: "Midpoint review",
    type: "review",
    start_at: "2026-12-18T10:00:00",
    end_at: "2026-12-18T11:00:00",
    owner_id: "u-priya",
    location: "Meet \xB7 midpoint-review",
    description: "Structured feedback, goals for the second half, and support needs."
  },
  {
    id: "ev-12",
    title: "Winter break begins",
    type: "holiday",
    start_at: "2026-12-24T12:00:00",
    owner_id: "u-meera",
    location: "Office closed",
    description: "The portal queue pauses email delivery until Jan 4."
  },
  {
    id: "ev-13",
    title: "AI office hours",
    type: "workshop",
    start_at: "2026-11-30T15:30:00",
    end_at: "2026-11-30T16:15:00",
    owner_id: "u-lena",
    location: "Meet \xB7 ai-office-hours",
    description: "Bring a prompt that failed. We will debug sources and guardrails together."
  },
  {
    id: "ev-14",
    title: "Onboarding day",
    type: "onboarding",
    start_at: "2026-11-09T09:00:00",
    end_at: "2026-11-09T16:00:00",
    owner_id: "u-meera",
    location: "HQ \xB7 Training room",
    description: "Welcome, accounts, policies, team intros and the first task preview."
  },
  {
    id: "ev-15",
    title: "Signal milestone 1 review",
    type: "review",
    start_at: "2026-12-04T11:00:00",
    end_at: "2026-12-04T11:45:00",
    owner_id: "u-nadia",
    location: "Meet \xB7 signal-review"
  },
  {
    id: "ev-16",
    title: "Lumen contrast audit review",
    type: "review",
    start_at: "2026-12-09T15:00:00",
    end_at: "2026-12-09T15:45:00",
    owner_id: "u-leah",
    location: "Meet \xB7 lumen-review"
  }
];
var resources = [
  {
    id: "r-1",
    title: "Engineering style guide",
    type: "doc",
    url_or_body: "Our defaults:\n\n1. Prefer small pull requests under 400 lines.\n2. Every fix ships with a test, or a note explaining why a test is not possible.\n3. Write commit messages in the imperative mood.\n4. Name branches `int/<task-id>-<short-slug>`.\n5. Ask for review early; drafts are welcome.\n\nAccessibility bar: keyboard operable, visible focus, labelled controls, 4.5:1 text contrast.",
    owner_id: "u-daniel",
    approved: true,
    tags: ["code", "frontend", "review"],
    updated_at: "2026-11-12T10:00:00.000Z"
  },
  {
    id: "r-2",
    title: "Local development setup",
    type: "guide",
    url_or_body: "1. Install Node.js 20+ and Git.\n2. Clone the portal repository and run `npm install`.\n3. Copy `.env.example` to `.env` and add your Supabase URL and anon key.\n4. Run `npm run dev` and open http://127.0.0.1:5173.\n5. Run `npm run typecheck` before opening a PR.\n\nTroubleshooting: if Vite cannot find a module, delete node_modules and reinstall. If auth fails, confirm your email is in `profiles` and you have a row in `user_roles`.",
    owner_id: "u-sara",
    approved: true,
    tags: ["setup", "tooling"],
    updated_at: "2026-11-14T09:00:00.000Z"
  },
  {
    id: "r-3",
    title: "Supabase RLS playbook",
    type: "doc",
    url_or_body: "Enable RLS on every table in `public`. Start from deny-all, then add explicit policies.\n\nGuidelines:\n- Use `auth.uid()` and a `current_role()` helper, never trust client-supplied roles.\n- Test negative cases: another intern must not read private reports or feedback.\n- Keep `audit_log`, `ai_outputs` and `sync_status` restricted to Coordinator, AI Owner and Data Administrator.\n- Never ship the service role key to the browser.",
    owner_id: "u-karthik",
    approved: true,
    tags: ["supabase", "security", "rls"],
    updated_at: "2026-11-18T11:00:00.000Z"
  },
  {
    id: "r-4",
    title: "Demo day checklist",
    type: "guide",
    url_or_body: "Before the demo:\n- Working build on the demo branch.\n- Three-minute script: problem, demo, next step.\n- One known limitation stated honestly.\n- Screenshots ready as a backup.\n\nAfter the demo:\n- Add feedback to the project record.\n- Convert follow-ups into tasks with owners.\n- Update the milestone status.",
    owner_id: "u-priya",
    approved: true,
    tags: ["demo", "review"],
    updated_at: "2026-11-20T12:00:00.000Z"
  },
  {
    id: "r-5",
    title: "Intern handbook 2026",
    type: "doc",
    url_or_body: "Working hours: core hours are 10:00\u201316:00 in your local time. Log hours weekly in your report.\n\nCommunication: post blockers in the task comments first; tag your mentor if you need a decision within four hours.\n\nFeedback: weekly 1:1 feedback is private by default. Share goals with your mentor. Midpoint feedback is structured and stored in the portal.\n\nTime off: message HR and your mentor, then mark affected tasks as Blocked with an owner.",
    owner_id: "u-meera",
    approved: true,
    tags: ["handbook", "culture"],
    updated_at: "2026-11-10T08:00:00.000Z"
  },
  {
    id: "r-6",
    title: "Brand asset library",
    type: "link",
    url_or_body: "https://brand.example.com/northwind",
    owner_id: "u-leah",
    approved: true,
    tags: ["design", "assets"],
    updated_at: "2026-11-11T10:00:00.000Z"
  },
  {
    id: "r-7",
    title: "Portal repository",
    type: "repo",
    url_or_body: "https://github.com/example/intern-portal",
    owner_id: "u-daniel",
    approved: true,
    tags: ["code", "git"],
    updated_at: "2026-11-13T10:00:00.000Z"
  },
  {
    id: "r-8",
    title: "Accessibility testing toolkit",
    type: "link",
    url_or_body: "https://www.a11yproject.com/checklist/",
    owner_id: "u-leah",
    approved: true,
    tags: ["accessibility", "design", "testing"],
    updated_at: "2026-11-29T09:00:00.000Z"
  },
  {
    id: "r-9",
    title: "Draft AI usage policy v2",
    type: "doc",
    url_or_body: "Draft update to the AI usage policy. Adds a review requirement for any AI output that changes a record and clarifies the wrong-answer reporting path.",
    owner_id: "u-lena",
    approved: false,
    tags: ["ai", "policy", "draft"],
    updated_at: "2026-11-28T16:00:00.000Z"
  },
  {
    id: "r-10",
    title: "Legacy deploy runbook",
    type: "guide",
    url_or_body: "Legacy deployment steps for the previous portal. Kept for reference until the new pipeline is signed off.",
    owner_id: "u-daniel",
    approved: false,
    tags: ["deploy", "legacy"],
    updated_at: "2026-11-05T10:00:00.000Z"
  }
];
var faqs = [
  {
    id: "faq-1",
    question: "Where do I find my mentor and team?",
    answer: "Open People and use the \u201CInterns\u201D filter. Your card shows your mentor, focus area and team. Your mentor is also listed on every task assigned to you.",
    approved: true,
    owner_id: "u-priya"
  },
  {
    id: "faq-2",
    question: "How do I request access to a tool?",
    answer: "Ask in the task comments and tag your mentor. If access is blocking a P0 or P1 task, set the task to Blocked and name the person who can unblock it. HR handles account requests during onboarding.",
    approved: true,
    owner_id: "u-meera"
  },
  {
    id: "faq-3",
    question: "What should I do if I am blocked?",
    answer: "Move the task to Blocked, write the reason, and choose an owner who can unblock it. Post the blocker in the task comments and mention it at standup. Do not sit on a blocker for more than half a day.",
    approved: true,
    owner_id: "u-sara"
  },
  {
    id: "faq-4",
    question: "How do I log hours?",
    answer: "Complete your weekly report by Friday and include total hours for the week. Hours are used for program health, not surveillance. Round to the nearest half hour.",
    approved: true,
    owner_id: "u-priya"
  },
  {
    id: "faq-5",
    question: "Can I use AI to draft my weekly report?",
    answer: "Yes. Use the AI Assistant or the \u201CDraft with AI\u201D button on Reports. The draft is advisory: review it, correct it and record who reviewed it before submitting. Never paste secrets or private feedback into a prompt.",
    approved: true,
    owner_id: "u-lena"
  },
  {
    id: "faq-6",
    question: "How do I claim a task from the backlog?",
    answer: "Backlog tasks are not assigned yet. Ask your mentor in standup or in the task comments; mentors own assignment so priority stays balanced across the cohort.",
    approved: false,
    owner_id: "u-sara"
  }
];
var onboarding_checklists = [
  {
    id: "oc-1",
    batch_id: "batch-2026b",
    phase: "Before day 1",
    step: "Send welcome note with start date, first-day agenda and contact list",
    owner_id: "u-meera",
    done: true,
    due_date: "2026-11-06",
    position: 1
  },
  {
    id: "oc-2",
    batch_id: "batch-2026b",
    phase: "Before day 1",
    step: "Create email, GitHub, Figma and Supabase accounts",
    owner_id: "u-karthik",
    done: true,
    due_date: "2026-11-06",
    position: 2
  },
  {
    id: "oc-3",
    batch_id: "batch-2026b",
    phase: "Before day 1",
    step: "Prepare equipment and ship access card",
    owner_id: "u-meera",
    done: true,
    due_date: "2026-11-06",
    position: 3
  },
  {
    id: "oc-4",
    batch_id: "batch-2026b",
    phase: "Week 1",
    step: "Complete profile, skills and emergency contact details",
    owner_id: "u-arjun",
    done: true,
    due_date: "2026-11-10",
    position: 4
  },
  {
    id: "oc-5",
    batch_id: "batch-2026b",
    phase: "Week 1",
    step: "Read the handbook and sign the code of conduct",
    owner_id: "u-arjun",
    done: true,
    due_date: "2026-11-11",
    position: 5
  },
  {
    id: "oc-6",
    batch_id: "batch-2026b",
    phase: "Week 1",
    step: "Set up the local dev environment and open a first PR",
    owner_id: "u-sara",
    done: true,
    due_date: "2026-11-13",
    position: 6
  },
  {
    id: "oc-7",
    batch_id: "batch-2026b",
    phase: "Week 1",
    step: "Meet the mentor, team lead and program coordinator",
    owner_id: "u-sara",
    done: true,
    due_date: "2026-11-13",
    position: 7
  },
  {
    id: "oc-8",
    batch_id: "batch-2026b",
    phase: "Week 1",
    step: "Tour the AI assistant and read the guardrails",
    owner_id: "u-lena",
    done: true,
    due_date: "2026-11-14",
    position: 8
  },
  {
    id: "oc-9",
    batch_id: "batch-2026b",
    phase: "Weeks 2\u20134",
    step: "Claim a first small task and ship it to review",
    owner_id: "u-sara",
    done: true,
    due_date: "2026-11-21",
    position: 9
  },
  {
    id: "oc-10",
    batch_id: "batch-2026b",
    phase: "Weeks 2\u20134",
    step: "Submit the first weekly report with hours logged",
    owner_id: "u-arjun",
    done: false,
    due_date: "2026-12-04",
    position: 10
  },
  {
    id: "oc-11",
    batch_id: "batch-2026b",
    phase: "Weeks 2\u20134",
    step: "Present at a milestone demo and collect feedback",
    owner_id: "u-daniel",
    done: false,
    due_date: "2026-12-10",
    position: 11
  },
  {
    id: "oc-12",
    batch_id: "batch-2026b",
    phase: "Weeks 2\u20134",
    step: "Complete the midpoint review and set a second-half goal",
    owner_id: "u-priya",
    done: false,
    due_date: "2026-12-18",
    position: 12
  },
  {
    id: "oc-13",
    batch_id: "batch-2026b",
    phase: "Final week",
    step: "Write the handover doc and record a short walkthrough",
    owner_id: "u-arjun",
    done: false,
    due_date: "2027-01-22",
    position: 13
  },
  {
    id: "oc-14",
    batch_id: "batch-2026b",
    phase: "Final week",
    step: "Complete the exit checklist, revoke AI access and archive rows",
    owner_id: "u-karthik",
    done: false,
    due_date: "2027-01-29",
    position: 14
  }
];
var policies = [
  {
    id: "pol-ai",
    title: "AI use policy",
    body: "AI is a drafting and retrieval aid, not a decision maker.\n\nAllowed: summarising approved docs, drafting reports from your own work, suggesting task breakdowns, finding resources with source links.\n\nNot allowed: pasting credentials, personal data or confidential client information into prompts; publishing AI output without review; using AI to evaluate another intern.\n\nEvery AI output must be labelled and, where it changes a record, reviewed by a human. Report wrong answers to the AI Owner. The assistant only reads tables your role can already access.",
    version: "1.2",
    approved: true,
    owner_id: "u-lena"
  },
  {
    id: "pol-conduct",
    title: "Code of conduct",
    body: "Be direct, be kind, assume good intent. Feedback is about the work, never the person.\n\nHarassment, discrimination and retaliation are not tolerated. Raise concerns with HR or the Program Coordinator; reports are handled confidentially.\n\nAsk for help early. A blocker raised on day one is a normal part of learning; a blocker hidden for a week is a delivery risk.",
    version: "2.0",
    approved: true,
    owner_id: "u-meera"
  },
  {
    id: "pol-data",
    title: "Data handling policy",
    body: "Use only the data you need for the task. Do not copy production data into local files, notebooks or prompts.\n\nDeliverables that contain internal data use signed URLs and a short expiry. Approved resources are public inside the program; deliverables are not.\n\nIf you suspect data exposure, tell the Data Administrator immediately. Do not attempt to clean it up silently.",
    version: "1.1",
    approved: true,
    owner_id: "u-karthik"
  },
  {
    id: "pol-hours",
    title: "Hours, time off & quiet hours",
    body: "Core hours are 10:00\u201316:00 local time. Log hours weekly; round to the nearest half hour.\n\nNotification quiet hours default to 19:00\u201308:00. Critical notifications (assignment, review, blocker, overdue) are always delivered, but respect quiet hours by sending the next morning.\n\nFor time off, message HR and your mentor, then mark affected tasks Blocked with a named owner.",
    version: "1.0",
    approved: true,
    owner_id: "u-meera"
  }
];
var reports = [
  {
    id: "rep-1",
    user_id: "u-arjun",
    week_of: "2026-11-23",
    done: "\u2022 Shipped empty, loading and error states for the People page (#138).\n\u2022 Added progress helper tests for the onboarding checklist.\n\u2022 Fixed three small type errors in the auth flow.",
    in_progress: "\u2022 Onboarding checklist component (#142).\n\u2022 Keyboard navigation fix, waiting on Lumen focus-ring tokens.",
    next_week: "\u2022 Finish checklist component and demo it at the Atlas milestone.\n\u2022 Start magic-link sign in.\n\u2022 Add keyboard tests for the task board.",
    blockers: "\u2022 Keyboard fix blocked on Lumen tokens v0.9 (owner: Leah).\n\u2022 Need final checklist copy from Priya by Dec 2.",
    hours: 38,
    ai_draft_reviewed_by: "u-sara",
    status: "reviewed",
    created_at: "2026-11-27T17:00:00.000Z",
    updated_at: "2026-11-27T17:00:00.000Z"
  },
  {
    id: "rep-2",
    user_id: "u-arjun",
    week_of: "2026-11-16",
    done: "\u2022 Completed the People directory profile card and responsive layout.\n\u2022 Paired with Emma on the Realtime subscription setup.\n\u2022 Read the RLS playbook and wrote notes.",
    in_progress: "\u2022 Empty-state polish for the directory.",
    next_week: "\u2022 Ship empty states.\n\u2022 Begin the onboarding checklist component.",
    blockers: "\u2022 None this week.",
    hours: 36,
    ai_draft_reviewed_by: "u-sara",
    status: "reviewed",
    created_at: "2026-11-20T17:00:00.000Z",
    updated_at: "2026-11-20T17:00:00.000Z"
  },
  {
    id: "rep-3",
    user_id: "u-emma",
    week_of: "2026-11-23",
    done: "\u2022 Wired the task board subscription spike and documented reconnect behaviour.\n\u2022 Added 6 unit tests around the queue retry helper.\n\u2022 Reviewed Emma\u2019s own PR with Sara.",
    in_progress: "\u2022 Realtime subscription cleanup (#145).\n\u2022 Notification preferences form design.",
    next_week: "\u2022 Finish Realtime cleanup and ship.\n\u2022 Start the preferences UI.\n\u2022 Spike Resend webhooks.",
    blockers: "\u2022 Need a staging Resend API key to test webhook signatures (owner: Karthik).",
    hours: 40,
    ai_draft_reviewed_by: null,
    status: "submitted",
    created_at: "2026-11-28T16:30:00.000Z",
    updated_at: "2026-11-28T16:30:00.000Z"
  },
  {
    id: "rep-4",
    user_id: "u-ravi",
    week_of: "2026-11-23",
    done: "\u2022 Delivered the warehouse conventions doc.\n\u2022 Mapped 32 of 37 metric columns in schema-map.md.\n\u2022 Recorded three open questions for Nadia.",
    in_progress: "\u2022 Finishing the schema map and adding nullability notes.\n\u2022 Sketching the retention query.",
    next_week: "\u2022 Submit schema map for review.\n\u2022 Build the first retention query draft.",
    blockers: "\u2022 Warehouse read access still pending; using a sample export for now (owner: Karthik).",
    hours: 39,
    ai_draft_reviewed_by: "u-marcus",
    status: "reviewed",
    created_at: "2026-11-27T18:00:00.000Z",
    updated_at: "2026-11-27T18:00:00.000Z"
  },
  {
    id: "rep-5",
    user_id: "u-chloe",
    week_of: "2026-11-23",
    done: "\u2022 Completed the first pass of the contrast audit across 14 dashboard surfaces.\n\u2022 Exported the first three empty-state illustrations.\n\u2022 Ran a mini critique with Owen.",
    in_progress: "\u2022 Annotating contrast issues by component.\n\u2022 Lumen tokens v0.9 export.",
    next_week: "\u2022 Present the audit at the Lumen review.\n\u2022 Publish tokens v0.9 and notify Atlas.",
    blockers: "\u2022 Dark-mode component samples are missing from the legacy library (owner: Leah).",
    hours: 37,
    ai_draft_reviewed_by: null,
    status: "submitted",
    created_at: "2026-11-29T10:00:00.000Z",
    updated_at: "2026-11-29T10:00:00.000Z"
  }
];
var meeting_notes = [
  {
    id: "mn-1",
    date: "2026-11-25",
    title: "1:1 \u2014 Arjun \xD7 Sara",
    attendees: ["u-arjun", "u-sara"],
    discussion: "Reviewed the People page feedback. Arjun is moving faster than expected on UI but wants more confidence in SQL. Discussed the keyboard fix and the dependency on Lumen tokens. Agreed to pair on RLS next week.",
    decisions: "Prioritise the checklist and keyboard fix before taking new work. Book a 45-minute RLS pairing session.",
    action_items: "Arjun \u2014 add keyboard tests by Dec 1.\nSara \u2014 ask Leah for the token export date by Nov 27.\nArjun \u2014 draft the report by Friday.",
    ai_summary_confirmed_by: "u-sara",
    created_by: "u-sara",
    created_at: "2026-11-25T16:00:00.000Z"
  },
  {
    id: "mn-2",
    date: "2026-11-27",
    title: "Platform standup notes",
    attendees: ["u-sara", "u-arjun", "u-emma", "u-daniel"],
    discussion: "Emma reported reconnect flakiness in the Realtime spike. Daniel asked for the queue ADR before the Relay kickoff. Arjun flagged the focus-ring dependency again.",
    decisions: "Realtime cleanup is the only priority for Emma this week. Relay stays in planning until ADR-004 is reviewed.",
    action_items: "Emma \u2014 reproduce reconnect issue by Nov 30.\nDaniel \u2014 review ADR-004 by Dec 4.\nLeah \u2014 confirm token date.",
    ai_summary_confirmed_by: "u-sara",
    created_by: "u-emma",
    created_at: "2026-11-27T09:45:00.000Z"
  },
  {
    id: "mn-3",
    date: "2026-11-24",
    title: "Design critique",
    attendees: ["u-chloe", "u-owen", "u-leah"],
    discussion: "Reviewed the first contrast audit pass. Chloe surfaced several muted-text failures. Owen pushed for component-level fixes rather than one-off patches.",
    decisions: "Fix tokens first, then components. Dark-mode samples are in scope for milestone 1.",
    action_items: "Chloe \u2014 annotate by component by Dec 1.\nLeah \u2014 send dark-mode samples by Nov 26.\nOwen \u2014 review the annotation structure.",
    ai_summary_confirmed_by: null,
    created_by: "u-owen",
    created_at: "2026-11-24T14:15:00.000Z"
  }
];
var feedback = [
  {
    id: "fb-1",
    user_id: "u-arjun",
    from_user_id: "u-sara",
    period: "Week 3",
    strengths: "Ships small, reviewable PRs and takes feedback without defensiveness. The People empty states were thoughtful and needed no rework.",
    improvements: "Surface blockers earlier. The keyboard fix sat for two days before being marked Blocked.",
    support: "Pairing on RLS, plus a written checklist for accessibility review.",
    goal: "Own one accessibility-focused task end to end before the midpoint review.",
    visibility: "shared",
    created_at: "2026-11-27T17:30:00.000Z"
  },
  {
    id: "fb-2",
    user_id: "u-ravi",
    from_user_id: "u-marcus",
    period: "Week 3",
    strengths: "Excellent documentation discipline. The warehouse conventions doc is already being used by two other teams.",
    improvements: "Ask for access earlier instead of working around missing data for a week.",
    support: "Intro to the warehouse owner and a standing 15-minute access check.",
    goal: "Ship the schema map and one retention query before the midpoint review.",
    visibility: "private",
    created_at: "2026-11-27T19:00:00.000Z"
  },
  {
    id: "fb-3",
    user_id: "u-chloe",
    from_user_id: "u-owen",
    period: "Week 2",
    strengths: "Strong critique instincts and a clear visual point of view. The audit is well organised.",
    improvements: "Timebox exploration; the first pass took longer than the milestone allowed.",
    support: "A template for audit annotations and a weekly 20-minute critique.",
    goal: "Publish tokens v0.9 and present the audit at the Lumen review.",
    visibility: "shared",
    created_at: "2026-11-21T15:00:00.000Z"
  },
  {
    id: "fb-4",
    user_id: "u-emma",
    from_user_id: "u-sara",
    period: "Week 2",
    strengths: "Careful with failure modes; the retry helper tests caught a real bug in deduplication.",
    improvements: "Write the ADR before the spike, not after.",
    support: "Review of ADR-004 and a staging email key.",
    goal: "Own the Realtime subscription and the preferences UI before midpoint.",
    visibility: "private",
    created_at: "2026-11-20T16:00:00.000Z"
  }
];
var announcements = [
  {
    id: "an-1",
    title: "Welcome to the Winter 2026 cohort",
    body: "Four interns, three projects, one portal. Your first week is about context, not output: finish the onboarding checklist, meet your mentor, and ship one small task. The AI assistant is live and can answer \u201Cwhere do I find X?\u201D with source links \u2014 try it, then tell us what it got wrong.",
    published_at: "2026-11-09T09:00:00.000Z",
    author_id: "u-priya",
    tag: "Onboarding",
    pinned: true
  },
  {
    id: "an-2",
    title: "Demo day moves to Dec 10",
    body: "The Atlas milestone demo is now Thursday, Dec 10 at 14:00. Bring a working build, a three-minute script, and one honest known limitation. Backup screenshots are encouraged. Calendar invites have been updated.",
    published_at: "2026-11-26T10:30:00.000Z",
    author_id: "u-priya",
    tag: "Schedule",
    pinned: false
  },
  {
    id: "an-3",
    title: "AI assistant is live \u2014 with guardrails",
    body: "The assistant answers only from data your role can already access and includes source links. Outputs are advisory and labelled \u201CAI-generated \u2014 review needed\u201D. Never paste secrets or private feedback into a prompt. Report wrong answers from the AI page.",
    published_at: "2026-11-24T08:45:00.000Z",
    author_id: "u-lena",
    tag: "AI",
    pinned: false
  },
  {
    id: "an-4",
    title: "Midpoint review: Dec 18",
    body: "Midpoint reviews run all morning on Dec 18. You will get structured feedback, agree one goal for the second half, and close any support gaps. Add your questions to the 1:1 notes beforehand so the time is yours.",
    published_at: "2026-11-28T09:15:00.000Z",
    author_id: "u-priya",
    tag: "Review",
    pinned: true
  },
  {
    id: "an-5",
    title: "New accessibility toolkit in Resources",
    body: "The a11y checklist is now approved and linked from Resources. Use it before requesting review on any UI task. Lumen tokens v0.9 will include focus-ring fixes.",
    published_at: "2026-11-29T11:00:00.000Z",
    author_id: "u-leah",
    tag: "Resources",
    pinned: false
  }
];
var ai_prompts = [
  {
    id: "aip-1",
    feature: "knowledge-search",
    prompt_template: "Answer using only approved resources and include a source link for each claim. If the answer is not in the sources, say so.",
    created_by: "u-lena"
  },
  {
    id: "aip-2",
    feature: "weekly-report",
    prompt_template: "Draft a weekly status report from the notes below. Keep blockers as questions. Do not invent hours or outcomes.",
    created_by: "u-lena"
  },
  {
    id: "aip-3",
    feature: "deadline-risk",
    prompt_template: "List at-risk tasks with ID, owner, due date, and reason, using only portal data. Mark severity and a suggested next action.",
    created_by: "u-lena"
  },
  {
    id: "aip-4",
    feature: "task-breakdown",
    prompt_template: "Turn this project goal into 5 task cards with acceptance criteria. Do not assign owners or invent deadlines.",
    created_by: "u-lena"
  }
];
var ai_outputs = [
  {
    id: "ao-1",
    prompt_id: "aip-2",
    feature: "weekly-report",
    user_id: "u-arjun",
    output: "**Week of Nov 23**\n\n**Done**\n- Shipped empty, loading and error states for People.\n- Added checklist progress tests.\n\n**In progress**\n- Onboarding checklist component; keyboard fix waiting on Lumen tokens.\n\n**Next week**\n- Finish checklist and demo at the Atlas milestone; start magic-link sign in.\n\n**Blockers**\n- Can Leah confirm the focus-ring token date?\n\n**Hours** 38",
    sources: [{ type: "task", id: "INT-101", title: "Build onboarding checklist component" }],
    reviewed_by: "u-sara",
    decision: "accepted",
    created_at: "2026-11-27T16:30:00.000Z"
  },
  {
    id: "ao-2",
    prompt_id: "aip-3",
    feature: "deadline-risk",
    user_id: "u-priya",
    output: "4 tasks are at risk this week. INT-112 is blocked on Lumen tokens (owner Leah), INT-116 is blocked on key rotation (owner Karthik), INT-104 is in review with a warehouse dependency, and INT-105 is due tomorrow with review still open. Suggested action: resolve the two blockers at Friday\u2019s board review and re-date INT-105 if review slips.",
    sources: [
      { type: "task", id: "INT-112", title: "Fix keyboard navigation on task board" },
      { type: "task", id: "INT-116", title: "Validate RLS on metrics tables" },
      { type: "task", id: "INT-104", title: "Map metrics source schema" },
      { type: "task", id: "INT-105", title: "Audit dashboard color contrast" }
    ],
    reviewed_by: null,
    decision: "pending",
    created_at: "2026-11-30T08:00:00.000Z"
  },
  {
    id: "ao-3",
    prompt_id: "aip-1",
    feature: "knowledge-search",
    user_id: "u-emma",
    output: "Start with the local development guide: install Node 20+, copy `.env.example` to `.env`, add your Supabase URL and anon key, then run `npm run dev`. If auth fails, confirm your email exists in profiles and that you have a row in user_roles. Run `npm run typecheck` before opening a PR.",
    sources: [
      { type: "resource", id: "r-2", title: "Local development setup" },
      { type: "resource", id: "r-1", title: "Engineering style guide" }
    ],
    reviewed_by: null,
    decision: "accepted",
    created_at: "2026-11-26T14:20:00.000Z"
  },
  {
    id: "ao-4",
    prompt_id: null,
    feature: "meeting-summary",
    user_id: "u-sara",
    output: "**Decisions**\n- Realtime cleanup is Emma\u2019s only priority this week.\n- Relay stays in planning until ADR-004 is reviewed.\n\n**Action items**\n- Emma: reproduce reconnect issue by Nov 30.\n- Daniel: review ADR-004 by Dec 4.\n- Leah: confirm token date.\n\nNeeds confirmation: the reconnect issue severity.",
    sources: [],
    reviewed_by: null,
    decision: "pending",
    created_at: "2026-11-27T10:00:00.000Z"
  }
];
var audit_log = [
  {
    id: "aud-1",
    actor_id: "u-sara",
    action: "UPDATE",
    table_name: "tasks",
    record_id: "INT-112",
    at: "2026-11-29T09:30:00.000Z"
  },
  {
    id: "aud-2",
    actor_id: "u-leah",
    action: "INSERT",
    table_name: "task_comments",
    record_id: "tc-3",
    at: "2026-11-29T09:42:00.000Z"
  },
  {
    id: "aud-3",
    actor_id: "u-priya",
    action: "INSERT",
    table_name: "announcements",
    record_id: "an-5",
    at: "2026-11-29T11:00:00.000Z"
  },
  {
    id: "aud-4",
    actor_id: "u-karthik",
    action: "UPDATE",
    table_name: "sync_status",
    record_id: "sync-resources",
    at: "2026-11-30T06:05:00.000Z"
  },
  {
    id: "aud-5",
    actor_id: "u-lena",
    action: "UPDATE",
    table_name: "ai_outputs",
    record_id: "ao-3",
    at: "2026-11-29T16:10:00.000Z"
  },
  {
    id: "aud-6",
    actor_id: "u-arjun",
    action: "UPDATE",
    table_name: "tasks",
    record_id: "INT-101",
    at: "2026-11-28T08:20:00.000Z"
  },
  {
    id: "aud-7",
    actor_id: "u-meera",
    action: "UPDATE",
    table_name: "onboarding_checklists",
    record_id: "oc-8",
    at: "2026-11-14T15:00:00.000Z"
  },
  {
    id: "aud-8",
    actor_id: "u-priya",
    action: "UPDATE",
    table_name: "notification_preferences",
    record_id: "np-u-arjun",
    at: "2026-11-28T17:30:00.000Z"
  },
  {
    id: "aud-9",
    actor_id: "u-sara",
    action: "UPDATE",
    table_name: "reports",
    record_id: "rep-1",
    at: "2026-11-27T17:10:00.000Z"
  },
  {
    id: "aud-10",
    actor_id: "u-karthik",
    action: "UPDATE",
    table_name: "notifications",
    record_id: "n-karthik-1",
    at: "2026-11-30T06:12:00.000Z"
  }
];
var sync_status = [
  {
    id: "sync-tasks",
    table_name: "tasks",
    last_synced_at: "2026-11-30T06:00:00.000Z",
    status: "synced",
    error: null,
    row_count: 18
  },
  {
    id: "sync-events",
    table_name: "events",
    last_synced_at: "2026-11-30T06:00:00.000Z",
    status: "synced",
    error: null,
    row_count: 16
  },
  {
    id: "sync-announcements",
    table_name: "announcements",
    last_synced_at: "2026-11-30T06:00:00.000Z",
    status: "synced",
    error: null,
    row_count: 5
  },
  {
    id: "sync-resources",
    table_name: "resources",
    last_synced_at: "2026-11-30T06:02:00.000Z",
    status: "warning",
    error: "2 pending approvals are not embedded for AI search.",
    row_count: 10
  },
  {
    id: "sync-resource_embeddings",
    table_name: "resource_embeddings",
    last_synced_at: "2026-11-29T06:00:00.000Z",
    status: "failed",
    error: "Embedding provider timeout after 30s. Retry scheduled.",
    row_count: 8
  },
  {
    id: "sync-notifications",
    table_name: "notifications",
    last_synced_at: "2026-11-30T06:05:00.000Z",
    status: "synced",
    error: null,
    row_count: 14
  },
  {
    id: "sync-reports",
    table_name: "reports",
    last_synced_at: "2026-11-30T06:00:00.000Z",
    status: "synced",
    error: null,
    row_count: 5
  },
  {
    id: "sync-profiles",
    table_name: "profiles",
    last_synced_at: "2026-11-30T06:00:00.000Z",
    status: "synced",
    error: null,
    row_count: 14
  }
];
var notifications = [
  {
    id: "n-arjun-1",
    user_id: "u-arjun",
    type: "task_due_soon",
    subject: "Task due soon: Fix keyboard navigation on task board",
    body_html: "<p><strong>INT-112</strong> is due Dec 2 and is currently Blocked.</p><p>Owner who can unblock: Leah Park.</p>",
    payload: { task_id: "INT-112", href: "/tasks?task=INT-112" },
    status: "sent",
    scheduled_at: "2026-11-30T08:00:00.000Z",
    sent_at: "2026-11-30T08:01:00.000Z",
    attempts: 1,
    error: null,
    created_at: "2026-11-30T08:00:00.000Z"
  },
  {
    id: "n-arjun-2",
    user_id: "u-arjun",
    type: "review_feedback",
    subject: "Sara reviewed your People empty states",
    body_html: "<p>Sara approved <strong>INT-106</strong> and left one note about the error state copy.</p>",
    payload: { task_id: "INT-106", href: "/tasks?task=INT-106" },
    status: "sent",
    scheduled_at: "2026-11-27T17:30:00.000Z",
    sent_at: "2026-11-27T17:31:00.000Z",
    attempts: 1,
    error: null,
    created_at: "2026-11-27T17:30:00.000Z"
  },
  {
    id: "n-arjun-3",
    user_id: "u-arjun",
    type: "meeting_reminder",
    subject: "1:1 with Sara tomorrow at 3:00 PM",
    body_html: "<p>Your weekly 1:1 starts tomorrow at 15:00.</p><p>Bring one blocker and one thing you want to learn.</p>",
    payload: { event_id: "ev-2", href: "/calendar" },
    status: "queued",
    scheduled_at: "2026-12-01T07:00:00.000Z",
    sent_at: null,
    attempts: 0,
    error: null,
    created_at: "2026-11-30T07:00:00.000Z"
  },
  {
    id: "n-arjun-4",
    user_id: "u-arjun",
    type: "announcement_published",
    subject: "New announcement: Midpoint review: Dec 18",
    body_html: "<p>Priya published a new announcement about midpoint reviews.</p>",
    payload: { announcement_id: "an-4", href: "/" },
    status: "read",
    scheduled_at: "2026-11-28T09:20:00.000Z",
    sent_at: "2026-11-28T09:21:00.000Z",
    attempts: 1,
    error: null,
    created_at: "2026-11-28T09:20:00.000Z"
  },
  {
    id: "n-arjun-5",
    user_id: "u-arjun",
    type: "weekly_digest",
    subject: "Your week ahead: 2 tasks due, 1 blocked",
    body_html: "<p>INT-101 is due Dec 4. INT-112 is blocked on Lumen tokens. Board review is Friday at 16:00.</p>",
    payload: { href: "/tasks" },
    status: "read",
    scheduled_at: "2026-11-30T07:30:00.000Z",
    sent_at: "2026-11-30T07:31:00.000Z",
    attempts: 1,
    error: null,
    created_at: "2026-11-30T07:30:00.000Z"
  },
  {
    id: "n-sara-1",
    user_id: "u-sara",
    type: "review_requested",
    subject: "Review requested: Write onboarding copy review checklist",
    body_html: "<p>Arjun moved <strong>INT-117</strong> to In Review.</p><p>Target response: one business day.</p>",
    payload: { task_id: "INT-117", href: "/tasks?task=INT-117" },
    status: "sent",
    scheduled_at: "2026-11-28T17:05:00.000Z",
    sent_at: "2026-11-28T17:06:00.000Z",
    attempts: 1,
    error: null,
    created_at: "2026-11-28T17:05:00.000Z"
  },
  {
    id: "n-sara-2",
    user_id: "u-sara",
    type: "review_requested",
    subject: "Review requested: Map metrics source schema",
    body_html: "<p>Ravi moved <strong>INT-104</strong> to In Review.</p>",
    payload: { task_id: "INT-104", href: "/tasks?task=INT-104" },
    status: "read",
    scheduled_at: "2026-11-29T15:12:00.000Z",
    sent_at: "2026-11-29T15:13:00.000Z",
    attempts: 1,
    error: null,
    created_at: "2026-11-29T15:12:00.000Z"
  },
  {
    id: "n-sara-3",
    user_id: "u-sara",
    type: "weekly_digest",
    subject: "Mentor digest: 2 reviews waiting, 1 blocker escalated",
    body_html: "<p>You have two reviews waiting. INT-112 is blocked on Lumen tokens.</p>",
    payload: { href: "/reports" },
    status: "queued",
    scheduled_at: "2026-12-04T08:00:00.000Z",
    sent_at: null,
    attempts: 0,
    error: null,
    created_at: "2026-11-30T07:31:00.000Z"
  },
  {
    id: "n-emma-1",
    user_id: "u-emma",
    type: "task_assigned",
    subject: "New task assigned: Build notification preferences UI",
    body_html: "<p><strong>INT-107</strong> was assigned to you by Sara. Due Dec 11.</p>",
    payload: { task_id: "INT-107", href: "/tasks?task=INT-107" },
    status: "sent",
    scheduled_at: "2026-11-25T14:12:00.000Z",
    sent_at: "2026-11-25T14:13:00.000Z",
    attempts: 1,
    error: null,
    created_at: "2026-11-25T14:12:00.000Z"
  },
  {
    id: "n-emma-2",
    user_id: "u-emma",
    type: "task_due_soon",
    subject: "Task due soon: Subscribe task board to Realtime updates",
    body_html: "<p><strong>INT-103</strong> is due Dec 5.</p>",
    payload: { task_id: "INT-103", href: "/tasks?task=INT-103" },
    status: "queued",
    scheduled_at: "2026-12-03T08:00:00.000Z",
    sent_at: null,
    attempts: 0,
    error: null,
    created_at: "2026-11-30T07:32:00.000Z"
  },
  {
    id: "n-priya-1",
    user_id: "u-priya",
    type: "milestone_demo",
    subject: "Atlas milestone demo in 3 days",
    body_html: "<p>The Atlas milestone demo is scheduled for Dec 10 at 14:00. Daniel owns the demo.</p>",
    payload: { milestone_id: "ms-atl-1", href: "/projects" },
    status: "queued",
    scheduled_at: "2026-12-07T08:00:00.000Z",
    sent_at: null,
    attempts: 0,
    error: null,
    created_at: "2026-11-30T07:33:00.000Z"
  },
  {
    id: "n-priya-2",
    user_id: "u-priya",
    type: "blocker_escalated",
    subject: "Blocker escalated: Validate RLS on metrics tables",
    body_html: "<p><strong>INT-116</strong> is blocked on the production key rotation (owner Karthik Rao).</p>",
    payload: { task_id: "INT-116", href: "/tasks?task=INT-116" },
    status: "sent",
    scheduled_at: "2026-11-29T10:20:00.000Z",
    sent_at: "2026-11-29T10:21:00.000Z",
    attempts: 1,
    error: null,
    created_at: "2026-11-29T10:20:00.000Z"
  },
  {
    id: "n-chloe-1",
    user_id: "u-chloe",
    type: "task_assigned",
    subject: "New task assigned: Publish Lumen tokens v0.9",
    body_html: "<p><strong>INT-118</strong> was assigned to you by Leah. Due Dec 8.</p>",
    payload: { task_id: "INT-118", href: "/tasks?task=INT-118" },
    status: "read",
    scheduled_at: "2026-11-25T10:05:00.000Z",
    sent_at: "2026-11-25T10:06:00.000Z",
    attempts: 1,
    error: null,
    created_at: "2026-11-25T10:05:00.000Z"
  },
  {
    id: "n-karthik-1",
    user_id: "u-karthik",
    type: "system_alert",
    subject: "Email delivery failed \u2014 1 notification needs retry",
    body_html: "<p>A weekly digest for Sara failed after 3 attempts. Review the notification log and retry.</p>",
    payload: { notification_id: "n-sara-3", href: "/admin" },
    status: "failed",
    scheduled_at: "2026-11-29T08:10:00.000Z",
    sent_at: null,
    attempts: 3,
    error: "Provider returned 429: rate limit exceeded.",
    created_at: "2026-11-29T08:10:00.000Z"
  },
  {
    id: "n-meera-1",
    user_id: "u-meera",
    type: "onboarding_step",
    subject: "Onboarding step due: first weekly report",
    body_html: "<p>The first weekly report step is due Dec 4. Arjun has not submitted yet.</p>",
    payload: { checklist_id: "oc-10", href: "/onboarding" },
    status: "queued",
    scheduled_at: "2026-12-03T09:00:00.000Z",
    sent_at: null,
    attempts: 0,
    error: null,
    created_at: "2026-11-30T07:34:00.000Z"
  },
  {
    id: "n-daniel-1",
    user_id: "u-daniel",
    type: "review_requested",
    subject: "Review requested: Design email queue retry policy",
    body_html: "<p>Emma moved <strong>INT-108</strong> into planning. ADR review requested before kickoff.</p>",
    payload: { task_id: "INT-108", href: "/tasks?task=INT-108" },
    status: "queued",
    scheduled_at: "2026-12-02T09:00:00.000Z",
    sent_at: null,
    attempts: 0,
    error: null,
    created_at: "2026-11-30T07:35:00.000Z"
  }
];
function preferenceFor(user_id) {
  const quietOn = user_id === "u-arjun" || user_id === "u-chloe";
  return {
    id: `np-${user_id}`,
    user_id,
    email_enabled: true,
    digest_frequency: user_id === "u-arjun" ? "daily" : "weekly",
    types: {
      onboarding_step: true,
      weekly_digest: true,
      meeting_reminder: true,
      milestone_demo: true,
      announcement_published: true,
      ai_report_ready: true,
      task_due_soon: true
    },
    quiet_hours: quietOn ? "19:00\u201308:00" : "20:00\u201307:00"
  };
}
var notification_preferences = users.map(
  (user) => preferenceFor(user.id)
);
var notification_log = [
  {
    id: "nl-1",
    notification_id: "n-arjun-1",
    provider_message_id: "re_9f2a1c",
    status: "sent",
    error: null,
    at: "2026-11-30T08:01:00.000Z"
  },
  {
    id: "nl-2",
    notification_id: "n-arjun-2",
    provider_message_id: "re_9f19de",
    status: "sent",
    error: null,
    at: "2026-11-27T17:31:00.000Z"
  },
  {
    id: "nl-3",
    notification_id: "n-sara-1",
    provider_message_id: "re_9f5c02",
    status: "sent",
    error: null,
    at: "2026-11-28T17:06:00.000Z"
  },
  {
    id: "nl-4",
    notification_id: "n-sara-3",
    provider_message_id: null,
    status: "failed",
    error: "Provider returned 429: rate limit exceeded.",
    at: "2026-11-29T08:10:00.000Z"
  },
  {
    id: "nl-5",
    notification_id: "n-emma-1",
    provider_message_id: "re_9f2f77",
    status: "sent",
    error: null,
    at: "2026-11-25T14:13:00.000Z"
  },
  {
    id: "nl-6",
    notification_id: "n-priya-2",
    provider_message_id: "re_9f3a41",
    status: "sent",
    error: null,
    at: "2026-11-29T10:21:00.000Z"
  }
];
function createSeedDatabase() {
  return {
    users: structuredClone(users),
    roles: structuredClone(roles),
    teams: structuredClone(teams),
    interns: structuredClone(interns),
    intern_skills: structuredClone(intern_skills),
    projects: structuredClone(projects),
    project_members: structuredClone(project_members),
    milestones: structuredClone(milestones),
    tasks: structuredClone(tasks),
    dependencies: structuredClone(dependencies),
    task_comments: structuredClone(task_comments),
    events: structuredClone(events),
    resources: structuredClone(resources),
    faqs: structuredClone(faqs),
    onboarding_checklists: structuredClone(onboarding_checklists),
    policies: structuredClone(policies),
    reports: structuredClone(reports),
    meeting_notes: structuredClone(meeting_notes),
    feedback: structuredClone(feedback),
    announcements: structuredClone(announcements),
    ai_prompts: structuredClone(ai_prompts),
    ai_outputs: structuredClone(ai_outputs),
    audit_log: structuredClone(audit_log),
    sync_status: structuredClone(sync_status),
    notifications: structuredClone(notifications),
    notification_preferences: structuredClone(notification_preferences),
    notification_log: structuredClone(notification_log)
  };
}
var DEMO_ACCOUNT_ORDER = [
  "u-arjun",
  "u-sara",
  "u-priya",
  "u-daniel",
  "u-emma",
  "u-ravi",
  "u-chloe",
  "u-lena",
  "u-karthik",
  "u-meera"
];
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  DEMO_ACCOUNT_ORDER,
  createSeedDatabase
});
