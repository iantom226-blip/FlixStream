export type MediaType = 'movie' | 'tv';

export interface Genre {
  id: number;
  name: string;
}

export interface MediaItem {
  id: number;
  media_type: MediaType;
  title: string;
  original_title?: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date: string;
  vote_average: number;
  vote_count: number;
  popularity: number;
  genre_ids: number[];
  genres?: Genre[];
  adult?: boolean;
  runtime?: number;
  number_of_seasons?: number;
  number_of_episodes?: number;
  certification?: string;
  tagline?: string;
}

export interface CastMember {
  id: number;
  name: string;
  character: string;
  profile_path: string | null;
}

export interface Episode {
  id: number;
  episode_number: number;
  season_number: number;
  name: string;
  overview: string;
  runtime: number | null;
  still_path: string | null;
  air_date: string;
  vote_average: number;
}

export interface SeasonSummary {
  id: number;
  season_number: number;
  name: string;
  episode_count: number;
  air_date?: string;
  overview?: string;
  poster_path?: string | null;
}

export interface MediaDetails extends MediaItem {
  tagline: string;
  status: string;
  genres: Genre[];
  cast: CastMember[];
  recommendations: MediaItem[];
  seasons?: SeasonSummary[];
  trailer_key?: string | null;
}

export interface HomeCatalogResponse {
  source: 'tmdb_live' | 'curated_catalog';
  trending: MediaItem[];
  newReleases: MediaItem[];
  topTen: MediaItem[];
  popularMovies: MediaItem[];
  popularTv: MediaItem[];
  movieGenres: Genre[];
  tvGenres: Genre[];
}

export interface ContinueWatchingItem {
  id: number;
  media_type: MediaType;
  title: string;
  backdrop_path: string | null;
  poster_path: string | null;
  progress: number;
  season?: number;
  episode?: number;
  updatedAt: number;
}

export type ShieldMode = 'strict' | 'click_guard' | 'compat';

export interface PlayerSession {
  media: MediaItem;
  season: number;
  episode: number;
}
