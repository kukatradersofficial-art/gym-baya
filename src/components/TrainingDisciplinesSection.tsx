import {useState} from 'react';
import {AnimatePresence, motion} from 'motion/react';
import {ArrowUpRight, ChevronDown} from 'lucide-react';
import {TRAINING_PROGRAMS, buildWhatsAppUrl} from '../data/gymData';
import {
  AnimatedHeading,
  ArchitecturalRule,
  ParallaxImageFrame,
  ParallaxLayer,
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

const DISCIPLINE_ACCENTS: Record<string, {text: string; bar: string}> = {
  'strength-training': {text: 'text-[#E50914]', bar: 'bg-[#E50914]'},
  'cardio-fat-loss': {text: 'text-[#FF2E3B]', bar: 'bg-[#FF2E3B]'},
  'personal-training': {text: 'text-[#E50914]', bar: 'bg-[#E50914]'},
  'diet-and-nutrition': {text: 'text-[#FF2E3B]', bar: 'bg-[#FF2E3B]'},
};

export function TrainingDisciplinesSection() {
  const isDesktop = useIsDesktopViewport();
  const {ref: sectionRef, isInView: isTrainingNearView} = useIntersectionObserver<HTMLElement>({
    threshold: 0.01,
    rootMargin: '200px 0px',
    once: false,
    respectReducedMotion: false,
  });
  const [activeId, setActiveId] = useState<string>(TRAINING_PROGRAMS[0].id);

  const sectionHeader = (
    <>
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
        <AnimatedHeading className="max-w-2xl">
          <ParallaxText speed="kicker-up" as="span">
            <p className="animate-text-kicker font-mono-tabular text-xs font-medium tracking-[0.14em] text-[#A1A1AA]">
              <span className="text-[#E50914]">03.</span> Training Disciplines
            </p>
          </ParallaxText>
          <h2 className="mt-3 font-display text-3xl sm:text-5xl font-bold tracking-tight leading-[1.06] text-white [text-wrap:balance]">
            <RevealLine>Four disciplines built</RevealLine>
            <RevealLine delay={0.08} className="text-[#A1A1AA]">
              for measurable output.
            </RevealLine>
          </h2>
        </AnimatedHeading>
        <ScrollSlideIn direction="right" delay={0.14}>
          <ParallaxText speed="split-bottom" withFade>
            <p className="animate-text-float-rev text-sm text-[#A1A1AA] max-w-sm leading-relaxed">
              Select any training track to inspect its intensity profile, weekly split, and direct
              WhatsApp coaching enquiry.
            </p>
          </ParallaxText>
        </ScrollSlideIn>
      </div>
      <ArchitecturalRule className="mt-7" />
    </>
  );

  return (
    <section
      id="training"
      ref={sectionRef}
      className={`section-contain-sticky relative bg-[#0E0E11] py-16 md:py-0 border-b border-white/[0.08] overflow-x-clip ${
        isTrainingNearView ? '' : 'offscreen-paused'
      }`}
    >
      <SectionFlowingLines variant="warm" watermark="DISCIPLINES" />

      {/* Tablet & Desktop Sticky Left-to-Right Horizontal Scroll Storytelling Stage (md+) */}
      {isDesktop ? (
      <div className="relative z-10">
        <StickyHorizontalStage
          direction="ltr"
          header={sectionHeader}
          bgStatement="STRENGTH · CARDIO · PERSONAL COACHING"
          trackHeightClass="h-[250vh]"
          railGapClass="gap-5 lg:gap-6"
          progressLabel="← Scroll to glide disciplines · 01 — 04"
        >
          {TRAINING_PROGRAMS.map((program, bIdx) => {
            const isActive = program.id === activeId;
            const accent = DISCIPLINE_ACCENTS[program.id] ?? DISCIPLINE_ACCENTS['strength-training'];
            const floatClass =
              bIdx % 3 === 0
                ? 'animate-float-a'
                : bIdx % 3 === 1
                  ? 'animate-float-b'
                  : 'animate-float-c';
            return (
              <motion.div
                key={program.id}
                data-cursor="FOCUS"
                data-gloss="true"
                onMouseEnter={() => setActiveId(program.id)}
                onClick={() => setActiveId(program.id)}
                whileHover={{y: -5, scale: 1.01}}
                whileTap={{scale: 0.985}}
                transition={{type: 'spring', stiffness: 190, damping: 24}}
                className={`gloss-interactive ${floatClass} hover-float-pause group relative shrink-0 w-[410px] lg:w-[520px] xl:w-[580px] h-[440px] lg:h-[470px] xl:h-[490px] rounded-2xl overflow-hidden border cursor-pointer transition-[border-color,box-shadow] duration-350 ${
                  bIdx % 2 === 1 ? 'mt-5' : 'mb-5'
                } ${
                  isActive
                    ? 'border-[#E50914]/60 bg-[#0A0A0C] shadow-[0_28px_68px_-20px_rgba(229,9,20,0.34),0_20px_48px_-16px_rgba(0,0,0,0.9)]'
                    : 'border-white/[0.11] bg-[#121215] hover:border-[#E50914]/50'
                }`}
              >
                {/* Full-Bleed Authentic Gym Photography with Dual-Axis Zoom Parallax */}
                <ParallaxImageFrame intensity={16} axis="both" className="absolute inset-0 w-full h-full">
                  <ResilientImage
                    src={program.image}
                    alt={program.imageAlt}
                    loading="eager"
                    className={`w-full h-full object-cover ${
                      program.imagePosition ?? 'object-center'
                    } transition-all duration-700 ease-out ${
                      isActive
                        ? 'opacity-80 scale-[1.04]'
                        : 'opacity-58 group-hover:opacity-78 group-hover:scale-[1.05]'
                    }`}
                  />
                </ParallaxImageFrame>

                <div
                  className={`absolute inset-0 pointer-events-none transition-opacity duration-300 ${
                    isActive
                      ? 'bg-gradient-to-t from-[#0A0A0C] via-[#0A0A0C]/68 to-[#0A0A0C]/20'
                      : 'bg-gradient-to-t from-[#0A0A0C]/95 via-[#0A0A0C]/65 to-[#0A0A0C]/32'
                  }`}
                />

                {/* Top Number & Duration */}
                <div className="relative z-10 p-6 flex items-center justify-between">
                  <span
                    className={`font-mono-tabular text-sm font-semibold ${
                      isActive ? accent.text : 'text-[#D4D4D8]'
                    }`}
                  >
                    {program.number}.
                  </span>
                  <span className="font-mono-tabular text-xs text-[#D4D4D8]">
                    {program.sessionDuration}
                  </span>
                </div>

                {/* Full Storytelling Content */}
                <div className="absolute inset-x-0 bottom-0 z-10 p-6 xl:p-7">
                  <ParallaxText speed="split-top">
                    <p className={`font-mono-tabular text-xs font-medium ${accent.text}`}>
                      {program.subtitle}
                    </p>
                    <h3 className="mt-1 font-display text-3xl font-bold tracking-tight text-white">
                      {program.title}
                    </h3>
                  </ParallaxText>
                  <ParallaxText speed="split-bottom">
                    <p className="mt-2 max-w-lg text-sm leading-[1.62] text-[#D4D4D8] line-clamp-2">
                      {program.description}
                    </p>
                  </ParallaxText>

                  <div className="mt-4 pt-4 border-t border-white/12 grid grid-cols-3 gap-3">
                    <div>
                      <span className="block font-mono-tabular text-[11px] text-[#71717A]">
                        Focus
                      </span>
                      <span className="mt-1 block text-xs font-medium text-white">
                        {program.focus}
                      </span>
                    </div>
                    <div>
                      <span className="block font-mono-tabular text-[11px] text-[#71717A]">
                        Intensity
                      </span>
                      <div
                        className="mt-1.5 flex items-center gap-1"
                        aria-label={program.intensity}
                      >
                        {[1, 2, 3, 4, 5].map((bar) => (
                          <span
                            key={bar}
                            className={`h-1.5 w-4 rounded-full ${
                              bar <= program.intensityLevel ? accent.bar : 'bg-white/15'
                            }`}
                          />
                        ))}
                      </div>
                      <span className="mt-1 block font-mono-tabular text-[11px] text-[#D4D4D8]">
                        {program.intensity}
                      </span>
                    </div>
                    <div>
                      <span className="block font-mono-tabular text-[11px] text-[#71717A]">
                        Weekly Split
                      </span>
                      <span className="mt-1 block text-xs font-medium text-white">
                        {program.recommendedSplit}
                      </span>
                    </div>
                  </div>

                  <div className="mt-4">
                    <motion.a
                      href={buildWhatsAppUrl(program.whatsappMessage)}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-cursor="CHAT"
                      whileHover={{y: -1.5, scale: 1.015}}
                      whileTap={{scale: 0.97}}
                      transition={{type: 'spring', stiffness: 240, damping: 24}}
                      onClick={(e) => e.stopPropagation()}
                      className="group/cta btn-kinetic inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full bg-[#E50914] hover:bg-[#B80710] hover:shadow-[0_12px_28px_-8px_rgba(229,9,20,0.68)] text-white text-xs font-semibold tracking-[0.02em] transition-[background-color,box-shadow] duration-200 whitespace-nowrap"
                    >
                      <span>Start {program.shortTitle} on WhatsApp</span>
                      <ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover/cta:translate-x-0.5 group-hover/cta:-translate-y-0.5" />
                    </motion.a>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </StickyHorizontalStage>
      </div>
      ) : (
      /* Mobile Glossy Cinematic Accordion (< md) */
      <SectionReveal className="relative z-10 mx-auto max-w-[1360px] px-4 sm:px-6">
        {sectionHeader}

        <ScrollCinemaStage className="mt-8">
          <div className="space-y-3">
            {TRAINING_PROGRAMS.map((program, pIdx) => {
              const isActive = program.id === activeId;
              const accent =
                DISCIPLINE_ACCENTS[program.id] ?? DISCIPLINE_ACCENTS['strength-training'];
              return (
                <ParallaxLayer
                  key={program.id}
                  offset={pIdx % 2 === 0 ? 64 : -60}
                  surfX={pIdx % 2 === 0 ? 24 : -24}
                >
                  <ScrollFadeUp delay={pIdx * 0.08} yOffset={36}>
                  <div
                    className={`gloss-surface rounded-2xl border overflow-hidden transition-[border-color,box-shadow] duration-300 ${
                      isActive
                        ? 'border-[#E50914]/55 shadow-[0_18px_42px_-16px_rgba(229,9,20,0.3)]'
                        : 'border-white/[0.09]'
                    }`}
                  >
                    <motion.button
                      type="button"
                      data-gloss="true"
                      whileTap={{scale: 0.975}}
                      onClick={() => setActiveId(program.id)}
                      aria-expanded={isActive}
                      className="gloss-interactive w-full px-5 py-4 flex items-center justify-between gap-4 text-left cursor-pointer"
                    >
                      <div className="flex items-baseline gap-3 min-w-0">
                        <span
                          className={`font-mono-tabular text-sm ${
                            isActive ? `${accent.text} font-semibold` : 'text-[#71717A]'
                          }`}
                        >
                          {program.number}.
                        </span>
                        <div className="min-w-0">
                          <h3 className="font-display text-xl font-semibold tracking-tight text-white">
                            {program.title}
                          </h3>
                          <p className="text-xs text-[#A1A1AA] truncate">{program.subtitle}</p>
                        </div>
                      </div>
                      <motion.span
                        animate={{rotate: isActive ? 180 : 0}}
                        transition={{type: 'spring', stiffness: 280, damping: 22}}
                        className="shrink-0"
                      >
                        <ChevronDown
                          className={`w-5 h-5 transition-colors duration-200 ${
                            isActive ? accent.text : 'text-[#71717A]'
                          }`}
                        />
                      </motion.span>
                    </motion.button>

                    <AnimatePresence initial={false}>
                      {isActive && (
                        <motion.div
                          initial={{opacity: 0, height: 0}}
                          animate={{opacity: 1, height: 'auto'}}
                          exit={{opacity: 0, height: 0}}
                          transition={{duration: 0.3, ease: [0.22, 1, 0.36, 1]}}
                          className="overflow-hidden"
                        >
                          <div className="px-5 pb-5 space-y-4">
                            <motion.div
                              initial={{clipPath: 'inset(0% 0% 100% 0% round 12px)', scale: 1.06}}
                              animate={{clipPath: 'inset(0% 0% 0% 0% round 12px)', scale: 1}}
                              transition={{duration: 0.52, ease: [0.16, 1, 0.3, 1]}}
                              className="aspect-[16/10] rounded-xl overflow-hidden border border-white/10"
                            >
                              <ParallaxImageFrame intensity={16} axis="vertical" className="w-full h-full">
                                <ResilientImage
                                  src={program.image}
                                  alt={program.imageAlt}
                                  loading="eager"
                                  className={`w-full h-full object-cover ${
                                    program.imagePosition ?? 'object-center'
                                  }`}
                                />
                              </ParallaxImageFrame>
                            </motion.div>
                            <p className="text-sm leading-relaxed text-[#D4D4D8]">
                              {program.description}
                            </p>
                            <div className="grid grid-cols-2 gap-4 pt-3 border-t border-white/[0.08] text-xs">
                              <div>
                                <span className="block font-mono-tabular text-[11px] text-[#71717A]">
                                  Intensity
                                </span>
                                <div className="mt-1.5 flex items-center gap-1">
                                  {[1, 2, 3, 4, 5].map((bar) => (
                                    <motion.span
                                      key={bar}
                                      initial={{scaleX: 0}}
                                      animate={{scaleX: 1}}
                                      transition={{delay: 0.06 + bar * 0.035, duration: 0.22}}
                                      style={{transformOrigin: 'left'}}
                                      className={`h-1.5 w-4 rounded-full ${
                                        bar <= program.intensityLevel ? accent.bar : 'bg-white/15'
                                      }`}
                                    />
                                  ))}
                                </div>
                                <span className="mt-1 block font-mono-tabular text-[#D4D4D8]">
                                  {program.intensity}
                                </span>
                              </div>
                              <div>
                                <span className="block font-mono-tabular text-[11px] text-[#71717A]">
                                  Split
                                </span>
                                <span className="mt-1 block text-white">
                                  {program.recommendedSplit}
                                </span>
                              </div>
                            </div>
                            <motion.a
                              href={buildWhatsAppUrl(program.whatsappMessage)}
                              target="_blank"
                              rel="noopener noreferrer"
                              whileTap={{scale: 0.96}}
                              className="btn-kinetic w-full inline-flex items-center justify-center gap-2 min-h-[48px] rounded-full bg-[#E50914] hover:bg-[#B80710] text-white text-xs font-semibold transition-colors"
                            >
                              <span>Enquire on WhatsApp</span>
                              <ArrowUpRight className="w-4 h-4" />
                            </motion.a>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                  </ScrollFadeUp>
                </ParallaxLayer>
              );
            })}
          </div>
        </ScrollCinemaStage>
      </SectionReveal>
      )}
    </section>
  );
}
