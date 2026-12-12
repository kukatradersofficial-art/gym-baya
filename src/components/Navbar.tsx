import {useEffect, useState} from 'react';
import {AnimatePresence, motion} from 'motion/react';
import {ArrowUpRight, Menu, X} from 'lucide-react';
import {GYM_INFO, type LiveGymStatus} from '../data/gymData';
import {BrandLogo} from './BrandLogo';
import {useIsDesktopViewport} from './CinematicEffects';
import {subscribeScrollThreshold} from '../lib/scrollEngine';
import {Magnetic} from './Magnetic';

interface NavbarProps {
  liveStatus: LiveGymStatus;
  onOpenTrialModal: () => void;
}

const NAV_LINKS = [
  {label: 'Membership', href: '#membership'},
  {label: 'Training', href: '#training'},
  {label: 'Nutrition', href: '#nutrition'},
  {label: 'Schedule', href: '#schedule'},
  {label: 'Location', href: '#location'},
];

function OfficialInstagramGlyph({className = 'w-4 h-4'}: {className?: string}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect
        x="2.75"
        y="2.75"
        width="18.5"
        height="18.5"
        rx="5.25"
        stroke="currentColor"
        strokeWidth="2"
      />
      <circle cx="12" cy="12" r="4.25" stroke="currentColor" strokeWidth="2" />
      <circle cx="17.35" cy="6.65" r="1.25" fill="currentColor" />
    </svg>
  );
}

function InstagramCtaButton({variant = 'nav'}: {variant?: 'nav' | 'drawer'}) {
  const isDrawer = variant === 'drawer';

  return (
    <motion.a
      href={GYM_INFO.instagramUrl}
      target="_blank"
      rel="noopener noreferrer"
      data-cursor="INSTAGRAM"
      aria-label={`Follow on Instagram (${GYM_INFO.instagramHandle})`}
      initial={isDrawer ? undefined : {opacity: 0, y: -8, scale: 0.96}}
      animate={isDrawer ? undefined : {opacity: 1, y: 0, scale: 1}}
      whileHover={{y: -2, scale: 1.02}}
      whileTap={{scale: 0.97, y: 0}}
      transition={{
        opacity: {duration: 0.55, delay: 0.42, ease: [0.16, 1, 0.3, 1]},
        y: {type: 'spring', stiffness: 360, damping: 24},
        scale: {type: 'spring', stiffness: 380, damping: 24},
      }}
      className={`group relative overflow-hidden inline-flex items-center rounded-xl border border-white/[0.16] hover:border-[#E50914]/70 bg-gradient-to-b from-white/[0.08] via-[#151519]/90 to-[#0E0E12]/95 hover:from-white/[0.12] hover:via-[#1C1214]/95 hover:to-[#120D0E]/95 shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_10px_24px_-10px_rgba(0,0,0,0.75)] hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_14px_30px_-10px_rgba(229,9,20,0.42),0_8px_20px_-8px_rgba(229,9,20,0.28)] transition-[border-color,box-shadow,background] duration-300 whitespace-nowrap shrink-0 ${
        isDrawer
          ? 'w-full justify-between px-4 py-3 min-h-[54px]'
          : 'gap-2 sm:gap-2.5 md:gap-0 lg:gap-2.5 px-2.5 sm:px-3.5 md:px-2 lg:px-3.5 py-1.5 min-h-[40px] sm:min-h-[44px]'
      }`}
    >
      {/* Subtle diagonal glass sheen on hover */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-1/2 -translate-x-full -skew-x-[22deg] bg-gradient-to-r from-transparent via-white/[0.16] to-transparent opacity-0 transition-[transform,opacity] duration-700 ease-out group-hover:translate-x-[350%] group-hover:opacity-100"
      />

      {/* Refined top accent hairline */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-3 top-0 h-[1px] bg-gradient-to-r from-transparent via-[#E50914]/65 to-transparent opacity-60 group-hover:opacity-100 transition-opacity duration-300"
      />

      <span className="relative z-10 inline-flex items-center gap-2 sm:gap-2.5">
        {/* Official Instagram icon tile with refined gradient illumination on hover */}
        <span className="relative inline-flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-gradient-to-tr from-[#B80710]/28 via-[#E50914]/22 to-[#FF2E3B]/20 border border-white/[0.14] group-hover:border-white/35 transition-all duration-300 overflow-hidden shrink-0">
          <span
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-tr from-[#99060D] via-[#E50914] to-[#FF2E3B] opacity-0 group-hover:opacity-100 transition-opacity duration-300"
          />
          <OfficialInstagramGlyph className="relative z-10 w-4 h-4 text-white transition-transform duration-300 ease-out group-hover:scale-110 group-hover:-rotate-6" />
        </span>

        {/* Mobile (< sm): Compact stacked FOLLOW ON / INSTAGRAM so zero overflow at 375px */}
        {!isDrawer && (
          <span className="flex flex-col text-left leading-none sm:hidden">
            <span className="font-display text-[9px] font-bold tracking-[0.08em] uppercase text-white">
              FOLLOW ON
            </span>
            <span className="mt-0.5 font-display text-[9px] font-bold tracking-[0.08em] uppercase text-[#FF2E3B]">
              INSTAGRAM
            </span>
          </span>
        )}

        {/* Full stacked editorial typography (sm, lg+, and drawer) */}
        <span
          className={
            isDrawer
              ? 'flex flex-col text-left leading-none'
              : 'hidden sm:flex md:hidden lg:flex flex-col text-left leading-none'
          }
        >
          <span className="font-display text-[11px] font-bold tracking-[0.09em] uppercase text-white">
            FOLLOW ON INSTAGRAM
          </span>
          <span className="mt-0.5 font-mono-tabular text-[10px] font-medium tracking-[0.04em] text-[#A1A1AA] group-hover:text-white/90 transition-colors duration-200">
            {GYM_INFO.instagramHandle}
          </span>
        </span>
      </span>

      <ArrowUpRight
        className={`relative z-10 w-3.5 h-3.5 text-white/45 group-hover:text-white transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 shrink-0 ${
          isDrawer ? '' : 'hidden sm:inline-block md:hidden lg:inline-block'
        }`}
      />
    </motion.a>
  );
}

export function Navbar({liveStatus, onOpenTrialModal}: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeHref, setActiveHref] = useState<string>('');
  const isDesktop = useIsDesktopViewport();

  useEffect(() => {
    return subscribeScrollThreshold(24, setScrolled);
  }, []);

  useEffect(() => {
    if (!isDesktop || typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') {
      return;
    }
    const sectionIds = NAV_LINKS.map((l) => l.href.replace('#', ''));
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible?.target.id) {
          setActiveHref(`#${visible.target.id}`);
        }
      },
      {rootMargin: '-28% 0px -55% 0px', threshold: [0.05, 0.2, 0.5]}
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [isDesktop]);

  return (
    <motion.header
      initial={{y: -16, opacity: 0}}
      animate={{y: 0, opacity: 1}}
      transition={{duration: 0.55, delay: 0.25, ease: [0.16, 1, 0.3, 1]}}
      className={`fixed top-0 inset-x-0 z-40 transition-[background-color,border-color] duration-300 ${
        scrolled || mobileMenuOpen
          ? 'liquid-glass-bar border-b border-white/[0.12]'
          : 'bg-gradient-to-b from-[#0A0A0C]/85 to-transparent border-b border-transparent'
      }`}
    >
      <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8 h-14 md:h-[72px] flex items-center justify-between gap-4 xl:gap-8">
        {/* Zone 1: Clean wordmark with gym barbell smile below */}
        <motion.a
          href="#top"
          data-cursor="TOP"
          aria-label="MAX FITNESS HIRIYUR home"
          whileHover={{scale: 1.03}}
          whileTap={{scale: 0.96}}
          transition={{type: 'spring', stiffness: 400, damping: 24}}
          className="inline-flex items-center whitespace-nowrap shrink-0"
        >
          <BrandLogo size="nav" />
        </motion.a>

        {/* Zone 2: Single-line navigation links with gliding active section indicator */}
        <nav aria-label="Primary" className="hidden md:flex items-center gap-4 lg:gap-5 xl:gap-7">
          {NAV_LINKS.map((link) => {
            const isActive = activeHref === link.href;
            return (
              <motion.a
                key={link.label}
                href={link.href}
                data-cursor="GO"
                whileHover={{y: -1}}
                whileTap={{scale: 0.96}}
                transition={{type: 'spring', stiffness: 420, damping: 26}}
                className={`group relative py-1.5 text-sm font-medium transition-colors duration-200 whitespace-nowrap shrink-0 ${
                  isActive ? 'text-white' : 'text-[#A1A1AA] hover:text-white'
                }`}
              >
                {link.label}
                {isActive ? (
                  <motion.span
                    layoutId="nav-active-underline"
                    aria-hidden="true"
                    transition={{type: 'spring', stiffness: 360, damping: 28}}
                    className="absolute left-0 bottom-0 h-[2px] w-full bg-gradient-to-r from-[#E50914] via-[#FF2E3B] to-white shadow-[0_0_10px_rgba(229,9,20,0.75)]"
                  />
                ) : (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 bottom-0 h-[1.5px] w-full origin-left scale-x-0 bg-gradient-to-r from-[#E50914] via-[#FF2E3B] to-white transition-transform duration-200 ease-out group-hover:scale-x-100"
                  />
                )}
              </motion.a>
            );
          })}
        </nav>

        {/* Zone 3: Premium Instagram CTA + Crisp glossy primary CTA */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <Magnetic>
            <InstagramCtaButton variant="nav" />
          </Magnetic>

          <Magnetic>
            <motion.button
              type="button"
              onClick={onOpenTrialModal}
              whileHover={{y: -1.5, scale: 1.03}}
              whileTap={{scale: 0.95}}
              transition={{type: 'spring', stiffness: 420, damping: 22}}
              data-cursor="BOOK"
              className="btn-kinetic hidden sm:inline-flex items-center justify-center min-h-[40px] sm:min-h-[44px] px-5 py-2 rounded-full bg-[#E50914] hover:bg-[#B80710] hover:shadow-[0_12px_28px_-8px_rgba(229,9,20,0.72)] text-white text-xs font-semibold tracking-[0.02em] transition-[background-color,box-shadow] duration-200 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Book Free Trial
            </motion.button>
          </Magnetic>

          {/* Mobile Menu Toggle with Smooth Icon Morph */}
          <motion.button
            type="button"
            whileTap={{scale: 0.88}}
            transition={{type: 'spring', stiffness: 440, damping: 22}}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            className="gloss-interactive md:hidden inline-flex items-center justify-center w-11 h-11 rounded-full text-white hover:text-[#E50914] transition-colors cursor-pointer"
          >
            <AnimatePresence mode="wait" initial={false}>
              {mobileMenuOpen ? (
                <motion.span
                  key="close-icon"
                  initial={{rotate: -90, opacity: 0, scale: 0.7}}
                  animate={{rotate: 0, opacity: 1, scale: 1}}
                  exit={{rotate: 90, opacity: 0, scale: 0.7}}
                  transition={{duration: 0.2, ease: [0.22, 1, 0.36, 1]}}
                  className="inline-flex"
                >
                  <X className="w-5 h-5" />
                </motion.span>
              ) : (
                <motion.span
                  key="menu-icon"
                  initial={{rotate: 90, opacity: 0, scale: 0.7}}
                  animate={{rotate: 0, opacity: 1, scale: 1}}
                  exit={{rotate: -90, opacity: 0, scale: 0.7}}
                  transition={{duration: 0.2, ease: [0.22, 1, 0.36, 1]}}
                  className="inline-flex"
                >
                  <Menu className="w-5 h-5" />
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{opacity: 0, y: -10}}
            animate={{opacity: 1, y: 0}}
            exit={{opacity: 0, y: -8}}
            transition={{duration: 0.26, ease: [0.22, 1, 0.36, 1]}}
            className="modal-backdrop-blur md:hidden overflow-hidden border-t border-white/[0.08] bg-[#0A0A0C]/98 backdrop-blur-xl px-6 py-6"
          >
            <motion.div
              initial={{opacity: 0, y: -8}}
              animate={{opacity: 1, y: 0}}
              transition={{duration: 0.28, delay: 0.04}}
              className="pb-4 mb-4 border-b border-white/[0.08] font-mono-tabular text-xs text-[#A1A1AA]"
            >
              <span className={liveStatus.isOpen ? 'text-[#22C55E] font-medium' : 'text-[#A1A1AA]'}>
                {liveStatus.statusText}
              </span>
              <span className="mx-2 text-white/25">·</span>
              <span>{liveStatus.detailText}</span>
            </motion.div>
            <nav className="flex flex-col gap-1" aria-label="Mobile Navigation">
              {[
                {label: 'Membership', href: '#membership'},
                {label: 'The Facility', href: '#facility'},
                {label: 'Cinema Shoots', href: '#lookbook'},
                {label: 'Training', href: '#training'},
                {label: 'Goal Planner', href: '#planner'},
                {label: 'Diet & Nutrition', href: '#nutrition'},
                {label: 'Success Stories', href: '#stories'},
                {label: 'Schedule', href: '#schedule'},
                {label: 'Location', href: '#location'},
              ].map((link, idx) => (
                <motion.a
                  key={link.label}
                  href={link.href}
                  initial={{opacity: 0, x: -16}}
                  animate={{opacity: 1, x: 0}}
                  whileTap={{scale: 0.97, x: 8}}
                  transition={{
                    delay: idx * 0.03,
                    duration: 0.26,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-2.5 font-display text-2xl font-semibold tracking-tight text-white hover:text-[#E50914] transition-colors"
                >
                  {link.label}
                </motion.a>
              ))}
            </nav>
            <motion.div
              initial={{opacity: 0, y: 12}}
              animate={{opacity: 1, y: 0}}
              transition={{delay: 0.26, duration: 0.32, ease: [0.22, 1, 0.36, 1]}}
              className="mt-6 pt-4 border-t border-white/[0.08] space-y-3"
            >
              <InstagramCtaButton variant="drawer" />
              <motion.button
                type="button"
                whileTap={{scale: 0.96}}
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenTrialModal();
                }}
                className="btn-kinetic w-full min-h-[48px] rounded-full bg-[#E50914] hover:bg-[#B80710] hover:shadow-[0_12px_28px_-8px_rgba(229,9,20,0.65)] text-white text-sm font-semibold transition-all cursor-pointer"
              >
                Claim 3-Day Free Pass
              </motion.button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
