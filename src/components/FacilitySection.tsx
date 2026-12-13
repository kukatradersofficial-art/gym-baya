import {memo, useEffect, useRef, useState} from 'react';
import {
  AnimatePresence,
  MotionConfig,
  animate,
  motion,
  useInView,
  useMotionValue,
  useTransform,
  type Variants,
} from 'motion/react';
import {FACILITY_CHAPTERS} from '../data/gymData';
import {
  AnimatedHeading,
  ArchitecturalRule,
  ParallaxImageFrame,
  ParallaxLayer,
  ParallaxText,
  RevealLine,
  STAGGER_EASE,
  STAGGER_VIEWPORT,
  ScrollCinemaStage,
  ScrollSlideIn,
  SectionFlowingLines,
  SectionReveal,
  staggerContainerVariants,
  staggerFadeUpVariants,
  useOffscreenPause,
} from './CinematicEffects';
import {ResilientImage} from './ResilientImage';

const facilitySplitStageVariants: Variants = {
  hidden: {opacity: 0},
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.16,
      delayChildren: 0.04,
    },
  },
};

const showcaseFrameVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 22,
    scale: 0.985,
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.72,
      ease: STAGGER_EASE,
      staggerChildren: 0.12,
      delayChildren: 0.08,
    },
  },
};

const frameOverlayVariants: Variants = {
  hidden: {opacity: 0, y: 22},
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.62,
      ease: STAGGER_EASE,
    },
  },
};

const metricsGridVariants: Variants = {
  hidden: {opacity: 0, y: 24},
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.54,
      ease: STAGGER_EASE,
      staggerChildren: 0.1,
      delayChildren: 0.06,
    },
  },
};

interface MetricCounterProps {
  target: number;
  decimals?: number;
  suffix?: string;
  accentClass?: string;
  animateCount?: boolean;
  delayIndex?: number;
  label: string;
  sublabel: string;
}

const MetricCounter = memo(function MetricCounter({
  target,
  decimals = 0,
  suffix = '',
  accentClass = 'text-[#E50914]',
  animateCount = false,
  delayIndex = 0,
  label,
  sublabel,
}: MetricCounterProps) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, {amount: 0.15, once: true});
  const count = useMotionValue(animateCount ? 0 : target);
  const formattedCount = useTransform(count, (latest) => {
    const clamped = Math.min(target, Math.max(0, latest));
    if (decimals > 0) {
      return clamped.toFixed(decimals);
    }
    return Math.round(clamped).toString();
  });
  const [hasSettled, setHasSettled] = useState(!animateCount);

  useEffect(() => {
    if (!animateCount) {
      count.set(target);
      setHasSettled(true);
      return;
    }

    if (!isInView) {
      count.set(0);
      setHasSettled(false);
      return;
    }

    count.set(0);
    setHasSettled(false);

    const controls = animate(count, target, {
      duration: 1.6,
      delay: 0.2 + delayIndex * 0.14,
      ease: 'easeOut',
      onComplete: () => {
        setHasSettled(true);
      },
    });

    return () => controls.stop();
  }, [animateCount, count, delayIndex, isInView, target]);

  const numberReadout = (
    <motion.div
      animate={animateCount && hasSettled ? {scale: [1, 1.06, 1]} : {scale: 1}}
      transition={{duration: 0.36, ease: STAGGER_EASE}}
      style={{transformOrigin: 'left center'}}
      className="font-mono-tabular text-3xl sm:text-4xl font-semibold tracking-tight text-white"
    >
      <motion.span>{formattedCount}</motion.span>
      <span className={accentClass}>{suffix}</span>
    </motion.div>
  );

  return (
    <motion.div
      ref={ref}
      variants={staggerFadeUpVariants}
      className="p-6 sm:p-7 transition-[transform,background-color] duration-250 ease-out hover:-translate-y-0.5 hover:bg-white/[0.02]"
    >
      {animateCount ? <MotionConfig reducedMotion="never">{numberReadout}</MotionConfig> : numberReadout}
      <div className="mt-2 font-display text-base font-semibold tracking-tight text-white">
        {label}
      </div>
      <div className="mt-1 text-xs leading-relaxed text-[#A1A1AA]">{sublabel}</div>
    </motion.div>
  );
});

export function FacilitySection() {
  const {ref: sectionRef, inViewRef: isSectionNearViewRef} = useOffscreenPause<HTMLElement>({
    rootMargin: '240px 0px',
  });
  const [activeIdx, setActiveIdx] = useState(0);
  const [loadedIndices, setLoadedIndices] = useState<number[]>([0]);
  const [paused, setPaused] = useState(false);
  const swipeStartXRef = useRef<number | null>(null);

  // Ensure active chapter and its immediate next neighbor are mounted progressively
  // instead of decoding all 4 full-resolution facility images simultaneously on initial mount.
  useEffect(() => {
    const nextIdx = (activeIdx + 1) % FACILITY_CHAPTERS.length;
    setLoadedIndices((prev) => {
      const hasActive = prev.includes(activeIdx);
      if (hasActive) return prev;
      return [...prev, activeIdx];
    });
    const warmTimer = window.setTimeout(() => {
      setLoadedIndices((prev) => (prev.includes(nextIdx) ? prev : [...prev, nextIdx]));
    }, 900);
    return () => window.clearTimeout(warmTimer);
  }, [activeIdx]);

  useEffect(() => {
    if (paused) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    const timer = window.setInterval(() => {
      if (!isSectionNearViewRef.current) return;
      setActiveIdx((prev) => (prev + 1) % FACILITY_CHAPTERS.length);
    }, 4800);
    return () => window.clearInterval(timer);
  }, [isSectionNearViewRef, paused]);

  const chapter = FACILITY_CHAPTERS[activeIdx] ?? FACILITY_CHAPTERS[0];

  return (
    <section
      id="facility"
      ref={sectionRef}
      className="section-contain relative bg-[#0A0A0C] py-16 md:py-24 border-b border-white/[0.08] overflow-x-clip offscreen-paused"
    >
      <SectionFlowingLines variant="cool" watermark="FACILITY" />
      <SectionReveal className="relative z-10 mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8">
        {/* Heading powered by IntersectionObserver + Framer Motion + Floating Typography */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
          <AnimatedHeading className="lg:col-span-8">
            <ParallaxText speed="kicker-up" as="span">
              <p className="animate-text-kicker font-mono-tabular text-xs font-medium tracking-[0.14em] text-[#A1A1AA]">
                <span className="text-[#E50914]">02.</span> The Facility &amp; Philosophy
              </p>
            </ParallaxText>
            <h2 className="mt-3 font-display text-3xl sm:text-5xl font-bold tracking-tight leading-[1.06] text-white [text-wrap:balance]">
              <RevealLine>Four dedicated training zones.</RevealLine>
              <RevealLine delay={0.08} className="text-[#A1A1AA]">
                One uncompromising standard.
              </RevealLine>
            </h2>
          </AnimatedHeading>

          <ScrollSlideIn direction="right" delay={0.14} className="lg:col-span-4">
            <ParallaxText speed="split-bottom" withFade>
              <p className="animate-text-float-rev text-sm sm:text-base leading-[1.68] text-[#A1A1AA]">
                Explore MAX FITNESS HIRIYUR on Sri Shyla Road—from heavy free weights and strength
                machines to cardio, personal training, and daily nutrition guidance.
              </p>
            </ParallaxText>
          </ScrollSlideIn>
        </div>

        <ArchitecturalRule className="mt-8" />

        {/* Vertical Scroll-Parallax Split Stage with Orchestrated Framer Motion Variant Reveal */}
        <ScrollCinemaStage>
          <motion.div
            variants={facilitySplitStageVariants}
            initial="hidden"
            whileInView="visible"
            viewport={STAGGER_VIEWPORT}
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch"
          >
          {/* Left 5 Columns: Upward Vertical Parallax + Staggered Chapter Cascade */}
          <ParallaxLayer offset={68} surfX={24} className="lg:col-span-5">
            <motion.div
              variants={staggerContainerVariants}
              className="flex flex-col divide-y divide-white/[0.08] border-t border-b border-white/[0.08]"
            >
              {FACILITY_CHAPTERS.map((item, idx) => {
                const isActive = idx === activeIdx;
                return (
                  <motion.button
                    key={item.id}
                    type="button"
                    variants={staggerFadeUpVariants}
                    data-cursor="VIEW"
                    data-gloss="true"
                    onClick={() => setActiveIdx(idx)}
                    className={`gloss-interactive relative w-full text-left px-4 py-5 transition-[background-color,transform] duration-200 active:scale-[0.99] cursor-pointer ${
                      isActive ? 'bg-[#141418]' : 'bg-transparent hover:bg-white/[0.03] hover:translate-x-0.5'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        initial={{opacity: 0, x: 4}}
                        animate={{opacity: 1, x: 0}}
                        transition={{duration: 0.22, ease: STAGGER_EASE}}
                        aria-hidden="true"
                        className="absolute top-5 right-4 font-mono-tabular text-xs font-semibold text-[#E50914]"
                      >
                        Active
                      </motion.span>
                    )}

                    <div className="flex items-baseline justify-between gap-4 pr-14">
                      <div>
                        <div className="flex items-center gap-2 font-mono-tabular text-xs">
                          <span
                            className={
                              isActive ? 'text-[#E50914] font-semibold' : 'text-[#71717A]'
                            }
                          >
                            {item.number}.
                          </span>
                          <span className="text-[#A1A1AA]">
                            {item.kicker.split('·')[1]?.trim() ?? item.kicker}
                          </span>
                        </div>
                        <h3 className="mt-1.5 font-display text-xl sm:text-2xl font-semibold tracking-tight text-white">
                          {item.title}{' '}
                          <span className={isActive ? 'text-[#E50914]' : 'text-[#A1A1AA]'}>
                            {item.headlineAccent}
                          </span>
                        </h3>
                      </div>
                    </div>

                    {!isActive && (
                      <span className="absolute top-5 right-4 font-mono-tabular text-xs text-[#71717A]">
                        View
                      </span>
                    )}

                    <AnimatePresence initial={false}>
                      {isActive && (
                        <motion.div
                          initial={{opacity: 0, height: 0}}
                          animate={{opacity: 1, height: 'auto'}}
                          exit={{opacity: 0, height: 0}}
                          transition={{duration: 0.34, ease: STAGGER_EASE}}
                          className="overflow-hidden"
                        >
                          <p className="mt-2.5 text-sm leading-relaxed text-[#D4D4D8]">
                            {item.description}
                          </p>
                          <p className="mt-3 pt-3 border-t border-white/[0.08] font-mono-tabular text-[11px] text-[#A1A1AA]">
                            {item.specs.join(' · ')}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {isActive && (
                      <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-white/[0.08]">
                        <motion.div
                          key={`progress-${item.id}-${paused ? 'p' : 'r'}`}
                          initial={{scaleX: 0}}
                          animate={{scaleX: 1}}
                          transition={{duration: paused ? 0.2 : 4.8, ease: 'linear'}}
                          style={{transformOrigin: 'left'}}
                          className="h-full w-full bg-[#E50914]"
                        />
                      </div>
                    )}
                  </motion.button>
                );
              })}
            </motion.div>
          </ParallaxLayer>

          {/* Right 7 Columns: Opposing Vertical Parallax + Floating Shutter Variant Frame Reveal */}
          <ParallaxLayer offset={-66} surfX={-24} className="lg:col-span-7">
            <motion.div
              variants={showcaseFrameVariants}
              onPointerDown={(e) => {
                swipeStartXRef.current = e.clientX;
                setPaused(true);
              }}
              onPointerUp={(e) => {
                const startX = swipeStartXRef.current;
                swipeStartXRef.current = null;
                setPaused(false);
                if (startX === null) return;
                const dx = e.clientX - startX;
                if (dx < -45) {
                  setActiveIdx((prev) => (prev + 1) % FACILITY_CHAPTERS.length);
                } else if (dx > 45) {
                  setActiveIdx(
                    (prev) => (prev - 1 + FACILITY_CHAPTERS.length) % FACILITY_CHAPTERS.length
                  );
                }
              }}
              onPointerCancel={() => {
                swipeStartXRef.current = null;
                setPaused(false);
              }}
              className="gloss-surface animate-float-b hover-float-pause relative h-[360px] sm:h-[440px] lg:h-full min-h-[440px] w-full rounded-2xl overflow-hidden border border-white/[0.11] hover:border-[#E50914]/55 hover:shadow-[0_28px_64px_-20px_rgba(229,9,20,0.3)] transition-[border-color,box-shadow] duration-300 touch-pan-y cursor-grab active:cursor-grabbing"
            >
              <ParallaxImageFrame intensity={18} axis="both" className="w-full h-full">
                {FACILITY_CHAPTERS.map((item, idx) => {
                  const isCurrent = idx === activeIdx;
                  const shouldRender = isCurrent || loadedIndices.includes(idx);
                  if (!shouldRender) return null;
                  return (
                    <motion.div
                      key={item.id}
                      initial={false}
                      animate={{
                        opacity: isCurrent ? 1 : 0,
                        scale: isCurrent ? 1 : 1.04,
                        zIndex: isCurrent ? 2 : 1,
                      }}
                      transition={{duration: 0.56, ease: [0.22, 1, 0.36, 1]}}
                      aria-hidden={!isCurrent}
                      className="absolute inset-0 pointer-events-none"
                    >
                      <ResilientImage
                        src={item.image}
                        alt={item.imageAlt}
                        loading={isCurrent ? 'eager' : 'lazy'}
                        className={`w-full h-full ${
                          item.contain ? 'object-contain bg-[#0A0A0C] px-2 pb-16 pt-12' : 'object-cover'
                        } ${item.imagePosition ?? 'object-center'} ${
                          item.isOwner
                            ? 'transition-transform duration-700 ease-out hover:scale-[1.03]'
                            : ''
                        }`}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0C]/92 via-[#0A0A0C]/15 to-transparent pointer-events-none" />
                    </motion.div>
                  );
                })}
              </ParallaxImageFrame>

              <motion.div
                variants={frameOverlayVariants}
                className="absolute top-5 left-6 right-6 z-10 pointer-events-none flex items-center justify-between font-mono-tabular text-xs"
              >
                <span className="font-semibold">
                  <span className="text-[#E50914]">MAX</span>{' '}
                  <span className="text-white">FITNESS</span>{' '}
                  <span className="text-white/75 font-normal">· Hiriyur Floor</span>
                </span>
                <span className="text-[#E50914] font-medium">
                  {chapter.number} / 0{FACILITY_CHAPTERS.length}
                </span>
              </motion.div>

              <motion.div
                variants={frameOverlayVariants}
                className="absolute bottom-6 left-6 right-6 z-10 pointer-events-none"
              >
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`caption-${chapter.id}`}
                    initial={{opacity: 0, y: 14}}
                    animate={{opacity: 1, y: 0}}
                    exit={{opacity: 0, y: -8}}
                    transition={{duration: 0.36, ease: STAGGER_EASE}}
                  >
                    <p className="font-mono-tabular text-xs text-[#E50914] font-medium">
                      {chapter.kicker}
                    </p>
                    <p className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
                      {chapter.title} {chapter.headlineAccent}
                    </p>
                  </motion.div>
                </AnimatePresence>
              </motion.div>
            </motion.div>
          </ParallaxLayer>
          </motion.div>
        </ScrollCinemaStage>

        {/* Staggered Variant Metric Strip with Vertical Surfing Parallax */}
        <ParallaxLayer offset={48} surfX={16} className="mt-10">
          <motion.div
            variants={metricsGridVariants}
            initial="hidden"
            whileInView="visible"
            viewport={STAGGER_VIEWPORT}
            className="gloss-surface animate-surf-glide hover-float-pause rounded-2xl border border-white/[0.1] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-white/[0.08]"
          >
            <MetricCounter
              target={5.0}
              decimals={1}
              suffix=" ★"
              accentClass="text-[#FACC15]"
              animateCount
              delayIndex={0}
              label="Google Rating"
              sublabel="Top-rated gym on Sri Shyla Road, Hiriyur"
            />
            <MetricCounter
              target={16}
              decimals={0}
              suffix=" Hrs"
              accentClass="text-[#38BDF8]"
              animateCount
              delayIndex={1}
              label="Daily Access"
              sublabel="Continuous 5 AM – 9 PM workouts (Mon–Sat)"
            />
            <MetricCounter
              target={6}
              decimals={0}
              suffix=" Days"
              accentClass="text-[#E50914]"
              animateCount
              delayIndex={2}
              label="Training Week"
              sublabel="Dedicated Sunday recovery & maintenance protocol"
            />
            <MetricCounter
              target={100}
              suffix="%"
              accentClass="text-[#22C55E]"
              animateCount
              delayIndex={3}
              label="Floor Guidance"
              sublabel="Personal coaching, strength & diet support"
            />
          </motion.div>
        </ParallaxLayer>
      </SectionReveal>
    </section>
  );
}
