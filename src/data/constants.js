export const CATEGORIES = [
  { id: 'jogos', label: 'Jogos', emoji: '🎮', color: '#7c4dff' },
  { id: 'filmes', label: 'Filmes', emoji: '🎬', color: '#2bb3e8' },
  { id: 'series', label: 'Séries', emoji: '📺', color: '#18b566' },
  { id: 'animes', label: 'Animes', emoji: '🌸', color: '#ff5c8a' },
]

// Os `id` são fixos (preservam dados salvos); só rótulos/cores mudam.
export const STATUS = [
  { id: 'quero', label: 'Quero', emoji: '📌', color: '#f0a500' },
  { id: 'consumindo', label: 'Jogando', emoji: '🎮', color: '#2bb3e8' },
  { id: 'concluido', label: 'Zerei', emoji: '🏆', color: '#18b566' },
]

export const statusById = Object.fromEntries(STATUS.map((s) => [s.id, s]))
export const categoryById = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]))
