import { useEffect, useRef, useState } from 'react'
import { searchByCategory } from '../lib/catalog'
import { categoryById } from '../data/constants'

// Modal de busca na API da categoria atual. Ao clicar num resultado, adiciona à lista.
export default function SearchModal({ category, onClose, onAdd, existingKeys }) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [adding, setAdding] = useState(null)
  const debounce = useRef(null)
  const cat = categoryById[category]

  useEffect(() => {
    if (!query.trim()) {
      setResults([])
      return
    }
    clearTimeout(debounce.current)
    debounce.current = setTimeout(async () => {
      setLoading(true)
      setError('')
      try {
        const data = await searchByCategory[category](query.trim())
        setResults(data)
      } catch (err) {
        setError(err.message)
        setResults([])
      } finally {
        setLoading(false)
      }
    }, 450)
    return () => clearTimeout(debounce.current)
  }, [query, category])

  async function handleAdd(item) {
    setAdding(item.external_id)
    try {
      await onAdd(item)
    } finally {
      setAdding(null)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/80 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="ln-card mt-10 flex max-h-[80vh] w-full max-w-2xl flex-col overflow-hidden shadow-ln-glow"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-ln-border p-4">
          <span className="text-2xl">{cat.emoji}</span>
          <input
            autoFocus
            className="ln-input"
            placeholder={`Buscar ${cat.label.toLowerCase()}…`}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button onClick={onClose} className="ln-btn-ghost px-3">
            ✕
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {loading && <p className="text-center text-ln-gray">Buscando…</p>}
          {error && <p className="text-center text-ln-red">{error}</p>}
          {!loading && !error && query && results.length === 0 && (
            <p className="text-center text-ln-gray">Nada encontrado.</p>
          )}
          {!query && (
            <p className="text-center text-ln-gray">
              Digite pra buscar {cat.label.toLowerCase()} e adicionar à lista.
            </p>
          )}

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {results.map((r) => {
              const key = `${r.category}:${r.source}:${r.external_id}`
              const already = existingKeys.has(key)
              return (
                <button
                  key={key}
                  onClick={() => !already && handleAdd(r)}
                  disabled={already || adding === r.external_id}
                  className="group relative overflow-hidden rounded-lg border border-ln-border bg-ln-dark text-left transition hover:border-ln-red/60 disabled:opacity-60"
                >
                  <div className="aspect-[2/3] w-full bg-ln-black">
                    {r.image ? (
                      <img src={r.image} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-4xl opacity-30">
                        {cat.emoji}
                      </div>
                    )}
                  </div>
                  <div className="p-2">
                    <p className="line-clamp-2 text-sm font-semibold leading-tight">{r.title}</p>
                    {r.year && <p className="text-xs text-ln-gray">{r.year}</p>}
                  </div>
                  <div className="absolute right-1 top-1 rounded bg-black/70 px-1.5 py-0.5 text-xs">
                    {already ? '✓ na lista' : adding === r.external_id ? '…' : '+ add'}
                  </div>
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
