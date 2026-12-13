import { useEffect, useRef, useState } from 'react'
import { exploreByCategory, searchByCategory } from '../lib/catalog'
import { CATEGORIES } from '../data/constants'
import { GENRES, PLATFORMS_GAMES, SORTS } from '../data/filters'
import PosterCard from '../components/PosterCard'

// Aba Explorar: descobre jogos/filmes/séries/animes populares, com filtros,
// busca por nome e paginação. Clicar num card abre os detalhes.
export default function ExploreScreen({ category, existingKeys, adding, onOpen, onAdd }) {
  const [query, setQuery] = useState('')
  const [genre, setGenre] = useState('')
  const [platform, setPlatform] = useState('')
  const [sort, setSort] = useState(SORTS[category][0].value)
  const [results, setResults] = useState([])
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(false)
  const [loadingMore, setLoadingMore] = useState(false)
  const [error, setError] = useState('')
  const debounce = useRef(null)
  const reqId = useRef(0)

  // Reseta filtros ao trocar de categoria.
  useEffect(() => {
    setQuery('')
    setGenre('')
    setPlatform('')
    setSort(SORTS[category][0].value)
    setPage(1)
  }, [category])

  // Carrega a primeira página sempre que categoria/filtros/busca mudam.
  useEffect(() => {
    clearTimeout(debounce.current)
    debounce.current = setTimeout(() => fetchPage(1, false), query ? 450 : 0)
    return () => clearTimeout(debounce.current)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category, genre, platform, sort, query])

  async function fetchPage(p, append) {
    const id = ++reqId.current
    append ? setLoadingMore(true) : setLoading(true)
    setError('')
    try {
      let data
      if (query.trim()) {
        data = await searchByCategory[category](query.trim())
      } else {
        data = await exploreByCategory[category]({ genre, platform, sort, page: p })
      }
      if (id !== reqId.current) return // resposta obsoleta
      setResults((cur) => (append ? dedupe([...cur, ...data]) : data))
      setPage(p)
    } catch (e) {
      if (id === reqId.current) setError(e.message)
    } finally {
      if (id === reqId.current) {
        setLoading(false)
        setLoadingMore(false)
      }
    }
  }

  const genres = GENRES[category] || []
  const sorts = SORTS[category] || []
  const showMore = !query && results.length > 0 && !loading

  return (
    <div>
      {/* Barra de filtros */}
      <div className="mb-4 space-y-3">
        <input
          className="ln-input"
          placeholder={`🔎 Buscar ${CATEGORIES.find((c) => c.id === category)?.label.toLowerCase()} por nome…`}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />

        {!query && (
          <div className="flex flex-wrap items-center gap-2">
            <select className="ln-select" value={sort} onChange={(e) => setSort(e.target.value)}>
              {sorts.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>

            {category === 'jogos' && (
              <select
                className="ln-select"
                value={platform}
                onChange={(e) => setPlatform(e.target.value)}
              >
                {PLATFORMS_GAMES.map((p) => (
                  <option key={p.value} value={p.value}>
                    {p.label}
                  </option>
                ))}
              </select>
            )}
          </div>
        )}

        {/* Gêneros em pílulas */}
        {!query && (
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setGenre('')}
              className={`rounded-full border-2 border-ink px-3 py-1 text-sm font-semibold transition ${
                genre === '' ? 'bg-ink text-paper' : 'bg-paper hover:bg-paper-2'
              }`}
            >
              Todos
            </button>
            {genres.map((g) => (
              <button
                key={g.value}
                onClick={() => setGenre(genre === g.value ? '' : g.value)}
                className={`rounded-full border-2 border-ink px-3 py-1 text-sm font-semibold transition ${
                  genre === g.value ? 'bg-accent text-white' : 'bg-paper hover:bg-paper-2'
                }`}
              >
                {g.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Resultados */}
      {loading ? (
        <p className="py-16 text-center font-display text-xl text-ink-faint">Carregando…</p>
      ) : error ? (
        <p className="py-16 text-center font-display text-xl text-accent">
          Deu ruim na busca: {error}
        </p>
      ) : results.length === 0 ? (
        <p className="py-16 text-center font-display text-xl text-ink-faint">Nada encontrado.</p>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {results.map((r) => {
              const key = `${r.category}:${r.source}:${r.external_id}`
              return (
                <PosterCard
                  key={key}
                  item={r}
                  already={existingKeys.has(key)}
                  adding={adding === r.external_id}
                  onOpen={onOpen}
                  onAdd={onAdd}
                />
              )
            })}
          </div>

          {showMore && (
            <div className="mt-6 flex justify-center">
              <button
                onClick={() => fetchPage(page + 1, true)}
                disabled={loadingMore}
                className="ln-btn-dark"
              >
                {loadingMore ? 'Carregando…' : 'Carregar mais'}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  )
}

function dedupe(list) {
  const seen = new Set()
  return list.filter((i) => {
    const k = `${i.category}:${i.source}:${i.external_id}`
    if (seen.has(k)) return false
    seen.add(k)
    return true
  })
}
