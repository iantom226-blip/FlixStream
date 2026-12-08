import { useEffect, useRef, useState } from 'react';
import { Bell, ChevronDown, Search, Trash2, User, X } from 'lucide-react';
import type { MediaItem } from '../types/tmdb';
import { MediaImage } from './MediaImage';
import { formatReleaseYear } from '../utils/media';

export type NavTab = 'home' | 'tv' | 'movies' | 'new' | 'mylist' | 'tvapp';

interface HeaderProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  newReleases: MediaItem[];
  onSelectMedia: (media: MediaItem) => void;
  profileName: string;
  onUpdateProfileName: (name: string) => void;
  onClearHistory: () => void;
  myListCount: number;
}

const NAV_ITEMS: { id: NavTab; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'tv', label: 'TV Shows' },
  { id: 'movies', label: 'Movies' },
  { id: 'new', label: 'New & Popular' },
  { id: 'mylist', label: 'My List' },
  { id: 'tvapp', label: 'TV App' },
];

export function Header({
  activeTab,
  onSelectTab,
  searchQuery,
  onSearchChange,
  newReleases,
  onSelectMedia,
  profileName,
  onUpdateProfileName,
  onClearHistory,
  myListCount,
}: HeaderProps) {
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [editingName, setEditingName] = useState(profileName);
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setEditingName(profileName);
  }, [profileName]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.06] bg-[#0B0D0F]/92 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-8">
        {/* Zone 1: Brand Wordmark + Nav */}
        <div className="flex items-center gap-8">
          <button
            type="button"
            onClick={() => {
              onSearchChange('');
              onSelectTab('home');
            }}
            className="flex shrink-0 items-center font-display text-2xl font-extrabold tracking-tight whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22C55E]"
          >
            <span className="text-[#22C55E]">FLIX</span>
            <span className="text-white">STREAM</span>
          </button>

          <nav className="hidden items-center gap-6 md:flex" aria-label="Primary navigation">
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id && !searchQuery.trim();
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSearchChange('');
                    onSelectTab(item.id);
                  }}
                  className={`relative py-1.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22C55E] ${
                    isActive ? 'text-white' : 'text-[#9CA3AF] hover:text-white'
                  }`}
                >
                  {item.label}
                  {item.id === 'mylist' && myListCount > 0 && (
                    <span className="ml-1.5 text-xs tabular-nums text-[#22C55E]">
                      ({myListCount})
                    </span>
                  )}
                  {isActive && (
                    <span className="absolute inset-x-0 -bottom-[1px] h-0.5 rounded-full bg-[#22C55E]" />
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Zone 3: Search + Notifications + Profile */}
        <div className="flex items-center gap-3">
          <div className="relative flex items-center">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search titles..."
              aria-label="Search movies and TV shows"
              className="h-9 w-36 rounded-lg border border-white/10 bg-[#16191D] pl-3 pr-9 text-sm text-white placeholder-[#6B7280] transition-all focus:w-48 focus:border-[#22C55E]/60 focus:outline-none sm:w-52 sm:focus:w-64"
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear search"
                className="absolute right-2.5 text-[#9CA3AF] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            ) : (
              <Search className="pointer-events-none absolute right-2.5 h-4 w-4 text-[#9CA3AF]" />
            )}
          </div>

          {/* Notifications Popover */}
          <div className="relative" ref={notifRef}>
            <button
              type="button"
              onClick={() => {
                setNotifOpen((prev) => !prev);
                setProfileOpen(false);
              }}
              aria-label="New releases notifications"
              className="flex h-9 w-9 items-center justify-center rounded-lg text-[#9CA3AF] transition-colors hover:bg-white/5 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22C55E]"
            >
              <Bell className="h-4.5 w-4.5" />
            </button>

            {notifOpen && (
              <div className="absolute right-0 mt-2 w-80 overflow-hidden rounded-xl border border-white/10 bg-[#14171B] shadow-2xl">
                <div className="border-b border-white/10 px-4 py-3">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[#9CA3AF]">
                    Latest TMDB Arrivals
                  </h3>
                </div>
                <div className="max-h-80 divide-y divide-white/[0.06] overflow-y-auto">
                  {newReleases.slice(0, 5).map((item) => (
                    <button
                      key={`${item.media_type}-${item.id}`}
                      type="button"
                      onClick={() => {
                        setNotifOpen(false);
                        onSelectMedia(item);
                      }}
                      className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-white/5"
                    >
                      <MediaImage
                        path={item.poster_path}
                        alt={item.title}
                        mediaId={item.id}
                        variant="poster"
                        size="w342"
                        className="h-14 w-10 shrink-0 rounded object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-white">{item.title}</p>
                        <p className="mt-0.5 text-xs text-[#9CA3AF]">
                          {item.media_type === 'tv' ? 'TV Series' : 'Movie'} ·{' '}
                          {formatReleaseYear(item.release_date)} · ★ {item.vote_average.toFixed(1)}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Profile & Shield Settings Popover */}
          <div className="relative" ref={profileRef}>
            <button
              type="button"
              onClick={() => {
                setProfileOpen((prev) => !prev);
                setNotifOpen(false);
              }}
              className="flex h-9 items-center gap-2 rounded-lg px-2 text-sm font-medium text-white transition-colors hover:bg-white/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22C55E]"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#22C55E]/20 text-[#22C55E]">
                <User className="h-4 w-4" />
              </span>
              <span className="hidden max-w-[90px] truncate sm:inline">{profileName}</span>
              <ChevronDown className="h-3.5 w-3.5 text-[#9CA3AF]" />
            </button>

            {profileOpen && (
              <div className="absolute right-0 mt-2 w-72 rounded-xl border border-white/10 bg-[#14171B] p-4 shadow-2xl">
                <div className="mb-3">
                  <label className="mb-1 block text-xs font-medium text-[#9CA3AF]">
                    Profile Name
                  </label>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (editingName.trim()) {
                        onUpdateProfileName(editingName.trim());
                      }
                    }}
                    className="flex gap-2"
                  >
                    <input
                      type="text"
                      value={editingName}
                      onChange={(e) => setEditingName(e.target.value)}
                      maxLength={20}
                      className="h-8 flex-1 rounded-md border border-white/10 bg-[#0B0D0F] px-2.5 text-xs text-white focus:border-[#22C55E] focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="h-8 rounded-md bg-[#22C55E] px-2.5 text-xs font-semibold text-[#050505] hover:bg-[#16A34A]"
                    >
                      Save
                    </button>
                  </form>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onClearHistory();
                    setProfileOpen(false);
                  }}
                  className="flex w-full items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs font-medium text-[#D1D5DB] transition-colors hover:border-red-500/40 hover:bg-red-500/10 hover:text-red-300"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Clear Continue Watching</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Compact mobile navigation row */}
      <div className="flex items-center gap-5 overflow-x-auto border-t border-white/[0.05] px-4 py-2 no-scrollbar md:hidden">
        {NAV_ITEMS.map((item) => {
          const isActive = activeTab === item.id && !searchQuery.trim();
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSearchChange('');
                onSelectTab(item.id);
              }}
              className={`shrink-0 text-xs font-medium whitespace-nowrap ${
                isActive ? 'text-[#22C55E]' : 'text-[#9CA3AF]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>
    </header>
  );
}
