# 🐒 Férias LN

Marcador multiplayer de **Jogos, Filmes, Séries e Animes** pra galera do Literalmente Nós acompanhar nas férias. Busca em APIs (capa + infos), marca o que cada um quer jogar/assistir, o que tá consumindo e o que já concluiu — tudo compartilhado em tempo real. Com perfil personalizável (foto, cor, bio e estatísticas).

Mesma identidade visual do Bingo LN: preto + vermelho, Archivo Black, estética meme.

---

## Stack

- React + Vite + Tailwind CSS
- Supabase (Postgres + Realtime + Storage) — multiplayer e upload de avatar
- APIs de catálogo: **RAWG** (jogos), **TMDB** (filmes/séries), **Jikan/MyAnimeList** (animes)
- Deploy na Vercel (plano gratuito)

---

## Rodar localmente

```bash
npm install
npm run dev
```

Abre em `http://localhost:5173`.

> Sem configurar o Supabase o app roda em **modo local** (salva no navegador, sem multiplayer). As buscas por API já funcionam, pois as chaves de RAWG e TMDB já estão no `.env`.

---

## Configurar o multiplayer (Supabase)

1. Cria um projeto grátis em [supabase.com](https://supabase.com).
2. No painel, vai em **SQL Editor** → cola e roda o conteúdo de [`supabase_schema.sql`](./supabase_schema.sql). Isso cria as tabelas (`profiles`, `items`, `item_status`), liga o Realtime, as policies e o bucket de avatares.
3. Em **Project Settings → API**, copia:
   - **Project URL** → `VITE_SUPABASE_URL`
   - **anon public key** → `VITE_SUPABASE_ANON_KEY`
4. Cola no arquivo `.env` (já existe na raiz):

```env
VITE_SUPABASE_URL=https://seu-projeto.supabase.co
VITE_SUPABASE_ANON_KEY=sua-anon-key
VITE_RAWG_KEY=df50dfb11ab24f148a8595eb2ecd5939
VITE_TMDB_KEY=4847983a1e4f5e74c1f9ecb08aae03b7
```

5. Reinicia o `npm run dev`. O header vai mostrar **🟢 tempo real**.

> **Storage dos avatares:** o script já tenta criar o bucket público `avatars`. Se der erro de permissão, cria manualmente em **Storage → New bucket → `avatars` (public)**.

---

## Deploy na Vercel

1. Sobe o repositório pro GitHub.
2. Importa na Vercel → framework **Vite** (detecta sozinho).
3. Em **Environment Variables**, adiciona as 4 variáveis `VITE_*` acima.
4. Deploy. Pronto.

---

## Como funciona

| Conceito | Compartilhado? |
|---|---|
| Lista de itens (jogos/filmes/séries/animes) | ✅ todos veem |
| Status de cada item (quero/consumindo/concluído) | 👤 por pessoa |
| Nota (0–10) e flag co-op (jogos) | 👤 por pessoa |
| Perfil (foto, cor, bio, stats) | ✅ visível pra todos |

- **+ Adicionar** → busca na API da aba atual → clica no resultado pra entrar na lista.
- Cada card tem os 3 botões de status, nota e (nos jogos) co-op.
- Os avatares no canto do card mostram **quem mais** está acompanhando aquele item.
- O botão do avatar (canto superior) abre o perfil com as estatísticas.

---

## Estrutura

```
src/
  lib/
    supabase.js     # cliente Supabase (+ detecção de modo local)
    catalog.js      # busca normalizada em RAWG / TMDB / Jikan
    upload.js       # upload de avatar (Storage ou data URL local)
  hooks/
    useProfile.js   # perfil ativo (persistido)
    useCatalog.js   # itens + status + realtime (fallback local)
  data/
    assets.js       # imagens e presets de avatar/cor
    constants.js    # categorias e status
  components/       # Avatar, Decor, ItemCard, SearchModal, ProfileModal
  screens/          # JoinScreen (login) e CatalogScreen (app)
supabase_schema.sql # schema pra rodar no Supabase
```

Feito pro canal **Literalmente Nós** 🐒
