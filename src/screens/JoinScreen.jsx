import { useState } from 'react'
import { assets, avatarPresets, corPresets } from '../data/assets'
import { CornerCrew, BackgroundMascots } from '../components/Decor'
import { uploadAvatar } from '../lib/upload'
import { DEFAULT_THEME } from '../data/themes'

// Tela inicial: cria o perfil (nome, avatar, cor, bio) e entra no app.
export default function JoinScreen({ onCreate, loading }) {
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

  async function submit(e) {
    e.preventDefault()
    if (!name.trim()) {
      setError('Bota teu nome aí, lenda.')
      return
    }
    setError('')
    try {
      // A cor escolhida vira o accent do tema (sobre o tema Papel). Dá pra
      // trocar o tema inteiro depois no editor de perfil.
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

  return (
    <div className="ln-bg relative min-h-full">
      <BackgroundMascots />
      <CornerCrew />

      <div className="relative z-10 flex min-h-full items-center justify-center p-4">
        <div className="bg-radial-fade w-full max-w-md rounded-3xl p-1">
          <form onSubmit={submit} className="ln-card w-full space-y-5 p-6">
            {/* Cabeçalho */}
            <div className="flex flex-col items-center gap-1 text-center">
              <img src={assets.macaco} alt="" className="ln-cutout h-16" />
              <img src={assets.lnIcon} alt="LN" className="h-14 w-14 rounded-2xl border-2 border-ink" />
              <h1 className="ln-underline font-display text-4xl font-bold">FÉRIAS LN</h1>
              <p className="pt-2 font-semibold text-ink-soft">
                O que a gente vai jogar, assistir e maratonar nas férias.
              </p>
            </div>

            {/* Avatar preview */}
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

            {/* Bonecos */}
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

            {/* Nome */}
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

            {/* Cor */}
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

            {/* Bio */}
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
          </form>
        </div>
      </div>
    </div>
  )
}
