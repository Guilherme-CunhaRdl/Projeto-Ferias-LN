// Sistema de progressão (XP/Nível) e conquistas (badges), tudo DERIVADO dos
// dados que já existem (status, comentários). Nada é gravado no banco.

import { CATEGORIES } from './constants'

// ---------- XP & NÍVEL ----------
const XP = {
  add: 5, // ter o item na lista
  consumindo: 10, // está jogando/assistindo
  concluido: 25, // zerou
  nota: 5, // deu nota
  coop: 5, // marcou co-op
  comment: 5, // cada comentário
}

// Estatísticas base de um perfil a partir das tabelas.
export function computeProfileStats(profileId, { statuses, comments, items }) {
  const myStatus = statuses.filter((s) => s.profile_id === profileId)
  const myComments = comments.filter((c) => c.profile_id === profileId)
  const itemById = Object.fromEntries(items.map((i) => [i.id, i]))

  const porStatus = { quero: 0, consumindo: 0, concluido: 0 }
  const concluidoPorCat = {}
  const naListaPorCat = {}
  let notas = 0
  let coops = 0
  const generosCount = {}

  for (const s of myStatus) {
    porStatus[s.status] = (porStatus[s.status] || 0) + 1
    const it = itemById[s.item_id]
    if (it) {
      naListaPorCat[it.category] = (naListaPorCat[it.category] || 0) + 1
      if (s.status === 'concluido') {
        concluidoPorCat[it.category] = (concluidoPorCat[it.category] || 0) + 1
        for (const g of it.meta?.generos || []) generosCount[g] = (generosCount[g] || 0) + 1
      }
    }
    if (s.nota != null) notas++
    if (s.coop) coops++
  }

  const totalItens = myStatus.length
  const zerados = porStatus.concluido || 0
  const categoriasComItem = Object.keys(naListaPorCat).length

  // XP total
  const xp =
    totalItens * XP.add +
    (porStatus.consumindo || 0) * XP.consumindo +
    zerados * XP.concluido +
    notas * XP.nota +
    coops * XP.coop +
    myComments.length * XP.comment

  const topGeneros = Object.entries(generosCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([nome, n]) => ({ nome, n }))

  return {
    totalItens,
    zerados,
    porStatus,
    concluidoPorCat,
    naListaPorCat,
    notas,
    coops,
    comentarios: myComments.length,
    categoriasComItem,
    topGeneros,
    xp,
    ...levelFromXp(xp),
  }
}

// Curva de nível: XP necessário cresce suave. nível N exige N*100 XP acumulado...
// usamos uma curva quadrática leve pra não inflar rápido.
export function levelFromXp(xp) {
  let level = 1
  let need = 100
  let acc = 0
  while (xp >= acc + need) {
    acc += need
    level++
    need = 100 + (level - 1) * 40 // cada nível custa um pouco mais
  }
  const intoLevel = xp - acc
  return {
    level,
    xpIntoLevel: intoLevel,
    xpForNext: need,
    progress: Math.min(1, intoLevel / need),
  }
}

// ---------- BADGES / CONQUISTAS ----------
// Cada badge tem tiers opcionais. `value(stats)` devolve o número atual;
// `tiers` são os limiares. Mostra o maior tier alcançado + progresso pro próximo.

export const BADGES = [
  {
    id: 'primeiro',
    emoji: '🌞',
    nome: 'Começou o verão',
    desc: 'Adicionar o primeiro item à lista.',
    value: (s) => s.totalItens,
    tiers: [1],
  },
  {
    id: 'finalizador',
    emoji: '🏆',
    nome: 'Finalizador',
    desc: 'Zerar jogos/filmes/séries/animes.',
    value: (s) => s.zerados,
    tiers: [5, 25, 50, 100],
  },
  {
    id: 'colecionador',
    emoji: '📚',
    nome: 'Colecionador',
    desc: 'Ter muitos itens na lista.',
    value: (s) => s.totalItens,
    tiers: [10, 50, 100],
  },
  {
    id: 'critico',
    emoji: '⭐',
    nome: 'Crítico',
    desc: 'Dar nota em vários itens.',
    value: (s) => s.notas,
    tiers: [5, 20, 50],
  },
  {
    id: 'tagarela',
    emoji: '💬',
    nome: 'Tagarela',
    desc: 'Comentar na galera.',
    value: (s) => s.comentarios,
    tiers: [1, 10, 50],
  },
  {
    id: 'coop',
    emoji: '🤝',
    nome: 'Parça de co-op',
    desc: 'Marcar jogos como co-op/em grupo.',
    value: (s) => s.coops,
    tiers: [3, 10],
  },
  {
    id: 'ecletico',
    emoji: '🌈',
    nome: 'Eclético',
    desc: 'Ter item nas 4 categorias.',
    value: (s) => s.categoriasComItem,
    tiers: [4],
  },
  {
    id: 'gamer',
    emoji: '🎮',
    nome: 'Gamer',
    desc: 'Zerar jogos.',
    value: (s) => s.concluidoPorCat.jogos || 0,
    tiers: [5, 20],
  },
  {
    id: 'cinefilo',
    emoji: '🎬',
    nome: 'Cinéfilo',
    desc: 'Assistir filmes.',
    value: (s) => s.concluidoPorCat.filmes || 0,
    tiers: [5, 20],
  },
  {
    id: 'maratonista',
    emoji: '📺',
    nome: 'Maratonista',
    desc: 'Terminar séries.',
    value: (s) => s.concluidoPorCat.series || 0,
    tiers: [5, 20],
  },
  {
    id: 'otaku',
    emoji: '🌸',
    nome: 'Otaku',
    desc: 'Terminar animes.',
    value: (s) => s.concluidoPorCat.animes || 0,
    tiers: [5, 20],
  },
]

// Avalia uma badge contra as stats: retorna tier atual, próximo alvo e progresso.
export function evaluateBadge(badge, stats) {
  const v = badge.value(stats)
  let tierIndex = -1
  for (let i = 0; i < badge.tiers.length; i++) if (v >= badge.tiers[i]) tierIndex = i
  const unlocked = tierIndex >= 0
  const currentTier = tierIndex + 1 // 1-based (0 = bloqueada)
  const maxTier = badge.tiers.length
  const next = tierIndex + 1 < maxTier ? badge.tiers[tierIndex + 1] : null
  const prev = tierIndex >= 0 ? badge.tiers[tierIndex] : 0
  const progress = next ? Math.min(1, (v - prev) / (next - prev)) : 1
  return { value: v, unlocked, currentTier, maxTier, next, progress }
}

export const CATEGORY_LIST = CATEGORIES
