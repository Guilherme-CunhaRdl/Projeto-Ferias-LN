// Camada de busca/exploração em APIs externas. Tudo é normalizado para
// { source, external_id, title, year, image, meta, category }.

const RAWG_KEY = import.meta.env.VITE_RAWG_KEY
const TMDB_KEY = import.meta.env.VITE_TMDB_KEY
const TMDB_IMG = 'https://image.tmdb.org/t/p/w342'
const TMDB_IMG_BIG = 'https://image.tmdb.org/t/p/w780'

async function getJson(url, { timeout = 12000 } = {}) {
  const ctrl = new AbortController()
  const t = setTimeout(() => ctrl.abort(), timeout)
  try {
    const res = await fetch(url, { signal: ctrl.signal })
    if (!res.ok) throw new Error(`Falha na requisição (${res.status})`)
    return await res.json()
  } catch (e) {
    if (e.name === 'AbortError') throw new Error('A API demorou demais pra responder. Tenta de novo.')
    throw e
  } finally {
    clearTimeout(t)
  }
}

// ---------- Normalizadores ----------
function normGame(g) {
  return {
    source: 'rawg',
    external_id: String(g.id),
    category: 'jogos',
    title: g.name,
    year: g.released ? g.released.slice(0, 4) : '',
    image: g.background_image || null,
    meta: {
      plataformas: (g.platforms || []).map((p) => p.platform.name).slice(0, 5),
      generos: (g.genres || []).map((x) => x.name).slice(0, 3),
      metacritic: g.metacritic ?? null,
      rating: g.rating ?? null,
    },
  }
}
function normMovie(m) {
  return {
    source: 'tmdb',
    external_id: String(m.id),
    category: 'filmes',
    title: m.title || m.original_title,
    year: m.release_date ? m.release_date.slice(0, 4) : '',
    image: m.poster_path ? TMDB_IMG + m.poster_path : null,
    meta: { sinopse: m.overview || '', nota_tmdb: m.vote_average ? Number(m.vote_average.toFixed(1)) : null },
  }
}
function normSeries(s) {
  return {
    source: 'tmdb',
    external_id: String(s.id),
    category: 'series',
    title: s.name || s.original_name,
    year: s.first_air_date ? s.first_air_date.slice(0, 4) : '',
    image: s.poster_path ? TMDB_IMG + s.poster_path : null,
    meta: { sinopse: s.overview || '', nota_tmdb: s.vote_average ? Number(s.vote_average.toFixed(1)) : null },
  }
}
function normAnime(a) {
  return {
    source: 'jikan',
    external_id: String(a.mal_id),
    category: 'animes',
    title: a.title_english || a.title,
    year: a.year ? String(a.year) : a.aired?.prop?.from?.year ? String(a.aired.prop.from.year) : '',
    image: a.images?.jpg?.large_image_url || a.images?.jpg?.image_url || null,
    meta: {
      sinopse: a.synopsis || '',
      episodios: a.episodes ?? null,
      tipo: a.type || '',
      nota_mal: a.score ?? null,
      generos: (a.genres || []).map((g) => g.name).slice(0, 3),
    },
  }
}

// =====================================================================
// BUSCA POR NOME
// =====================================================================
export async function searchGames(query) {
  const url = `https://api.rawg.io/api/games?key=${RAWG_KEY}&search=${encodeURIComponent(query)}&page_size=12`
  return (await getJson(url)).results?.map(normGame) || []
}
export async function searchMovies(query) {
  const url = `https://api.themoviedb.org/3/search/movie?api_key=${TMDB_KEY}&language=pt-BR&query=${encodeURIComponent(query)}`
  return (await getJson(url)).results?.map(normMovie) || []
}
export async function searchSeries(query) {
  const url = `https://api.themoviedb.org/3/search/tv?api_key=${TMDB_KEY}&language=pt-BR&query=${encodeURIComponent(query)}`
  return (await getJson(url)).results?.map(normSeries) || []
}
export async function searchAnime(query) {
  const url = `https://api.jikan.moe/v4/anime?q=${encodeURIComponent(query)}&limit=12&sfw`
  return (await getJson(url)).data?.map(normAnime) || []
}
export const searchByCategory = { jogos: searchGames, filmes: searchMovies, series: searchSeries, animes: searchAnime }

// =====================================================================
// EXPLORAR (populares + filtros)
// opts: { genre, platform, sort, page }
// =====================================================================
export async function exploreGames({ genre = '', platform = '', sort = '-added', page = 1 } = {}) {
  let url = `https://api.rawg.io/api/games?key=${RAWG_KEY}&page_size=24&page=${page}&ordering=${sort}`
  if (genre) url += `&genres=${genre}`
  if (platform) url += `&platforms=${platform}`
  return (await getJson(url)).results?.map(normGame) || []
}
export async function exploreMovies({ genre = '', sort = 'popularity.desc', page = 1 } = {}) {
  let url = `https://api.themoviedb.org/3/discover/movie?api_key=${TMDB_KEY}&language=pt-BR&sort_by=${sort}&page=${page}&vote_count.gte=50`
  if (genre) url += `&with_genres=${genre}`
  return (await getJson(url)).results?.map(normMovie) || []
}
export async function exploreSeries({ genre = '', sort = 'popularity.desc', page = 1 } = {}) {
  let url = `https://api.themoviedb.org/3/discover/tv?api_key=${TMDB_KEY}&language=pt-BR&sort_by=${sort}&page=${page}&vote_count.gte=50`
  if (genre) url += `&with_genres=${genre}`
  return (await getJson(url)).results?.map(normSeries) || []
}
export async function exploreAnime({ genre = '', sort = 'bypopularity', page = 1 } = {}) {
  // Jikan: top/anime aceita filter (airing|upcoming|bypopularity|favorite) e genres (id).
  let url = `https://api.jikan.moe/v4/top/anime?limit=24&page=${page}&filter=${sort}`
  if (genre) url = `https://api.jikan.moe/v4/anime?order_by=members&sort=desc&limit=24&page=${page}&genres=${genre}&sfw`
  const data = await getJson(url)
  return data.data?.map(normAnime) || []
}
export const exploreByCategory = { jogos: exploreGames, filmes: exploreMovies, series: exploreSeries, animes: exploreAnime }

// =====================================================================
// DETALHES de um item
// =====================================================================
export async function detailsGame(id) {
  const g = await getJson(`https://api.rawg.io/api/games/${id}?key=${RAWG_KEY}`)
  return {
    descricao: stripHtml(g.description_raw || g.description || ''),
    plataformas: (g.platforms || []).map((p) => p.platform.name),
    generos: (g.genres || []).map((x) => x.name),
    desenvolvedoras: (g.developers || []).map((d) => d.name),
    lancamento: g.released || '',
    metacritic: g.metacritic ?? null,
    rating: g.rating ?? null,
    site: g.website || '',
    imagemGrande: g.background_image_additional || g.background_image || null,
  }
}
export async function detailsMovie(id) {
  const m = await getJson(`https://api.themoviedb.org/3/movie/${id}?api_key=${TMDB_KEY}&language=pt-BR&append_to_response=credits`)
  return {
    descricao: m.overview || '',
    generos: (m.genres || []).map((g) => g.name),
    duracao: m.runtime ? `${m.runtime} min` : '',
    lancamento: m.release_date || '',
    nota_tmdb: m.vote_average ? Number(m.vote_average.toFixed(1)) : null,
    elenco: (m.credits?.cast || []).slice(0, 6).map((c) => c.name),
    imagemGrande: m.backdrop_path ? TMDB_IMG_BIG + m.backdrop_path : null,
  }
}
export async function detailsSeries(id) {
  const s = await getJson(`https://api.themoviedb.org/3/tv/${id}?api_key=${TMDB_KEY}&language=pt-BR&append_to_response=credits`)
  return {
    descricao: s.overview || '',
    generos: (s.genres || []).map((g) => g.name),
    temporadas: s.number_of_seasons ?? null,
    episodios: s.number_of_episodes ?? null,
    lancamento: s.first_air_date || '',
    nota_tmdb: s.vote_average ? Number(s.vote_average.toFixed(1)) : null,
    elenco: (s.credits?.cast || []).slice(0, 6).map((c) => c.name),
    imagemGrande: s.backdrop_path ? TMDB_IMG_BIG + s.backdrop_path : null,
  }
}
export async function detailsAnime(id) {
  const a = (await getJson(`https://api.jikan.moe/v4/anime/${id}/full`)).data
  return {
    descricao: a.synopsis || '',
    generos: (a.genres || []).map((g) => g.name),
    episodios: a.episodes ?? null,
    tipo: a.type || '',
    status: a.status || '',
    lancamento: a.aired?.string || '',
    nota_mal: a.score ?? null,
    estudios: (a.studios || []).map((s) => s.name),
    imagemGrande: a.images?.jpg?.large_image_url || null,
  }
}
export const detailsByCategory = { jogos: detailsGame, filmes: detailsMovie, series: detailsSeries, animes: detailsAnime }

function stripHtml(s) {
  return s.replace(/<[^>]*>/g, '').trim()
}
