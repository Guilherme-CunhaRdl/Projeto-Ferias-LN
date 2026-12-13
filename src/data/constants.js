export const CATEGORIES = [
  { id: 'jogos', label: 'Jogos', emoji: '🎮' },
  { id: 'filmes', label: 'Filmes', emoji: '🎬' },
  { id: 'series', label: 'Séries', emoji: '📺' },
  { id: 'animes', label: 'Animes', emoji: '🌸' },
]

export const STATUS = [
  { id: 'quero', label: 'Quero', emoji: '📌', color: '#9a9a9a' },
  { id: 'consumindo', label: 'Consumindo', emoji: '▶️', color: '#ffd400' },
  { id: 'concluido', label: 'Concluído', emoji: '✅', color: '#3ddc84' },
]

export const statusById = Object.fromEntries(STATUS.map((s) => [s.id, s]))
export const categoryById = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]))
