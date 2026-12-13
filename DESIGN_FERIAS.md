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

### 3.1 Paleta (preto & branco "papel")

Definida no `tailwind.config.js`:

| Nome | Cor | Uso |
|---|---|---|
| `paper` | `#f5f1e8` | Fundo (papel off-white) |
| `paper-2` | `#ece6d8` | Cards/faixas, um tom mais escuro |
| `ink` | `#111111` | Tinta principal (traços, texto, bordas) |
| `ink-soft` | `#444444` | Texto secundário |
| `ink-faint` | `#8a8378` | Texto apagado (ano, dicas) |

A "cor de destaque" do perfil virou **cor do traço**: só tons de grafite/preto (`corPresets`), porque a estética não tem cor.

### 3.2 Tipografia (manuscrita)

Carregadas do Google Fonts no `index.html`:

- **Patrick Hand** (`font-display`) — títulos, nomes, números. Letra de forma feita à mão.
- **Caveat** (`font-hand`) — rótulos, dicas, textos de apoio. Letra cursiva solta.
- **Inter** (`font-body`) — textos longos/inputs, pela legibilidade.

### 3.3 Efeitos "feito à mão"

- **Cantos tortos** — `border-radius` assimétrico (`255px 15px 225px 15px / …`) deixa todo card/botão/avatar com aquele contorno de desenho a mão livre.
- **Sombra de marcador** (`shadow-sketch` / `shadow-sketch-sm`) — sombra dura, deslocada, sem blur, como caneta pressionada. No hover o elemento "afunda" (translada e perde a sombra).
- **Sublinhado rabiscado** (`.ln-underline`) — um SVG de risco tremido embaixo dos títulos.
- **`animate-pop`** — surge com escala + leve rotação (quadrados, cards).
- **`animate-shake`** — tremor com rotação, pra erros.
- **`animate-wiggle`** — tremidinha contínua estilo desenho quadro a quadro (reservado pra ênfase).
- **Fundo de caderno** (`.ln-bg`) — papel off-white com grade quadriculada sutil.
- **`.ln-cutout`** — `mix-blend-mode: multiply`. Como os PNGs/bonecos já são **linha preta no branco**, o multiply "imprime" o traço no papel e some com o branco (o oposto do `screen` que o Bingo usava).

> Técnica invertida em relação ao Bingo: lá os personagens eram coloridos em fundo branco e usavam `screen` sobre o preto. Aqui são traço preto em branco, então usamos `multiply` sobre o papel.

### 3.4 Imagens em tons de cinza

As capas vindas das APIs (coloridas) recebem `grayscale` pra não brigar com o preto e branco — ficam como "fotos xerocadas" coladas no caderno.

---

## 4. Telas

### 4.1 Login (`JoinScreen`)
Capa de caderno: macaco + logo LN + título "FÉRIAS LN" sublinhado à mão + formulário (foto, boneco, cor do traço, nome, bio) dentro de um card de cantos tortos. Os bonecos da galera ficam grandes nos cantos inferiores; mascotes de jogos bem apagados no fundo.

### 4.2 App (`CatalogScreen`)
- **Header:** logo + "FÉRIAS LN", status (📓 local / 🟢 tempo real), botão **+ Adicionar** e o botão de perfil (avatar + nome).
- **Abas:** 🎮 Jogos · 🎬 Filmes · 📺 Séries · 🌸 Animes, com contador.
- **Filtros:** Todos / ⭐ Meus / 📌 Quero / 🎮 Jogando / 🏆 Zerei.
- **Grade de cards** (`ItemCard`): capa em cinza, selo de status (caixinha de papel), nota, flag co-op (jogos) e os avatares de quem mais acompanha.

### 4.3 Modais
- **Busca** (`SearchModal`): campo + grade de resultados da API, cada um com "+ add".
- **Perfil** (`ProfileModal`): preview + estatísticas (quanto concluiu por categoria e por status) + edição.

---

## 5. Princípios

1. **Preto no papel, sempre.** Zero cor.
2. **Tudo torto de propósito** — cantos irregulares, sombra de marcador, letra à mão.
3. **A galera é protagonista** — os bonecos rabiscados mandam no tom.
4. **Capas em cinza** pra não quebrar o P&B.
5. **Mobile primeiro** — grades empilham, botões compactam.
6. **Zoeira acima de perfeição** — o tosco é a graça.

---

## 6. Stack

- React + Vite + Tailwind CSS
- Supabase (Postgres + Realtime + Storage)
- Vercel — tudo no plano gratuito.

Feito pro canal **Literalmente Nós** 🐒
