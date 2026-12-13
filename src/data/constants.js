export const CATEGORIES = [
  { id: 'jogos', label: 'Jogos', emoji: '🎮' },
  { id: 'filmes', label: 'Filmes', emoji: '🎬' },
  { id: 'series', label: 'Séries', emoji: '📺' },
  { id: 'animes', label: 'Animes', emoji: '🌸' },
]

// Os `id` são fixos (preservam dados salvos); só os rótulos mudam.
export const STATUS = [
  { id: 'quero', label: 'Quero', emoji: '📌' },
  { id: 'consumindo', label: 'Jogando', emoji: '🎮' },
  { id: 'concluido', label: 'Zerei', emoji: '🏆' },
]

export const statusById = Object.fromEntries(STATUS.map((s) => [s.id, s]))
export const categoryById = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]))
