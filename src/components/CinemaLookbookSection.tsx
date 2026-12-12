import {useEffect, useRef, useState} from 'react';
import {AnimatePresence, motion} from 'motion/react';
import {ChevronLeft, ChevronRight, Expand, X} from 'lucide-react';
import {CINEMA_LOOKBOOK, type CinemaLookbookItem} from '../data/gymData';
import {
  AnimatedHeading,
  ArchitecturalRule,
  ParallaxImageFrame,
  ParallaxText,
  RevealLine,
  ScrollCinemaStage,
  ScrollFadeUp,
  ScrollSlideIn,
  SectionFlowingLines,
  SectionReveal,
  StickyHorizontalStage,
  useIntersectionObserver,
  useIsDesktopViewport,
} from './CinematicEffects';
import {ResilientImage} from './ResilientImage';

export function CinemaLookbookSection() {
  const isDesktop = useIsDesktopViewport();
  const {ref: sectionRef, isInView: isLookbookNearView} = useIntersectionObserver<HTMLElement>({
    threshold: 0.01,
    rootMargin: '200px 0px',
    once: false,
    respectReducedMotion: false,
  });
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [lightboxDir, setLightboxDir] = useState(1);
  const [mobileReelIdx, setMobileReelIdx] = useState(0);
  const mobileReelRef = useRef<HTMLDivElement>(null);
  const scrollRafRef = useRef<number | null>(null);

  const navigateLightbox = (delta: number) => {
    setLightboxDir(delta >= 0 ? 1 : -1);
    setLightboxIdx((prev) => {
      if (prev === null) return 0;
      return (prev + delta + CINEMA_LOOKBOOK.length) % CINEMA_LOOKBOOK.length;
    });
  };

  const handleMobileReelScroll = () => {
    if (scrollRafRef.current !== null) return;
    scrollRafRef.current = window.requestAnimationFrame(() => {
      scrollRafRef.current = null;
      const el = mobileReelRef.current;
      if (!el) return;
      const maxScroll = el.scrollWidth - el.clientWidth;
      if (maxScroll <= 0) return;
      const progress = el.scrollLeft / maxScroll;
      const idx = Math.max(
        0,
        Math.min(CINEMA_LOOKBOOK.length - 1, Math.round(progress * (CINEMA_LOOKBOOK.length - 1)))
      );
      setMobileReelIdx((prev) => (prev === idx ? prev : idx));
    });
  };

  useEffect(() => {
    return () => {
      if (scrollRafRef.current !== null) {
        window.cancelAnimationFrame(scrollRafRef.current);
      }
    };
  }, []);

  const scrollToMobileShot = (idx: number) => {
    const el = mobileReelRef.current;
    if (!el) return;
    const targetCard = el.children[idx] as HTMLElement | undefined;
    if (targetCard) {
      targetCard.scrollIntoView({behavior: 'smooth', inline: 'center', block: 'nearest'});
    }
    setMobileReelIdx(idx);
  };

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIdx(null);
      if (e.key === 'ArrowRight') {
        navigateLightbox(1);
      }
      if (e.key === 'ArrowLeft') {
        navigateLightbox(-1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIdx]);

  const activePhoto: CinemaLookbookItem | null =
    lightboxIdx !== null ? CINEMA_LOOKBOOK[lightboxIdx] : null;

  const sectionHeader = (
    <>
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
        <AnimatedHeading className="max-w-2xl">
          <ParallaxText speed="kicker-up" as="span">
            <p className="animate-text-kicker font-mono-tabular text-xs font-medium tracking-[0.14em] text-[#A1A1AA]">
              Inside <span className="text-[#E50914] font-semibold">MAX</span>{' '}
              <span className="text-white font-semibold">FITNESS</span> HIRIYUR · Real Floor &amp; Proof
            </p>
          </ParallaxText>
          <h2 className="mt-3 font-display text-3xl sm:text-5xl font-bold tracking-tight leading-[1.06] text-white [text-wrap:balance]">
            <RevealLine>Real weights, clean floor,</RevealLine>
            <RevealLine delay={0.08} className="text-[#A1A1AA]">
              verified Hiriyur culture.
            </RevealLine>
          </h2>
        </AnimatedHeading>
        <ScrollSlideIn direction="right" delay={0.14}>
          <ParallaxText speed="split-bottom" withFade>
            <p className="animate-text-float-rev text-sm text-[#A1A1AA] max-w-sm leading-relaxed">
              Tap or click any MAX FITNESS HIRIYUR photo to inspect full screen. Swipe cleanly on
              mobile.
            </p>
          </ParallaxText>
        </ScrollSlideIn>
      </div>
      <ArchitecturalRule className="mt-7" />
    </>
  );

  return (
    <section
      id="lookbook"
      ref={sectionRef}
      aria-label="MAX FITNESS HIRIYUR Photo Gallery"
      className={`section-contain-sticky relative bg-[#0C0C0F] py-16 md:py-0 border-b border-white/[0.08] overflow-x-clip ${
        isLookbookNearView ? '' : 'offscreen-paused'
      }`}
    >
      <SectionFlowingLines variant="gold" watermark="LOOKBOOK" />

      {/* Tablet & Desktop Sticky Right-to-Left Horizontal Scroll Storytelling Stage (md+) */}
      {isDesktop ? (
      <div className="relative z-10">
        <StickyHorizontalStage
          direction="rtl"
          header={sectionHeader}
          bgStatement="REAL FLOOR · HIRIYUR CULTURE"
          trackHeightClass="h-[245vh]"
          railGapClass="gap-6 lg:gap-7"
          progressLabel="01 — 04 · Scroll to glide gallery →"
        >
          {CINEMA_LOOKBOOK.map((shot, idx) => {
            const isContain = Boolean(shot.contain);
            const floatClass = shot.isOwner
              ? ''
              : idx % 2 === 0
                ? 'animate-float-a hover-float-pause'
                : 'animate-float-b hover-float-pause';
            return (
              <motion.button
                key={shot.id}
                type="button"
                data-cursor="OPEN"
                data-gloss="true"
                whileHover={{y: -5, scale: 1.01}}
                whileTap={{scale: 0.985}}
                transition={{type: 'spring', stiffness: 190, damping: 24}}
                onClick={() => setLightboxIdx(idx)}
                className={`gloss-interactive ${floatClass} group relative flex flex-col justify-between shrink-0 w-[410px] lg:w-[520px] xl:w-[590px] text-left rounded-2xl overflow-hidden border bg-[#121215] cursor-pointer transition-[border-color,box-shadow] duration-400 ${
                  idx % 2 === 1 ? 'mt-5' : 'mb-5'
                } ${
                  shot.isOwner
                    ? 'liquid-glass-sheen border-white/[0.16] hover:border-[#E50914]/65 shadow-[0_20px_54px_-16px_rgba(0,0,0,0.8)] hover:shadow-[0_24px_64px_-14px_rgba(229,9,20,0.34)]'
                    : 'border-white/[0.1] hover:border-[#E50914]/55 hover:shadow-[0_32px_72px_-20px_rgba(229,9,20,0.34),0_20px_44px_-16px_rgba(0,0,0,0.88)]'
                }`}
              >
                <ParallaxImageFrame
                  intensity={isContain ? 6 : 16}
                  axis={isContain ? 'vertical' : 'both'}
                  className="aspect-[16/10.5] w-full bg-[#0A0A0C]"
                >
                  <ResilientImage
                    src={shot.image}
                    alt={shot.imageAlt}
                    loading="eager"
                    className={`w-full h-full ${
                      isContain ? 'object-contain bg-[#0A0A0C]' : 'object-cover'
                    } ${shot.objectPosition ?? 'object-center'} ${
                      !shot.isOwner && !isContain ? 'animate-image-breathe' : ''
                    } transition-transform duration-700 ease-out group-hover:scale-[1.06]`}
                  />
                </ParallaxImageFrame>

                {!isContain && (
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0C]/92 via-[#0A0A0C]/16 to-transparent pointer-events-none" />
                )}

                <div className="liquid-glass-bar absolute top-4 right-4 z-10 w-9 h-9 rounded-full border border-white/20 flex items-center justify-center text-white/90 group-hover:bg-[#E50914] group-hover:border-[#E50914] group-hover:scale-110 transition-all duration-300">
                  <Expand className="w-4 h-4 transition-transform duration-300 group-hover:rotate-90" />
                </div>

                <div
                  className={
                    isContain
                      ? 'p-5 bg-[#121215] border-t border-white/[0.08]'
                      : 'absolute bottom-0 inset-x-0 p-6 z-10'
                  }
                >
                  <ParallaxText speed="split-top">
                    <div className="flex items-center gap-2 font-mono-tabular text-[11px] text-[#A1A1AA]">
                      <span className="text-[#E50914] font-semibold">{shot.frame}</span>
                      <span>·</span>
                      <span>{shot.zone}</span>
                    </div>
                    <h3 className="mt-1 font-display text-2xl font-bold tracking-tight text-white">
                      {shot.title}
                    </h3>
                  </ParallaxText>
                  <ParallaxText speed="split-bottom">
                    <p className="mt-1 text-xs text-[#D4D4D8] max-w-md">{shot.caption}</p>
                  </ParallaxText>
                </div>
              </motion.button>
            );
          })}
        </StickyHorizontalStage>
      </div>
      ) : (
      /* Mobile Touch-Friendly Swipe Cinema Reel (< md) */
      <SectionReveal className="relative z-10 mx-auto max-w-[1360px] px-4 sm:px-6">
        {sectionHeader}

        <ScrollCinemaStage className="mt-8">
          <ScrollFadeUp delay={0.08} yOffset={32}>
          <div
            ref={mobileReelRef}
            onScroll={handleMobileReelScroll}
            className="flex gap-4 overflow-x-auto snap-x snap-mandatory pb-4 -mx-4 px-4 no-scrollbar"
          >
            {CINEMA_LOOKBOOK.map((shot, idx) => {
              const isContain = Boolean(shot.contain);
              const isCurrent = idx === mobileReelIdx;
              return (
                <motion.button
                  key={shot.id}
                  type="button"
                  data-gloss="true"
                  whileTap={{scale: 0.96}}
                  onClick={() => setLightboxIdx(idx)}
                  className={`gloss-interactive snap-center shrink-0 w-[84vw] sm:w-[62vw] text-left rounded-2xl overflow-hidden border bg-[#121215] relative transition-[transform,opacity,border-color,box-shadow] duration-400 ease-out ${
                    isCurrent
                      ? 'scale-100 -translate-y-1 opacity-100 border-[#E50914]/55 shadow-[0_24px_54px_-16px_rgba(229,9,20,0.34)]'
                      : 'scale-[0.94] translate-y-1 opacity-80 border-white/[0.1]'
                  }`}
                >
                  <div className="aspect-[4/3.4] relative overflow-hidden bg-[#0A0A0C]">
                    <ParallaxImageFrame
                      intensity={isContain ? 6 : 16}
                      axis="vertical"
                      className="w-full h-full"
                    >
                      <ResilientImage
                        src={shot.image}
                        alt={shot.imageAlt}
                        loading="eager"
                        className={`w-full h-full ${isContain ? 'object-contain' : 'object-cover'} ${shot.objectPosition ?? 'object-center'}`}
                      />
                    </ParallaxImageFrame>
                    {!isContain && (
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0C]/92 via-[#0A0A0C]/20 to-transparent pointer-events-none" />
                    )}
                    <div className="absolute top-3.5 right-3.5 w-8 h-8 rounded-full bg-[#0A0A0C]/82 border border-white/18 flex items-center justify-center text-white">
                      <Expand className="w-3.5 h-3.5" />
                    </div>
                  </div>
                  <div className="p-4">
                    <div className="flex items-center gap-2 font-mono-tabular text-[11px] text-[#A1A1AA]">
                      <span className="text-[#E50914] font-semibold">{shot.frame}</span>
                      <span>·</span>
                      <span>{shot.zone}</span>
                    </div>
                    <h3 className="mt-1 font-display text-lg font-bold text-white">{shot.title}</h3>
                    <p className="mt-1 text-xs text-[#A1A1AA] line-clamp-2">{shot.caption}</p>
                  </div>
                </motion.button>
              );
            })}
          </div>

          {/* Animated Mobile Swipe Progress Pills */}
          <div className="mt-2 flex items-center justify-center gap-2" aria-label="Gallery slide indicators">
            {CINEMA_LOOKBOOK.map((shot, idx) => {
              const active = idx === mobileReelIdx;
              return (
                <motion.button
                  key={shot.id}
                  type="button"
                  onClick={() => scrollToMobileShot(idx)}
                  aria-label={`View photo ${idx + 1}: ${shot.title}`}
                  animate={{
                    width: active ? 28 : 8,
                    backgroundColor: active ? '#E50914' : 'rgba(255,255,255,0.2)',
                  }}
                  transition={{type: 'spring', stiffness: 360, damping: 26}}
                  className="h-1.5 rounded-full cursor-pointer"
                />
              );
            })}
          </div>
          <p className="mt-2 font-mono-tabular text-[11px] text-[#71717A] text-center">
            Swipe left / right · Tap any shot to view full screen
          </p>
          </ScrollFadeUp>
        </ScrollCinemaStage>
      </SectionReveal>
      )}

      {/* Glossy Fullscreen Cinema Lightbox with Mobile Drag-to-Swipe */}
      <AnimatePresence>
        {activePhoto && lightboxIdx !== null && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={activePhoto.title}
            initial={{opacity: 0}}
            animate={{opacity: 1}}
            exit={{opacity: 0}}
            transition={{duration: 0.22}}
            className="modal-backdrop-blur fixed inset-0 z-[85] bg-[#0A0A0C]/92 backdrop-blur-xl flex flex-col items-center justify-center p-4 sm:p-8"
            onClick={() => setLightboxIdx(null)}
          >
            <motion.div
              initial={{opacity: 0, scale: 0.94, y: 20}}
              animate={{opacity: 1, scale: 1, y: 0}}
              exit={{opacity: 0, scale: 0.94, y: 12}}
              transition={{type: 'spring', stiffness: 280, damping: 26}}
              onClick={(e) => e.stopPropagation()}
              className="liquid-glass relative w-full max-w-5xl rounded-2xl overflow-hidden border border-white/20"
            >
              {/* Top Lightbox Header */}
              <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/[0.08] bg-[#0E0E11]/90">
                <div className="font-mono-tabular text-xs text-[#A1A1AA]">
                  <span className="text-[#E50914] font-semibold">{activePhoto.frame}</span>
                  <span className="mx-2 text-white/25">·</span>
                  <span className="text-white">{activePhoto.title}</span>
                </div>
                <motion.button
                  type="button"
                  data-cursor="CLOSE"
                  whileHover={{rotate: 90, scale: 1.06}}
                  whileTap={{scale: 0.88}}
                  transition={{type: 'spring', stiffness: 360, damping: 22}}
                  onClick={() => setLightboxIdx(null)}
                  aria-label="Close photo viewer"
                  className="w-9 h-9 rounded-full bg-white/[0.06] hover:bg-white/15 text-white flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </motion.button>
              </div>

              {/* Photo Stage with Mobile Swipe Gesture */}
              <div className="relative bg-[#0A0A0C] max-h-[68vh] flex items-center justify-center overflow-hidden">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={activePhoto.id}
                    drag="x"
                    dragConstraints={{left: 0, right: 0}}
                    dragElastic={0.22}
                    onDragEnd={(_, info) => {
                      if (info.offset.x < -50 || info.velocity.x < -300) {
                        navigateLightbox(1);
                      } else if (info.offset.x > 50 || info.velocity.x > 300) {
                        navigateLightbox(-1);
                      }
                    }}
                    initial={{opacity: 0, x: lightboxDir * 44, scale: 1.02}}
                    animate={{opacity: 1, x: 0, scale: 1}}
                    exit={{opacity: 0, x: -lightboxDir * 44, scale: 0.98}}
                    transition={{duration: 0.34, ease: [0.22, 1, 0.36, 1]}}
                    className="w-full flex items-center justify-center cursor-grab active:cursor-grabbing"
                  >
                    <ResilientImage
                      src={activePhoto.image}
                      alt={activePhoto.imageAlt}
                      loading="eager"
                      fetchPriority="high"
                      className="w-full max-h-[68vh] object-contain pointer-events-none select-none"
                    />
                  </motion.div>
                </AnimatePresence>

                <motion.button
                  type="button"
                  data-cursor="PREV"
                  whileHover={{scale: 1.05}}
                  whileTap={{scale: 0.94}}
                  transition={{type: 'spring', stiffness: 260, damping: 24}}
                  onClick={() => navigateLightbox(-1)}
                  aria-label="Previous photo"
                  className="btn-kinetic absolute left-3 sm:left-5 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-[#0A0A0C]/75 hover:bg-[#E50914] border border-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" />
                </motion.button>

                <motion.button
                  type="button"
                  data-cursor="NEXT"
                  whileHover={{scale: 1.05}}
                  whileTap={{scale: 0.94}}
                  transition={{type: 'spring', stiffness: 260, damping: 24}}
                  onClick={() => navigateLightbox(1)}
                  aria-label="Next photo"
                  className="btn-kinetic absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-[#0A0A0C]/75 hover:bg-[#E50914] border border-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" />
                </motion.button>
              </div>

              {/* Footer Caption */}
              <div className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-[#0E0E11]/90 border-t border-white/[0.08]">
                <p className="text-sm text-[#D4D4D8]">{activePhoto.caption}</p>
                <span className="font-mono-tabular text-xs text-[#A1A1AA] shrink-0">
                  0{lightboxIdx + 1} / 0{CINEMA_LOOKBOOK.length}
                </span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
