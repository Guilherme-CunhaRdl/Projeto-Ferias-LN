import { useMemo } from 'react'
import { themeVars, shapeRadius } from '../data/themes'
import { STATUS } from '../data/constants'
import { computeProfileStats, BADGES, evaluateBadge } from '../data/achievements'

// "Resumo" do perfil (modal leve). Mostra o essencial com o tema da pessoa e
// um botão pra abrir a PÁGINA de perfil completa.
export default function ProfileSummary({ profile, items, statuses, comments, isMe, onClose, onEdit, onOpenFull }) {
  const theme = themeVars(profile.theme)
  const avatarRadius = shapeRadius(profile.avatar_shape)

  const stats = useMemo(
    () => computeProfileStats(profile.id, { statuses, comments, items }),
    [profile.id, statuses, comments, items],
  )
  const itemById = Object.fromEntries(items.map((i) => [i.id, i]))
  const featured = profile.featured_item_id ? itemById[profile.featured_item_id] : null
  const heroImg =
    profile.profile_bg || featured?.meta?.imagemGrande || featured?.image || profile.banner_url || null

  const topBadges = useMemo(
    () =>
      BADGES.map((b) => ({ def: b, ...evaluateBadge(b, stats) }))
        .filter((b) => b.unlocked)
        .slice(0, 6),
    [stats],
  )

  return (
    <div
      className="fixed inset-0 z-[70] flex items-start justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="my-10 w-full max-w-md animate-fade-up overflow-hidden rounded-2xl border-2"
        style={{ ...theme, borderColor: 'var(--accent)' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Hero */}
        <div className="relative">
          <div className="h-28 w-full" style={{ backgroundColor: 'var(--panel)' }}>
            {heroImg ? (
              <img src={heroImg} alt="" className="h-full w-full object-cover" />
            ) : (
              <div className="h-full w-full" style={{ background: 'linear-gradient(120deg, var(--accent), var(--panel))' }} />
            )}
            <div
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(to bottom, transparent 0%, transparent 30%, color-mix(in srgb, var(--bg) 50%, transparent) 70%, var(--bg) 100%)',
              }}
            />
          </div>
          <button
            onClick={onClose}
            className="absolute right-3 top-3 rounded-lg border-2 px-2 py-1 font-bold"
            style={{ borderColor: 'var(--text)', backgroundColor: 'var(--panel)', color: 'var(--text)' }}
          >
            ✕
          </button>
          {/* avatar + nível */}
          <div className="absolute left-5 -bottom-8">
            <div className="relative">
              <div className="h-20 w-20 overflow-hidden border-4 shadow-lg" style={{ borderColor: 'var(--bg)', backgroundColor: 'var(--accent)', borderRadius: avatarRadius }}>
                {profile.avatar_url ? (
                  <img src={profile.avatar_url} alt="" className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center font-display text-3xl font-bold text-white">
                    {(profile.display_name || '?').charAt(0).toUpperCase()}
                  </div>
                )}
              </div>
              <span
                className="absolute -bottom-1 -right-1 flex h-8 w-8 items-center justify-center rounded-full border-2 font-display text-sm font-bold"
                style={{ borderColor: 'var(--bg)', backgroundColor: 'var(--accent)', color: 'var(--accent-contrast)' }}
              >
                {stats.level}
              </span>
            </div>
          </div>
        </div>

        <div className="px-5 pb-5 pt-10">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="font-display text-2xl font-bold" style={{ color: 'var(--text)' }}>
                {profile.humor} {profile.display_name}
              </h2>
              {profile.tagline && (
                <p className="font-display italic" style={{ color: 'var(--accent)' }}>“{profile.tagline}”</p>
              )}
            </div>
            {isMe && (
              <button onClick={onEdit} className="shrink-0 rounded-lg border-2 px-2 py-1 text-sm font-semibold" style={{ borderColor: 'var(--accent)', color: 'var(--accent)' }}>
                ✏️
              </button>
            )}
          </div>

          {/* mini stats */}
          <div className="mt-3 grid grid-cols-3 gap-2">
            {STATUS.map((s) => (
              <div key={s.id} className="rounded-xl border-2 p-2 text-center" style={{ borderColor: 'var(--border)', backgroundColor: 'var(--panel)' }}>
                <p className="font-display text-xl font-bold" style={{ color: s.color }}>{stats.porStatus[s.id] || 0}</p>
                <p className="text-xs" style={{ color: 'var(--muted)' }}>{s.emoji} {s.label}</p>
              </div>
            ))}
          </div>

          {/* badges destaque */}
          {topBadges.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {topBadges.map((b) => (
                <span key={b.def.id} className="rounded-full border-2 px-2 py-0.5 text-sm" style={{ borderColor: 'var(--accent)' }} title={b.def.nome}>
                  {b.def.emoji}
                </span>
              ))}
            </div>
          )}

          <button onClick={onOpenFull} className="ln-btn-primary mt-4 w-full">
            Ver perfil completo →
          </button>
        </div>
      </div>
    </div>
  )
}
