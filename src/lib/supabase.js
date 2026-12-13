import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabaseReady = Boolean(url && anonKey)

if (!supabaseReady) {
  // Não quebra o app — apenas avisa. O app roda em "modo local" até configurar.
  console.warn(
    '[Férias LN] Supabase não configurado. Preencha VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY no .env para habilitar o modo multiplayer.',
  )
}

export const supabase = supabaseReady
  ? createClient(url, anonKey, {
      realtime: { params: { eventsPerSecond: 5 } },
    })
  : null
