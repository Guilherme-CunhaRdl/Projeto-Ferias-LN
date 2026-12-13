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

  const doodle = { borderRadius: '15px 225px 15px 255px / 255px 15px 225px 15px' }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-ink/40 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="ln-card mt-10 flex max-h-[80vh] w-full max-w-2xl flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b-2 border-ink p-4">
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
          {loading && <p className="text-center font-hand text-xl text-ink-soft">Buscando…</p>}
          {error && <p className="text-center font-hand text-xl text-ink">{error}</p>}
          {!loading && !error && query && results.length === 0 && (
            <p className="text-center font-hand text-xl text-ink-soft">Nada encontrado.</p>
          )}
          {!query && (
            <p className="text-center font-hand text-xl text-ink-soft">
              Digite pra buscar {cat.label.toLowerCase()} e rabiscar na lista.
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
                  className="group relative overflow-hidden border-2 border-ink bg-paper text-left transition hover:-translate-y-0.5 hover:shadow-sketch-sm disabled:opacity-60"
                  style={doodle}
                >
                  <div className="aspect-[2/3] w-full bg-paper-2">
                    {r.image ? (
                      <img src={r.image} alt="" className="h-full w-full object-cover grayscale" />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-4xl opacity-30">
                        {cat.emoji}
                      </div>
                    )}
                  </div>
                  <div className="border-t-2 border-ink p-2">
                    <p className="line-clamp-2 font-display text-sm leading-tight">{r.title}</p>
                    {r.year && <p className="font-hand text-base text-ink-faint">{r.year}</p>}
                  </div>
                  <div className="absolute right-1 top-1 border border-ink bg-paper px-1.5 py-0.5 font-hand text-sm">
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
