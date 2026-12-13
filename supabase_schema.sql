-- =============================================================
-- Férias LN — Schema do Supabase
-- Cole e rode este arquivo no SQL Editor do seu projeto Supabase.
-- =============================================================

-- ---------- PERFIS ----------
create table if not exists profiles (
  id uuid primary key default gen_random_uuid(),
  display_name text not null,
  avatar_url text,            -- URL do avatar (upload no Storage) ou preset
  cor text default '#ff1e1e', -- cor de destaque do perfil
  bio text default '',
  created_at timestamptz default now()
);

-- ---------- ITENS (jogos / filmes / series / animes) ----------
-- Lista compartilhada entre todos. Cada item é adicionado uma vez;
-- o status/nota é por pessoa, na tabela item_status.
create table if not exists items (
  id uuid primary key default gen_random_uuid(),
  category text not null check (category in ('jogos','filmes','series','animes')),
  source text not null,         -- 'rawg' | 'tmdb' | 'jikan'
  external_id text not null,    -- id do item na API de origem
  title text not null,
  year text default '',
  image text,
  meta jsonb default '{}'::jsonb,
  added_by uuid references profiles(id) on delete set null,
  created_at timestamptz default now(),
  unique (category, source, external_id)
);

-- ---------- STATUS POR PESSOA ----------
create table if not exists item_status (
  id uuid primary key default gen_random_uuid(),
  item_id uuid references items(id) on delete cascade,
  profile_id uuid references profiles(id) on delete cascade,
  status text not null default 'quero' check (status in ('quero','consumindo','concluido')),
  nota int check (nota between 0 and 10),
  coop boolean default false,   -- só faz sentido para jogos
  updated_at timestamptz default now(),
  unique (item_id, profile_id)
);

-- ---------- REALTIME ----------
alter publication supabase_realtime add table profiles;
alter publication supabase_realtime add table items;
alter publication supabase_realtime add table item_status;

-- ---------- RLS (aberto para o grupo — app sem senha) ----------
-- Como é um app fechado entre amigos usando a anon key, liberamos acesso total.
-- Se quiser travar depois, é só ajustar estas policies.
alter table profiles enable row level security;
alter table items enable row level security;
alter table item_status enable row level security;

create policy "acesso total profiles" on profiles for all using (true) with check (true);
create policy "acesso total items" on items for all using (true) with check (true);
create policy "acesso total item_status" on item_status for all using (true) with check (true);

-- ---------- STORAGE (avatares) ----------
-- No painel do Supabase: Storage > crie um bucket PÚBLICO chamado "avatars".
-- (Ou rode o insert abaixo.)
insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true)
on conflict (id) do nothing;

create policy "avatars leitura publica"
  on storage.objects for select using (bucket_id = 'avatars');
create policy "avatars upload publico"
  on storage.objects for insert with check (bucket_id = 'avatars');
create policy "avatars update publico"
  on storage.objects for update using (bucket_id = 'avatars');
