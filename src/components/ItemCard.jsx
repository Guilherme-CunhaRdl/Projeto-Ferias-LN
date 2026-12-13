import { STATUS, statusById, categoryById } from '../data/constants'
import Avatar from './Avatar'

// Card de um item NA LISTA: capa, selo de status, nota, co-op e quem acompanha.
// Clicar na capa abre os detalhes; o status se ajusta nos botões de baixo.
export default function ItemCard({
  item,
  myStatus,
  othersStatus,
  profiles,
  onOpen,
  onSetStatus,
  onClear,
  onRemove,
}) {
  const cat = categoryById[item.category]
  const isGame = item.category === 'jogos'
  const current = myStatus?.status || null
  const profileById = Object.fromEntries(profiles.map((p) => [p.id, p]))

  function chooseStatus(id) {
    if (current === id) onClear()
    else onSetStatus({ status: id })
  }

  return (
    <div className="ln-card group flex flex-col overflow-hidden transition hover:-translate-y-1">
      <div
        className="relative aspect-[2/3] w-full cursor-pointer bg-paper-3"
        onClick={() => onOpen(item)}
      >
        {item.image ? (
          <img
            src={item.image}
            alt=""
            className="h-full w-full object-cover transition group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-5xl opacity-30">
            {cat.emoji}
          </div>
        )}

        {/* Selo de categoria */}
        <div
          className="absolute left-2 top-2 rounded-lg border-2 border-ink px-1.5 py-0.5 text-xs font-bold text-white"
          style={{ backgroundColor: cat.color }}
        >
          {cat.emoji}
        </div>

        {/* Selo de status */}
        {current && (
          <div
            className="absolute right-2 top-2 flex items-center gap-1 rounded-lg border-2 border-ink px-2 py-0.5 text-xs font-bold text-white"
            style={{ backgroundColor: statusById[current].color }}
          >
            {statusById[current].emoji} {statusById[current].label}
            {myStatus?.nota != null && <span>· {myStatus.nota}</span>}
          </div>
        )}

        {/* Quem mais acompanha */}
        {othersStatus.length > 0 && (
          <div className="absolute bottom-2 right-2 flex -space-x-2">
            {othersStatus.slice(0, 4).map((s) => {
              const p = profileById[s.profile_id]
              if (!p) return null
              return (
                <div key={s.profile_id} title={`${p.display_name} — ${statusById[s.status]?.label}`}>
                  <Avatar profile={p} size={24} />
                </div>
              )
            })}
          </div>
        )}

        <button
          onClick={(e) => {
            e.stopPropagation()
            onRemove()
          }}
          title="Remover da lista"
          className="absolute bottom-2 left-2 hidden rounded-lg border-2 border-ink bg-paper px-1.5 text-sm group-hover:block"
        >
          🗑
        </button>
      </div>

      <div className="flex flex-1 flex-col gap-2 p-3">
        <div className="cursor-pointer" onClick={() => onOpen(item)}>
          <p className="line-clamp-2 font-display text-base font-semibold leading-tight">
            {item.title}
          </p>
          {item.year && <p className="text-xs font-semibold text-ink-faint">{item.year}</p>}
        </div>

        {/* Status */}
        <div className="grid grid-cols-3 gap-1">
          {STATUS.map((s) => (
            <button
              key={s.id}
              onClick={() => chooseStatus(s.id)}
              className="rounded-lg border-2 border-ink px-1 py-1 text-sm transition"
              style={
                current === s.id
                  ? { backgroundColor: s.color, color: '#fff' }
                  : { background: 'var(--panel)' }
              }
              title={s.label}
            >
              {s.emoji}
            </button>
          ))}
        </div>

        {/* Nota + co-op */}
        {current && (
          <div className="space-y-2 border-t-2 border-dashed border-ink/20 pt-2">
            {(current === 'concluido' || current === 'consumindo') && (
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-ink-soft">Nota</span>
                <select
                  className="ln-select flex-1 py-1 text-sm"
                  value={myStatus?.nota ?? ''}
                  onChange={(e) =>
                    onSetStatus({ nota: e.target.value === '' ? null : Number(e.target.value) })
                  }
                >
                  <option value="">—</option>
                  {Array.from({ length: 11 }, (_, n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
              </div>
            )}
            {isGame && (
              <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-ink-soft">
                <input
                  type="checkbox"
                  checked={myStatus?.coop || false}
                  onChange={(e) => onSetStatus({ coop: e.target.checked })}
                  className="h-4 w-4 accent-accent"
                />
                Em grupo / co-op
              </label>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
