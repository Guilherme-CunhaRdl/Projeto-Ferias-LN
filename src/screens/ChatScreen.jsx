import { useEffect, useRef, useState } from 'react'
import { uploadImage, uploadVideo, parseClipLink } from '../lib/upload'

const CANAIS = [
  { id: 'geral', label: '💬 Geral', dica: 'Fala o que quiser, manda print, link de clipe…' },
  { id: 'clipes', label: '🎬 Clipes', dica: 'Melhores momentos: link (YouTube/Twitch/Streamable) ou vídeo até 50MB.' },
  { id: 'fotos', label: '📸 Fotos Bonitas', dica: 'Prints bonitos dos jogos e momentos.' },
]

// Aba Chat: 3 canais (Geral / Clipes / Fotos). Texto + imagem + clipe por link
// (YouTube/Twitch/Streamable) + upload de vídeo curto.
export default function ChatScreen({ me, profiles, messages, onSend, onRemove, onOpenProfile }) {
  const [canal, setCanal] = useState('geral')
  const profileById = Object.fromEntries(profiles.map((p) => [p.id, p]))
  const canalInfo = CANAIS.find((c) => c.id === canal)

  const [texto, setTexto] = useState('')
  const [pendingMedia, setPendingMedia] = useState(null) // { tipo, url, provider }
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)
  const bottomRef = useRef(null)

  const doCanal = messages.filter((m) => m.canal === canal)

  // Auto-scroll pro fim quando chega mensagem / troca canal.
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [doCanal.length, canal])

  async function handleImage(e) {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    setError('')
    try {
      const url = await uploadImage(file, 'chat')
      setPendingMedia({ tipo: 'image', url })
    } catch (err) {
      setError(err.message)
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  async function handleVideo(e) {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    setError('')
    try {
      const url = await uploadVideo(file, 'chat')
      setPendingMedia({ tipo: 'video', url })
    } catch (err) {
      setError(err.message)
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  // Detecta link de clipe colado no texto e transforma em embed ao enviar.
  function extrairEmbedDoTexto(t) {
    const match = t.match(/https?:\/\/\S+/)
    if (!match) return null
    const parsed = parseClipLink(match[0])
    if (!parsed) return null
    return { tipo: 'embed', url: parsed.embed, provider: parsed.provider, raw: match[0] }
  }

  async function enviar(e) {
    e.preventDefault()
    setError('')
    let media = pendingMedia
    let textoFinal = texto

    // Se não há mídia anexada mas o texto tem um link de clipe, vira embed.
    if (!media) {
      const emb = extrairEmbedDoTexto(texto)
      if (emb) {
        media = { tipo: 'embed', url: emb.url, provider: emb.provider }
        textoFinal = texto.replace(emb.raw, '').trim()
      }
    }

    if (!textoFinal.trim() && !media) return
    setSending(true)
    try {
      await onSend({
        canal,
        texto: textoFinal,
        media_tipo: media?.tipo || 'none',
        media_url: media?.url || null,
        embed_provider: media?.provider || null,
      })
      setTexto('')
      setPendingMedia(null)
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="flex h-[calc(100vh-180px)] flex-col">
      {/* Canais */}
      <div className="mb-3 flex gap-2">
        {CANAIS.map((c) => (
          <button
            key={c.id}
            onClick={() => setCanal(c.id)}
            className="rounded-xl border-2 border-ink px-4 py-1.5 font-display font-semibold transition"
            style={canal === c.id ? { backgroundColor: 'var(--accent)', color: 'var(--accent-contrast)' } : { background: 'var(--panel)' }}
          >
            {c.label}
          </button>
        ))}
      </div>

      {/* Mensagens */}
      <div className="ln-card-2 flex-1 overflow-y-auto p-3">
        {doCanal.length === 0 ? (
          <p className="py-10 text-center font-display text-lg text-ink-faint">{canalInfo.dica}</p>
        ) : (
          <div className="space-y-3">
            {doCanal.map((m) => {
              const p = profileById[m.profile_id]
              const mine = m.profile_id === me.id
              return (
                <div key={m.id} className="flex gap-2">
                  <button
                    onClick={() => p && onOpenProfile?.(p)}
                    className="h-9 w-9 shrink-0 overflow-hidden rounded-lg border-2 border-ink"
                    style={{ backgroundColor: p?.cor || 'var(--accent)' }}
                    title={p?.display_name}
                  >
                    {p?.avatar_url ? (
                      <img src={p.avatar_url} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <span className="flex h-full w-full items-center justify-center font-display text-sm font-bold text-white">
                        {(p?.display_name || '?').charAt(0).toUpperCase()}
                      </span>
                    )}
                  </button>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm">
                      <button onClick={() => p && onOpenProfile?.(p)} className="font-display font-bold hover:underline">
                        {p?.humor} {p?.display_name || 'Alguém'}
                      </button>{' '}
                      <span className="text-xs text-ink-faint">{hora(m.created_at)}</span>
                      {mine && (
                        <button onClick={() => onRemove(m.id)} className="ml-2 text-xs text-ink-faint hover:text-accent" title="Apagar">
                          🗑
                        </button>
                      )}
                    </p>
                    {m.texto && <p className="break-words text-ink-soft">{m.texto}</p>}
                    <Media m={m} />
                  </div>
                </div>
              )
            })}
            <div ref={bottomRef} />
          </div>
        )}
      </div>

      {/* Composer */}
      <form onSubmit={enviar} className="mt-3 space-y-2">
        {pendingMedia && (
          <div className="flex items-center gap-2 rounded-xl border-2 border-ink bg-paper-2 p-2">
            <span className="text-sm font-semibold text-ink-soft">
              {pendingMedia.tipo === 'image' ? '📸 Imagem pronta' : '🎬 Vídeo pronto'} pra enviar
            </span>
            {pendingMedia.tipo === 'image' && <img src={pendingMedia.url} alt="" className="h-10 rounded" />}
            <button type="button" onClick={() => setPendingMedia(null)} className="ml-auto text-sm hover:text-accent">
              remover
            </button>
          </div>
        )}
        {error && <p className="animate-shake text-sm font-semibold text-accent">{error}</p>}
        <div className="flex gap-2">
          <label className="ln-btn-ghost cursor-pointer px-3" title="Enviar imagem">
            📸
            <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" className="hidden" onChange={handleImage} />
          </label>
          <label className="ln-btn-ghost cursor-pointer px-3" title="Enviar vídeo (até 50MB)">
            🎬
            <input type="file" accept="video/mp4,video/webm,video/quicktime" className="hidden" onChange={handleVideo} />
          </label>
          <input
            className="ln-input"
            placeholder={uploading ? 'Enviando mídia…' : 'Mensagem ou cola um link de clipe…'}
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            disabled={uploading}
          />
          <button type="submit" className="ln-btn-primary px-4" disabled={sending || uploading}>
            {sending ? '…' : 'Enviar'}
          </button>
        </div>
      </form>
    </div>
  )
}

function Media({ m }) {
  if (m.media_tipo === 'image') {
    return (
      <a href={m.media_url} target="_blank" rel="noreferrer">
        <img src={m.media_url} alt="" className="mt-1 max-h-80 rounded-xl border-2 border-ink" />
      </a>
    )
  }
  if (m.media_tipo === 'video') {
    return (
      <video src={m.media_url} controls className="mt-1 max-h-80 rounded-xl border-2 border-ink" />
    )
  }
  if (m.media_tipo === 'embed') {
    return (
      <div className="mt-1 aspect-video max-w-xl overflow-hidden rounded-xl border-2 border-ink">
        <iframe
          src={m.media_url}
          className="h-full w-full"
          allow="autoplay; fullscreen; picture-in-picture"
          allowFullScreen
          title="clipe"
        />
      </div>
    )
  }
  return null
}

function hora(iso) {
  const d = new Date(iso)
  return d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
}
