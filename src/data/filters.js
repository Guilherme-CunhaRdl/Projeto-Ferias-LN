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
  // Jikan usa IDs numéricos do MyAnimeList.
  animes: [
    { value: '1', label: 'Ação' },
    { value: '2', label: 'Aventura' },
    { value: '4', label: 'Comédia' },
    { value: '8', label: 'Drama' },
    { value: '10', label: 'Fantasia' },
    { value: '14', label: 'Terror' },
    { value: '7', label: 'Mistério' },
    { value: '22', label: 'Romance' },
    { value: '24', label: 'Ficção científica' },
    { value: '30', label: 'Esporte' },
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
  animes: [
    { value: 'bypopularity', label: 'Mais populares' },
    { value: 'favorite', label: 'Favoritos' },
    { value: 'airing', label: 'Em exibição' },
    { value: 'upcoming', label: 'Em breve' },
  ],
}
