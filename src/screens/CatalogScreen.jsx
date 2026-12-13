import { useMemo, useState } from 'react'
import { assets } from '../data/assets'
import { CATEGORIES, STATUS } from '../data/constants'
import { BackgroundMascots } from '../components/Decor'
import ItemCard from '../components/ItemCard'
import ProfileModal from '../components/ProfileModal'
import DetailsModal from '../components/DetailsModal'
import ExploreScreen from './ExploreScreen'
import Avatar from '../components/Avatar'

// Tela principal: duas views (Minha Lista / Explorar), abas de categoria,
// filtros, grade, detalhes e perfil.
export default function CatalogScreen({ profile, catalog, onUpdateProfile, onSignOut }) {
  const { items, statuses, profiles, loading, localMode } = catalog
  const [view, setView] = useState('lista') // 'lista' | 'explorar'
  const [category, setCategory] = useState('jogos')
  const [filter, setFilter] = useState('todos') // todos | meus | quero | consumindo | concluido
  const [showProfile, setShowProfile] = useState(false)
  const [detailItem, setDetailItem] = useState(null)
  const [adding, setAdding] = useState(null)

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

  // Mapa key→item salvo, pra saber o que já está na lista e achar o status.
  const savedByKey = useMemo(() => {
    const map = {}
    for (const i of items) map[`${i.category}:${i.source}:${i.external_id}`] = i
    return map
  }, [items])

  const existingKeys = useMemo(() => new Set(Object.keys(savedByKey)), [savedByKey])

  const visibleItems = useMemo(() => {
    let list = items.filter((i) => i.category === category)
    if (filter === 'meus') list = list.filter((i) => myStatusByItem[i.id])
    else if (filter !== 'todos') list = list.filter((i) => myStatusByItem[i.id]?.status === filter)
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

  // Adiciona um item normalizado (de explorar/detalhes) à lista + marca status.
  async function addNormalized(normalized, status = 'quero') {
    setAdding(normalized.external_id)
    try {
      const saved = await catalog.addItem(normalized, profile.id)
      if (saved) await catalog.setStatus(saved.id, profile.id, { status })
      return saved
    } finally {
      setAdding(null)
    }
  }

  // Resolve status do item mostrado no DetailsModal (pode ou não estar salvo).
  function statusForDetail(item) {
    if (!item) return null
    const saved = savedByKey[`${item.category}:${item.source}:${item.external_id}`]
    return saved ? myStatusByItem[saved.id] : null
  }

  // Ação de status vinda do DetailsModal (garante que o item existe antes).
  async function setStatusFromDetail(item, statusId) {
    const key = `${item.category}:${item.source}:${item.external_id}`
    let saved = savedByKey[key]
    if (!saved) saved = await addNormalized(item, statusId)
    else await catalog.setStatus(saved.id, profile.id, { status: statusId })
  }

  const activeCat = CATEGORIES.find((c) => c.id === category)

  return (
    <div className="ln-bg relative min-h-full">
      <BackgroundMascots />

      {/* Header */}
      <header className="sticky top-0 z-30 border-b-2 border-ink bg-paper/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3">
          <img src={assets.lnIcon} alt="LN" className="h-10 w-10 rounded-xl border-2 border-ink" />
          <div className="mr-auto leading-tight">
            <h1 className="font-display text-2xl font-bold">FÉRIAS LN</h1>
            <p className="text-sm font-semibold text-ink-soft">
              {localMode ? '📓 modo local' : '🟢 tempo real'} · {profiles.length || 1} na galera
            </p>
          </div>

          <button
            onClick={() => setShowProfile(true)}
            className="flex items-center gap-2 rounded-xl border-2 border-ink bg-paper py-1 pl-1 pr-3 shadow-sketch-sm transition hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none"
          >
            <Avatar profile={profile} size={30} ring={false} />
            <span className="hidden font-display font-semibold sm:inline">{profile.display_name}</span>
          </button>
        </div>

        {/* Toggle de view */}
        <div className="mx-auto flex max-w-6xl gap-2 px-4">
          {[
            { id: 'lista', label: '📋 Minha Lista' },
            { id: 'explorar', label: '🧭 Explorar' },
          ].map((v) => (
            <button
              key={v.id}
              onClick={() => setView(v.id)}
              className={`-mb-0.5 border-b-4 px-3 py-2 font-display text-lg font-semibold transition ${
                view === v.id ? 'border-accent text-ink' : 'border-transparent text-ink-faint hover:text-ink'
              }`}
            >
              {v.label}
            </button>
          ))}
        </div>

        {/* Abas de categoria */}
        <div className="mx-auto flex max-w-6xl gap-2 overflow-x-auto border-t-2 border-ink/10 px-4 py-3">
          {CATEGORIES.map((c) => (
            <button
              key={c.id}
              onClick={() => setCategory(c.id)}
              className="shrink-0 rounded-xl border-2 border-ink px-4 py-1.5 font-display font-semibold transition"
              style={
                category === c.id
                  ? { backgroundColor: c.color, color: '#fff' }
                  : { background: '#f7f4ec' }
              }
            >
              {c.emoji} {c.label}
              {view === 'lista' && <span className="ml-1 opacity-70">{counts[c.id] || 0}</span>}
            </button>
          ))}
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-5">
        {view === 'explorar' ? (
          <ExploreScreen
            category={category}
            existingKeys={existingKeys}
            adding={adding}
            onOpen={setDetailItem}
            onAdd={(item) => addNormalized(item, 'quero')}
          />
        ) : (
          <>
            {/* Filtros da lista */}
            <div className="mb-4 flex flex-wrap gap-2">
              {[
                { id: 'todos', label: 'Todos', color: '#141210' },
                { id: 'meus', label: '⭐ Meus', color: '#e8482b' },
                ...STATUS.map((s) => ({ id: s.id, label: `${s.emoji} ${s.label}`, color: s.color })),
              ].map((f) => (
                <button
                  key={f.id}
                  onClick={() => setFilter(f.id)}
                  className="rounded-full border-2 border-ink px-3 py-1 text-sm font-semibold transition"
                  style={
                    filter === f.id ? { backgroundColor: f.color, color: '#fff' } : { background: '#f7f4ec' }
                  }
                >
                  {f.label}
                </button>
              ))}
            </div>

            {loading ? (
              <p className="py-20 text-center font-display text-xl text-ink-faint">Carregando a lista…</p>
            ) : visibleItems.length === 0 ? (
              <div className="py-16 text-center">
                <p className="mb-3 text-5xl opacity-30">{activeCat?.emoji}</p>
                <p className="mb-4 font-display text-xl text-ink-faint">
                  {filter === 'todos' ? 'Nada aqui ainda.' : 'Nada com esse filtro.'}
                </p>
                <button onClick={() => setView('explorar')} className="ln-btn-primary">
                  🧭 Explorar {activeCat?.label.toLowerCase()}
                </button>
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
                    onOpen={setDetailItem}
                    onSetStatus={(patch) => catalog.setStatus(item.id, profile.id, patch)}
                    onClear={() => catalog.clearStatus(item.id, profile.id)}
                    onRemove={() => {
                      if (confirm(`Remover "${item.title}" da lista de todos?`)) catalog.removeItem(item.id)
                    }}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </main>

      {detailItem && (
        <DetailsModal
          item={detailItem}
          myStatus={statusForDetail(detailItem)}
          onClose={() => setDetailItem(null)}
          onSetStatus={setStatusFromDetail}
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
