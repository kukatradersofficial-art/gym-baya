import {useRef} from 'react';
import {motion, useScroll, useSpring, useTransform} from 'motion/react';
import {ArrowDownRight, ArrowUpRight, ChevronDown} from 'lucide-react';
import {ASSETS, GYM_INFO, type LiveGymStatus} from '../data/gymData';
import {Magnetic} from './Magnetic';
import {ResilientImage} from './ResilientImage';

interface HeroSectionProps {
  liveStatus: LiveGymStatus;
  onOpenTrialModal: () => void;
}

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
  const {scrollYProgress} = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  const smoothProgress = useSpring(scrollYProgress, {stiffness: 110, damping: 24});
  // Multi-plane parallax depth active on both Mobile and PC scroll
  const backdropY = useTransform(smoothProgress, [0, 1], ['0%', '22%']);
  const backdropScale = useTransform(smoothProgress, [0, 1], [1.03, 1.18]);
  const copyY = useTransform(smoothProgress, [0, 1], ['0%', '14%']);
  const copyOpacity = useTransform(smoothProgress, [0, 0.72], [1, 0.25]);
  const portraitY = useTransform(smoothProgress, [0, 1], ['0%', '-12%']);
  const portraitScale = useTransform(smoothProgress, [0, 1], [1, 1.05]);

  return (
    <section
      id="top"
      ref={sectionRef}
      className="relative min-h-[96svh] flex flex-col justify-between overflow-hidden bg-[#0A0A0C]"
    >
      {/* Parallax Full-Bleed Atmospheric Gym Photography */}
      <motion.div
        style={{y: backdropY, scale: backdropScale}}
        className="absolute inset-0 z-0 overflow-hidden pointer-events-none will-change-transform"
      >
        <motion.div
          initial={{opacity: 0, scale: 1.09}}
          animate={{opacity: 1, scale: 1}}
          transition={{duration: 1.35, delay: 0.1, ease: [0.22, 1, 0.36, 1]}}
          className="w-full h-full will-change-transform"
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

      {/* Main Split Cinema Stage */}
      <div className="relative z-10 flex-1 flex items-center mx-auto w-full max-w-[1360px] px-4 sm:px-6 lg:px-8 pt-24 pb-10 md:pt-28 md:pb-12">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-9 lg:gap-12 items-center">
          {/* Left 7 Columns: Kinetic Editorial Typography */}
          <motion.div
            style={{y: copyY, opacity: copyOpacity}}
            className="lg:col-span-7 will-change-transform"
          >
            <motion.div
              initial={{opacity: 0, y: 16}}
              animate={{opacity: 1, y: 0}}
              transition={{duration: 0.6, delay: 0.35, ease: [0.16, 1, 0.3, 1]}}
              className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm font-mono-tabular text-[#A1A1AA]"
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

            {/* Masked Line-by-Line Theatrical Headline Reveal */}
            <h1 className="mt-5 font-display font-extrabold tracking-tight leading-[0.95] text-white text-[clamp(2.8rem,6.4vw,5.4rem)] [text-wrap:balance]">
              <span className="block overflow-hidden pb-1">
                <motion.span
                  initial={{y: '112%', opacity: 0, filter: 'blur(8px)'}}
                  animate={{y: '0%', opacity: 1, filter: 'blur(0px)'}}
                  transition={{duration: 0.88, delay: 0.38, ease: [0.22, 1, 0.36, 1]}}
                  className="block"
                >
                  MAX FITNESS
                </motion.span>
              </span>
              <span className="block overflow-hidden pb-1">
                <motion.span
                  initial={{y: '112%', opacity: 0, filter: 'blur(8px)'}}
                  animate={{y: '0%', opacity: 1, filter: 'blur(0px)'}}
                  transition={{duration: 0.88, delay: 0.52, ease: [0.22, 1, 0.36, 1]}}
                  className="block"
                >
                  BUILT FOR <span className="text-[#FF4500]">HIRIYUR.</span>
                </motion.span>
              </span>
            </h1>

            <motion.p
              initial={{opacity: 0, y: 22}}
              animate={{opacity: 1, y: 0}}
              transition={{duration: 0.78, delay: 0.64, ease: [0.22, 1, 0.36, 1]}}
              className="mt-5 max-w-xl text-base sm:text-lg leading-[1.68] text-[#D4D4D8]"
            >
              {GYM_INFO.tagline} Dedicated weights, cardio stations, guided coaching with Coach{' '}
              {GYM_INFO.coachName}, and structured nutrition — Open Mon–Sat 5 AM – 9 PM.
            </motion.p>

            {/* Kinetic Action Row (Magnetic on PC + Spring Tap on Mobile) */}
            <motion.div
              initial={{opacity: 0, y: 22}}
              animate={{opacity: 1, y: 0}}
              transition={{duration: 0.78, delay: 0.76, ease: [0.22, 1, 0.36, 1]}}
              className="mt-8 flex flex-wrap items-center gap-3.5"
            >
              <Magnetic>
                <motion.button
                  type="button"
                  data-cursor="BOOK"
                  whileHover={{y: -2, scale: 1.03}}
                  whileTap={{scale: 0.96}}
                  transition={{type: 'spring', stiffness: 400, damping: 22}}
                  onClick={onOpenTrialModal}
                  className="group btn-kinetic inline-flex items-center justify-center gap-2.5 min-h-[52px] px-7 py-3.5 rounded-full bg-[#FF4500] hover:bg-[#E63E00] hover:shadow-[0_14px_34px_-8px_rgba(255,69,0,0.65)] text-white text-sm font-semibold tracking-[0.01em] transition-[background-color,box-shadow] duration-250 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Claim 3-Day Free Pass</span>
                  <ArrowUpRight className="w-4 h-4 transition-transform duration-250 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </motion.button>
              </Magnetic>

              <motion.a
                href="#training"
                data-cursor="EXPLORE"
                whileHover={{y: -2, scale: 1.03}}
                whileTap={{scale: 0.96}}
                transition={{type: 'spring', stiffness: 400, damping: 22}}
                className="group inline-flex items-center justify-center gap-2 min-h-[52px] px-7 py-3.5 rounded-full border border-white/25 hover:border-[#38BDF8]/75 hover:bg-[#38BDF8]/[0.07] hover:shadow-[0_12px_28px_-10px_rgba(56,189,248,0.38)] text-white text-sm font-medium tracking-[0.01em] transition-all duration-250 whitespace-nowrap shrink-0"
              >
                <span>Explore Training</span>
                <ArrowDownRight className="w-4 h-4 text-[#38BDF8] transition-transform duration-250 ease-out group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
              </motion.a>
            </motion.div>

            {/* Live IST Status Strip with Animated Rule */}
            <motion.div
              initial={{opacity: 0, y: 12}}
              animate={{opacity: 1, y: 0}}
              transition={{duration: 0.6, delay: 0.88}}
              className="mt-9 pt-5 border-t border-white/[0.09] flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm font-mono-tabular text-[#A1A1AA]"
            >
              <div className="inline-flex items-center gap-2">
                {liveStatus.isOpen && (
                  <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
                    <motion.span
                      animate={{scale: [1, 2.2, 1], opacity: [0.75, 0, 0.75]}}
                      transition={{duration: 2.2, repeat: Infinity, ease: 'easeInOut'}}
                      className="absolute inline-flex h-full w-full rounded-full bg-[#22C55E]"
                    />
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
                className="text-white hover:text-[#FF4500] transition-colors"
              >
                {GYM_INFO.phoneDisplay}
              </motion.a>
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
                initial={{opacity: 0, scale: 0.92}}
                animate={{opacity: 1, scale: 1}}
                transition={{duration: 1.15, delay: 0.35, ease: [0.16, 1, 0.3, 1]}}
                className="pointer-events-none absolute -inset-2 rounded-[22px] bg-gradient-to-tr from-[#FF4500]/22 via-transparent to-[#F59E0B]/18 blur-2xl opacity-75 transition-opacity duration-700 group-hover:opacity-100"
              />

              <motion.div
                initial={{
                  clipPath: 'inset(14% 0% 0% 0% round 16px)',
                  opacity: 0,
                  y: 22,
                }}
                animate={{
                  clipPath: 'inset(0% 0% 0% 0% round 16px)',
                  opacity: 1,
                  y: 0,
                }}
                whileHover={{y: -4}}
                transition={{
                  clipPath: {duration: 0.95, delay: 0.28, ease: [0.16, 1, 0.3, 1]},
                  opacity: {duration: 0.78, delay: 0.24, ease: [0.16, 1, 0.3, 1]},
                  y: {type: 'spring', stiffness: 260, damping: 24},
                }}
                className="liquid-glass-sheen relative rounded-2xl overflow-hidden border border-white/[0.16] group-hover:border-[#FF4500]/55 bg-[#121215] shadow-[0_24px_64px_-16px_rgba(0,0,0,0.85)] group-hover:shadow-[0_28px_72px_-16px_rgba(255,69,0,0.3)] transition-[border-color,box-shadow] duration-500"
              >
                <div className="relative aspect-[4/4.6]">
                  <motion.div
                    initial={{scale: 1.07}}
                    animate={{scale: 1}}
                    transition={{duration: 1.15, delay: 0.28, ease: [0.16, 1, 0.3, 1]}}
                    className="w-full h-full will-change-transform"
                  >
                    <ResilientImage
                      src={ASSETS.ownerPortraitMain}
                      alt="Coach Jeeva, founder and head trainer at MAX FITNESS HIRIYUR"
                      loading="eager"
                      className="w-full h-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.035]"
                    />
                  </motion.div>

                  {/* Subtle vignette keeping owner's face natural, bright, and crisp */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0C]/92 via-[#0A0A0C]/10 to-transparent pointer-events-none" />

                  <motion.div
                    initial={{opacity: 0, y: -10}}
                    animate={{opacity: 1, y: 0}}
                    transition={{duration: 0.65, delay: 0.65, ease: [0.16, 1, 0.3, 1]}}
                    className="liquid-glass-bar absolute top-3.5 right-3.5 sm:top-4 sm:right-4 z-10 rounded-full border border-white/[0.18] px-3.5 py-1.5"
                  >
                    <span className="font-mono-tabular text-[11px] font-medium text-white tracking-[0.06em]">
                      Founder · Coach {GYM_INFO.coachName}
                    </span>
                  </motion.div>

                  <motion.div
                    initial={{opacity: 0, y: 18, scale: 0.97}}
                    animate={{opacity: 1, y: 0, scale: 1}}
                    transition={{duration: 0.72, delay: 0.56, ease: [0.16, 1, 0.3, 1]}}
                    className="liquid-glass-bar absolute bottom-3.5 inset-x-3.5 sm:bottom-4 sm:inset-x-4 z-10 rounded-xl border border-white/[0.18] p-4 sm:p-5 overflow-hidden"
                  >
                    <p className="font-mono-tabular text-xs text-[#FF4500] font-semibold">
                      COACH {GYM_INFO.coachName.toUpperCase()} · MAX FITNESS HIRIYUR
                    </p>
                    <p className="mt-1 font-display text-lg sm:text-2xl font-semibold tracking-tight text-white">
                      Strength, Cardio &amp; Diet Coaching.
                    </p>
                    <p className="mt-1 font-mono-tabular text-xs text-[#D4D4D8]">
                      Sri Shyla Road · Near Jain Temple Road
                    </p>
                  </motion.div>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Scroll Cue + Opposing Dual Architectural Marquee (PC & Mobile) */}
      <div className="relative z-10">
        <div className="flex justify-center pb-3">
          <a
            href="#membership"
            data-cursor="SCROLL"
            aria-label="Scroll to membership plans"
            className="inline-flex flex-col items-center gap-1 font-mono-tabular text-[11px] uppercase tracking-[0.18em] text-[#A1A1AA] hover:text-white transition-colors"
          >
            <span>Scroll</span>
            <motion.span
              animate={{y: [0, 5, 0]}}
              transition={{duration: 1.5, repeat: Infinity, ease: 'easeInOut'}}
            >
              <ChevronDown className="w-4 h-4 text-[#FF4500]" />
            </motion.span>
          </a>
        </div>

        <div className="border-t border-b border-white/[0.08] bg-[#0E0E11] overflow-hidden">
          <div className="py-3 border-b border-white/[0.06]">
            <div className="animate-marquee-left">
              {[0, 1].map((dup) => (
                <div key={dup} className="flex items-center shrink-0">
                  {TICKER_ROW_1.map((item, idx) => {
                    const dotColors = [
                      'text-[#FF4500]',
                      'text-[#38BDF8]',
                      'text-[#F59E0B]',
                      'text-[#22C55E]',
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
          </div>

          <div className="py-2 bg-[#0A0A0C]">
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
          </div>
        </div>
      </div>
    </section>
  );
}
