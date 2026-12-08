import { Play, Star } from 'lucide-react';
import type { Genre, MediaItem } from '../types/tmdb';
import { MediaImage } from './MediaImage';
import { formatReleaseYear } from '../utils/media';

interface CatalogGridProps {
  title: string;
  subtitle?: string;
  items: MediaItem[];
  loading?: boolean;
  genres?: Genre[];
  selectedGenre?: number | null;
  onSelectGenre?: (genreId: number | null) => void;
  sortBy?: string;
  onChangeSort?: (sort: string) => void;
  onSelectMedia: (item: MediaItem) => void;
  onPlayMedia: (item: MediaItem) => void;
  emptyMessage?: string;
}

export function CatalogGrid({
  title,
  subtitle,
  items,
  loading = false,
  genres,
  selectedGenre,
  onSelectGenre,
  sortBy,
  onChangeSort,
  onSelectMedia,
  onPlayMedia,
  emptyMessage = 'No titles matched your selection.',
}: CatalogGridProps) {
  return (
    <section className="mx-auto max-w-[1440px] px-4 py-8 sm:px-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-extrabold uppercase tracking-tight text-white sm:text-4xl">
            {title}
          </h1>
          {subtitle && (
            <p className="mt-1 text-sm text-[#9CA3AF]">{subtitle}</p>
          )}
        </div>

        {onChangeSort && sortBy && (
          <div className="flex items-center gap-1 rounded-lg bg-[#16191D] p-1">
            {(
              [
                { id: 'popularity.desc', label: 'Popular' },
                { id: 'vote_average.desc', label: 'Top Rated' },
                { id: 'primary_release_date.desc', label: 'Newest' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChangeSort(opt.id)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                  sortBy === opt.id
                    ? 'bg-[#22C55E] text-[#050505] font-semibold'
                    : 'text-[#9CA3AF] hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Genre Filter Row */}
      {genres && genres.length > 0 && onSelectGenre && (
        <div className="mb-7 flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar">
          <button
            type="button"
            onClick={() => onSelectGenre(null)}
            className={`shrink-0 rounded-lg px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
              selectedGenre === null
                ? 'bg-[#22C55E] text-[#050505]'
                : 'border border-white/10 bg-[#16191D] text-[#D1D5DB] hover:border-white/25 hover:text-white'
            }`}
          >
            All Genres
          </button>
          {genres.map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => onSelectGenre(g.id)}
              className={`shrink-0 rounded-lg px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                selectedGenre === g.id
                  ? 'bg-[#22C55E] text-[#050505]'
                  : 'border border-white/10 bg-[#16191D] text-[#D1D5DB] hover:border-white/25 hover:text-white'
              }`}
            >
              {g.name}
            </button>
          ))}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {Array.from({ length: 12 }).map((_, i) => (
            <div
              key={i}
              className="aspect-[2/3] animate-pulse rounded-xl bg-[#16191D]"
            />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-[#14171B] px-6 py-16 text-center">
          <p className="text-base font-medium text-white">{emptyMessage}</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {items.map((item) => (
            <div key={`${item.media_type}-${item.id}`} className="group">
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
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />

                  {item.vote_average > 0 && (
                    <span className="absolute right-2 top-2 inline-flex items-center gap-1 rounded bg-black/75 px-1.5 py-0.5 text-[11px] font-semibold tabular-nums text-white backdrop-blur-sm">
                      <Star className="h-3 w-3 fill-[#FACC15] text-[#FACC15]" />
                      <span>{item.vote_average.toFixed(1)}</span>
                    </span>
                  )}

                  <span
                    onClick={(e) => {
                      e.stopPropagation();
                      onPlayMedia(item);
                    }}
                    role="button"
                    tabIndex={-1}
                    aria-label={`Play ${item.title}`}
                    className="absolute inset-0 m-auto flex h-11 w-11 items-center justify-center rounded-full bg-black/55 text-white opacity-90 backdrop-blur-sm transition-all duration-200 group-hover:scale-110 group-hover:bg-[#22C55E] group-hover:text-[#050505]"
                  >
                    <Play className="ml-0.5 h-5 w-5 fill-current" />
                  </span>
                </div>

                <div className="mt-2 px-0.5">
                  <h3 className="truncate text-sm font-medium text-white transition-colors group-hover:text-[#22C55E]">
                    {item.title}
                  </h3>
                  <p className="mt-0.5 text-xs text-[#9CA3AF]">
                    {item.media_type === 'tv' ? 'Series' : 'Movie'} ·{' '}
                    {formatReleaseYear(item.release_date)}
                  </p>
                </div>
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
