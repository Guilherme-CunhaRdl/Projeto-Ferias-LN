import { useState } from 'react'
import { assets, avatarPresets, corPresets } from '../data/assets'
import { CornerCrew, BackgroundMascots } from '../components/Decor'
import { uploadAvatar } from '../lib/upload'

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
      const url = await uploadAvatar(file)
      setAvatarUrl(url)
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
      await onCreate({
        display_name: name.trim(),
        avatar_url: avatarUrl,
        cor,
        bio: bio.trim(),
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
        <div className="bg-radial-fade w-full max-w-md rounded-2xl p-1">
          <form
            onSubmit={submit}
            className="ln-card w-full space-y-5 p-6 shadow-ln-glow backdrop-blur"
          >
            {/* Cabeçalho tipo pôster */}
            <div className="flex flex-col items-center gap-2 text-center">
              <img src={assets.macaco} alt="" className="ln-cutout h-16" />
              <img src={assets.lnIcon} alt="LN" className="h-14 w-14 rounded-lg" />
              <h1 className="font-display text-3xl leading-none">
                FÉRIAS <span className="text-ln-red">LN</span>
              </h1>
              <p className="text-sm text-ln-gray">
                O que a gente vai jogar, assistir e maratonar nas férias.
              </p>
            </div>

            {/* Preview do avatar */}
            <div className="flex items-center gap-4">
              <div
                className="h-20 w-20 shrink-0 overflow-hidden rounded-full border-2"
                style={{ borderColor: cor }}
              >
                {avatarUrl ? (
                  <img src={avatarUrl} alt="" className="h-full w-full object-cover" />
                ) : (
                  <div
                    className="flex h-full w-full items-center justify-center font-display text-2xl"
                    style={{ backgroundColor: cor }}
                  >
                    {(name || '?').charAt(0).toUpperCase()}
                  </div>
                )}
              </div>
              <div className="flex-1">
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-ln-gray">
                  Foto de perfil
                </label>
                <label className="ln-btn-ghost cursor-pointer text-sm">
                  {uploading ? 'Enviando…' : '📷 Enviar foto'}
                  <input type="file" accept="image/*" className="hidden" onChange={handleFile} />
                </label>
              </div>
            </div>

            {/* Avatares da galera */}
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-ln-gray">
                Ou escolhe um boneco
              </p>
              <div className="flex flex-wrap gap-2">
                {avatarPresets.map((a) => (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => setAvatarUrl(a.src)}
                    className={`h-12 w-12 overflow-hidden rounded-full border-2 transition ${
                      avatarUrl === a.src ? 'border-ln-red' : 'border-ln-border'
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
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-ln-gray">
                Nome de exibição
              </label>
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
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-ln-gray">
                Cor de destaque
              </label>
              <div className="flex flex-wrap gap-2">
                {corPresets.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCor(c)}
                    className={`h-8 w-8 rounded-full border-2 transition ${
                      cor === c ? 'scale-110 border-white' : 'border-transparent'
                    }`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            </div>

            {/* Bio */}
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-ln-gray">
                Status / bio
              </label>
              <input
                className="ln-input"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Ex: só entro se for co-op"
                maxLength={60}
              />
            </div>

            {error && <p className="animate-shake text-sm text-ln-red">{error}</p>}

            <button type="submit" className="ln-btn-red w-full text-lg" disabled={loading || uploading}>
              {loading ? 'Entrando…' : 'Bora 🐒'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
