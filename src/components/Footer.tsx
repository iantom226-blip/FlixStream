import { useState } from 'react';
import { X } from 'lucide-react';

type FooterTopic = 'about' | 'help' | 'terms' | 'privacy' | 'careers' | null;

const TOPIC_COPY: Record<Exclude<FooterTopic, null>, { title: string; body: string }> = {
  about: {
    title: 'About FlixStream',
    body: 'FlixStream pairs TMDB film and television discovery with integrated CineSrc playback in a full-screen theater view.',
  },
  help: {
    title: 'Playback Help',
    body: 'Select any movie or episode to launch the full-screen player. Use the top bar controls to toggle captions, switch episodes, or enter native browser fullscreen.',
  },
  terms: {
    title: 'Terms of Use',
    body: 'FlixStream is a metadata discovery and embedded player interface. All metadata and artwork are sourced via TMDB, and streams play from third-party CineSrc embeds.',
  },
  privacy: {
    title: 'Privacy',
    body: 'Your My List bookmarks, Continue Watching history, and profile preferences are stored locally in your browser. No tracking cookies or third-party ad profiles are stored by FlixStream.',
  },
  careers: {
    title: 'Careers',
    body: 'FlixStream is crafted for fast, distraction-free cinema discovery.',
  },
};

export function Footer() {
  const [topic, setTopic] = useState<FooterTopic>(null);

  return (
    <footer className="mt-16 border-t border-white/[0.06] bg-[#0B0D0F]">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-4 py-8 text-xs text-[#9CA3AF] sm:px-8">
        <div className="flex flex-wrap items-center gap-6">
          {(
            [
              { id: 'about', label: 'About' },
              { id: 'help', label: 'Help' },
              { id: 'terms', label: 'Terms' },
              { id: 'privacy', label: 'Privacy' },
              { id: 'careers', label: 'Careers' },
            ] as const
          ).map((link) => (
            <button
              key={link.id}
              type="button"
              onClick={() => setTopic(link.id)}
              className="transition-colors hover:text-white"
            >
              {link.label}
            </button>
          ))}
        </div>

        <p>© {new Date().getFullYear()} FlixStream</p>
      </div>

      {topic && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setTopic(null);
          }}
        >
          <div className="relative w-full max-w-md rounded-2xl border border-white/10 bg-[#14171B] p-6 shadow-2xl">
            <button
              type="button"
              onClick={() => setTopic(null)}
              aria-label="Close dialog"
              className="absolute right-4 top-4 rounded-full p-1 text-[#9CA3AF] hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
            <h3 className="font-display text-2xl font-bold uppercase tracking-wide text-white">
              {TOPIC_COPY[topic].title}
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-[#D1D5DB]">
              {TOPIC_COPY[topic].body}
            </p>
          </div>
        </div>
      )}
    </footer>
  );
}
