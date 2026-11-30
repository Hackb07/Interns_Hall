import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import {
  ArrowRight,
  BookOpen,
  Check,
  ClipboardCheck,
  Copy,
  ExternalLink,
  FileText,
  Github,
  Library,
  Link2,
  Play,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  Clock3,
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
  Select,
  Segmented,
  Textarea,
} from '@/components/ui';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { useTable, useTableActions } from '@/hooks/useData';
import { RESOURCE_TYPE_META } from '@/lib/constants';
import { can } from '@/lib/permissions';
import { formatDate } from '@/lib/utils';
import type { Faq, Policy, Resource, ResourceType } from '@/types/db';

type Tab = 'resources' | 'faqs' | 'policies' | 'pending';

const ICONS: Record<string, typeof FileText> = {
  FileText,
  BookOpen,
  Link2,
  Github,
  Play,
  Copy,
};

const schema = z.object({
  title: z.string().min(3, 'Give it a clear title'),
  type: z.enum(['doc', 'guide', 'link', 'repo', 'video', 'template']),
  content: z.string().min(10, 'Add the content or a URL'),
  tags: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

function isUrl(value: string) {
  return /^https?:\/\//i.test(value.trim());
}

export function ResourcesPage() {
  const { role, user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { data: resources = [] } = useTable('resources');
  const { data: faqs = [] } = useTable('faqs');
  const { data: policies = [] } = useTable('policies');
  const { data: users = [] } = useTable('users');
  const resourceActions = useTableActions('resources');
  const faqActions = useTableActions('faqs');

  const canManage = can(role, 'manage_resources');
  const canApprove = role === 'coordinator' || role === 'team_lead';

  const tabParam = (searchParams.get('tab') as Tab | null) ?? 'resources';
  const tab: Tab = ['resources', 'faqs', 'policies', 'pending'].includes(tabParam)
    ? tabParam
    : 'resources';
  const [search, setSearch] = useState('');
  const [addOpen, setAddOpen] = useState(false);

  const selectedResource =
    resources.find((resource) => resource.id === searchParams.get('resource')) ?? null;
  const selectedFaq = faqs.find((faq) => faq.id === searchParams.get('faq')) ?? null;
  const selectedPolicy =
    policies.find((policy) => policy.id === searchParams.get('policy')) ?? null;

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { type: 'doc', tags: '' },
  });

  const setTab = (next: Tab) => {
    const nextParams = new URLSearchParams();
    nextParams.set('tab', next);
    setSearchParams(nextParams);
  };

  const openDetail = (key: 'resource' | 'faq' | 'policy', id: string) => {
    const next = new URLSearchParams(searchParams);
    next.set('tab', tab);
    next.set(key, id);
    setSearchParams(next);
  };

  const closeDetail = (key: 'resource' | 'faq' | 'policy') => {
    const next = new URLSearchParams(searchParams);
    next.delete(key);
    setSearchParams(next);
  };

  const q = search.trim().toLowerCase();
  const approvedResources = resources.filter((resource) => resource.approved);
  const pendingResources = resources.filter((resource) => !resource.approved);
  const pendingFaqs = faqs.filter((faq) => !faq.approved);

  const filteredResources = (canManage ? resources : approvedResources).filter((resource) => {
    if (!q) return true;
    return (
      resource.title.toLowerCase().includes(q) ||
      resource.tags.join(' ').toLowerCase().includes(q) ||
      resource.url_or_body.toLowerCase().includes(q)
    );
  });
  const filteredFaqs = faqs
    .filter((faq) => faq.approved)
    .filter(
      (faq) =>
        !q ||
        faq.question.toLowerCase().includes(q) ||
        faq.answer.toLowerCase().includes(q),
    );
  const filteredPolicies = policies.filter(
    (policy) =>
      policy.approved &&
      (!q ||
        policy.title.toLowerCase().includes(q) ||
        policy.body.toLowerCase().includes(q)),
  );
  const filteredPending = [...pendingResources, ...pendingFaqs].filter(() => true);

  const recent = [...resources]
    .filter((resource) => resource.approved)
    .sort((a, b) => (b.updated_at ?? '').localeCompare(a.updated_at ?? ''))
    .slice(0, 4);

  const onAddResource = async (values: FormValues) => {
    try {
      await resourceActions.insert({
        title: values.title,
        type: values.type as ResourceType,
        url_or_body: values.content,
        owner_id: user?.id ?? '',
        approved: canApprove,
        tags: values.tags
          ? values.tags
              .split(',')
              .map((tag) => tag.trim())
              .filter(Boolean)
          : [],
      });
      toast({
        title: canApprove ? 'Resource published' : 'Resource submitted for approval',
        description: canApprove
          ? 'It is available to the cohort and will be embedded for AI search.'
          : 'A team lead or coordinator needs to approve it before interns see it.',
        tone: 'success',
      });
      form.reset({ type: 'doc', tags: '' });
      setAddOpen(false);
    } catch (error) {
      toast({
        title: 'Could not add the resource',
        description: error instanceof Error ? error.message : 'Try again.',
        tone: 'error',
      });
    }
  };

  const approveResource = async (resource: Resource) => {
    await resourceActions.update(resource.id, { approved: true });
    toast({
      title: 'Resource approved',
      description: 'It is now visible to interns and queued for embedding.',
      tone: 'success',
    });
  };

  const approveFaq = async (faq: Faq) => {
    await faqActions.update(faq.id, { approved: true });
    toast({ title: 'FAQ approved', description: 'Answers now appear in knowledge search.', tone: 'success' });
  };

  const currentOwner = (id: string) => users.find((row) => row.id === id);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Resources"
        title="The approved knowledge base"
        description="Docs, guides, repos, tools, FAQs and policies. Only approved resources are visible to interns and used by the AI assistant."
        actions={
          canManage ? (
            <Button icon={<Plus className="h-4 w-4" />} onClick={() => setAddOpen(true)}>
              Add resource
            </Button>
          ) : null
        }
      />

      <Card className="flex flex-col gap-3 border-brand-100 bg-[#e4e9ff] p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-600 text-white">
            <Sparkles className="h-4 w-4" />
          </span>
          <div>
            <p className="text-sm font-semibold text-ink-900">Approval keeps the assistant honest</p>
            <p className="text-xs leading-relaxed text-ink-500">
              {approvedResources.length} approved resources feed grounded answers. {pendingResources.length + pendingFaqs.length}{' '}
              item{(pendingResources.length + pendingFaqs.length) === 1 ? '' : 's'} pending review.
            </p>
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => navigate('/ai?q=Where%20is%20the%20local%20development%20setup%20guide%3F')}
        >
          Ask the assistant <ArrowRight className="h-3.5 w-3.5" />
        </Button>
      </Card>

      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <Segmented
          value={tab}
          onChange={setTab}
          options={[
            { value: 'resources', label: 'Resources', count: approvedResources.length },
            { value: 'faqs', label: 'FAQs', count: faqs.filter((faq) => faq.approved).length },
            { value: 'policies', label: 'Policies', count: policies.filter((p) => p.approved).length },
            ...(canManage
              ? [{ value: 'pending' as const, label: 'Pending review', count: pendingResources.length + pendingFaqs.length }]
              : []),
          ]}
        />
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-300" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search the library…"
            className="field-base h-9 w-full py-0 pl-9 text-xs sm:w-72"
          />
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_320px]">
        <div className="space-y-4">
          {tab === 'resources' ? (
            filteredResources.length ? (
              <div className="grid gap-3 sm:grid-cols-2">
                {filteredResources.map((resource) => {
                  const meta = RESOURCE_TYPE_META[resource.type];
                  const Icon = ICONS[meta?.icon ?? 'FileText'] ?? FileText;
                  const owner = currentOwner(resource.owner_id);
                  const external = isUrl(resource.url_or_body);
                  return (
                    <Card
                      key={resource.id}
                      className="group flex cursor-pointer flex-col p-4 transition hover:border-brand-200 hover:shadow-lift"
                      onClick={() => openDetail('resource', resource.id)}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                          <Icon className="h-4 w-4" />
                        </span>
                        <div className="flex items-center gap-1.5">
                          {!resource.approved ? <Badge tone="warning">Pending</Badge> : null}
                          {external ? (
                            <a
                              href={resource.url_or_body}
                              target="_blank"
                              rel="noreferrer"
                              onClick={(event) => event.stopPropagation()}
                              className="rounded-md p-1 text-ink-300 transition hover:bg-canvas hover:text-ink-700"
                              aria-label="Open external resource"
                            >
                              <ExternalLink className="h-3.5 w-3.5" />
                            </a>
                          ) : null}
                        </div>
                      </div>
                      <p className="mt-3 text-sm font-semibold text-ink-900 group-hover:text-brand-700">
                        {resource.title}
                      </p>
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-ink-500">
                        {resource.url_or_body}
                      </p>
                      <div className="mt-3 flex flex-wrap gap-1">
                        {resource.tags.slice(0, 3).map((tag) => (
                          <span
                            key={tag}
                            className="rounded-md bg-canvas px-1.5 py-0.5 text-[9px] font-medium text-ink-500"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                      <div className="mt-3 flex items-center justify-between border-t border-ink-900/[0.05] pt-2.5">
                        <span className="flex items-center gap-1.5">
                          <Avatar name={owner?.name ?? 'Owner'} size="xs" />
                          <span className="text-[10px] text-ink-400">{owner?.name}</span>
                        </span>
                        <span className="text-[9px] text-ink-300">
                          Updated {formatDate(resource.updated_at, 'MMM d')}
                        </span>
                      </div>
                    </Card>
                  );
                })}
              </div>
            ) : (
              <EmptyState
                icon={<Library className="h-5 w-5" />}
                title="No resources match"
                description="Try a different search, or add a resource if you own the docs."
              />
            )
          ) : null}

          {tab === 'faqs' ? (
            filteredFaqs.length ? (
              <div className="space-y-3">
                {filteredFaqs.map((faq) => (
                  <Card key={faq.id} className="p-5">
                    <div className="flex items-start gap-3">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                        <BookOpen className="h-4 w-4" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-ink-900">{faq.question}</p>
                        <p className="mt-1.5 text-sm leading-relaxed text-ink-600">{faq.answer}</p>
                        <p className="mt-2 text-[10px] text-ink-400">
                          Owned by {currentOwner(faq.owner_id)?.name ?? 'Program team'} · approved
                        </p>
                      </div>
                      <Badge tone="success">Approved</Badge>
                    </div>
                  </Card>
                ))}
              </div>
            ) : (
              <EmptyState icon={<BookOpen className="h-5 w-5" />} title="No FAQs match" />
            )
          ) : null}

          {tab === 'policies' ? (
            filteredPolicies.length ? (
              <div className="grid gap-3 sm:grid-cols-2">
                {filteredPolicies.map((policy) => (
                  <Card
                    key={policy.id}
                    className="cursor-pointer p-5 transition hover:border-brand-200 hover:shadow-lift"
                    onClick={() => openDetail('policy', policy.id)}
                  >
                    <div className="flex items-start justify-between">
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                        <ShieldCheck className="h-4 w-4" />
                      </span>
                      <Badge tone="success">v{policy.version}</Badge>
                    </div>
                    <p className="mt-3 text-sm font-semibold text-ink-900">{policy.title}</p>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-ink-500">
                      {policy.body}
                    </p>
                    <p className="mt-3 text-[10px] text-ink-400">
                      Approved · owner {currentOwner(policy.owner_id)?.name ?? 'HR'}
                    </p>
                  </Card>
                ))}
              </div>
            ) : (
              <EmptyState icon={<ShieldCheck className="h-5 w-5" />} title="No policies match" />
            )
          ) : null}

          {tab === 'pending' ? (
            filteredPending.length ? (
              <div className="space-y-3">
                {pendingResources.map((resource) => (
                  <Card key={resource.id} className="p-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
                          <Clock3 className="h-4 w-4" />
                        </span>
                        <div>
                          <p className="text-sm font-semibold text-ink-900">{resource.title}</p>
                          <p className="mt-0.5 text-[10px] text-ink-400">
                            Resource · {RESOURCE_TYPE_META[resource.type]?.label} · submitted by{' '}
                            {currentOwner(resource.owner_id)?.name}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {canApprove ? (
                          <Button size="sm" icon={<Check className="h-3.5 w-3.5" />} onClick={() => approveResource(resource)}>
                            Approve
                          </Button>
                        ) : (
                          <Badge tone="warning">Awaiting approval</Badge>
                        )}
                      </div>
                    </div>
                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-ink-500">
                      {resource.url_or_body}
                    </p>
                  </Card>
                ))}
                {pendingFaqs.map((faq) => (
                  <Card key={faq.id} className="p-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
                          <BookOpen className="h-4 w-4" />
                        </span>
                        <div>
                          <p className="text-sm font-semibold text-ink-900">{faq.question}</p>
                          <p className="mt-0.5 text-[10px] text-ink-400">
                            FAQ · submitted by {currentOwner(faq.owner_id)?.name}
                          </p>
                        </div>
                      </div>
                      {canApprove ? (
                        <Button size="sm" icon={<Check className="h-3.5 w-3.5" />} onClick={() => approveFaq(faq)}>
                          Approve
                        </Button>
                      ) : null}
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-ink-500">{faq.answer}</p>
                  </Card>
                ))}
              </div>
            ) : (
              <EmptyState
                icon={<ClipboardCheck className="h-5 w-5" />}
                title="Nothing waiting for review"
                description="Every resource and FAQ has been approved."
              />
            )
          ) : null}
        </div>

        <div className="space-y-5">
          <Card className="p-5">
            <SectionHeader title="Library health" description="What feeds the cohort and the AI." />
            <div className="mt-4 space-y-2.5">
              {[
                { label: 'Approved resources', value: approvedResources.length, tone: 'text-emerald-600' },
                { label: 'Pending approval', value: pendingResources.length, tone: 'text-amber-600' },
                { label: 'Approved FAQs', value: faqs.filter((faq) => faq.approved).length, tone: 'text-brand-600' },
                { label: 'Policies', value: policies.filter((policy) => policy.approved).length, tone: 'text-violet-600' },
              ].map((row) => (
                <div key={row.label} className="flex items-center justify-between text-xs">
                  <span className="text-ink-500">{row.label}</span>
                  <span className={`font-semibold ${row.tone}`}>{row.value}</span>
                </div>
              ))}
            </div>
            <div className="mt-3 rounded-xl bg-canvas px-3 py-2 text-[10px] leading-relaxed text-ink-400">
              Approved resources are chunked and embedded with pgvector. Pending items never reach
              the assistant.
            </div>
          </Card>

          <Card className="p-5">
            <SectionHeader title="Recently updated" description="Approved docs worth a read." />
            <div className="mt-3 space-y-2">
              {recent.map((resource) => (
                <button
                  key={resource.id}
                  type="button"
                  onClick={() => openDetail('resource', resource.id)}
                  className="flex w-full items-center gap-2 rounded-lg px-1 py-1.5 text-left transition hover:bg-canvas"
                >
                  <FileText className="h-3.5 w-3.5 shrink-0 text-ink-300" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[11px] font-medium text-ink-700">
                      {resource.title}
                    </span>
                    <span className="text-[9px] text-ink-300">
                      {formatDate(resource.updated_at, 'MMM d')}
                    </span>
                  </span>
                  <ArrowRight className="h-3 w-3 text-ink-200" />
                </button>
              ))}
            </div>
          </Card>

          <Card className="border-brand-100 bg-[#e4e9ff] p-5">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-brand-600" />
              <p className="text-sm font-semibold text-ink-900">Knowledge search</p>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-ink-500">
              Ask a question in plain language. The assistant answers only from approved resources,
              FAQs and policies, and cites every source.
            </p>
            <Button size="sm" className="mt-3 w-full" onClick={() => navigate('/ai')}>
              Open AI assistant
            </Button>
          </Card>
        </div>
      </div>

      <Dialog
        open={Boolean(selectedResource)}
        onClose={() => closeDetail('resource')}
        title={selectedResource?.title ?? 'Resource'}
        description={
          selectedResource
            ? `${RESOURCE_TYPE_META[selectedResource.type]?.label} · updated ${formatDate(
                selectedResource.updated_at,
                'MMM d, yyyy',
              )} · owner ${currentOwner(selectedResource.owner_id)?.name}`
            : undefined
        }
        footer={
          selectedResource && isUrl(selectedResource.url_or_body) ? (
            <a
              href={selectedResource.url_or_body}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-700"
            >
              Open link <ExternalLink className="h-3.5 w-3.5" />
            </a>
          ) : (
            <Badge tone="success">Approved source</Badge>
          )
        }
      >
        {selectedResource ? (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-1.5">
              {selectedResource.tags.map((tag) => (
                <Badge key={tag} tone="neutral">
                  {tag}
                </Badge>
              ))}
              {selectedResource.approved ? <Badge tone="success">Approved</Badge> : <Badge tone="warning">Pending</Badge>}
            </div>
            {isUrl(selectedResource.url_or_body) ? (
              <p className="break-all text-sm text-brand-600">{selectedResource.url_or_body}</p>
            ) : (
              <RichText text={selectedResource.url_or_body} />
            )}
          </div>
        ) : null}
      </Dialog>

      <Dialog
        open={Boolean(selectedFaq)}
        onClose={() => closeDetail('faq')}
        title={selectedFaq?.question ?? 'FAQ'}
        description="Approved answer from the cohort knowledge base."
      >
        {selectedFaq ? <p className="text-sm leading-relaxed text-ink-600">{selectedFaq.answer}</p> : null}
      </Dialog>

      <Dialog
        open={Boolean(selectedPolicy)}
        onClose={() => closeDetail('policy')}
        title={selectedPolicy?.title ?? 'Policy'}
        description={
          selectedPolicy
            ? `Version ${selectedPolicy.version} · approved · owner ${
                currentOwner(selectedPolicy.owner_id)?.name ?? 'HR'
              }`
            : undefined
        }
      >
        {selectedPolicy ? <RichText text={selectedPolicy.body} /> : null}
      </Dialog>

      <Dialog
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add a resource"
        description="Paste a URL or write the content. Team leads and coordinators can publish immediately."
        footer={
          <>
            <Button variant="ghost" onClick={() => setAddOpen(false)}>
              Cancel
            </Button>
            <Button form="resource-form" type="submit">
              Add resource
            </Button>
          </>
        }
      >
        <form id="resource-form" onSubmit={form.handleSubmit(onAddResource)} className="space-y-4">
          <Input
            label="Title"
            placeholder="Deploy checklist"
            {...form.register('title')}
            error={form.formState.errors.title?.message}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Select label="Type" {...form.register('type')}>
              {Object.entries(RESOURCE_TYPE_META).map(([value, meta]) => (
                <option key={value} value={value}>
                  {meta.label}
                </option>
              ))}
            </Select>
            <Input label="Tags" placeholder="deploy, checklist, ops" {...form.register('tags')} />
          </div>
          <Textarea
            label="Content or URL"
            rows={6}
            placeholder="https://… or the full text of the guide"
            {...form.register('content')}
            error={form.formState.errors.content?.message}
          />
          <p className="text-[10px] leading-relaxed text-ink-400">
            {canApprove
              ? 'Approved resources are visible to interns and embedded for AI search.'
              : 'Your submission needs team lead or coordinator approval before it is visible.'}
          </p>
        </form>
      </Dialog>
    </div>
  );
}
