import {useEffect, useLayoutEffect, useRef, useState} from 'react';
import {Dumbbell} from 'lucide-react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  loading?: 'eager' | 'lazy';
  rootMargin?: string;
}

export function ResilientImage({
  src,
  alt,
  className = '',
  fallbackLabel = 'MAX FITNESS HIRIYUR',
  loading = 'eager',
  rootMargin = '300px 150px',
}: ResilientImageProps) {
  const isLazy = loading === 'lazy';
  const sentinelRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);

  const [shouldLoad, setShouldLoad] = useState<boolean>(() => {
    if (!isLazy) return true;
    if (typeof window === 'undefined') return true;
    return typeof IntersectionObserver === 'undefined';
  });
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);
  const [errorSrc, setErrorSrc] = useState<string | null>(null);

  const isLoaded = loadedSrc === src;
  const hasError = errorSrc === src;

  useEffect(() => {
    if (!isLazy) {
      setShouldLoad(true);
    }
  }, [isLazy]);

  useEffect(() => {
    if (!isLazy || shouldLoad) return;

    const node = sentinelRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setShouldLoad(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting || entry.intersectionRatio > 0) {
            setShouldLoad(true);
            observer.disconnect();
            break;
          }
        }
      },
      {
        root: null,
        rootMargin,
        threshold: 0.01,
      }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [isLazy, rootMargin, shouldLoad]);

  useLayoutEffect(() => {
    if (!shouldLoad) return;
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth > 0) {
      setLoadedSrc(src);
    }
  }, [shouldLoad, src]);

  if (hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#141418] via-[#0F0F13] to-[#0A0A0C] border border-white/10 text-[#A1A1AA] p-6 ${className}`}
      >
        <Dumbbell className="w-8 h-8 text-[#FF4500] mb-3 opacity-80" strokeWidth={1.5} />
        <span className="font-display text-sm tracking-[0.18em] text-[#F5F5F7]/80 text-center">
          {fallbackLabel}
        </span>
      </div>
    );
  }

  if (isLazy && !shouldLoad) {
    return (
      <div
        ref={sentinelRef}
        role="img"
        aria-label={alt}
        className={`bg-gradient-to-br from-[#16161B] via-[#111115] to-[#0A0A0C] animate-pulse ${className}`}
      />
    );
  }

  const resolvedClassName = isLazy
    ? className.includes('transition-transform')
      ? className.replace('transition-transform', 'transition-[transform,opacity]')
      : `${className} transition-opacity duration-300 ease-out`
    : className;

  const visibilityClass = isLazy
    ? isLoaded
      ? 'opacity-100'
      : 'bg-[#121215] opacity-0'
    : '';

  return (
    <img
      ref={imgRef}
      src={src}
      alt={alt}
      loading={loading}
      decoding="async"
      fetchPriority={loading === 'eager' ? 'high' : 'low'}
      referrerPolicy="no-referrer"
      onLoad={() => setLoadedSrc(src)}
      onError={() => setErrorSrc(src)}
      className={`${resolvedClassName} ${visibilityClass}`.trim()}
    />
  );
}
