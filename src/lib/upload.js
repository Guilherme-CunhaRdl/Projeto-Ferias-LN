import { supabase, supabaseReady } from './supabase'

// Faz upload de um avatar para o bucket público "avatars" e devolve a URL.
// Sem Supabase, converte a imagem em data URL (modo local).
export async function uploadAvatar(file) {
  if (!file) return null

  if (!supabaseReady) {
    return await fileToDataUrl(file)
  }

  const ext = file.name.split('.').pop() || 'png'
  const path = `${crypto.randomUUID()}.${ext}`
  const { error } = await supabase.storage
    .from('avatars')
    .upload(path, file, { cacheControl: '3600', upsert: false })
  if (error) throw error
  const { data } = supabase.storage.from('avatars').getPublicUrl(path)
  return data.publicUrl
}

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}
