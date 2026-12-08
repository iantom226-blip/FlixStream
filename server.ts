import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  ALL_GENRES,
  CURATED_CATALOG,
  MOVIE_GENRES,
  TV_GENRES,
  getCatalogItemDetails,
  getCatalogSeasonEpisodes,
} from './server/tmdbCatalog.ts';
import type {
  Episode,
  Genre,
  HomeCatalogResponse,
  MediaDetails,
  MediaItem,
  MediaType,
} from './src/types/tmdb.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const TMDB_BASE = 'https://api.themoviedb.org/3';

app.use(express.json());

// Simple in-memory cache (5 minutes TTL) to avoid redundant TMDB calls
const apiCache = new Map<string, { expires: number; data: unknown }>();
const CACHE_TTL_MS = 5 * 60 * 1000;

function getTmdbAuth(): { key?: string; isBearer: boolean } {
  const raw = (process.env.TMDB_API_KEY || process.env.TMDB_READ_TOKEN || '').trim();
  if (!raw || raw === 'MY_TMDB_API_KEY') {
    return { isBearer: false };
  }
  return {
    key: raw,
    isBearer: raw.startsWith('eyJ') && raw.includes('.'),
  };
}

async function fetchTmdb<T>(
  endpoint: string,
  params: Record<string, string | number> = {}
): Promise<T | null> {
  const auth = getTmdbAuth();
  if (!auth.key) return null;

  const url = new URL(`${TMDB_BASE}${endpoint}`);
  Object.entries(params).forEach(([k, v]) => {
    url.searchParams.set(k, String(v));
  });
  if (!auth.isBearer) {
    url.searchParams.set('api_key', auth.key);
  }

  const cacheKey = url.toString();
  const cached = apiCache.get(cacheKey);
  if (cached && cached.expires > Date.now()) {
    return cached.data as T;
  }

  try {
    const headers: Record<string, string> = {
      Accept: 'application/json',
    };
    if (auth.isBearer) {
      headers.Authorization = `Bearer ${auth.key}`;
    }

    const res = await fetch(url.toString(), { headers });
    if (!res.ok) {
      return null;
    }
    const json = (await res.json()) as T;
    apiCache.set(cacheKey, { expires: Date.now() + CACHE_TTL_MS, data: json });
    return json;
  } catch {
    return null;
  }
}

function normalizeTmdbItem(raw: any, forcedType?: MediaType): MediaItem | null {
  if (!raw || !raw.id) return null;
  const mediaType: MediaType =
    forcedType || (raw.media_type === 'tv' || raw.first_air_date ? 'tv' : 'movie');
  if (raw.media_type === 'person') return null;

  return {
    id: Number(raw.id),
    media_type: mediaType,
    title: raw.title || raw.name || 'Untitled',
    original_title: raw.original_title || raw.original_name,
    overview: raw.overview || 'No synopsis available for this title.',
    poster_path: raw.poster_path || null,
    backdrop_path: raw.backdrop_path || null,
    release_date: raw.release_date || raw.first_air_date || '',
    vote_average: Number(raw.vote_average || 0),
    vote_count: Number(raw.vote_count || 0),
    popularity: Number(raw.popularity || 0),
    genre_ids: Array.isArray(raw.genre_ids)
      ? raw.genre_ids
      : Array.isArray(raw.genres)
        ? raw.genres.map((g: Genre) => g.id)
        : [],
    genres: Array.isArray(raw.genres) ? raw.genres : undefined,
    adult: Boolean(raw.adult),
  };
}

app.get('/api/health', (_req, res) => {
  const auth = getTmdbAuth();
  res.json({
    ok: true,
    tmdbConfigured: Boolean(auth.key),
  });
});

app.get('/api/tmdb/home', async (_req, res) => {
  const auth = getTmdbAuth();
  if (auth.key) {
    try {
      const [
        trendingRes,
        nowPlayingRes,
        popularMoviesRes,
        popularTvRes,
        movieGenresRes,
        tvGenresRes,
      ] = await Promise.all([
        fetchTmdb<{ results: any[] }>('/trending/all/week'),
        fetchTmdb<{ results: any[] }>('/movie/now_playing'),
        fetchTmdb<{ results: any[] }>('/movie/popular'),
        fetchTmdb<{ results: any[] }>('/tv/popular'),
        fetchTmdb<{ genres: Genre[] }>('/genre/movie/list'),
        fetchTmdb<{ genres: Genre[] }>('/genre/tv/list'),
      ]);

      if (trendingRes?.results?.length) {
        const trending = trendingRes.results
          .map((item) => normalizeTmdbItem(item))
          .filter((x): x is MediaItem => Boolean(x));
        const newReleases = (nowPlayingRes?.results || [])
          .map((item) => normalizeTmdbItem(item, 'movie'))
          .filter((x): x is MediaItem => Boolean(x));
        const popularMovies = (popularMoviesRes?.results || [])
          .map((item) => normalizeTmdbItem(item, 'movie'))
          .filter((x): x is MediaItem => Boolean(x));
        const popularTv = (popularTvRes?.results || [])
          .map((item) => normalizeTmdbItem(item, 'tv'))
          .filter((x): x is MediaItem => Boolean(x));

        const payload: HomeCatalogResponse = {
          source: 'tmdb_live',
          trending: trending.slice(0, 18),
          newReleases: newReleases.slice(0, 18),
          topTen: trending.slice(0, 10),
          popularMovies: popularMovies.slice(0, 18),
          popularTv: popularTv.slice(0, 18),
          movieGenres: movieGenresRes?.genres || MOVIE_GENRES,
          tvGenres: tvGenresRes?.genres || TV_GENRES,
        };
        res.json(payload);
        return;
      }
    } catch {
      // Fall through to curated catalog
    }
  }

  const trending = [...CURATED_CATALOG].sort((a, b) => b.popularity - a.popularity);
  const newReleases = [...CURATED_CATALOG].sort((a, b) =>
    (b.release_date || '').localeCompare(a.release_date || '')
  );
  const popularMovies = CURATED_CATALOG.filter((m) => m.media_type === 'movie');
  const popularTv = CURATED_CATALOG.filter((m) => m.media_type === 'tv');

  const fallbackPayload: HomeCatalogResponse = {
    source: 'curated_catalog',
    trending: trending.slice(0, 18),
    newReleases: newReleases.slice(0, 18),
    topTen: trending.slice(0, 10),
    popularMovies,
    popularTv,
    movieGenres: MOVIE_GENRES,
    tvGenres: TV_GENRES,
  };
  res.json(fallbackPayload);
});

app.get('/api/tmdb/discover', async (req, res) => {
  const mediaType: MediaType = req.query.type === 'tv' ? 'tv' : 'movie';
  const genreId = req.query.genre ? Number(req.query.genre) : null;
  const sort = String(req.query.sort || 'popularity.desc');
  const page = Math.max(1, Number(req.query.page || 1));

  const auth = getTmdbAuth();
  if (auth.key) {
    const params: Record<string, string | number> = {
      sort_by: sort,
      page,
      include_adult: 'false',
    };
    if (genreId) params.with_genres = genreId;

    const live = await fetchTmdb<{ results: any[]; total_pages: number }>(
      `/discover/${mediaType}`,
      params
    );
    if (live?.results) {
      const results = live.results
        .map((item) => normalizeTmdbItem(item, mediaType))
        .filter((x): x is MediaItem => Boolean(x));
      res.json({
        source: 'tmdb_live',
        results,
        totalPages: Math.min(live.total_pages || 1, 20),
      });
      return;
    }
  }

  let items = CURATED_CATALOG.filter((item) => item.media_type === mediaType);
  if (genreId) {
    items = items.filter((item) => item.genre_ids.includes(genreId));
  }
  if (sort === 'vote_average.desc') {
    items = [...items].sort((a, b) => b.vote_average - a.vote_average);
  } else if (sort === 'primary_release_date.desc' || sort === 'first_air_date.desc') {
    items = [...items].sort((a, b) =>
      (b.release_date || '').localeCompare(a.release_date || '')
    );
  } else {
    items = [...items].sort((a, b) => b.popularity - a.popularity);
  }

  res.json({
    source: 'curated_catalog',
    results: items,
    totalPages: 1,
  });
});

app.get('/api/tmdb/search', async (req, res) => {
  const query = String(req.query.q || '').trim();
  if (!query) {
    res.json({ source: 'curated_catalog', results: [] });
    return;
  }

  const auth = getTmdbAuth();
  if (auth.key) {
    const live = await fetchTmdb<{ results: any[] }>('/search/multi', {
      query,
      include_adult: 'false',
      page: 1,
    });
    if (live?.results) {
      const results = live.results
        .map((item) => normalizeTmdbItem(item))
        .filter((x): x is MediaItem => Boolean(x));
      res.json({ source: 'tmdb_live', results });
      return;
    }
  }

  const lower = query.toLowerCase();
  const matched = CURATED_CATALOG.filter(
    (item) =>
      item.title.toLowerCase().includes(lower) ||
      item.overview.toLowerCase().includes(lower) ||
      item.genre_ids.some((gid) =>
        ALL_GENRES.find((g) => g.id === gid)?.name.toLowerCase().includes(lower)
      )
  );
  res.json({ source: 'curated_catalog', results: matched });
});

app.get('/api/tmdb/details/:mediaType/:id', async (req, res) => {
  const mediaType: MediaType = req.params.mediaType === 'tv' ? 'tv' : 'movie';
  const id = Number(req.params.id);
  if (!Number.isFinite(id) || id <= 0) {
    res.status(400).json({ error: 'Invalid media ID' });
    return;
  }

  const auth = getTmdbAuth();
  if (auth.key) {
    const raw = await fetchTmdb<any>(`/${mediaType}/${id}`, {
      append_to_response: 'credits,recommendations,videos,release_dates,content_ratings',
    });
    if (raw && raw.id) {
      const normalized = normalizeTmdbItem(raw, mediaType);
      if (normalized) {
        let certification = mediaType === 'tv' ? 'TV-14' : 'PG-13';
        if (mediaType === 'movie' && raw.release_dates?.results) {
          const us = raw.release_dates.results.find((r: any) => r.iso_3166_1 === 'US');
          const cert = us?.release_dates?.find((d: any) => d.certification)?.certification;
          if (cert) certification = cert;
        } else if (mediaType === 'tv' && raw.content_ratings?.results) {
          const us = raw.content_ratings.results.find((r: any) => r.iso_3166_1 === 'US');
          if (us?.rating) certification = us.rating;
        }

        const trailer = (raw.videos?.results || []).find(
          (v: any) => v.site === 'YouTube' && (v.type === 'Trailer' || v.type === 'Teaser')
        );

        const details: MediaDetails = {
          ...normalized,
          tagline: raw.tagline || '',
          status: raw.status || 'Released',
          runtime: raw.runtime || (raw.episode_run_time?.[0] ?? undefined),
          number_of_seasons: raw.number_of_seasons,
          number_of_episodes: raw.number_of_episodes,
          certification,
          genres: Array.isArray(raw.genres) ? raw.genres : [],
          cast: Array.isArray(raw.credits?.cast)
            ? raw.credits.cast.slice(0, 12).map((c: any) => ({
                id: c.id,
                name: c.name,
                character: c.character || '',
                profile_path: c.profile_path || null,
              }))
            : [],
          recommendations: Array.isArray(raw.recommendations?.results)
            ? (raw.recommendations.results as any[])
                .slice(0, 12)
                .map((r: any) => normalizeTmdbItem(r, mediaType))
                .filter((x: MediaItem | null): x is MediaItem => Boolean(x))
            : [],
          seasons: Array.isArray(raw.seasons)
            ? raw.seasons.filter((s: any) => s.season_number > 0)
            : undefined,
          trailer_key: trailer?.key || null,
        };
        res.json({ source: 'tmdb_live', details });
        return;
      }
    }
  }

  const catalogDetails = getCatalogItemDetails(mediaType, id);
  if (catalogDetails) {
    res.json({ source: 'curated_catalog', details: catalogDetails });
    return;
  }

  res.status(404).json({ error: 'Title not found' });
});

app.get('/api/tmdb/tv/:id/season/:seasonNumber', async (req, res) => {
  const id = Number(req.params.id);
  const seasonNumber = Number(req.params.seasonNumber);
  if (!Number.isFinite(id) || !Number.isFinite(seasonNumber)) {
    res.status(400).json({ error: 'Invalid TV or season ID' });
    return;
  }

  const auth = getTmdbAuth();
  if (auth.key) {
    const raw = await fetchTmdb<any>(`/tv/${id}/season/${seasonNumber}`);
    if (raw && Array.isArray(raw.episodes)) {
      const episodes: Episode[] = raw.episodes.map((ep: any) => ({
        id: ep.id,
        episode_number: ep.episode_number,
        season_number: ep.season_number,
        name: ep.name || `Episode ${ep.episode_number}`,
        overview: ep.overview || '',
        runtime: ep.runtime || null,
        still_path: ep.still_path || null,
        air_date: ep.air_date || '',
        vote_average: Number(ep.vote_average || 0),
      }));
      res.json({ source: 'tmdb_live', episodes });
      return;
    }
  }

  const fallbackEpisodes = getCatalogSeasonEpisodes(id, seasonNumber);
  res.json({ source: 'curated_catalog', episodes: fallbackEpisodes });
});

app.get('/api/android-tv/status', (_req, res) => {
  const localApkPath = path.resolve(__dirname, 'public', 'downloads', 'FlixStream-TV.apk');
  const hasLocalApk = fs.existsSync(localApkPath);
  res.json({
    hasLocalApk,
    localApkUrl: hasLocalApk ? '/downloads/FlixStream-TV.apk' : null,
    apkFilename: 'FlixStream-TV.apk',
  });
});

const downloadsDir = path.resolve(__dirname, 'public', 'downloads');
if (fs.existsSync(downloadsDir)) {
  app.use('/downloads', express.static(downloadsDir));
}

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== 'true',
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`FlixStream server running at http://localhost:${PORT}`);
  });
}

startServer();
