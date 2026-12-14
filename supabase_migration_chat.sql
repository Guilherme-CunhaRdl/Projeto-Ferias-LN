-- =============================================================
-- Férias LN — Chat da galera (texto, imagens, clipes)
-- Rode no SQL Editor do Supabase. Seguro rodar mais de uma vez.
-- =============================================================

create table if not exists messages (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid references profiles(id) on delete cascade,
  canal text not null default 'geral' check (canal in ('geral','clipes','fotos')),
  texto text default '',
  -- tipo de mídia: 'none' | 'image' | 'video' | 'embed'
  media_tipo text not null default 'none' check (media_tipo in ('none','image','video','embed')),
  media_url text,          -- url da imagem/vídeo (Storage) ou do embed/link
  embed_provider text,     -- 'youtube' | 'twitch' | 'streamable' | null
  created_at timestamptz default now()
);
create index if not exists messages_canal_idx on messages(canal, created_at);

-- ---------- REALTIME ----------
do $$
begin
  begin
    alter publication supabase_realtime add table messages;
  exception when duplicate_object then null;
  end;
end $$;

-- ---------- RLS + GRANTS ----------
alter table messages enable row level security;
drop policy if exists "acesso total messages" on messages;
create policy "acesso total messages" on messages for all using (true) with check (true);

grant select, insert, update, delete on public.messages to anon, authenticated;

-- ---------- STORAGE: bucket público "chat" ----------
insert into storage.buckets (id, name, public)
values ('chat', 'chat', true)
on conflict (id) do nothing;

drop policy if exists "chat leitura publica" on storage.objects;
drop policy if exists "chat upload publico" on storage.objects;
create policy "chat leitura publica" on storage.objects for select using (bucket_id = 'chat');
create policy "chat upload publico" on storage.objects for insert with check (bucket_id = 'chat');
