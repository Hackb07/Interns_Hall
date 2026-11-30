-- 20261130000600_cron.sql
-- Scheduled jobs. Set these database settings before enabling production jobs:
--   alter database postgres set app.settings.supabase_url = 'https://<ref>.supabase.co';
--   alter database postgres set app.settings.service_role_key = '<service-role-key>';
-- or load them from Vault inside your deployment runbook.
-- The functions no-op with a notice when the settings are absent.

create extension if not exists pg_cron with schema extensions;
create extension if not exists pg_net with schema extensions;

create or replace function public.invoke_edge_function(function_name text)
returns bigint
language plpgsql
security definer
set search_path = public, extensions, net
as $$
declare
  base_url text := current_setting('app.settings.supabase_url', true);
  service_key text := current_setting('app.settings.service_role_key', true);
begin
  if base_url is null or base_url = '' or service_key is null or service_key = '' then
    raise notice 'Skipping %: app.settings.supabase_url / service_role_key are not configured.', function_name;
    return null;
  end if;

  return net.http_post(
    url := rtrim(base_url, '/') || '/functions/v1/' || function_name,
    headers := jsonb_build_object(
      'Authorization', 'Bearer ' || service_key,
      'Content-Type', 'application/json'
    ),
    body := '{}'::jsonb
  );
end;
$$;

create or replace function public.run_send_notification()
returns bigint
language sql
security definer
set search_path = public
as $$ select public.invoke_edge_function('send-notification'); $$;

create or replace function public.run_deadline_digest()
returns bigint
language sql
security definer
set search_path = public
as $$ select public.invoke_edge_function('deadline-digest'); $$;

create or replace function public.run_weekly_report()
returns bigint
language sql
security definer
set search_path = public
as $$ select public.invoke_edge_function('weekly-report'); $$;

create or replace function public.run_sync_check()
returns bigint
language sql
security definer
set search_path = public
as $$ select public.invoke_edge_function('sync-check'); $$;

grant execute on function public.invoke_edge_function(text) to authenticated;
grant execute on function public.run_send_notification() to authenticated;
grant execute on function public.run_deadline_digest() to authenticated;
grant execute on function public.run_weekly_report() to authenticated;
grant execute on function public.run_sync_check() to authenticated;

do $$
begin
  if not exists (select 1 from pg_extension where extname = 'pg_cron') then
    raise notice 'pg_cron is not available; scheduled jobs were not created.';
    return;
  end if;

  if exists (select 1 from cron.job where jobname = 'send-notification') then
    perform cron.unschedule('send-notification');
  end if;
  if exists (select 1 from cron.job where jobname = 'deadline-digest') then
    perform cron.unschedule('deadline-digest');
  end if;
  if exists (select 1 from cron.job where jobname = 'weekly-report') then
    perform cron.unschedule('weekly-report');
  end if;
  if exists (select 1 from cron.job where jobname = 'sync-check') then
    perform cron.unschedule('sync-check');
  end if;

  perform cron.schedule(
    'send-notification',
    '*/5 * * * *',
    'select public.run_send_notification();'
  );
  perform cron.schedule(
    'deadline-digest',
    '0 8 * * *',
    'select public.run_deadline_digest();'
  );
  perform cron.schedule(
    'weekly-report',
    '0 15 * * 5',
    'select public.run_weekly_report();'
  );
  perform cron.schedule(
    'sync-check',
    '*/15 * * * *',
    'select public.run_sync_check();'
  );
end;
$$;
