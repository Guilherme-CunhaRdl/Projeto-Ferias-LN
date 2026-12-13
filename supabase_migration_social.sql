-- =============================================================
-- Férias LN — Migração "Social" (perfis, temas, comentários, feed)
-- Rode no SQL Editor do Supabase. É seguro rodar mais de uma vez.
-- =============================================================

-- ---------- PROFILES: novas colunas ----------
alter table profiles add column if not exists banner_url text;
alter table profiles add column if not exists humor text default '';
-- theme: { bg, panel, accent, text } — cores que "viajam" com o perfil.
alter table profiles add column if not exists theme jsonb default '{}'::jsonb;
-- item favorito fixado (um item da lista compartilhada).
alter table profiles add column if not exists favorite_item_id uuid;

-- FK do favorito (dropa antes de recriar, pra ser idempotente).
alter table profiles drop constraint if exists profiles_favorite_item_fk;
alter table profiles
  add constraint profiles_favorite_item_fk
  foreign key (favorite_item_id) references items(id) on delete set null;

-- ---------- COMMENTS (comentários por item) ----------
create table if not exists comments (
  id uuid primary key default gen_random_uuid(),
  item_id uuid references items(id) on delete cascade,
  profile_id uuid references profiles(id) on delete cascade,
  texto text not null,
  created_at timestamptz default now()
);
create index if not exists comments_item_idx on comments(item_id);

-- ---------- ACTIVITIES (feed de atividades) ----------
-- tipo: 'status' | 'add' | 'comment' | 'bingo' (livre). data guarda extras.
create table if not exists activities (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid references profiles(id) on delete cascade,
  item_id uuid references items(id) on delete set null,
  tipo text not null,
  data jsonb default '{}'::jsonb,
  created_at timestamptz default now()
);
create index if not exists activities_created_idx on activities(created_at desc);

-- ---------- REALTIME ----------
-- (envolve em DO para não falhar se a tabela já estiver na publicação)
do $$
begin
  begin
    alter publication supabase_realtime add table comments;
  exception when duplicate_object then null;
  end;
  begin
    alter publication supabase_realtime add table activities;
  exception when duplicate_object then null;
  end;
end $$;

-- ---------- RLS (acesso total, como o resto do app) ----------
alter table comments enable row level security;
alter table activities enable row level security;

drop policy if exists "acesso total comments" on comments;
drop policy if exists "acesso total activities" on activities;
create policy "acesso total comments" on comments for all using (true) with check (true);
create policy "acesso total activities" on activities for all using (true) with check (true);

-- ---------- STORAGE: reaproveita o bucket "avatars" ----------
-- Banners e GIFs vão no mesmo bucket público "avatars". Nada a fazer aqui
-- se você já rodou o schema inicial (o bucket e as policies já existem).

-- =============================================================
-- GRANTS (PRIVILÉGIOS SQL) — OBRIGATÓRIO
-- As policies de RLS (using(true)) NÃO bastam: o papel `anon` também
-- precisa de GRANT nas tabelas. Projetos novos do Supabase não concedem
-- isso automaticamente, o que causa erro "42501 permission denied".
-- =============================================================
grant usage on schema public to anon, authenticated;

grant select, insert, update, delete on
  public.profiles, public.items, public.item_status, public.comments, public.activities
  to anon, authenticated;

-- Sequências (caso alguma tabela use serial/identity no futuro).
grant usage, select on all sequences in schema public to anon, authenticated;

-- Garante os mesmos privilégios em objetos criados daqui pra frente.
alter default privileges in schema public
  grant select, insert, update, delete on tables to anon, authenticated;
alter default privileges in schema public
  grant usage, select on sequences to anon, authenticated;
