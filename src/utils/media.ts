import type { Genre, MediaType } from '../types/tmdb';

const TMDB_IMAGE_BASE = 'https://image.tmdb.org/t/p';

const FALLBACK_BACKDROPS = [
  '/src/assets/images/hero_cosmic_backdrop_1796721645695.jpg',
  '/src/assets/images/backdrop_velocity_chase_1796721645667.jpg',
];

const FALLBACK_POSTERS = [
  '/src/assets/images/poster_shadowfall_noir_1796721646088.jpg',
  '/src/assets/images/poster_stardust_odyssey_1796721645577.jpg',
];

export function getTmdbImageUrl(
  path: string | null | undefined,
  size: 'w342' | 'w500' | 'w780' | 'w1280' | 'original' = 'w500'
): string | null {
  if (!path) return null;
  if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('/src/')) {
    return path;
  }
  return `${TMDB_IMAGE_BASE}/${size}${path}`;
}

export function getLocalFallbackArtwork(
  id: number,
  variant: 'backdrop' | 'poster'
): string {
  const pool = variant === 'backdrop' ? FALLBACK_BACKDROPS : FALLBACK_POSTERS;
  return pool[Math.abs(id) % pool.length];
}

export function getGenreLabel(
  genreIds: number[] = [],
  allGenres: Genre[] = [],
  explicitGenres?: Genre[]
): string {
  if (explicitGenres && explicitGenres.length > 0) {
    return explicitGenres
      .slice(0, 2)
      .map((g) => g.name)
      .join(' / ');
  }
  if (!genreIds.length || !allGenres.length) return 'Cinema';
  const names = genreIds
    .map((id) => allGenres.find((g) => g.id === id)?.name)
    .filter((name): name is string => Boolean(name));
  return names.slice(0, 2).join(' / ') || 'Cinema';
}

export function formatReleaseYear(dateStr?: string): string {
  if (!dateStr) return '2024';
  const year = dateStr.slice(0, 4);
  return /^\d{4}$/.test(year) ? year : '2024';
}

export function formatRuntime(minutes?: number): string {
  if (!minutes || minutes <= 0) return '';
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m}m`;
  return `${h}h ${m}m`;
}

export interface CineSrcUrlOptions {
  mediaType: MediaType;
  id: number;
  season?: number;
  episode?: number;
  autoplay?: boolean;
  subtitles?: boolean;
}

export function buildCineSrcUrl({
  mediaType,
  id,
  season = 1,
  episode = 1,
  autoplay = true,
  subtitles = true,
}: CineSrcUrlOptions): string {
  const params = new URLSearchParams();
  if (mediaType === 'tv') {
    params.set('s', String(season));
    params.set('e', String(episode));
  }
  params.set('autoplay', autoplay ? 'true' : 'false');
  if (subtitles) {
    params.set('subtitles', 'auto');
    params.set('subtitlelang', 'English');
  }

  const basePath =
    mediaType === 'tv'
      ? `https://cinesrc.st/embed/tv/${id}`
      : `https://cinesrc.st/embed/movie/${id}`;

  return `${basePath}?${params.toString()}`;
}
