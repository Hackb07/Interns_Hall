create table if not exists public.attendance (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  attendance_date date not null,
  check_in_at timestamptz not null,
  check_out_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint attendance_user_date_unique unique (user_id, attendance_date),
  constraint attendance_checkout_after_checkin
    check (check_out_at is null or check_out_at >= check_in_at)
);

create index if not exists attendance_date_idx
  on public.attendance (attendance_date desc, user_id);

create or replace function public.guard_attendance_write()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
declare
  recorded_at timestamptz := clock_timestamp();
  local_minutes integer;
begin
  if auth.uid() is null or new.user_id <> auth.uid() then
    raise exception 'Attendance can only be recorded for the signed-in user.';
  end if;

  if tg_op = 'INSERT' then
    local_minutes :=
      extract(hour from recorded_at at time zone 'Asia/Kolkata')::integer * 60
      + extract(minute from recorded_at at time zone 'Asia/Kolkata')::integer;
    if local_minutes < 540 or local_minutes >= 600 then
      raise exception 'Check-in is available daily from 09:00 to 10:00 Asia/Kolkata.';
    end if;
    new.attendance_date := (recorded_at at time zone 'Asia/Kolkata')::date;
    new.check_in_at := recorded_at;
    new.check_out_at := null;
  else
    if new.user_id is distinct from old.user_id
      or new.attendance_date is distinct from old.attendance_date
      or new.check_in_at is distinct from old.check_in_at then
      raise exception 'Attendance identity and check-in time cannot be changed.';
    end if;
    if old.check_out_at is not null or new.check_out_at is null then
      raise exception 'This attendance record has already been checked out.';
    end if;
    if recorded_at <= old.check_in_at then
      raise exception 'Check-out must be later than check-in.';
    end if;
    new.check_out_at := recorded_at;
  end if;

  return new;
end;
$$;

drop trigger if exists guard_attendance_write on public.attendance;
create trigger guard_attendance_write
  before insert or update on public.attendance
  for each row execute function public.guard_attendance_write();

drop trigger if exists set_updated_at on public.attendance;
create trigger set_updated_at
  before update on public.attendance
  for each row execute function public.set_updated_at();

drop trigger if exists audit_changes on public.attendance;
create trigger audit_changes
  after insert or update on public.attendance
  for each row execute function public.audit_changes();

alter table public.attendance enable row level security;

drop policy if exists attendance_select on public.attendance;
create policy attendance_select on public.attendance
  for select to authenticated
  using (user_id = auth.uid() or public.is_admin());

drop policy if exists attendance_insert on public.attendance;
create policy attendance_insert on public.attendance
  for insert to authenticated
  with check (user_id = auth.uid());

drop policy if exists attendance_update on public.attendance;
create policy attendance_update on public.attendance
  for update to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());
