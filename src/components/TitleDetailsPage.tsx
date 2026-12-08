import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Film,
  Play,
  Plus,
  Star,
  Tv,
} from 'lucide-react';
import type {
  Episode,
  Genre,
  MediaDetails,
  MediaItem,
} from '../types/tmdb';
import { CineSrcPlayer } from './CineSrcPlayer';
import { MediaImage } from './MediaImage';
import {
  formatReleaseYear,
  formatRuntime,
  getGenreLabel,
} from '../utils/media';

interface TitleDetailsPageProps {
  media: MediaItem;
  initialSeason?: number;
  initialEpisode?: number;
  resumeProgress?: number;
  genres: Genre[];
  isInMyList: (item: MediaItem) => boolean;
  onToggleMyList: (item: MediaItem) => void;
  onBack: () => void;
  onSelectRecommendation: (item: MediaItem) => void;
  onRecordWatch: (
    media: MediaItem,
    season?: number,
    episode?: number,
    increment?: boolean
  ) => void;
}

export function TitleDetailsPage({
  media,
  initialSeason = 1,
  initialEpisode = 1,
  resumeProgress,
  genres,
  isInMyList,
  onToggleMyList,
  onBack,
  onSelectRecommendation,
  onRecordWatch,
}: TitleDetailsPageProps) {
  const [details, setDetails] = useState<MediaDetails | null>(null);
  const [loadingDetails, setLoadingDetails] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const [season, setSeason] = useState(initialSeason);
  const [episode, setEpisode] = useState(initialEpisode);
  const [episodes, setEpisodes] = useState<Episode[]>([]);
  const [loadingEpisodes, setLoadingEpisodes] = useState(false);

  // Reset state & scroll to top when switching titles
  useEffect(() => {
    setIsPlaying(false);
    setSeason(initialSeason);
    setEpisode(initialEpisode);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [media.id, media.media_type, initialSeason, initialEpisode]);

  // Escape exits full-screen player back to Details Page (or returns to browse if not playing)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isPlaying) {
          setIsPlaying(false);
        } else {
          onBack();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isPlaying, onBack]);

  // Fetch full TMDB details
  useEffect(() => {
    let cancelled = false;
    setLoadingDetails(true);
    fetch(`/api/tmdb/details/${media.media_type}/${media.id}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled) return;
        setDetails(data?.details ?? null);
      })
      .catch(() => {
        if (!cancelled) setDetails(null);
      })
      .finally(() => {
        if (!cancelled) setLoadingDetails(false);
      });
    return () => {
      cancelled = true;
    };
  }, [media.id, media.media_type]);

  // Fetch season episodes for TV shows
  useEffect(() => {
    if (media.media_type !== 'tv') return;
    let cancelled = false;
    setLoadingEpisodes(true);
    fetch(`/api/tmdb/tv/${media.id}/season/${season}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled) return;
        setEpisodes(Array.isArray(data?.episodes) ? data.episodes : []);
      })
      .catch(() => {
        if (!cancelled) setEpisodes([]);
      })
      .finally(() => {
        if (!cancelled) setLoadingEpisodes(false);
      });
    return () => {
      cancelled = true;
    };
  }, [media.id, media.media_type, season]);

  // Record watch start when playback begins
  useEffect(() => {
    if (isPlaying) {
      onRecordWatch(media, season, episode, false);
    }
  }, [isPlaying, media, season, episode, onRecordWatch]);

  const activeData = details || media;
  const saved = isInMyList(media);
  const year = formatReleaseYear(activeData.release_date);
  const genreIds = Array.isArray(activeData.genre_ids) ? activeData.genre_ids : [];
  const genreText = getGenreLabel(genreIds, genres, details?.genres);
  const runtimeText =
    activeData.media_type === 'movie'
      ? formatRuntime(details?.runtime || media.runtime)
      : details?.number_of_seasons
        ? `${details.number_of_seasons} Season${details.number_of_seasons > 1 ? 's' : ''}`
        : '';

  const seasonsList =
    details?.seasons && details.seasons.length > 0
      ? details.seasons
      : activeData.media_type === 'tv'
        ? [{ id: 1, season_number: 1, name: 'Season 1', episode_count: episodes.length || 8 }]
        : [];

  const currentSeasonObj = seasonsList.find((s) => s.season_number === season);
  const totalEpisodesInSeason =
    episodes.length || currentSeasonObj?.episode_count || 8;
  const hasNextEpisode =
    media.media_type === 'tv' && episode < totalEpisodesInSeason;

  const startPlayback = (targetSeason = season, targetEpisode = episode) => {
    setSeason(targetSeason);
    setEpisode(targetEpisode);
    setIsPlaying(true);
  };

  if (isPlaying) {
    return (
      <CineSrcPlayer
        mediaId={media.id}
        mediaType={media.media_type}
        title={activeData.title}
        season={season}
        episode={episode}
        seasons={seasonsList}
        episodes={episodes}
        loadingEpisodes={loadingEpisodes}
        onSelectSeason={(s) => {
          setSeason(s);
          setEpisode(1);
        }}
        onSelectEpisode={(ep) => setEpisode(ep)}
        hasNextEpisode={hasNextEpisode}
        onNextEpisode={() => {
          if (hasNextEpisode) {
            setEpisode((ep) => ep + 1);
          }
        }}
        onExitPlayer={() => setIsPlaying(false)}
        onCloseAll={() => setIsPlaying(false)}
        onProgressTick={() => onRecordWatch(media, season, episode, true)}
      />
    );
  }

  const playLabel =
    media.media_type === 'tv'
      ? resumeProgress
        ? `Resume S${season}:E${episode}`
        : `Play S${season}:E${episode}`
      : resumeProgress
        ? 'Resume Movie'
        : 'Play Movie';

  return (
    <article className="pb-12">
      {/* Full-Bleed Backdrop Hero */}
      <div className="relative min-h-[460px] w-full overflow-hidden border-b border-white/[0.06] bg-[#101214] sm:min-h-[540px]">
        <MediaImage
          path={activeData.backdrop_path || activeData.poster_path}
          alt={activeData.title}
          mediaId={media.id}
          variant="backdrop"
          size="original"
          priority
          className="absolute inset-0 h-full w-full object-cover object-center"
        />

        {/* Cinema Gradient Scrims */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B0D0F] via-[#0B0D0F]/80 to-[#0B0D0F]/20" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B0D0F] via-[#0B0D0F]/35 to-[#0B0D0F]/45" />

        <div className="relative mx-auto flex min-h-[460px] max-w-[1440px] flex-col justify-between px-4 py-6 sm:min-h-[540px] sm:px-8 sm:py-8">
          {/* Back Navigation */}
          <div>
            <button
              type="button"
              onClick={onBack}
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-white/15 bg-black/45 px-4 text-sm font-medium text-white backdrop-blur-md transition-colors hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22C55E]"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back</span>
            </button>
          </div>

          {/* Hero Metadata + Poster Lockup */}
          <div className="mt-10 flex flex-col gap-8 md:flex-row md:items-end">
            <div className="hidden w-48 shrink-0 overflow-hidden rounded-xl border border-white/15 bg-[#16191D] shadow-2xl md:block lg:w-56">
              <MediaImage
                path={activeData.poster_path}
                alt={activeData.title}
                mediaId={media.id}
                variant="poster"
                size="w500"
                priority
                className="aspect-[2/3] w-full object-cover"
              />
            </div>

            <div className="max-w-2xl pb-2">
              <h1 className="font-display text-4xl font-extrabold uppercase leading-[0.95] tracking-tight text-white text-balance sm:text-5xl lg:text-6xl">
                {activeData.title}
              </h1>

              {details?.tagline && (
                <p className="mt-2 text-sm italic text-[#D1D5DB] sm:text-base">
                  {details.tagline}
                </p>
              )}

              <div className="mt-4 flex flex-wrap items-center gap-2.5 text-sm text-[#D1D5DB]">
                <span className="inline-flex items-center gap-1 font-semibold text-white tabular-nums">
                  <Star className="h-4 w-4 fill-[#FACC15] text-[#FACC15]" />
                  {activeData.vote_average.toFixed(1)}
                </span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{year}</span>
                {runtimeText && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{runtimeText}</span>
                  </>
                )}
                <span aria-hidden="true">·</span>
                <span>{genreText}</span>
                {details?.certification && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="rounded border border-white/25 px-1.5 py-0.5 text-xs font-semibold text-white">
                      {details.certification}
                    </span>
                  </>
                )}
              </div>

              <p className="mt-4 text-sm leading-relaxed text-[#E5E7EB] sm:text-[15px]">
                {activeData.overview ||
                  (loadingDetails ? 'Loading synopsis...' : 'Synopsis unavailable.')}
              </p>

              {resumeProgress !== undefined && resumeProgress > 0 && (
                <div className="mt-4 max-w-xs">
                  <div className="mb-1 flex items-center justify-between text-xs text-[#9CA3AF]">
                    <span>Watched</span>
                    <span className="tabular-nums text-white">{resumeProgress}%</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/15">
                    <div
                      className="h-full rounded-full bg-[#22C55E]"
                      style={{ width: `${Math.min(100, resumeProgress)}%` }}
                    />
                  </div>
                </div>
              )}

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => startPlayback(season, episode)}
                  className="inline-flex h-12 items-center gap-2.5 rounded-lg bg-[#22C55E] px-7 text-sm font-bold uppercase tracking-wide text-[#050505] transition-colors hover:bg-[#16A34A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22C55E] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B0D0F] whitespace-nowrap shrink-0"
                >
                  <Play className="h-4.5 w-4.5 fill-current" />
                  <span>{playLabel}</span>
                </button>

                <button
                  type="button"
                  onClick={() => onToggleMyList(media)}
                  className="inline-flex h-12 items-center gap-2 rounded-lg border border-white/15 bg-white/10 px-5 text-sm font-semibold uppercase tracking-wide text-white backdrop-blur-sm transition-colors hover:bg-white/20 whitespace-nowrap shrink-0"
                >
                  {saved ? (
                    <>
                      <Check className="h-4 w-4 text-[#22C55E]" />
                      <span>In My List</span>
                    </>
                  ) : (
                    <>
                      <Plus className="h-4 w-4" />
                      <span>My List</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Lower Details Content */}
      <div className="mx-auto max-w-[1440px] space-y-10 px-4 pt-8 sm:px-8">
        {/* Cast */}
        <section>
          <h2 className="font-display text-xl font-bold uppercase tracking-wide text-white sm:text-2xl">
            Cast
          </h2>
          {loadingDetails ? (
            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div
                  key={n}
                  className="h-16 animate-pulse rounded-xl bg-[#16191D]"
                />
              ))}
            </div>
          ) : details?.cast && details.cast.length > 0 ? (
            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
              {details.cast.slice(0, 12).map((actor) => (
                <div
                  key={actor.id}
                  className="rounded-xl border border-white/[0.07] bg-[#14171B] px-3.5 py-3"
                >
                  <p className="truncate text-sm font-semibold text-white">
                    {actor.name}
                  </p>
                  {actor.character && (
                    <p className="mt-0.5 truncate text-xs text-[#9CA3AF]">
                      {actor.character}
                    </p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-2 text-sm text-[#9CA3AF]">Cast details unavailable.</p>
          )}
        </section>

        {/* Seasons & Episodes Picker for TV Shows */}
        {media.media_type === 'tv' && (
          <section className="border-t border-white/[0.08] pt-8">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <Tv className="h-5 w-5 text-[#22C55E]" />
                <h2 className="font-display text-2xl font-bold uppercase tracking-wide text-white">
                  Episodes
                </h2>
              </div>

              {seasonsList.length > 0 && (
                <div className="flex flex-wrap items-center gap-2">
                  {seasonsList.map((s) => (
                    <button
                      key={s.season_number}
                      type="button"
                      onClick={() => {
                        setSeason(s.season_number);
                        setEpisode(1);
                      }}
                      className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                        season === s.season_number
                          ? 'bg-[#22C55E] text-[#050505]'
                          : 'border border-white/10 bg-[#16191D] text-[#D1D5DB] hover:border-white/25 hover:text-white'
                      }`}
                    >
                      Season {s.season_number}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {loadingEpisodes ? (
              <div className="grid gap-3 md:grid-cols-2">
                {[1, 2, 3, 4].map((n) => (
                  <div
                    key={n}
                    className="h-24 animate-pulse rounded-xl bg-[#16191D]"
                  />
                ))}
              </div>
            ) : (
              <div className="grid gap-3 md:grid-cols-2">
                {episodes.map((ep) => {
                  const selected = ep.episode_number === episode;
                  return (
                    <button
                      key={ep.id}
                      type="button"
                      onClick={() => startPlayback(season, ep.episode_number)}
                      className={`group flex items-center gap-4 rounded-xl border p-3 text-left transition-colors ${
                        selected
                          ? 'border-[#22C55E]/60 bg-[#22C55E]/10'
                          : 'border-white/[0.08] bg-[#14171B] hover:border-white/25 hover:bg-[#191D23]'
                      }`}
                    >
                      <div className="relative flex h-20 w-32 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-[#0B0D0F]">
                        <MediaImage
                          path={ep.still_path || activeData.backdrop_path}
                          alt={ep.name}
                          mediaId={media.id + ep.episode_number}
                          variant="backdrop"
                          size="w342"
                          className="h-full w-full object-cover"
                        />
                        <div className="absolute inset-0 flex items-center justify-center bg-black/40 transition-colors group-hover:bg-black/25">
                          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-black/65 text-white transition-transform group-hover:scale-110 group-hover:bg-[#22C55E] group-hover:text-[#050505]">
                            <Play className="ml-0.5 h-4 w-4 fill-current" />
                          </span>
                        </div>
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold tabular-nums text-[#22C55E]">
                            S{season}:E{ep.episode_number}
                          </span>
                          {ep.runtime && (
                            <span className="text-xs tabular-nums text-[#9CA3AF]">
                              {ep.runtime}m
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 truncate text-sm font-semibold text-white">
                          {ep.name}
                        </p>
                        <p className="mt-1 line-clamp-2 text-xs text-[#9CA3AF]">
                          {ep.overview}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* More Like This */}
        {details?.recommendations && details.recommendations.length > 0 && (
          <section className="border-t border-white/[0.08] pt-8">
            <div className="mb-4 flex items-center gap-2.5">
              <Film className="h-5 w-5 text-[#22C55E]" />
              <h2 className="font-display text-2xl font-bold uppercase tracking-wide text-white">
                More Like This
              </h2>
            </div>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
              {details.recommendations.slice(0, 6).map((rec) => (
                <button
                  key={`${rec.media_type}-${rec.id}`}
                  type="button"
                  onClick={() => onSelectRecommendation(rec)}
                  className="group text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22C55E]"
                >
                  <div className="relative aspect-[2/3] w-full overflow-hidden rounded-xl border border-white/[0.08] bg-[#16191D]">
                    <MediaImage
                      path={rec.poster_path}
                      alt={rec.title}
                      mediaId={rec.id}
                      variant="poster"
                      size="w500"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                    {rec.vote_average > 0 && (
                      <span className="absolute right-2 top-2 inline-flex items-center gap-1 rounded bg-black/75 px-1.5 py-0.5 text-[11px] font-semibold tabular-nums text-white">
                        <Star className="h-3 w-3 fill-[#FACC15] text-[#FACC15]" />
                        {rec.vote_average.toFixed(1)}
                      </span>
                    )}
                  </div>
                  <p className="mt-2 truncate text-sm font-medium text-white group-hover:text-[#22C55E]">
                    {rec.title}
                  </p>
                  <p className="mt-0.5 text-xs text-[#9CA3AF]">
                    {rec.media_type === 'tv' ? 'Series' : 'Movie'} ·{' '}
                    {formatReleaseYear(rec.release_date)}
                  </p>
                </button>
              ))}
            </div>
          </section>
        )}
      </div>
    </article>
  );
}
