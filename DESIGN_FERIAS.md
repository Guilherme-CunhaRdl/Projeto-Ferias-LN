# ✏️ Férias LN — Design (estilo "caderno de rabiscos")

Documento da identidade visual do **Férias LN** — o marcador multiplayer de jogos, filmes, séries e animes da galera. O estilo é **preto no papel**, feito à mão, tosco de propósito, combinando com os novos bonecos rabiscados dos membros.

> O `DESIGN.md` (sem sufixo) descreve o projeto irmão **Bingo LN** e sua estética antiga (preto + vermelho, GTA). O Férias LN seguiu por outro caminho visual, documentado aqui.

---

## 1. A virada de estilo

Saiu o visual "capa do The Game Awards" (preto + vermelho + Archivo Black). Entrou o visual **caderno de desenho**: fundo de papel off-white com grade levinha, tudo contornado a "caneta preta", cantos tortos, sombras de marcador e letra manuscrita.

A troca veio dos **novos bonecos** dos membros: desenhos infantis em **linha preta sobre fundo branco**, com o nome escrito à mão. O site inteiro passou a imitar a mesma folha onde esses bonecos foram rabiscados.

**Regra geral:** preto e branco, sem cor. Nada de vermelho.

---

## 2. A galera (8 membros)

Rian, Klayver, Edivan, Guilherme, Breno, Thuany, **Eduardo (Dudu)** e **Victor** — os dois últimos são novos. Cada um tem um boneco rabiscado próprio em `public/*Novo.webp`.

| Membro | Arquivo |
|---|---|
| Rian | `RianNovo.webp` |
| Klayver | `KlayverNovo.webp` |
| Edivan | `EdivanNovo.webp` |
| Guilherme | `GuilhermeNovo.webp` |
| Breno | `BrenoNovo.webp` |
| Thuany | `ThuanyNovo.webp` |
| Eduardo (Dudu) | `DuduNovo.webp` |
| Victor | `VictorNovo.webp` |

Esses bonecos são os avatares-preset do perfil e a decoração dos cantos no login.

---

## 3. Identidade visual

A base é **papel + tinta** (preto & branco), mas com **acentos de cor** usados com intenção: cada categoria e cada status tem a sua cor, pra dar vida e facilitar a leitura rápida. Mantém o toque "feito à mão" (sublinhado rabiscado, sombra sketch, bonecos impressos), sem exagero.

### 3.1 Paleta

Definida no `tailwind.config.js`:

| Nome | Cor | Uso |
|---|---|---|
| `paper` / `paper-2` / `paper-3` | `#f7f4ec` … | Fundo e cards (tons de papel) |
| `ink` | `#141210` | Tinta (texto, bordas) |
| `ink-soft` / `ink-faint` | `#4a443d` / `#8a8276` | Textos secundários |
| `accent` | `#e8482b` | Destaque principal (botões de ação) |
| `jogos` / `filmes` / `series` / `animes` | roxo / azul / verde / rosa | Cor de cada categoria |
| `quero` / `jogando` / `zerei` | amarelo / azul / verde | Cor de cada status |

As cores de categoria/status aparecem nos selos dos cards, nas abas ativas e nas estatísticas do perfil.

### 3.2 Tipografia

Carregadas do Google Fonts no `index.html`:

- **Fredoka** (`font-display`) — títulos, botões, números. Arredondada, com personalidade, mas legível.
- **Nunito** (`font-body`) — todo o texto corrido. Limpa e confortável.

### 3.3 Efeitos

- **Cantos arredondados** + contorno de caneta (`border-2 border-ink`) em cards, botões e inputs.
- **Sombra sketch** (`shadow-sketch` / `shadow-sketch-sm`) — sombra dura e deslocada; no hover o elemento "afunda".
- **Sublinhado rabiscado** (`.ln-underline`) — SVG de risco tremido (na cor de destaque) embaixo dos títulos.
- **`animate-pop` / `animate-fade-up`** — entradas suaves de cards e modais.
- **`animate-shake`** — ênfase/erros.
- **Fundo de caderno** (`.ln-bg`) — papel com grade bem sutil.
- **`.ln-cutout`** — `mix-blend-mode: multiply`, pros bonecos (linha preta no branco) "imprimirem" no papel.

---

## 4. Telas

### 4.1 Login (`JoinScreen`)
Macaco + logo LN + título "FÉRIAS LN" sublinhado + formulário (foto, boneco, cor de destaque, nome, bio). Bonecos da galera grandes nos cantos; mascotes de jogos apagados no fundo.

### 4.2 App (`CatalogScreen`)
Duas **views** alternadas no topo:

- **📋 Minha Lista** — a lista compartilhada da galera, com abas de categoria (contador por aba) e filtros (Todos / ⭐ Meus / 📌 Quero / 🎮 Jogando / 🏆 Zerei). Cada `ItemCard` tem capa, selo de categoria, selo de status (com nota), co-op nos jogos e os avatares de quem mais acompanha. Clicar abre os detalhes.
- **🧭 Explorar** (`ExploreScreen`) — descobre populares de cada categoria **sem buscar por nome**, com **filtros**: ordenação, gêneros (pílulas) e plataforma (nos jogos). Também tem busca por nome e "Carregar mais" (paginação). Usa o `PosterCard`.

### 4.3 Modais
- **Detalhes** (`DetailsModal`) — capa grande, sinopse completa, gêneros, nota e metadados específicos (plataformas/dev nos jogos; elenco/duração nos filmes; temporadas/eps nas séries; estúdio/eps nos animes). Dá pra adicionar e marcar status ali mesmo. Dados vindos de `detailsByCategory` no `catalog.js`.
- **Resumo do perfil** (`ProfileSummary`) — modal leve com avatar, nível, mini-stats e badges; botão "ver perfil completo".
- **Editor** (`ProfileModal`) — em **abas**: Identidade / Aparência / Destaques.

### 4.4 Página de perfil (`ProfilePage`) — modelo Steam (3 camadas)
Inspirada no perfil da Steam, com três camadas visuais **distintas**:

1. **Banner** (topo) — faixa estreita que emoldura o avatar. Vem de `banner_url`.
2. **Fundo da página** (`profile_bg`) — arte decorativa que preenche a página inteira atrás do conteúdo (como o tema de capivaras da Steam). Recebe um escurecimento pra manter a leitura. Se não houver, usa a cor do tema.
3. **Em destaque** (`featured_item_id`) — um **card de conteúdo** no corpo (capa + nome + nota + nº de insígnias), igual o "Jogo favorito" da Steam. **Não** é fundo nem banner.

Demais seções: nível/XP, insígnias (badges), **vitrine por categoria** (até 5 favoritos por categoria — 🎮/🎬/📺/🌸), top gêneros e a lista por status. Tudo pintado com o **tema da pessoa**.

---

## 5. Princípios

1. **Papel + tinta com acentos de cor** — P&B de base, cor onde ajuda (categoria/status/ação).
2. **Toque feito à mão** sem exagero — sublinhado rabiscado, sombra sketch.
3. **A galera é protagonista** — os bonecos dão o tom.
4. **Descobrir é fácil** — a aba Explorar puxa populares com filtros; clicar mostra tudo.
5. **Mobile primeiro** — grades empilham, botões compactam.
6. **Zoeira acima de perfeição** — o tosco é a graça.

---

## 6. Stack

- React + Vite + Tailwind CSS
- Supabase (Postgres + Realtime + Storage)
- Vercel — tudo no plano gratuito.

Feito pro canal **Literalmente Nós** 🐒
