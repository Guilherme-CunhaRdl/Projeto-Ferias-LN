import { useState } from 'react'
import { avatarPresets, corPresets } from '../data/assets'
import { uploadAvatar } from '../lib/upload'
import { CATEGORIES, STATUS } from '../data/constants'
import Avatar from './Avatar'

// Modal de perfil: edição (nome, avatar, traço, bio) + estatísticas pessoais.
export default function ProfileModal({ profile, myStats, onSave, onClose, onSignOut }) {
  const [name, setName] = useState(profile.display_name)
  const [avatarUrl, setAvatarUrl] = useState(profile.avatar_url)
  const [cor, setCor] = useState(profile.cor || corPresets[0])
  const [bio, setBio] = useState(profile.bio || '')
  const [uploading, setUploading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  async function handleFile(e) {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    try {
      setAvatarUrl(await uploadAvatar(file))
    } catch (err) {
      setError('Falha no upload: ' + err.message)
    } finally {
      setUploading(false)
    }
  }

  async function save() {
    if (!name.trim()) {
      setError('O nome não pode ficar vazio.')
      return
    }
    setSaving(true)
    try {
      await onSave({ display_name: name.trim(), avatar_url: avatarUrl, cor, bio: bio.trim() })
      onClose()
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const preview = { ...profile, display_name: name, avatar_url: avatarUrl, cor }
  const doodle = { borderRadius: '255px 15px 225px 15px / 15px 225px 15px 255px' }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-ink/40 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div className="ln-card my-10 w-full max-w-lg p-6" onClick={(e) => e.stopPropagation()}>
        <div className="mb-5 flex items-center justify-between">
          <h2 className="ln-underline font-display text-3xl">Meu Perfil</h2>
          <button onClick={onClose} className="ln-btn-ghost px-3">
            ✕
          </button>
        </div>

        {/* Preview + estatísticas */}
        <div className="ln-card-2 mb-6 flex items-center gap-4 p-4">
          <Avatar profile={preview} size={72} />
          <div className="flex-1">
            <p className="font-display text-2xl">{name || 'Sem nome'}</p>
            {bio && <p className="font-hand text-lg text-ink-soft">{bio}</p>}
            <div className="mt-2 flex flex-wrap gap-3 font-hand text-base text-ink-soft">
              {CATEGORIES.map((c) => (
                <span key={c.id}>
                  {c.emoji} {myStats.concluidoPorCat[c.id] || 0}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="mb-6 grid grid-cols-3 gap-3 text-center">
          {STATUS.map((s) => (
            <div key={s.id} className="border-2 border-ink bg-paper p-3" style={doodle}>
              <p className="font-display text-3xl">{myStats.porStatus[s.id] || 0}</p>
              <p className="font-hand text-base text-ink-soft">
                {s.emoji} {s.label}
              </p>
            </div>
          ))}
        </div>

        {/* Edição */}
        <div className="space-y-4">
          <div className="flex items-center gap-4">
            <label className="ln-btn-ghost cursor-pointer text-sm">
              {uploading ? 'Enviando…' : '📷 Trocar foto'}
              <input type="file" accept="image/*" className="hidden" onChange={handleFile} />
            </label>
            <div className="flex flex-wrap gap-2">
              {avatarPresets.map((a) => (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => setAvatarUrl(a.src)}
                  className={`h-10 w-10 overflow-hidden border-2 bg-paper ${
                    avatarUrl === a.src ? 'border-ink shadow-sketch-sm' : 'border-ink/30'
                  }`}
                  style={doodle}
                >
                  <img src={a.src} alt={a.nome} className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1 block font-hand text-lg text-ink-soft">Nome</label>
            <input className="ln-input" value={name} onChange={(e) => setName(e.target.value)} maxLength={24} />
          </div>

          <div>
            <label className="mb-1 block font-hand text-lg text-ink-soft">Cor do traço</label>
            <div className="flex flex-wrap gap-2">
              {corPresets.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCor(c)}
                  className={`h-8 w-8 border-2 ${
                    cor === c ? 'scale-110 border-ink shadow-sketch-sm' : 'border-ink/30'
                  }`}
                  style={{ backgroundColor: c, ...doodle }}
                />
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1 block font-hand text-lg text-ink-soft">Status / bio</label>
            <input className="ln-input" value={bio} onChange={(e) => setBio(e.target.value)} maxLength={60} />
          </div>

          {error && <p className="animate-shake font-hand text-lg text-ink">{error}</p>}

          <div className="flex gap-3 pt-2">
            <button onClick={save} className="ln-btn-primary flex-1" disabled={saving || uploading}>
              {saving ? 'Salvando…' : 'Salvar'}
            </button>
            <button onClick={onSignOut} className="ln-btn-ghost">
              Sair
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
