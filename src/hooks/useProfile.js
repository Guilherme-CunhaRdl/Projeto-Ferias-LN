import { useCallback, useEffect, useState } from 'react'
import { supabase, supabaseReady } from '../lib/supabase'

const LS_KEY = 'ferias-ln-profile'

function loadLocal() {
  try {
    return JSON.parse(localStorage.getItem(LS_KEY)) || null
  } catch {
    return null
  }
}

function saveLocal(profile) {
  if (profile) localStorage.setItem(LS_KEY, JSON.stringify(profile))
  else localStorage.removeItem(LS_KEY)
}

// Gerencia o perfil ativo (quem está usando o app neste dispositivo).
export function useProfile() {
  const [profile, setProfile] = useState(() => loadLocal())
  const [loading, setLoading] = useState(false)

  // Revalida o perfil salvo contra o servidor no load.
  useEffect(() => {
    if (!profile || !supabaseReady) return
    supabase
      .from('profiles')
      .select('*')
      .eq('id', profile.id)
      .maybeSingle()
      .then(({ data }) => {
        if (data) {
          setProfile(data)
          saveLocal(data)
        }
      })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Cria um novo perfil (ou escolhe o existente pelo nome).
  const createProfile = useCallback(async (fields) => {
    setLoading(true)
    try {
      if (!supabaseReady) {
        const local = { id: crypto.randomUUID(), ...fields }
        setProfile(local)
        saveLocal(local)
        return local
      }
      const { data, error } = await supabase
        .from('profiles')
        .insert(fields)
        .select()
        .single()
      if (error) throw error
      setProfile(data)
      saveLocal(data)
      return data
    } finally {
      setLoading(false)
    }
  }, [])

  // Entra num perfil JÁ EXISTENTE (Opção A: escolher da lista) — sem criar outro.
  const selectProfile = useCallback(async (existing) => {
    if (!existing) return null
    // Busca a versão mais fresca no servidor, se possível.
    if (supabaseReady) {
      const { data } = await supabase.from('profiles').select('*').eq('id', existing.id).maybeSingle()
      const chosen = data || existing
      setProfile(chosen)
      saveLocal(chosen)
      return chosen
    }
    setProfile(existing)
    saveLocal(existing)
    return existing
  }, [])

  const updateProfile = useCallback(
    async (patch) => {
      if (!profile) return
      const next = { ...profile, ...patch }
      setProfile(next)
      saveLocal(next)
      if (supabaseReady) {
        await supabase.from('profiles').update(patch).eq('id', profile.id)
      }
      return next
    },
    [profile],
  )

  const signOut = useCallback(() => {
    setProfile(null)
    saveLocal(null)
  }, [])

  return { profile, loading, createProfile, selectProfile, updateProfile, signOut }
}
