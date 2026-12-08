import {useEffect, useState} from 'react';
import {AnimatePresence, motion} from 'motion/react';
import {ChevronLeft, ChevronRight, Expand, X} from 'lucide-react';
import {CINEMA_LOOKBOOK, type CinemaLookbookItem} from '../data/gymData';
import {
  AnimatedHeading,
  ArchitecturalRule,
  ClipRevealFrame,
  ParallaxImageFrame,
  ParallaxLayer,
  RevealLine,
  ScrollFadeUp,
} from './CinematicEffects';
import {ResilientImage} from './ResilientImage';

export function CinemaLookbookSection() {
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIdx(null);
      if (e.key === 'ArrowRight') {
        setLightboxIdx((prev) => (prev === null ? 0 : (prev + 1) % CINEMA_LOOKBOOK.length));
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIdx((prev) =>
          prev === null ? 0 : (prev - 1 + CINEMA_LOOKBOOK.length) % CINEMA_LOOKBOOK.length
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIdx]);

  const activePhoto: CinemaLookbookItem | null =
    lightboxIdx !== null ? CINEMA_LOOKBOOK[lightboxIdx] : null;

  return (
    <section
      id="lookbook"
      aria-label="MAX FITNESS HIRIYUR Photo Gallery"
      className="relative bg-[#0C0C0F] py-16 md:py-24 border-b border-white/[0.08] overflow-hidden"
    >
      <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8">
        {/* Heading with IntersectionObserver Fade-In-Up */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
          <AnimatedHeading className="max-w-2xl">
            <p className="font-mono-tabular text-xs font-medium tracking-[0.14em] text-[#A1A1AA]">
              <span className="text-[#FF4500]">Inside MAX FITNESS HIRIYUR</span> · Real Floor &amp; Proof
            </p>
            <h2 className="mt-3 font-display text-3xl sm:text-5xl font-bold tracking-tight leading-[1.06] text-white [text-wrap:balance]">
              <RevealLine>Real weights, clean floor,</RevealLine>
              <RevealLine delay={0.08} className="text-[#A1A1AA]">
                verified Hiriyur culture.
              </RevealLine>
            </h2>
          </AnimatedHeading>
          <ScrollFadeUp delay={0.14} yOffset={24}>
            <p className="text-sm text-[#A1A1AA] max-w-sm leading-relaxed">
              Tap or click any MAX FITNESS HIRIYUR photo to inspect full screen. Swipe cleanly on
              mobile.
            </p>
          </ScrollFadeUp>
        </div>

        <ArchitecturalRule className="mt-8" />

        {/* Desktop Asymmetric Vertical-Parallax Editorial Grid (lg+) displaying all 4 authentic photos */}
        <div className="hidden lg:grid mt-10 grid-cols-12 gap-6 items-start">
          {/* Left Column (7 cols): Main Floor Wide + Exterior Building Front */}
          <ParallaxLayer offset={22} className="col-span-7 space-y-6">
            {[CINEMA_LOOKBOOK[0], CINEMA_LOOKBOOK[2]].filter(Boolean).map((shot, sIdx) => {
              const idx = CINEMA_LOOKBOOK.findIndex((i) => i.id === shot.id);
              const isContain = Boolean(shot.contain);
              return (
                <ScrollFadeUp key={shot.id} delay={sIdx * 0.12} yOffset={36}>
                  <ClipRevealFrame delay={sIdx * 0.08}>
                  <motion.button
                    type="button"
                    data-cursor="OPEN"
                    data-gloss="true"
                    whileHover={{y: -4}}
                    whileTap={{scale: 0.985}}
                    transition={{type: 'spring', stiffness: 320, damping: 24}}
                    onClick={() => setLightboxIdx(idx)}
                    className="gloss-interactive group relative block w-full text-left rounded-2xl overflow-hidden border border-white/[0.1] bg-[#121215] cursor-pointer"
                  >
                    <ParallaxImageFrame intensity={isContain ? 4 : 8} className={shot.aspectClass}>
                      <ResilientImage
                        src={shot.image}
                        alt={shot.imageAlt}
                        loading="lazy"
                        className={`w-full h-full ${
                          isContain ? 'object-contain bg-[#0A0A0C]' : 'object-cover'
                        } ${shot.objectPosition ?? 'object-center'} transition-transform duration-700 ease-out group-hover:scale-[1.03]`}
                      />
                    </ParallaxImageFrame>

                    {!isContain && (
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0C]/92 via-[#0A0A0C]/15 to-transparent pointer-events-none" />
                    )}

                    <div className="liquid-glass-bar absolute top-4 right-4 z-10 w-9 h-9 rounded-full border border-white/20 flex items-center justify-center text-white/90 group-hover:bg-[#FF4500] group-hover:border-[#FF4500] transition-colors">
                      <Expand className="w-4 h-4" />
                    </div>

                    <div
                      className={
                        isContain
                          ? 'p-5 sm:p-6 bg-[#121215] border-t border-white/[0.08]'
                          : 'absolute bottom-0 inset-x-0 p-6 z-10'
                      }
                    >
                      <div className="flex items-center gap-2 font-mono-tabular text-[11px] text-[#A1A1AA]">
                        <span className="text-[#FF4500] font-semibold">{shot.frame}</span>
                        <span>·</span>
                        <span>{shot.zone}</span>
                      </div>
                      <h3 className="mt-1 font-display text-2xl font-bold tracking-tight text-white">
                        {shot.title}
                      </h3>
                      <p className="mt-1 text-xs text-[#D4D4D8] max-w-md">{shot.caption}</p>
                    </div>
                  </motion.button>
                  </ClipRevealFrame>
                </ScrollFadeUp>
              );
            })}
          </ParallaxLayer>

          {/* Right Column (5 cols): Dumbbell & Plate Rack + Verified Google Review Proof */}
          <ParallaxLayer offset={-22} className="col-span-5 space-y-6">
            {[CINEMA_LOOKBOOK[1], CINEMA_LOOKBOOK[3]].filter(Boolean).map((shot, sIdx) => {
              const idx = CINEMA_LOOKBOOK.findIndex((i) => i.id === shot.id);
              const isContain = Boolean(shot.contain);
              return (
                <ScrollFadeUp key={shot.id} delay={0.08 + sIdx * 0.12} yOffset={36}>
                  <ClipRevealFrame delay={sIdx * 0.08}>
                  <motion.button
                    type="button"
                    data-cursor="OPEN"
                    data-gloss="true"
                    whileHover={{y: -4}}
                    whileTap={{scale: 0.985}}
                    transition={{type: 'spring', stiffness: 320, damping: 24}}
                    onClick={() => setLightboxIdx(idx)}
                    className="gloss-interactive group relative block w-full text-left rounded-2xl overflow-hidden border border-white/[0.1] bg-[#121215] cursor-pointer"
                  >
                    <ParallaxImageFrame intensity={isContain ? 3 : 8} className={shot.aspectClass}>
                      <ResilientImage
                        src={shot.image}
                        alt={shot.imageAlt}
                        loading="lazy"
                        className={`w-full h-full ${
                          isContain ? 'object-contain bg-[#0A0A0C]' : 'object-cover'
                        } ${shot.objectPosition ?? 'object-center'} transition-transform duration-700 ease-out group-hover:scale-[1.03]`}
                      />
                    </ParallaxImageFrame>

                    {!isContain && (
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0C]/92 via-[#0A0A0C]/15 to-transparent pointer-events-none" />
                    )}

                    <div className="liquid-glass-bar absolute top-4 right-4 z-10 w-9 h-9 rounded-full border border-white/20 flex items-center justify-center text-white/90 group-hover:bg-[#FF4500] group-hover:border-[#FF4500] transition-colors">
                      <Expand className="w-4 h-4" />
                    </div>

                    <div
                      className={
                        isContain
                          ? 'p-5 bg-[#121215] border-t border-white/[0.08]'
                          : 'absolute bottom-0 inset-x-0 p-5 z-10'
                      }
                    >
                      <div className="flex items-center gap-2 font-mono-tabular text-[11px] text-[#A1A1AA]">
                        <span className="text-[#FF4500] font-semibold">{shot.frame}</span>
                        <span>·</span>
                        <span>{shot.zone}</span>
                      </div>
                      <h3 className="mt-1 font-display text-xl font-bold tracking-tight text-white">
                        {shot.title}
                      </h3>
                      {isContain && (
                        <p className="mt-1 text-xs text-[#D4D4D8]">{shot.caption}</p>
                      )}
                    </div>
                  </motion.button>
                  </ClipRevealFrame>
                </ScrollFadeUp>
              );
            })}
          </ParallaxLayer>
        </div>

        {/* Mobile & Tablet Touch-Friendly Swipe Cinema Reel (< lg) */}
        <ScrollFadeUp delay={0.08} yOffset={32} className="lg:hidden mt-8">
          <div className="flex gap-4 overflow-x-auto snap-x snap-mandatory pb-4 -mx-4 px-4 no-scrollbar">
            {CINEMA_LOOKBOOK.map((shot, idx) => {
              const isContain = Boolean(shot.contain);
              return (
                <motion.button
                  key={shot.id}
                  type="button"
                  data-gloss="true"
                  whileTap={{scale: 0.97}}
                  onClick={() => setLightboxIdx(idx)}
                  className="gloss-interactive snap-center shrink-0 w-[84vw] sm:w-[62vw] text-left rounded-2xl overflow-hidden border border-white/[0.12] bg-[#121215] relative"
                >
                  <div className="aspect-[4/3.4] relative overflow-hidden bg-[#0A0A0C]">
                    <ResilientImage
                      src={shot.image}
                      alt={shot.imageAlt}
                      loading="lazy"
                      className={`w-full h-full ${isContain ? 'object-contain' : 'object-cover'} ${shot.objectPosition ?? 'object-center'}`}
                    />
                    {!isContain && (
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0C]/92 via-[#0A0A0C]/20 to-transparent" />
                    )}
                    <div className="absolute top-3.5 right-3.5 w-8 h-8 rounded-full bg-[#0A0A0C]/70 backdrop-blur-md border border-white/15 flex items-center justify-center text-white">
                      <Expand className="w-3.5 h-3.5" />
                    </div>
                  </div>
                  <div className="p-4">
                    <div className="flex items-center gap-2 font-mono-tabular text-[11px] text-[#A1A1AA]">
                      <span className="text-[#FF4500] font-semibold">{shot.frame}</span>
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
          <p className="mt-1 font-mono-tabular text-[11px] text-[#71717A] text-center">
            Swipe left / right · Tap any shot to view full screen
          </p>
        </ScrollFadeUp>
      </div>

      {/* Glossy Fullscreen Cinema Lightbox */}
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
            className="fixed inset-0 z-[85] bg-[#0A0A0C]/92 backdrop-blur-xl flex flex-col items-center justify-center p-4 sm:p-8"
            onClick={() => setLightboxIdx(null)}
          >
            <motion.div
              initial={{opacity: 0, scale: 0.94, y: 18}}
              animate={{opacity: 1, scale: 1, y: 0}}
              exit={{opacity: 0, scale: 0.94, y: 12}}
              transition={{type: 'spring', stiffness: 280, damping: 26}}
              onClick={(e) => e.stopPropagation()}
              className="liquid-glass relative w-full max-w-5xl rounded-2xl overflow-hidden border border-white/20"
            >
              {/* Top Lightbox Header */}
              <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/[0.08] bg-[#0E0E11]/90">
                <div className="font-mono-tabular text-xs text-[#A1A1AA]">
                  <span className="text-[#FF4500] font-semibold">{activePhoto.frame}</span>
                  <span className="mx-2 text-white/25">·</span>
                  <span className="text-white">{activePhoto.title}</span>
                </div>
                <button
                  type="button"
                  data-cursor="CLOSE"
                  onClick={() => setLightboxIdx(null)}
                  aria-label="Close photo viewer"
                  className="w-9 h-9 rounded-full bg-white/[0.06] hover:bg-white/15 text-white flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Photo Stage */}
              <div className="relative bg-[#0A0A0C] max-h-[68vh] flex items-center justify-center overflow-hidden">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activePhoto.id}
                    initial={{opacity: 0, scale: 1.04}}
                    animate={{opacity: 1, scale: 1}}
                    exit={{opacity: 0, scale: 0.97}}
                    transition={{duration: 0.34, ease: [0.16, 1, 0.3, 1]}}
                    className="w-full flex items-center justify-center"
                  >
                    <ResilientImage
                      src={activePhoto.image}
                      alt={activePhoto.imageAlt}
                      loading="lazy"
                      className="w-full max-h-[68vh] object-contain"
                    />
                  </motion.div>
                </AnimatePresence>

                <button
                  type="button"
                  data-cursor="PREV"
                  onClick={() =>
                    setLightboxIdx(
                      (lightboxIdx - 1 + CINEMA_LOOKBOOK.length) % CINEMA_LOOKBOOK.length
                    )
                  }
                  aria-label="Previous photo"
                  className="btn-kinetic absolute left-3 sm:left-5 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-[#0A0A0C]/75 hover:bg-[#FF4500] border border-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>

                <button
                  type="button"
                  data-cursor="NEXT"
                  onClick={() => setLightboxIdx((lightboxIdx + 1) % CINEMA_LOOKBOOK.length)}
                  aria-label="Next photo"
                  className="btn-kinetic absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-[#0A0A0C]/75 hover:bg-[#FF4500] border border-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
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
