import { useMemo } from 'react'
import { themeVars, shapeRadius } from '../data/themes'
import { CATEGORIES, STATUS, statusById, categoryById } from '../data/constants'
import { computeProfileStats, BADGES, evaluateBadge } from '../data/achievements'

// Página de perfil completa (estilo Steam/backloggd), aplicando o TEMA da pessoa.
// Hero de fundo (item destacado ou imagem), avatar com anel de nível, vitrine
// de favoritos, insígnias (badges), stats de gêneros e a lista por status.
export default function ProfilePage({ profile, items, statuses, comments, isMe, onBack, onEdit, onOpenItem }) {
  const theme = themeVars(profile.theme)
  const avatarRadius = shapeRadius(profile.avatar_shape)
  const tags = Array.isArray(profile.tags) ? profile.tags : []
  const pinnedIds = Array.isArray(profile.pinned) ? profile.pinned : []

  const itemById = useMemo(() => Object.fromEntries(items.map((i) => [i.id, i])), [items])
  const stats = useMemo(
    () => computeProfileStats(profile.id, { statuses, comments, items }),
    [profile.id, statuses, comments, items],
  )

  const mine = useMemo(() => statuses.filter((s) => s.profile_id === profile.id), [statuses, profile.id])
  const byStatus = useMemo(() => {
    const map = { quero: [], consumindo: [], concluido: [] }
    for (const s of mine) {
      const it = itemById[s.item_id]
      if (it) map[s.status]?.push({ item: it, st: s })
    }
    return map
  }, [mine, itemById])

  // Vitrine agrupada por categoria (até 5 por categoria — limite aplicado no editor).
  const pinned = pinnedIds.map((id) => itemById[id]).filter(Boolean)
  const pinnedByCat = useMemo(() => {
    const map = {}
    for (const it of pinned) (map[it.category] ||= []).push(it)
    return map
  }, [pinned])

  const featured = profile.featured_item_id ? itemById[profile.featured_item_id] : null
  // Fundo da PÁGINA (camada 2): só imagem custom; senão, cor do tema.
  const pageBg = profile.profile_bg || null
  // Banner (camada 1): faixa do topo.
  const bannerImg = profile.banner_url || null

  const badges = useMemo(() => BADGES.map((b) => ({ def: b, ...evaluateBadge(b, stats) })), [stats])
  const unlockedCount = badges.filter((b) => b.unlocked).length
  const maxGenero = Math.max(1, ...stats.topGeneros.map((g) => g.n))

  return (
    <div className="relative min-h-full" style={{ ...theme }}>
      {/* CAMADA 2 — fundo da página (arte decorativa atrás de tudo) */}
      {pageBg && (
        <div className="pointer-events-none fixed inset-0 z-0">
          <img src={pageBg} alt="" className="h-full w-full object-cover" />
          <div
            className="absolute inset-0"
            style={{ background: `color-mix(in srgb, var(--bg) 82%, transparent)` }}
          />
        </div>
      )}

      {/* Conteúdo acima do fundo */}
      <div className="relative z-10">
        {/* CAMADA 1 — banner do topo (emoldura o avatar) */}
        <div className="relative">
          <div className="relative h-44 w-full overflow-hidden sm:h-56">
            {bannerImg ? (
              <img src={bannerImg} alt="" className="h-full w-full object-cover" />
            ) : (
              <div className="h-full w-full" style={{ background: 'linear-gradient(120deg, var(--accent), transparent)' }} />
            )}
            {/* Fade suave: do topo transparente até derreter no fundo da página embaixo. */}
            <div
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(to bottom, transparent 0%, transparent 35%, color-mix(in srgb, var(--bg) 45%, transparent) 70%, color-mix(in srgb, var(--bg) 85%, transparent) 90%, var(--bg) 100%)',
              }}
            />
          </div>

          <div className="absolute left-0 right-0 top-0 flex items-center justify-between p-4">
            <button
              onClick={onBack}
              className="rounded-xl border-2 px-3 py-1.5 font-display font-semibold backdrop-blur"
              style={{ borderColor: 'var(--text)', backgroundColor: 'color-mix(in srgb, var(--panel) 70%, transparent)', color: 'var(--text)' }}
            >
              ← Voltar
            </button>
            {isMe && (
              <button
                onClick={onEdit}
                className="rounded-xl border-2 px-3 py-1.5 font-display font-semibold backdrop-blur"
                style={{ borderColor: 'var(--accent)', backgroundColor: 'color-mix(in srgb, var(--panel) 70%, transparent)', color: 'var(--accent)' }}
              >
                ✏️ Editar perfil
              </button>
            )}
          </div>
        </div>

      {/* CORPO */}
      <div className="mx-auto max-w-5xl px-4 pb-16">
        {/* Identidade */}
        <div className="-mt-16 flex flex-col gap-4 sm:flex-row sm:items-end">
          {/* Avatar com anel de nível */}
          <div className="relative shrink-0">
            <div
              className="h-32 w-32 overflow-hidden border-4 shadow-xl"
              style={{ borderColor: 'var(--accent)', backgroundColor: 'var(--panel)', borderRadius: avatarRadius }}
            >
              {profile.avatar_url ? (
                <img src={profile.avatar_url} alt="" className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full w-full items-center justify-center font-display text-5xl font-bold" style={{ color: 'var(--accent)' }}>
                  {(profile.display_name || '?').charAt(0).toUpperCase()}
                </div>
              )}
            </div>
            <span
              className="absolute -bottom-2 -right-2 flex h-11 w-11 items-center justify-center rounded-full border-4 font-display text-lg font-bold"
              style={{ borderColor: 'var(--bg)', backgroundColor: 'var(--accent)', color: 'var(--accent-contrast)' }}
              title={`Nível ${stats.level}`}
            >
              {stats.level}
            </span>
          </div>

          <div className="flex-1 pb-1">
            <h1 className="font-display text-4xl font-bold" style={{ color: 'var(--text)' }}>
              {profile.humor} {profile.display_name}
            </h1>
            {profile.tagline && (
              <p className="font-display text-xl italic" style={{ color: 'var(--accent)' }}>“{profile.tagline}”</p>
            )}
            {profile.bio && <p style={{ color: 'var(--muted)' }}>{profile.bio}</p>}
            {tags.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-2">
                {tags.map((t) => (
                  <span key={t} className="rounded-full border-2 px-3 py-0.5 text-sm font-semibold" style={{ borderColor: 'var(--accent)', color: 'var(--accent)' }}>
                    #{t}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Barra de nível/XP */}
        <div className="mt-5 rounded-2xl border-2 p-4" style={{ borderColor: 'var(--border)', backgroundColor: 'var(--panel)' }}>
          <div className="mb-1 flex items-baseline justify-between">
            <span className="font-display font-bold" style={{ color: 'var(--text)' }}>
              Nível {stats.level}
            </span>
            <span className="text-sm font-semibold" style={{ color: 'var(--muted)' }}>
              {stats.xp} XP · faltam {stats.xpForNext - stats.xpIntoLevel} pro nível {stats.level + 1}
            </span>
          </div>
          <div className="h-3 w-full overflow-hidden rounded-full" style={{ backgroundColor: 'var(--panel-2)' }}>
            <div className="h-full rounded-full transition-all" style={{ width: `${stats.progress * 100}%`, backgroundColor: 'var(--accent)' }} />
          </div>
        </div>

        {/* EM DESTAQUE (camada 3) — card de conteúdo, estilo "Jogo favorito" da Steam */}
        {featured && (
          <Section title="🌟 Em destaque">
            <button
              onClick={() => onOpenItem?.(featured)}
              className="flex w-full items-stretch gap-4 overflow-hidden rounded-2xl border-2 p-3 text-left transition hover:-translate-y-0.5"
              style={{ borderColor: 'var(--accent)', backgroundColor: 'var(--panel)' }}
            >
              <div className="h-40 w-28 shrink-0 overflow-hidden rounded-xl" style={{ backgroundColor: 'var(--bg)' }}>
                {featured.image && <img src={featured.image} alt="" className="h-full w-full object-cover" />}
              </div>
              <div className="flex flex-1 flex-col justify-center">
                <span className="text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--accent)' }}>
                  {categoryById[featured.category].emoji} {categoryById[featured.category].label}
                </span>
                <p className="font-display text-2xl font-bold" style={{ color: 'var(--text)' }}>{featured.title}</p>
                {featured.year && <p className="text-sm font-semibold" style={{ color: 'var(--muted)' }}>{featured.year}</p>}
                {featured.meta?.generos?.length > 0 && (
                  <p className="mt-1 text-sm" style={{ color: 'var(--muted)' }}>{featured.meta.generos.join(' · ')}</p>
                )}
                {/* status do dono nesse item */}
                {(() => {
                  const st = mine.find((m) => m.item_id === featured.id)
                  if (!st) return null
                  return (
                    <span className="mt-2 inline-block w-fit rounded-full px-3 py-0.5 text-sm font-bold text-white" style={{ backgroundColor: statusById[st.status].color }}>
                      {statusById[st.status].emoji} {statusById[st.status].label}
                      {st.nota != null && ` · nota ${st.nota}`}
                    </span>
                  )
                })()}
              </div>
            </button>
          </Section>
        )}

        {/* Grid de métricas resumo */}
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Metric n={stats.totalItens} label="na lista" theme />
          {STATUS.map((s) => (
            <Metric key={s.id} n={stats.porStatus[s.id] || 0} label={`${s.emoji} ${s.label}`} color={s.color} />
          ))}
        </div>

        {/* Vitrine por categoria (até 5 por categoria) */}
        {pinned.length > 0 && (
          <Section title="⭐ Vitrine de favoritos">
            <div className="space-y-4">
              {CATEGORIES.filter((c) => pinnedByCat[c.id]?.length).map((c) => (
                <div key={c.id}>
                  <p className="mb-2 font-display font-semibold" style={{ color: 'var(--text)' }}>
                    {c.emoji} {c.label}
                  </p>
                  <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
                    {pinnedByCat[c.id].map((it) => (
                      <button key={it.id} onClick={() => onOpenItem?.(it)} className="overflow-hidden rounded-xl border-2 transition hover:-translate-y-1" style={{ borderColor: 'var(--accent)' }} title={it.title}>
                        <div className="aspect-[2/3] w-full" style={{ backgroundColor: 'var(--panel)' }}>
                          {it.image && <img src={it.image} alt="" className="h-full w-full object-cover" />}
                        </div>
                        <p className="truncate px-1 py-1 text-center text-xs font-semibold" style={{ color: 'var(--text)' }}>
                          {it.title}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </Section>
        )}

        {/* Insígnias */}
        <Section title={`🎖️ Insígnias (${unlockedCount}/${badges.length})`}>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {badges.map((b) => (
              <div
                key={b.def.id}
                className="rounded-xl border-2 p-3"
                style={{
                  borderColor: b.unlocked ? 'var(--accent)' : 'var(--border)',
                  backgroundColor: 'var(--panel)',
                  opacity: b.unlocked ? 1 : 0.55,
                }}
                title={b.def.desc}
              >
                <div className="flex items-center gap-2">
                  <span className="text-2xl" style={{ filter: b.unlocked ? 'none' : 'grayscale(1)' }}>
                    {b.def.emoji}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-display text-sm font-bold" style={{ color: 'var(--text)' }}>
                      {b.def.nome}
                      {b.unlocked && b.maxTier > 1 && (
                        <span style={{ color: 'var(--accent)' }}> ·{'★'.repeat(b.currentTier)}</span>
                      )}
                    </p>
                    <p className="text-xs" style={{ color: 'var(--muted)' }}>
                      {b.next ? `${b.value}/${b.next}` : b.unlocked ? 'máximo!' : b.def.desc}
                    </p>
                  </div>
                </div>
                {b.next && (
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full" style={{ backgroundColor: 'var(--panel-2)' }}>
                    <div className="h-full rounded-full" style={{ width: `${b.progress * 100}%`, backgroundColor: 'var(--accent)' }} />
                  </div>
                )}
              </div>
            ))}
          </div>
        </Section>

        {/* Top gêneros */}
        {stats.topGeneros.length > 0 && (
          <Section title="📊 Gêneros favoritos">
            <div className="space-y-2 rounded-2xl border-2 p-4" style={{ borderColor: 'var(--border)', backgroundColor: 'var(--panel)' }}>
              {stats.topGeneros.map((g) => (
                <div key={g.nome} className="flex items-center gap-3">
                  <span className="w-28 shrink-0 truncate text-sm font-semibold" style={{ color: 'var(--text)' }}>{g.nome}</span>
                  <div className="h-3 flex-1 overflow-hidden rounded-full" style={{ backgroundColor: 'var(--panel-2)' }}>
                    <div className="h-full rounded-full" style={{ width: `${(g.n / maxGenero) * 100}%`, backgroundColor: 'var(--accent)' }} />
                  </div>
                  <span className="w-6 text-right text-sm font-bold" style={{ color: 'var(--muted)' }}>{g.n}</span>
                </div>
              ))}
            </div>
          </Section>
        )}

        {/* Concluídos por categoria */}
        <Section title="🗂️ Por categoria">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {CATEGORIES.map((c) => (
              <div key={c.id} className="rounded-xl border-2 p-3 text-center" style={{ borderColor: 'var(--border)', backgroundColor: 'var(--panel)' }}>
                <p className="font-display text-2xl font-bold" style={{ color: c.color }}>{stats.concluidoPorCat[c.id] || 0}</p>
                <p className="text-xs font-semibold" style={{ color: 'var(--muted)' }}>{c.emoji} {c.label} zerados</p>
              </div>
            ))}
          </div>
        </Section>

        {/* Lista por status */}
        {STATUS.map((s) => {
          const list = byStatus[s.id]
          if (!list?.length) return null
          return (
            <Section key={s.id} title={`${s.emoji} ${s.label} (${list.length})`}>
              <div className="grid grid-cols-3 gap-3 sm:grid-cols-5 md:grid-cols-6">
                {list.map(({ item, st }) => (
                  <button key={item.id} onClick={() => onOpenItem?.(item)} className="relative overflow-hidden rounded-lg border-2 transition hover:-translate-y-1" style={{ borderColor: 'var(--border)' }} title={item.title}>
                    <div className="aspect-[2/3] w-full" style={{ backgroundColor: 'var(--panel)' }}>
                      {item.image && <img src={item.image} alt="" className="h-full w-full object-cover" />}
                    </div>
                    {st.nota != null && (
                      <span className="absolute bottom-0 right-0 rounded-tl-md px-1 text-xs font-bold text-white" style={{ backgroundColor: statusById[st.status].color }}>
                        {st.nota}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </Section>
          )
        })}

        {stats.totalItens === 0 && (
          <p className="py-10 text-center font-display text-xl" style={{ color: 'var(--muted)' }}>
            Ainda não marcou nada. 👀
          </p>
        )}
        </div>
      </div>
    </div>
  )
}

function Section({ title, children }) {
  return (
    <section className="mt-7">
      <h2 className="ln-underline mb-3 inline-block font-display text-2xl font-bold" style={{ color: 'var(--text)' }}>
        {title}
      </h2>
      {children}
    </section>
  )
}

function Metric({ n, label, color }) {
  return (
    <div className="rounded-xl border-2 p-3 text-center" style={{ borderColor: 'var(--border)', backgroundColor: 'var(--panel)' }}>
      <p className="font-display text-3xl font-bold" style={{ color: color || 'var(--accent)' }}>{n}</p>
      <p className="text-xs font-semibold" style={{ color: 'var(--muted)' }}>{label}</p>
    </div>
  )
}
