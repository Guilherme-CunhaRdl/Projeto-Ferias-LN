# 🎨 Bingo LN — Contexto e Design

Documento que explica **o que é o Literalmente Nós**, o projeto **Bingo LN** e **como o design do site foi construído** (cores, tipografia, componentes, imagens e decisões de layout).

---

## 1. O que é o Literalmente Nós (LN)

**Literalmente Nós** é um canal de humor/zoeira entre amigos. A estética é intencionalmente caseira e "meme": desenhos feitos à mão, recortes toscos, macacos de smoking, personagens de jogos colados na tela e tipografia pixelada estilo GTA. Nada é polido demais — a graça está no escracho.

**A galera (os "protagonistas"):** Rian, Klayver, Edivan, Guilherme, Breno e Thuany. Cada um tem um "boneco" próprio no estilo capa de jogo (GTA, Zelda, etc.).

**Mascotes recorrentes:** um macaco deitado (o ícone que o canal sempre usa) e personagens de jogos que aparecem nos vídeos (Cuphead, Peak, Pico, Lego Batman, o "Nerd").

---

## 2. O que é o Bingo LN

Um **site de Bingo multiplayer em tempo real** para a galera jogar junto enquanto assiste ao **The Game Awards** ao vivo. Em vez de números, os quadrados são **acontecimentos do evento** no estilo zoeira (ex: "Anúncio de GTA 6", "Kojima aparece", "Alguém fala 'we are so back'").

### A noite inteira, do início ao fim

```
🔮 O PROFETA  →  🎮 O JOGO  →  🗳️ VOTAÇÃO  →  🏆 LN AWARDS  →  ✨ LN WRAPPED
```

1. **🔮 O Profeta** — antes do evento, cada um registra até 3 previsões absurdas. Qualquer um trava e começa.
2. **🎮 O Jogo** — duas cartelas em abas:
   - **Bingo TGA**: acontecimentos do The Game Awards
   - **Bingo dos Amigos**: zoeira sobre os próprios membros ("Guilherme reclama do vencedor")
   - Cada jogador tem a cartela embaralhada (única), marca o que quiser, e completa linha/coluna/diagonal pra gritar BINGO.
3. **🗳️ Votação** — o grupo vota quais previsões aconteceram e escolhe os premiados das categorias de votação.
4. **🏆 LN Awards** — cerimônia revelando categoria por categoria (automáticas + por votação).
5. **✨ LN Wrapped** — retrospectiva individual estilo Spotify Wrapped, com um título sarcástico e as estatísticas de cada um.

### O que é compartilhado entre todos
Lista de quem está na sala, progresso de cada um, quem fez bingo (e a ordem → ranking), a lista de acontecimentos, as previsões, os votos e a fase da partida.

### O que NÃO é compartilhado
A cartela de cada um é embaralhada e diferente; as marcações são individuais (os outros só veem o *progresso* e se você fez bingo).

---

## 3. Identidade visual

A regra geral: **fundo preto, destaque vermelho, tipografia forte, toques de meme**. Tudo gira em torno da sensação de "capa do The Game Awards feita pelo canal".

### 3.1 Paleta de cores

Definida no `tailwind.config.js` como cores customizadas:

| Nome | Cor | Uso |
|---|---|---|
| `ln-black` | `#000000` | Fundo principal |
| `ln-dark` | `#0a0a0a` | Barras e faixas |
| `ln-panel` | `#141414` | Cards e painéis |
| `ln-border` | `#2a2a2a` | Bordas sutis |
| `ln-red` | `#ff1e1e` | **Cor de destaque** (ações, vitórias, marcações) |
| `ln-red-dark` | `#c40000` | Hover dos botões vermelhos |
| `ln-gray` | `#9a9a9a` | Textos secundários |

A **lógica da cor**: o preto domina (sério, "premiação"), e o **vermelho** é usado com parcimônia pra chamar atenção no que importa (botão de ação, quadrado marcado, vencedor). Isso cria contraste alto e um visual de "noite de evento".

### 3.2 Tipografia

Duas fontes (carregadas do Google Fonts no `index.html`):

- **Archivo Black** (`font-display`) — títulos, logo "BINGO LN", prêmios. É pesada e condensada, dá o peso de "manchete".
- **Inter** (`font-body`) — todo o texto corrido. Limpa e legível.

### 3.3 Efeitos e animações

Definidos no Tailwind:
- **`animate-pop`** — elementos surgem com um "estouro" (escala + fade). Usado em quadrados marcados, slides do Wrapped, cards dos Awards.
- **`animate-shake`** — tremor curto (reservado pra erros/ênfase).
- **`animate-glow-pulse`** — brilho vermelho pulsante. Usado na linha vencedora do bingo.
- **`shadow-ln-glow`** — sombra vermelha difusa, dá aquele "brilho de neon" nos cards e botões principais.
- **Fundo texturizado (`.ln-bg`)** — o preto recebe dois leves brilhos radiais (um vermelho, um branco) pra não ficar chapado.
- **`.bg-radial-fade`** — véu escuro radial usado no login pra destacar o formulário sem apagar a decoração dos cantos.

---

## 4. As imagens e como são usadas

Todas ficam na pasta `public/` e são referenciadas via `src/data/assets.js`.

| Arquivo | O que é | Onde aparece |
|---|---|---|
| `LN_icon.jpg` | Logo "LN" desenhada à mão | Header, login, centro da cartela (espaço livre), favicon |
| `AO VIVO (1).png` | Macaco deitado (mascote) | Topo do login, decoração do jogo |
| `AO VIVO (2).png` | Logo do The Game Awards (branca) | Login |
| `Rian/Klayver/Edivan/Guilherme/Breno/Thuany` | Bonecos da galera (estilo GTA) | Decoração dos cantos no login |
| `CupheadCharacterPose.png`, `Peak.png`, `Pico.png`, `LegoBAtamn.webp`, `Nerd.png` | Mascotes de jogos | Decoração sutil do fundo (login e jogo) |

### Detalhe técnico importante: fundo branco das imagens
Os bonecos e mascotes são PNGs com **fundo branco**. Para que o branco "suma" no fundo preto e só o personagem apareça (imitando um recorte), usamos o CSS `mix-blend-mode: screen`. É uma aproximação — para um recorte perfeito, bastaria trocar os arquivos por PNGs com fundo transparente, sem mexer no código.

---

## 5. Estrutura visual das telas

### 5.1 Tela de Login (`JoinScreen`)
Pensada como uma **capa/pôster** do evento:
- **Centro:** macaco mascote + logo LN + logo TGA + o formulário (nome + código da sala), protegido por um véu radial escuro.
- **Cantos:** os bonecos da galera, **grandes e nítidos** (eles são os protagonistas), colados nas bordas inferiores esquerda e direita.
- **Fundo:** mascotes de jogos bem sutis e transparentes, atrás de tudo.

### 5.2 Tela de Jogo (`GameScreen`)
- **Header fixo:** logo LN + "BINGO LN / The Game Awards", e à direita os botões (código da sala, ⚙ Editar, 🏆 Prêmios, Sair).
- **Barra de status:** mostra se está conectado em tempo real ou sincronizando a cada 3s.
- **Abas:** 🎮 Bingo TGA | 🐒 Bingo dos Amigos.
- **Cartela 5x5:** quadrados em `ln-panel`; ao marcar, ficam **vermelhos** com um "X" e animação `pop`; o centro é a logo LN (espaço livre); a linha vencedora pulsa com `glow-pulse`.
- **Painel lateral:** ranking de quem fez bingo (🥇🥈🥉) + lista de jogadores com barra de progresso.
- **Fundo:** decoração sutil de mascotes de jogos.

### 5.3 Overlays e telas de fase
- **BINGO!** — overlay preto translúcido com "BINGO!" gigante em vermelho brilhante.
- **O Profeta** — campo de previsões + mural do grupo.
- **Votação** — botões sim/não por previsão e escolha de premiados.
- **LN Awards** — grade de cards revelados um a um, com emoji, categoria e vencedor.
- **LN Wrapped** — modal em slides (barra de progresso no topo), estilo story do Spotify.

---

## 6. Princípios de design (resumo)

1. **Preto + vermelho**, sempre. Vermelho só no que merece atenção.
2. **Tipografia pesada** (Archivo Black) nos títulos dá o tom de "premiação".
3. **A galera é protagonista** — os bonecos têm destaque; os mascotes de jogos são enfeite de fundo.
4. **Animações curtas** (pop, glow) dão vida sem poluir.
5. **Mobile primeiro na prática** — tudo empilha e encolhe no celular (grades viram 1 coluna, botões compactam).
6. **Zoeira acima de perfeição** — recortes toscos e desenhos à mão são proposital; é a cara do canal.

---

## 7. Stack (para referência)

- **Front:** React + Vite + Tailwind CSS
- **Backend/tempo real:** Supabase (Postgres + Realtime)
- **Hospedagem:** Vercel
- Tudo no **plano gratuito**.

---

Feito para o canal **Literalmente Nós** 🐒 — #SEI LA, o maior clássico gaymer.
