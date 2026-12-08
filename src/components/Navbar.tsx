import {useEffect, useState} from 'react';
import {AnimatePresence, motion} from 'motion/react';
import {Menu, X} from 'lucide-react';
import {type LiveGymStatus} from '../data/gymData';
import {BrandLogo} from './BrandLogo';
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

export function Navbar({liveStatus, onOpenTrialModal}: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, {passive: true});
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <motion.header
      initial={{y: -16, opacity: 0}}
      animate={{y: 0, opacity: 1}}
      transition={{duration: 0.55, delay: 0.25, ease: [0.16, 1, 0.3, 1]}}
      className={`fixed top-0 inset-x-0 z-40 transition-all duration-300 ${
        scrolled || mobileMenuOpen
          ? 'liquid-glass-bar border-b border-white/[0.12]'
          : 'bg-gradient-to-b from-[#0A0A0C]/85 to-transparent border-b border-transparent'
      }`}
    >
      <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8 h-14 md:h-[72px] flex items-center justify-between gap-8">
        {/* Zone 1: Clean wordmark with gym barbell smile below */}
        <a
          href="#top"
          data-cursor="TOP"
          aria-label="MAX FITNESS HIRIYUR home"
          className="inline-flex items-center whitespace-nowrap shrink-0"
        >
          <BrandLogo size="nav" />
        </a>

        {/* Zone 2: Single-line navigation links */}
        <nav aria-label="Primary" className="hidden md:flex items-center gap-7">
          {NAV_LINKS.map((link) => (
            <a
              key={link.label}
              href={link.href}
              data-cursor="GO"
              className="group relative py-1.5 text-sm font-medium text-[#A1A1AA] hover:text-white transition-colors duration-150 whitespace-nowrap shrink-0"
            >
              {link.label}
              <span
                aria-hidden="true"
                className="absolute left-0 bottom-0 h-[1.5px] w-full origin-left scale-x-0 bg-gradient-to-r from-[#FF4500] via-[#F59E0B] to-[#38BDF8] transition-transform duration-200 ease-out group-hover:scale-x-100"
              />
            </a>
          ))}
        </nav>

        {/* Zone 3: Crisp glossy primary CTA */}
        <div className="flex items-center gap-4 shrink-0">
          <Magnetic>
            <motion.button
              type="button"
              onClick={onOpenTrialModal}
              whileTap={{scale: 0.96}}
              data-cursor="BOOK"
              className="btn-kinetic hidden sm:inline-flex items-center justify-center min-h-[40px] px-5 py-2 rounded-full bg-[#FF4500] hover:bg-[#E63E00] text-white text-xs font-semibold tracking-[0.02em] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Book Free Trial
            </motion.button>
          </Magnetic>

          {/* Mobile Menu Toggle */}
          <motion.button
            type="button"
            whileTap={{scale: 0.92}}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            className="gloss-interactive md:hidden inline-flex items-center justify-center w-11 h-11 rounded-full text-white hover:text-[#FF4500] transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </motion.button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{opacity: 0, height: 0}}
            animate={{opacity: 1, height: 'auto'}}
            exit={{opacity: 0, height: 0}}
            transition={{duration: 0.24, ease: [0.16, 1, 0.3, 1]}}
            className="md:hidden overflow-hidden border-t border-white/[0.08] bg-[#0A0A0C]/98 backdrop-blur-xl px-6 py-6"
          >
            <div className="pb-4 mb-4 border-b border-white/[0.08] font-mono-tabular text-xs text-[#A1A1AA]">
              <span className={liveStatus.isOpen ? 'text-[#22C55E] font-medium' : 'text-[#A1A1AA]'}>
                {liveStatus.statusText}
              </span>
              <span className="mx-2 text-white/25">·</span>
              <span>{liveStatus.detailText}</span>
            </div>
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
                  initial={{opacity: 0, x: -12}}
                  animate={{opacity: 1, x: 0}}
                  whileTap={{scale: 0.98, x: 4}}
                  transition={{delay: idx * 0.035, duration: 0.22}}
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-2.5 font-display text-2xl font-semibold tracking-tight text-white hover:text-[#FF4500] transition-colors"
                >
                  {link.label}
                </motion.a>
              ))}
            </nav>
            <div className="mt-6 pt-4 border-t border-white/[0.08]">
              <motion.button
                type="button"
                whileTap={{scale: 0.97}}
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenTrialModal();
                }}
                className="btn-kinetic w-full min-h-[48px] rounded-full bg-[#FF4500] hover:bg-[#E63E00] text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                Claim 3-Day Free Pass
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
