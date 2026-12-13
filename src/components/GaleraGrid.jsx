import { useMemo } from 'react'
import { resolveTheme } from '../data/themes'

// Grade de cards da galera. Cada card usa o tema da pessoa como prévia.
export default function GaleraGrid({ profiles, statuses, meId, onOpen }) {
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
        return (
          <button
            key={p.id}
            onClick={() => onOpen(p)}
            className="overflow-hidden rounded-2xl border-2 border-ink text-left shadow-sketch-sm transition hover:-translate-y-1 hover:shadow-sketch"
          >
            {/* Banner/tema */}
            <div
              className="relative h-16"
              style={{ background: p.banner_url ? undefined : `linear-gradient(120deg, ${t.accent}, ${t.panel})` }}
            >
              {p.banner_url && <img src={p.banner_url} alt="" className="h-full w-full object-cover" />}
            </div>
            <div className="p-3" style={{ backgroundColor: t.bg, color: t.text }}>
              <div className="-mt-9 mb-1 flex items-end justify-between">
                <div
                  className="h-12 w-12 overflow-hidden rounded-xl border-4"
                  style={{ borderColor: t.bg, backgroundColor: t.accent }}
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
                    className="rounded-full px-2 py-0.5 text-xs font-bold"
                    style={{ backgroundColor: t.accent, color: '#fff' }}
                  >
                    você
                  </span>
                )}
              </div>
              <p className="truncate font-display font-bold">
                {p.humor} {p.display_name}
              </p>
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
