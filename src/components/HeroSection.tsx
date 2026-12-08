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
        <ResilientImage
          src={ASSETS.weightsRack}
          alt="MAX FITNESS HIRIYUR dumbbell rack and barbell zone on Sri Shyla Road"
          loading="eager"
          className="w-full h-full object-cover object-center animate-cinema-pan opacity-35"
        />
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
                  initial={{y: '110%', opacity: 0}}
                  animate={{y: '0%', opacity: 1}}
                  transition={{duration: 0.78, delay: 0.42, ease: [0.16, 1, 0.3, 1]}}
                  className="block"
                >
                  MAX FITNESS
                </motion.span>
              </span>
              <span className="block overflow-hidden pb-1">
                <motion.span
                  initial={{y: '110%', opacity: 0}}
                  animate={{y: '0%', opacity: 1}}
                  transition={{duration: 0.78, delay: 0.54, ease: [0.16, 1, 0.3, 1]}}
                  className="block"
                >
                  BUILT FOR <span className="text-[#FF4500]">HIRIYUR.</span>
                </motion.span>
              </span>
            </h1>

            <motion.p
              initial={{opacity: 0, y: 20}}
              animate={{opacity: 1, y: 0}}
              transition={{duration: 0.68, delay: 0.66, ease: [0.16, 1, 0.3, 1]}}
              className="mt-5 max-w-xl text-base sm:text-lg leading-[1.68] text-[#D4D4D8]"
            >
              {GYM_INFO.tagline} Dedicated weights, cardio stations, guided coaching with Coach{' '}
              {GYM_INFO.coachName}, and structured nutrition — Open Mon–Sat 5 AM – 9 PM.
            </motion.p>

            {/* Kinetic Action Row (Magnetic on PC + Spring Tap on Mobile) */}
            <motion.div
              initial={{opacity: 0, y: 20}}
              animate={{opacity: 1, y: 0}}
              transition={{duration: 0.68, delay: 0.76, ease: [0.16, 1, 0.3, 1]}}
              className="mt-8 flex flex-wrap items-center gap-3.5"
            >
              <Magnetic>
                <motion.button
                  type="button"
                  data-cursor="BOOK"
                  whileHover={{scale: 1.03}}
                  whileTap={{scale: 0.96}}
                  transition={{type: 'spring', stiffness: 420, damping: 22}}
                  onClick={onOpenTrialModal}
                  className="btn-kinetic inline-flex items-center justify-center gap-2.5 min-h-[52px] px-7 py-3.5 rounded-full bg-[#FF4500] hover:bg-[#E63E00] text-white text-sm font-semibold tracking-[0.01em] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Claim 3-Day Free Pass</span>
                  <ArrowUpRight className="w-4 h-4" />
                </motion.button>
              </Magnetic>

              <motion.a
                href="#training"
                data-cursor="EXPLORE"
                whileHover={{scale: 1.03}}
                whileTap={{scale: 0.96}}
                transition={{type: 'spring', stiffness: 420, damping: 22}}
                className="inline-flex items-center justify-center gap-2 min-h-[52px] px-7 py-3.5 rounded-full border border-white/25 hover:border-[#38BDF8]/70 text-white text-sm font-medium tracking-[0.01em] transition-colors duration-150 whitespace-nowrap shrink-0"
              >
                <span>Explore Training</span>
                <ArrowDownRight className="w-4 h-4 text-[#38BDF8]" />
              </motion.a>
            </motion.div>

            {/* Live IST Status Strip with Animated Rule */}
            <motion.div
              initial={{opacity: 0, y: 12}}
              animate={{opacity: 1, y: 0}}
              transition={{duration: 0.6, delay: 0.88}}
              className="mt-9 pt-5 border-t border-white/[0.09] flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm font-mono-tabular text-[#A1A1AA]"
            >
              <div>
                <span className={liveStatus.isOpen ? 'text-[#22C55E] font-medium' : 'text-white'}>
                  {liveStatus.statusText}
                </span>
                <span className="mx-2 text-white/25">·</span>
                <span>{liveStatus.detailText}</span>
              </div>
              <span aria-hidden="true" className="hidden sm:inline text-white/20">
                /
              </span>
              <a
                href={GYM_INFO.telHref}
                data-cursor="CALL"
                className="text-white hover:text-[#FF4500] transition-colors"
              >
                {GYM_INFO.phoneDisplay}
              </a>
            </motion.div>
          </motion.div>

          {/* Right 5 Columns: Real MAX FITNESS HIRIYUR Floor Portrait */}
          <motion.div
            style={{y: portraitY, scale: portraitScale}}
            className="lg:col-span-5 will-change-transform"
          >
            <motion.div
              initial={{clipPath: 'inset(100% 0% 0% 0% round 16px)', opacity: 0.4}}
              animate={{clipPath: 'inset(0% 0% 0% 0% round 16px)', opacity: 1}}
              transition={{duration: 0.75, delay: 0.3, ease: [0.76, 0, 0.24, 1]}}
              className="relative rounded-2xl overflow-hidden border border-white/[0.12] bg-[#121215]"
            >
              <div className="relative aspect-[4/4.6]">
                <motion.div
                  initial={{scale: 1.1}}
                  animate={{scale: 1}}
                  transition={{duration: 0.95, delay: 0.3, ease: [0.16, 1, 0.3, 1]}}
                  className="w-full h-full"
                >
                  <ResilientImage
                    src={ASSETS.floorWide}
                    alt="MAX FITNESS HIRIYUR workout floor with honeycomb ceiling lights, red pillars, mirrors, and strength equipment"
                    loading="eager"
                    className="w-full h-full object-cover object-center transition-transform duration-700 ease-out hover:scale-[1.04]"
                  />
                </motion.div>
                <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0C]/92 via-[#0A0A0C]/18 to-transparent" />

                <motion.div
                  initial={{opacity: 0, y: 20, scale: 0.96}}
                  animate={{opacity: 1, y: 0, scale: 1}}
                  transition={{duration: 0.65, delay: 0.55, ease: [0.16, 1, 0.3, 1]}}
                  className="liquid-glass-bar liquid-glass-sheen absolute bottom-3.5 inset-x-3.5 sm:bottom-4 sm:inset-x-4 rounded-xl border border-white/[0.18] p-4 sm:p-5 overflow-hidden"
                >
                  <p className="font-mono-tabular text-xs text-[#FF4500] font-semibold">
                    MAX FITNESS HIRIYUR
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
