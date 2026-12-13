// Temas de perfil. Cada tema define 4 cores que "viajam" com a pessoa:
// bg (fundo), panel (cards), accent (destaque) e text (texto principal).
// Quando você abre o perfil de alguém, o modal usa o tema DELA.

export const THEME_PRESETS = [
  { id: 'papel', nome: 'Papel (padrão)', bg: '#f7f4ec', panel: '#ffffff', accent: '#e8482b', text: '#141210' },
  { id: 'sangue', nome: 'Preto & Vermelho', bg: '#0e0e0e', panel: '#1a1414', accent: '#ff1e1e', text: '#f5f5f5' },
  { id: 'meia-noite', nome: 'Meia-noite', bg: '#0c1222', panel: '#161f38', accent: '#4f8cff', text: '#eaf0ff' },
  { id: 'floresta', nome: 'Floresta', bg: '#0f1a12', panel: '#17271b', accent: '#2fdd77', text: '#eafff0' },
  { id: 'vaporwave', nome: 'Vaporwave', bg: '#1a0f2b', panel: '#271641', accent: '#ff5cc8', text: '#fbeaff' },
  { id: 'dourado', nome: 'Café & Ouro', bg: '#1c160e', panel: '#2a2114', accent: '#f0a500', text: '#fff6e6' },
  { id: 'gelo', nome: 'Gelo', bg: '#eef5f8', panel: '#ffffff', accent: '#0aa5c9', text: '#0c2530' },
]

export const DEFAULT_THEME = THEME_PRESETS[0]

// Garante um objeto de tema válido a partir do que vier do perfil.
export function resolveTheme(theme) {
  const t = theme && typeof theme === 'object' ? theme : {}
  return {
    bg: t.bg || DEFAULT_THEME.bg,
    panel: t.panel || DEFAULT_THEME.panel,
    accent: t.accent || DEFAULT_THEME.accent,
    text: t.text || DEFAULT_THEME.text,
  }
}

// Converte um tema em CSS custom properties pra aplicar num container.
export function themeVars(theme) {
  const t = resolveTheme(theme)
  return {
    '--bg': t.bg,
    '--panel': t.panel,
    '--accent': t.accent,
    '--text': t.text,
    '--muted': mix(t.text, t.bg, 0.45),
    '--border': mix(t.text, t.bg, 0.72),
    backgroundColor: t.bg,
    color: t.text,
  }
}

// Mistura duas cores hex (ratio 0 = a, 1 = b).
function mix(a, b, ratio) {
  const pa = hexToRgb(a)
  const pb = hexToRgb(b)
  if (!pa || !pb) return a
  const r = Math.round(pa.r + (pb.r - pa.r) * ratio)
  const g = Math.round(pa.g + (pb.g - pa.g) * ratio)
  const bl = Math.round(pa.b + (pb.b - pa.b) * ratio)
  return `rgb(${r}, ${g}, ${bl})`
}
function hexToRgb(hex) {
  const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex || '')
  return m ? { r: parseInt(m[1], 16), g: parseInt(m[2], 16), b: parseInt(m[3], 16) } : null
}

export const HUMORES = ['🎮', '🔥', '😴', '🍿', '🏆', '💀', '👑', '🤓', '🥹', '🗿', '🫡', '🤡']
