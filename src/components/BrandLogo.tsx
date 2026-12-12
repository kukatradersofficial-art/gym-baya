import {useId} from 'react';
import {motion} from 'motion/react';
import {ASSETS, GYM_INFO} from '../data/gymData';

interface GymSmileIconProps {
  size?: 'nav' | 'footer';
  animated?: boolean;
  className?: string;
}

/**
 * Custom Amazon-inspired "Gym Smile" barbell/dumbbell graphic positioned directly
 * beneath the MAX FITNESS wordmark, tapering thicker through the smile belly and
 * anchored at both ends with Olympic competition weight plates & chrome collars.
 */
export function GymSmileIcon({size = 'nav', animated = true, className = ''}: GymSmileIconProps) {
  const gradientId = useId();
  const isFooter = size === 'footer';

  return (
    <motion.svg
      viewBox="0 0 184 34"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      initial={animated ? {opacity: 0.25, scaleX: 0.78} : false}
      animate={animated ? {opacity: 1, scaleX: 1} : undefined}
      transition={{duration: 0.45, delay: 0.15, ease: [0.16, 1, 0.3, 1]}}
      style={{transformOrigin: 'left center'}}
      className={`block transition-transform duration-200 ease-out group-hover:scale-[1.04] ${
        isFooter
          ? 'w-[172px] sm:w-[186px] h-[28px] mt-0.5'
          : 'w-[126px] sm:w-[140px] md:w-[154px] h-[20px] sm:h-[22px] md:h-[24px] mt-[1px]'
      } ${className}`}
    >
      <defs>
        <linearGradient id={gradientId} x1="22" y1="10" x2="162" y2="10" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#99060D" />
          <stop offset="38%" stopColor="#E50914" />
          <stop offset="72%" stopColor="#FF2E3B" />
          <stop offset="100%" stopColor="#FFFFFF" />
        </linearGradient>
      </defs>

      {/* Left Dumbbell / Olympic Barbell End */}
      <g transform="rotate(-22 16 10)">
        <rect x="3" y="7.5" width="3.5" height="5" rx="1.2" fill="#94A3B8" />
        <rect x="7" y="3.5" width="4.6" height="13" rx="2" fill="#B80710" />
        <rect x="12.6" y="1.2" width="5.6" height="17.6" rx="2.2" fill="#E50914" />
        <rect x="19.2" y="6.2" width="3.2" height="7.6" rx="1.1" fill="#FFFFFF" />
      </g>

      {/* Tapered Flexing Barbell Smile */}
      <path
        d="M 22 8.2 C 68 23.5, 116 23.5, 162 8.2 L 162 11.4 C 116 29.8, 68 29.8, 22 11.4 Z"
        fill={`url(#${gradientId})`}
      />
      <path
        d="M 24 9.1 C 68 24.4, 116 24.4, 160 9.1"
        stroke="rgba(255, 255, 255, 0.42)"
        strokeWidth="0.9"
        strokeLinecap="round"
      />

      {/* Right Dumbbell / Olympic Barbell End */}
      <g transform="rotate(22 168 10)">
        <rect x="161.6" y="6.2" width="3.2" height="7.6" rx="1.1" fill="#FFFFFF" />
        <rect x="165.8" y="1.2" width="5.6" height="17.6" rx="2.2" fill="#E50914" />
        <rect x="172.4" y="3.5" width="4.6" height="13" rx="2" fill="#B80710" />
        <rect x="177.5" y="7.5" width="3.5" height="5" rx="1.2" fill="#94A3B8" />
      </g>
    </motion.svg>
  );
}

interface BrandLogoProps {
  size?: 'nav' | 'footer';
  animated?: boolean;
}

export function BrandLogo({size = 'nav', animated = true}: BrandLogoProps) {
  const isFooter = size === 'footer';

  return (
    <span className="inline-flex items-center gap-2.5 sm:gap-3 select-none group">
      <span
        className={`relative shrink-0 rounded-full overflow-hidden border border-white/20 bg-black shadow-[0_0_18px_rgba(229,9,20,0.34)] transition-transform duration-300 ease-out group-hover:scale-105 group-hover:shadow-[0_0_24px_rgba(229,9,20,0.58)] ${
          isFooter ? 'w-11 h-11 sm:w-12 sm:h-12' : 'w-8 h-8 sm:w-9 sm:h-9 md:w-10 md:h-10'
        }`}
      >
        <picture className="contents">
          <source
            type="image/avif"
            srcSet="/assets/optimized/brand-logo-80.avif 80w, /assets/optimized/brand-logo-128.avif 128w"
            sizes="48px"
          />
          <source
            type="image/webp"
            srcSet="/assets/optimized/brand-logo-80.webp 80w, /assets/optimized/brand-logo-160.webp 160w"
            sizes="48px"
          />
          <img
            src={ASSETS.brandLogoEmblem}
            alt="MAX FITNESS logo"
            width={48}
            height={48}
            loading="eager"
            decoding="async"
            fetchPriority="high"
            className="w-full h-full object-cover"
          />
        </picture>
      </span>
      <span className="inline-flex flex-col items-start">
        <span
          className={`font-display font-extrabold tracking-[-0.025em] leading-none whitespace-nowrap transition-opacity group-hover:opacity-95 ${
            isFooter ? 'text-2xl sm:text-[26px]' : 'text-[17px] sm:text-[19px] md:text-[21px]'
          }`}
        >
          <span className="text-[#E50914]">MAX</span>{' '}
          <span className="text-white">FITNESS</span>
          <span className="sr-only"> ({GYM_INFO.fullBrandName})</span>
        </span>

        <GymSmileIcon size={size} animated={animated} />
      </span>
    </span>
  );
}
