import {motion} from 'motion/react';
import {ArrowUpRight} from 'lucide-react';
import {GYM_INFO, buildWhatsAppUrl} from '../data/gymData';
import {BrandLogo} from './BrandLogo';
import {
  ArchitecturalRule,
  ParallaxLayer,
  ParallaxText,
  STAGGER_VIEWPORT,
  ScrollCinemaStage,
  ScrollFadeUp,
  SectionFlowingLines,
  SectionReveal,
  staggerContainerVariants,
  staggerFadeUpVariants,
  useIntersectionObserver,
} from './CinematicEffects';

export function Footer() {
  const {ref: footerRef, isInView: isFooterNearView} = useIntersectionObserver<HTMLElement>({
    threshold: 0.01,
    rootMargin: '160px 0px',
    once: false,
    respectReducedMotion: false,
  });

  return (
    <footer
      ref={footerRef}
      className={`section-contain relative z-10 bg-[#0A0A0C] pt-12 pb-28 md:pb-28 overflow-hidden ${
        isFooterNearView ? '' : 'offscreen-paused'
      }`}
    >
      <SectionFlowingLines variant="warm" watermark="MAX FITNESS" className="opacity-70" />
      <SectionReveal className="relative z-10 mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8">
        <ArchitecturalRule className="mb-10" />
        <ScrollCinemaStage>
          <motion.div
            variants={staggerContainerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={STAGGER_VIEWPORT}
            className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-white/[0.08]"
          >
          {/* Brand Summary */}
          <ParallaxLayer offset={44} surfX={20} className="md:col-span-5">
            <motion.div variants={staggerFadeUpVariants}>
              <a
                href="#top"
                aria-label="MAX FITNESS HIRIYUR home"
                className="inline-flex items-center"
              >
                <BrandLogo size="footer" animated={false} />
              </a>
              <p className="mt-3 text-sm leading-relaxed text-[#A1A1AA] max-w-sm">
                {GYM_INFO.tagline} Rated{' '}
                <span className="text-white font-medium">
                  {GYM_INFO.rating} <span className="text-[#FACC15]">★</span>
                </span>{' '}
                on Google in Hiriyur, Karnataka.
              </p>
              <p className="mt-3 font-mono-tabular text-xs text-[#71717A]">
                Mon–Sat: 5 AM–9 PM · Sun Closed
              </p>
            </motion.div>
          </ParallaxLayer>

          {/* Navigation Mirror */}
          <ParallaxLayer offset={-40} surfX={0} className="md:col-span-3">
            <motion.div variants={staggerFadeUpVariants}>
              <p className="animate-text-kicker font-mono-tabular text-xs text-[#71717A]">Navigate</p>
              <ul className="mt-4 space-y-2.5 text-sm text-[#A1A1AA]">
                <li>
                  <a
                    href="#membership"
                    className="inline-block hover:text-white hover:translate-x-1 transition-all duration-200"
                  >
                    Membership Plans
                  </a>
                </li>
                <li>
                  <a
                    href="#facility"
                    className="inline-block hover:text-white hover:translate-x-1 transition-all duration-200"
                  >
                    The Facility
                  </a>
                </li>
                <li>
                  <a
                    href="#training"
                    className="inline-block hover:text-white hover:translate-x-1 transition-all duration-200"
                  >
                    Training Disciplines
                  </a>
                </li>
                <li>
                  <a
                    href="#planner"
                    className="inline-block hover:text-white hover:translate-x-1 transition-all duration-200"
                  >
                    BMI &amp; Calorie Planner
                  </a>
                </li>
                <li>
                  <a
                    href="#nutrition"
                    className="inline-block hover:text-white hover:translate-x-1 transition-all duration-200"
                  >
                    Diet Plan &amp; Nutrition
                  </a>
                </li>
                <li>
                  <a
                    href="#stories"
                    className="inline-block hover:text-white hover:translate-x-1 transition-all duration-200"
                  >
                    Google Maps Reviews &amp; Offer
                  </a>
                </li>
                <li>
                  <a
                    href="#location"
                    className="inline-block hover:text-white hover:translate-x-1 transition-all duration-200"
                  >
                    Hours &amp; Location
                  </a>
                </li>
              </ul>
            </motion.div>
          </ParallaxLayer>

          {/* Contact & Location */}
          <ParallaxLayer offset={44} surfX={-20} className="md:col-span-4">
            <motion.div variants={staggerFadeUpVariants}>
              <p className="animate-text-kicker font-mono-tabular text-xs text-[#71717A]">Hiriyur Club · Coach {GYM_INFO.coachName}</p>
              <p className="mt-4 text-sm leading-relaxed text-[#D4D4D8]">{GYM_INFO.addressFull}</p>
              <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 font-mono-tabular text-xs">
                <a
                  href={GYM_INFO.telHref}
                  className="text-white hover:text-[#E50914] transition-colors"
                >
                  {GYM_INFO.phoneDisplay}
                </a>
                <a
                  href={buildWhatsAppUrl(
                    'Hi MAX FITNESS HIRIYUR, I have an enquiry about joining on Sri Shyla Road, near Jain Temple Road, Hiriyur.'
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-1 text-[#22C55E] hover:text-white transition-colors"
                >
                  <span>WhatsApp</span>
                  <ArrowUpRight className="w-3 h-3 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>
                <a
                  href={GYM_INFO.googleMapsShareUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-1 text-[#38BDF8] hover:text-white transition-colors"
                >
                  <span>Google Maps</span>
                  <ArrowUpRight className="w-3 h-3 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>
              </div>
            </motion.div>
          </ParallaxLayer>
        </motion.div>
        </ScrollCinemaStage>

        <ScrollFadeUp delay={0.14} yOffset={16}>
          <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#71717A]">
            <ParallaxText speed="split-top" as="span">
              <p>
                © {new Date().getFullYear()}{' '}
                <span className="text-[#E50914] font-semibold">MAX</span>{' '}
                <span className="text-white font-semibold">FITNESS</span> HIRIYUR. All rights
                reserved.
              </p>
            </ParallaxText>
            <ParallaxText speed="split-bottom" as="span">
              <p className="font-mono-tabular">Sri Shyla Road · Hiriyur, Karnataka 577598</p>
            </ParallaxText>
          </div>
        </ScrollFadeUp>
      </SectionReveal>
    </footer>
  );
}
