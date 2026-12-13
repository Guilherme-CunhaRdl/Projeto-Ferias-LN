import { statusById, categoryById } from '../data/constants'

// Feed de atividades da galera. Cada linha descreve algo que alguém fez.
export default function Feed({ activities, profiles, items, onOpenProfile, onOpenItem }) {
  const profileById = Object.fromEntries(profiles.map((p) => [p.id, p]))
  const itemById = Object.fromEntries(items.map((i) => [i.id, i]))

  if (!activities.length) {
    return (
      <p className="py-16 text-center font-display text-xl text-ink-faint">
        Nada rolando ainda. Marca uns jogos pra movimentar o feed. 🎮
      </p>
    )
  }

  return (
    <div className="mx-auto max-w-2xl space-y-2">
      {activities.map((a) => {
        const p = profileById[a.profile_id]
        const item = a.item_id ? itemById[a.item_id] : null
        return (
          <div key={a.id} className="ln-card-2 flex items-start gap-3 p-3">
            <button
              onClick={() => p && onOpenProfile?.(p)}
              className="h-10 w-10 shrink-0 overflow-hidden rounded-xl border-2 border-ink"
              style={{ backgroundColor: p?.cor || '#e8482b' }}
              title={p?.display_name}
            >
              {p?.avatar_url ? (
                <img src={p.avatar_url} alt="" className="h-full w-full object-cover" />
              ) : (
                <span className="flex h-full w-full items-center justify-center font-display font-bold text-white">
                  {(p?.display_name || '?').charAt(0).toUpperCase()}
                </span>
              )}
            </button>

            <div className="flex-1 text-sm">
              <p>
                <button
                  onClick={() => p && onOpenProfile?.(p)}
                  className="font-display font-bold hover:underline"
                >
                  {p?.humor} {p?.display_name || 'Alguém'}
                </button>{' '}
                <ActivityText activity={a} onOpenItem={() => item && onOpenItem?.(item)} />
              </p>
              <p className="text-xs text-ink-faint">{timeAgo(a.created_at)}</p>
            </div>
          </div>
        )
      })}
    </div>
  )
}

function ActivityText({ activity, onOpenItem }) {
  const { tipo, data } = activity
  const title = data?.title || 'algo'
  const catEmoji = data?.category ? categoryById[data.category]?.emoji : ''
  const Item = () => (
    <button onClick={onOpenItem} className="font-semibold text-accent hover:underline">
      {catEmoji} {title}
    </button>
  )

  if (tipo === 'add')
    return (
      <span className="text-ink-soft">
        adicionou <Item /> à lista.
      </span>
    )
  if (tipo === 'status') {
    const st = statusById[data?.status]
    const verbo =
      data?.status === 'concluido' ? 'zerou' : data?.status === 'consumindo' ? 'começou' : 'quer'
    return (
      <span className="text-ink-soft">
        {st?.emoji} {verbo} <Item />.
      </span>
    )
  }
  if (tipo === 'comment')
    return (
      <span className="text-ink-soft">
        comentou em <Item />: <span className="italic">“{data?.texto}”</span>
      </span>
    )
  return (
    <span className="text-ink-soft">
      mexeu em <Item />.
    </span>
  )
}

function timeAgo(iso) {
  const diff = Date.now() - new Date(iso).getTime()
  const min = Math.floor(diff / 60000)
  if (min < 1) return 'agora'
  if (min < 60) return `há ${min} min`
  const h = Math.floor(min / 60)
  if (h < 24) return `há ${h}h`
  const d = Math.floor(h / 24)
  return `há ${d}d`
}
