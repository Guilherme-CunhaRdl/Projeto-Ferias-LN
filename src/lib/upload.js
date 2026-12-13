import { supabase, supabaseReady } from './supabase'

const MAX_BYTES = 8 * 1024 * 1024 // 8 MB (permite GIFs, sem estourar o Storage)
const ACCEPTED = ['image/png', 'image/jpeg', 'image/webp', 'image/gif']

// Faz upload de uma imagem (avatar OU banner) para o bucket público "avatars".
// Aceita PNG/JPG/WEBP/GIF. Sem Supabase, usa data URL (modo local) — mas
// GIFs grandes em data URL podem pesar no localStorage, então avisamos.
export async function uploadImage(file) {
  if (!file) return null

  if (!ACCEPTED.includes(file.type)) {
    throw new Error('Formato não suportado. Use PNG, JPG, WEBP ou GIF.')
  }
  if (file.size > MAX_BYTES) {
    throw new Error(`Imagem muito grande (máx ${Math.round(MAX_BYTES / 1024 / 1024)}MB).`)
  }

  if (!supabaseReady) {
    return await fileToDataUrl(file)
  }

  const ext = (file.name.split('.').pop() || 'png').toLowerCase()
  const path = `${crypto.randomUUID()}.${ext}`
  const { error } = await supabase.storage
    .from('avatars')
    .upload(path, file, { cacheControl: '3600', upsert: false, contentType: file.type })
  if (error) throw error
  const { data } = supabase.storage.from('avatars').getPublicUrl(path)
  return data.publicUrl
}

// Compat: nome antigo usado em telas existentes.
export const uploadAvatar = uploadImage

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}
