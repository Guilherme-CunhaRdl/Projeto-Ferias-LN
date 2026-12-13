import { useEffect, useState } from 'react'
import { detailsByCategory } from '../lib/catalog'
import { STATUS, statusById, categoryById } from '../data/constants'

// Modal de detalhes de um item: capa grande, sinopse, metadados e ações de status.
// `item` é o objeto normalizado (da lista OU de um resultado de explorar/busca).
// `myStatus` só existe quando o item já está na lista do usuário.
export default function DetailsModal({
  item,
  savedItem,
  myStatus,
  comments = [],
  profiles = [],
  me,
  onClose,
  onSetStatus,
  onAddComment,
  onRemoveComment,
  onOpenProfile,
}) {
  const [details, setDetails] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [commentText, setCommentText] = useState('')
  const cat = categoryById[item.category]
  const current = myStatus?.status || null
  const naLista = Boolean(myStatus)
  const profileById = Object.fromEntries(profiles.map((p) => [p.id, p]))
  // Comentários só do item já salvo.
  const itemComments = savedItem ? comments.filter((c) => c.item_id === savedItem.id) : []

  useEffect(() => {
    let active = true
    setLoading(true)
    setError('')
    detailsByCategory[item.category](item.external_id, item.source)
      .then((d) => active && setDetails(d))
      .catch((e) => active && setError(e.message))
      .finally(() => active && setLoading(false))
    return () => {
      active = false
    }
  }, [item])

  async function handleStatus(statusId) {
    setBusy(true)
    try {
      await onSetStatus(item, statusId)
    } finally {
      setBusy(false)
    }
  }

  const sinopse = details?.descricao || item.meta?.sinopse || ''
  const generos = details?.generos || item.meta?.generos || []
  const nota = details?.metacritic || details?.nota_tmdb || details?.nota_mal || null

  return (
    <div
      className="fixed inset-0 z-[60] flex items-start justify-center overflow-y-auto bg-ink/60 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="ln-card my-8 w-full max-w-2xl animate-fade-up overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Capa de topo */}
        <div className="relative h-44 w-full bg-paper-3 sm:h-56">
          {(details?.imagemGrande || item.image) && (
            <img
              src={details?.imagemGrande || item.image}
              alt=""
              className="h-full w-full object-cover"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-ink/80 to-transparent" />
          <button
            onClick={onClose}
            className="absolute right-3 top-3 rounded-lg border-2 border-ink bg-paper px-2 py-1 font-bold shadow-sketch-sm"
          >
            ✕
          </button>
          <div
            className="absolute left-3 top-3 rounded-lg border-2 border-ink px-2 py-0.5 text-sm font-bold text-white"
            style={{ backgroundColor: cat.color }}
          >
            {cat.emoji} {cat.label}
          </div>
          <div className="absolute bottom-3 left-4 right-4">
            <h2 className="font-display text-2xl font-bold text-white drop-shadow sm:text-3xl">
              {item.title}
            </h2>
            <p className="font-semibold text-white/80">{item.year}</p>
          </div>
        </div>

        <div className="space-y-4 p-5">
          {/* Chips de meta */}
          <div className="flex flex-wrap gap-2">
            {nota != null && (
              <span className="rounded-full bg-ink px-3 py-1 text-sm font-bold text-paper">
                ⭐ {nota}
              </span>
            )}
            {generos.map((g) => (
              <span key={g} className="rounded-full border-2 border-ink px-3 py-0.5 text-sm font-semibold">
                {g}
              </span>
            ))}
          </div>

          {/* Sinopse */}
          {loading ? (
            <p className="font-semibold text-ink-faint">Carregando detalhes…</p>
          ) : error ? (
            <p className="font-semibold text-accent">Não deu pra carregar os detalhes.</p>
          ) : (
            <p className="leading-relaxed text-ink-soft">{sinopse || 'Sem descrição disponível.'}</p>
          )}

          {/* Metadados extras */}
          {details && <MetaGrid category={item.category} details={details} />}

          {/* Ações */}
          <div className="border-t-2 border-dashed border-ink/20 pt-4">
            {!naLista && (
              <button
                onClick={() => handleStatus('quero')}
                disabled={busy}
                className="ln-btn-primary mb-3 w-full"
              >
                {busy ? 'Adicionando…' : '+ Adicionar à lista'}
              </button>
            )}
            <p className="mb-2 font-display font-semibold text-ink-soft">
              {naLista ? 'Teu status:' : 'Ou já marca direto:'}
            </p>
            <div className="grid grid-cols-3 gap-2">
              {STATUS.map((s) => (
                <button
                  key={s.id}
                  onClick={() => handleStatus(s.id)}
                  disabled={busy}
                  className="rounded-xl border-2 border-ink px-2 py-2 font-display font-semibold transition"
                  style={
                    current === s.id
                      ? { backgroundColor: s.color, color: '#fff' }
                      : { background: 'var(--panel)' }
                  }
                >
                  {s.emoji} {s.label}
                </button>
              ))}
            </div>
          </div>

          {/* Comentários */}
          <div className="border-t-2 border-dashed border-ink/20 pt-4">
            <p className="mb-3 font-display font-semibold text-ink-soft">
              💬 Comentários {itemComments.length > 0 && `(${itemComments.length})`}
            </p>

            {!savedItem ? (
              <p className="rounded-xl bg-paper-2 p-3 text-sm text-ink-faint">
                Adiciona à lista pra liberar os comentários da galera.
              </p>
            ) : (
              <>
                <div className="mb-3 space-y-2">
                  {itemComments.length === 0 && (
                    <p className="text-sm text-ink-faint">Ninguém comentou ainda. Quebra o gelo.</p>
                  )}
                  {itemComments.map((c) => {
                    const p = profileById[c.profile_id]
                    return (
                      <div key={c.id} className="flex gap-2 rounded-xl bg-paper-2 p-2">
                        <button
                          onClick={() => p && onOpenProfile?.(p)}
                          className="h-8 w-8 shrink-0 overflow-hidden rounded-lg border-2 border-ink"
                          style={{ backgroundColor: p?.cor || '#e8482b' }}
                          title={p?.display_name}
                        >
                          {p?.avatar_url ? (
                            <img src={p.avatar_url} alt="" className="h-full w-full object-cover" />
                          ) : (
                            <span className="font-display text-sm font-bold text-white">
                              {(p?.display_name || '?').charAt(0).toUpperCase()}
                            </span>
                          )}
                        </button>
                        <div className="flex-1">
                          <p className="text-sm">
                            <button
                              onClick={() => p && onOpenProfile?.(p)}
                              className="font-display font-semibold hover:underline"
                            >
                              {p?.humor} {p?.display_name || 'Alguém'}
                            </button>{' '}
                            <span className="text-ink-soft">{c.texto}</span>
                          </p>
                        </div>
                        {c.profile_id === me?.id && (
                          <button
                            onClick={() => onRemoveComment?.(c.id)}
                            className="shrink-0 text-sm text-ink-faint hover:text-accent"
                            title="Apagar"
                          >
                            🗑
                          </button>
                        )}
                      </div>
                    )
                  })}
                </div>
                <form
                  onSubmit={(e) => {
                    e.preventDefault()
                    if (commentText.trim()) {
                      onAddComment?.(savedItem.id, commentText)
                      setCommentText('')
                    }
                  }}
                  className="flex gap-2"
                >
                  <input
                    className="ln-input"
                    placeholder="Comenta aí…"
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    maxLength={280}
                  />
                  <button type="submit" className="ln-btn-primary px-3" disabled={!commentText.trim()}>
                    Enviar
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function MetaGrid({ category, details }) {
  const rows = []
  if (category === 'jogos') {
    if (details.plataformas?.length) rows.push(['Plataformas', details.plataformas.join(', ')])
    if (details.desenvolvedoras?.length) rows.push(['Desenvolvedora', details.desenvolvedoras.join(', ')])
    if (details.lancamento) rows.push(['Lançamento', details.lancamento])
  } else if (category === 'filmes') {
    if (details.duracao) rows.push(['Duração', details.duracao])
    if (details.lancamento) rows.push(['Lançamento', details.lancamento])
    if (details.elenco?.length) rows.push(['Elenco', details.elenco.join(', ')])
  } else if (category === 'series') {
    if (details.temporadas != null) rows.push(['Temporadas', String(details.temporadas)])
    if (details.episodios != null) rows.push(['Episódios', String(details.episodios)])
    if (details.elenco?.length) rows.push(['Elenco', details.elenco.join(', ')])
  } else if (category === 'animes') {
    if (details.episodios != null) rows.push(['Episódios', String(details.episodios)])
    if (details.estudios?.length) rows.push(['Estúdio', details.estudios.join(', ')])
    if (details.lancamento) rows.push(['Exibição', details.lancamento])
  }
  if (!rows.length) return null
  return (
    <div className="grid gap-1 rounded-xl bg-paper-2 p-3 text-sm">
      {rows.map(([k, v]) => (
        <div key={k} className="flex gap-2">
          <span className="w-28 shrink-0 font-bold text-text">{k}</span>
          <span className="text-ink-soft">{v}</span>
        </div>
      ))}
    </div>
  )
}
