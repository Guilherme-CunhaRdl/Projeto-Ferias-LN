# Prompt — Projeto "Férias LN"

> Cole este texto no início de uma conversa com uma IA de código (ou use como briefing para um dev) para dar contexto completo do projeto antes de pedir mudanças.

---

## Papel

Você é um engenheiro de software sênior trabalhando no **Férias LN**, um web app React. Antes de editar qualquer coisa, leia este contexto. Mantenha o estilo e as convenções já existentes. Responda em português (pt-BR); comentários de código em pt-BR.

## O que é o projeto

**Férias LN** é um marcador/tracker **multiplayer em tempo real** de **Jogos, Filmes, Séries e Animes** para um grupo de amigos (o canal de humor "Literalmente Nós") acompanhar o que vão jogar e assistir nas férias. Cada pessoa tem a sua própria lista, marca status (Quero / Jogando / Zerei), dá notas, comenta, e tem um **perfil personalizável estilo Steam** (nível, XP, badges, vitrine, tema próprio). É um app fechado entre amigos, sem autenticação por senha.

## Stack

- **Front:** React 18 + Vite + Tailwind CSS (JavaScript, não TypeScript).
- **Backend/tempo real:** Supabase (Postgres + Realtime + Storage).
- **APIs de catálogo:**
  - **RAWG** (jogos) — `VITE_RAWG_KEY`
  - **TMDB** (filmes e séries) — `VITE_TMDB_KEY`
  - **AniList** (animes, GraphQL, sem chave) como fonte primária; **Jikan/MyAnimeList** como fallback.
- **Hospedagem:** Vercel. Tudo em planos gratuitos.
- As chaves ficam em `.env` (fora do git). Sem Supabase configurado, o app roda em "modo local" (localStorage).

## Identidade visual

Estética "papel + tinta" (base clara estilo caderno) **com acentos de cor** e um toque feito à mão (sombra "sketch" deslocada, sublinhado rabiscado). Fontes: **Fredoka** (display) + **Nunito** (corpo). Cada categoria e status tem cor fixa (jogos=roxo, filmes=azul, séries=verde, animes=rosa; quero=amarelo, jogando=azul, zerei=verde).

### Tema global por usuário (importante)
Cada perfil tem um **tema** (`{ bg, panel, accent, text }`) que é aplicado ao **site inteiro** via CSS custom properties no `:root` (ver `src/data/themes.js` → `applyThemeToRoot`). As cores de superfície do Tailwind (`paper`, `panel`, `ink`, `ink-soft`, `ink-faint`, `text`, `accent`) são mapeadas para essas variáveis em `tailwind.config.js`, então todo o app muda de cor conforme o tema do usuário logado. Quando você abre o perfil de **outra** pessoa (modal resumo ou página), aquele componente usa o tema **dela** (inline, via `themeVars`), mas o site continua no seu.

## Modelo de dados (Supabase)

- **profiles** — `id, display_name, avatar_url, cor, bio, created_at` e colunas sociais/perfil: `banner_url, humor, theme (jsonb), favorite_item_id, tagline, tags (jsonb), avatar_shape, pinned (jsonb), profile_bg, featured_item_id`.
- **items** — catálogo compartilhado. `id, category ('jogos'|'filmes'|'series'|'animes'), source ('rawg'|'tmdb'|'anilist'|'jikan'), external_id, title, year, image, meta (jsonb), added_by, created_at`. Único por `(category, source, external_id)`.
- **item_status** — status POR PESSOA. `item_id, profile_id, status ('quero'|'consumindo'|'concluido'), nota (0–10), coop (bool)`. Único por `(item_id, profile_id)`.
- **comments** — comentários por item. `item_id, profile_id, texto, created_at`.
- **activities** — feed. `profile_id, item_id, tipo ('add'|'status'|'comment'), data (jsonb), created_at`.
- **Storage:** bucket público `avatars` guarda avatares, banners e fundos (aceita GIF, até 8MB).
- **RLS + GRANTS:** policies abertas (`using(true)`) **e** `GRANT` para o papel `anon` (projetos novos do Supabase exigem o grant explícito, senão dá erro `42501`). SQLs versionados: `supabase_schema.sql`, `supabase_migration_social.sql`, `supabase_migration_perfil2.sql`, `supabase_fix_grants.sql`.

> Observação de arquitetura: a lista é um **catálogo compartilhado** (um item por obra) + **status individual**. "Minha Lista" mostra só os itens em que o usuário tem status. Dá pra ver a lista dos outros pela aba Galera / página de perfil. Status/nota/comentário disparam atualização via Supabase Realtime (com re-sync a cada 15s de segurança).

## Estrutura de arquivos (src/)

```
App.jsx                      # raiz: login (JoinScreen) vs app (CatalogScreen); aplica tema global
main.jsx, index.css          # entrypoint + estilos base (CSS vars do tema, classes ln-*)
lib/
  supabase.js                # cliente Supabase + flag supabaseReady (modo local)
  catalog.js                 # busca/explorar/detalhes normalizados (RAWG/TMDB/AniList+Jikan)
  upload.js                  # upload de imagem p/ Storage (GIF ok, 8MB) ou dataURL no modo local
hooks/
  useProfile.js              # perfil ativo: createProfile, selectProfile (login Opção A), updateProfile, signOut
  useCatalog.js              # estado central: items/statuses/profiles/comments/activities + realtime + ações
data/
  constants.js               # CATEGORIES e STATUS (id/label/emoji/color)
  filters.js                 # gêneros/plataformas/ordenação por categoria (p/ Explorar)
  assets.js                  # imagens em public/ (bonecos da galera, mascotes) + presets de avatar/cor
  themes.js                  # THEME_PRESETS, resolveTheme, themeVars, applyThemeToRoot, HUMORES, TAG_SUGESTOES, AVATAR_SHAPES
  achievements.js            # computeProfileStats (XP/nível derivados) + BADGES + evaluateBadge
components/
  Avatar.jsx, Decor.jsx      # avatar e decoração de fundo (bonecos/mascotes)
  PosterCard.jsx             # card de pôster (Explorar/busca)
  ItemCard.jsx               # card de item na lista (status, nota, coop, quem acompanha)
  DetailsModal.jsx           # detalhes de um item + comentários + marcar status
  ProfileSummary.jsx         # modal "resumo" do perfil (tema da pessoa) → abre a página completa
  ProfileModal.jsx           # editor de perfil em ABAS (Identidade / Aparência / Destaques)
  GaleraGrid.jsx             # grade de todos os perfis (prévia do tema + nível de cada um)
  Feed.jsx                   # feed de atividades
screens/
  JoinScreen.jsx             # entrada: ESCOLHER perfil existente (Opção A) ou criar novo
  CatalogScreen.jsx          # tela principal: views Lista/Explorar/Galera/Feed + orquestra modais
  ExploreScreen.jsx          # explorar populares com filtros + busca + "carregar mais"
  ProfilePage.jsx            # página de perfil completa estilo Steam (3 camadas)
```

> Nota: `SearchModal` foi removido — a busca por nome foi incorporada ao Explorar.

## Funcionalidades já implementadas

- **4 views:** 📋 Lista (só os meus itens, por categoria e filtro de status) · 🧭 Explorar (populares das APIs com filtros de gênero/plataforma/ordenação + busca por nome + paginação) · 👥 Galera (todos os perfis) · 📣 Feed (atividades em tempo real).
- **Item:** capa, metadados, status (📌 Quero / 🎮 Jogando / 🏆 Zerei), nota 0–10, flag co-op (jogos), avatares de quem mais acompanha. Modal de detalhes com sinopse/elenco/plataformas + comentários.
- **Login (Opção A):** escolhe o perfil existente na lista (evita duplicar conta); criar novo bloqueia nome repetido. Sem senha.
- **Perfil personalizável estilo Steam — 3 camadas:**
  1. **Banner** (faixa do topo que emoldura o avatar) — `banner_url`.
  2. **Fundo da página** (`profile_bg`) — arte que preenche a página inteira atrás do conteúdo (com escurecimento), tipo o plano de fundo da Steam.
  3. **Em destaque** (`featured_item_id`) — card de conteúdo no corpo (tipo "Jogo favorito"), não é fundo.
  - Mais: avatar (upload/boneco preset, formato redondo/círculo/quadrado), humor (emoji), bio, lema, **tags/gêneros**, **vitrine de favoritos por categoria (até 5 por categoria)**, **tema** (7 presets + cores livres) que pinta o site todo.
- **Progressão:** nível/XP e **11 badges com tiers**, tudo **derivado** dos dados (status/comentários) em `achievements.js` — nada gravado extra no banco. Mostra nível no avatar, barra de XP, grid de insígnias e top gêneros.
- **Editor de perfil em abas:** Identidade / Aparência / Destaques.

## Convenções e regras

- Componentes funcionais + hooks. Sem TypeScript.
- Classes utilitárias próprias em `index.css`: `ln-bg, ln-card, ln-card-2, ln-btn-primary, ln-btn-dark, ln-btn-ghost, ln-input, ln-select, ln-underline, ln-cutout`. Cores de superfície via Tailwind (`bg-paper`, `border-ink`, `text-ink-soft`, `text-accent`, etc.) que seguem o tema.
- **Avatares sobrepostos ao banner** devem usar **posicionamento absoluto** (margem negativa em flex com `items-end` NÃO funciona — já causou bug).
- Ao adicionar item, usar **upsert com ignoreDuplicates** (não INSERT puro) para evitar erro 409 na constraint única.
- Toda imagem nova (avatar/banner/fundo) passa por `uploadImage` (valida tipo e tamanho; GIF ok).
- Ações que mudam dados devem funcionar tanto no modo Supabase quanto no **modo local** (fallback em `useCatalog`/`useProfile`).
- Mudanças de schema: escreva um arquivo `supabase_*.sql` idempotente e lembre que o usuário precisa rodá-lo no SQL Editor; e que colunas/tabelas novas precisam de **GRANT** para `anon`.

## Fluxo de trabalho esperado

1. Rode `npm install`, depois `npm run dev` (dev) ou `npm run build` (validação).
2. Ao mexer em perfil/social, verifique `useCatalog.js`, `useProfile.js`, `CatalogScreen.jsx`, `ProfilePage.jsx`, `ProfileModal.jsx`, `themes.js`, `achievements.js`.
3. Depois de alterar, **rode `npm run build`** para pegar erros; se mexeu em imports/uso de funções, confirme que estão importadas (um `themeVars is not defined` já passou por build e quebrou em runtime).
4. Commits em português, curtos e descritivos; push para a branch `main` (repo: `Guilherme-CunhaRdl/Projeto-Ferias-LN`).

## Estado atual

App funcional e deployado na Vercel, com Supabase configurado (tabelas, realtime, storage, grants). Perfis reais no banco: a galera do canal. Features de lista, explorar, social (comentários/feed), e perfil estilo Steam estão prontas.

## Como pedir mudanças (exemplos)

- "Adicione uma aba de estatísticas do grupo (quem mais zerou no verão)."
- "Crie um ranking de nível entre a galera."
- "Permita reordenar a vitrine de favoritos arrastando."
- "Adicione um PIN opcional no login para proteger o perfil."
