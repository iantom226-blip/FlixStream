import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Captions,
  ListVideo,
  Maximize2,
  Minimize2,
  Play,
  RefreshCw,
  SkipForward,
  X,
} from 'lucide-react';
import type { Episode, MediaType, SeasonSummary } from '../types/tmdb';
import { buildCineSrcUrl } from '../utils/media';

interface CineSrcPlayerProps {
  mediaId: number;
  mediaType: MediaType;
  title: string;
  season: number;
  episode: number;
  seasons?: SeasonSummary[];
  episodes?: Episode[];
  loadingEpisodes?: boolean;
  onSelectSeason?: (season: number) => void;
  onSelectEpisode?: (episode: number) => void;
  hasNextEpisode?: boolean;
  onNextEpisode?: () => void;
  onExitPlayer: () => void;
  onCloseAll: () => void;
  onProgressTick?: () => void;
}

export function CineSrcPlayer({
  mediaId,
  mediaType,
  title,
  season,
  episode,
  seasons = [],
  episodes = [],
  loadingEpisodes = false,
  onSelectSeason,
  onSelectEpisode,
  hasNextEpisode = false,
  onNextEpisode,
  onExitPlayer,
  onCloseAll,
  onProgressTick,
}: CineSrcPlayerProps) {
  const [subtitles, setSubtitles] = useState(true);
  const [reloadNonce, setReloadNonce] = useState(0);
  const [clickGuardArmed, setClickGuardArmed] = useState(true);
  const [controlsVisible, setControlsVisible] = useState(true);
  const [episodeDrawerOpen, setEpisodeDrawerOpen] = useState(false);
  const [isBrowserFullscreen, setIsBrowserFullscreen] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const hideTimerRef = useRef<number | null>(null);

  const embedUrl = useMemo(
    () =>
      buildCineSrcUrl({
        mediaType,
        id: mediaId,
        season,
        episode,
        autoplay: true,
        subtitles,
      }),
    [mediaType, mediaId, season, episode, subtitles]
  );

  // Always re-arm Click-Guard when switching titles, episodes, or reloading
  useEffect(() => {
    setClickGuardArmed(true);
  }, [mediaId, mediaType, season, episode, reloadNonce]);

  // Always-on popup, redirect, and focus-hijack shield (silent, no UI controls)
  useEffect(() => {
    const originalOpen = window.open;

    window.open = function blockedOpen() {
      return null;
    };

    const handleBlur = () => {
      if (
        document.activeElement &&
        document.activeElement.tagName === 'IFRAME' &&
        containerRef.current?.contains(document.activeElement)
      ) {
        window.setTimeout(() => {
          window.focus();
        }, 50);
      }
    };

    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };

    window.addEventListener('blur', handleBlur);
    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      window.open = originalOpen;
      window.removeEventListener('blur', handleBlur);
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, []);

  // Sync browser fullscreen state
  useEffect(() => {
    const onFsChange = () => {
      setIsBrowserFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  // Lock body scroll while full-screen player is open
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  // Periodic Continue Watching progress update
  useEffect(() => {
    if (!onProgressTick) return;
    const interval = window.setInterval(() => {
      onProgressTick();
    }, 15000);
    return () => window.clearInterval(interval);
  }, [onProgressTick]);

  // Auto-hide top movie control bar after inactivity
  const revealControls = () => {
    setControlsVisible(true);
    if (hideTimerRef.current) {
      window.clearTimeout(hideTimerRef.current);
    }
    hideTimerRef.current = window.setTimeout(() => {
      if (!clickGuardArmed && !episodeDrawerOpen) {
        setControlsVisible(false);
      }
    }, 3000);
  };

  useEffect(() => {
    revealControls();
    return () => {
      if (hideTimerRef.current) {
        window.clearTimeout(hideTimerRef.current);
      }
    };
  }, [clickGuardArmed, episodeDrawerOpen]);

  const toggleBrowserFullscreen = async () => {
    try {
      if (!document.fullscreenElement && containerRef.current) {
        await containerRef.current.requestFullscreen();
      } else if (document.fullscreenElement) {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore if fullscreen API is restricted by iframe host
    }
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={revealControls}
      onTouchStart={revealControls}
      className="fixed inset-0 z-50 h-screen w-screen overflow-hidden bg-black"
    >
      {/* Top Floating Movie Controls Bar */}
      <div
        className={`absolute inset-x-0 top-0 z-30 flex items-center justify-between gap-4 bg-gradient-to-b from-black/85 via-black/45 to-transparent px-4 py-3.5 transition-opacity duration-300 sm:px-6 ${
          controlsVisible || clickGuardArmed || episodeDrawerOpen
            ? 'opacity-100'
            : 'pointer-events-none opacity-0'
        }`}
      >
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onExitPlayer}
            aria-label="Back to details"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur-md transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22C55E]"
          >
            <ArrowLeft className="h-4.5 w-4.5" />
          </button>

          <div className="min-w-0">
            <h2 className="truncate font-display text-lg font-bold uppercase tracking-wide text-white sm:text-xl">
              {title}
            </h2>
            {mediaType === 'tv' && (
              <p className="text-xs font-medium text-[#D1D5DB]">
                Season {season} · Episode {episode}
              </p>
            )}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {mediaType === 'tv' && (
            <button
              type="button"
              onClick={() => setEpisodeDrawerOpen((v) => !v)}
              className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold backdrop-blur-md transition-colors ${
                episodeDrawerOpen
                  ? 'border-[#22C55E] bg-[#22C55E] text-[#050505]'
                  : 'border-white/15 bg-black/50 text-white hover:bg-white/15'
              }`}
            >
              <ListVideo className="h-4 w-4" />
              <span className="hidden sm:inline">Episodes</span>
            </button>
          )}

          {mediaType === 'tv' && hasNextEpisode && onNextEpisode && (
            <button
              type="button"
              onClick={onNextEpisode}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#22C55E] px-3 text-xs font-bold text-[#050505] transition-colors hover:bg-[#16A34A]"
            >
              <span>Next Ep</span>
              <SkipForward className="h-3.5 w-3.5 fill-current" />
            </button>
          )}

          <button
            type="button"
            onClick={() => setSubtitles((v) => !v)}
            aria-label="Toggle subtitles"
            className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold backdrop-blur-md transition-colors ${
              subtitles
                ? 'border-white/30 bg-white/15 text-white'
                : 'border-white/15 bg-black/50 text-[#9CA3AF] hover:text-white'
            }`}
          >
            <Captions className="h-4 w-4" />
            <span className="hidden sm:inline">CC</span>
          </button>

          <button
            type="button"
            onClick={() => setReloadNonce((n) => n + 1)}
            aria-label="Reload video"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-black/50 text-white backdrop-blur-md transition-colors hover:bg-white/15"
          >
            <RefreshCw className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={toggleBrowserFullscreen}
            aria-label={isBrowserFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-black/50 text-white backdrop-blur-md transition-colors hover:bg-white/15"
          >
            {isBrowserFullscreen ? (
              <Minimize2 className="h-4 w-4" />
            ) : (
              <Maximize2 className="h-4 w-4" />
            )}
          </button>

          <button
            type="button"
            onClick={onCloseAll}
            aria-label="Close player"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur-md transition-colors hover:bg-white hover:text-black"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>
      </div>

      {/* Full-Viewport Sandboxed CineSrc Iframe */}
      <iframe
        key={`${embedUrl}-${reloadNonce}`}
        src={embedUrl}
        title={title}
        className="h-full w-full border-0"
        allow="autoplay; fullscreen; encrypted-media; picture-in-picture"
        allowFullScreen
        referrerPolicy="no-referrer"
        sandbox="allow-scripts allow-same-origin allow-forms allow-presentation"
      />

      {/* Always-On Click-Guard First-Click Absorber (Clean Movie Play Prompt) */}
      {clickGuardArmed && (
        <button
          type="button"
          onClick={() => setClickGuardArmed(false)}
          aria-label={`Play ${title}`}
          className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/45 transition-colors hover:bg-black/35 focus-visible:outline-none"
        >
          <span className="flex h-20 w-20 items-center justify-center rounded-full bg-[#22C55E] text-[#050505] shadow-2xl transition-transform duration-200 hover:scale-105">
            <Play className="ml-1 h-9 w-9 fill-current" />
          </span>
          <span className="mt-4 text-sm font-semibold tracking-wide text-white/90">
            Click to Play
          </span>
        </button>
      )}

      {/* Slide-Over Episode Picker for TV Shows */}
      {mediaType === 'tv' && episodeDrawerOpen && (
        <div className="absolute bottom-0 right-0 top-16 z-30 flex w-full max-w-sm flex-col border-l border-white/10 bg-[#0B0D0F]/95 backdrop-blur-xl">
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
            <span className="font-display text-lg font-bold uppercase tracking-wide text-white">
              Select Episode
            </span>
            <button
              type="button"
              onClick={() => setEpisodeDrawerOpen(false)}
              aria-label="Close episodes"
              className="rounded-lg p-1 text-[#9CA3AF] hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {seasons.length > 0 && onSelectSeason && (
            <div className="flex gap-1.5 overflow-x-auto border-b border-white/10 px-4 py-2.5 no-scrollbar">
              {seasons.map((s) => (
                <button
                  key={s.season_number}
                  type="button"
                  onClick={() => onSelectSeason(s.season_number)}
                  className={`shrink-0 rounded-md px-3 py-1 text-xs font-semibold transition-colors ${
                    season === s.season_number
                      ? 'bg-[#22C55E] text-[#050505]'
                      : 'bg-[#16191D] text-[#D1D5DB] hover:text-white'
                  }`}
                >
                  S{s.season_number}
                </button>
              ))}
            </div>
          )}

          <div className="flex-1 space-y-2 overflow-y-auto p-3">
            {loadingEpisodes ? (
              <div className="space-y-2">
                {[1, 2, 3, 4].map((n) => (
                  <div
                    key={n}
                    className="h-16 animate-pulse rounded-lg bg-[#16191D]"
                  />
                ))}
              </div>
            ) : (
              episodes.map((ep) => {
                const active = ep.episode_number === episode;
                return (
                  <button
                    key={ep.id}
                    type="button"
                    onClick={() => {
                      onSelectEpisode?.(ep.episode_number);
                      setEpisodeDrawerOpen(false);
                    }}
                    className={`flex w-full items-start gap-3 rounded-lg border p-2.5 text-left transition-colors ${
                      active
                        ? 'border-[#22C55E] bg-[#22C55E]/15'
                        : 'border-white/[0.06] bg-[#16191D] hover:border-white/20'
                    }`}
                  >
                    <span className="mt-0.5 shrink-0 text-xs font-bold tabular-nums text-[#22C55E]">
                      E{ep.episode_number}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-white">
                        {ep.name}
                      </p>
                      <p className="mt-0.5 line-clamp-2 text-xs text-[#9CA3AF]">
                        {ep.overview}
                      </p>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
