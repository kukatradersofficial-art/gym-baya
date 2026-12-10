import {useEffect, useRef, useState} from 'react';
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
  ArchitecturalRule,
  ParallaxImageFrame,
  ParallaxLayer,
  STAGGER_EASE,
  STAGGER_VIEWPORT,
  staggerContainerVariants,
  staggerFadeUpVariants,
  useIntersectionObserver,
} from './CinematicEffects';
import {ResilientImage} from './ResilientImage';

const showcaseFrameVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 32,
    scale: 0.97,
    clipPath: 'inset(12% 0% 0% 0% round 16px)',
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    clipPath: 'inset(0% 0% 0% 0% round 16px)',
    transition: {
      duration: 0.86,
      ease: STAGGER_EASE,
      when: 'beforeChildren',
      staggerChildren: 0.12,
    },
  },
};

const frameOverlayVariants: Variants = {
  hidden: {opacity: 0, y: 18},
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.58,
      ease: STAGGER_EASE,
    },
  },
};

const metricsGridVariants: Variants = {
  hidden: {opacity: 0, y: 12},
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.28,
      ease: STAGGER_EASE,
      staggerChildren: 0.06,
      delayChildren: 0.02,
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

function MetricCounter({
  target,
  decimals = 0,
  suffix = '',
  accentClass = 'text-[#FF4500]',
  animateCount = false,
  delayIndex = 0,
  label,
  sublabel,
}: MetricCounterProps) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, {amount: 0.15, once: false});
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

  const content = (
    <motion.div
      ref={ref}
      whileHover={{y: -3}}
      transition={{type: 'spring', stiffness: 360, damping: 24}}
      className="p-6 sm:p-7 transition-colors duration-300 hover:bg-white/[0.02]"
    >
      <motion.div
        variants={animateCount ? undefined : staggerFadeUpVariants}
        initial={animateCount ? {opacity: 1, y: 0} : undefined}
        animate={animateCount ? {opacity: 1, y: 0} : undefined}
      >
        <motion.div
          animate={animateCount && hasSettled ? {scale: [1, 1.06, 1]} : {scale: 1}}
          transition={{duration: 0.36, ease: STAGGER_EASE}}
          style={{transformOrigin: 'left center'}}
          className="font-mono-tabular text-3xl sm:text-4xl font-semibold tracking-tight text-white"
        >
          <motion.span>{formattedCount}</motion.span>
          <span className={accentClass}>{suffix}</span>
        </motion.div>
        <div className="mt-2 font-display text-base font-semibold tracking-tight text-white">
          {label}
        </div>
        <div className="mt-1 text-xs leading-relaxed text-[#A1A1AA]">{sublabel}</div>
      </motion.div>
    </motion.div>
  );

  if (animateCount) {
    return <MotionConfig reducedMotion="never">{content}</MotionConfig>;
  }

  return content;
}

export function FacilitySection() {
  const {ref: sectionRef, isInView: isSectionNearView} = useIntersectionObserver<HTMLElement>({
    threshold: 0.01,
    rootMargin: '240px 0px',
    once: false,
  });
  const [activeIdx, setActiveIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || !isSectionNearView) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    const timer = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % FACILITY_CHAPTERS.length);
    }, 4800);
    return () => window.clearInterval(timer);
  }, [isSectionNearView, paused]);

  const chapter = FACILITY_CHAPTERS[activeIdx] ?? FACILITY_CHAPTERS[0];

  return (
    <section
      id="facility"
      ref={sectionRef}
      className="relative bg-[#0A0A0C] py-16 md:py-24 border-b border-white/[0.08] overflow-hidden"
    >
      <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8">
        {/* Staggered Entrance Header Reveal (fade + transform up) */}
        <motion.div
          variants={staggerContainerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={STAGGER_VIEWPORT}
          className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end"
        >
          <div className="lg:col-span-8">
            <motion.p
              variants={staggerFadeUpVariants}
              className="font-mono-tabular text-xs font-medium tracking-[0.14em] text-[#A1A1AA]"
            >
              <span className="text-[#FF4500]">02.</span> The Facility &amp; Philosophy
            </motion.p>
            <h2 className="mt-3 font-display text-3xl sm:text-5xl font-bold tracking-tight leading-[1.06] text-white [text-wrap:balance]">
              <motion.span variants={staggerFadeUpVariants} className="block">
                Four dedicated training zones.
              </motion.span>
              <motion.span variants={staggerFadeUpVariants} className="block text-[#A1A1AA]">
                One uncompromising standard.
              </motion.span>
            </h2>
          </div>

          <motion.div variants={staggerFadeUpVariants} className="lg:col-span-4">
            <p className="text-sm sm:text-base leading-[1.68] text-[#A1A1AA]">
              Explore MAX FITNESS HIRIYUR on Sri Shyla Road—from heavy free weights and strength
              machines to cardio, personal training, and daily nutrition guidance.
            </p>
          </motion.div>
        </motion.div>

        <ArchitecturalRule className="mt-8" />

        {/* Vertical Scroll-Parallax Split Stage with Staggered Fade + Up Entrance */}
        <div
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch"
        >
          {/* Left 5 Columns: Upward Vertical Parallax + Staggered Chapter Cascade */}
          <ParallaxLayer offset={24} className="lg:col-span-5">
            <motion.div
              variants={staggerContainerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={STAGGER_VIEWPORT}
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
                    whileHover={isActive ? undefined : {x: 5}}
                    whileTap={{scale: 0.975}}
                    transition={{type: 'spring', stiffness: 360, damping: 24}}
                    onClick={() => setActiveIdx(idx)}
                    className={`gloss-interactive relative w-full text-left px-4 py-5 transition-colors duration-200 cursor-pointer ${
                      isActive ? 'bg-[#141418]' : 'bg-transparent hover:bg-white/[0.03]'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="facility-active-marker"
                        transition={{type: 'spring', stiffness: 320, damping: 28}}
                        aria-hidden="true"
                        className="absolute top-5 right-4 font-mono-tabular text-xs font-semibold text-[#FF4500]"
                      >
                        Active
                      </motion.span>
                    )}

                    <div className="flex items-baseline justify-between gap-4 pr-14">
                      <div>
                        <div className="flex items-center gap-2 font-mono-tabular text-xs">
                          <span
                            className={
                              isActive ? 'text-[#FF4500] font-semibold' : 'text-[#71717A]'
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
                          <span className={isActive ? 'text-[#FF4500]' : 'text-[#A1A1AA]'}>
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
                          className="h-full w-full bg-[#FF4500]"
                        />
                      </div>
                    )}
                  </motion.button>
                );
              })}
            </motion.div>
          </ParallaxLayer>

          {/* Right 7 Columns: Opposing Vertical Parallax + Shutter Variant Frame Reveal */}
          <ParallaxLayer offset={-22} className="lg:col-span-7">
            <motion.div
              variants={showcaseFrameVariants}
              initial="hidden"
              whileInView="visible"
              viewport={STAGGER_VIEWPORT}
              drag="x"
              dragConstraints={{left: 0, right: 0}}
              dragElastic={0.16}
              onDragStart={() => setPaused(true)}
              onDragEnd={(_, info) => {
                setPaused(false);
                if (info.offset.x < -45 || info.velocity.x < -300) {
                  setActiveIdx((prev) => (prev + 1) % FACILITY_CHAPTERS.length);
                } else if (info.offset.x > 45 || info.velocity.x > 300) {
                  setActiveIdx(
                    (prev) => (prev - 1 + FACILITY_CHAPTERS.length) % FACILITY_CHAPTERS.length
                  );
                }
              }}
              className="gloss-surface relative h-[360px] sm:h-[440px] lg:h-full min-h-[440px] w-full rounded-2xl overflow-hidden border border-white/[0.11] hover:border-white/[0.24] transition-colors duration-300 touch-pan-y cursor-grab active:cursor-grabbing"
            >
              <ParallaxImageFrame intensity={8} className="w-full h-full">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={chapter.id}
                    initial={{clipPath: 'inset(0% 0% 100% 0%)', scale: 1.08}}
                    animate={{clipPath: 'inset(0% 0% 0% 0%)', scale: 1.0}}
                    exit={{clipPath: 'inset(100% 0% 0% 0%)', scale: 0.97}}
                    transition={{duration: 0.62, ease: [0.76, 0, 0.24, 1]}}
                    className="absolute inset-0"
                  >
                    <ResilientImage
                      src={chapter.image}
                      alt={chapter.imageAlt}
                      loading="lazy"
                      className={`w-full h-full ${
                        chapter.contain ? 'object-contain bg-[#0A0A0C] px-2 pb-16 pt-12' : 'object-cover'
                      } ${chapter.imagePosition ?? 'object-center'} ${
                        chapter.isOwner ? 'transition-transform duration-700 ease-out hover:scale-[1.03]' : ''
                      }`}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0C]/92 via-[#0A0A0C]/15 to-transparent pointer-events-none" />
                  </motion.div>
                </AnimatePresence>
              </ParallaxImageFrame>

              <motion.div
                variants={frameOverlayVariants}
                className="absolute top-5 left-6 right-6 z-10 flex items-center justify-between font-mono-tabular text-xs pointer-events-none"
              >
                <span className="text-white/90">MAX FITNESS · Hiriyur Floor</span>
                <span className="text-[#FF4500] font-medium">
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
                    initial={{opacity: 0, y: 16}}
                    animate={{opacity: 1, y: 0}}
                    exit={{opacity: 0, y: -10}}
                    transition={{duration: 0.42, ease: STAGGER_EASE}}
                  >
                    <p className="font-mono-tabular text-xs text-[#FF4500] font-medium">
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
        </div>

        {/* Staggered Variant Metric Strip with Vertical Parallax */}
        <ParallaxLayer offset={16} className="mt-10">
          <motion.div
            variants={metricsGridVariants}
            initial="hidden"
            whileInView="visible"
            viewport={STAGGER_VIEWPORT}
            className="gloss-surface rounded-2xl border border-white/[0.1] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-white/[0.08]"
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
              accentClass="text-[#FF4500]"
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
      </div>
    </section>
  );
}
