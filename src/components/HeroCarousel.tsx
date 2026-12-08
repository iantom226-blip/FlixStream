import { useEffect, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, Info, Play, Plus, Star } from 'lucide-react';
import type { Genre, MediaItem } from '../types/tmdb';
import { MediaImage } from './MediaImage';
import { formatReleaseYear, getGenreLabel } from '../utils/media';

interface HeroCarouselProps {
  items: MediaItem[];
  genres: Genre[];
  isInMyList: (item: MediaItem) => boolean;
  onToggleMyList: (item: MediaItem) => void;
  onPlay: (item: MediaItem) => void;
  onOpenDetails: (item: MediaItem) => void;
}

export function HeroCarousel({
  items,
  genres,
  isInMyList,
  onToggleMyList,
  onPlay,
  onOpenDetails,
}: HeroCarouselProps) {
  const slides = items.slice(0, 5);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (slides.length <= 1 || isPaused) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, 7000);
    return () => window.clearInterval(timer);
  }, [slides.length, isPaused]);

  if (!slides.length) {
    return (
      <div className="mx-auto max-w-[1440px] px-4 pt-6 sm:px-8">
        <div className="h-[420px] animate-pulse rounded-2xl bg-[#16191D] sm:h-[480px]" />
      </div>
    );
  }

  const current = slides[activeIndex % slides.length];
  const saved = isInMyList(current);
  const year = formatReleaseYear(current.release_date);
  const genreLabel = getGenreLabel(current.genre_ids, genres, current.genres);
  const cert = current.certification || (current.media_type === 'tv' ? 'TV-MA' : 'PG-13');

  return (
    <section
      aria-label="Featured titles"
      className="mx-auto max-w-[1440px] px-4 pt-5 sm:px-8"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="group relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#14171B] shadow-2xl">
        {/* Hero Backdrop */}
        <div className="relative h-[410px] w-full sm:h-[460px] lg:h-[500px]">
          <MediaImage
            path={current.backdrop_path || current.poster_path}
            alt={current.title}
            mediaId={current.id}
            variant="backdrop"
            size="original"
            priority
            className="h-full w-full object-cover object-center transition-transform duration-700"
          />

          {/* Cinematic Contrast Scrims */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#0B0D0F] via-[#0B0D0F]/75 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B0D0F] via-transparent to-[#0B0D0F]/30" />

          {/* Hero Content */}
          <div className="absolute inset-0 flex flex-col justify-end p-6 sm:justify-center sm:p-10 lg:p-14">
            <div className="max-w-xl">
              <h1 className="font-display text-4xl font-extrabold uppercase leading-[0.95] tracking-tight text-white text-balance sm:text-5xl lg:text-6xl">
                {current.title}
              </h1>

              <div className="mt-3 flex flex-wrap items-center gap-2 text-sm text-[#D1D5DB]">
                <span className="tabular-nums">{year}</span>
                <span aria-hidden="true">·</span>
                <span>{genreLabel}</span>
                <span aria-hidden="true">·</span>
                <span>{current.media_type === 'tv' ? 'Series' : 'Film'}</span>
              </div>

              <p className="mt-3 line-clamp-2 max-w-lg text-sm leading-relaxed text-[#D1D5DB] sm:line-clamp-3 sm:text-[15px]">
                {current.overview}
              </p>

              <div className="mt-4 flex items-center gap-3 text-sm font-medium">
                <span className="inline-flex items-center gap-1.5 text-white tabular-nums">
                  <Star className="h-4 w-4 fill-[#FACC15] text-[#FACC15]" />
                  <span>{current.vote_average.toFixed(1)}</span>
                </span>
                <span aria-hidden="true" className="text-white/30">
                  |
                </span>
                <span className="border border-white/25 px-1.5 py-0.5 text-[11px] font-semibold tracking-wide text-[#E5E7EB] rounded">
                  {cert}
                </span>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onPlay(current)}
                  className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#22C55E] px-6 text-sm font-bold uppercase tracking-wide text-[#050505] transition-colors hover:bg-[#16A34A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22C55E] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B0D0F] whitespace-nowrap shrink-0"
                >
                  <Play className="h-4 w-4 fill-current" />
                  <span>Play</span>
                </button>

                <button
                  type="button"
                  onClick={() => onToggleMyList(current)}
                  className="inline-flex h-11 items-center gap-2 rounded-lg border border-white/15 bg-white/10 px-5 text-sm font-semibold uppercase tracking-wide text-white backdrop-blur-sm transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 whitespace-nowrap shrink-0"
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

                <button
                  type="button"
                  onClick={() => onOpenDetails(current)}
                  aria-label={`More details about ${current.title}`}
                  className="inline-flex h-11 items-center gap-2 rounded-lg border border-white/10 bg-[#16191D]/80 px-4 text-sm font-medium text-[#D1D5DB] transition-colors hover:border-white/25 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 whitespace-nowrap shrink-0"
                >
                  <Info className="h-4 w-4" />
                  <span className="hidden sm:inline">Details</span>
                </button>
              </div>
            </div>
          </div>

          {/* Left/Right Slide Arrows */}
          {slides.length > 1 && (
            <>
              <button
                type="button"
                onClick={() =>
                  setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length)
                }
                aria-label="Previous featured title"
                className="absolute left-3 top-1/2 hidden -translate-y-1/2 items-center justify-center rounded-full bg-black/50 p-2 text-white/80 opacity-0 backdrop-blur-sm transition-all hover:bg-black/80 hover:text-white group-hover:opacity-100 sm:flex"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => setActiveIndex((prev) => (prev + 1) % slides.length)}
                aria-label="Next featured title"
                className="absolute right-3 top-1/2 hidden -translate-y-1/2 items-center justify-center rounded-full bg-black/50 p-2 text-white/80 opacity-0 backdrop-blur-sm transition-all hover:bg-black/80 hover:text-white group-hover:opacity-100 sm:flex"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}
        </div>
      </div>

      {/* Pagination Dots */}
      {slides.length > 1 && (
        <div className="mt-3.5 flex items-center justify-center gap-2">
          {slides.map((slide, idx) => {
            const active = idx === activeIndex;
            return (
              <button
                key={slide.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={`View slide ${idx + 1}: ${slide.title}`}
                className={`h-1.5 rounded-full transition-all ${
                  active ? 'w-6 bg-[#22C55E]' : 'w-1.5 bg-white/25 hover:bg-white/50'
                }`}
              />
            );
          })}
        </div>
      )}
    </section>
  );
}
