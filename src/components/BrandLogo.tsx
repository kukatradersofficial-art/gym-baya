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
          <stop offset="0%" stopColor="#EF4444" />
          <stop offset="34%" stopColor="#FF4500" />
          <stop offset="68%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#22C55E" />
        </linearGradient>
      </defs>

      {/* Left Dumbbell / Olympic Barbell End (Sleeve Tip + Blue 20kg + Red 25kg + Chrome Collar) */}
      <g transform="rotate(-22 16 10)">
        <rect x="3" y="7.5" width="3.5" height="5" rx="1.2" fill="#94A3B8" />
        <rect x="7" y="3.5" width="4.6" height="13" rx="2" fill="#38BDF8" />
        <rect x="12.6" y="1.2" width="5.6" height="17.6" rx="2.2" fill="#EF4444" />
        <rect x="19.2" y="6.2" width="3.2" height="7.6" rx="1.1" fill="#E2E8F0" />
      </g>

      {/* Tapered Amazon-Style Flexing Barbell Smile */}
      <path
        d="M 22 8.2 C 68 23.5, 116 23.5, 162 8.2 L 162 11.4 C 116 29.8, 68 29.8, 22 11.4 Z"
        fill={`url(#${gradientId})`}
      />
      <path
        d="M 24 9.1 C 68 24.4, 116 24.4, 160 9.1"
        stroke="rgba(255, 255, 255, 0.38)"
        strokeWidth="0.9"
        strokeLinecap="round"
      />

      {/* Right Dumbbell / Olympic Barbell End (Chrome Collar + Green 10kg + Amber 15kg + Sleeve Tip) */}
      <g transform="rotate(22 168 10)">
        <rect x="161.6" y="6.2" width="3.2" height="7.6" rx="1.1" fill="#E2E8F0" />
        <rect x="165.8" y="1.2" width="5.6" height="17.6" rx="2.2" fill="#22C55E" />
        <rect x="172.4" y="3.5" width="4.6" height="13" rx="2" fill="#F59E0B" />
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
        className={`relative shrink-0 rounded-full overflow-hidden border border-white/20 bg-black shadow-[0_0_16px_rgba(255,69,0,0.22)] transition-transform duration-300 ease-out group-hover:scale-105 ${
          isFooter ? 'w-11 h-11 sm:w-12 sm:h-12' : 'w-8 h-8 sm:w-9 sm:h-9 md:w-10 md:h-10'
        }`}
      >
        <picture className="contents">
          <source type="image/webp" srcSet="/assets/optimized/brand-logo-160.webp" />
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
          className={`font-display font-extrabold tracking-[-0.025em] leading-none text-white whitespace-nowrap transition-opacity group-hover:opacity-95 ${
            isFooter ? 'text-2xl sm:text-[26px]' : 'text-[17px] sm:text-[19px] md:text-[21px]'
          }`}
        >
          MAX <span className="text-[#E2E8F0]">FITNESS</span>
          <span className="sr-only"> ({GYM_INFO.fullBrandName})</span>
        </span>

        <GymSmileIcon size={size} animated={animated} />
      </span>
    </span>
  );
}
