import { useState } from 'react'
import { avatarPresets } from '../data/assets'
import { uploadImage } from '../lib/upload'
import {
  THEME_PRESETS,
  resolveTheme,
  themeVars,
  HUMORES,
  TAG_SUGESTOES,
  AVATAR_SHAPES,
  shapeRadius,
} from '../data/themes'
import { CATEGORIES, categoryById } from '../data/constants'

const PIN_POR_CATEGORIA = 5

// Editor de perfil em ABAS (Identidade / Aparência / Destaques), com preview
// ao vivo do tema no topo.
export default function ProfileModal({ profile, myItems, onSave, onClose, onSignOut }) {
  const [tab, setTab] = useState('identidade')
  const [name, setName] = useState(profile.display_name)
  const [avatarUrl, setAvatarUrl] = useState(profile.avatar_url)
  const [bannerUrl, setBannerUrl] = useState(profile.banner_url || null)
  const [humor, setHumor] = useState(profile.humor || '')
  const [bio, setBio] = useState(profile.bio || '')
  const [theme, setTheme] = useState(resolveTheme(profile.theme))
  const [tagline, setTagline] = useState(profile.tagline || '')
  const [tags, setTags] = useState(Array.isArray(profile.tags) ? profile.tags : [])
  const [tagInput, setTagInput] = useState('')
  const [avatarShape, setAvatarShape] = useState(profile.avatar_shape || 'rounded')
  const [pinned, setPinned] = useState(Array.isArray(profile.pinned) ? profile.pinned : [])
  const [featured, setFeatured] = useState(profile.featured_item_id || '')
  const [profileBg, setProfileBg] = useState(profile.profile_bg || null)
  const [uploading, setUploading] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  // Fixa/desafixa na vitrine, respeitando 5 POR CATEGORIA.
  function togglePin(item) {
    setPinned((cur) => {
      if (cur.includes(item.id)) return cur.filter((x) => x !== item.id)
      const naCat = cur.filter((id) => myItems.find((i) => i.id === id)?.category === item.category)
      if (naCat.length >= PIN_POR_CATEGORIA) return cur
      return [...cur, item.id]
    })
  }

  function addTag(raw) {
    const t = raw.trim().replace(/^#/, '').slice(0, 16)
    if (!t || tags.includes(t) || tags.length >= 8) return
    setTags([...tags, t])
    setTagInput('')
  }
  const removeTag = (t) => setTags(tags.filter((x) => x !== t))

  async function handleFile(e, kind) {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(kind)
    setError('')
    try {
      const url = await uploadImage(file)
      if (kind === 'avatar') setAvatarUrl(url)
      else if (kind === 'banner') setBannerUrl(url)
      else if (kind === 'bg') setProfileBg(url)
    } catch (err) {
      setError(err.message)
    } finally {
      setUploading('')
    }
  }

  async function save() {
    if (!name.trim()) {
      setError('O nome não pode ficar vazio.')
      setTab('identidade')
      return
    }
    setSaving(true)
    try {
      await onSave({
        display_name: name.trim(),
        avatar_url: avatarUrl,
        banner_url: bannerUrl,
        humor,
        bio: bio.trim(),
        tagline: tagline.trim(),
        tags,
        avatar_shape: avatarShape,
        pinned,
        featured_item_id: featured || null,
        profile_bg: profileBg,
        theme,
        cor: theme.accent,
        favorite_item_id: featured || null,
      })
      onClose()
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const preview = themeVars(theme)
  const itemsByCat = CATEGORIES.map((c) => ({
    cat: c,
    items: myItems.filter((i) => i.category === c.id),
  })).filter((g) => g.items.length)

  const TABS = [
    { id: 'identidade', label: '🙂 Identidade' },
    { id: 'aparencia', label: '🎨 Aparência' },
    { id: 'destaques', label: '⭐ Destaques' },
  ]

  return (
    <div
      className="fixed inset-0 z-[70] flex items-start justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div className="ln-card my-8 w-full max-w-lg animate-fade-up p-0" onClick={(e) => e.stopPropagation()}>
        {/* Preview com tema ao vivo */}
        <div className="overflow-hidden rounded-t-2xl">
          <div className="relative h-20" style={{ background: bannerUrl ? undefined : `linear-gradient(120deg, ${theme.accent}, ${theme.panel})` }}>
            {bannerUrl && <img src={bannerUrl} alt="" className="h-full w-full object-cover" />}
            <button onClick={onClose} className="absolute right-2 top-2 rounded-lg border-2 px-2 py-0.5 text-sm font-bold" style={{ borderColor: theme.text, backgroundColor: theme.panel, color: theme.text }}>
              ✕
            </button>
          </div>
          <div className="flex items-end gap-3 px-4 pb-3" style={{ ...preview }}>
            <div
              className="-mt-8 h-16 w-16 shrink-0 overflow-hidden border-4"
              style={{ borderColor: theme.bg, backgroundColor: theme.accent, borderRadius: shapeRadius(avatarShape) }}
            >
              {avatarUrl ? (
                <img src={avatarUrl} alt="" className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full w-full items-center justify-center font-display text-2xl font-bold text-white">
                  {(name || '?').charAt(0).toUpperCase()}
                </div>
              )}
            </div>
            <div className="pt-1">
              <p className="font-display text-lg font-bold" style={{ color: theme.text }}>{humor} {name || 'Teu nome'}</p>
              {tagline && <p className="text-sm italic" style={{ color: theme.accent }}>“{tagline}”</p>}
            </div>
          </div>
        </div>

        {/* Abas */}
        <div className="flex gap-1 border-b-2 border-ink px-3 pt-2">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`-mb-0.5 rounded-t-lg border-b-4 px-3 py-2 font-display text-sm font-semibold transition ${
                tab === t.id ? 'border-accent text-text' : 'border-transparent text-ink-faint hover:text-text'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="space-y-5 p-5">
          {/* ---------- IDENTIDADE ---------- */}
          {tab === 'identidade' && (
            <>
              <div className="flex flex-wrap items-center gap-2">
                <label className="ln-btn-ghost cursor-pointer text-sm">
                  {uploading === 'avatar' ? 'Enviando…' : '📷 Foto'}
                  <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" className="hidden" onChange={(e) => handleFile(e, 'avatar')} />
                </label>
                {avatarPresets.map((a) => (
                  <button key={a.id} type="button" onClick={() => setAvatarUrl(a.src)} className={`h-10 w-10 overflow-hidden rounded-xl border-2 bg-white ${avatarUrl === a.src ? 'border-accent shadow-sketch-sm' : 'border-ink/30'}`}>
                    <img src={a.src} alt={a.nome} className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>

              <div>
                <label className="mb-1 block font-display font-semibold text-ink-soft">Formato do avatar</label>
                <div className="flex gap-2">
                  {Object.keys(AVATAR_SHAPES).map((s) => (
                    <button key={s} type="button" onClick={() => setAvatarShape(s)} className={`flex h-11 w-11 items-center justify-center border-2 ${avatarShape === s ? 'border-accent shadow-sketch-sm' : 'border-ink/30'}`}>
                      <span className="h-6 w-6 bg-accent" style={{ borderRadius: shapeRadius(s) }} />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1 block font-display font-semibold text-ink-soft">Nome</label>
                <input className="ln-input" value={name} onChange={(e) => setName(e.target.value)} maxLength={24} />
              </div>

              <div>
                <label className="mb-1 block font-display font-semibold text-ink-soft">Humor</label>
                <div className="flex flex-wrap gap-1">
                  <button onClick={() => setHumor('')} className={`h-9 w-9 rounded-lg border-2 text-sm ${humor === '' ? 'border-accent' : 'border-ink/20'}`}>—</button>
                  {HUMORES.map((h) => (
                    <button key={h} onClick={() => setHumor(h)} className={`h-9 w-9 rounded-lg border-2 text-lg ${humor === h ? 'border-accent bg-paper-2' : 'border-ink/20'}`}>{h}</button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1 block font-display font-semibold text-ink-soft">Status / bio</label>
                <input className="ln-input" value={bio} onChange={(e) => setBio(e.target.value)} maxLength={80} placeholder="Ex: só entro se for co-op" />
              </div>

              <div>
                <label className="mb-1 block font-display font-semibold text-ink-soft">Lema (frase de destaque)</label>
                <input className="ln-input" value={tagline} onChange={(e) => setTagline(e.target.value)} maxLength={60} placeholder="Ex: gosta de joguinho com historinha" />
              </div>
            </>
          )}

          {/* ---------- APARÊNCIA ---------- */}
          {tab === 'aparencia' && (
            <>
              <div>
                <label className="mb-2 block font-display font-semibold text-ink-soft">Tema</label>
                <div className="mb-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {THEME_PRESETS.map((t) => {
                    const active = theme.bg === t.bg && theme.accent === t.accent
                    return (
                      <button key={t.id} onClick={() => setTheme({ bg: t.bg, panel: t.panel, accent: t.accent, text: t.text })} className={`flex items-center gap-2 rounded-xl border-2 p-2 text-left ${active ? 'border-accent shadow-sketch-sm' : 'border-ink/20'}`}>
                        <span className="flex gap-1">
                          <i className="h-5 w-5 rounded-full" style={{ backgroundColor: t.bg, border: '1px solid #0003' }} />
                          <i className="h-5 w-5 rounded-full" style={{ backgroundColor: t.accent }} />
                        </span>
                        <span className="text-xs font-semibold">{t.nome}</span>
                      </button>
                    )
                  })}
                </div>
                <div className="grid grid-cols-2 gap-3 rounded-xl border-2 border-ink/20 p-3 sm:grid-cols-4">
                  <ColorField label="Fundo" value={theme.bg} onChange={(v) => setTheme({ ...theme, bg: v })} />
                  <ColorField label="Cards" value={theme.panel} onChange={(v) => setTheme({ ...theme, panel: v })} />
                  <ColorField label="Destaque" value={theme.accent} onChange={(v) => setTheme({ ...theme, accent: v })} />
                  <ColorField label="Texto" value={theme.text} onChange={(v) => setTheme({ ...theme, text: v })} />
                </div>
              </div>

              <div>
                <label className="mb-1 block font-display font-semibold text-ink-soft">Banner (faixa — aparece no card e no resumo)</label>
                <div className="flex flex-wrap items-center gap-2">
                  <label className="ln-btn-ghost cursor-pointer text-sm">
                    {uploading === 'banner' ? 'Enviando…' : '🖼️ Enviar banner'}
                    <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" className="hidden" onChange={(e) => handleFile(e, 'banner')} />
                  </label>
                  {bannerUrl && <button onClick={() => setBannerUrl(null)} className="ln-btn-ghost text-sm">Remover</button>}
                </div>
              </div>

              <div>
                <label className="mb-1 block font-display font-semibold text-ink-soft">Fundo da página (só no perfil completo)</label>
                <div className="flex flex-wrap items-center gap-2">
                  <label className="ln-btn-ghost cursor-pointer text-sm">
                    {uploading === 'bg' ? 'Enviando…' : '🏞️ Enviar fundo'}
                    <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" className="hidden" onChange={(e) => handleFile(e, 'bg')} />
                  </label>
                  {profileBg && <button onClick={() => setProfileBg(null)} className="ln-btn-ghost text-sm">Remover</button>}
                </div>
                <p className="mt-1 text-xs text-ink-faint">Igual o plano de fundo da Steam — a arte preenche a página inteira.</p>
              </div>

              <p className="text-xs text-ink-faint">GIF ok em qualquer imagem · até 8MB</p>
            </>
          )}

          {/* ---------- DESTAQUES ---------- */}
          {tab === 'destaques' && (
            <>
              <div>
                <label className="mb-1 block font-display font-semibold text-ink-soft">Em destaque (card tipo "jogo favorito")</label>
                <select className="ln-input" value={featured} onChange={(e) => setFeatured(e.target.value)}>
                  <option value="">Nenhum</option>
                  {myItems.map((i) => (
                    <option key={i.id} value={i.id}>{categoryById[i.category].emoji} {i.title}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block font-display font-semibold text-ink-soft">
                  Vitrine de favoritos <span className="text-ink-faint">(até {PIN_POR_CATEGORIA} por categoria)</span>
                </label>
                {myItems.length === 0 ? (
                  <p className="text-sm text-ink-faint">Adiciona itens à tua lista pra fixar na vitrine.</p>
                ) : (
                  <div className="space-y-3">
                    {itemsByCat.map(({ cat, items }) => {
                      const naCat = pinned.filter((id) => myItems.find((i) => i.id === id)?.category === cat.id).length
                      return (
                        <div key={cat.id}>
                          <p className="mb-1 text-sm font-semibold text-ink-soft">
                            {cat.emoji} {cat.label} <span className="text-ink-faint">({naCat}/{PIN_POR_CATEGORIA})</span>
                          </p>
                          <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
                            {items.map((i) => {
                              const on = pinned.includes(i.id)
                              return (
                                <button key={i.id} type="button" onClick={() => togglePin(i)} className={`relative overflow-hidden rounded-lg border-2 ${on ? 'border-accent' : 'border-ink/20'}`} title={i.title}>
                                  <div className="aspect-[2/3] w-full bg-paper-2">
                                    {i.image && <img src={i.image} alt="" className={`h-full w-full object-cover ${on ? '' : 'opacity-60'}`} />}
                                  </div>
                                  {on && <span className="absolute right-0.5 top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-accent text-[10px] font-bold text-white">✓</span>}
                                </button>
                              )
                            })}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>

              <div>
                <label className="mb-1 block font-display font-semibold text-ink-soft">
                  Tags / gêneros <span className="text-ink-faint">({tags.length}/8)</span>
                </label>
                {tags.length > 0 && (
                  <div className="mb-2 flex flex-wrap gap-2">
                    {tags.map((t) => (
                      <button key={t} type="button" onClick={() => removeTag(t)} className="rounded-full border-2 border-accent px-3 py-0.5 text-sm font-semibold text-accent">#{t} ✕</button>
                    ))}
                  </div>
                )}
                <div className="flex gap-2">
                  <input className="ln-input" value={tagInput} onChange={(e) => setTagInput(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addTag(tagInput) } }} maxLength={16} placeholder="Digite e Enter (ex: Souls)" />
                  <button type="button" onClick={() => addTag(tagInput)} className="ln-btn-ghost px-3" disabled={!tagInput.trim()}>+</button>
                </div>
                <div className="mt-2 flex flex-wrap gap-1">
                  {TAG_SUGESTOES.filter((t) => !tags.includes(t)).slice(0, 10).map((t) => (
                    <button key={t} type="button" onClick={() => addTag(t)} className="rounded-full border border-ink/30 px-2 py-0.5 text-xs text-ink-soft hover:border-accent hover:text-accent">+ {t}</button>
                  ))}
                </div>
              </div>
            </>
          )}

          {error && <p className="animate-shake font-semibold text-accent">{error}</p>}

          <div className="flex gap-3 border-t-2 border-ink/10 pt-4">
            <button onClick={save} className="ln-btn-primary flex-1" disabled={saving || uploading}>
              {saving ? 'Salvando…' : 'Salvar'}
            </button>
            <button onClick={onSignOut} className="ln-btn-ghost">Sair</button>
          </div>
        </div>
      </div>
    </div>
  )
}

function ColorField({ label, value, onChange }) {
  return (
    <label className="flex flex-col items-center gap-1 text-xs font-semibold text-ink-soft">
      {label}
      <input type="color" value={toHex(value)} onChange={(e) => onChange(e.target.value)} className="h-9 w-full cursor-pointer rounded-lg border-2 border-ink/20 bg-transparent" />
    </label>
  )
}

function toHex(c) {
  if (!c) return '#000000'
  if (c.startsWith('#')) return c.length === 4 ? '#' + [...c.slice(1)].map((x) => x + x).join('') : c
  const m = /rgb\((\d+),\s*(\d+),\s*(\d+)\)/.exec(c)
  if (!m) return '#000000'
  return '#' + [m[1], m[2], m[3]].map((n) => Number(n).toString(16).padStart(2, '0')).join('')
}
