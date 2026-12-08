import { useCallback, useEffect, useMemo, useState } from 'react';
import { CatalogGrid } from './components/CatalogGrid';
import { Footer } from './components/Footer';
import { Header, type NavTab } from './components/Header';
import { HeroCarousel } from './components/HeroCarousel';
import { ContinueWatchingRow, MediaRow } from './components/MediaRow';
import { TitleDetailsPage } from './components/TitleDetailsPage';
import { TvAppDownloadPage } from './components/TvAppDownloadPage';
import type {
  ContinueWatchingItem,
  HomeCatalogResponse,
  MediaItem,
} from './types/tmdb';

const STORAGE_MY_LIST = 'flixstream_my_list_v1';
const STORAGE_CONTINUE = 'flixstream_continue_watching_v1';
const STORAGE_PROFILE = 'flixstream_profile_name_v1';

const SEED_CONTINUE_WATCHING: ContinueWatchingItem[] = [
  {
    id: 95396,
    media_type: 'tv',
    title: 'Severance',
    backdrop_path: '/ixgFmf1X59PUy2PPMp4iQSxh2D2.jpg',
    poster_path: '/lFf6LLrQjYldcZItzOkGmMMigP7.jpg',
    progress: 75,
    season: 2,
    episode: 4,
    updatedAt: Date.now() - 1000 * 60 * 30,
  },
  {
    id: 157336,
    media_type: 'movie',
    title: 'Interstellar',
    backdrop_path: '/xJHokMbljvjADYdit5fK5VQsXEG.jpg',
    poster_path: '/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg',
    progress: 92,
    updatedAt: Date.now() - 1000 * 60 * 90,
  },
  {
    id: 106379,
    media_type: 'tv',
    title: 'Fallout',
    backdrop_path: '/q8eejfqf0lcbZ8vO7t8T22v3n7C.jpg',
    poster_path: '/AnsSKR9LuK0T9bAOcPVA3PUvyWj.jpg',
    progress: 40,
    season: 1,
    episode: 8,
    updatedAt: Date.now() - 1000 * 60 * 180,
  },
];

function readLocalJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [searchQuery, setSearchQuery] = useState('');
  const [catalog, setCatalog] = useState<HomeCatalogResponse | null>(null);
  const [loadingHome, setLoadingHome] = useState(true);
  const [homeError, setHomeError] = useState<string | null>(null);

  // Discover state for Movies / TV Shows tabs
  const [selectedGenre, setSelectedGenre] = useState<number | null>(null);
  const [sortBy, setSortBy] = useState('popularity.desc');
  const [discoverItems, setDiscoverItems] = useState<MediaItem[]>([]);
  const [loadingDiscover, setLoadingDiscover] = useState(false);

  // Search results state
  const [searchResults, setSearchResults] = useState<MediaItem[]>([]);
  const [loadingSearch, setLoadingSearch] = useState(false);

  // User persisted preferences & lists
  const [myList, setMyList] = useState<MediaItem[]>(() =>
    readLocalJson<MediaItem[]>(STORAGE_MY_LIST, [])
  );
  const [continueWatching, setContinueWatching] = useState<ContinueWatchingItem[]>(
    () => readLocalJson<ContinueWatchingItem[]>(STORAGE_CONTINUE, SEED_CONTINUE_WATCHING)
  );
  const [profileName, setProfileName] = useState<string>(() => {
    return localStorage.getItem(STORAGE_PROFILE) || 'Sarah';
  });

  // Active details page state (always shown before playing)
  const [selectedTitle, setSelectedTitle] = useState<{
    media: MediaItem;
    season: number;
    episode: number;
    resumeProgress?: number;
  } | null>(null);

  // Persist user state
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_MY_LIST, JSON.stringify(myList));
    } catch {
      // Ignore storage quota errors
    }
  }, [myList]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CONTINUE, JSON.stringify(continueWatching));
    } catch {
      // Ignore storage quota errors
    }
  }, [continueWatching]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PROFILE, profileName);
    } catch {
      // Ignore
    }
  }, [profileName]);

  // Load Home catalog on mount
  useEffect(() => {
    let cancelled = false;
    setLoadingHome(true);
    fetch('/api/tmdb/home')
      .then((res) => {
        if (!res.ok) throw new Error('Failed to load TMDB catalog');
        return res.json();
      })
      .then((data: HomeCatalogResponse) => {
        if (cancelled) return;
        setCatalog(data);
        setHomeError(null);
      })
      .catch((err) => {
        if (!cancelled) {
          setHomeError(err instanceof Error ? err.message : 'Unable to load catalog');
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingHome(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // Reset genre filter when switching between Movies and TV Shows
  useEffect(() => {
    setSelectedGenre(null);
  }, [activeTab]);

  // Fetch Discover results when browsing TV Shows or Movies tabs
  useEffect(() => {
    if (activeTab !== 'tv' && activeTab !== 'movies') return;
    let cancelled = false;
    setLoadingDiscover(true);

    const params = new URLSearchParams({
      type: activeTab === 'tv' ? 'tv' : 'movie',
      sort:
        activeTab === 'tv' && sortBy === 'primary_release_date.desc'
          ? 'first_air_date.desc'
          : sortBy,
    });
    if (selectedGenre !== null) {
      params.set('genre', String(selectedGenre));
    }

    fetch(`/api/tmdb/discover?${params.toString()}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled) return;
        setDiscoverItems(Array.isArray(data?.results) ? data.results : []);
      })
      .catch(() => {
        if (!cancelled) setDiscoverItems([]);
      })
      .finally(() => {
        if (!cancelled) setLoadingDiscover(false);
      });

    return () => {
      cancelled = true;
    };
  }, [activeTab, selectedGenre, sortBy]);

  // Debounced live search
  useEffect(() => {
    const q = searchQuery.trim();
    if (!q) {
      setSearchResults([]);
      setLoadingSearch(false);
      return;
    }

    let cancelled = false;
    setLoadingSearch(true);

    const timer = window.setTimeout(() => {
      fetch(`/api/tmdb/search?q=${encodeURIComponent(q)}`)
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (cancelled) return;
          setSearchResults(Array.isArray(data?.results) ? data.results : []);
        })
        .catch(() => {
          if (!cancelled) setSearchResults([]);
        })
        .finally(() => {
          if (!cancelled) setLoadingSearch(false);
        });
    }, 280);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [searchQuery]);

  const allGenres = useMemo(() => {
    if (!catalog) return [];
    return [...catalog.movieGenres, ...catalog.tvGenres];
  }, [catalog]);

  const isInMyList = useCallback(
    (item: MediaItem) =>
      myList.some((m) => m.id === item.id && m.media_type === item.media_type),
    [myList]
  );

  const handleToggleMyList = useCallback((item: MediaItem) => {
    setMyList((prev) => {
      const exists = prev.some(
        (m) => m.id === item.id && m.media_type === item.media_type
      );
      if (exists) {
        return prev.filter(
          (m) => !(m.id === item.id && m.media_type === item.media_type)
        );
      }
      return [item, ...prev];
    });
  }, []);

  const handleRecordWatch = useCallback(
    (media: MediaItem, season?: number, episode?: number, increment = false) => {
      setContinueWatching((prev) => {
        const existing = prev.find(
          (item) => item.id === media.id && item.media_type === media.media_type
        );
        const nextProgress = existing
          ? increment
            ? Math.min(96, existing.progress + 5)
            : existing.progress
          : 12;

        const updated: ContinueWatchingItem = {
          id: media.id,
          media_type: media.media_type,
          title: media.title,
          backdrop_path: media.backdrop_path,
          poster_path: media.poster_path,
          progress: nextProgress,
          season: media.media_type === 'tv' ? season || existing?.season || 1 : undefined,
          episode:
            media.media_type === 'tv' ? episode || existing?.episode || 1 : undefined,
          updatedAt: Date.now(),
        };

        const others = prev.filter(
          (item) => !(item.id === media.id && item.media_type === media.media_type)
        );
        return [updated, ...others].slice(0, 12);
      });
    },
    []
  );

  const openDetailsPage = useCallback(
    (
      media: MediaItem,
      season = 1,
      episode = 1,
      resumeProgress?: number
    ) => {
      const existingProgress = continueWatching.find(
        (c) => c.id === media.id && c.media_type === media.media_type
      );
      setSelectedTitle({
        media,
        season: existingProgress?.season || season,
        episode: existingProgress?.episode || episode,
        resumeProgress: resumeProgress ?? existingProgress?.progress,
      });
    },
    [continueWatching]
  );

  const handleOpenContinueItem = useCallback(
    (item: ContinueWatchingItem) => {
      const baseMedia: MediaItem = {
        id: item.id,
        media_type: item.media_type,
        title: item.title,
        overview: '',
        poster_path: item.poster_path,
        backdrop_path: item.backdrop_path,
        release_date: '',
        vote_average: 8.0,
        vote_count: 0,
        popularity: 0,
        genre_ids: [],
      };
      openDetailsPage(
        baseMedia,
        item.season || 1,
        item.episode || 1,
        item.progress
      );
    },
    [openDetailsPage]
  );

  const handleRemoveContinueItem = useCallback(
    (id: number, mediaType: 'movie' | 'tv') => {
      setContinueWatching((prev) =>
        prev.filter((item) => !(item.id === id && item.media_type === mediaType))
      );
    },
    []
  );

  const isSearching = searchQuery.trim().length > 0;

  return (
    <div className="flex min-h-screen flex-col bg-[#0B0D0F] text-[#F3F4F6]">
      <Header
        activeTab={activeTab}
        onSelectTab={(tab) => {
          setSelectedTitle(null);
          setActiveTab(tab);
        }}
        searchQuery={searchQuery}
        onSearchChange={(q) => {
          if (q.trim()) setSelectedTitle(null);
          setSearchQuery(q);
        }}
        newReleases={catalog?.newReleases || []}
        onSelectMedia={(m) => openDetailsPage(m)}
        profileName={profileName}
        onUpdateProfileName={setProfileName}
        onClearHistory={() => setContinueWatching([])}
        myListCount={myList.length}
      />

      <main className="flex-1">
        {homeError ? (
          <div className="mx-auto max-w-xl px-4 py-20 text-center">
            <h2 className="font-display text-2xl font-bold uppercase text-white">
              Unable to reach catalog
            </h2>
            <p className="mt-2 text-sm text-[#9CA3AF]">{homeError}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 rounded-lg bg-[#22C55E] px-5 py-2.5 text-sm font-bold text-[#050505]"
            >
              Retry
            </button>
          </div>
        ) : selectedTitle ? (
          <TitleDetailsPage
            media={selectedTitle.media}
            initialSeason={selectedTitle.season}
            initialEpisode={selectedTitle.episode}
            resumeProgress={selectedTitle.resumeProgress}
            genres={allGenres}
            isInMyList={isInMyList}
            onToggleMyList={handleToggleMyList}
            onBack={() => setSelectedTitle(null)}
            onSelectRecommendation={(rec) => openDetailsPage(rec)}
            onRecordWatch={handleRecordWatch}
          />
        ) : isSearching ? (
          <CatalogGrid
            title={`Results for "${searchQuery.trim()}"`}
            subtitle="Matched across TMDB movies and TV series"
            items={searchResults}
            loading={loadingSearch}
            onSelectMedia={(m) => openDetailsPage(m)}
            onPlayMedia={(m) => openDetailsPage(m)}
            emptyMessage={`No movies or TV shows found matching "${searchQuery.trim()}".`}
          />
        ) : activeTab === 'tv' ? (
          <CatalogGrid
            title="TV Shows"
            subtitle="Stream series and episodes on demand"
            items={discoverItems}
            loading={loadingDiscover}
            genres={catalog?.tvGenres}
            selectedGenre={selectedGenre}
            onSelectGenre={setSelectedGenre}
            sortBy={sortBy}
            onChangeSort={setSortBy}
            onSelectMedia={(m) => openDetailsPage(m)}
            onPlayMedia={(m) => openDetailsPage(m)}
          />
        ) : activeTab === 'movies' ? (
          <CatalogGrid
            title="Movies"
            subtitle="Discover feature films powered by TMDB"
            items={discoverItems}
            loading={loadingDiscover}
            genres={catalog?.movieGenres}
            selectedGenre={selectedGenre}
            onSelectGenre={setSelectedGenre}
            sortBy={sortBy}
            onChangeSort={setSortBy}
            onSelectMedia={(m) => openDetailsPage(m)}
            onPlayMedia={(m) => openDetailsPage(m)}
          />
        ) : activeTab === 'new' ? (
          <CatalogGrid
            title="New & Popular"
            subtitle="Trending and recently released titles"
            items={[
              ...(catalog?.newReleases || []),
              ...(catalog?.trending || []).filter(
                (t) =>
                  !(catalog?.newReleases || []).some(
                    (n) => n.id === t.id && n.media_type === t.media_type
                  )
              ),
            ]}
            loading={loadingHome}
            onSelectMedia={(m) => openDetailsPage(m)}
            onPlayMedia={(m) => openDetailsPage(m)}
          />
        ) : activeTab === 'mylist' ? (
          <CatalogGrid
            title="My List"
            subtitle={`${myList.length} saved title${myList.length === 1 ? '' : 's'}`}
            items={myList}
            onSelectMedia={(m) => openDetailsPage(m)}
            onPlayMedia={(m) => openDetailsPage(m)}
            emptyMessage="Your list is empty. Add movies or TV shows using + My List to save them here."
          />
        ) : activeTab === 'tvapp' ? (
          <TvAppDownloadPage />
        ) : (
          <>
            <HeroCarousel
              items={catalog?.trending || []}
              genres={allGenres}
              isInMyList={isInMyList}
              onToggleMyList={handleToggleMyList}
              onPlay={(m) => openDetailsPage(m)}
              onOpenDetails={(m) => openDetailsPage(m)}
            />

            <ContinueWatchingRow
              title={`Continue Watching for ${profileName}`}
              items={continueWatching}
              onPlayItem={handleOpenContinueItem}
              onRemoveItem={handleRemoveContinueItem}
            />

            <MediaRow
              title="Trending Now"
              items={catalog?.trending || []}
              onSelectMedia={(m) => openDetailsPage(m)}
              onPlayMedia={(m) => openDetailsPage(m)}
            />

            <MediaRow
              title="New Releases"
              items={catalog?.newReleases || []}
              onSelectMedia={(m) => openDetailsPage(m)}
              onPlayMedia={(m) => openDetailsPage(m)}
            />

            <MediaRow
              title="Top 10 in USA"
              items={catalog?.topTen || []}
              variant="top10"
              onSelectMedia={(m) => openDetailsPage(m)}
              onPlayMedia={(m) => openDetailsPage(m)}
            />
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}
