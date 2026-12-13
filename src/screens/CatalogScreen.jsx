import { useMemo, useState } from 'react'
import { assets } from '../data/assets'
import { CATEGORIES, STATUS } from '../data/constants'
import { BackgroundMascots } from '../components/Decor'
import ItemCard from '../components/ItemCard'
import SearchModal from '../components/SearchModal'
import ProfileModal from '../components/ProfileModal'
import Avatar from '../components/Avatar'

// Tela principal: header + abas de categoria + grade de itens + busca + perfil.
export default function CatalogScreen({ profile, catalog, onUpdateProfile, onSignOut }) {
  const { items, statuses, profiles, loading, localMode } = catalog
  const [category, setCategory] = useState('jogos')
  const [filter, setFilter] = useState('todos') // todos | meus | quero | consumindo | concluido
  const [showSearch, setShowSearch] = useState(false)
  const [showProfile, setShowProfile] = useState(false)

  const myStatusByItem = useMemo(() => {
    const map = {}
    for (const s of statuses) if (s.profile_id === profile.id) map[s.item_id] = s
    return map
  }, [statuses, profile.id])

  const othersByItem = useMemo(() => {
    const map = {}
    for (const s of statuses) {
      if (s.profile_id === profile.id) continue
      ;(map[s.item_id] ||= []).push(s)
    }
    return map
  }, [statuses, profile.id])

  const existingKeys = useMemo(
    () => new Set(items.map((i) => `${i.category}:${i.source}:${i.external_id}`)),
    [items],
  )

  const visibleItems = useMemo(() => {
    let list = items.filter((i) => i.category === category)
    if (filter === 'meus') list = list.filter((i) => myStatusByItem[i.id])
    else if (filter !== 'todos')
      list = list.filter((i) => myStatusByItem[i.id]?.status === filter)
    return list
  }, [items, category, filter, myStatusByItem])

  const counts = useMemo(() => {
    const c = {}
    for (const cat of CATEGORIES) c[cat.id] = items.filter((i) => i.category === cat.id).length
    return c
  }, [items])

  const myStats = useMemo(() => {
    const mine = statuses.filter((s) => s.profile_id === profile.id)
    const porStatus = {}
    const concluidoPorCat = {}
    for (const s of mine) {
      porStatus[s.status] = (porStatus[s.status] || 0) + 1
      if (s.status === 'concluido') {
        const item = items.find((i) => i.id === s.item_id)
        if (item) concluidoPorCat[item.category] = (concluidoPorCat[item.category] || 0) + 1
      }
    }
    return { porStatus, concluidoPorCat }
  }, [statuses, items, profile.id])

  async function addItem(normalized) {
    const saved = await catalog.addItem(normalized, profile.id)
    if (saved) await catalog.setStatus(saved.id, profile.id, { status: 'quero' })
  }

  const doodle = { borderRadius: '255px 15px 225px 15px / 15px 225px 15px 255px' }

  return (
    <div className="ln-bg relative min-h-full">
      <BackgroundMascots />

      {/* Header */}
      <header className="sticky top-0 z-30 border-b-2 border-ink bg-paper/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3">
          <img
            src={assets.lnIcon}
            alt="LN"
            className="h-10 w-10 border-2 border-ink"
            style={doodle}
          />
          <div className="mr-auto leading-tight">
            <h1 className="font-display text-2xl">FÉRIAS LN</h1>
            <p className="font-hand text-base text-ink-soft">
              {localMode ? '📓 modo local' : '🟢 tempo real'} · {profiles.length || 1} na galera
            </p>
          </div>

          <button onClick={() => setShowSearch(true)} className="ln-btn-primary text-sm">
            + Adicionar
          </button>
          <button
            onClick={() => setShowProfile(true)}
            className="flex items-center gap-2 border-2 border-ink bg-paper py-1 pl-1 pr-3 shadow-sketch-sm transition hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none"
            style={doodle}
          >
            <Avatar profile={profile} size={30} ring={false} />
            <span className="hidden font-display text-base sm:inline">{profile.display_name}</span>
          </button>
        </div>

        {/* Abas */}
        <div className="mx-auto flex max-w-6xl gap-2 overflow-x-auto px-4 pb-3">
          {CATEGORIES.map((c) => (
            <button
              key={c.id}
              onClick={() => setCategory(c.id)}
              className={`shrink-0 border-2 border-ink px-4 py-1.5 font-display text-base transition ${
                category === c.id
                  ? 'bg-ink text-paper shadow-sketch-sm'
                  : 'bg-paper text-ink-soft hover:bg-paper-2'
              }`}
              style={doodle}
            >
              {c.emoji} {c.label} <span className="opacity-60">{counts[c.id] || 0}</span>
            </button>
          ))}
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-5">
        {/* Filtros */}
        <div className="mb-4 flex flex-wrap gap-2">
          {[
            { id: 'todos', label: 'Todos' },
            { id: 'meus', label: '⭐ Meus' },
            ...STATUS.map((s) => ({ id: s.id, label: `${s.emoji} ${s.label}` })),
          ].map((f) => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              className={`border-2 border-ink px-3 py-1 font-hand text-base transition ${
                filter === f.id ? 'bg-ink text-paper' : 'bg-paper text-ink-soft hover:bg-paper-2'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {loading ? (
          <p className="py-20 text-center font-hand text-2xl text-ink-soft">Carregando a lista…</p>
        ) : visibleItems.length === 0 ? (
          <div className="py-20 text-center">
            <p className="mb-2 text-5xl opacity-30">
              {CATEGORIES.find((c) => c.id === category)?.emoji}
            </p>
            <p className="font-hand text-2xl text-ink-soft">
              {filter === 'todos'
                ? 'Lista vazia. Clica em "+ Adicionar" pra buscar.'
                : 'Nada aqui com esse filtro.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {visibleItems.map((item) => (
              <ItemCard
                key={item.id}
                item={item}
                myStatus={myStatusByItem[item.id]}
                othersStatus={othersByItem[item.id] || []}
                profiles={profiles.length ? profiles : [profile]}
                onSetStatus={(patch) => catalog.setStatus(item.id, profile.id, patch)}
                onClear={() => catalog.clearStatus(item.id, profile.id)}
                onRemove={() => {
                  if (confirm(`Remover "${item.title}" da lista de todos?`))
                    catalog.removeItem(item.id)
                }}
              />
            ))}
          </div>
        )}
      </main>

      {showSearch && (
        <SearchModal
          category={category}
          existingKeys={existingKeys}
          onAdd={addItem}
          onClose={() => setShowSearch(false)}
        />
      )}

      {showProfile && (
        <ProfileModal
          profile={profile}
          myStats={myStats}
          onSave={onUpdateProfile}
          onClose={() => setShowProfile(false)}
          onSignOut={onSignOut}
        />
      )}
    </div>
  )
}
