import { useState } from 'react'
import { assets, avatarPresets, corPresets } from '../data/assets'
import { CornerCrew, BackgroundMascots } from '../components/Decor'
import { uploadAvatar } from '../lib/upload'
import { DEFAULT_THEME, resolveTheme, shapeRadius } from '../data/themes'

// Tela inicial (Opção A): escolhe um perfil JÁ EXISTENTE da galera, ou cria um novo.
// Isso evita criar conta duplicada ao digitar o mesmo nome.
export default function JoinScreen({ onCreate, onSelect, existingProfiles = [], catalogLoading, loading }) {
  const temPerfis = existingProfiles.length > 0
  const [mode, setMode] = useState('choose') // 'choose' | 'create'
  const [entrando, setEntrando] = useState(null)

  // Form de criação
  const [name, setName] = useState('')
  const [avatarUrl, setAvatarUrl] = useState(avatarPresets[3]?.src || null)
  const [cor, setCor] = useState(corPresets[0])
  const [bio, setBio] = useState('')
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')

  async function handleFile(e) {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    setError('')
    try {
      setAvatarUrl(await uploadAvatar(file))
    } catch (err) {
      setError('Falha no upload: ' + err.message)
    } finally {
      setUploading(false)
    }
  }

  async function selectExisting(p) {
    setEntrando(p.id)
    try {
      await onSelect(p)
    } finally {
      setEntrando(null)
    }
  }

  async function submit(e) {
    e.preventDefault()
    if (!name.trim()) {
      setError('Bota teu nome aí, lenda.')
      return
    }
    // Evita duplicar: se já existe alguém com esse nome, avisa.
    const jaExiste = existingProfiles.find(
      (p) => p.display_name.trim().toLowerCase() === name.trim().toLowerCase(),
    )
    if (jaExiste) {
      setError('Já existe um perfil com esse nome. Volta e escolhe ele na lista 👇')
      return
    }
    setError('')
    try {
      await onCreate({
        display_name: name.trim(),
        avatar_url: avatarUrl,
        cor,
        bio: bio.trim(),
        theme: { bg: DEFAULT_THEME.bg, panel: DEFAULT_THEME.panel, text: DEFAULT_THEME.text, accent: cor },
      })
    } catch (err) {
      setError(err.message)
    }
  }

  const showChoose = mode === 'choose' && temPerfis

  return (
    <div className="ln-bg relative min-h-full">
      <BackgroundMascots />
      <CornerCrew />

      <div className="relative z-10 flex min-h-full items-center justify-center p-4">
        <div className="bg-radial-fade w-full max-w-md rounded-3xl p-1">
          <div className="ln-card w-full space-y-5 p-6">
            {/* Cabeçalho */}
            <div className="flex flex-col items-center gap-1 text-center">
              <img src={assets.macaco} alt="" className="ln-cutout h-16" />
              <img src={assets.lnIcon} alt="LN" className="h-14 w-14 rounded-2xl border-2 border-ink" />
              <h1 className="ln-underline font-display text-4xl font-bold">FÉRIAS LN</h1>
              <p className="pt-2 font-semibold text-ink-soft">
                O que a gente vai jogar, assistir e maratonar nas férias.
              </p>
            </div>

            {showChoose ? (
              /* ---------- ESCOLHER PERFIL ---------- */
              <>
                <p className="font-display font-semibold text-ink-soft">Quem é você?</p>
                {catalogLoading ? (
                  <p className="py-6 text-center text-ink-faint">Carregando a galera…</p>
                ) : (
                  <div className="grid max-h-80 grid-cols-1 gap-2 overflow-y-auto">
                    {existingProfiles.map((p) => {
                      const t = resolveTheme(p.theme)
                      return (
                        <button
                          key={p.id}
                          onClick={() => selectExisting(p)}
                          disabled={entrando === p.id}
                          className="flex items-center gap-3 rounded-xl border-2 border-ink p-2 text-left transition hover:-translate-y-0.5 hover:shadow-sketch-sm disabled:opacity-50"
                          style={{ backgroundColor: t.bg }}
                        >
                          <div
                            className="h-12 w-12 shrink-0 overflow-hidden border-2"
                            style={{ borderColor: t.accent, backgroundColor: t.accent, borderRadius: shapeRadius(p.avatar_shape) }}
                          >
                            {p.avatar_url ? (
                              <img src={p.avatar_url} alt="" className="h-full w-full object-cover" />
                            ) : (
                              <span className="flex h-full w-full items-center justify-center font-display font-bold text-white">
                                {(p.display_name || '?').charAt(0).toUpperCase()}
                              </span>
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="truncate font-display font-bold" style={{ color: t.text }}>
                              {p.humor} {p.display_name}
                            </p>
                            {p.bio && <p className="truncate text-xs" style={{ color: t.accent }}>{p.bio}</p>}
                          </div>
                          <span className="shrink-0 text-sm font-semibold" style={{ color: t.accent }}>
                            {entrando === p.id ? '…' : 'entrar →'}
                          </span>
                        </button>
                      )
                    })}
                  </div>
                )}

                <button onClick={() => setMode('create')} className="ln-btn-ghost w-full">
                  + Sou novo, criar perfil
                </button>
              </>
            ) : (
              /* ---------- CRIAR PERFIL ---------- */
              <form onSubmit={submit} className="space-y-5">
                <div className="flex items-center gap-4">
                  <div
                    className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl border-2 border-ink"
                    style={{ backgroundColor: cor }}
                  >
                    {avatarUrl ? (
                      <img src={avatarUrl} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center font-display text-3xl font-bold text-white">
                        {(name || '?').charAt(0).toUpperCase()}
                      </div>
                    )}
                  </div>
                  <div className="flex-1">
                    <label className="mb-1 block font-display font-semibold text-ink-soft">Foto de perfil</label>
                    <label className="ln-btn-ghost cursor-pointer text-sm">
                      {uploading ? 'Enviando…' : '📷 Enviar foto'}
                      <input type="file" accept="image/*" className="hidden" onChange={handleFile} />
                    </label>
                  </div>
                </div>

                <div>
                  <p className="mb-2 font-display font-semibold text-ink-soft">Ou escolhe um boneco</p>
                  <div className="flex flex-wrap gap-2">
                    {avatarPresets.map((a) => (
                      <button
                        key={a.id}
                        type="button"
                        onClick={() => setAvatarUrl(a.src)}
                        className={`h-12 w-12 overflow-hidden rounded-xl border-2 bg-white transition ${
                          avatarUrl === a.src ? 'border-accent shadow-sketch-sm' : 'border-ink/30'
                        }`}
                        title={a.nome}
                      >
                        <img src={a.src} alt={a.nome} className="h-full w-full object-cover" />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="mb-1 block font-display font-semibold text-ink-soft">Nome de exibição</label>
                  <input
                    className="ln-input"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ex: Guilherme"
                    maxLength={24}
                  />
                </div>

                <div>
                  <label className="mb-1 block font-display font-semibold text-ink-soft">Cor de destaque</label>
                  <div className="flex flex-wrap gap-2">
                    {corPresets.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setCor(c)}
                        className={`h-8 w-8 rounded-full border-2 transition ${
                          cor === c ? 'scale-110 border-ink shadow-sketch-sm' : 'border-ink/20'
                        }`}
                        style={{ backgroundColor: c }}
                      />
                    ))}
                  </div>
                </div>

                <div>
                  <label className="mb-1 block font-display font-semibold text-ink-soft">Status / bio</label>
                  <input
                    className="ln-input"
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="Ex: só entro se for co-op"
                    maxLength={60}
                  />
                </div>

                {error && <p className="animate-shake font-semibold text-accent">{error}</p>}

                <button type="submit" className="ln-btn-primary w-full text-lg" disabled={loading || uploading}>
                  {loading ? 'Entrando…' : 'Bora 🐒'}
                </button>

                {temPerfis && (
                  <button type="button" onClick={() => { setMode('choose'); setError('') }} className="ln-btn-ghost w-full">
                    ← Já tenho perfil, escolher da lista
                  </button>
                )}
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
