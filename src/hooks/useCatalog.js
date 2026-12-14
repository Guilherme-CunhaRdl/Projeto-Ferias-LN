import { useCallback, useEffect, useRef, useState } from 'react'
import { supabase, supabaseReady } from '../lib/supabase'

const LS_ITEMS = 'ferias-ln-items'
const LS_STATUS = 'ferias-ln-status'
const LS_PROFILES = 'ferias-ln-profiles'
const LS_COMMENTS = 'ferias-ln-comments'
const LS_ACTIVITIES = 'ferias-ln-activities'
const LS_MESSAGES = 'ferias-ln-messages'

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
  const [comments, setComments] = useState(() => (supabaseReady ? [] : load(LS_COMMENTS)))
  const [activities, setActivities] = useState(() => (supabaseReady ? [] : load(LS_ACTIVITIES)))
  const [messages, setMessages] = useState(() => (supabaseReady ? [] : load(LS_MESSAGES)))
  const [loading, setLoading] = useState(supabaseReady)
  const localMode = !supabaseReady
  const persisted = useRef({ items, statuses, profiles, comments, activities, messages })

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
  useEffect(() => {
    if (localMode) save(LS_COMMENTS, comments)
    persisted.current.comments = comments
  }, [comments, localMode])
  useEffect(() => {
    if (localMode) save(LS_ACTIVITIES, activities)
    persisted.current.activities = activities
  }, [activities, localMode])
  useEffect(() => {
    if (localMode) save(LS_MESSAGES, messages)
    persisted.current.messages = messages
  }, [messages, localMode])

  // Carga inicial + Realtime (modo Supabase)
  useEffect(() => {
    if (!supabaseReady) return
    let active = true

    async function initialLoad() {
      setLoading(true)
      const [it, st, pr, cm, ac, ms] = await Promise.all([
        supabase.from('items').select('*').order('created_at', { ascending: false }),
        supabase.from('item_status').select('*'),
        supabase.from('profiles').select('*'),
        supabase.from('comments').select('*').order('created_at', { ascending: true }),
        supabase.from('activities').select('*').order('created_at', { ascending: false }).limit(100),
        supabase.from('messages').select('*').order('created_at', { ascending: true }).limit(300),
      ])
      if (!active) return
      setItems(it.data || [])
      setStatuses(st.data || [])
      setProfiles(pr.data || [])
      setComments(cm.data || [])
      setActivities(ac.data || [])
      setMessages(ms.data || [])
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
      .on('postgres_changes', { event: '*', schema: 'public', table: 'comments' }, (p) =>
        setComments((cur) => applyChange(cur, p, true)),
      )
      .on('postgres_changes', { event: '*', schema: 'public', table: 'activities' }, (p) =>
        setActivities((cur) => applyChange(cur, p)),
      )
      .on('postgres_changes', { event: '*', schema: 'public', table: 'messages' }, (p) =>
        setMessages((cur) => applyChange(cur, p, true)),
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

  // Registra uma atividade no feed (silenciosa — não bloqueia o fluxo).
  const logActivity = useCallback(
    async (profileId, tipo, itemId = null, data = {}) => {
      const row = { profile_id: profileId, tipo, item_id: itemId, data }
      if (localMode) {
        const local = { ...row, id: crypto.randomUUID(), created_at: new Date().toISOString() }
        setActivities((cur) => [local, ...cur].slice(0, 100))
        return
      }
      try {
        await supabase.from('activities').insert(row)
      } catch {
        /* feed é best-effort */
      }
    },
    [localMode],
  )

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
        logActivity(profileId, 'add', local.id, { title: local.title, category: local.category })
        return local
      }
      // Se o item já existe (adicionado por qualquer um), reaproveita em vez
      // de tentar inserir e tomar 409. Confere primeiro no banco.
      const { data: found } = await supabase
        .from('items')
        .select('*')
        .eq('category', normalized.category)
        .eq('source', normalized.source)
        .eq('external_id', normalized.external_id)
        .maybeSingle()
      if (found) {
        setItems((cur) => (cur.some((i) => i.id === found.id) ? cur : [found, ...cur]))
        return found
      }

      // upsert com ignoreDuplicates: se houver corrida, não estoura erro.
      const { data: upserted, error } = await supabase
        .from('items')
        .upsert(row, { onConflict: 'category,source,external_id', ignoreDuplicates: true })
        .select()
        .maybeSingle()

      // Em corrida (ignoreDuplicates não retorna a linha existente), busca de novo.
      let data = upserted
      if (!data) {
        const retry = await supabase
          .from('items')
          .select('*')
          .eq('category', normalized.category)
          .eq('source', normalized.source)
          .eq('external_id', normalized.external_id)
          .maybeSingle()
        data = retry.data
      }
      if (error && !data) throw error
      if (!data) return null

      setItems((cur) => [data, ...cur.filter((i) => i.id !== data.id)])
      logActivity(profileId, 'add', data.id, { title: data.title, category: data.category })
      return data
    },
    [localMode, logActivity],
  )

  const removeItem = useCallback(
    async (itemId) => {
      // Banco faz cascade/set null; aqui espelhamos pra UI ficar consistente.
      setItems((cur) => cur.filter((i) => i.id !== itemId))
      setStatuses((cur) => cur.filter((s) => s.item_id !== itemId))
      setComments((cur) => cur.filter((c) => c.item_id !== itemId))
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

      // Feed só quando o status em si muda (não em ajuste de nota/coop).
      if (patch.status && patch.status !== existing?.status) {
        const item = persisted.current.items.find((i) => i.id === itemId)
        logActivity(profileId, 'status', itemId, {
          status: patch.status,
          title: item?.title,
          category: item?.category,
        })
      }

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
    [localMode, logActivity],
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

  // Comentário em um item (+ registra no feed).
  const addComment = useCallback(
    async (itemId, profileId, texto) => {
      const clean = texto.trim()
      if (!clean) return
      const row = { item_id: itemId, profile_id: profileId, texto: clean }
      if (localMode) {
        const local = { ...row, id: crypto.randomUUID(), created_at: new Date().toISOString() }
        setComments((cur) => [...cur, local])
      } else {
        const { data } = await supabase.from('comments').insert(row).select().single()
        if (data) setComments((cur) => (cur.some((c) => c.id === data.id) ? cur : [...cur, data]))
      }
      const item = persisted.current.items.find((i) => i.id === itemId)
      logActivity(profileId, 'comment', itemId, { title: item?.title, category: item?.category, texto: clean })
    },
    [localMode, logActivity],
  )

  const removeComment = useCallback(
    async (commentId) => {
      setComments((cur) => cur.filter((c) => c.id !== commentId))
      if (!localMode) await supabase.from('comments').delete().eq('id', commentId)
    },
    [localMode],
  )

  // ---- Chat ----
  const sendMessage = useCallback(
    async (profileId, { canal = 'geral', texto = '', media_tipo = 'none', media_url = null, embed_provider = null }) => {
      if (!texto.trim() && media_tipo === 'none') return
      const row = {
        profile_id: profileId,
        canal,
        texto: texto.trim(),
        media_tipo,
        media_url,
        embed_provider,
      }
      if (localMode) {
        const local = { ...row, id: crypto.randomUUID(), created_at: new Date().toISOString() }
        setMessages((cur) => [...cur, local])
        return
      }
      const { data } = await supabase.from('messages').insert(row).select().single()
      if (data) setMessages((cur) => (cur.some((m) => m.id === data.id) ? cur : [...cur, data]))
    },
    [localMode],
  )

  const removeMessage = useCallback(
    async (id) => {
      setMessages((cur) => cur.filter((m) => m.id !== id))
      if (!localMode) await supabase.from('messages').delete().eq('id', id)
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
    comments,
    activities,
    messages,
    loading,
    localMode,
    addItem,
    removeItem,
    setStatus,
    clearStatus,
    addComment,
    removeComment,
    sendMessage,
    removeMessage,
    upsertLocalProfile,
  }
}

// Aplica um evento de realtime a uma lista mantendo-a consistente.
// append=true insere no fim (ordem cronológica, ex.: comentários).
function applyChange(list, payload, append = false) {
  const { eventType, new: newRow, old: oldRow } = payload
  if (eventType === 'INSERT') {
    if (list.some((r) => r.id === newRow.id)) return list
    return append ? [...list, newRow] : [newRow, ...list]
  }
  if (eventType === 'UPDATE') {
    return list.map((r) => (r.id === newRow.id ? newRow : r))
  }
  if (eventType === 'DELETE') {
    return list.filter((r) => r.id !== oldRow.id)
  }
  return list
}
