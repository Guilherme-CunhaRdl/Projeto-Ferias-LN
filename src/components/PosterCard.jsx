import { categoryById } from '../data/constants'

// Card de pôster clicável (usado em Explorar e na Busca).
// Abre detalhes ao clicar; botão "+" adiciona direto à lista.
export default function PosterCard({ item, already, adding, onOpen, onAdd }) {
  const cat = categoryById[item.category]
  return (
    <div
      onClick={() => onOpen(item)}
      className="ln-card-2 group relative cursor-pointer overflow-hidden shadow-sketch-sm transition hover:-translate-y-1 hover:shadow-sketch"
    >
      <div className="aspect-[2/3] w-full bg-paper-3">
        {item.image ? (
          <img
            src={item.image}
            alt=""
            className="h-full w-full object-cover transition group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-4xl opacity-30">
            {cat.emoji}
          </div>
        )}
      </div>

      <div className="border-t-2 border-ink p-2">
        <p className="line-clamp-2 font-display text-sm font-semibold leading-tight">{item.title}</p>
        {item.year && <p className="text-xs font-semibold text-ink-faint">{item.year}</p>}
      </div>

      {/* Botão adicionar */}
      <button
        onClick={(e) => {
          e.stopPropagation()
          if (!already) onAdd(item)
        }}
        disabled={already || adding}
        className="absolute right-2 top-2 rounded-lg border-2 border-ink px-2 py-0.5 text-sm font-bold shadow-sketch-sm transition"
        style={already ? { background: '#18b566', color: '#fff' } : { background: 'var(--panel)' }}
        title={already ? 'Já está na lista' : 'Adicionar à lista'}
      >
        {already ? '✓' : adding ? '…' : '+'}
      </button>
    </div>
  )
}
