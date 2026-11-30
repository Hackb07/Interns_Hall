-- 20261130000500_pgvector.sql
-- Approved-resource embeddings for source-grounded AI answers.

create extension if not exists vector with schema extensions;

create table if not exists public.resource_embeddings (
  id uuid primary key default gen_random_uuid(),
  resource_id uuid not null references public.resources (id) on delete cascade,
  content text not null,
  embedding extensions.vector(1536) not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists resource_embeddings_resource_idx
  on public.resource_embeddings (resource_id);

create index if not exists resource_embeddings_hnsw_idx
  on public.resource_embeddings using hnsw (embedding extensions.vector_cosine_ops);

alter table public.resource_embeddings enable row level security;

drop policy if exists resource_embeddings_select on public.resource_embeddings;
create policy resource_embeddings_select on public.resource_embeddings
  for select to authenticated
  using (
    exists (
      select 1
      from public.resources r
      where r.id = resource_embeddings.resource_id
        and (r.approved or public.is_staff())
    )
  );

drop policy if exists resource_embeddings_write on public.resource_embeddings;
create policy resource_embeddings_write on public.resource_embeddings
  for all to authenticated
  using (public.has_any_role('ai_owner', 'coordinator', 'data_admin'))
  with check (public.has_any_role('ai_owner', 'coordinator', 'data_admin'));

create or replace function public.match_resources(
  query_embedding extensions.vector(1536),
  match_count integer default 5
)
returns table (
  resource_id uuid,
  content text,
  similarity double precision
)
language sql
stable
security invoker
set search_path = public, extensions
as $$
  select
    re.resource_id,
    re.content,
    1 - (re.embedding <=> query_embedding) as similarity
  from public.resource_embeddings re
  join public.resources r on r.id = re.resource_id
  where r.approved = true
  order by re.embedding <=> query_embedding
  limit greatest(1, least(match_count, 20));
$$;

grant select on public.resource_embeddings to authenticated;
grant execute on function public.match_resources(extensions.vector, integer) to authenticated;
