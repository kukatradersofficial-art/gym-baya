import {useCallback, useState} from 'react';
import {motion} from 'motion/react';
import {Check, Clock, Compass, Copy, ExternalLink, MapPin, Phone} from 'lucide-react';
import {GYM_INFO, WEEKLY_SCHEDULE, type LiveGymStatus} from '../data/gymData';
import {
  AnimatedHeading,
  ArchitecturalRule,
  ParallaxLayer,
  ParallaxText,
  RevealLine,
  STAGGER_EASE,
  ScrollCinemaStage,
  SectionFlowingLines,
  SectionReveal,
  useIntersectionObserver,
} from './CinematicEffects';

interface LocationSectionProps {
  liveStatus: LiveGymStatus;
}

export function LocationSection({liveStatus}: LocationSectionProps) {
  const [copied, setCopied] = useState(false);

  const {ref: sectionRef, isInView: isLocationNearView} = useIntersectionObserver<HTMLElement>({
    threshold: 0.01,
    rootMargin: '200px 0px',
    once: false,
    respectReducedMotion: false,
  });

  const {
    ref: sectionGridRef,
    isInView: gridInView,
  } = useIntersectionObserver<HTMLDivElement>({
    threshold: 0.06,
    rootMargin: '0px 0px -6% 0px',
    once: true,
  });
  const cardHiddenY = 18;

  const handleCopyAddress = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(GYM_INFO.addressFull);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = GYM_INFO.addressFull;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2200);
      } finally {
        document.body.removeChild(textarea);
      }
    }
  }, []);

  return (
    <section
      id="location"
      ref={sectionRef}
      className={`section-contain relative bg-[#0A0A0C] py-16 md:py-24 border-b border-white/[0.08] overflow-x-clip ${
        isLocationNearView ? '' : 'offscreen-paused'
      }`}
    >
      <SectionFlowingLines variant="cool" watermark="HIRIYUR" />
      <div
        aria-hidden="true"
        style={{
          background:
            'radial-gradient(circle, rgba(56, 189, 248, 0.085) 0%, rgba(56, 189, 248, 0.03) 42%, transparent 72%)',
        }}
        className="pointer-events-none absolute -top-32 right-[-12%] w-[560px] h-[560px] rounded-full"
      />

      <SectionReveal className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Heading powered by IntersectionObserver + Framer Motion + Floating Typography */}
        <AnimatedHeading className="max-w-2xl">
          <ParallaxText speed="kicker-up" as="span">
            <p className="animate-text-kicker font-mono-tabular text-xs font-medium tracking-[0.14em] text-[#A1A1AA]">
              <span className="text-[#E50914]">07.</span> Location &amp; Operating Hours
            </p>
          </ParallaxText>
          <h2 className="mt-3 font-display text-3xl sm:text-5xl font-bold tracking-tight leading-[1.06] text-white [text-wrap:balance]">
            <RevealLine>Find us in</RevealLine>
            <RevealLine delay={0.08} className="text-[#A1A1AA]">
              Hiriyur, Karnataka.
            </RevealLine>
          </h2>
        </AnimatedHeading>

        <ArchitecturalRule className="mt-8" />

        {/* Two-Column Liquid Glass Split with 3D Scroll Cinema Stage */}
        <ScrollCinemaStage className="mt-10">
          <div
            ref={sectionGridRef}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch"
          >
          {/* Left 5 Columns: Address & Direct Contact Actions */}
          <ParallaxLayer offset={64} surfX={22} className="lg:col-span-5">
            <motion.div
              initial={{opacity: 0, y: cardHiddenY, scale: 0.988}}
              animate={
                gridInView
                  ? {opacity: 1, y: 0, scale: 1}
                  : {opacity: 0, y: cardHiddenY, scale: 0.988}
              }
              whileHover={{y: -4, scale: 1.008}}
              transition={{
                duration: 0.95,
                ease: STAGGER_EASE,
                y: {type: 'spring', stiffness: 190, damping: 24},
                scale: {type: 'spring', stiffness: 190, damping: 24},
              }}
              className="group liquid-glass liquid-glass-sheen animate-float-a hover-float-pause h-full flex flex-col justify-between rounded-2xl border border-white/[0.14] hover:border-[#38BDF8]/55 hover:shadow-[0_28px_68px_-20px_rgba(56,189,248,0.26)] p-6 sm:p-8 overflow-hidden transition-[border-color,box-shadow] duration-400"
            >
              <div>
                <div className="flex items-center justify-between gap-2 pb-4 border-b border-white/[0.09]">
                  <span className="inline-flex items-center gap-2 font-mono-tabular text-xs text-[#A1A1AA]">
                    <MapPin className="w-3.5 h-3.5 text-[#38BDF8] transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:scale-110" />
                    <span>Club Address</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-mono-tabular text-[11px] text-[#22C55E]">
                    <Compass className="w-3.5 h-3.5 transition-transform duration-500 group-hover:rotate-45" />
                    <span>577598</span>
                  </span>
                </div>

                <ParallaxText speed="split-top">
                  <h3 className="mt-5 font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
                    <span className="text-[#E50914]">MAX</span>{' '}
                    <span className="text-white">FITNESS</span>{' '}
                    <span className="text-white/90">HIRIYUR</span>
                  </h3>
                </ParallaxText>

                <ParallaxText speed="split-bottom">
                  <address className="mt-3 not-italic text-base sm:text-lg leading-relaxed text-[#E4E4E7]">
                    {GYM_INFO.addressShort}
                    <br />
                    <span className="text-[#A1A1AA]">{GYM_INFO.addressCity}</span>
                  </address>
                </ParallaxText>

                <p className="mt-4 text-xs sm:text-sm leading-relaxed text-[#A1A1AA]">
                  Visit Coach {GYM_INFO.coachName} directly on Sri Shyla Road near Jain Temple Road
                  or tap Directions below to launch navigation in Google Maps.
                </p>
              </div>

              {/* Liquid Glass Tactile Utility Actions */}
              <div className="mt-7 pt-6 border-t border-white/[0.09] flex flex-wrap gap-2.5">
                <motion.button
                  type="button"
                  data-cursor="COPY"
                  initial={{opacity: 0, y: 12}}
                  animate={gridInView ? {opacity: 1, y: 0} : {opacity: 0, y: 12}}
                  transition={{duration: 0.45, delay: 0.18, ease: STAGGER_EASE}}
                  whileHover={{y: -2}}
                  whileTap={{scale: 0.95}}
                  onClick={handleCopyAddress}
                  className="liquid-glass-bar gloss-interactive inline-flex items-center gap-2 min-h-[42px] px-4 py-2 rounded-full border border-white/20 hover:border-white/45 text-xs font-medium text-white transition-colors cursor-pointer whitespace-nowrap"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#22C55E]" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-[#A1A1AA]" />
                      <span>Copy Address</span>
                    </>
                  )}
                </motion.button>

                <motion.a
                  href={GYM_INFO.telHref}
                  data-cursor="CALL"
                  initial={{opacity: 0, y: 12}}
                  animate={gridInView ? {opacity: 1, y: 0} : {opacity: 0, y: 12}}
                  transition={{duration: 0.45, delay: 0.24, ease: STAGGER_EASE}}
                  whileHover={{y: -2}}
                  whileTap={{scale: 0.95}}
                  className="liquid-glass-bar gloss-interactive inline-flex items-center gap-2 min-h-[42px] px-4 py-2 rounded-full border border-white/20 hover:border-white/45 text-xs font-mono-tabular font-medium text-white transition-colors whitespace-nowrap"
                >
                  <Phone className="w-3.5 h-3.5 text-[#A1A1AA]" />
                  <span>{GYM_INFO.phoneDisplay}</span>
                </motion.a>

                <motion.a
                  href={GYM_INFO.googleMapsShareUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor="MAP"
                  initial={{opacity: 0, y: 12}}
                  animate={gridInView ? {opacity: 1, y: 0} : {opacity: 0, y: 12}}
                  transition={{duration: 0.45, delay: 0.3, ease: STAGGER_EASE}}
                  whileHover={{y: -2, scale: 1.03}}
                  whileTap={{scale: 0.95}}
                  className="group/dir btn-kinetic inline-flex items-center gap-2 min-h-[42px] px-5 py-2 rounded-full bg-[#0284C7] hover:bg-[#0369A1] hover:shadow-[0_10px_24px_-8px_rgba(2,132,199,0.65)] text-xs font-semibold text-white transition-all duration-200 whitespace-nowrap"
                >
                  <span>Directions</span>
                  <ExternalLink className="w-3.5 h-3.5 transition-transform duration-200 group-hover/dir:translate-x-0.5 group-hover/dir:-translate-y-0.5" />
                </motion.a>
              </div>
            </motion.div>
          </ParallaxLayer>

          {/* Right 7 Columns: Monday–Sunday IST Operating Hours (Timing) */}
          <ParallaxLayer offset={-62} surfX={-22} className="lg:col-span-7">
            <motion.div
              id="schedule"
              initial={{opacity: 0, y: cardHiddenY, scale: 0.988}}
              animate={
                gridInView
                  ? {opacity: 1, y: 0, scale: 1}
                  : {opacity: 0, y: cardHiddenY, scale: 0.988}
              }
              whileHover={{y: -4, scale: 1.008}}
              transition={{
                duration: 0.95,
                delay: 0.08,
                ease: STAGGER_EASE,
                y: {type: 'spring', stiffness: 190, damping: 24},
                scale: {type: 'spring', stiffness: 190, damping: 24},
              }}
              className="group liquid-glass liquid-glass-sheen animate-float-b hover-float-pause scroll-mt-24 h-full flex flex-col justify-between rounded-2xl border border-white/[0.14] hover:border-[#F59E0B]/55 hover:shadow-[0_28px_68px_-20px_rgba(245,158,11,0.24)] p-6 sm:p-8 overflow-hidden transition-[border-color,box-shadow] duration-400"
            >
              <div>
                <motion.div
                  initial={{opacity: 0, y: 10}}
                  animate={gridInView ? {opacity: 1, y: 0} : {opacity: 0, y: 10}}
                  transition={{duration: 0.5, delay: 0.16, ease: STAGGER_EASE}}
                  className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-white/[0.09]"
                >
                  <span className="inline-flex items-center gap-2 font-mono-tabular text-xs text-[#A1A1AA]">
                    <Clock className="w-3.5 h-3.5 text-[#F59E0B] transition-transform duration-300 group-hover:rotate-12" />
                    <span>Operating Hours (IST)</span>
                  </span>
                  <span
                    className={`font-mono-tabular text-xs font-medium ${
                      liveStatus.isOpen ? 'text-[#22C55E]' : 'text-[#A1A1AA]'
                    }`}
                  >
                    {liveStatus.statusText}
                  </span>
                </motion.div>

                <dl className="mt-3 divide-y divide-white/[0.08] border-b border-white/[0.08]">
                  {WEEKLY_SCHEDULE.map((row, rIdx) => {
                    const isToday = row.dayOfWeek === liveStatus.todayDayOfWeek;
                    return (
                      <motion.div
                        key={row.day}
                        initial={{opacity: 0, y: 8}}
                        animate={gridInView ? {opacity: 1, y: 0} : {opacity: 0, y: 8}}
                        transition={{
                          delay: 0.16 + rIdx * 0.05,
                          duration: 0.65,
                          ease: STAGGER_EASE,
                        }}
                        whileHover={{x: 2}}
                        className={`px-3.5 py-3 flex items-center justify-between gap-4 text-sm transition-colors hover:bg-white/[0.04] ${
                          isToday ? 'bg-white/[0.07] text-white font-medium' : 'text-[#A1A1AA]'
                        }`}
                      >
                        <dt className="flex items-center gap-2">
                          <span>{row.day}</span>
                          {isToday && (
                            <span className="font-mono-tabular text-[11px] text-[#38BDF8] font-semibold">
                              Today
                            </span>
                          )}
                        </dt>
                        <dd
                          className={`font-mono-tabular text-xs sm:text-sm text-right ${
                            row.isRecoveryDay
                              ? 'text-[#F87171]'
                              : isToday
                                ? 'text-white'
                                : 'text-[#D4D4D8]'
                          }`}
                        >
                          {row.hoursLabel}
                        </dd>
                      </motion.div>
                    );
                  })}
                </dl>
              </div>

              <motion.p
                initial={{opacity: 0}}
                animate={gridInView ? {opacity: 1} : {opacity: 0}}
                transition={{duration: 0.6, delay: 0.55}}
                className="mt-5 text-xs text-[#71717A] leading-relaxed"
              >
                Sunday is observed as our club-wide Recovery Day for equipment calibration and
                structured rest.
              </motion.p>
            </motion.div>
          </ParallaxLayer>
          </div>
        </ScrollCinemaStage>
      </SectionReveal>
    </section>
  );
}
