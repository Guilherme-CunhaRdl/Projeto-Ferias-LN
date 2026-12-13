-- =============================================================
-- Férias LN — Perfil completo (parte 2): página de perfil estilo Steam
-- Rode no SQL Editor do Supabase. Seguro rodar mais de uma vez.
-- =============================================================

-- Lema / frase de destaque.
alter table profiles add column if not exists tagline text default '';

-- Tags / gêneros favoritos (lista de textos).
alter table profiles add column if not exists tags jsonb default '[]'::jsonb;

-- Formato do avatar: 'rounded' | 'circle' | 'square'.
alter table profiles add column if not exists avatar_shape text default 'rounded';

-- Vitrine de favoritos: lista de item_id fixados (até 5). Substitui o
-- favorite_item_id único (que continua existindo por compatibilidade).
alter table profiles add column if not exists pinned jsonb default '[]'::jsonb;

-- Fundo da página de perfil: pode ser uma URL de imagem OU o item_id de um
-- jogo/filme destacado (usamos a imagem dele como "hero", estilo Steam).
alter table profiles add column if not exists profile_bg text;        -- url de imagem (opcional)
alter table profiles add column if not exists featured_item_id uuid;  -- item destacado (hero)

alter table profiles drop constraint if exists profiles_featured_item_fk;
alter table profiles
  add constraint profiles_featured_item_fk
  foreign key (featured_item_id) references items(id) on delete set null;
