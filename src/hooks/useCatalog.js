import { useCallback, useEffect, useRef, useState } from 'react'
import { supabase, supabaseReady } from '../lib/supabase'

const LS_ITEMS = 'ferias-ln-items'
const LS_STATUS = 'ferias-ln-status'
const LS_PROFILES = 'ferias-ln-profiles'

function load(key) {
  try {
    return JSON.parse(localStorage.getItem(key)) || []
  } catch {
    return []
  }
}
function save(key, val) {
  localStorage.setItem(key, JSON.stringify(val))
}

// Hook central: itens compartilhados, status por pessoa e perfis.
// Usa Supabase quando configurado; senão cai em localStorage (modo offline/dev).
export function useCatalog() {
  const [items, setItems] = useState(() => (supabaseReady ? [] : load(LS_ITEMS)))
  const [statuses, setStatuses] = useState(() => (supabaseReady ? [] : load(LS_STATUS)))
  const [profiles, setProfiles] = useState(() => (supabaseReady ? [] : load(LS_PROFILES)))
  const [loading, setLoading] = useState(supabaseReady)
  const localMode = !supabaseReady
  const persisted = useRef({ items, statuses, profiles })

  // Persistência local (modo offline)
  useEffect(() => {
    if (localMode) save(LS_ITEMS, items)
    persisted.current.items = items
  }, [items, localMode])
  useEffect(() => {
    if (localMode) save(LS_STATUS, statuses)
    persisted.current.statuses = statuses
  }, [statuses, localMode])
  useEffect(() => {
    if (localMode) save(LS_PROFILES, profiles)
    persisted.current.profiles = profiles
  }, [profiles, localMode])

  // Carga inicial + Realtime (modo Supabase)
  useEffect(() => {
    if (!supabaseReady) return
    let active = true

    async function initialLoad() {
      setLoading(true)
      const [it, st, pr] = await Promise.all([
        supabase.from('items').select('*').order('created_at', { ascending: false }),
        supabase.from('item_status').select('*'),
        supabase.from('profiles').select('*'),
      ])
      if (!active) return
      setItems(it.data || [])
      setStatuses(st.data || [])
      setProfiles(pr.data || [])
      setLoading(false)
    }
    initialLoad()

    const channel = supabase
      .channel('ferias-ln')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'items' }, (p) =>
        setItems((cur) => applyChange(cur, p)),
      )
      .on('postgres_changes', { event: '*', schema: 'public', table: 'item_status' }, (p) =>
        setStatuses((cur) => applyChange(cur, p)),
      )
      .on('postgres_changes', { event: '*', schema: 'public', table: 'profiles' }, (p) =>
        setProfiles((cur) => applyChange(cur, p)),
      )
      .subscribe()

    // Fallback: re-sincroniza a cada 15s caso o realtime falhe
    const poll = setInterval(initialLoad, 15000)

    return () => {
      active = false
      clearInterval(poll)
      supabase.removeChannel(channel)
    }
  }, [])

  // ---- Ações ----

  // Adiciona um item do catálogo à lista compartilhada (ou retorna o existente).
  const addItem = useCallback(
    async (normalized, profileId) => {
      const existing = persisted.current.items.find(
        (i) =>
          i.category === normalized.category &&
          i.source === normalized.source &&
          i.external_id === normalized.external_id,
      )
      if (existing) return existing

      const row = { ...normalized, added_by: profileId }

      if (localMode) {
        const local = { ...row, id: crypto.randomUUID(), created_at: new Date().toISOString() }
        setItems((cur) => [local, ...cur])
        return local
      }
      const { data, error } = await supabase.from('items').insert(row).select().single()
      if (error) {
        // corrida: alguém inseriu o mesmo item — busca o existente
        const { data: found } = await supabase
          .from('items')
          .select('*')
          .eq('category', normalized.category)
          .eq('source', normalized.source)
          .eq('external_id', normalized.external_id)
          .maybeSingle()
        return found
      }
      setItems((cur) => [data, ...cur.filter((i) => i.id !== data.id)])
      return data
    },
    [localMode],
  )

  const removeItem = useCallback(
    async (itemId) => {
      setItems((cur) => cur.filter((i) => i.id !== itemId))
      setStatuses((cur) => cur.filter((s) => s.item_id !== itemId))
      if (!localMode) await supabase.from('items').delete().eq('id', itemId)
    },
    [localMode],
  )

  // Define/atualiza o status de um item para o perfil atual.
  const setStatus = useCallback(
    async (itemId, profileId, patch) => {
      const existing = persisted.current.statuses.find(
        (s) => s.item_id === itemId && s.profile_id === profileId,
      )
      const merged = {
        item_id: itemId,
        profile_id: profileId,
        status: 'quero',
        nota: null,
        coop: false,
        ...existing,
        ...patch,
        updated_at: new Date().toISOString(),
      }

      // Atualização otimista
      setStatuses((cur) => {
        const rest = cur.filter((s) => !(s.item_id === itemId && s.profile_id === profileId))
        return [...rest, merged]
      })

      if (localMode) return
      await supabase
        .from('item_status')
        .upsert(
          {
            item_id: itemId,
            profile_id: profileId,
            status: merged.status,
            nota: merged.nota,
            coop: merged.coop,
          },
          { onConflict: 'item_id,profile_id' },
        )
    },
    [localMode],
  )

  const clearStatus = useCallback(
    async (itemId, profileId) => {
      setStatuses((cur) =>
        cur.filter((s) => !(s.item_id === itemId && s.profile_id === profileId)),
      )
      if (!localMode)
        await supabase
          .from('item_status')
          .delete()
          .eq('item_id', itemId)
          .eq('profile_id', profileId)
    },
    [localMode],
  )

  // Mantém a lista de perfis atualizada no modo local quando o próprio perfil muda.
  const upsertLocalProfile = useCallback(
    (profile) => {
      if (!profile) return
      setProfiles((cur) => {
        const rest = cur.filter((p) => p.id !== profile.id)
        return [...rest, profile]
      })
    },
    [],
  )

  return {
    items,
    statuses,
    profiles,
    loading,
    localMode,
    addItem,
    removeItem,
    setStatus,
    clearStatus,
    upsertLocalProfile,
  }
}

// Aplica um evento de realtime a uma lista mantendo-a consistente.
function applyChange(list, payload) {
  const { eventType, new: newRow, old: oldRow } = payload
  if (eventType === 'INSERT') {
    if (list.some((r) => r.id === newRow.id)) return list
    return [newRow, ...list]
  }
  if (eventType === 'UPDATE') {
    return list.map((r) => (r.id === newRow.id ? newRow : r))
  }
  if (eventType === 'DELETE') {
    return list.filter((r) => r.id !== oldRow.id)
  }
  return list
}
