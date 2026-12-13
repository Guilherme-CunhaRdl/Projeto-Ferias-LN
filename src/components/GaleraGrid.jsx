import { useMemo } from 'react'
import { resolveTheme, shapeRadius } from '../data/themes'
import { levelFromXp } from '../data/achievements'

// Grade de cards da galera. Cada card usa o tema da pessoa como prévia.
// `xpByProfile` (opcional) traz o XP de cada um pra mostrar o nível.
export default function GaleraGrid({ profiles, statuses, meId, onOpen, xpByProfile = {} }) {
  const countByProfile = useMemo(() => {
    const m = {}
    for (const s of statuses) {
      m[s.profile_id] ||= { total: 0, zerei: 0 }
      m[s.profile_id].total++
      if (s.status === 'concluido') m[s.profile_id].zerei++
    }
    return m
  }, [statuses])

  if (!profiles.length) {
    return <p className="py-16 text-center font-display text-xl text-ink-faint">Ninguém na sala ainda.</p>
  }

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
      {profiles.map((p) => {
        const t = resolveTheme(p.theme)
        const c = countByProfile[p.id] || { total: 0, zerei: 0 }
        const radius = shapeRadius(p.avatar_shape)
        const { level } = levelFromXp(xpByProfile[p.id] || 0)
        return (
          <button
            key={p.id}
            onClick={() => onOpen(p)}
            className="overflow-hidden rounded-2xl border-2 border-ink text-left shadow-sketch-sm transition hover:-translate-y-1 hover:shadow-sketch"
          >
            {/* Banner/tema (relative: o avatar é posicionado em cima dele) */}
            <div
              className="relative h-16"
              style={{ background: p.banner_url ? undefined : `linear-gradient(120deg, ${t.accent}, ${t.panel})` }}
            >
              {p.banner_url && <img src={p.banner_url} alt="" className="h-full w-full object-cover" />}

              {/* Avatar sobreposto na base do banner */}
              <div
                className="absolute left-3 h-14 w-14 overflow-hidden border-4 shadow"
                style={{ bottom: '-1.5rem', borderColor: t.bg, backgroundColor: t.accent, borderRadius: radius }}
              >
                {p.avatar_url ? (
                  <img src={p.avatar_url} alt="" className="h-full w-full object-cover" />
                ) : (
                  <span className="flex h-full w-full items-center justify-center font-display font-bold text-white">
                    {(p.display_name || '?').charAt(0).toUpperCase()}
                  </span>
                )}
              </div>

              {p.id === meId && (
                <span
                  className="absolute right-2 top-2 rounded-full px-2 py-0.5 text-xs font-bold"
                  style={{ backgroundColor: t.accent, color: '#fff' }}
                >
                  você
                </span>
              )}
            </div>

            {/* Corpo: pt deixa espaço pro avatar que invade de cima */}
            <div className="px-3 pb-3 pt-7" style={{ backgroundColor: t.bg, color: t.text }}>
              <div className="flex items-center justify-between gap-1">
                <p className="truncate font-display font-bold">
                  {p.humor} {p.display_name}
                </p>
                <span
                  className="shrink-0 rounded-full px-1.5 text-xs font-bold"
                  style={{ backgroundColor: t.accent, color: '#fff' }}
                  title={`Nível ${level}`}
                >
                  Nv {level}
                </span>
              </div>
              {p.bio && <p className="truncate text-xs" style={{ color: t.accent }}>{p.bio}</p>}
              <p className="mt-1 text-xs" style={{ opacity: 0.7 }}>
                🏆 {c.zerei} zerados · {c.total} na lista
              </p>
            </div>
          </button>
        )
      })}
    </div>
  )
}
