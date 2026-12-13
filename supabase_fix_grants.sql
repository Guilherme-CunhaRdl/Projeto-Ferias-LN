-- =============================================================
-- Férias LN — CORREÇÃO DE PRIVILÉGIOS (rode isto no SQL Editor)
-- Resolve o erro "42501 permission denied for table ...".
-- As policies de RLS não bastam: o papel `anon` precisa de GRANT.
-- Seguro rodar quantas vezes quiser.
-- =============================================================

grant usage on schema public to anon, authenticated;

grant select, insert, update, delete on
  public.profiles, public.items, public.item_status, public.comments, public.activities
  to anon, authenticated;

grant usage, select on all sequences in schema public to anon, authenticated;

alter default privileges in schema public
  grant select, insert, update, delete on tables to anon, authenticated;
alter default privileges in schema public
  grant usage, select on sequences to anon, authenticated;
