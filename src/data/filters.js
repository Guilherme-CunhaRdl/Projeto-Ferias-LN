// Opções de filtro por categoria, usadas na aba Explorar.
// Os `value` batem com o que cada API espera.

export const GENRES = {
  jogos: [
    { value: 'action', label: 'Ação' },
    { value: 'adventure', label: 'Aventura' },
    { value: 'role-playing-games-rpg', label: 'RPG' },
    { value: 'shooter', label: 'Tiro' },
    { value: 'strategy', label: 'Estratégia' },
    { value: 'indie', label: 'Indie' },
    { value: 'puzzle', label: 'Puzzle' },
    { value: 'sports', label: 'Esporte' },
    { value: 'racing', label: 'Corrida' },
    { value: 'fighting', label: 'Luta' },
  ],
  // TMDB usa IDs numéricos (iguais pra filme e série nos gêneros comuns).
  filmes: [
    { value: '28', label: 'Ação' },
    { value: '12', label: 'Aventura' },
    { value: '16', label: 'Animação' },
    { value: '35', label: 'Comédia' },
    { value: '80', label: 'Crime' },
    { value: '18', label: 'Drama' },
    { value: '14', label: 'Fantasia' },
    { value: '27', label: 'Terror' },
    { value: '9648', label: 'Mistério' },
    { value: '10749', label: 'Romance' },
    { value: '878', label: 'Ficção científica' },
    { value: '53', label: 'Thriller' },
  ],
  series: [
    { value: '10759', label: 'Ação & Aventura' },
    { value: '16', label: 'Animação' },
    { value: '35', label: 'Comédia' },
    { value: '80', label: 'Crime' },
    { value: '18', label: 'Drama' },
    { value: '10765', label: 'Sci-Fi & Fantasia' },
    { value: '9648', label: 'Mistério' },
    { value: '10767', label: 'Talk Show' },
  ],
  // AniList filtra por NOME do gênero (em inglês).
  animes: [
    { value: 'Action', label: 'Ação' },
    { value: 'Adventure', label: 'Aventura' },
    { value: 'Comedy', label: 'Comédia' },
    { value: 'Drama', label: 'Drama' },
    { value: 'Fantasy', label: 'Fantasia' },
    { value: 'Horror', label: 'Terror' },
    { value: 'Mystery', label: 'Mistério' },
    { value: 'Romance', label: 'Romance' },
    { value: 'Sci-Fi', label: 'Ficção científica' },
    { value: 'Sports', label: 'Esporte' },
  ],
}

export const PLATFORMS_GAMES = [
  { value: '', label: 'Todas plataformas' },
  { value: '4', label: 'PC' },
  { value: '187', label: 'PS5' },
  { value: '18', label: 'PS4' },
  { value: '186', label: 'Xbox Series' },
  { value: '1', label: 'Xbox One' },
  { value: '7', label: 'Switch' },
  { value: '21', label: 'Android' },
  { value: '3', label: 'iOS' },
]

export const SORTS = {
  jogos: [
    { value: '-added', label: 'Mais populares' },
    { value: '-rating', label: 'Melhor avaliados' },
    { value: '-released', label: 'Mais recentes' },
    { value: '-metacritic', label: 'Metacritic' },
    { value: 'name', label: 'A–Z' },
  ],
  filmes: [
    { value: 'popularity.desc', label: 'Mais populares' },
    { value: 'vote_average.desc', label: 'Melhor avaliados' },
    { value: 'primary_release_date.desc', label: 'Mais recentes' },
  ],
  series: [
    { value: 'popularity.desc', label: 'Mais populares' },
    { value: 'vote_average.desc', label: 'Melhor avaliados' },
    { value: 'first_air_date.desc', label: 'Mais recentes' },
  ],
  // AniList MediaSort.
  animes: [
    { value: 'POPULARITY_DESC', label: 'Mais populares' },
    { value: 'SCORE_DESC', label: 'Melhor avaliados' },
    { value: 'TRENDING_DESC', label: 'Em alta' },
    { value: 'START_DATE_DESC', label: 'Mais recentes' },
  ],
}
