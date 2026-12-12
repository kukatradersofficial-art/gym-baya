import {useEffect, useLayoutEffect, useRef, useState} from 'react';
import {Dumbbell} from 'lucide-react';
import {IMAGE_MEDIA_REGISTRY} from '../data/gymData';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  loading?: 'eager' | 'lazy';
  sizes?: string;
  fetchPriority?: 'high' | 'low' | 'auto';
}

// Session-level caches so remounted slides/chapters render immediately without flashing
// and genuinely broken URLs never retry in an infinite loop.
const LOADED_IMAGE_URLS = new Set<string>();
const FAILED_IMAGE_URLS = new Set<string>();

export function ResilientImage({
  src,
  alt,
  className = '',
  fallbackLabel = 'MAX FITNESS HIRIYUR',
  loading = 'lazy',
  sizes,
  fetchPriority,
}: ResilientImageProps) {
  const imgRef = useRef<HTMLImageElement>(null);
  const prevSrcRef = useRef<string>(src);
  const mediaMeta = IMAGE_MEDIA_REGISTRY[src];

  const [useFallbackSrc, setUseFallbackSrc] = useState(false);
  const activeSrc = useFallbackSrc && mediaMeta?.originalFallback ? mediaMeta.originalFallback : src;

  const [loadedUrl, setLoadedUrl] = useState<string | null>(() =>
    LOADED_IMAGE_URLS.has(activeSrc) ? activeSrc : null
  );
  const [failedUrl, setFailedUrl] = useState<string | null>(() =>
    FAILED_IMAGE_URLS.has(activeSrc) ? activeSrc : null
  );

  // Reset one-shot fallback flag only when parent actually switches to a different image src
  useEffect(() => {
    if (prevSrcRef.current === src) return;
    prevSrcRef.current = src;
    setUseFallbackSrc(false);
    setLoadedUrl(LOADED_IMAGE_URLS.has(src) ? src : null);
    setFailedUrl(FAILED_IMAGE_URLS.has(src) ? src : null);
  }, [src]);

  // Synchronously detect already-cached images or already-errored images on mount/refresh
  useLayoutEffect(() => {
    if (LOADED_IMAGE_URLS.has(activeSrc)) return;
    const img = imgRef.current;
    if (!img) return;
    if (img.complete) {
      if (img.naturalWidth > 0) {
        LOADED_IMAGE_URLS.add(activeSrc);
        setLoadedUrl((prev) => (prev === activeSrc ? prev : activeSrc));
      } else if (!useFallbackSrc && mediaMeta?.originalFallback && mediaMeta.originalFallback !== src) {
        setUseFallbackSrc(true);
      } else {
        FAILED_IMAGE_URLS.add(activeSrc);
        setFailedUrl((prev) => (prev === activeSrc ? prev : activeSrc));
      }
    }
  }, [activeSrc, mediaMeta?.originalFallback, src, useFallbackSrc]);

  const isLoaded = loadedUrl === activeSrc || LOADED_IMAGE_URLS.has(activeSrc);
  const hasError = failedUrl === activeSrc || FAILED_IMAGE_URLS.has(activeSrc);

  if (hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#141418] via-[#0F0F13] to-[#0A0A0C] border border-white/10 text-[#A1A1AA] p-6 ${className}`}
      >
        <Dumbbell className="w-8 h-8 text-[#E50914] mb-3 opacity-80" strokeWidth={1.5} />
        <span className="font-display text-sm tracking-[0.18em] text-[#F5F5F7]/80 text-center">
          {fallbackLabel}
        </span>
      </div>
    );
  }

  const handleLoad = () => {
    LOADED_IMAGE_URLS.add(activeSrc);
    setLoadedUrl((prev) => (prev === activeSrc ? prev : activeSrc));
  };

  const handleError = () => {
    if (!useFallbackSrc && mediaMeta?.originalFallback && mediaMeta.originalFallback !== src) {
      setUseFallbackSrc(true);
      return;
    }
    FAILED_IMAGE_URLS.add(activeSrc);
    setFailedUrl((prev) => (prev === activeSrc ? prev : activeSrc));
  };

  const resolvedPriority = fetchPriority ?? (loading === 'eager' ? 'high' : 'low');
  const placeholderBg = isLoaded ? '' : 'bg-[#121215]';

  const imgElement = (
    <img
      ref={imgRef}
      src={activeSrc}
      alt={alt}
      width={mediaMeta?.width}
      height={mediaMeta?.height}
      loading={loading}
      decoding="async"
      fetchPriority={resolvedPriority}
      referrerPolicy="no-referrer"
      onLoad={handleLoad}
      onError={handleError}
      className={`${placeholderBg} ${className}`.trim()}
    />
  );

  if (mediaMeta && !useFallbackSrc) {
    const resolvedSizes = sizes ?? mediaMeta.sizes;
    return (
      <picture className="contents">
        {mediaMeta.avifSrcSet && (
          <source type="image/avif" srcSet={mediaMeta.avifSrcSet} sizes={resolvedSizes} />
        )}
        <source type="image/webp" srcSet={mediaMeta.webpSrcSet} sizes={resolvedSizes} />
        {imgElement}
      </picture>
    );
  }

  return imgElement;
}
