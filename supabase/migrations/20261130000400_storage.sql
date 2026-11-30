-- 20261130000400_storage.sql
-- Buckets and object policies. Deliverables are private and use signed URLs.

insert into storage.buckets (id, name, public)
values
  ('resources', 'resources', true),
  ('avatars', 'avatars', true),
  ('deliverables', 'deliverables', false)
on conflict (id) do update
set public = excluded.public;

drop policy if exists "resources_public_read" on storage.objects;
create policy "resources_public_read"
  on storage.objects for select
  using (bucket_id in ('resources', 'avatars'));

drop policy if exists "resources_team_write" on storage.objects;
create policy "resources_team_write"
  on storage.objects for all
  to authenticated
  using (
    bucket_id = 'resources'
    and public.has_any_role('coordinator', 'team_lead', 'hr', 'data_admin', 'ai_owner')
  )
  with check (
    bucket_id = 'resources'
    and public.has_any_role('coordinator', 'team_lead', 'hr', 'data_admin', 'ai_owner')
  );

drop policy if exists "avatars_owner_write" on storage.objects;
create policy "avatars_owner_write"
  on storage.objects for all
  to authenticated
  using (
    bucket_id = 'avatars'
    and (
      (storage.foldername(name))[1] = auth.uid()::text
      or public.has_any_role('coordinator', 'data_admin')
    )
  )
  with check (
    bucket_id = 'avatars'
    and (
      (storage.foldername(name))[1] = auth.uid()::text
      or public.has_any_role('coordinator', 'data_admin')
    )
  );

drop policy if exists "deliverables_owner_read" on storage.objects;
create policy "deliverables_owner_read"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'deliverables'
    and (
      (storage.foldername(name))[1] = auth.uid()::text
      or public.is_staff()
    )
  );

drop policy if exists "deliverables_owner_write" on storage.objects;
create policy "deliverables_owner_write"
  on storage.objects for all
  to authenticated
  using (
    bucket_id = 'deliverables'
    and (
      (storage.foldername(name))[1] = auth.uid()::text
      or public.has_any_role('mentor', 'team_lead', 'coordinator', 'data_admin')
    )
  )
  with check (
    bucket_id = 'deliverables'
    and (
      (storage.foldername(name))[1] = auth.uid()::text
      or public.has_any_role('mentor', 'team_lead', 'coordinator', 'data_admin')
    )
  );
