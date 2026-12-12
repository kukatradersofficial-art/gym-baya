import {motion} from 'motion/react';
import {ArrowUpRight, MessageCircle} from 'lucide-react';
import {ASSETS, GYM_INFO, buildWhatsAppUrl} from '../data/gymData';
import {
  AnimatedHeading,
  ClipRevealFrame,
  ParallaxImageFrame,
  ParallaxLayer,
  ParallaxText,
  RevealLine,
  ScrollFadeUp,
  SectionFlowingLines,
  useIntersectionObserver,
} from './CinematicEffects';
import {Magnetic} from './Magnetic';
import {ResilientImage} from './ResilientImage';

interface FinalCtaSectionProps {
  onOpenTrialModal: () => void;
}

export function FinalCtaSection({onOpenTrialModal}: FinalCtaSectionProps) {
  const {ref: sectionRef, isInView: isFinalNearView} = useIntersectionObserver<HTMLElement>({
    threshold: 0.01,
    rootMargin: '200px 0px',
    once: false,
    respectReducedMotion: false,
  });

  return (
    <section
      ref={sectionRef}
      className={`section-contain relative py-16 md:py-22 bg-[#0E0E11] border-b border-white/[0.08] overflow-x-clip ${
        isFinalNearView ? '' : 'offscreen-paused'
      }`}
    >
      <SectionFlowingLines variant="warm" watermark="TRAIN FREE" />
      <div className="relative z-10 mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8">
        <ScrollFadeUp yOffset={36}>
          <ClipRevealFrame>
            <div className="liquid-glass liquid-glass-sheen relative rounded-2xl overflow-hidden border border-white/[0.15] min-h-[360px] flex items-center">
              {/* Scroll-Linked Vertical Parallax Cinema Shoot Backdrop */}
              <div className="absolute inset-0 z-0 pointer-events-none">
                <ParallaxImageFrame intensity={18} axis="both" className="w-full h-full">
                  <ResilientImage
                    src={ASSETS.strengthFloor}
                    alt="Strength machines and mirrored workout floor inside MAX FITNESS HIRIYUR"
                    loading="lazy"
                    className="w-full h-full object-cover opacity-50"
                  />
                </ParallaxImageFrame>
                <div className="absolute inset-0 bg-gradient-to-r from-[#0A0A0C]/95 via-[#0A0A0C]/76 to-[#0A0A0C]/48" />
              </div>

              {/* Opposing Vertical Parallax Closing Statement */}
              <div className="relative z-10 w-full p-8 sm:p-11 md:p-14 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
                <ParallaxLayer offset={46} surfX={14} className="max-w-2xl">
                  <AnimatedHeading>
                    <ParallaxText speed="kicker-up" as="span">
                      <p className="font-mono-tabular text-xs text-[#A1A1AA]">
                        Sri Shyla Road · Hiriyur, Karnataka 577598
                      </p>
                    </ParallaxText>
                    <h2 className="mt-3 font-display text-3xl sm:text-5xl font-bold tracking-tight leading-[1.05] text-white [text-wrap:balance]">
                      <RevealLine>Step onto the floor.</RevealLine>
                      <RevealLine delay={0.08} className="text-[#E50914]">
                        Train free for 3 days.
                      </RevealLine>
                    </h2>
                    <ParallaxText speed="split-bottom">
                      <p className="mt-4 text-sm sm:text-base text-[#D4D4D8] max-w-xl leading-relaxed">
                        Experience Hiriyur&apos;s 5.0-star strength, cardio, and nutrition club on Sri
                        Shyla Road, near Jain Temple Road with zero upfront commitment.
                      </p>
                    </ParallaxText>
                  </AnimatedHeading>
                </ParallaxLayer>

                <ParallaxLayer offset={-42} surfX={-14} className="shrink-0">
                  <ScrollFadeUp delay={0.16} yOffset={24} className="flex flex-wrap items-center gap-3 shrink-0">
                    <Magnetic>
                      <motion.button
                        type="button"
                        data-cursor="BOOK"
                        whileHover={{scale: 1.03}}
                        whileTap={{scale: 0.96}}
                        onClick={onOpenTrialModal}
                        className="btn-kinetic inline-flex items-center justify-center gap-2 min-h-[50px] px-7 py-3 rounded-full bg-[#E50914] hover:bg-[#B80710] hover:shadow-[0_14px_30px_-10px_rgba(229,9,20,0.68)] text-white text-sm font-semibold transition-[background-color,box-shadow] duration-200 cursor-pointer whitespace-nowrap"
                      >
                        <span>Claim 3-Day Free Pass</span>
                        <ArrowUpRight className="w-4 h-4" />
                      </motion.button>
                    </Magnetic>

                    <motion.a
                      href={buildWhatsAppUrl(
                        'Hi MAX FITNESS HIRIYUR, I would like to book my 3-Day Free Pass on Sri Shyla Road, Hiriyur.'
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-cursor="CHAT"
                      whileHover={{scale: 1.03}}
                      whileTap={{scale: 0.96}}
                      className="liquid-glass-bar gloss-interactive inline-flex items-center justify-center gap-2 min-h-[50px] px-6 py-3 rounded-full border border-white/25 hover:border-white/60 text-white text-sm font-medium transition-colors duration-150 whitespace-nowrap"
                    >
                      <MessageCircle className="w-4 h-4 text-[#E50914]" />
                      <span>WhatsApp {GYM_INFO.phoneDisplay}</span>
                    </motion.a>
                  </ScrollFadeUp>
                </ParallaxLayer>
              </div>
            </div>
          </ClipRevealFrame>
        </ScrollFadeUp>
      </div>
    </section>
  );
}
