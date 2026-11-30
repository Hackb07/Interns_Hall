import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BadgeCheck,
  Database,
  GraduationCap,
  Loader2,
  Mail,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { useTable } from '@/hooks/useData';
import { ROLE_LABELS, type User } from '@/types/db';
import { APP_NAME, BATCH } from '@/lib/constants';
import { avatarGradient, cn, initials } from '@/lib/utils';
import { Button, Input, Logo } from '@/components/ui';

const ROLE_BLURB: Record<string, string> = {
  intern: 'See your tasks, reports and the assistant',
  mentor: 'Assign work, review tasks and give feedback',
  coordinator: 'Run the program, people, calendar and access',
  team_lead: 'Own project scope, milestones and resources',
  hr: 'Onboarding, policies and exit checklist',
  ai_owner: 'Review AI outputs and guardrails',
  data_admin: 'Sync status, audit log and notification delivery',
};

function AccountCard({
  user,
  onSelect,
  busy,
}: {
  user: User;
  onSelect: () => void;
  busy: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      disabled={busy}
      className="group flex w-full items-center gap-3 rounded-xl border border-ink-900/[0.07] bg-white px-3.5 py-3 text-left shadow-sm transition hover:border-brand-200 hover:bg-brand-50/40 disabled:opacity-60"
    >
      <span
        className={cn(
          'flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white',
          avatarGradient(user.name),
        )}
      >
        {initials(user.name)}
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-1.5">
          <span className="truncate text-sm font-semibold text-ink-900">{user.name}</span>
          {user.role_id === 'coordinator' ? (
            <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-brand-500" />
          ) : null}
        </span>
        <span className="block truncate text-[11px] text-ink-400">
          {ROLE_LABELS[user.role_id]} · {ROLE_BLURB[user.role_id]}
        </span>
      </span>
      {busy ? (
        <Loader2 className="h-4 w-4 animate-spin text-brand-500" />
      ) : (
        <ArrowRight className="h-4 w-4 shrink-0 text-ink-300 transition group-hover:translate-x-0.5 group-hover:text-brand-600" />
      )}
    </button>
  );
}

export function LoginPage() {
  const { user, signInDemo, signInWithEmail, demoMode } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const { data: users = [] } = useTable('users');
  const [busy, setBusy] = useState<string | null>(null);
  const [email, setEmail] = useState('');
  const [sending, setSending] = useState(false);

  const interns = users.filter((row) => row.role_id === 'intern');
  const staff = users.filter((row) => row.role_id !== 'intern');

  const handleDemo = async (account: User) => {
    setBusy(account.id);
    try {
      await signInDemo(account.id);
      toast({
        title: `Signed in as ${account.name}`,
        description: `${ROLE_LABELS[account.role_id]} view · demo data`,
        tone: 'success',
      });
      navigate('/');
    } catch (error) {
      toast({
        title: 'Could not sign in',
        description: error instanceof Error ? error.message : 'Try another account.',
        tone: 'error',
      });
    } finally {
      setBusy(null);
    }
  };

  const handleEmail = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!email.trim()) return;
    setSending(true);
    try {
      const result = await signInWithEmail(email.trim());
      toast({ title: 'Check your inbox', description: result.message, tone: 'info' });
      if (!demoMode) setEmail('');
    } catch (error) {
      toast({
        title: 'Could not send the magic link',
        description: error instanceof Error ? error.message : 'Check the Supabase configuration.',
        tone: 'error',
      });
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="grid min-h-screen bg-canvas lg:grid-cols-[1.05fr_1fr]">
      <div className="relative hidden overflow-hidden bg-[#27272b] px-12 py-10 text-white lg:flex lg:flex-col">
        <div className="relative flex items-center gap-3">
          <Logo size="lg" />
          <div>
            <p className="text-lg font-semibold tracking-tight">{APP_NAME}</p>
            <p className="text-[11px] uppercase tracking-[0.18em] text-white/40">
              {BATCH.name}
            </p>
          </div>
        </div>

        <div className="relative my-auto max-w-xl py-12">
          <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] font-medium text-white/70">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            {BATCH.name} · Nov 9 – Jan 29
          </p>
          <h1 className="display-title text-6xl leading-[0.98] text-white">
            Everything the cohort needs, in one calm place.
          </h1>
          <p className="mt-5 max-w-md text-sm leading-relaxed text-white/60">
            Onboarding, people, projects, tasks, deadlines, reports and a guarded AI assistant —
            built on Supabase with role-aware access.
          </p>

          <div className="mt-10 grid max-w-lg grid-cols-2 gap-3">
            {[
              { icon: GraduationCap, label: 'Guided onboarding', value: '14 steps' },
              { icon: Users, label: 'Program directory', value: '4 interns · 7 staff' },
              { icon: ShieldCheck, label: 'RLS enforced', value: 'Every table' },
              { icon: Sparkles, label: 'AI with sources', value: 'Human reviewed' },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-3 backdrop-blur-sm"
              >
                <item.icon className="h-4 w-4 text-brand-300" />
                <p className="mt-2 text-xs font-semibold text-white/90">{item.label}</p>
                <p className="text-[11px] text-white/40">{item.value}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="relative flex items-center gap-2 text-[11px] text-white/40">
          <Database className="h-3.5 w-3.5" />
          Local demo data ·{' '}
          {demoMode ? 'no Supabase connection required' : 'connected to Supabase'}
        </div>
      </div>

      <div className="flex flex-col justify-center px-5 py-10 sm:px-10 lg:px-14">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <Logo />
            <div className="leading-tight">
              <p className="text-sm font-semibold text-ink-900">{APP_NAME}</p>
              <p className="text-[10px] uppercase tracking-[0.14em] text-ink-300">
                {BATCH.name}
              </p>
            </div>
          </div>

          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-600">
            {demoMode ? 'Demo mode' : 'Sign in'}
          </p>
          <h2 className="display-title mt-1.5 text-4xl text-ink-900">Welcome back</h2>
          <p className="mt-2 text-sm leading-relaxed text-ink-500">
            {demoMode
              ? 'Pick an account to explore the portal with realistic seed data. Every page, permission and AI answer changes with the role.'
              : 'Use the email tied to your intern profile and we will send a magic link.'}
          </p>

          {!demoMode ? (
            <form onSubmit={handleEmail} className="mt-6 space-y-3">
              <Input
                label="Work email"
                type="email"
                name="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@northwind.dev"
                autoComplete="email"
                required
              />
              <Button type="submit" className="w-full" loading={sending} icon={<Mail className="h-4 w-4" />}>
                Send magic link
              </Button>
              <p className="text-center text-[11px] text-ink-400">
                Access is enforced by Supabase RLS. Only invited profiles can see portal data.
              </p>
            </form>
          ) : null}

          {user ? (
            <div className="mt-6 flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3">
              <div>
                <p className="text-xs font-semibold text-emerald-800">
                  Already signed in as {user.name}
                </p>
                <p className="text-[11px] text-emerald-700">Continue to the portal or switch below.</p>
              </div>
              <Button size="sm" onClick={() => navigate('/')}>
                Continue
              </Button>
            </div>
          ) : null}

          <div className="mt-7">
            <div className="mb-2 flex items-center justify-between">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-ink-300">
                Interns
              </p>
              <span className="text-[10px] text-ink-300">{interns.length} accounts</span>
            </div>
            <div className="space-y-2">
              {interns.map((account) => (
                <AccountCard
                  key={account.id}
                  user={account}
                  busy={busy === account.id}
                  onSelect={() => handleDemo(account)}
                />
              ))}
            </div>
          </div>

          <div className="mt-5">
            <div className="mb-2 flex items-center justify-between">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-ink-300">
                Program team
              </p>
              <span className="text-[10px] text-ink-300">{staff.length} accounts</span>
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              {staff.map((account) => (
                <AccountCard
                  key={account.id}
                  user={account}
                  busy={busy === account.id}
                  onSelect={() => handleDemo(account)}
                />
              ))}
            </div>
          </div>

          <div className="mt-8 flex items-start gap-2 rounded-xl bg-white px-4 py-3 text-[11px] leading-relaxed text-ink-400 ring-1 ring-ink-900/[0.06]">
            <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
            {demoMode ? (
              <span>
                Demo accounts are local only. Configure <code className="text-brand-600">VITE_SUPABASE_URL</code>{' '}
                and the anon key to switch to real Supabase Auth with magic links.
              </span>
            ) : (
              <span>
                Magic links use Supabase Auth. Roles live in <code>public.user_roles</code> and are
                enforced by RLS, not by this screen.
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
