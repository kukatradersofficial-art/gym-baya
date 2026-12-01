import {useEffect, useState} from 'react';
import {Dumbbell} from 'lucide-react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  loading?: 'eager' | 'lazy';
}

export function ResilientImage({
  src,
  alt,
  className = '',
  fallbackLabel = 'SHREE RAM GYM — CHANDKHURI',
  loading = 'lazy',
}: ResilientImageProps) {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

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

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
