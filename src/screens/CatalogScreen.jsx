import { useMemo, useState } from 'react'
import { assets } from '../data/assets'
import { CATEGORIES, STATUS } from '../data/constants'
import { computeProfileStats } from '../data/achievements'
import { BackgroundMascots } from '../components/Decor'
import ItemCard from '../components/ItemCard'
import ProfileModal from '../components/ProfileModal'
import ProfileSummary from '../components/ProfileSummary'
import ProfilePage from './ProfilePage'
import DetailsModal from '../components/DetailsModal'
import GaleraGrid from '../components/GaleraGrid'
import Feed from '../components/Feed'
import ChatScreen from './ChatScreen'
import ExploreScreen from './ExploreScreen'
import Avatar from '../components/Avatar'

// Tela principal: views (Lista / Explorar / Galera / Feed), abas de categoria,
// filtros, grade, detalhes, perfis (meu e dos outros) e social.
export default function CatalogScreen({ profile, catalog, onUpdateProfile, onSignOut }) {
  const { items, statuses, profiles, comments, activities, messages, loading, localMode } = catalog
  const [view, setView] = useState('lista') // lista | explorar | galera | feed
  const [category, setCategory] = useState('jogos')
  const [filter, setFilter] = useState('todos')
  const [showEditProfile, setShowEditProfile] = useState(false)
  const [summaryProfile, setSummaryProfile] = useState(null) // modal "resumo"
  const [pageProfile, setPageProfile] = useState(null) // página de perfil completa
  const [detailItem, setDetailItem] = useState(null)
  const [adding, setAdding] = useState(null)

  const catsShown = view === 'lista' || view === 'explorar'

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

  const savedByKey = useMemo(() => {
    const map = {}
    for (const i of items) map[`${i.category}:${i.source}:${i.external_id}`] = i
    return map
  }, [items])

  // Chaves dos itens que EU já tenho na lista (Opção A: "já adicionei").
  const myKeys = useMemo(() => {
    const set = new Set()
    for (const i of items) {
      if (myStatusByItem[i.id]) set.add(`${i.category}:${i.source}:${i.external_id}`)
    }
    return set
  }, [items, myStatusByItem])

  // Opção A: "Minha Lista" mostra só o que EU marquei (tenho status).
  const visibleItems = useMemo(() => {
    let list = items.filter((i) => i.category === category && myStatusByItem[i.id])
    if (filter !== 'todos' && filter !== 'meus')
      list = list.filter((i) => myStatusByItem[i.id]?.status === filter)
    return list
  }, [items, category, filter, myStatusByItem])

  // Contadores por categoria = só os MEUS itens.
  const counts = useMemo(() => {
    const c = {}
    for (const cat of CATEGORIES)
      c[cat.id] = items.filter((i) => i.category === cat.id && myStatusByItem[i.id]).length
    return c
  }, [items, myStatusByItem])

  // Itens que EU tenho status (pro seletor de favorito no editor).
  const myItems = useMemo(
    () => items.filter((i) => myStatusByItem[i.id]),
    [items, myStatusByItem],
  )

  // Perfil mais atual (profiles vem do realtime; profile é o meu salvo localmente).
  const profilesAll = profiles.length ? profiles : [profile]
  const me = profilesAll.find((p) => p.id === profile.id) || profile

  // XP de cada perfil (pra mostrar o nível nos cards da Galera).
  const xpByProfile = useMemo(() => {
    const map = {}
    for (const p of profilesAll) map[p.id] = computeProfileStats(p.id, { statuses, comments, items }).xp
    return map
  }, [profilesAll, statuses, comments, items])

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

  function statusForDetail(item) {
    if (!item) return null
    const saved = savedByKey[`${item.category}:${item.source}:${item.external_id}`]
    return saved ? myStatusByItem[saved.id] : null
  }
  function savedForDetail(item) {
    if (!item) return null
    return savedByKey[`${item.category}:${item.source}:${item.external_id}`] || null
  }

  async function setStatusFromDetail(item, statusId) {
    const key = `${item.category}:${item.source}:${item.external_id}`
    let saved = savedByKey[key]
    if (!saved) saved = await addNormalized(item, statusId)
    else await catalog.setStatus(saved.id, profile.id, { status: statusId })
  }

  // Abre o RESUMO do perfil (modal) — sempre pega a versão mais recente.
  function openProfile(p) {
    const fresh = profilesAll.find((x) => x.id === p.id) || p
    setSummaryProfile(fresh)
  }
  function openFullProfile(p) {
    const fresh = profilesAll.find((x) => x.id === p.id) || p
    setSummaryProfile(null)
    setPageProfile(fresh)
  }

  const activeCat = CATEGORIES.find((c) => c.id === category)

  const VIEWS = [
    { id: 'lista', label: '📋 Lista' },
    { id: 'explorar', label: '🧭 Explorar' },
    { id: 'galera', label: '👥 Galera' },
    { id: 'feed', label: '📣 Feed' },
    { id: 'chat', label: '💬 Chat' },
  ]

  // Página de perfil completa toma a tela inteira.
  if (pageProfile) {
    return (
      <>
        <ProfilePage
          profile={pageProfile}
          items={items}
          statuses={statuses}
          comments={comments}
          isMe={pageProfile.id === profile.id}
          onBack={() => setPageProfile(null)}
          onEdit={() => {
            setPageProfile(null)
            setShowEditProfile(true)
          }}
          onOpenItem={(item) => setDetailItem(item)}
        />
        {detailItem && (
          <DetailsModal
            item={detailItem}
            savedItem={savedForDetail(detailItem)}
            myStatus={statusForDetail(detailItem)}
            comments={comments}
            profiles={profilesAll}
            me={me}
            onClose={() => setDetailItem(null)}
            onSetStatus={setStatusFromDetail}
            onAddComment={(itemId, texto) => catalog.addComment(itemId, profile.id, texto)}
            onRemoveComment={(id) => catalog.removeComment(id)}
            onOpenProfile={(p) => {
              setDetailItem(null)
              openProfile(p)
            }}
          />
        )}
        {showEditProfile && (
          <ProfileModal
            profile={me}
            myItems={myItems}
            onSave={onUpdateProfile}
            onClose={() => setShowEditProfile(false)}
            onSignOut={onSignOut}
          />
        )}
      </>
    )
  }

  return (
    <div className="ln-bg relative min-h-full">
      <BackgroundMascots />

      {/* Header */}
      <header
        className="sticky top-0 z-30 border-b-2 border-ink backdrop-blur"
        style={{ backgroundColor: 'color-mix(in srgb, var(--bg) 92%, transparent)' }}
      >
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3">
          <img src={assets.lnIcon} alt="LN" className="h-10 w-10 rounded-xl border-2 border-ink" />
          <div className="mr-auto leading-tight">
            <h1 className="font-display text-2xl font-bold">FÉRIAS LN</h1>
            <p className="text-sm font-semibold text-ink-soft">
              {localMode ? '📓 modo local' : '🟢 tempo real'} · {profilesAll.length} na galera
            </p>
          </div>

          <button
            onClick={() => openProfile(me)}
            className="flex items-center gap-2 rounded-xl border-2 border-ink bg-paper py-1 pl-1 pr-3 shadow-sketch-sm transition hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none"
          >
            <Avatar profile={me} size={30} ring={false} />
            <span className="hidden font-display font-semibold sm:inline">{me.display_name}</span>
          </button>
        </div>

        {/* Toggle de view */}
        <div className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-4 sm:gap-2">
          {VIEWS.map((v) => (
            <button
              key={v.id}
              onClick={() => setView(v.id)}
              className={`-mb-0.5 shrink-0 border-b-4 px-3 py-2 font-display text-lg font-semibold transition ${
                view === v.id ? 'border-accent text-text' : 'border-transparent text-ink-faint hover:text-text'
              }`}
            >
              {v.label}
            </button>
          ))}
        </div>

        {/* Abas de categoria (só em Lista/Explorar) */}
        {catsShown && (
          <div className="mx-auto flex max-w-6xl gap-2 overflow-x-auto border-t-2 border-ink/10 px-4 py-3">
            {CATEGORIES.map((c) => (
              <button
                key={c.id}
                onClick={() => setCategory(c.id)}
                className="shrink-0 rounded-xl border-2 border-ink px-4 py-1.5 font-display font-semibold transition"
                style={
                  category === c.id ? { backgroundColor: c.color, color: '#fff' } : { background: 'var(--panel)' }
                }
              >
                {c.emoji} {c.label}
                {view === 'lista' && <span className="ml-1 opacity-70">{counts[c.id] || 0}</span>}
              </button>
            ))}
          </div>
        )}
      </header>

      <main className="mx-auto max-w-6xl px-4 py-5">
        {view === 'galera' && (
          <GaleraGrid
            profiles={profilesAll}
            statuses={statuses}
            meId={profile.id}
            onOpen={openProfile}
            xpByProfile={xpByProfile}
          />
        )}

        {view === 'feed' && (
          <Feed
            activities={activities}
            profiles={profilesAll}
            items={items}
            onOpenProfile={openProfile}
            onOpenItem={setDetailItem}
          />
        )}

        {view === 'chat' && (
          <ChatScreen
            me={me}
            profiles={profilesAll}
            messages={messages}
            onSend={(msg) => catalog.sendMessage(profile.id, msg)}
            onRemove={(id) => catalog.removeMessage(id)}
            onOpenProfile={openProfile}
          />
        )}

        {view === 'explorar' && (
          <ExploreScreen
            category={category}
            existingKeys={myKeys}
            adding={adding}
            onOpen={setDetailItem}
            onAdd={(item) => addNormalized(item, 'quero')}
          />
        )}

        {view === 'lista' && (
          <>
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <span className="mr-1 font-display font-semibold text-ink-soft">Minha lista:</span>
              {[
                { id: 'todos', label: 'Tudo', color: 'var(--accent)' },
                ...STATUS.map((s) => ({ id: s.id, label: `${s.emoji} ${s.label}`, color: s.color })),
              ].map((f) => (
                <button
                  key={f.id}
                  onClick={() => setFilter(f.id)}
                  className="rounded-full border-2 border-ink px-3 py-1 text-sm font-semibold transition"
                  style={filter === f.id ? { backgroundColor: f.color, color: '#fff' } : { background: 'var(--panel)' }}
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
                  {filter === 'todos'
                    ? 'Tua lista tá vazia aqui. Vai no Explorar e adiciona!'
                    : 'Nada com esse filtro.'}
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
                    profiles={profilesAll}
                    onOpen={setDetailItem}
                    onSetStatus={(patch) => catalog.setStatus(item.id, profile.id, patch)}
                    onClear={() => catalog.clearStatus(item.id, profile.id)}
                    onRemove={() => {
                      // Opção A: remover tira da MINHA lista (limpa meu status),
                      // sem apagar o item pros outros.
                      if (confirm(`Tirar "${item.title}" da tua lista?`))
                        catalog.clearStatus(item.id, profile.id)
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
          savedItem={savedForDetail(detailItem)}
          myStatus={statusForDetail(detailItem)}
          comments={comments}
          profiles={profilesAll}
          me={me}
          onClose={() => setDetailItem(null)}
          onSetStatus={setStatusFromDetail}
          onAddComment={(itemId, texto) => catalog.addComment(itemId, profile.id, texto)}
          onRemoveComment={(id) => catalog.removeComment(id)}
          onOpenProfile={(p) => {
            setDetailItem(null)
            openProfile(p)
          }}
        />
      )}

      {/* Resumo do perfil (modal leve) */}
      {summaryProfile && (
        <ProfileSummary
          profile={summaryProfile}
          items={items}
          statuses={statuses}
          comments={comments}
          isMe={summaryProfile.id === profile.id}
          onClose={() => setSummaryProfile(null)}
          onEdit={() => {
            setSummaryProfile(null)
            setShowEditProfile(true)
          }}
          onOpenFull={() => openFullProfile(summaryProfile)}
        />
      )}

      {showEditProfile && (
        <ProfileModal
          profile={me}
          myItems={myItems}
          onSave={onUpdateProfile}
          onClose={() => setShowEditProfile(false)}
          onSignOut={onSignOut}
        />
      )}
    </div>
  )
}
