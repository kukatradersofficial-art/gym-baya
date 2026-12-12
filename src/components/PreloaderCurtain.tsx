import {useEffect, useState} from 'react';
import {AnimatePresence, motion} from 'motion/react';
import {getPerformanceTier} from '../lib/performanceTier';

/**
 * Lightweight, zero-state-churn editorial shutter reveal.
 * - On low-end/Save-Data/reduced-motion devices ('lite' tier), skips the full-screen opaque cover
 *   so Hero LCP paints immediately on Frame 1 with zero delay.
 * - On balanced/high devices, uses pure CSS transform bar + single timer (zero 60fps setState loop).
 */
export function PreloaderCurtain() {
  const [active, setActive] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    return getPerformanceTier() !== 'lite';
  });

  useEffect(() => {
    if (!active) return;
    const timer = window.setTimeout(() => {
      setActive(false);
    }, 240);
    return () => window.clearTimeout(timer);
  }, [active]);

  return (
    <AnimatePresence>
      {active && (
        <motion.div
          key="editorial-shutter-preloader"
          className="fixed inset-0 z-[90] pointer-events-none select-none overflow-hidden"
          aria-hidden="true"
        >
          <motion.div
            initial={{y: '0%'}}
            exit={{
              y: '-100%',
              transition: {duration: 0.4, ease: [0.76, 0, 0.24, 1]},
            }}
            className="absolute top-0 inset-x-0 h-1/2 bg-[#0A0A0C] border-b border-white/[0.08]"
          />

          <motion.div
            initial={{y: '0%'}}
            exit={{
              y: '100%',
              transition: {duration: 0.4, ease: [0.76, 0, 0.24, 1]},
            }}
            className="absolute bottom-0 inset-x-0 h-1/2 bg-[#0A0A0C] border-t border-white/[0.08]"
          />

          <motion.div
            initial={{opacity: 1}}
            exit={{
              opacity: 0,
              transition: {duration: 0.18, ease: [0.16, 1, 0.3, 1]},
            }}
            className="relative z-10 h-full w-full flex flex-col items-center justify-center px-6"
          >
            <div className="w-full max-w-sm">
              <div className="flex items-baseline justify-between gap-4">
                <span className="font-display text-3xl sm:text-4xl font-bold tracking-tight">
                  <span className="text-[#E50914]">MAX</span>{' '}
                  <span className="text-white">FITNESS</span>
                  <span className="text-[#E50914]">.</span>
                </span>
                <span className="font-mono-tabular text-xs tracking-[0.18em] uppercase text-[#A1A1AA]">
                  HIRIYUR
                </span>
              </div>

              <div className="mt-4 h-[2px] w-full bg-white/10 overflow-hidden">
                <motion.div
                  initial={{scaleX: 0.15}}
                  animate={{scaleX: 1}}
                  transition={{duration: 0.24, ease: [0.22, 1, 0.36, 1]}}
                  style={{transformOrigin: 'left'}}
                  className="h-full w-full bg-[#E50914]"
                />
              </div>

              <div className="mt-3 flex items-center justify-between font-mono-tabular text-[11px] tracking-[0.14em] text-[#71717A]">
                <span>Hiriyur · Karnataka 577598</span>
                <span>5.0 ★ Fitness Club</span>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
