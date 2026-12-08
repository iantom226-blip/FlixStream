import { useEffect, useState } from 'react';
import { Film } from 'lucide-react';
import { getLocalFallbackArtwork, getTmdbImageUrl } from '../utils/media';

interface MediaImageProps {
  path: string | null | undefined;
  alt: string;
  mediaId: number;
  variant: 'poster' | 'backdrop';
  size?: 'w342' | 'w500' | 'w780' | 'w1280' | 'original';
  className?: string;
  priority?: boolean;
}

export function MediaImage({
  path,
  alt,
  mediaId,
  variant,
  size = variant === 'backdrop' ? 'w1280' : 'w500',
  className = '',
  priority = false,
}: MediaImageProps) {
  const primarySrc = getTmdbImageUrl(path, size);
  const localFallback = getLocalFallbackArtwork(mediaId, variant);

  const [stage, setStage] = useState<'primary' | 'fallback' | 'css'>(
    primarySrc ? 'primary' : 'fallback'
  );

  useEffect(() => {
    setStage(primarySrc ? 'primary' : 'fallback');
  }, [primarySrc]);

  if (stage === 'css') {
    return (
      <div
        className={`relative flex flex-col items-center justify-center bg-gradient-to-br from-[#161B22] via-[#101419] to-[#0B0D0F] p-4 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Film className="mb-2 h-8 w-8 text-[#22C55E]/70" />
        <span className="line-clamp-3 font-display text-lg font-bold uppercase tracking-wide text-white/90">
          {alt}
        </span>
      </div>
    );
  }

  const activeSrc = stage === 'primary' && primarySrc ? primarySrc : localFallback;

  return (
    <img
      src={activeSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      loading={priority ? 'eager' : 'lazy'}
      onError={() => {
        if (stage === 'primary') {
          setStage('fallback');
        } else {
          setStage('css');
        }
      }}
      className={className}
    />
  );
}
