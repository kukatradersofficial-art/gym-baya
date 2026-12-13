import {lazy, startTransition, Suspense, useEffect, useRef, useState} from 'react';
import {AnimatePresence, motion, type Variants} from 'motion/react';
import {ChevronLeft, ChevronRight, ExternalLink, Quote, Star} from 'lucide-react';
import {GYM_INFO, MEMBER_SUCCESS_STORIES} from '../data/gymData';
import {
  AnimatedHeading,
  ArchitecturalRule,
  ParallaxImageFrame,
  ParallaxLayer,
  ParallaxText,
  RevealLine,
  STAGGER_EASE,
  ScrollCinemaStage,
  ScrollFadeUp,
  ScrollSlideIn,
  SectionFlowingLines,
  SectionReveal,
  useOffscreenPause,
} from './CinematicEffects';
import {ResilientImage} from './ResilientImage';

const loadRewardPanel = () =>
  import('./GoogleReviewRewardPanel').then((m) => ({default: m.GoogleReviewRewardPanel}));
const GoogleReviewRewardPanel = lazy(loadRewardPanel);

const CARDS_PER_VIEW = 3;
const CARD_PARALLAX_OFFSETS = [78, -74, 78];
const CARD_SURF_X = [34, 0, -34];

interface CardMotionCustom {
  direction: number;
  index: number;
}

const rotatingCardVariants: Variants = {
  enter: ({direction}: CardMotionCustom) => ({
    opacity: 0,
    y: 20,
    x: direction >= 0 ? 18 : -18,
    scale: 0.98,
  }),
  center: ({index}: CardMotionCustom) => ({
    opacity: 1,
    y: 0,
    x: 0,
    scale: 1,
    transition: {
      duration: 0.85,
      delay: index * 0.08,
      ease: STAGGER_EASE,
    },
  }),
  exit: ({direction}: CardMotionCustom) => ({
    opacity: 0,
    y: -12,
    x: direction >= 0 ? -16 : 16,
    scale: 0.985,
    transition: {
      duration: 0.4,
      ease: STAGGER_EASE,
    },
  }),
};

export function MemberSuccessStoriesSection() {
  const [startIndex, setStartIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [paused, setPaused] = useState(false);
  const [mountRewardPanel, setMountRewardPanel] = useState(() => {
    if (typeof window === 'undefined') return true;
    return window.location.hash === '#google-review-reward';
  });
  const swipeStartXRef = useRef<number | null>(null);
  const rewardHostRef = useRef<HTMLDivElement>(null);
  const {ref: sectionRef, inViewRef: isStoriesInViewRef} = useOffscreenPause<HTMLElement>({
    rootMargin: '200px 0px',
  });

  const totalStories = MEMBER_SUCCESS_STORIES.length;
  const totalPages = Math.ceil(totalStories / CARDS_PER_VIEW);
  const currentPage = Math.floor(startIndex / CARDS_PER_VIEW);

  // Split the heavy 400-line Google Review Reward form into a secondary chunk & staggered mount
  // so `#stories` initializes cleanly in two small tasks instead of one large blocking commit.
  useEffect(() => {
    if (mountRewardPanel) return;
    loadRewardPanel().catch(() => {});
    const el = rewardHostRef.current;
    let observer: IntersectionObserver | null = null;
    if (el && typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            observer?.disconnect();
            startTransition(() => setMountRewardPanel(true));
          }
        },
        {rootMargin: '550px 0px'}
      );
      observer.observe(el);
    }
    const timer = window.setTimeout(() => {
      startTransition(() => setMountRewardPanel(true));
    }, 500);
    return () => {
      observer?.disconnect();
      window.clearTimeout(timer);
    };
  }, [mountRewardPanel]);

  useEffect(() => {
    if (paused) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const timer = window.setInterval(() => {
      if (!isStoriesInViewRef.current) return;
      setDirection(1);
      setStartIndex((prev) => (prev + CARDS_PER_VIEW) % totalStories);
    }, 6500);

    return () => window.clearInterval(timer);
  }, [isStoriesInViewRef, paused, totalStories]);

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
      ref={sectionRef}
      aria-labelledby="member-stories-heading"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="section-contain relative bg-[#0C0C0F] py-16 md:py-24 border-b border-white/[0.08] overflow-x-clip offscreen-paused"
    >
      <SectionFlowingLines variant="gold" watermark="REVIEWS" />
      <SectionReveal className="relative z-10 mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8">
        {/* Heading powered by Scroll-Linked Parallax Typography */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <AnimatedHeading className="max-w-2xl">
            <ParallaxText speed="kicker-up" as="span">
              <p className="animate-text-kicker font-mono-tabular text-xs font-medium tracking-[0.14em] text-[#A1A1AA]">
                <span className="text-[#E50914]">Google Maps Reviews</span> ·{' '}
                <span className="text-[#E50914] font-semibold">MAX</span>{' '}
                <span className="text-white font-semibold">FITNESS</span> HIRIYUR
              </p>
            </ParallaxText>
            <h2
              id="member-stories-heading"
              className="mt-3 font-display text-3xl sm:text-5xl font-bold tracking-tight leading-[1.06] text-white [text-wrap:balance]"
            >
              <RevealLine>Member Success &amp; Reviews.</RevealLine>
              <RevealLine delay={0.08} className="text-[#A1A1AA]">
                Real Hiriyur feedback on Google Maps.
              </RevealLine>
            </h2>
          </AnimatedHeading>

          <ScrollSlideIn
            direction="right"
            delay={0.14}
            className="flex items-center justify-between md:justify-end gap-4 shrink-0"
          >
            <div className="font-mono-tabular text-xs text-[#A1A1AA]">
              <span className="text-white font-semibold">0{currentPage + 1}</span>
              <span className="mx-1.5 text-white/25">/</span>
              <span>0{totalPages}</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handlePrev}
                data-cursor="PREV"
                aria-label="Previous Google Maps reviews"
                className="group gloss-surface gloss-interactive inline-flex items-center justify-center w-11 h-11 rounded-full border border-white/15 hover:border-white/50 hover:scale-105 active:scale-95 text-white transition-[border-color,transform] duration-200 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4 transition-transform duration-200 group-hover:-translate-x-0.5" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                data-cursor="NEXT"
                aria-label="Next Google Maps reviews"
                className="group gloss-surface gloss-interactive inline-flex items-center justify-center w-11 h-11 rounded-full border border-white/15 hover:border-[#E50914]/80 hover:scale-105 active:scale-95 text-white transition-[border-color,transform] duration-200 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4 text-[#E50914] transition-transform duration-200 group-hover:translate-x-0.5" />
              </button>
            </div>
          </ScrollSlideIn>
        </div>

        <ArchitecturalRule className="mt-8" />

        {/* 3 Rotating Google Maps Review Cards with Scroll Cinema Stage + Vertical Parallax + Mobile Swipe */}
        <ScrollCinemaStage className="mt-10">
          <ScrollFadeUp delay={0.06} yOffset={36}>
            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={`stories-page-${startIndex}`}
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
                  if (dx < -55) {
                    handleNext();
                  } else if (dx > 55) {
                    handlePrev();
                  }
                }}
                onPointerCancel={() => {
                  swipeStartXRef.current = null;
                  setPaused(false);
                }}
                className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch touch-pan-y cursor-grab active:cursor-grabbing"
              >
                {visibleStories.map((story, idx) => (
                  <ParallaxLayer
                    key={story.id}
                    offset={CARD_PARALLAX_OFFSETS[idx] ?? 36}
                    surfX={CARD_SURF_X[idx] ?? 12}
                    className="flex"
                  >
                    <motion.article
                      custom={{direction, index: idx}}
                      variants={rotatingCardVariants}
                      initial="enter"
                      animate="center"
                      exit="exit"
                      data-gloss="true"
                      className="group liquid-glass gloss-interactive w-full rounded-2xl border border-white/[0.14] hover:border-[#FACC15]/55 hover:-translate-y-1 hover:shadow-[0_18px_36px_-12px_rgba(250,204,21,0.18),0_12px_24px_-10px_rgba(0,0,0,0.75)] p-7 flex flex-col justify-between transition-[transform,border-color,box-shadow] duration-250 ease-out"
                    >
                      <div>
                        {/* Top Row: Program + 5.0 Verified Google Stars */}
                        <div className="flex items-center justify-between gap-3">
                          <span className="font-mono-tabular text-[11px] uppercase tracking-[0.12em] text-[#A1A1AA]">
                            {story.programTag}
                          </span>
                          <div
                            className="inline-flex items-center gap-0.5 text-[#FACC15]"
                            aria-label={`${story.rating} out of 5 stars`}
                          >
                            {Array.from({length: story.rating}).map((_, sIdx) => (
                              <span key={sIdx} className="inline-flex">
                                <Star className="w-3.5 h-3.5 fill-[#FACC15] text-[#FACC15]" />
                              </span>
                            ))}
                          </div>
                        </div>

                        {/* Headline Result / Review Source */}
                        <div className="mt-5 pb-4 border-b border-white/[0.08]">
                          <div className="flex items-baseline justify-between gap-3">
                            <span className="font-display text-xl sm:text-2xl font-bold tracking-tight text-white">
                              {story.achievementSummary}
                            </span>
                          </div>
                          <p className="mt-1.5 font-mono-tabular text-xs text-[#E50914]">
                            {story.postedWhen}
                          </p>
                        </div>

                        {/* Quote */}
                        <div className="mt-5 relative">
                          <Quote
                            aria-hidden="true"
                            className="w-5 h-5 text-[#E50914]/60 mb-2.5 transition-transform duration-300 group-hover:scale-110"
                            strokeWidth={1.6}
                          />
                          <p className="text-sm sm:text-[15px] leading-[1.7] text-[#D4D4D8]">
                            &ldquo;{story.quote}&rdquo;
                          </p>
                        </div>

                        {/* Optional Real Google Maps Photo Proof Thumbnail */}
                        {story.photoProof && (
                          <ParallaxImageFrame
                            intensity={8}
                            className="mt-4 rounded-xl border border-white/[0.1] bg-[#0A0A0C]"
                          >
                            <ResilientImage
                              src={story.photoProof}
                              alt={story.photoProofAlt ?? `${story.name} Google review proof`}
                              loading={idx === 0 ? 'eager' : 'lazy'}
                              className="w-full h-44 object-contain transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                            />
                          </ParallaxImageFrame>
                        )}
                      </div>

                      {/* Client Identity Footer */}
                      <div className="mt-7 pt-4 border-t border-white/[0.08] flex items-center justify-between gap-4">
                        <div>
                          <p className="font-display text-lg font-bold tracking-tight text-white">
                            {story.name}
                          </p>
                          <p className="font-mono-tabular text-[11px] text-[#71717A]">
                            {story.reviewerBadge}
                          </p>
                        </div>
                        <a
                          href={GYM_INFO.googleMapsShareUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-mono-tabular text-[11px] text-[#A1A1AA] hover:text-white border border-white/[0.1] rounded-full px-3 py-1 transition-colors"
                        >
                          Google Maps
                        </a>
                      </div>
                    </motion.article>
                  </ParallaxLayer>
                ))}
              </motion.div>
            </AnimatePresence>
          </ScrollFadeUp>
        </ScrollCinemaStage>

        {/* Rotation Progress Rail & Page Dots */}
        <ScrollFadeUp delay={0.14} yOffset={20} className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5" role="tablist" aria-label="Review sets">
            {Array.from({length: totalPages}).map((_, pageIdx) => {
              const active = pageIdx === currentPage;
              return (
                <button
                  key={pageIdx}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-label={`Show Google reviews set ${pageIdx + 1}`}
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
                      animate={{scaleX: paused ? 0 : 1}}
                      transition={{duration: paused ? 0.2 : 6.5, ease: 'linear'}}
                      style={{transformOrigin: 'left'}}
                      className="absolute inset-0 bg-[#E50914] rounded-full"
                    />
                  )}
                </button>
              );
            })}
          </div>

          <a
            href={GYM_INFO.googleMapsShareUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-mono-tabular text-xs text-[#E50914] hover:text-white transition-colors"
          >
            <span>
              Read all <span className="text-[#E50914] font-semibold">MAX</span>{' '}
              <span className="text-white font-semibold">FITNESS</span> HIRIYUR reviews on Google
              Maps
            </span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </ScrollFadeUp>

        {/* Split Google Maps Review Verification & Reward Panel (isolated from review-card re-renders) */}
        <div ref={rewardHostRef} className="min-h-[420px]">
          {mountRewardPanel && (
            <Suspense fallback={<div id="google-review-reward" className="mt-14 pt-12 min-h-[420px]" />}>
              <GoogleReviewRewardPanel />
            </Suspense>
          )}
        </div>
      </SectionReveal>
    </section>
  );
}
