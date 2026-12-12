import {useEffect, useRef, useState} from 'react';
import {motion, useScroll, useSpring, useTransform} from 'motion/react';
import {ArrowDownRight, ArrowUpRight, ChevronDown} from 'lucide-react';
import {ASSETS, GYM_INFO, type LiveGymStatus} from '../data/gymData';
import {
  SCROLL_SPRING_HERO,
  SectionFlowingLines,
  useCanHoverPointer,
} from './CinematicEffects';
import {Magnetic} from './Magnetic';
import {ResilientImage} from './ResilientImage';

interface HeroSectionProps {
  liveStatus: LiveGymStatus;
  onOpenTrialModal: () => void;
}

const HERO_CINEMA_EASE: [number, number, number, number] = [0.19, 1, 0.22, 1];
const SCROLL_STOPS = [0, 0.12, 0.34, 0.62, 0.86, 1];

const TICKER_ROW_1 = [
  'STRENGTH TRAINING',
  'CARDIO',
  'PERSONAL TRAINING',
  'DIET & NUTRITION',
  'HIRIYUR, KARNATAKA',
];

const TICKER_ROW_2 = [
  '5.0 ★ GOOGLE RATED',
  'MON–SAT · 5 AM – 9 PM',
  'SRI SHYLA ROAD, NEAR JAIN TEMPLE ROAD',
  'SUNDAY CLOSED',
  'UP TO 5% OFF ON 5★ GOOGLE REVIEW',
];

export function HeroSection({liveStatus, onOpenTrialModal}: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const canHoverPointer = useCanHoverPointer();
  const [isHeroInView, setIsHeroInView] = useState(true);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setIsHeroInView(entry.isIntersecting);
      },
      {threshold: 0.01, rootMargin: '120px 0px'}
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const {scrollYProgress} = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });
  const smoothScroll = useSpring(scrollYProgress, SCROLL_SPRING_HERO);

  const wordScale = canHoverPointer ? 1 : 0.65;

  // 6-stop sculpted non-linear parallax curves: silky gentle takeoff -> crisp opposing aperture depth -> soft horizon settle
  const backdropY = useTransform(smoothScroll, SCROLL_STOPS, ['0%', '2.5%', '8.5%', '16%', '22.5%', '26%'], {clamp: true});
  const backdropScale = useTransform(smoothScroll, SCROLL_STOPS, [1.03, 1.042, 1.07, 1.105, 1.135, 1.15], {clamp: true});
  const copyOpacity = useTransform(smoothScroll, [0, 0.58, 0.84, 1], [1, 1, 0.82, 0.62], {clamp: true});

  // Layered opposing vertical typography planes (zero horizontal wander, pure vertical aperture depth)
  const kickerRunY = useTransform(
    smoothScroll,
    SCROLL_STOPS,
    [0, -4 * wordScale, -16 * wordScale, -31 * wordScale, -43 * wordScale, -48 * wordScale],
    {clamp: true}
  );
  const line1RunY = useTransform(
    smoothScroll,
    SCROLL_STOPS,
    [0, -3 * wordScale, -12 * wordScale, -25 * wordScale, -35 * wordScale, -40 * wordScale],
    {clamp: true}
  );
  const line1Scale = useTransform(smoothScroll, SCROLL_STOPS, [1, 1.004, 1.01, 1.006, 0.992, 0.982], {clamp: true});
  const line1Opacity = useTransform(smoothScroll, SCROLL_STOPS, [1, 1, 0.99, 0.93, 0.76, 0.58], {clamp: true});

  const line2RunY = useTransform(
    smoothScroll,
    SCROLL_STOPS,
    [0, 2.5 * wordScale, 11 * wordScale, 22 * wordScale, 31 * wordScale, 36 * wordScale],
    {clamp: true}
  );
  const line2Scale = useTransform(smoothScroll, SCROLL_STOPS, [1, 0.998, 0.995, 0.989, 0.98, 0.974], {clamp: true});
  const line2Opacity = useTransform(smoothScroll, SCROLL_STOPS, [1, 1, 0.98, 0.9, 0.72, 0.54], {clamp: true});

  const subtitleRunY = useTransform(
    smoothScroll,
    SCROLL_STOPS,
    [0, 3.5 * wordScale, 14 * wordScale, 26 * wordScale, 35 * wordScale, 40 * wordScale],
    {clamp: true}
  );
  const subtitleOpacity = useTransform(smoothScroll, SCROLL_STOPS, [1, 0.995, 0.96, 0.86, 0.66, 0.46], {clamp: true});

  const ctaRunY = useTransform(
    smoothScroll,
    SCROLL_STOPS,
    [0, 2 * wordScale, 9 * wordScale, 18 * wordScale, 25 * wordScale, 30 * wordScale],
    {clamp: true}
  );
  const statusRunY = useTransform(
    smoothScroll,
    SCROLL_STOPS,
    [0, 3 * wordScale, 11 * wordScale, 21 * wordScale, 29 * wordScale, 34 * wordScale],
    {clamp: true}
  );

  const ownerCaptionTopY = useTransform(
    smoothScroll,
    SCROLL_STOPS,
    [0, -1 * wordScale, -3.5 * wordScale, -6 * wordScale, -8 * wordScale, -9 * wordScale],
    {clamp: true}
  );
  const ownerCaptionMidY = useTransform(
    smoothScroll,
    SCROLL_STOPS,
    [0, 0.5 * wordScale, 1.5 * wordScale, 3 * wordScale, 4.2 * wordScale, 5 * wordScale],
    {clamp: true}
  );
  const ownerCaptionBotY = useTransform(
    smoothScroll,
    SCROLL_STOPS,
    [0, 1 * wordScale, 4 * wordScale, 7 * wordScale, 9.5 * wordScale, 11 * wordScale],
    {clamp: true}
  );

  const portraitY = useTransform(
    smoothScroll,
    SCROLL_STOPS,
    [0, -4 * wordScale, -15 * wordScale, -29 * wordScale, -41 * wordScale, -46 * wordScale],
    {clamp: true}
  );
  const portraitScale = useTransform(smoothScroll, SCROLL_STOPS, [1, 1.005, 1.014, 1.024, 1.032, 1.036], {clamp: true});
  const portraitImgY = useTransform(smoothScroll, SCROLL_STOPS, ['0%', '1.2%', '4%', '7.5%', '10.5%', '12%'], {clamp: true});
  const portraitImgScale = useTransform(smoothScroll, SCROLL_STOPS, [1.05, 1.06, 1.082, 1.11, 1.135, 1.15], {clamp: true});
  const hudBadgeY = useTransform(
    smoothScroll,
    SCROLL_STOPS,
    [0, -2 * wordScale, -7 * wordScale, -13 * wordScale, -18 * wordScale, -20 * wordScale],
    {clamp: true}
  );
  const scrollCueOpacity = useTransform(smoothScroll, [0, 0.22], [1, 0], {clamp: true});
  const marqueeRow1X = useTransform(smoothScroll, SCROLL_STOPS, [0, -8, -28, -56, -80, -92], {clamp: true});
  const marqueeRow2X = useTransform(smoothScroll, SCROLL_STOPS, [0, 8, 28, 56, 80, 92], {clamp: true});

  return (
    <section
      id="top"
      ref={sectionRef}
      className={`relative min-h-[96svh] flex flex-col justify-between overflow-x-clip bg-[#0A0A0C] ${
        isHeroInView ? '' : 'offscreen-paused'
      }`}
    >
      {/* Parallax Full-Bleed Atmospheric Gym Photography */}
      <motion.div
        style={{y: backdropY, scale: backdropScale}}
        className="absolute inset-0 z-0 overflow-hidden pointer-events-none"
      >
        <motion.div
          initial={{opacity: 0, scale: 1.09}}
          animate={{opacity: 1, scale: 1}}
          transition={{duration: 1.35, delay: 0.1, ease: [0.22, 1, 0.36, 1]}}
          className="w-full h-full"
        >
          <ResilientImage
            src={ASSETS.strengthFloor}
            alt="MAX FITNESS HIRIYUR strength training floor on Sri Shyla Road"
            loading="eager"
            sizes="100vw"
            fetchPriority="high"
            className="w-full h-full object-cover object-center animate-cinema-pan opacity-35"
          />
        </motion.div>
        <div className="absolute inset-0 bg-gradient-to-r from-[#0A0A0C] via-[#0A0A0C]/80 to-[#0A0A0C]/42" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0C] via-transparent to-[#0A0A0C]/72" />
      </motion.div>

      {/* Ambient Floating & Waving Architectural Lines + Subtle Background Typography */}
      <SectionFlowingLines variant="warm" watermark="MAX FITNESS" className="z-[2]" />

      {/* Main Split Cinema Stage */}
      <div className="relative z-10 flex-1 flex items-center mx-auto w-full max-w-[1360px] px-4 sm:px-6 lg:px-8 pt-24 pb-10 md:pt-28 md:pb-12">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-9 lg:gap-12 items-center">
          {/* Left 7 Columns: Kinetic Editorial Typography */}
          <motion.div
            style={{opacity: copyOpacity}}
            className="lg:col-span-7 will-change-transform"
          >
            <motion.div
              style={{y: kickerRunY}}
              className="will-change-transform"
            >
              <motion.div
                initial={{opacity: 0, y: 14, clipPath: 'inset(0% 0% 100% 0%)'}}
                animate={{opacity: 1, y: 0, clipPath: 'inset(0% 0% 0% 0%)'}}
                transition={{duration: 0.95, delay: 0.22, ease: HERO_CINEMA_EASE}}
                className="animate-text-kicker flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm font-mono-tabular text-[#A1A1AA]"
              >
                <span className="text-white font-medium">
                  {GYM_INFO.rating} <span className="text-[#FACC15]">★</span> Google Rated
                </span>
                <span aria-hidden="true" className="text-white/25">
                  ·
                </span>
                <span>Hiriyur, Karnataka 577598</span>
                <span aria-hidden="true" className="text-white/25">
                  ·
                </span>
                <span>Sri Shyla Road</span>
              </motion.div>
            </motion.div>

            {/* Masked Cinema Headline Reveal + Sculpted Opposing Vertical Aperture Parallax */}
            <h1 className="mt-5 font-display font-extrabold tracking-tight leading-[0.95] text-white text-[clamp(2.8rem,6.4vw,5.4rem)] [text-wrap:balance]">
              <motion.span
                style={{y: line1RunY, scale: line1Scale, opacity: line1Opacity, transformOrigin: 'left center'}}
                className="block will-change-transform"
              >
                <span className="inline-flex flex-wrap gap-x-[0.26em] animate-text-float">
                  <span className="inline-block overflow-hidden pb-1">
                    <motion.span
                      initial={{y: '112%', opacity: 0, scale: 0.97}}
                      animate={{y: '0%', opacity: 1, scale: 1}}
                      transition={{duration: 1.18, delay: 0.3, ease: HERO_CINEMA_EASE}}
                      style={{transformOrigin: 'left bottom'}}
                      className="inline-block text-[#E50914]"
                    >
                      MAX
                    </motion.span>
                  </span>
                  <span className="inline-block overflow-hidden pb-1">
                    <motion.span
                      initial={{y: '112%', opacity: 0, scale: 0.97}}
                      animate={{y: '0%', opacity: 1, scale: 1}}
                      transition={{duration: 1.18, delay: 0.39, ease: HERO_CINEMA_EASE}}
                      style={{transformOrigin: 'left bottom'}}
                      className="inline-block text-white"
                    >
                      FITNESS
                    </motion.span>
                  </span>
                </span>
              </motion.span>
              <motion.span
                style={{y: line2RunY, scale: line2Scale, opacity: line2Opacity, transformOrigin: 'left center'}}
                className="block will-change-transform"
              >
                <span className="inline-flex flex-wrap gap-x-[0.26em] animate-text-float-rev">
                  <span className="inline-block overflow-hidden pb-1">
                    <motion.span
                      initial={{y: '112%', opacity: 0, scale: 0.97}}
                      animate={{y: '0%', opacity: 1, scale: 1}}
                      transition={{duration: 1.18, delay: 0.49, ease: HERO_CINEMA_EASE}}
                      style={{transformOrigin: 'left bottom'}}
                      className="inline-block"
                    >
                      BUILT
                    </motion.span>
                  </span>
                  <span className="inline-block overflow-hidden pb-1">
                    <motion.span
                      initial={{y: '112%', opacity: 0, scale: 0.97}}
                      animate={{y: '0%', opacity: 1, scale: 1}}
                      transition={{duration: 1.18, delay: 0.57, ease: HERO_CINEMA_EASE}}
                      style={{transformOrigin: 'left bottom'}}
                      className="inline-block"
                    >
                      FOR
                    </motion.span>
                  </span>
                  <span className="inline-block overflow-hidden pb-1">
                    <motion.span
                      initial={{y: '112%', opacity: 0, scale: 0.97}}
                      animate={{y: '0%', opacity: 1, scale: 1}}
                      transition={{duration: 1.18, delay: 0.65, ease: HERO_CINEMA_EASE}}
                      style={{transformOrigin: 'left bottom'}}
                      className="inline-block text-[#E50914]"
                    >
                      HIRIYUR.
                    </motion.span>
                  </span>
                </span>
              </motion.span>
            </h1>

            <motion.div
              style={{y: subtitleRunY, opacity: subtitleOpacity}}
              className="will-change-transform"
            >
              <motion.p
                initial={{opacity: 0, y: 20, clipPath: 'inset(0% 0% 24% 0%)'}}
                animate={{opacity: 1, y: 0, clipPath: 'inset(0% 0% 0% 0%)'}}
                transition={{duration: 1.05, delay: 0.72, ease: HERO_CINEMA_EASE}}
                className="animate-text-float-rev mt-5 max-w-xl text-base sm:text-lg leading-[1.68] text-[#D4D4D8]"
              >
                {GYM_INFO.tagline} Dedicated weights, cardio stations, guided coaching with Coach{' '}
                {GYM_INFO.coachName}, and structured nutrition — Open Mon–Sat 5 AM – 9 PM.
              </motion.p>
            </motion.div>

            {/* Action Row (Subtle Magnetic on PC + Soft Tap on Mobile) */}
            <motion.div
              style={{y: ctaRunY}}
              className="will-change-transform"
            >
              <motion.div
                initial={{opacity: 0, y: 18, scale: 0.985}}
                animate={{opacity: 1, y: 0, scale: 1}}
                transition={{duration: 0.98, delay: 0.84, ease: HERO_CINEMA_EASE}}
                className="mt-8 flex flex-wrap items-center gap-3.5 animate-surf-glide hover-float-pause"
              >
              <Magnetic>
                <motion.button
                  type="button"
                  data-cursor="BOOK"
                  whileHover={{y: -2, scale: 1.02}}
                  whileTap={{scale: 0.97}}
                  transition={{type: 'spring', stiffness: 200, damping: 26}}
                  onClick={onOpenTrialModal}
                  className="group btn-kinetic inline-flex items-center justify-center gap-2.5 min-h-[52px] px-7 py-3.5 rounded-full bg-[#E50914] hover:bg-[#B80710] hover:shadow-[0_18px_40px_-8px_rgba(229,9,20,0.78)] text-white text-sm font-semibold tracking-[0.01em] transition-[background-color,box-shadow] duration-300 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Claim 3-Day Free Pass</span>
                  <ArrowUpRight className="w-4 h-4 transition-transform duration-300 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </motion.button>
              </Magnetic>

              <motion.a
                href="#training"
                data-cursor="EXPLORE"
                whileHover={{y: -2, scale: 1.02}}
                whileTap={{scale: 0.97}}
                transition={{type: 'spring', stiffness: 200, damping: 26}}
                className="group inline-flex items-center justify-center gap-2 min-h-[52px] px-7 py-3.5 rounded-full border border-white/25 hover:border-[#E50914]/80 hover:bg-[#E50914]/[0.12] hover:shadow-[0_16px_34px_-10px_rgba(229,9,20,0.45)] text-white text-sm font-medium tracking-[0.01em] transition-all duration-300 whitespace-nowrap shrink-0"
              >
                <span>Explore Training</span>
                <ArrowDownRight className="w-4 h-4 text-[#E50914] transition-transform duration-300 ease-out group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
              </motion.a>
              </motion.div>
            </motion.div>

            {/* Live IST Status Strip with Flowing Shimmer Hairline */}
            <motion.div
              style={{y: statusRunY}}
              className="will-change-transform"
            >
              <motion.div
                initial={{opacity: 0, y: 12}}
                animate={{opacity: 1, y: 0}}
                transition={{duration: 0.85, delay: 0.96, ease: HERO_CINEMA_EASE}}
                className="relative mt-9 pt-5 border-t border-white/[0.09] flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm font-mono-tabular text-[#A1A1AA] overflow-hidden"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 left-0 h-px w-1/3 bg-gradient-to-r from-transparent via-[#E50914]/85 to-transparent animate-line-flow"
                />
                <div className="inline-flex items-center gap-2">
                  {liveStatus.isOpen && (
                    <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
                      {isHeroInView && (
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#22C55E] opacity-70" />
                      )}
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-[#22C55E]" />
                    </span>
                  )}
                  <span className={liveStatus.isOpen ? 'text-[#22C55E] font-medium' : 'text-white'}>
                    {liveStatus.statusText}
                  </span>
                  <span className="text-white/25">·</span>
                  <span>{liveStatus.detailText}</span>
                </div>
                <span aria-hidden="true" className="hidden sm:inline text-white/20">
                  /
                </span>
                <motion.a
                  href={GYM_INFO.telHref}
                  data-cursor="CALL"
                  whileHover={{x: 2}}
                  whileTap={{scale: 0.96}}
                  className="text-white hover:text-[#E50914] transition-colors"
                >
                  {GYM_INFO.phoneDisplay}
                </motion.a>
              </motion.div>
            </motion.div>
          </motion.div>

          {/* Right 5 Columns: Premium Gym Owner Portrait Showcase */}
          <motion.div
            style={{y: portraitY, scale: portraitScale}}
            className="lg:col-span-5 will-change-transform"
          >
            <div className="relative group">
              {/* Soft ambient warm-edge glow behind owner frame */}
              <motion.div
                aria-hidden="true"
                initial={{opacity: 0, scale: 0.95}}
                animate={{opacity: 1, scale: 1}}
                transition={{duration: 1.25, delay: 0.35, ease: [0.22, 1, 0.36, 1]}}
                className="pointer-events-none absolute -inset-2 rounded-[22px] bg-gradient-to-tr from-[#E50914]/28 via-transparent to-[#B80710]/20 blur-2xl opacity-75 transition-opacity duration-700 group-hover:opacity-100"
              />

              <motion.div
                initial={{
                  clipPath: 'inset(8% 0% 0% 0% round 16px)',
                  opacity: 0,
                  y: 16,
                }}
                animate={{
                  clipPath: 'inset(0% 0% 0% 0% round 16px)',
                  opacity: 1,
                  y: 0,
                }}
                whileHover={{y: -3}}
                transition={{
                  clipPath: {duration: 1.05, delay: 0.28, ease: [0.22, 1, 0.36, 1]},
                  opacity: {duration: 0.9, delay: 0.24, ease: [0.22, 1, 0.36, 1]},
                  y: {type: 'spring', stiffness: 200, damping: 24},
                }}
                className="liquid-glass-sheen relative rounded-2xl overflow-hidden border border-white/[0.16] group-hover:border-[#E50914]/65 bg-[#121215] shadow-[0_24px_64px_-16px_rgba(0,0,0,0.85)] group-hover:shadow-[0_28px_72px_-16px_rgba(229,9,20,0.36)] transition-[border-color,box-shadow] duration-500"
              >
                <div className="relative aspect-[4/4.6] overflow-hidden">
                  <motion.div
                    style={{y: portraitImgY, scale: portraitImgScale}}
                    className="w-full h-full will-change-transform"
                  >
                    <motion.div
                      initial={{scale: 1.05}}
                      animate={{scale: 1}}
                      transition={{duration: 1.2, delay: 0.28, ease: [0.22, 1, 0.36, 1]}}
                      className="w-full h-full will-change-transform"
                    >
                      <ResilientImage
                        src={ASSETS.ownerPortraitMain}
                        alt="Coach Jeeva, founder and head trainer at MAX FITNESS HIRIYUR"
                        loading="eager"
                        className="w-full h-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.025]"
                      />
                    </motion.div>
                  </motion.div>

                  {/* Subtle vignette keeping owner's face natural, bright, and crisp */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0C]/92 via-[#0A0A0C]/10 to-transparent pointer-events-none" />

                  <motion.div
                    initial={{opacity: 0, y: -8}}
                    animate={{opacity: 1, y: 0}}
                    style={{y: hudBadgeY}}
                    transition={{duration: 0.85, delay: 0.65, ease: [0.22, 1, 0.36, 1]}}
                    className="liquid-glass-bar animate-float-badge hover-float-pause absolute top-3.5 right-3.5 sm:top-4 sm:right-4 z-10 rounded-full border border-white/[0.18] px-3.5 py-1.5"
                  >
                    <span className="font-mono-tabular text-[11px] font-medium text-white tracking-[0.06em]">
                      Founder · Coach {GYM_INFO.coachName}
                    </span>
                  </motion.div>

                  <motion.div
                    initial={{opacity: 0, y: 18, scale: 0.97}}
                    animate={{opacity: 1, y: 0, scale: 1}}
                    transition={{duration: 0.72, delay: 0.56, ease: [0.16, 1, 0.3, 1]}}
                    className="liquid-glass-bar animate-float-badge hover-float-pause absolute bottom-3.5 inset-x-3.5 sm:bottom-4 sm:inset-x-4 z-10 rounded-xl border border-white/[0.18] p-4 sm:p-5 overflow-hidden"
                    style={{animationDelay: '-2.2s'}}
                  >
                    <motion.p
                      style={{y: ownerCaptionTopY}}
                      className="font-mono-tabular text-xs font-semibold will-change-transform"
                    >
                      <span className="text-[#A1A1AA]">COACH {GYM_INFO.coachName.toUpperCase()} ·</span>{' '}
                      <span className="text-[#E50914]">MAX</span>{' '}
                      <span className="text-white">FITNESS</span>{' '}
                      <span className="text-[#A1A1AA]">HIRIYUR</span>
                    </motion.p>
                    <motion.p
                      style={{y: ownerCaptionMidY}}
                      className="mt-1 font-display text-lg sm:text-2xl font-semibold tracking-tight text-white will-change-transform"
                    >
                      Strength, Cardio &amp; Diet Coaching.
                    </motion.p>
                    <motion.p
                      style={{y: ownerCaptionBotY}}
                      className="mt-1 font-mono-tabular text-xs text-[#D4D4D8] will-change-transform"
                    >
                      Sri Shyla Road · Near Jain Temple Road
                    </motion.p>
                  </motion.div>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Scroll Cue + Opposing Dual Architectural Marquee (PC & Mobile) */}
      <div className="relative z-10">
        <motion.div
          style={{opacity: scrollCueOpacity}}
          className="flex justify-center pb-4 pt-1"
        >
          <motion.a
            href="#membership"
            data-cursor="SCROLL"
            aria-label="Scroll down to membership plans"
            initial={{opacity: 0, y: 10}}
            animate={{opacity: 1, y: 0}}
            whileHover={{y: 2}}
            whileTap={{scale: 0.94}}
            transition={{duration: 0.7, delay: 0.95, ease: [0.22, 1, 0.36, 1]}}
            className="group inline-flex flex-col items-center gap-1.5 font-mono-tabular text-[10px] uppercase tracking-[0.22em] text-[#A1A1AA] hover:text-white transition-colors"
          >
            <span>Scroll</span>
            <span
              aria-hidden="true"
              className="h-4 w-px bg-gradient-to-b from-white/10 via-white/35 to-[#E50914]/85 transition-all duration-300 group-hover:h-5"
            />
            <span aria-hidden="true" className="flex flex-col items-center -space-y-2.5">
              {[0, 1, 2].map((arrowIdx) => (
                <motion.span
                  key={arrowIdx}
                  animate={
                    isHeroInView
                      ? {
                          opacity: [0.2, 1, 0.2],
                          y: [0, 4, 0],
                        }
                      : {opacity: arrowIdx === 2 ? 0.95 : 0.45, y: 0}
                  }
                  transition={
                    isHeroInView
                      ? {
                          duration: 1.65,
                          delay: arrowIdx * 0.22,
                          repeat: Infinity,
                          ease: 'easeInOut',
                        }
                      : {duration: 0.2}
                  }
                  className="inline-flex will-change-transform"
                >
                  <ChevronDown
                    className={`w-4 h-4 ${
                      arrowIdx === 0
                        ? 'text-white/55'
                        : arrowIdx === 1
                          ? 'text-[#E50914]/80'
                          : 'text-[#E50914] drop-shadow-[0_0_8px_rgba(229,9,20,0.75)]'
                    }`}
                    strokeWidth={2}
                  />
                </motion.span>
              ))}
            </span>
          </motion.a>
        </motion.div>

        <div className="border-t border-b border-white/[0.08] bg-[#0E0E11] overflow-hidden">
          <div className="py-3 border-b border-white/[0.06]">
            <motion.div
              style={{x: marqueeRow1X}}
              className="will-change-transform"
            >
              <div className="animate-marquee-left">
                {[0, 1].map((dup) => (
                  <div key={dup} className="flex items-center shrink-0">
                    {TICKER_ROW_1.map((item, idx) => {
                      const dotColors = [
                        'text-[#E50914]',
                        'text-white/60',
                        'text-[#FF2E3B]',
                        'text-white/60',
                      ];
                      return (
                        <div
                          key={`${dup}-${idx}`}
                          className="flex items-center font-display text-sm sm:text-base font-bold tracking-[0.16em] text-white whitespace-nowrap"
                        >
                          <span className="px-6">{item}</span>
                          <span aria-hidden="true" className={dotColors[idx % dotColors.length]}>
                            •
                          </span>
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            </motion.div>
          </div>

          <div className="py-2 bg-[#0A0A0C]">
            <motion.div
              style={{x: marqueeRow2X}}
              className="will-change-transform"
            >
              <div className="animate-marquee-right">
                {[0, 1].map((dup) => (
                  <div key={dup} className="flex items-center shrink-0">
                    {TICKER_ROW_2.map((item, idx) => (
                      <div
                        key={`${dup}-${idx}`}
                        className="flex items-center font-mono-tabular text-[11px] tracking-[0.18em] text-[#A1A1AA] whitespace-nowrap"
                      >
                        <span className="px-6">{item}</span>
                        <span aria-hidden="true" className="text-white/25">
                          /
                        </span>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
