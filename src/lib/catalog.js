// Camada de busca em APIs externas. Cada busca retorna uma lista normalizada
// no formato { source, external_id, title, year, image, meta, category }.

const RAWG_KEY = import.meta.env.VITE_RAWG_KEY
const TMDB_KEY = import.meta.env.VITE_TMDB_KEY
const TMDB_IMG = 'https://image.tmdb.org/t/p/w342'

async function getJson(url) {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`Falha na busca (${res.status})`)
  return res.json()
}

// ---------- JOGOS (RAWG) ----------
export async function searchGames(query) {
  if (!RAWG_KEY) throw new Error('VITE_RAWG_KEY não configurada')
  const url = `https://api.rawg.io/api/games?key=${RAWG_KEY}&search=${encodeURIComponent(
    query,
  )}&page_size=12`
  const data = await getJson(url)
  return (data.results || []).map((g) => ({
    source: 'rawg',
    external_id: String(g.id),
    category: 'jogos',
    title: g.name,
    year: g.released ? g.released.slice(0, 4) : '',
    image: g.background_image || null,
    meta: {
      plataformas: (g.platforms || []).map((p) => p.platform.name).slice(0, 4),
      generos: (g.genres || []).map((x) => x.name).slice(0, 3),
      metacritic: g.metacritic ?? null,
    },
  }))
}

// ---------- FILMES (TMDB) ----------
export async function searchMovies(query) {
  if (!TMDB_KEY) throw new Error('VITE_TMDB_KEY não configurada')
  const url = `https://api.themoviedb.org/3/search/movie?api_key=${TMDB_KEY}&language=pt-BR&query=${encodeURIComponent(
    query,
  )}`
  const data = await getJson(url)
  return (data.results || []).map((m) => ({
    source: 'tmdb',
    external_id: String(m.id),
    category: 'filmes',
    title: m.title || m.original_title,
    year: m.release_date ? m.release_date.slice(0, 4) : '',
    image: m.poster_path ? TMDB_IMG + m.poster_path : null,
    meta: {
      sinopse: m.overview || '',
      nota_tmdb: m.vote_average ? Number(m.vote_average.toFixed(1)) : null,
    },
  }))
}

// ---------- SÉRIES (TMDB) ----------
export async function searchSeries(query) {
  if (!TMDB_KEY) throw new Error('VITE_TMDB_KEY não configurada')
  const url = `https://api.themoviedb.org/3/search/tv?api_key=${TMDB_KEY}&language=pt-BR&query=${encodeURIComponent(
    query,
  )}`
  const data = await getJson(url)
  return (data.results || []).map((s) => ({
    source: 'tmdb',
    external_id: String(s.id),
    category: 'series',
    title: s.name || s.original_name,
    year: s.first_air_date ? s.first_air_date.slice(0, 4) : '',
    image: s.poster_path ? TMDB_IMG + s.poster_path : null,
    meta: {
      sinopse: s.overview || '',
      nota_tmdb: s.vote_average ? Number(s.vote_average.toFixed(1)) : null,
    },
  }))
}

// ---------- ANIMES (Jikan / MyAnimeList) ----------
export async function searchAnime(query) {
  const url = `https://api.jikan.moe/v4/anime?q=${encodeURIComponent(query)}&limit=12&sfw`
  const data = await getJson(url)
  return (data.data || []).map((a) => ({
    source: 'jikan',
    external_id: String(a.mal_id),
    category: 'animes',
    title: a.title_english || a.title,
    year: a.year ? String(a.year) : a.aired?.prop?.from?.year ? String(a.aired.prop.from.year) : '',
    image: a.images?.jpg?.image_url || null,
    meta: {
      episodios: a.episodes ?? null,
      tipo: a.type || '',
      nota_mal: a.score ?? null,
    },
  }))
}

export const searchByCategory = {
  jogos: searchGames,
  filmes: searchMovies,
  series: searchSeries,
  animes: searchAnime,
}
