import {useEffect, useState} from 'react';
import {AnimatePresence, motion, type Variants} from 'motion/react';
import {ChevronLeft, ChevronRight, Quote, Star} from 'lucide-react';
import {MEMBER_SUCCESS_STORIES} from '../data/gymData';
import {
  ArchitecturalRule,
  ParallaxLayer,
  STAGGER_EASE,
  STAGGER_VIEWPORT,
  staggerContainerVariants,
  staggerFadeUpVariants,
} from './CinematicEffects';

const CARDS_PER_VIEW = 3;
const CARD_PARALLAX_OFFSETS = [16, -12, 18];

interface CardMotionCustom {
  direction: number;
  index: number;
}

const rotatingCardVariants: Variants = {
  enter: ({direction}: CardMotionCustom) => ({
    opacity: 0,
    y: 26,
    x: direction >= 0 ? 28 : -28,
    scale: 0.975,
  }),
  center: ({index}: CardMotionCustom) => ({
    opacity: 1,
    y: 0,
    x: 0,
    scale: 1,
    transition: {
      duration: 0.62,
      delay: index * 0.08,
      ease: STAGGER_EASE,
    },
  }),
  exit: ({direction}: CardMotionCustom) => ({
    opacity: 0,
    y: -14,
    x: direction >= 0 ? -24 : 24,
    scale: 0.98,
    transition: {
      duration: 0.32,
      ease: STAGGER_EASE,
    },
  }),
};

export function MemberSuccessStoriesSection() {
  const [startIndex, setStartIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [paused, setPaused] = useState(false);

  const totalStories = MEMBER_SUCCESS_STORIES.length;
  const totalPages = Math.ceil(totalStories / CARDS_PER_VIEW);
  const currentPage = Math.floor(startIndex / CARDS_PER_VIEW);

  useEffect(() => {
    if (paused) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const timer = window.setInterval(() => {
      setDirection(1);
      setStartIndex((prev) => (prev + CARDS_PER_VIEW) % totalStories);
    }, 6500);

    return () => window.clearInterval(timer);
  }, [paused, totalStories]);

  const handleNext = () => {
    setDirection(1);
    setStartIndex((prev) => (prev + CARDS_PER_VIEW) % totalStories);
  };

  const handlePrev = () => {
    setDirection(-1);
    setStartIndex((prev) => (prev - CARDS_PER_VIEW + totalStories) % totalStories);
  };

  const handleSelectPage = (pageIdx: number) => {
    const targetStart = (pageIdx * CARDS_PER_VIEW) % totalStories;
    setDirection(targetStart >= startIndex ? 1 : -1);
    setStartIndex(targetStart);
  };

  const visibleStories = Array.from({length: CARDS_PER_VIEW}, (_, offset) => {
    const idx = (startIndex + offset) % totalStories;
    return MEMBER_SUCCESS_STORIES[idx];
  });

  return (
    <section
      id="stories"
      aria-labelledby="member-stories-heading"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="relative bg-[#0C0C0F] py-16 md:py-24 border-b border-white/[0.08] overflow-hidden"
    >
      <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8">
        {/* Staggered Entrance Header + Rotation Controls */}
        <motion.div
          variants={staggerContainerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={STAGGER_VIEWPORT}
          className="flex flex-col md:flex-row md:items-end justify-between gap-6"
        >
          <div className="max-w-2xl">
            <motion.p
              variants={staggerFadeUpVariants}
              className="font-mono-tabular text-xs font-medium tracking-[0.14em] text-[#A1A1AA]"
            >
              <span className="text-[#FF4500]">Verified Results</span> · Shree Ram Gym Community
            </motion.p>
            <h2
              id="member-stories-heading"
              className="mt-3 font-display text-3xl sm:text-5xl font-bold tracking-tight leading-[1.06] text-white [text-wrap:balance]"
            >
              <motion.span variants={staggerFadeUpVariants} className="block">
                Member Success Stories.
              </motion.span>
              <motion.span variants={staggerFadeUpVariants} className="block text-[#A1A1AA]">
                Real progress earned on the floor.
              </motion.span>
            </h2>
          </div>

          <motion.div
            variants={staggerFadeUpVariants}
            className="flex items-center justify-between md:justify-end gap-4 shrink-0"
          >
            <div className="font-mono-tabular text-xs text-[#A1A1AA]">
              <span className="text-white font-semibold">
                0{currentPage + 1}
              </span>
              <span className="mx-1.5 text-white/25">/</span>
              <span>0{totalPages}</span>
            </div>

            <div className="flex items-center gap-2">
              <motion.button
                type="button"
                onClick={handlePrev}
                whileTap={{scale: 0.92}}
                data-cursor="PREV"
                aria-label="Previous member stories"
                className="gloss-surface gloss-interactive inline-flex items-center justify-center w-11 h-11 rounded-full border border-white/15 hover:border-white/45 text-white transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </motion.button>
              <motion.button
                type="button"
                onClick={handleNext}
                whileTap={{scale: 0.92}}
                data-cursor="NEXT"
                aria-label="Next member stories"
                className="gloss-surface gloss-interactive inline-flex items-center justify-center w-11 h-11 rounded-full border border-white/15 hover:border-[#FF4500]/75 text-white transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4 text-[#FF4500]" />
              </motion.button>
            </div>
          </motion.div>
        </motion.div>

        <ArchitecturalRule className="mt-8" />

        {/* 3 Rotating Architectural Testimonial Cards with Vertical Parallax */}
        <div className="mt-10">
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={`stories-page-${startIndex}`}
              className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch"
            >
              {visibleStories.map((story, idx) => (
                <ParallaxLayer
                  key={story.id}
                  offset={CARD_PARALLAX_OFFSETS[idx] ?? 14}
                  className="flex"
                >
                  <motion.article
                    custom={{direction, index: idx}}
                    variants={rotatingCardVariants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    whileHover={{y: -6}}
                    data-gloss="true"
                    className="gloss-surface gloss-interactive w-full rounded-2xl border border-white/[0.1] hover:border-white/25 p-7 flex flex-col justify-between transition-colors duration-200"
                  >
                    <div>
                      {/* Top Row: Program + 5.0 Verified Stars */}
                      <div className="flex items-center justify-between gap-3">
                        <span className="font-mono-tabular text-[11px] uppercase tracking-[0.12em] text-[#A1A1AA]">
                          {story.program}
                        </span>
                        <div
                          className="inline-flex items-center gap-0.5 text-[#FF4500]"
                          aria-label="5 out of 5 stars"
                        >
                          {Array.from({length: 5}).map((_, sIdx) => (
                            <Star
                              key={sIdx}
                              className="w-3.5 h-3.5 fill-[#FF4500] text-[#FF4500]"
                            />
                          ))}
                        </div>
                      </div>

                      {/* Hero Achievement Metric */}
                      <div className="mt-5 pb-5 border-b border-white/[0.08]">
                        <div className="flex items-baseline justify-between gap-3">
                          <span className="font-mono-tabular text-4xl sm:text-5xl font-semibold tracking-tight text-white">
                            {story.achievementMetric}
                          </span>
                          <span className="font-mono-tabular text-xs font-medium text-[#FF4500]">
                            {story.timeframe}
                          </span>
                        </div>
                        <p className="mt-2 font-mono-tabular text-xs text-[#D4D4D8]">
                          {story.achievementLabel}
                        </p>
                      </div>

                      {/* Quote */}
                      <div className="mt-5 relative">
                        <Quote
                          aria-hidden="true"
                          className="w-5 h-5 text-[#FF4500]/55 mb-2.5"
                          strokeWidth={1.6}
                        />
                        <p className="text-sm sm:text-[15px] leading-[1.7] text-[#D4D4D8]">
                          &ldquo;{story.quote}&rdquo;
                        </p>
                      </div>
                    </div>

                    {/* Client Identity Footer */}
                    <div className="mt-7 pt-4 border-t border-white/[0.08] flex items-center justify-between gap-4">
                      <div>
                        <p className="font-display text-lg font-bold tracking-tight text-white">
                          {story.name}
                        </p>
                        <p className="font-mono-tabular text-[11px] text-[#71717A]">
                          {story.memberSince}
                        </p>
                      </div>
                      <span className="font-mono-tabular text-[11px] text-[#A1A1AA] border border-white/[0.1] rounded-full px-3 py-1">
                        Verified Member
                      </span>
                    </div>
                  </motion.article>
                </ParallaxLayer>
              ))}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Rotation Progress Rail & Page Dots */}
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5" role="tablist" aria-label="Story sets">
            {Array.from({length: totalPages}).map((_, pageIdx) => {
              const active = pageIdx === currentPage;
              return (
                <button
                  key={pageIdx}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-label={`Show success stories set ${pageIdx + 1}`}
                  onClick={() => handleSelectPage(pageIdx)}
                  data-cursor="VIEW"
                  className="relative h-2 rounded-full overflow-hidden transition-all duration-300 cursor-pointer"
                  style={{
                    width: active ? 44 : 12,
                    backgroundColor: 'rgba(255, 255, 255, 0.14)',
                  }}
                >
                  {active && (
                    <motion.span
                      key={`story-progress-${startIndex}-${paused ? 'paused' : 'running'}`}
                      initial={{scaleX: 0}}
                      animate={{scaleX: 1}}
                      transition={{duration: paused ? 0.2 : 6.5, ease: 'linear'}}
                      style={{transformOrigin: 'left'}}
                      className="absolute inset-0 bg-[#FF4500] rounded-full"
                    />
                  )}
                </button>
              );
            })}
          </div>

          <p className="font-mono-tabular text-xs text-[#71717A]">
            {paused
              ? 'Rotation paused while reading · Hover away to resume'
              : 'Auto-rotating verified Chandkhuri & Jugesar member milestones'}
          </p>
        </div>
      </div>
    </section>
  );
}
