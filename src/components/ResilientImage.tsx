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

// Track successfully decoded URLs in this session so remounted slides/lightboxes skip placeholder paint.
// Never cache failures permanently so transient mobile/3G hiccups can recover cleanly.
const LOADED_IMAGE_URLS = new Set<string>();

// Progressive fallback stages:
// 0 = <picture> with responsive AVIF + WebP + compressed JPEG <img>
// 1 = direct compressed JPEG <img> (bypasses <picture> if AVIF/WebP fails on an older WebView/proxy)
// 2 = original source asset fallback
// 3 = genuine load failure UI
type FallbackStage = 0 | 1 | 2 | 3;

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

  const [stage, setStage] = useState<FallbackStage>(() => (mediaMeta ? 0 : 1));
  const activeSrc =
    stage === 2 && mediaMeta?.originalFallback ? mediaMeta.originalFallback : src;

  const [isLoaded, setIsLoaded] = useState<boolean>(() => LOADED_IMAGE_URLS.has(activeSrc));

  // Reset stage cleanly only when parent switches to a different logical image src
  useEffect(() => {
    if (prevSrcRef.current === src) return;
    prevSrcRef.current = src;
    const initialStage: FallbackStage = IMAGE_MEDIA_REGISTRY[src] ? 0 : 1;
    setStage(initialStage);
    setIsLoaded(LOADED_IMAGE_URLS.has(src));
  }, [src]);

  // Only detect already-decoded cached images synchronously.
  // NEVER infer an error from `img.complete && img.naturalWidth === 0` because lazy-loaded and
  // <picture> images legitimately report `complete === true, naturalWidth === 0` before fetching starts.
  useLayoutEffect(() => {
    if (isLoaded) return;
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth > 0) {
      LOADED_IMAGE_URLS.add(activeSrc);
      setIsLoaded(true);
    }
  }, [activeSrc, isLoaded, stage]);

  if (stage === 3) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#18181D] via-[#121216] to-[#0A0A0C] border border-white/12 text-[#A1A1AA] p-6 ${className}`}
      >
        <Dumbbell className="w-8 h-8 text-[#E50914] mb-3 opacity-85" strokeWidth={1.5} />
        <span className="font-display text-sm tracking-[0.18em] text-[#F5F5F7]/85 text-center">
          {fallbackLabel}
        </span>
      </div>
    );
  }

  const handleLoad = () => {
    LOADED_IMAGE_URLS.add(activeSrc);
    setIsLoaded(true);
  };

  const handleError = () => {
    if (stage === 0) {
      // Fall back to direct compressed JPEG without <picture> AVIF/WebP sources
      setStage(1);
      return;
    }
    if (stage === 1 && mediaMeta?.originalFallback && mediaMeta.originalFallback !== src) {
      // Fall back to original source asset
      setStage(2);
      return;
    }
    setStage(3);
  };

  // Avoid starving visible gallery images with fetchPriority="low"; default to "auto" unless eager/explicit
  const resolvedPriority = fetchPriority ?? (loading === 'eager' ? 'auto' : 'auto');
  const placeholderBg = isLoaded ? '' : 'bg-[#16161B]';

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

  if (mediaMeta && stage === 0) {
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
