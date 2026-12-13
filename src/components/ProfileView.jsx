import { useMemo } from 'react'
import { themeVars } from '../data/themes'
import { CATEGORIES, STATUS, statusById, categoryById } from '../data/constants'
import Avatar from './Avatar'

// Visualização de perfil (de qualquer pessoa), aplicando o TEMA dela.
// Mostra banner, avatar, humor, bio, favorito fixado, estatísticas e a lista.
// `isMe` libera o botão de editar; `onOpenItem` abre os detalhes de um item.
export default function ProfileView({ profile, items, statuses, isMe, onEdit, onClose, onOpenItem }) {
  const theme = themeVars(profile.theme)

  const mine = useMemo(
    () => statuses.filter((s) => s.profile_id === profile.id),
    [statuses, profile.id],
  )

  const stats = useMemo(() => {
    const porStatus = {}
    const concluidoPorCat = {}
    for (const s of mine) {
      porStatus[s.status] = (porStatus[s.status] || 0) + 1
      if (s.status === 'concluido') {
        const it = items.find((i) => i.id === s.item_id)
        if (it) concluidoPorCat[it.category] = (concluidoPorCat[it.category] || 0) + 1
      }
    }
    return { porStatus, concluidoPorCat, total: mine.length }
  }, [mine, items])

  const favorite = profile.favorite_item_id
    ? items.find((i) => i.id === profile.favorite_item_id)
    : null

  // Agrupa a lista da pessoa por status pra exibir.
  const byStatus = useMemo(() => {
    const map = { quero: [], consumindo: [], concluido: [] }
    for (const s of mine) {
      const it = items.find((i) => i.id === s.item_id)
      if (it) map[s.status]?.push({ item: it, st: s })
    }
    return map
  }, [mine, items])

  return (
    <div
      className="fixed inset-0 z-[70] flex items-start justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="my-8 w-full max-w-2xl animate-fade-up overflow-hidden rounded-2xl border-2"
        style={{ ...theme, borderColor: 'var(--accent)' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Banner */}
        <div className="relative h-32 w-full sm:h-40" style={{ backgroundColor: 'var(--panel)' }}>
          {profile.banner_url ? (
            <img src={profile.banner_url} alt="" className="h-full w-full object-cover" />
          ) : (
            <div
              className="h-full w-full"
              style={{
                background: `linear-gradient(120deg, var(--accent), var(--panel))`,
              }}
            />
          )}
          <button
            onClick={onClose}
            className="absolute right-3 top-3 rounded-lg border-2 px-2 py-1 font-bold"
            style={{ borderColor: 'var(--text)', backgroundColor: 'var(--panel)', color: 'var(--text)' }}
          >
            ✕
          </button>
        </div>

        <div className="px-5 pb-5">
          {/* Avatar + identidade. Só o avatar sobe pra cima do banner. */}
          <div className="mb-3 flex items-end gap-4">
            <div
              className="-mt-12 h-20 w-20 shrink-0 overflow-hidden rounded-2xl border-4"
              style={{ borderColor: 'var(--bg)', backgroundColor: 'var(--accent)' }}
            >
              {profile.avatar_url ? (
                <img src={profile.avatar_url} alt="" className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full w-full items-center justify-center font-display text-3xl font-bold text-white">
                  {(profile.display_name || '?').charAt(0).toUpperCase()}
                </div>
              )}
            </div>
            <div className="flex-1 pb-1">
              <h2 className="font-display text-2xl font-bold" style={{ color: 'var(--text)' }}>
                {profile.humor} {profile.display_name}
              </h2>
              {profile.bio && <p style={{ color: 'var(--muted)' }}>{profile.bio}</p>}
            </div>
            {isMe && (
              <button
                onClick={onEdit}
                className="rounded-xl border-2 px-3 py-1.5 font-display font-semibold"
                style={{ borderColor: 'var(--accent)', color: 'var(--accent)' }}
              >
                ✏️ Editar
              </button>
            )}
          </div>

          {/* Favorito fixado */}
          {favorite && (
            <button
              onClick={() => onOpenItem?.(favorite)}
              className="mb-4 flex w-full items-center gap-3 rounded-xl border-2 p-2 text-left"
              style={{ borderColor: 'var(--border)', backgroundColor: 'var(--panel)' }}
            >
              <div className="h-16 w-12 shrink-0 overflow-hidden rounded-lg" style={{ backgroundColor: 'var(--bg)' }}>
                {favorite.image && <img src={favorite.image} alt="" className="h-full w-full object-cover" />}
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--accent)' }}>
                  ⭐ Favorito do momento
                </p>
                <p className="font-display font-semibold" style={{ color: 'var(--text)' }}>
                  {categoryById[favorite.category].emoji} {favorite.title}
                </p>
              </div>
            </button>
          )}

          {/* Estatísticas */}
          <div className="mb-4 grid grid-cols-3 gap-2">
            {STATUS.map((s) => (
              <div
                key={s.id}
                className="rounded-xl border-2 p-2 text-center"
                style={{ borderColor: 'var(--border)', backgroundColor: 'var(--panel)' }}
              >
                <p className="font-display text-2xl font-bold" style={{ color: 'var(--accent)' }}>
                  {stats.porStatus[s.id] || 0}
                </p>
                <p className="text-xs font-semibold" style={{ color: 'var(--muted)' }}>
                  {s.emoji} {s.label}
                </p>
              </div>
            ))}
          </div>
          <div className="mb-5 flex flex-wrap justify-center gap-3 text-sm font-semibold" style={{ color: 'var(--muted)' }}>
            {CATEGORIES.map((c) => (
              <span key={c.id}>
                {c.emoji} {stats.concluidoPorCat[c.id] || 0} zerados
              </span>
            ))}
          </div>

          {/* Lista da pessoa, por status */}
          {STATUS.map((s) => {
            const list = byStatus[s.id]
            if (!list?.length) return null
            return (
              <div key={s.id} className="mb-4">
                <p className="mb-2 font-display font-semibold" style={{ color: 'var(--text)' }}>
                  {s.emoji} {s.label} <span style={{ color: 'var(--muted)' }}>({list.length})</span>
                </p>
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {list.map(({ item, st }) => (
                    <button
                      key={item.id}
                      onClick={() => onOpenItem?.(item)}
                      className="relative w-20 shrink-0 overflow-hidden rounded-lg border-2"
                      style={{ borderColor: 'var(--border)' }}
                      title={item.title}
                    >
                      <div className="aspect-[2/3] w-full" style={{ backgroundColor: 'var(--panel)' }}>
                        {item.image && <img src={item.image} alt="" className="h-full w-full object-cover" />}
                      </div>
                      {st.nota != null && (
                        <span
                          className="absolute bottom-0 right-0 rounded-tl-md px-1 text-xs font-bold text-white"
                          style={{ backgroundColor: statusById[st.status].color }}
                        >
                          {st.nota}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )
          })}

          {stats.total === 0 && (
            <p className="py-6 text-center font-display" style={{ color: 'var(--muted)' }}>
              Ainda não marcou nada. 👀
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
