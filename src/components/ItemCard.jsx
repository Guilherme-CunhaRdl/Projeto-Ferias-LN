import { useState } from 'react'
import { STATUS, statusById, categoryById } from '../data/constants'
import Avatar from './Avatar'

// Card de um item da lista: capa, metadados, controle de status do usuário atual,
// nota, flag co-op (jogos) e avatares de quem mais está acompanhando.
export default function ItemCard({ item, myStatus, othersStatus, profiles, onSetStatus, onClear, onRemove }) {
  const [expanded, setExpanded] = useState(false)
  const cat = categoryById[item.category]
  const isGame = item.category === 'jogos'
  const current = myStatus?.status || null

  const profileById = Object.fromEntries(profiles.map((p) => [p.id, p]))

  function chooseStatus(id) {
    if (current === id) onClear()
    else onSetStatus({ status: id })
  }

  return (
    <div className="ln-card group flex flex-col overflow-hidden transition hover:border-ln-red/40">
      <div className="relative aspect-[2/3] w-full bg-ln-black">
        {item.image ? (
          <img src={item.image} alt="" className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-5xl opacity-30">
            {cat.emoji}
          </div>
        )}

        {current && (
          <div
            className="absolute left-2 top-2 flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-bold text-black"
            style={{ backgroundColor: statusById[current].color }}
          >
            {statusById[current].emoji} {statusById[current].label}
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
          onClick={onRemove}
          title="Remover da lista"
          className="absolute right-1 top-1 hidden rounded bg-black/70 px-1.5 text-sm hover:text-ln-red group-hover:block"
        >
          🗑
        </button>
      </div>

      <div className="flex flex-1 flex-col gap-2 p-3">
        <div>
          <p className="line-clamp-2 text-sm font-semibold leading-tight">{item.title}</p>
          {item.year && <p className="text-xs text-ln-gray">{item.year}</p>}
        </div>

        {/* Status */}
        <div className="grid grid-cols-3 gap-1">
          {STATUS.map((s) => (
            <button
              key={s.id}
              onClick={() => chooseStatus(s.id)}
              className={`rounded px-1 py-1 text-xs font-semibold transition ${
                current === s.id
                  ? 'text-black'
                  : 'border border-ln-border text-ln-gray hover:border-ln-red/50'
              }`}
              style={current === s.id ? { backgroundColor: s.color } : {}}
              title={s.label}
            >
              {s.emoji}
            </button>
          ))}
        </div>

        {/* Nota + co-op quando concluído/jogando */}
        {current && (
          <div className="space-y-2 border-t border-ln-border pt-2">
            {(current === 'concluido' || current === 'consumindo') && (
              <div className="flex items-center gap-2">
                <span className="text-xs text-ln-gray">Nota</span>
                <select
                  className="ln-input flex-1 py-1 text-sm"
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
              <label className="flex cursor-pointer items-center gap-2 text-xs text-ln-gray">
                <input
                  type="checkbox"
                  checked={myStatus?.coop || false}
                  onChange={(e) => onSetStatus({ coop: e.target.checked })}
                  className="accent-ln-red"
                />
                Em grupo / co-op
              </label>
            )}
          </div>
        )}

        {/* Meta extra */}
        {hasMeta(item) && (
          <button
            onClick={() => setExpanded((v) => !v)}
            className="mt-auto text-left text-xs text-ln-gray hover:text-white"
          >
            {expanded ? '▲ menos' : '▼ detalhes'}
          </button>
        )}
        {expanded && <MetaDetails item={item} />}
      </div>
    </div>
  )
}

function hasMeta(item) {
  const m = item.meta || {}
  return Boolean(
    m.sinopse || m.plataformas?.length || m.generos?.length || m.episodios || m.tipo || m.metacritic || m.nota_tmdb || m.nota_mal,
  )
}

function MetaDetails({ item }) {
  const m = item.meta || {}
  return (
    <div className="space-y-1 text-xs text-ln-gray">
      {m.plataformas?.length > 0 && <p>🕹 {m.plataformas.join(', ')}</p>}
      {m.generos?.length > 0 && <p>🏷 {m.generos.join(', ')}</p>}
      {m.episodios != null && <p>📺 {m.episodios} eps {m.tipo && `· ${m.tipo}`}</p>}
      {m.metacritic != null && <p>⭐ Metacritic {m.metacritic}</p>}
      {m.nota_tmdb != null && <p>⭐ TMDB {m.nota_tmdb}</p>}
      {m.nota_mal != null && <p>⭐ MAL {m.nota_mal}</p>}
      {m.sinopse && <p className="line-clamp-4">{m.sinopse}</p>}
    </div>
  )
}
