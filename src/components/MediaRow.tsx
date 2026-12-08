import { useRef } from 'react';
import { ChevronLeft, ChevronRight, Play, Star, X } from 'lucide-react';
import type { ContinueWatchingItem, MediaItem } from '../types/tmdb';
import { MediaImage } from './MediaImage';

interface ContinueWatchingRowProps {
  title: string;
  items: ContinueWatchingItem[];
  onPlayItem: (item: ContinueWatchingItem) => void;
  onRemoveItem: (id: number, mediaType: 'movie' | 'tv') => void;
}

export function ContinueWatchingRow({
  title,
  items,
  onPlayItem,
  onRemoveItem,
}: ContinueWatchingRowProps) {
  const railRef = useRef<HTMLDivElement>(null);

  if (!items.length) return null;

  const scrollByAmount = (direction: 'left' | 'right') => {
    if (!railRef.current) return;
    const offset = direction === 'left' ? -420 : 420;
    railRef.current.scrollBy({ left: offset, behavior: 'smooth' });
  };

  return (
    <section className="mx-auto max-w-[1440px] px-4 pt-8 sm:px-8">
      <div className="mb-3.5 flex items-center justify-between">
        <h2 className="font-display text-xl font-bold uppercase tracking-wide text-white sm:text-2xl">
          {title}
        </h2>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => scrollByAmount('left')}
            aria-label={`Scroll ${title} left`}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-[#16191D] text-[#9CA3AF] transition-colors hover:border-white/25 hover:text-white"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => scrollByAmount('right')}
            aria-label={`Scroll ${title} right`}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-[#16191D] text-[#9CA3AF] transition-colors hover:border-white/25 hover:text-white"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div
        ref={railRef}
        className="flex gap-4 overflow-x-auto pb-2 no-scrollbar"
      >
        {items.map((item) => (
          <div
            key={`${item.media_type}-${item.id}`}
            className="group relative w-[260px] shrink-0 overflow-hidden rounded-xl border border-white/[0.08] bg-[#16191D] transition-transform duration-200 hover:-translate-y-0.5 sm:w-[310px]"
          >
            <button
              type="button"
              onClick={() => onPlayItem(item)}
              className="block w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22C55E]"
            >
              <div className="relative aspect-video w-full overflow-hidden bg-[#101214]">
                <MediaImage
                  path={item.backdrop_path || item.poster_path}
                  alt={item.title}
                  mediaId={item.id}
                  variant="backdrop"
                  size="w780"
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B0D0F] via-black/25 to-transparent" />

                {/* Centered Play Circle */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur-md transition-all duration-200 group-hover:scale-110 group-hover:bg-[#22C55E] group-hover:text-[#050505]">
                    <Play className="ml-0.5 h-5 w-5 fill-current" />
                  </span>
                </div>
              </div>

              <div className="px-3.5 pb-3 pt-2.5">
                <div className="flex items-end justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-semibold text-white">
                      {item.title}
                    </h3>
                    <p className="mt-0.5 text-xs text-[#9CA3AF]">
                      {item.media_type === 'tv' && item.season && item.episode
                        ? `S${item.season}:E${item.episode}`
                        : 'Movie'}
                    </p>
                  </div>
                  <span className="shrink-0 text-xs font-medium tabular-nums text-[#D1D5DB]">
                    {item.progress}%
                  </span>
                </div>

                <div className="mt-2.5 h-1 w-full overflow-hidden rounded-full bg-white/15">
                  <div
                    className="h-full rounded-full bg-[#22C55E] transition-all"
                    style={{ width: `${Math.min(100, Math.max(4, item.progress))}%` }}
                  />
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onRemoveItem(item.id, item.media_type);
              }}
              aria-label={`Remove ${item.title} from Continue Watching`}
              className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-black/65 text-white/80 opacity-0 transition-opacity hover:bg-black hover:text-white group-hover:opacity-100"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}

interface MediaRowProps {
  title: string;
  items: MediaItem[];
  variant?: 'poster' | 'top10';
  onSelectMedia: (item: MediaItem) => void;
  onPlayMedia: (item: MediaItem) => void;
}

export function MediaRow({
  title,
  items,
  variant = 'poster',
  onSelectMedia,
  onPlayMedia,
}: MediaRowProps) {
  const railRef = useRef<HTMLDivElement>(null);

  if (!items.length) return null;

  const scrollByAmount = (direction: 'left' | 'right') => {
    if (!railRef.current) return;
    const offset = direction === 'left' ? -520 : 520;
    railRef.current.scrollBy({ left: offset, behavior: 'smooth' });
  };

  return (
    <section className="mx-auto max-w-[1440px] px-4 pt-9 sm:px-8">
      <div className="mb-3.5 flex items-center justify-between">
        <h2 className="font-display text-xl font-bold uppercase tracking-wide text-white sm:text-2xl">
          {title}
        </h2>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => scrollByAmount('left')}
            aria-label={`Scroll ${title} left`}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-[#16191D] text-[#9CA3AF] transition-colors hover:border-white/25 hover:text-white"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => scrollByAmount('right')}
            aria-label={`Scroll ${title} right`}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-[#16191D] text-[#9CA3AF] transition-colors hover:border-white/25 hover:text-white"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div
        ref={railRef}
        className="flex gap-4 overflow-x-auto pb-2 no-scrollbar"
      >
        {items.map((item, idx) => {
          if (variant === 'top10') {
            return (
              <div
                key={`${item.media_type}-${item.id}`}
                className="group relative flex shrink-0 items-end pl-9 sm:pl-12"
              >
                <span
                  aria-hidden="true"
                  className="top10-numeral pointer-events-none absolute -bottom-1 left-0 z-0 text-[96px] sm:text-[124px]"
                >
                  {idx + 1}
                </span>

                <div className="relative z-10 w-[142px] sm:w-[164px]">
                  <button
                    type="button"
                    onClick={() => onSelectMedia(item)}
                    className="block w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22C55E]"
                  >
                    <div className="relative aspect-[2/3] w-full overflow-hidden rounded-xl border border-white/10 bg-[#16191D] shadow-lg">
                      <MediaImage
                        path={item.poster_path}
                        alt={item.title}
                        mediaId={item.id}
                        variant="poster"
                        size="w500"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent opacity-80" />
                      <span
                        onClick={(e) => {
                          e.stopPropagation();
                          onPlayMedia(item);
                        }}
                        role="button"
                        tabIndex={-1}
                        aria-label={`Play ${item.title}`}
                        className="absolute inset-0 m-auto flex h-11 w-11 items-center justify-center rounded-full bg-black/55 text-white opacity-0 backdrop-blur-sm transition-all group-hover:opacity-100 hover:bg-[#22C55E] hover:text-[#050505]"
                      >
                        <Play className="ml-0.5 h-5 w-5 fill-current" />
                      </span>
                    </div>
                  </button>
                </div>
              </div>
            );
          }

          return (
            <div
              key={`${item.media_type}-${item.id}`}
              className="group w-[150px] shrink-0 sm:w-[178px]"
            >
              <button
                type="button"
                onClick={() => onSelectMedia(item)}
                className="block w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22C55E]"
              >
                <div className="relative aspect-[2/3] w-full overflow-hidden rounded-xl border border-white/[0.08] bg-[#16191D]">
                  <MediaImage
                    path={item.poster_path}
                    alt={item.title}
                    mediaId={item.id}
                    variant="poster"
                    size="w500"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />

                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />

                  {/* Top-right TMDB score */}
                  {item.vote_average > 0 && (
                    <span className="absolute right-2 top-2 inline-flex items-center gap-1 rounded bg-black/75 px-1.5 py-0.5 text-[11px] font-semibold tabular-nums text-white backdrop-blur-sm">
                      <Star className="h-3 w-3 fill-[#FACC15] text-[#FACC15]" />
                      <span>{item.vote_average.toFixed(1)}</span>
                    </span>
                  )}

                  {/* Centered Play Button on hover / subtle indicator */}
                  <span
                    onClick={(e) => {
                      e.stopPropagation();
                      onPlayMedia(item);
                    }}
                    role="button"
                    tabIndex={-1}
                    aria-label={`Stream ${item.title}`}
                    className="absolute inset-0 m-auto flex h-11 w-11 items-center justify-center rounded-full bg-black/55 text-white opacity-90 backdrop-blur-sm transition-all duration-200 group-hover:scale-110 group-hover:bg-[#22C55E] group-hover:text-[#050505]"
                  >
                    <Play className="ml-0.5 h-5 w-5 fill-current" />
                  </span>
                </div>

                <div className="mt-2 px-0.5">
                  <h3 className="truncate text-sm font-medium text-white group-hover:text-[#22C55E] transition-colors">
                    {item.title}
                  </h3>
                  <p className="mt-0.5 text-xs text-[#9CA3AF]">
                    {item.media_type === 'tv' ? 'Series' : 'Movie'}
                  </p>
                </div>
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}
