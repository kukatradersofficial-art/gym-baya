import {useEffect, useState} from 'react';
import {AnimatePresence, motion} from 'motion/react';

export function PreloaderCurtain() {
  const [phase, setPhase] = useState<'active' | 'done'>(() => {
    if (typeof window === 'undefined') return 'done';
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'done' : 'active';
  });
  const [percent, setPercent] = useState(0);

  useEffect(() => {
    if (phase !== 'active') return;

    let rafId = 0;
    const duration = 360;
    const start = performance.now();

    const tick = (now: number) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      setPercent(Math.round(eased * 100));
      if (p < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setPhase('done');
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [phase]);

  return (
    <AnimatePresence>
      {phase === 'active' && (
        <motion.div
          key="editorial-shutter-preloader"
          className="fixed inset-0 z-[90] pointer-events-none select-none overflow-hidden"
          aria-hidden="true"
        >
          <motion.div
            initial={{y: '0%'}}
            exit={{
              y: '-100%',
              transition: {duration: 0.45, ease: [0.76, 0, 0.24, 1]},
            }}
            className="absolute top-0 inset-x-0 h-1/2 bg-[#0A0A0C] border-b border-white/[0.08]"
          />

          <motion.div
            initial={{y: '0%'}}
            exit={{
              y: '100%',
              transition: {duration: 0.45, ease: [0.76, 0, 0.24, 1]},
            }}
            className="absolute bottom-0 inset-x-0 h-1/2 bg-[#0A0A0C] border-t border-white/[0.08]"
          />

          <motion.div
            initial={{opacity: 1}}
            exit={{
              opacity: 0,
              transition: {duration: 0.22, ease: [0.16, 1, 0.3, 1]},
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
                <span className="font-mono-tabular text-xl font-medium text-[#A1A1AA]">
                  {String(percent).padStart(2, '0')}
                </span>
              </div>

              <div className="mt-4 h-[2px] w-full bg-white/10 overflow-hidden">
                <div
                  style={{transform: `scaleX(${percent / 100})`, transformOrigin: 'left'}}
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
