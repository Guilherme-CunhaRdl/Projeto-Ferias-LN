import { supabase, supabaseReady } from './supabase'

const MAX_IMG = 8 * 1024 * 1024 // 8 MB
const MAX_VIDEO = 50 * 1024 * 1024 // 50 MB
const IMG_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif']
const VIDEO_TYPES = ['video/mp4', 'video/webm', 'video/quicktime']

// Upload de imagem (avatar/banner/fundo/foto do chat) para um bucket público.
export async function uploadImage(file, bucket = 'avatars') {
  if (!file) return null
  if (!IMG_TYPES.includes(file.type)) throw new Error('Formato não suportado. Use PNG, JPG, WEBP ou GIF.')
  if (file.size > MAX_IMG) throw new Error(`Imagem muito grande (máx ${Math.round(MAX_IMG / 1024 / 1024)}MB).`)
  return putFile(file, bucket)
}

// Upload de vídeo curto (clipe) — até 50 MB.
export async function uploadVideo(file, bucket = 'chat') {
  if (!file) return null
  if (!VIDEO_TYPES.includes(file.type)) throw new Error('Vídeo precisa ser MP4, WEBM ou MOV.')
  if (file.size > MAX_VIDEO) throw new Error(`Vídeo muito grande (máx ${Math.round(MAX_VIDEO / 1024 / 1024)}MB).`)
  return putFile(file, bucket)
}

async function putFile(file, bucket) {
  if (!supabaseReady) return fileToDataUrl(file)
  const ext = (file.name.split('.').pop() || 'bin').toLowerCase()
  const path = `${crypto.randomUUID()}.${ext}`
  const { error } = await supabase.storage
    .from(bucket)
    .upload(path, file, { cacheControl: '3600', upsert: false, contentType: file.type })
  if (error) throw error
  return supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl
}

// Compat: nome antigo.
export const uploadAvatar = uploadImage

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

// ---------- Parse de links de clipe ----------
// Reconhece YouTube, Twitch (clips/vídeos) e Streamable; devolve o embed.
export function parseClipLink(url) {
  if (!url) return null
  try {
    const u = new URL(url.trim())
    const host = u.hostname.replace(/^www\./, '')

    // YouTube
    if (host === 'youtu.be') {
      const id = u.pathname.slice(1)
      if (id) return { provider: 'youtube', embed: `https://www.youtube.com/embed/${id}` }
    }
    if (host.endsWith('youtube.com')) {
      const id = u.searchParams.get('v') || u.pathname.split('/').pop()
      if (id) return { provider: 'youtube', embed: `https://www.youtube.com/embed/${id}` }
    }

    // Twitch (clips.twitch.tv/SLUG ou twitch.tv/.../clip/SLUG)
    if (host.endsWith('twitch.tv')) {
      const parent = typeof window !== 'undefined' ? window.location.hostname : 'localhost'
      let slug = null
      if (host === 'clips.twitch.tv') slug = u.pathname.slice(1)
      else if (u.pathname.includes('/clip/')) slug = u.pathname.split('/clip/')[1]
      if (slug) return { provider: 'twitch', embed: `https://clips.twitch.tv/embed?clip=${slug}&parent=${parent}` }
      // vídeo normal
      if (u.pathname.startsWith('/videos/')) {
        const vid = u.pathname.split('/videos/')[1]
        return { provider: 'twitch', embed: `https://player.twitch.tv/?video=${vid}&parent=${parent}` }
      }
    }

    // Streamable
    if (host.endsWith('streamable.com')) {
      const id = u.pathname.slice(1)
      if (id) return { provider: 'streamable', embed: `https://streamable.com/e/${id}` }
    }
  } catch {
    return null
  }
  return null
}
