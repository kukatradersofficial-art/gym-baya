import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import {createPortal} from 'react-dom';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  type MotionValue,
  type Variants,
} from 'motion/react';
import {
  globalSmoothProgress,
  globalSmoothVelocity,
  useTrackedScrollProgress,
} from '../lib/scrollEngine';
import {usePerformanceTier} from '../lib/performanceTier';

export const STAGGER_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const STAGGER_VIEWPORT = {
  once: true,
  amount: 'some',
  margin: '0px 0px -8% 0px',
} as const;

/**
 * Critically/smoothly overdamped scroll spring presets (zero overshoot, zero micro-jitter)
 * tuned for silky response during both delicate trackpad glides and rapid wheel flicks.
 */
export const SCROLL_SPRING_HERO = {
  stiffness: 155,
  damping: 26,
  mass: 0.42,
  restDelta: 0.0004,
  restSpeed: 0.001,
} as const;

export const SCROLL_SPRING_SILKY = {
  stiffness: 135,
  damping: 26,
  mass: 0.48,
  restDelta: 0.0005,
  restSpeed: 0.001,
} as const;

export const SCROLL_SPRING_RAIL = {
  stiffness: 165,
  damping: 30,
  mass: 0.42,
  restDelta: 0.0004,
  restSpeed: 0.001,
} as const;

export const SCROLL_SPRING_AMBIENT = {
  stiffness: 110,
  damping: 24,
  mass: 0.56,
  restDelta: 0.0005,
  restSpeed: 0.001,
} as const;

export const SCROLL_SPRING_WORD = {
  stiffness: 150,
  damping: 28,
  mass: 0.44,
  restDelta: 0.0005,
  restSpeed: 0.001,
} as const;

/**
 * Singleton media-query store factory so 100+ components share ONE native matchMedia listener
 * instead of registering hundreds of duplicate change listeners on mount.
 */
function createMediaQueryStore(query: string, serverFallback = false) {
  let mql: MediaQueryList | null = null;
  const listeners = new Set<() => void>();

  const getMql = () => {
    if (typeof window === 'undefined') return null;
    if (!mql) {
      mql = window.matchMedia(query);
    }
    return mql;
  };

  const handleChange = () => {
    listeners.forEach((cb) => cb());
  };

  return {
    subscribe(callback: () => void) {
      const media = getMql();
      if (!media) return () => {};
      if (listeners.size === 0) {
        media.addEventListener('change', handleChange);
      }
      listeners.add(callback);
      return () => {
        listeners.delete(callback);
        if (listeners.size === 0) {
          media.removeEventListener('change', handleChange);
        }
      };
    },
    getSnapshot() {
      return getMql()?.matches ?? serverFallback;
    },
    getServerSnapshot() {
      return serverFallback;
    },
  };
}

const finePointerStore = createMediaQueryStore('(hover: hover) and (pointer: fine)', false);
const reducedMotionStore = createMediaQueryStore('(prefers-reduced-motion: reduce)', false);
const desktopViewportStore = createMediaQueryStore('(min-width: 768px)', true);

/**
 * Detects fine-pointer hover capability (desktop mouse / trackpad at ANY viewport width,
 * including narrow split-screen windows) when reduced motion is not requested.
 */
export function useCanHoverPointer(): boolean {
  const finePointer = useSyncExternalStore(
    finePointerStore.subscribe,
    finePointerStore.getSnapshot,
    finePointerStore.getServerSnapshot
  );
  const reducedMotion = useSyncExternalStore(
    reducedMotionStore.subscribe,
    reducedMotionStore.getSnapshot,
    reducedMotionStore.getServerSnapshot
  );
  return finePointer && !reducedMotion;
}

/**
 * Backwards-compatible alias for desktop hover motion capability.
 */
export const useCanRunDesktopMotion = useCanHoverPointer;

/**
 * Tracks user's prefers-reduced-motion accessibility preference via shared singleton listener.
 */
export function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(
    reducedMotionStore.subscribe,
    reducedMotionStore.getSnapshot,
    reducedMotionStore.getServerSnapshot
  );
}

/**
 * Tracks md+ (>= 768px) viewport breakpoint via shared singleton listener so desktop-only
 * sticky horizontal stages and mobile-only reels don't both mount simultaneously.
 */
export function useIsDesktopViewport(): boolean {
  return useSyncExternalStore(
    desktopViewportStore.subscribe,
    desktopViewportStore.getSnapshot,
    desktopViewportStore.getServerSnapshot
  );
}

/**
 * Parent container variant for orchestrated staggered scroll-triggered reveals.
 */
export const staggerContainerVariants: Variants = {
  hidden: {opacity: 0},
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.04,
    },
  },
};

/**
 * Expressive fade + transform-up variant for text blocks and grid items (GPU transform + opacity only).
 */
export const staggerFadeUpVariants: Variants = {
  hidden: {opacity: 0, y: 44, scale: 0.96},
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.78,
      ease: STAGGER_EASE,
    },
  },
};

/**
 * Architectural card variant with cinematic lift, scale settle, and nested child stagger.
 */
export const staggerCardVariants: Variants = {
  hidden: {opacity: 0, y: 52, scale: 0.93},
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.82,
      ease: STAGGER_EASE,
      staggerChildren: 0.055,
      delayChildren: 0.06,
    },
  },
};

/**
 * Fine-grained nested item reveal (feature bullets, metadata rows, CTAs) inside cards.
 */
export const staggerFeatureItemVariants: Variants = {
  hidden: {opacity: 0, y: 18},
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.56,
      ease: STAGGER_EASE,
    },
  },
};

export interface UseIntersectionObserverOptions {
  threshold?: number;
  rootMargin?: string;
  once?: boolean;
  respectReducedMotion?: boolean;
}

export interface ScrollSurfContextValue {
  smoothVelocity: MotionValue<number>;
  buoyancyVelocity: MotionValue<number>;
  driftVelocity: MotionValue<number>;
}

const ScrollSurfContext = createContext<ScrollSurfContextValue | null>(null);

/**
 * Single shared global scroll-velocity + multi-frequency buoyancy spring provider.
 * Drives all bidirectional scroll-down & scroll-up surfing physics from ONE scroll listener:
 * - smoothVelocity: brisk foreground surf crest
 * - buoyancyVelocity: mid-plane ocean-swell buoyancy
 * - driftVelocity: slow atmospheric far-plane typographic trail
 */
export function ScrollSurfProvider({children}: {children: React.ReactNode}) {
  // Driven directly by the single zero-reflow scrollEngine rAF loop (zero extra scroll listeners or springs)
  const value = useMemo(
    () => ({
      smoothVelocity: globalSmoothVelocity,
      buoyancyVelocity: globalSmoothVelocity,
      driftVelocity: globalSmoothVelocity,
    }),
    []
  );

  return <ScrollSurfContext.Provider value={value}>{children}</ScrollSurfContext.Provider>;
}

export function useScrollSurf(): ScrollSurfContextValue {
  const ctx = useContext(ScrollSurfContext);
  const fallback = useMotionValue(0);
  if (ctx) return ctx;
  return {smoothVelocity: fallback, buoyancyVelocity: fallback, driftVelocity: fallback};
}

/**
 * Pooled IntersectionObserver registry keyed by (threshold, rootMargin) so dozens of scroll-reveal
 * wrappers share ~4 native observers instead of creating 60+ independent browser observers.
 */
type ObserverCallback = (entry: IntersectionObserverEntry) => void;
interface PooledObserverEntry {
  observer: IntersectionObserver;
  callbacks: Map<Element, ObserverCallback>;
}
const INTERSECTION_OBSERVER_POOL = new Map<string, PooledObserverEntry>();

function observeElementPooled(
  element: Element,
  threshold: number,
  rootMargin: string,
  callback: ObserverCallback
): () => void {
  const key = `${threshold}|${rootMargin}`;
  let entry = INTERSECTION_OBSERVER_POOL.get(key);
  if (!entry) {
    const callbacks = new Map<Element, ObserverCallback>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (let i = 0; i < entries.length; i++) {
          const ioEntry = entries[i];
          const cb = callbacks.get(ioEntry.target);
          if (cb) cb(ioEntry);
        }
      },
      {threshold, rootMargin}
    );
    entry = {observer, callbacks};
    INTERSECTION_OBSERVER_POOL.set(key, entry);
  }
  entry.callbacks.set(element, callback);
  entry.observer.observe(element);

  return () => {
    const poolEntry = INTERSECTION_OBSERVER_POOL.get(key);
    if (!poolEntry) return;
    poolEntry.callbacks.delete(element);
    poolEntry.observer.unobserve(element);
    if (poolEntry.callbacks.size === 0) {
      poolEntry.observer.disconnect();
      INTERSECTION_OBSERVER_POOL.delete(key);
    }
  };
}

/**
 * Custom IntersectionObserver hook for reliable, flicker-free bidirectional scroll reveals on PC & Mobile.
 * Uses pooled native observers and ref-guarded state updates to eliminate redundant mid-scroll re-renders.
 */
export function useIntersectionObserver<T extends Element = HTMLDivElement>({
  threshold = 0.08,
  rootMargin = '0px 0px -6% 0px',
  once = false,
  respectReducedMotion = true,
}: UseIntersectionObserverOptions = {}) {
  const ref = useRef<T>(null);
  const triggeredOnceRef = useRef(false);
  const enterFromRef = useRef<'bottom' | 'top'>('bottom');
  const [enterFrom, setEnterFrom] = useState<'bottom' | 'top'>('bottom');
  const initialInView =
    typeof window === 'undefined' ||
    (respectReducedMotion && reducedMotionStore.getSnapshot()) ||
    typeof IntersectionObserver === 'undefined';
  const isInViewRef = useRef<boolean>(initialInView);
  const [isInView, setIsInView] = useState<boolean>(initialInView);

  useEffect(() => {
    const node = ref.current;
    if (!node || (once && triggeredOnceRef.current)) return;

    if (
      typeof window === 'undefined' ||
      (respectReducedMotion && reducedMotionStore.getSnapshot()) ||
      typeof IntersectionObserver === 'undefined'
    ) {
      triggeredOnceRef.current = true;
      if (!isInViewRef.current) {
        isInViewRef.current = true;
        setIsInView(true);
      }
      return;
    }

    let unobserve: (() => void) | null = null;
    unobserve = observeElementPooled(node, threshold, rootMargin, (entry) => {
      if (entry.isIntersecting) {
        triggeredOnceRef.current = true;
        if (!isInViewRef.current) {
          isInViewRef.current = true;
          setIsInView(true);
        }
        if (once && unobserve) {
          unobserve();
          unobserve = null;
        }
      } else if (!once) {
        const rect = entry.boundingClientRect;
        if (rect.bottom < -24) {
          if (enterFromRef.current !== 'top') {
            enterFromRef.current = 'top';
            setEnterFrom('top');
          }
          if (isInViewRef.current) {
            isInViewRef.current = false;
            setIsInView(false);
          }
        } else if (rect.top > window.innerHeight + 24) {
          if (enterFromRef.current !== 'bottom') {
            enterFromRef.current = 'bottom';
            setEnterFrom('bottom');
          }
          if (isInViewRef.current) {
            isInViewRef.current = false;
            setIsInView(false);
          }
        }
      }
    });

    return () => {
      if (unobserve) unobserve();
    };
  }, [threshold, rootMargin, once, respectReducedMotion]);

  return {ref, isInView, enterFrom};
}

type CursorMode = 'default' | 'action' | 'input';

/**
 * Subtle warm cinema spotlight that follows fine pointers on desktop using GPU-only translate3d
 * (zero React re-renders on mousemove, pre-feathered radial gradient with zero CSS blur filter).
 */
export function AmbientCursorSpotlight() {
  const canHover = useCanHoverPointer();
  const [visible, setVisible] = useState(false);
  const visibleRef = useRef(false);

  const rawX = useMotionValue(-400);
  const rawY = useMotionValue(-400);
  const smoothX = useSpring(rawX, {stiffness: 95, damping: 24, mass: 0.6});
  const smoothY = useSpring(rawY, {stiffness: 95, damping: 24, mass: 0.6});

  useEffect(() => {
    if (!canHover) return;

    const handleMove = (e: MouseEvent) => {
      if (!visibleRef.current) {
        visibleRef.current = true;
        setVisible(true);
      }
      rawX.set(e.clientX);
      rawY.set(e.clientY);
    };

    const handleLeave = () => {
      visibleRef.current = false;
      setVisible(false);
    };

    window.addEventListener('mousemove', handleMove, {passive: true});
    document.addEventListener('mouseleave', handleLeave);
    return () => {
      window.removeEventListener('mousemove', handleMove);
      document.removeEventListener('mouseleave', handleLeave);
    };
  }, [canHover, rawX, rawY]);

  if (!canHover) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-[5] pointer-events-none overflow-hidden"
    >
      <motion.div
        style={{
          x: smoothX,
          y: smoothY,
          translateX: '-50%',
          translateY: '-50%',
          background:
            'radial-gradient(circle, rgba(229, 9, 20, 0.13) 0%, rgba(255, 255, 255, 0.04) 38%, rgba(10, 10, 12, 0) 70%)',
        }}
        animate={{opacity: visible ? 1 : 0}}
        transition={{duration: 0.35}}
        className="fixed top-0 left-0 w-[540px] h-[540px] rounded-full will-change-transform"
      />
    </div>
  );
}

/**
 * Premium Brutalist Magnetic Circular Cursor for fine-pointer devices.
 * Optimized: caches target bounding rect on target change (zero forced layout on mousemove),
 * guards React state updates with refs, and avoids expensive backdrop-blur on the moving ring.
 */
export function CustomMagneticCursor() {
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [mode, setMode] = useState<CursorMode>('default');
  const [label, setLabel] = useState('');
  const [pressed, setPressed] = useState(false);

  const dotX = useMotionValue(-100);
  const dotY = useMotionValue(-100);
  const ringX = useMotionValue(-100);
  const ringY = useMotionValue(-100);

  const smoothRingX = useSpring(ringX, {stiffness: 320, damping: 28, mass: 0.4});
  const smoothRingY = useSpring(ringY, {stiffness: 320, damping: 28, mass: 0.4});

  const activeElRef = useRef<HTMLElement | null>(null);
  const cachedRectRef = useRef<{cx: number; cy: number; small: boolean} | null>(null);
  const visibleRef = useRef(false);
  const modeRef = useRef<CursorMode>('default');
  const labelRef = useRef('');

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    const evaluate = () => {
      const ok = finePointer.matches && !reducedMotion.matches;
      setEnabled(ok);
      document.body.classList.toggle('parakram-custom-cursor', ok);
    };

    evaluate();
    finePointer.addEventListener('change', evaluate);
    reducedMotion.addEventListener('change', evaluate);

    return () => {
      finePointer.removeEventListener('change', evaluate);
      reducedMotion.removeEventListener('change', evaluate);
      document.body.classList.remove('parakram-custom-cursor');
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;

    const INTERACTIVE_SELECTOR =
      'a, button, [role="button"], input, select, textarea, label[for], [data-cursor]';

    const syncTarget = (target: EventTarget | null) => {
      const el =
        target instanceof HTMLElement
          ? (target.closest(INTERACTIVE_SELECTOR) as HTMLElement | null)
          : null;

      if (el === activeElRef.current) return;
      activeElRef.current = el;

      if (!el) {
        cachedRectRef.current = null;
        if (modeRef.current !== 'default') {
          modeRef.current = 'default';
          setMode('default');
        }
        if (labelRef.current !== '') {
          labelRef.current = '';
          setLabel('');
        }
        return;
      }

      const rect = el.getBoundingClientRect();
      cachedRectRef.current = {
        cx: rect.left + rect.width / 2,
        cy: rect.top + rect.height / 2,
        small: rect.width <= 420 && rect.height <= 140,
      };

      const tag = el.tagName.toLowerCase();
      const inputType = tag === 'input' ? (el as HTMLInputElement).type.toLowerCase() : '';
      const isFormControl = tag === 'input' || tag === 'select' || tag === 'textarea';
      const nextMode: CursorMode = isFormControl ? 'input' : 'action';
      const explicitLabel = el.getAttribute('data-cursor') || '';
      const nextLabel =
        explicitLabel ||
        (tag === 'input' && inputType === 'range'
          ? 'DRAG'
          : tag === 'input' && (inputType === 'checkbox' || inputType === 'radio')
            ? 'CHECK'
            : tag === 'select'
              ? 'PICK'
              : isFormControl
                ? 'TYPE'
                : '');

      if (modeRef.current !== nextMode) {
        modeRef.current = nextMode;
        setMode(nextMode);
      }
      if (labelRef.current !== nextLabel) {
        labelRef.current = nextLabel;
        setLabel(nextLabel);
      }
    };

    const handleScroll = () => {
      if (activeElRef.current) {
        const rect = activeElRef.current.getBoundingClientRect();
        cachedRectRef.current = {
          cx: rect.left + rect.width / 2,
          cy: rect.top + rect.height / 2,
          small: rect.width <= 420 && rect.height <= 140,
        };
      }
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (!visibleRef.current) {
        visibleRef.current = true;
        setVisible(true);
      }
      const x = e.clientX;
      const y = e.clientY;
      dotX.set(x);
      dotY.set(y);

      syncTarget(e.target);

      const cached = cachedRectRef.current;
      if (cached?.small) {
        const pull = modeRef.current === 'input' ? 0.18 : 0.34;
        ringX.set(x + (cached.cx - x) * pull);
        ringY.set(y + (cached.cy - y) * pull);
        return;
      }

      ringX.set(x);
      ringY.set(y);
    };

    const handleMouseDown = () => setPressed(true);
    const handleMouseUp = () => setPressed(false);
    const handleMouseLeave = () => {
      visibleRef.current = false;
      setVisible(false);
      activeElRef.current = null;
      cachedRectRef.current = null;
      if (modeRef.current !== 'default') {
        modeRef.current = 'default';
        setMode('default');
      }
      if (labelRef.current !== '') {
        labelRef.current = '';
        setLabel('');
      }
    };
    const handleMouseEnter = () => {
      if (!visibleRef.current) {
        visibleRef.current = true;
        setVisible(true);
      }
    };

    window.addEventListener('mousemove', handleMouseMove, {passive: true});
    window.addEventListener('scroll', handleScroll, {passive: true});
    window.addEventListener('mousedown', handleMouseDown, {passive: true});
    window.addEventListener('mouseup', handleMouseUp, {passive: true});
    document.addEventListener('mouseleave', handleMouseLeave);
    document.addEventListener('mouseenter', handleMouseEnter);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
      document.removeEventListener('mouseleave', handleMouseLeave);
      document.removeEventListener('mouseenter', handleMouseEnter);
    };
  }, [enabled, dotX, dotY, ringX, ringY]);

  if (!enabled) return null;

  const ringSize =
    mode === 'action' ? (label ? 76 : 56) : mode === 'input' ? (label ? 60 : 48) : 34;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-[100] pointer-events-none overflow-hidden"
    >
      {/* Spring-lagged Brutalist magnetic outer circle with architectural target ticks */}
      <motion.div
        style={{
          x: smoothRingX,
          y: smoothRingY,
          translateX: '-50%',
          translateY: '-50%',
        }}
        animate={{
          width: ringSize,
          height: ringSize,
          opacity: visible ? 1 : 0,
          scale: pressed ? 0.8 : 1,
          rotate: mode === 'action' ? 45 : mode === 'input' ? 90 : 0,
          borderColor:
            mode === 'action'
              ? '#E50914'
              : mode === 'input'
                ? '#FFFFFF'
                : 'rgba(250, 250, 250, 0.48)',
          backgroundColor:
            mode === 'action'
              ? 'rgba(229, 9, 20, 0.16)'
              : mode === 'input'
                ? 'rgba(255, 255, 255, 0.12)'
                : 'rgba(255, 255, 255, 0)',
        }}
        transition={{
          width: {type: 'spring', stiffness: 320, damping: 24},
          height: {type: 'spring', stiffness: 320, damping: 24},
          scale: {type: 'spring', stiffness: 460, damping: 22},
          rotate: {type: 'spring', stiffness: 220, damping: 24},
          opacity: {duration: 0.16},
          borderColor: {duration: 0.16},
          backgroundColor: {duration: 0.16},
        }}
        className="fixed top-0 left-0 rounded-full border-[1.5px] flex items-center justify-center"
      >
        {/* Minimal Brutalist cardinal ticks visible on magnetic lock */}
        {mode !== 'default' && (
          <>
            <span className="absolute -top-[3px] left-1/2 -translate-x-1/2 w-[1.5px] h-[5px] bg-white/80" />
            <span className="absolute -bottom-[3px] left-1/2 -translate-x-1/2 w-[1.5px] h-[5px] bg-white/80" />
            <span className="absolute top-1/2 -left-[3px] -translate-y-1/2 h-[1.5px] w-[5px] bg-white/80" />
            <span className="absolute top-1/2 -right-[3px] -translate-y-1/2 h-[1.5px] w-[5px] bg-white/80" />
          </>
        )}
        <AnimatePresence mode="wait">
          {label && (
            <motion.span
              key={label}
              initial={{opacity: 0, scale: 0.7}}
              animate={{
                opacity: 1,
                scale: 1,
                rotate: mode === 'action' ? -45 : mode === 'input' ? -90 : 0,
              }}
              exit={{opacity: 0, scale: 0.7}}
              transition={{duration: 0.14}}
              className="font-mono-tabular text-[9px] font-semibold tracking-[0.16em] uppercase text-white"
            >
              {label}
            </motion.span>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Precision center dot (direct motion value — zero lag, zero extra spring) */}
      <motion.div
        style={{
          x: dotX,
          y: dotY,
          translateX: '-50%',
          translateY: '-50%',
        }}
        animate={{
          opacity: visible ? (label ? 0 : 1) : 0,
          scale: pressed ? 1.55 : mode === 'action' ? 0.65 : mode === 'input' ? 0.8 : 1,
          backgroundColor: mode === 'input' ? '#FFFFFF' : '#E50914',
        }}
        transition={{duration: 0.12}}
        className="fixed top-0 left-0 w-[6px] h-[6px] rounded-full"
      />
    </div>
  );
}

/**
 * Spring-smoothed top scroll progress indicator with velocity-reactive surf crest glow
 * (settles cleanly via restDelta for zero idle drain)
 */
export function ScrollProgressRail() {
  const crestScaleY = useTransform(globalSmoothVelocity, [-1800, 0, 1800], [1.85, 1, 1.85], {clamp: true});

  return (
    <motion.div
      aria-hidden="true"
      style={{scaleX: globalSmoothProgress, scaleY: crestScaleY, transformOrigin: '0% 0%'}}
      className="fixed top-0 left-0 right-0 h-[2.5px] z-[65] bg-gradient-to-r from-[#B80710] via-[#E50914] to-white shadow-[0_0_20px_rgba(229,9,20,0.85)] pointer-events-none will-change-transform"
    />
  );
}

/**
 * Velocity-reactive ambient scroll edge aura:
 * glows softly vermilion along the bottom edge during downward sprints and electric blue
 * along the top edge during upward sprints, settling to zero at rest (GPU opacity/scaleY only).
 */
export function ScrollEnergyAura() {
  const prefersReduced = usePrefersReducedMotion();
  const perfTier = usePerformanceTier();
  const {smoothVelocity} = useScrollSurf();
  const downOpacity = useTransform(smoothVelocity, [160, 1700], [0, 0.72], {clamp: true});
  const downScaleY = useTransform(smoothVelocity, [160, 1700], [0.5, 1.35], {clamp: true});
  const upOpacity = useTransform(smoothVelocity, [-1700, -160], [0.68, 0], {clamp: true});
  const upScaleY = useTransform(smoothVelocity, [-1700, -160], [1.35, 0.5], {clamp: true});

  if (prefersReduced || perfTier === 'lite') return null;

  return (
    <div
      aria-hidden="true"
      style={{contain: 'strict'}}
      className="fixed inset-0 z-[35] pointer-events-none overflow-hidden"
    >
      <motion.div
        style={{
          opacity: upOpacity,
          scaleY: upScaleY,
          transformOrigin: 'top center',
          background:
            'radial-gradient(75% 100% at 50% 0%, rgba(255, 255, 255, 0.14) 0%, rgba(229, 9, 20, 0.14) 45%, transparent 100%)',
        }}
        className="absolute top-0 inset-x-0 h-28"
      />
      <motion.div
        style={{
          opacity: downOpacity,
          scaleY: downScaleY,
          transformOrigin: 'bottom center',
          background:
            'radial-gradient(75% 100% at 50% 100%, rgba(229, 9, 20, 0.28) 0%, rgba(184, 7, 16, 0.12) 45%, transparent 100%)',
        }}
        className="absolute bottom-0 inset-x-0 h-28"
      />
    </div>
  );
}

/**
 * Shared scroll-progress contexts & viewport-gated ScrollProgressDriver:
 * Instead of running 130+ simultaneous useScroll + useSpring rAF solvers across off-screen
 * sections, only sections/stages within ±450px of the viewport mount a headless ScrollProgressDriver
 * and share their critically-damped MotionValue to all nested parallax children via zero-overhead useTransform.
 */
const StickyStageProgressContext = createContext<MotionValue<number> | null>(null);
const StageScrollProgressContext = createContext<MotionValue<number> | null>(null);
const SectionScrollProgressContext = createContext<MotionValue<number> | null>(null);

function useInheritedScrollProgress(): MotionValue<number> | null {
  const sticky = useContext(StickyStageProgressContext);
  const stage = useContext(StageScrollProgressContext);
  const section = useContext(SectionScrollProgressContext);
  return sticky ?? stage ?? section;
}

/**
 * Bidirectional scroll-scrubbed horizontal architectural hairline that smoothly draws across
 * when scrolling DOWN or scrolling UP, then pulses with opposing luminous energy strokes.
 * Subscribes to shared section scroll progress when available to avoid redundant scroll listeners.
 */
function BoundArchitecturalRule({
  progress,
  className = '',
}: {
  progress: MotionValue<number>;
  className?: string;
}) {
  const smoothScaleX = useTransform(progress, [0, 0.28, 0.72, 1], [0.08, 1, 1, 0.12], {clamp: true});
  const lineOpacity = useTransform(progress, [0, 0.2, 0.8, 1], [0.22, 1, 1, 0.26], {clamp: true});

  return (
    <div className={`relative w-full py-2 -my-2 ${className}`}>
      <div className="relative w-full overflow-hidden animate-line-wave">
        <motion.div
          style={{scaleX: smoothScaleX, opacity: lineOpacity, transformOrigin: 'left'}}
          className="h-px w-full bg-gradient-to-r from-[#E50914]/75 via-white/[0.26] to-white/[0.08]"
        />
        {/* Continuously flowing brand-red light pulse along the separator */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 h-[1.5px] w-1/3 bg-gradient-to-r from-transparent via-[#E50914] to-transparent animate-line-flow"
        />
        {/* Opposing white shimmer pulse for layered depth */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 h-px w-1/4 bg-gradient-to-r from-transparent via-white/80 to-transparent animate-line-flow-rev"
        />
      </div>
      {/* Subtle ghost echo line drifting counter-phase below the main rule */}
      <div
        aria-hidden="true"
        className="pointer-events-none mt-[3px] h-px w-3/4 bg-gradient-to-r from-transparent via-white/[0.08] to-transparent animate-stroke-drift-b"
      />
    </div>
  );
}

function StandaloneArchitecturalRule({className = ''}: {className?: string}) {
  const liveRef = useRef<HTMLDivElement>(null);
  const {smoothProgress} = useTrackedScrollProgress(liveRef, 'section', SCROLL_SPRING_AMBIENT);
  const smoothScaleX = useTransform(smoothProgress, [0, 0.28, 0.72, 1], [0.08, 1, 1, 0.12], {clamp: true});
  const lineOpacity = useTransform(smoothProgress, [0, 0.2, 0.8, 1], [0.22, 1, 1, 0.26], {clamp: true});

  return (
    <div ref={liveRef} className={`relative w-full py-2 -my-2 ${className}`}>
      <div className="relative w-full overflow-hidden animate-line-wave">
        <motion.div
          style={{scaleX: smoothScaleX, opacity: lineOpacity, transformOrigin: 'left'}}
          className="h-px w-full bg-gradient-to-r from-[#E50914]/75 via-white/[0.26] to-white/[0.08]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 h-[1.5px] w-1/3 bg-gradient-to-r from-transparent via-[#E50914] to-transparent animate-line-flow"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 h-px w-1/4 bg-gradient-to-r from-transparent via-white/80 to-transparent animate-line-flow-rev"
        />
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none mt-[3px] h-px w-3/4 bg-gradient-to-r from-transparent via-white/[0.08] to-transparent animate-stroke-drift-b"
      />
    </div>
  );
}

export function ArchitecturalRule({className = ''}: {className?: string}) {
  const inherited = useInheritedScrollProgress();
  if (inherited) {
    return <BoundArchitecturalRule progress={inherited} className={className} />;
  }
  return <StandaloneArchitecturalRule className={className} />;
}

/**
 * Ambient decorative floating & waving architectural lines + subtle drifting background typography
 * rendered softly behind sections. Spring-smoothed scroll parallax + pure GPU CSS drift; auto-pauses off-screen.
 */
interface SectionFlowingLinesProps {
  variant?: 'warm' | 'cool' | 'gold' | 'emerald';
  watermark?: string;
  className?: string;
}

const FLOW_LINE_PALETTES: Record<
  NonNullable<SectionFlowingLinesProps['variant']>,
  {
    primary: string;
    secondary: string;
    hairline: string;
    orbPrimary: string;
    orbSecondary: string;
    reticle: string;
  }
> = {
  warm: {
    primary: 'rgba(229, 9, 20, 0.44)',
    secondary: 'rgba(255, 255, 255, 0.16)',
    hairline: 'from-transparent via-[#E50914]/55 to-transparent',
    orbPrimary: 'radial-gradient(circle, rgba(229, 9, 20, 0.18) 0%, rgba(229, 9, 20, 0) 68%)',
    orbSecondary: 'radial-gradient(circle, rgba(184, 7, 16, 0.13) 0%, rgba(184, 7, 16, 0) 70%)',
    reticle: 'text-[#E50914]/65',
  },
  cool: {
    primary: 'rgba(229, 9, 20, 0.36)',
    secondary: 'rgba(255, 255, 255, 0.18)',
    hairline: 'from-transparent via-white/40 to-transparent',
    orbPrimary: 'radial-gradient(circle, rgba(229, 9, 20, 0.15) 0%, rgba(229, 9, 20, 0) 68%)',
    orbSecondary: 'radial-gradient(circle, rgba(255, 255, 255, 0.08) 0%, rgba(255, 255, 255, 0) 70%)',
    reticle: 'text-[#E50914]/55',
  },
  gold: {
    primary: 'rgba(229, 9, 20, 0.38)',
    secondary: 'rgba(255, 255, 255, 0.16)',
    hairline: 'from-transparent via-[#E50914]/52 to-transparent',
    orbPrimary: 'radial-gradient(circle, rgba(229, 9, 20, 0.16) 0%, rgba(229, 9, 20, 0) 68%)',
    orbSecondary: 'radial-gradient(circle, rgba(184, 7, 16, 0.11) 0%, rgba(184, 7, 16, 0) 70%)',
    reticle: 'text-[#E50914]/60',
  },
  emerald: {
    primary: 'rgba(229, 9, 20, 0.34)',
    secondary: 'rgba(255, 255, 255, 0.18)',
    hairline: 'from-transparent via-[#E50914]/48 to-transparent',
    orbPrimary: 'radial-gradient(circle, rgba(229, 9, 20, 0.15) 0%, rgba(229, 9, 20, 0) 68%)',
    orbSecondary: 'radial-gradient(circle, rgba(255, 255, 255, 0.09) 0%, rgba(255, 255, 255, 0) 70%)',
    reticle: 'text-[#E50914]/55',
  },
};

const WATERMARK_DEPTH_PRESETS: Record<string, {mid: string; near: string}> = {
  'MAX FITNESS': {
    mid: 'HIRIYUR · IRON · DISCIPLINE',
    near: 'STRENGTH · CARDIO · PERSONAL TRAINING · 5 AM – 9 PM',
  },
  MEMBERSHIP: {
    mid: 'STRENGTH & PERSONAL TRAINING · HIRIYUR',
    near: '3 MONTHS · 6 MONTHS · 12 MONTHS · 30 / 60 / 100 DAYS PT',
  },
  FACILITY: {
    mid: 'FOUR TRAINING ZONES · ONE STANDARD',
    near: 'FREE WEIGHTS · MACHINES · CARDIO · COACHING',
  },
  LOOKBOOK: {
    mid: 'REAL WEIGHTS · CLEAN FLOOR · HIRIYUR',
    near: 'SRI SHYLA ROAD · VERIFIED CULTURE · 5.0 ★',
  },
  DISCIPLINES: {
    mid: 'MEASURABLE OUTPUT · PROGRESSIVE LOAD',
    near: 'STRENGTH · FAT LOSS · PERSONAL COACHING · NUTRITION',
  },
  PLANNER: {
    mid: 'CALORIES · PROTEIN · WEEKLY SPLIT',
    near: 'BMI TELEMETRY · TDEE · MACRO TARGETS',
  },
  NUTRITION: {
    mid: 'EAT WITH STRUCTURE · GROW STRONGER',
    near: 'HOME STAPLES · HIGH PROTEIN · DAILY HYDRATION',
  },
  REVIEWS: {
    mid: '5.0 ★ GOOGLE RATED · VERIFIED MEMBERS',
    near: 'HIRIYUR TRUST · COACH JEEVA · MEMBER REWARD',
  },
  HIRIYUR: {
    mid: 'SRI SHYLA ROAD · NEAR JAIN TEMPLE',
    near: 'MON–SAT · 5 AM – 9 PM · KARNATAKA 577598',
  },
  'TRAIN FREE': {
    mid: '3-DAY FREE PASS · ZERO COMMITMENT',
    near: 'STRENGTH · CARDIO · NUTRITION · SRI SHYLA ROAD',
  },
};

function ActiveSectionFlowingLines({
  variant = 'warm',
  watermark,
  className = '',
}: SectionFlowingLinesProps) {
  const {ref: containerRef, isInView: isNearView} = useIntersectionObserver<HTMLDivElement>({
    threshold: 0.01,
    rootMargin: '280px 0px',
    once: false,
    respectReducedMotion: false,
  });
  const canHover = useCanHoverPointer();
  const perfTier = usePerformanceTier();
  const isLite = perfTier === 'lite';
  // On lite tier, ambient decorative lines/watermarks continue gliding smoothly on GPU CSS animations
  // without 7+ per-frame JS inline style writes per section; upgrades automatically restore scroll-linked parallax.
  const {smoothProgress} = useTrackedScrollProgress(
    containerRef,
    'section',
    SCROLL_SPRING_AMBIENT,
    !isLite
  );

  const depthScale = isLite ? 0 : canHover ? 1 : 0.65;
  // Smooth, noticeable scroll-linked vertical parallax for decorative lines and ambient orbs
  const waveY = useTransform(smoothProgress, [0, 1], [-54 * depthScale, 54 * depthScale], {clamp: true});
  const counterWaveY = useTransform(smoothProgress, [0, 1], [54 * depthScale, -54 * depthScale], {clamp: true});
  const orbY = useTransform(smoothProgress, [0, 1], [-48 * depthScale, 48 * depthScale], {clamp: true});
  const counterOrbY = useTransform(smoothProgress, [0, 1], [48 * depthScale, -48 * depthScale], {clamp: true});

  // Controlled, slow atmospheric background typography planes (scroll-linked, no velocity jerks)
  const farTextX = useTransform(smoothProgress, [0, 1], [-40 * depthScale, 40 * depthScale], {clamp: true});
  const farTextY = useTransform(smoothProgress, [0, 1], [-48 * depthScale, 48 * depthScale], {clamp: true});

  const midTextX = useTransform(smoothProgress, [0, 1], [52 * depthScale, -52 * depthScale], {clamp: true});
  const midTextY = useTransform(smoothProgress, [0, 1], [42 * depthScale, -42 * depthScale], {clamp: true});

  const nearTextX = useTransform(smoothProgress, [0, 1], [-62 * depthScale, 62 * depthScale], {clamp: true});
  const nearTextY = useTransform(smoothProgress, [0, 1], [-36 * depthScale, 36 * depthScale], {clamp: true});

  const palette = FLOW_LINE_PALETTES[variant];
  const preset = watermark ? WATERMARK_DEPTH_PRESETS[watermark.toUpperCase()] : undefined;
  const midTrackText = preset?.mid ?? (watermark ? `${watermark} · MAX FITNESS HIRIYUR` : undefined);
  const nearTrackText = preset?.near ?? (watermark ? `MAX FITNESS · ${watermark} · HIRIYUR` : undefined);
  const allEmberSpecs = [
    {left: '11%', bottom: '8%', size: 3.5, delay: '0s', duration: '17s'},
    {left: '27%', bottom: '18%', size: 3, delay: '-4s', duration: '20s'},
    {left: '48%', bottom: '6%', size: 4, delay: '-7s', duration: '18s'},
    {left: '69%', bottom: '15%', size: 3, delay: '-2.5s', duration: '21s'},
    {left: '84%', bottom: '10%', size: 3.5, delay: '-6s', duration: '19s'},
    {left: '92%', bottom: '24%', size: 3, delay: '-9s', duration: '20s'},
  ];
  const emberSpecs = isLite ? allEmberSpecs.slice(0, 4) : allEmberSpecs;

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      style={{
        contain: 'strict',
        visibility: isNearView ? 'visible' : 'hidden',
      }}
      className={`pointer-events-none absolute inset-0 overflow-hidden select-none ${
        isNearView ? '' : 'offscreen-paused'
      } ${className}`}
    >

      {/* Pre-feathered ambient floating depth light blooms (zero CSS blur repaints) */}
      <motion.div
        style={{y: orbY, background: palette.orbPrimary}}
        className="hidden sm:block absolute -left-24 top-[10%] w-[520px] h-[520px] rounded-full animate-float-orb"
      />
      <motion.div
        style={{
          y: counterOrbY,
          background: palette.orbSecondary,
          animationDelay: '-6.5s',
        }}
        className="hidden md:block absolute -right-24 bottom-[8%] w-[480px] h-[480px] rounded-full animate-float-orb"
      />

      {/* Diagonal cinema light sweep gliding slowly across the section backdrop */}
      <div
        className="hidden sm:block absolute inset-y-0 -left-1/3 w-1/3 animate-beam-sweep"
        style={{
          background: `linear-gradient(108deg, transparent 0%, ${palette.primary.replace('0.3', '0.1')} 50%, transparent 100%)`,
        }}
      />

      {/* Zero-gravity rising luminous kinetic ember motes (auto-paused off-screen, no permanent VRAM lock) */}
      <div className="absolute inset-0 overflow-hidden">
        {emberSpecs.map((ember, idx) => (
          <span
            key={idx}
            style={{
              left: ember.left,
              bottom: ember.bottom,
              width: ember.size,
              height: ember.size,
              backgroundColor: idx % 2 === 0 ? palette.primary : palette.secondary,
              boxShadow: `0 0 8px ${palette.primary}`,
              animationDelay: ember.delay,
              animationDuration: ember.duration,
            }}
            className="absolute rounded-full animate-ember-rise"
          />
        ))}
      </div>

      {/* Multi-Speed Bidirectional Background Typography Planes (Far Slow -> Mid Opposing -> Near Fast) */}
      {watermark && (
        <>
          {/* Plane 1 (Far / Slowest): Monumental atmospheric outline display wordmark */}
          <motion.div
            style={{x: farTextX, y: farTextY}}
            className="flex absolute inset-x-[-24%] top-[10%] justify-center overflow-hidden"
          >
            {watermark.toUpperCase() === 'MAX FITNESS' ? (
              <span className="animate-watermark-drift font-display font-black uppercase tracking-[0.22em] text-[clamp(3.6rem,14.5vw,13.5rem)] leading-none whitespace-nowrap">
                <span
                  style={{WebkitTextStroke: '1px rgba(229, 9, 20, 0.34)'}}
                  className="text-[#E50914]/[0.11]"
                >
                  MAX
                </span>{' '}
                <span
                  style={{WebkitTextStroke: '1px rgba(255, 255, 255, 0.22)'}}
                  className="text-white/[0.07]"
                >
                  FITNESS
                </span>
              </span>
            ) : (
              <span
                style={{WebkitTextStroke: '1px rgba(255, 255, 255, 0.2)'}}
                className="animate-watermark-drift font-display font-black uppercase tracking-[0.22em] text-[clamp(3.6rem,14.5vw,13.5rem)] leading-none text-white/[0.068] whitespace-nowrap"
              >
                {watermark}
              </span>
            )}
          </motion.div>

          {/* Plane 2 (Mid / Medium-Fast Opposing): Counter-drifting editorial statement track */}
          {midTrackText && (
            <motion.div
              style={{x: midTextX, y: midTextY}}
              className="flex absolute inset-x-[-28%] top-[50%] justify-center overflow-hidden"
            >
              <span
                style={{WebkitTextStroke: '1px rgba(255, 255, 255, 0.18)'}}
                className="animate-watermark-drift-mid font-display font-extrabold uppercase tracking-[0.26em] text-[clamp(1.9rem,5.8vw,5.2rem)] leading-none text-white/[0.055] whitespace-nowrap"
              >
                {midTrackText}
              </span>
            </motion.div>
          )}

          {/* Plane 3 (Near / Fastest): Brisk foreground-depth monospace coordinate ribbon */}
          {nearTrackText && (
            <motion.div
              style={{x: nearTextX, y: nearTextY}}
              className="flex absolute inset-x-[-30%] bottom-[16%] justify-center overflow-hidden"
            >
              <span
                className={`animate-watermark-drift-fast font-mono-tabular font-semibold uppercase tracking-[0.36em] text-[clamp(0.82rem,1.7vw,1.25rem)] leading-none opacity-100 whitespace-nowrap ${palette.reticle}`}
              >
                {nearTrackText}
              </span>
            </motion.div>
          )}
        </>
      )}

      {/* Top-edge floating hairline stroke gliding horizontally */}
      <div className="absolute top-8 inset-x-0 h-px overflow-hidden opacity-85 animate-line-wave">
        <div className={`h-px w-full bg-gradient-to-r ${palette.hairline}`} />
        <div
          className={`absolute top-0 left-0 h-px w-1/3 bg-gradient-to-r ${palette.hairline} animate-line-flow`}
        />
      </div>

      {/* Primary gently waving SVG contour stroke (GPU translate3d dash-glide instead of main-thread stroke-dashoffset repaint) */}
      <motion.div
        style={{y: waveY}}
        className="absolute inset-x-[-10%] top-[18%] h-[220px] animate-stroke-drift-a"
      >
        <svg
          viewBox="0 0 1440 220"
          fill="none"
          preserveAspectRatio="none"
          className="w-[116%] h-full animate-dash-flow"
        >
          <path
            d="M0 112 C 260 44, 520 184, 780 108 C 1020 38, 1240 162, 1440 94"
            stroke={palette.primary}
            strokeWidth="1.25"
            strokeDasharray="18 14"
          />
          <path
            d="M0 144 C 310 92, 600 206, 910 132 C 1140 78, 1300 176, 1440 128"
            stroke={palette.secondary}
            strokeWidth="1"
          />
        </svg>
      </motion.div>

      {/* Secondary counter-drifting lower wave line */}
      <motion.div
        style={{y: counterWaveY}}
        className="absolute inset-x-[-10%] bottom-[12%] h-[180px] animate-stroke-drift-b"
      >
        <svg
          viewBox="0 0 1440 180"
          fill="none"
          preserveAspectRatio="none"
          className="w-[116%] h-full animate-dash-flow"
          style={{animationDirection: 'reverse'}}
        >
          <path
            d="M0 86 C 320 152, 640 24, 960 98 C 1180 148, 1320 56, 1440 102"
            stroke={palette.secondary}
            strokeWidth="1"
            strokeDasharray="12 16"
          />
        </svg>
      </motion.div>

      {/* Subtle floating vertical edge hairlines + architectural calibration reticles */}
      <div
        className={`hidden md:flex flex-col items-center gap-2 absolute left-6 lg:left-10 top-[20%] animate-vline-drift`}
      >
        <span className={`font-mono-tabular text-[10px] leading-none ${palette.reticle}`}>+</span>
        <span className={`h-36 w-px bg-gradient-to-b ${palette.hairline}`} />
      </div>
      <div
        className={`hidden md:flex flex-col items-center gap-2 absolute right-6 lg:right-10 bottom-[18%] animate-vline-drift`}
        style={{animationDelay: '-3.6s'}}
      >
        <span className={`h-40 w-px bg-gradient-to-b ${palette.hairline}`} />
        <span className={`font-mono-tabular text-[10px] leading-none ${palette.reticle}`}>◇</span>
      </div>
    </div>
  );
}

export function SectionFlowingLines(props: SectionFlowingLinesProps) {
  return <ActiveSectionFlowingLines {...props} />;
}

/**
 * Scroll-linked cinematic heading wrapper:
 * keeps headings continuously visible and gliding with scroll progress so individual
 * child lines and words visibly travel UPWARD and DOWNWARD the instant they enter view.
 */
interface AnimatedHeadingProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}

function BoundAnimatedHeading({
  children,
  className = '',
  progress,
}: AnimatedHeadingProps & {progress: MotionValue<number>}) {
  const opacity = useTransform(progress, [0, 0.14, 0.88, 1], [0.6, 1, 1, 0.68], {clamp: true});

  return (
    <div className={`relative ${className}`}>
      <motion.div style={{opacity}}>{children}</motion.div>
    </div>
  );
}

function StandaloneAnimatedHeading({children, className = ''}: AnimatedHeadingProps) {
  const ref = useRef<HTMLDivElement>(null);
  const {smoothProgress} = useTrackedScrollProgress(ref, 'section', SCROLL_SPRING_SILKY);
  const opacity = useTransform(smoothProgress, [0, 0.14, 0.88, 1], [0.6, 1, 1, 0.68], {clamp: true});

  return (
    <div ref={ref} className={`relative ${className}`}>
      <motion.div style={{opacity}}>{children}</motion.div>
    </div>
  );
}

export function AnimatedHeading({children, className = ''}: AnimatedHeadingProps) {
  const inherited = useInheritedScrollProgress();
  if (inherited) {
    return (
      <BoundAnimatedHeading progress={inherited} className={className}>
        {children}
      </BoundAnimatedHeading>
    );
  }
  return <StandaloneAnimatedHeading className={className}>{children}</StandaloneAnimatedHeading>;
}

/**
 * Controlled vertical-only scroll-linked parallax typography engine.
 * Keeps text strictly aligned horizontally while adding gentle, smooth vertical scroll depth.
 * Inherits parent section/stage scroll progress to eliminate redundant scroll observers & springs.
 */
export type ParallaxTextSpeed =
  | 'kicker-up'
  | 'split-top'
  | 'split-bottom'
  | 'fast-up'
  | 'medium-up'
  | 'slow-down'
  | 'deep-down';

interface ParallaxTextProps {
  children: React.ReactNode;
  speed?: ParallaxTextSpeed;
  className?: string;
  as?: 'div' | 'span';
  withFade?: boolean;
}

// Balanced, strictly vertical scroll-linked curves (noticeable opposing depth, zero horizontal wander)
const PARALLAX_TEXT_CURVES: Record<ParallaxTextSpeed, [number, number, number, number]> = {
  'kicker-up': [20, 5, -5, -24],
  'split-top': [18, 4, -5, -22],
  'split-bottom': [-14, -3, 5, 18],
  'fast-up': [26, 6, -6, -30],
  'medium-up': [20, 5, -5, -24],
  'slow-down': [-16, -4, 5, 20],
  'deep-down': [-22, -5, 6, 26],
};

function BoundParallaxText({
  children,
  speed = 'medium-up',
  className = '',
  as = 'div',
  withFade = false,
  scaleFactor,
  progress,
}: ParallaxTextProps & {scaleFactor: number; progress: MotionValue<number>}) {
  const curve = PARALLAX_TEXT_CURVES[speed];
  const y = useTransform(
    progress,
    [0, 0.36, 0.64, 1],
    [
      curve[0] * scaleFactor,
      curve[1] * scaleFactor,
      curve[2] * scaleFactor,
      curve[3] * scaleFactor,
    ],
    {clamp: true}
  );
  const opacity = useTransform(progress, [0, 0.14, 0.88, 1], [0.76, 1, 1, 0.8], {clamp: true});

  if (as === 'span') {
    return (
      <span className={`relative block ${className}`}>
        <motion.span style={withFade ? {y, opacity} : {y}} className="block">
          {children}
        </motion.span>
      </span>
    );
  }

  return (
    <div className={`relative ${className}`}>
      <motion.div style={withFade ? {y, opacity} : {y}}>{children}</motion.div>
    </div>
  );
}

function StandaloneParallaxText({
  children,
  speed = 'medium-up',
  className = '',
  as = 'div',
  withFade = false,
  scaleFactor,
}: ParallaxTextProps & {scaleFactor: number}) {
  const ref = useRef<HTMLDivElement>(null);
  const {smoothProgress} = useTrackedScrollProgress(ref, 'section', SCROLL_SPRING_SILKY);

  return (
    <div ref={ref} className={as === 'span' ? 'contents' : undefined}>
      <BoundParallaxText
        speed={speed}
        className={className}
        as={as}
        withFade={withFade}
        scaleFactor={scaleFactor}
        progress={smoothProgress}
      >
        {children}
      </BoundParallaxText>
    </div>
  );
}

export function ParallaxText({
  children,
  speed = 'medium-up',
  className = '',
  as = 'div',
  withFade = false,
}: ParallaxTextProps) {
  const canHover = useCanHoverPointer();
  const inherited = useInheritedScrollProgress();
  const scaleFactor = canHover ? 1 : 0.65;
  if (inherited) {
    return (
      <BoundParallaxText
        speed={speed}
        className={className}
        as={as}
        withFade={withFade}
        scaleFactor={scaleFactor}
        progress={inherited}
      >
        {children}
      </BoundParallaxText>
    );
  }
  return (
    <StandaloneParallaxText
      speed={speed}
      className={className}
      as={as}
      withFade={withFade}
      scaleFactor={scaleFactor}
    >
      {children}
    </StandaloneParallaxText>
  );
}

/**
 * Controlled vertical-only opposing scroll parallax for stacked headline lines.
 * Keeps every heading aligned in its column with smooth, subtle upward/downward travel.
 */
interface ScrollTextParallaxProps {
  children: React.ReactNode;
  distance?: number;
  className?: string;
}

function BoundScrollTextParallax({
  children,
  distance = 92,
  className = '',
  scaleFactor,
  progress,
}: ScrollTextParallaxProps & {scaleFactor: number; progress: MotionValue<number>}) {
  const isTopLine = distance >= 0;

  // Strictly vertical, noticeable yet restrained opposing travel (zero sideways drift, zero overlap)
  const yKeys: [number, number, number, number] = isTopLine
    ? [
        Math.round(18 * scaleFactor),
        Math.round(4 * scaleFactor),
        Math.round(-6 * scaleFactor),
        Math.round(-26 * scaleFactor),
      ]
    : [
        Math.round(-12 * scaleFactor),
        Math.round(-3 * scaleFactor),
        Math.round(5 * scaleFactor),
        Math.round(20 * scaleFactor),
      ];

  const y = useTransform(progress, [0, 0.36, 0.64, 1], yKeys, {clamp: true});

  return (
    <span className={`relative block ${className}`}>
      <motion.span style={{y}} className="block">
        {children}
      </motion.span>
    </span>
  );
}

function StandaloneScrollTextParallax({
  children,
  distance = 92,
  className = '',
  scaleFactor,
}: ScrollTextParallaxProps & {scaleFactor: number}) {
  const ref = useRef<HTMLSpanElement>(null);
  const {smoothProgress} = useTrackedScrollProgress(ref, 'section', SCROLL_SPRING_SILKY);

  return (
    <span ref={ref} className={`relative block ${className}`}>
      <BoundScrollTextParallax distance={distance} scaleFactor={scaleFactor} progress={smoothProgress}>
        {children}
      </BoundScrollTextParallax>
    </span>
  );
}

export function ScrollTextParallax({
  children,
  distance = 92,
  className = '',
}: ScrollTextParallaxProps) {
  const canHover = useCanHoverPointer();
  const inherited = useInheritedScrollProgress();
  const scaleFactor = canHover ? 1 : 0.65;
  if (inherited) {
    return (
      <BoundScrollTextParallax
        distance={distance}
        className={className}
        scaleFactor={scaleFactor}
        progress={inherited}
      >
        {children}
      </BoundScrollTextParallax>
    );
  }
  return (
    <StandaloneScrollTextParallax
      distance={distance}
      className={className}
      scaleFactor={scaleFactor}
    >
      {children}
    </StandaloneScrollTextParallax>
  );
}

/**
 * Subtle word-level vertical scroll cadence: keeps words cleanly aligned as readable text
 * while adding a whisper-soft vertical depth linked directly to scroll progress.
 */
interface ParallaxWordsProps {
  text: string;
  direction?: 'up' | 'down' | 'alternate';
  amplitude?: number;
  highlightWord?: string;
  highlightClassName?: string;
  className?: string;
}

function ParallaxWordToken({
  word,
  index,
  progress,
  direction,
  amplitude,
  isHighlighted,
  highlightClassName,
}: {
  word: string;
  index: number;
  total: number;
  progress: MotionValue<number>;
  direction: 'up' | 'down' | 'alternate';
  amplitude: number;
  isHighlighted: boolean;
  highlightClassName: string;
}) {
  const safeAmp = Math.min(amplitude, 6);
  const speedPattern = [0.85, 1.1, 0.95, 1.15];
  const speedMult = speedPattern[index % speedPattern.length];
  const altSign = index % 2 === 0 ? -1 : 1;

  const yStart =
    direction === 'up'
      ? Math.round(safeAmp * 0.6 * speedMult)
      : direction === 'down'
        ? -Math.round(safeAmp * 0.5 * speedMult)
        : Math.round(safeAmp * 0.7 * speedMult * -altSign);
  const yEnd =
    direction === 'up'
      ? -Math.round(safeAmp * speedMult)
      : direction === 'down'
        ? Math.round(safeAmp * speedMult)
        : Math.round(safeAmp * 0.8 * speedMult * altSign);

  const y = useTransform(progress, [0, 0.5, 1], [yStart, 0, yEnd], {clamp: true});

  return (
    <motion.span
      style={{y}}
      className={`inline-block ${isHighlighted ? highlightClassName : ''}`}
    >
      {word}
    </motion.span>
  );
}

function BoundParallaxWords({
  text,
  direction = 'alternate',
  amplitude = 6,
  highlightWord,
  highlightClassName = 'text-[#E50914]',
  className = '',
  scaleFactor,
  progress,
}: ParallaxWordsProps & {scaleFactor: number; progress: MotionValue<number>}) {
  const words = useMemo(() => text.trim().split(/\s+/), [text]);
  const scaledAmp = Math.max(2, Math.round(Math.min(amplitude, 6) * scaleFactor));

  return (
    <span className={`relative inline-flex flex-wrap gap-x-[0.27em] ${className}`}>
      {words.map((word, idx) => {
        const isHighlighted = Boolean(
          highlightWord && word.toLowerCase().includes(highlightWord.toLowerCase())
        );
        return (
          <ParallaxWordToken
            key={`${word}-${idx}`}
            word={word}
            index={idx}
            total={words.length}
            progress={progress}
            direction={direction}
            amplitude={scaledAmp}
            isHighlighted={isHighlighted}
            highlightClassName={highlightClassName}
          />
        );
      })}
    </span>
  );
}

function StandaloneParallaxWords({
  text,
  direction = 'alternate',
  amplitude = 6,
  highlightWord,
  highlightClassName = 'text-[#E50914]',
  className = '',
  scaleFactor,
}: ParallaxWordsProps & {scaleFactor: number}) {
  const ref = useRef<HTMLSpanElement>(null);
  const {smoothProgress} = useTrackedScrollProgress(ref, 'section', SCROLL_SPRING_WORD);

  return (
    <span ref={ref} className="relative inline-block">
      <BoundParallaxWords
        text={text}
        direction={direction}
        amplitude={amplitude}
        highlightWord={highlightWord}
        highlightClassName={highlightClassName}
        className={className}
        scaleFactor={scaleFactor}
        progress={smoothProgress}
      />
    </span>
  );
}

export function ParallaxWords({
  text,
  direction = 'alternate',
  amplitude = 6,
  highlightWord,
  highlightClassName = 'text-[#E50914]',
  className = '',
}: ParallaxWordsProps) {
  const canHover = useCanHoverPointer();
  const inherited = useInheritedScrollProgress();
  const scaleFactor = canHover ? 1 : 0.65;
  if (inherited) {
    return (
      <BoundParallaxWords
        text={text}
        direction={direction}
        amplitude={amplitude}
        highlightWord={highlightWord}
        highlightClassName={highlightClassName}
        className={className}
        scaleFactor={scaleFactor}
        progress={inherited}
      />
    );
  }
  return (
    <StandaloneParallaxWords
      text={text}
      direction={direction}
      amplitude={amplitude}
      highlightWord={highlightWord}
      highlightClassName={highlightClassName}
      className={className}
      scaleFactor={scaleFactor}
    />
  );
}

/**
 * Clean, aligned headline line wrapper with gentle opposing vertical scroll parallax.
 */
interface RevealLineProps {
  children: React.ReactNode;
  delay?: number;
  className?: string;
  float?: 'auto' | 'slow' | 'reverse' | 'none';
  scrollDrift?: number;
  wordParallax?: boolean;
}

export function RevealLine({
  children,
  delay = 0,
  className = '',
  scrollDrift,
  wordParallax = false,
}: RevealLineProps) {
  const isSecondLine = delay > 0;
  const driftAmount = scrollDrift !== undefined ? scrollDrift : isSecondLine ? -1 : 1;
  const useWordLayer = wordParallax && typeof children === 'string';

  return (
    <ScrollTextParallax distance={driftAmount}>
      <span className={`block ${className}`}>
        {useWordLayer ? (
          <ParallaxWords
            text={children as string}
            direction={isSecondLine ? 'down' : 'up'}
            amplitude={4}
          />
        ) : (
          children
        )}
      </span>
    </ScrollTextParallax>
  );
}

/**
 * Sticky vertical-to-horizontal cinematic scroll storytelling stage.
 * Translates vertical scroll progress directly into buttery-smooth horizontal card rail motion
 * (right-to-left or left-to-right), dynamically measured via ResizeObserver so cards never clip.
 * IMPORTANT: Ancestor <section> must use overflow-x-clip (not overflow-hidden) so sticky engages.
 */
interface StickyHorizontalStageProps {
  children: React.ReactNode;
  direction?: 'rtl' | 'ltr';
  header?: React.ReactNode;
  bgStatement?: string;
  trackHeightClass?: string;
  railGapClass?: string;
  progressLabel?: string;
  className?: string;
}

function ActiveStickyHorizontalStage({
  children,
  direction = 'rtl',
  header,
  bgStatement,
  trackHeightClass = 'h-[235vh]',
  railGapClass = 'gap-6',
  progressLabel,
  className = '',
}: StickyHorizontalStageProps) {
  const outerRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const [maxShift, setMaxShift] = useState(0);

  useEffect(() => {
    const measure = () => {
      const vp = viewportRef.current;
      const rail = railRef.current;
      if (!vp || !rail) return;
      const diff = Math.max(0, rail.scrollWidth - vp.clientWidth);
      setMaxShift((prev) => (prev === diff ? prev : diff));
    };

    measure();
    const ro = new ResizeObserver(measure);
    if (viewportRef.current) ro.observe(viewportRef.current);
    if (railRef.current) ro.observe(railRef.current);
    window.addEventListener('resize', measure, {passive: true});
    const t1 = window.setTimeout(measure, 250);
    const t2 = window.setTimeout(measure, 800);
    if (typeof document !== 'undefined' && document.fonts?.ready) {
      document.fonts.ready.then(measure).catch(() => {});
    }
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, []);

  const {smoothProgress} = useTrackedScrollProgress(outerRef, 'sticky', SCROLL_SPRING_RAIL);

  // rtl: content glides smoothly right -> left as user scrolls down
  // ltr: content glides smoothly left -> right as user scrolls down
  const railX = useTransform(
    smoothProgress,
    [0, 1],
    direction === 'rtl' ? [0, -maxShift] : [-maxShift, 0],
    {clamp: true}
  );

  // Gentle counter-drifting background typography behind the horizontal rail
  const bgX = useTransform(
    smoothProgress,
    [0, 1],
    direction === 'rtl' ? ['-10%', '10%'] : ['10%', '-10%'],
    {clamp: true}
  );
  const bgY = useTransform(smoothProgress, [0, 1], direction === 'rtl' ? [-14, 14] : [14, -14], {clamp: true});

  // Subtle vertical header lift inside sticky stage (zero horizontal drift, zero overlap)
  const headerY = useTransform(smoothProgress, [0, 1], [0, -10], {clamp: true});

  return (
    <div ref={outerRef} className={`relative ${trackHeightClass} ${className}`}>
      <div className="sticky top-0 min-h-[100svh] flex flex-col justify-center py-14 lg:py-16 overflow-x-clip">
        {bgStatement && (
          <motion.div
            aria-hidden="true"
            style={{x: bgX, y: bgY}}
            className="pointer-events-none select-none absolute inset-x-[-18%] top-1/2 -translate-y-1/2 flex justify-center"
          >
            <span
              style={{WebkitTextStroke: '1px rgba(229, 9, 20, 0.2)'}}
              className="font-display font-black uppercase tracking-[0.2em] text-[clamp(3.2rem,10vw,9.2rem)] leading-none text-white/[0.04] whitespace-nowrap"
            >
              {bgStatement}
            </span>
          </motion.div>
        )}

        <div className="relative z-10 mx-auto w-full max-w-[1360px] px-4 sm:px-6 lg:px-8">
          <StickyStageProgressContext.Provider value={smoothProgress}>
            <motion.div style={{y: headerY}}>{header}</motion.div>

            <div ref={viewportRef} className="mt-7 lg:mt-8 overflow-visible">
              <motion.div
                ref={railRef}
                style={{x: railX}}
                className={`flex items-stretch w-max ${railGapClass} will-change-transform`}
              >
                {children}
              </motion.div>
            </div>
          </StickyStageProgressContext.Provider>

          {/* Connected Scroll-Scrubbed Horizontal Storytelling Progress Track */}
          <div className="mt-6 lg:mt-7 flex items-center justify-between gap-4">
            <div className="relative h-[2px] flex-1 max-w-xs bg-white/[0.1] overflow-hidden rounded-full">
              <motion.div
                style={{
                  scaleX: smoothProgress,
                  transformOrigin: direction === 'rtl' ? 'left' : 'right',
                }}
                className="h-full w-full bg-gradient-to-r from-[#B80710] via-[#E50914] to-white"
              />
            </div>
            {progressLabel && (
              <span className="font-mono-tabular text-[11px] uppercase tracking-[0.16em] text-[#A1A1AA] whitespace-nowrap">
                {progressLabel}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export function StickyHorizontalStage(props: StickyHorizontalStageProps) {
  return <ActiveStickyHorizontalStage {...props} />;
}

/**
 * Continuous scroll-linked section transition wrapper:
 * smoothly connects consecutive sections via viewport-gated scroll progress and shares
 * that single critically-damped spring progress with all nested typography & rules.
 */
interface SectionRevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  yOffset?: number;
}

function ActiveSectionReveal({
  children,
  className = '',
}: SectionRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const {smoothProgress} = useTrackedScrollProgress(ref, 'section', SCROLL_SPRING_SILKY);

  const y = useTransform(smoothProgress, [0, 0.16, 0.84, 1], [24, 0, 0, -18], {clamp: true});
  const scale = useTransform(smoothProgress, [0, 0.16, 0.84, 1], [0.985, 1, 1, 0.988], {clamp: true});
  const opacity = useTransform(smoothProgress, [0, 0.12, 0.88, 1], [0.68, 1, 1, 0.76], {clamp: true});

  return (
    <div ref={ref} className={`relative ${className}`}>
      <SectionScrollProgressContext.Provider value={smoothProgress}>
        <motion.div style={{y, scale, opacity, transformOrigin: 'center top'}}>
          {children}
        </motion.div>
      </SectionScrollProgressContext.Provider>
    </div>
  );
}

export function SectionReveal({
  children,
  className = '',
  delay = 0,
  yOffset = 22,
}: SectionRevealProps) {
  return (
    <ActiveSectionReveal delay={delay} yOffset={yOffset} className={className}>
      {children}
    </ActiveSectionReveal>
  );
}

/**
 * Reusable gentle vertical scroll-triggered fade container.
 */
interface ScrollFadeUpProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  yOffset?: number;
}

export function ScrollFadeUp({
  children,
  className = '',
  delay = 0,
  yOffset = 22,
}: ScrollFadeUpProps) {
  const {ref, isInView} = useIntersectionObserver<HTMLDivElement>({
    threshold: 0.06,
    rootMargin: '0px 0px -6% 0px',
    once: true,
  });

  const gentleY = Math.min(24, Math.abs(yOffset));

  return (
    <motion.div
      ref={ref}
      initial={{opacity: 0, y: gentleY, scale: 0.988}}
      animate={isInView ? {opacity: 1, y: 0, scale: 1} : {opacity: 0, y: gentleY, scale: 0.988}}
      transition={{duration: 0.95, delay, ease: STAGGER_EASE}}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Controlled vertical scroll-linked depth container for side descriptions and callouts
 * (keeps horizontal alignment locked cleanly in place).
 */
interface ScrollSlideInProps {
  children: React.ReactNode;
  direction?: 'left' | 'right';
  delay?: number;
  distance?: number;
  className?: string;
}

function BoundScrollSlideIn({
  children,
  direction = 'right',
  className = '',
  progress,
}: ScrollSlideInProps & {progress: MotionValue<number>}) {
  const canHover = useCanHoverPointer();
  const dirSign = direction === 'right' ? -1 : 1;
  const amp = canHover ? 22 : 12;
  const y = useTransform(progress, [0, 0.5, 1], [amp * dirSign, 0, -amp * dirSign], {clamp: true});
  const opacity = useTransform(progress, [0, 0.14, 0.88, 1], [0.68, 1, 1, 0.76], {clamp: true});

  return (
    <div className={`relative ${className}`}>
      <motion.div style={{y, opacity}}>{children}</motion.div>
    </div>
  );
}

function StandaloneScrollSlideIn({
  children,
  direction = 'right',
  className = '',
}: ScrollSlideInProps) {
  const ref = useRef<HTMLDivElement>(null);
  const {smoothProgress} = useTrackedScrollProgress(ref, 'section', SCROLL_SPRING_SILKY);

  return (
    <div ref={ref} className={`relative ${className}`}>
      <BoundScrollSlideIn direction={direction} progress={smoothProgress}>
        {children}
      </BoundScrollSlideIn>
    </div>
  );
}

export function ScrollSlideIn({
  children,
  direction = 'right',
  className = '',
}: ScrollSlideInProps) {
  const inherited = useInheritedScrollProgress();
  if (inherited) {
    return (
      <BoundScrollSlideIn direction={direction} className={className} progress={inherited}>
        {children}
      </BoundScrollSlideIn>
    );
  }
  return (
    <StandaloneScrollSlideIn direction={direction} className={className}>
      {children}
    </StandaloneScrollSlideIn>
  );
}

/**
 * Gently grounded text wrapper (keeps text stable without idle wandering).
 */
interface FloatingTextProps {
  children: React.ReactNode;
  variant?: 'slow' | 'reverse' | 'kicker';
  className?: string;
}

const FLOAT_TEXT_CLASS: Record<NonNullable<FloatingTextProps['variant']>, string> = {
  slow: 'animate-text-float',
  reverse: 'animate-text-float-rev',
  kicker: 'animate-text-kicker',
};

export function FloatingText({
  children,
  variant = 'slow',
  className = '',
}: FloatingTextProps) {
  const {ref, isInView} = useIntersectionObserver<HTMLDivElement>({
    threshold: 0.01,
    rootMargin: '140px 0px',
    once: false,
    respectReducedMotion: false,
  });

  return (
    <div ref={ref} className={`${isInView ? '' : 'offscreen-paused'} ${className}`}>
      <div className={FLOAT_TEXT_CLASS[variant]}>{children}</div>
    </div>
  );
}

/**
 * Calm, smooth scroll-linked section stage wrapper (subtle scale and opacity, zero tilt or skew).
 * Provides tightly-scoped local stage progress via StageScrollProgressContext so all nested cards,
 * ParallaxLayers, and ParallaxImageFrames glide smoothly from ONE gated scroll spring.
 */
interface ScrollCinemaStageProps {
  children: React.ReactNode;
  className?: string;
}

function ActiveScrollCinemaStage({
  children,
  className = '',
}: ScrollCinemaStageProps & {withTilt: boolean}) {
  const ref = useRef<HTMLDivElement>(null);
  const {smoothProgress} = useTrackedScrollProgress(ref, 'section', SCROLL_SPRING_SILKY);

  const scale = useTransform(smoothProgress, [0, 0.5, 1], [0.984, 1, 0.986], {clamp: true});
  const opacity = useTransform(smoothProgress, [0, 0.12, 0.88, 1], [0.78, 1, 1, 0.82], {clamp: true});

  return (
    <div ref={ref} className={`relative ${className}`}>
      <StageScrollProgressContext.Provider value={smoothProgress}>
        <motion.div style={{scale, opacity, transformOrigin: 'center center'}}>
          {children}
        </motion.div>
      </StageScrollProgressContext.Provider>
    </div>
  );
}

export function ScrollCinemaStage({children, className = ''}: ScrollCinemaStageProps) {
  const canHover = useCanHoverPointer();
  return (
    <ActiveScrollCinemaStage withTilt={canHover} className={className}>
      {children}
    </ActiveScrollCinemaStage>
  );
}

/**
 * Global glossy liquid-glass ripple feedback on every click or mobile tap.
 * Spawns a crisp specular glass ring & warm glow at the exact pointer coordinate.
 */
interface ClickRipple {
  id: number;
  x: number;
  y: number;
  isInteractive: boolean;
}

export function GlobalClickGloss() {
  const [ripples, setRipples] = useState<ClickRipple[]>([]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (reducedMotionStore.getSnapshot()) return;

    // Track pointerdown coordinates in a ref-free closure so touch-scroll starts never trigger React re-renders;
    // only spawn the specular ripple on genuine taps/clicks (movement < 10px).
    let downX = 0;
    let downY = 0;
    let activePointerId: number | null = null;
    const timers = new Set<number>();

    const handlePointerDown = (e: PointerEvent) => {
      activePointerId = e.pointerId;
      downX = e.clientX;
      downY = e.clientY;
    };

    const handlePointerUp = (e: PointerEvent) => {
      if (activePointerId !== e.pointerId) return;
      activePointerId = null;
      const dx = e.clientX - downX;
      const dy = e.clientY - downY;
      if (dx * dx + dy * dy > 100) return;

      const target = e.target as HTMLElement | null;
      const isInteractive = Boolean(
        target?.closest('button, a, [role="button"], input, select, [data-gloss]')
      );
      const id = Date.now() + Math.random();
      setRipples((prev) => [...prev.slice(-4), {id, x: e.clientX, y: e.clientY, isInteractive}]);
      const timerId = window.setTimeout(() => {
        timers.delete(timerId);
        setRipples((prev) => prev.filter((item) => item.id !== id));
      }, 560);
      timers.add(timerId);
    };

    const handlePointerCancel = () => {
      activePointerId = null;
    };

    window.addEventListener('pointerdown', handlePointerDown, {passive: true});
    window.addEventListener('pointerup', handlePointerUp, {passive: true});
    window.addEventListener('pointercancel', handlePointerCancel, {passive: true});
    return () => {
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerCancel);
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  if (ripples.length === 0) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-[95] pointer-events-none overflow-hidden"
    >
      <AnimatePresence>
        {ripples.map((r) => (
          <motion.div
            key={r.id}
            initial={{
              x: r.x,
              y: r.y,
              scale: 0.2,
              opacity: r.isInteractive ? 0.85 : 0.45,
            }}
            animate={{
              scale: r.isInteractive ? 2.6 : 1.9,
              opacity: 0,
            }}
            exit={{opacity: 0}}
            transition={{duration: 0.56, ease: STAGGER_EASE}}
            style={{
              translateX: '-50%',
              translateY: '-50%',
              background: r.isInteractive
                ? 'radial-gradient(circle, rgba(255,255,255,0.46) 0%, rgba(229,9,20,0.36) 48%, rgba(255,255,255,0) 72%)'
                : 'radial-gradient(circle, rgba(255,255,255,0.28) 0%, rgba(255,255,255,0.08) 52%, rgba(255,255,255,0) 74%)',
              boxShadow: r.isInteractive
                ? 'inset 0 0 0 1.5px rgba(255,255,255,0.55), 0 0 18px rgba(229,9,20,0.42)'
                : 'inset 0 0 0 1px rgba(255,255,255,0.32)',
            }}
            className="fixed top-0 left-0 w-16 h-16 rounded-full"
          />
        ))}
      </AnimatePresence>
    </div>
  );
}

/**
 * Pure GPU-composited floating/surfing wrapper that automatically pauses when scrolled off-screen.
 */
interface FloatingElementProps {
  children: React.ReactNode;
  variant?: 'a' | 'b' | 'c' | 'surf' | 'image';
  pauseOnHover?: boolean;
  className?: string;
}

const FLOAT_VARIANT_CLASS: Record<NonNullable<FloatingElementProps['variant']>, string> = {
  a: 'animate-float-a',
  b: 'animate-float-b',
  c: 'animate-float-c',
  surf: 'animate-surf-glide',
  image: 'animate-image-breathe',
};

export function FloatingElement({
  children,
  variant = 'a',
  pauseOnHover = true,
  className = '',
}: FloatingElementProps) {
  const {ref, isInView} = useIntersectionObserver<HTMLDivElement>({
    threshold: 0.01,
    rootMargin: '140px 0px',
    once: false,
    respectReducedMotion: false,
  });

  return (
    <div ref={ref} className={`${isInView ? '' : 'offscreen-paused'} ${className}`}>
      <div
        className={`h-full w-full ${FLOAT_VARIANT_CLASS[variant]} ${
          pauseOnHover ? 'hover-float-pause' : ''
        }`}
      >
        {children}
      </div>
    </div>
  );
}

/**
 * Multi-axis bidirectional ocean-wave surf & parallax depth wrapper.
 * Combines continuous scroll S-wave arc + viewport-center bloom + shared scroll-velocity
 * buoyant float lag so opposing columns physically float and surf on BOTH scroll-down and scroll-up.
 */
interface ParallaxLayerProps {
  children: React.ReactNode;
  offset?: number;
  surfX?: number;
  className?: string;
}

function BoundParallaxLayer({
  children,
  offset = 20,
  withTilt,
  className = '',
  progress,
}: ParallaxLayerProps & {withTilt: boolean; progress: MotionValue<number>}) {
  // Strictly vertical, balanced opposing depth parallax (zero horizontal wander, tilt, or bounce)
  const maxOffset = withTilt ? 30 : 14;
  const dir = offset >= 0 ? 1 : -1;
  const scaled = Math.min(maxOffset, Math.max(withTilt ? 14 : 8, Math.round(Math.abs(offset) * 0.42)));
  const clampedOffset = dir * scaled;

  const y = useTransform(progress, [0, 1], [clampedOffset, -clampedOffset], {clamp: true});

  return (
    <div className={`relative ${className}`}>
      <motion.div style={{y}} className="h-full">
        {children}
      </motion.div>
    </div>
  );
}

function StandaloneParallaxLayer({
  children,
  offset = 20,
  withTilt,
  className = '',
}: ParallaxLayerProps & {withTilt: boolean}) {
  const ref = useRef<HTMLDivElement>(null);
  const {smoothProgress} = useTrackedScrollProgress(ref, 'section', SCROLL_SPRING_SILKY);

  return (
    <div ref={ref} className={`relative ${className}`}>
      <BoundParallaxLayer offset={offset} withTilt={withTilt} progress={smoothProgress} className="h-full">
        {children}
      </BoundParallaxLayer>
    </div>
  );
}

export function ParallaxLayer({
  children,
  offset = 20,
  surfX,
  className = '',
}: ParallaxLayerProps) {
  const canHover = useCanHoverPointer();
  const inherited = useInheritedScrollProgress();
  if (inherited) {
    return (
      <BoundParallaxLayer
        offset={offset}
        surfX={surfX}
        withTilt={canHover}
        className={className}
        progress={inherited}
      >
        {children}
      </BoundParallaxLayer>
    );
  }
  return (
    <StandaloneParallaxLayer
      offset={offset}
      surfX={surfX}
      withTilt={canHover}
      className={className}
    >
      {children}
    </StandaloneParallaxLayer>
  );
}

/**
 * Spring-smoothed subtle vertical image parallax + gentle progressive zoom inside overflow-hidden photo containers.
 */
interface ParallaxImageFrameProps {
  children: React.ReactNode;
  className?: string;
  intensity?: number;
  axis?: 'vertical' | 'horizontal' | 'both';
}

function BoundParallaxImageFrame({
  children,
  className = '',
  intensity = 7,
  progress,
}: ParallaxImageFrameProps & {progress: MotionValue<number>}) {
  const clamped = Math.min(Math.max(Math.round(intensity * 0.56), 7), 10);

  // Subtle vertical counter-travel + smooth progressive zoom with zero exposed frame edges
  const y = useTransform(progress, [0, 1], [`-${clamped}%`, `${clamped}%`], {clamp: true});
  const scale = useTransform(progress, [0, 1], [1.15, 1.24], {clamp: true});

  return (
    <div className={`relative overflow-hidden ${className}`}>
      <motion.div style={{y, scale}} className="w-full h-full">
        {children}
      </motion.div>
    </div>
  );
}

function StandaloneParallaxImageFrame({
  children,
  className = '',
  intensity = 7,
}: ParallaxImageFrameProps) {
  const ref = useRef<HTMLDivElement>(null);
  const {smoothProgress} = useTrackedScrollProgress(ref, 'section', SCROLL_SPRING_SILKY);

  return (
    <div ref={ref} className={`relative overflow-hidden ${className}`}>
      <BoundParallaxImageFrame intensity={intensity} progress={smoothProgress} className="w-full h-full">
        {children}
      </BoundParallaxImageFrame>
    </div>
  );
}

export function ParallaxImageFrame({
  children,
  className = '',
  intensity = 7,
  axis = 'vertical',
}: ParallaxImageFrameProps) {
  const canHover = useCanHoverPointer();
  const inherited = useInheritedScrollProgress();
  const scaledIntensity = canHover ? intensity : Math.max(5, Math.round(intensity * 0.75));
  if (inherited) {
    return (
      <BoundParallaxImageFrame
        intensity={scaledIntensity}
        axis={axis}
        className={className}
        progress={inherited}
      >
        {children}
      </BoundParallaxImageFrame>
    );
  }
  return (
    <StandaloneParallaxImageFrame intensity={scaledIntensity} axis={axis} className={className}>
      {children}
    </StandaloneParallaxImageFrame>
  );
}

/**
 * Smooth, subtle vertical frame reveal container.
 */
interface ClipRevealFrameProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}

export function ClipRevealFrame({children, className = '', delay = 0}: ClipRevealFrameProps) {
  const {ref, isInView} = useIntersectionObserver<HTMLDivElement>({
    threshold: 0.08,
    rootMargin: '0px 0px -6% 0px',
    once: true,
  });
  const perfTier = usePerformanceTier();
  const isLite = perfTier === 'lite';

  if (isLite) {
    // Pure GPU transform + opacity reveal on lite tier (avoids per-frame clip-path software rasterization)
    return (
      <motion.div
        ref={ref}
        initial={{opacity: 0.45, scale: 1.02, y: 16}}
        animate={isInView ? {opacity: 1, scale: 1, y: 0} : {opacity: 0.45, scale: 1.02, y: 16}}
        transition={{duration: 0.85, delay, ease: STAGGER_EASE}}
        className={className}
      >
        {children}
      </motion.div>
    );
  }

  const hiddenClip = 'inset(10% 0% 0% 0% round 18px)';

  return (
    <motion.div
      ref={ref}
      initial={{
        clipPath: hiddenClip,
        opacity: 0.45,
        scale: 1.02,
        y: 16,
      }}
      animate={
        isInView
          ? {clipPath: 'inset(0% 0% 0% 0% round 18px)', opacity: 1, scale: 1, y: 0}
          : {clipPath: hiddenClip, opacity: 0.45, scale: 1.02, y: 16}
      }
      transition={{duration: 1.05, delay, ease: STAGGER_EASE}}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Smooth spring-interpolated numeric readout for calorie & macro counters
 */
export function AnimatedNumber({value, format = true}: {value: number; format?: boolean}) {
  const spring = useSpring(value, {stiffness: 120, damping: 22});
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    spring.set(value);
  }, [spring, value]);

  useEffect(() => {
    return spring.on('change', (latest) => {
      const rounded = Math.round(latest);
      setDisplay((prev) => (prev === rounded ? prev : rounded));
    });
  }, [spring]);

  return <>{format ? display.toLocaleString('en-IN') : display}</>;
}

export interface ConfettiBurstOrigin {
  id: number;
  x: number;
  y: number;
}

interface ConfettiParticleSpec {
  key: number;
  dx: number;
  peakY: number;
  endY: number;
  rotateZ: number;
  rotateX: number;
  rotateY: number;
  duration: number;
  delay: number;
  color: string;
  shape: 'ribbon' | 'diamond' | 'spark';
  scale: number;
  glow: boolean;
}

const CONFETTI_COLORS = ['#E50914', '#FFFFFF', '#FF2E3B', '#D4D4D8', '#B80710', '#A1A1AA'];

function buildBurstParticles(seed: number): ConfettiParticleSpec[] {
  const count = 34;
  return Array.from({length: count}, (_, i) => {
    // Deterministic pseudo-random spread per burst id so React renders stay pure
    const hashA = Math.sin(seed * 12.9898 + i * 78.233) * 43758.5453;
    const randA = hashA - Math.floor(hashA);
    const hashB = Math.sin(seed * 39.346 + i * 11.135) * 24634.6345;
    const randB = hashB - Math.floor(hashB);
    const hashC = Math.sin(seed * 73.156 + i * 52.235) * 19283.7465;
    const randC = hashC - Math.floor(hashC);

    // Upward architectural fan (-155deg to -25deg)
    const angleDeg = -155 + (i / (count - 1)) * 130 + (randA - 0.5) * 14;
    const angleRad = (angleDeg * Math.PI) / 180;
    const distance = 95 + randB * 145;
    const dx = Math.cos(angleRad) * distance;
    const peakY = Math.sin(angleRad) * distance - 18;
    const gravityDrop = 85 + randC * 110;
    const shape: ConfettiParticleSpec['shape'] =
      i % 4 === 0 ? 'diamond' : i % 3 === 0 ? 'spark' : 'ribbon';
    const color = CONFETTI_COLORS[i % CONFETTI_COLORS.length];

    return {
      key: i,
      dx,
      peakY,
      endY: peakY + gravityDrop,
      rotateZ: (randA > 0.5 ? 1 : -1) * (160 + randB * 260),
      rotateX: (randB > 0.5 ? 1 : -1) * (140 + randC * 220),
      rotateY: (randC > 0.5 ? 1 : -1) * (180 + randA * 240),
      duration: 1.15 + randB * 0.5,
      delay: randC * 0.08,
      color,
      shape,
      scale: 0.8 + randA * 0.55,
      glow: color === '#E50914' || color === '#FF2E3B',
    };
  });
}

/**
 * Subtle, editorial Framer Motion confetti burst rendered in a document.body portal
 * so particles glide freely past section overflow boundaries on PC & Mobile.
 */
export function CinematicConfettiBurst({bursts}: {bursts: ConfettiBurstOrigin[]}) {
  if (typeof document === 'undefined' || bursts.length === 0) return null;

  return createPortal(
    <div
      aria-hidden="true"
      style={{perspective: 900}}
      className="fixed inset-0 z-[96] pointer-events-none overflow-hidden"
    >
      <AnimatePresence>
        {bursts.map((burst) => {
          const particles = buildBurstParticles(burst.id);
          return (
            <div
              key={burst.id}
              style={{
                position: 'fixed',
                left: burst.x,
                top: burst.y,
              }}
            >
              {/* Subtle specular shockwave ring at button launch point */}
              <motion.span
                initial={{scale: 0.35, opacity: 0.65}}
                animate={{scale: 2.8, opacity: 0}}
                exit={{opacity: 0}}
                transition={{duration: 0.72, ease: [0.16, 1, 0.3, 1]}}
                style={{translateX: '-50%', translateY: '-50%'}}
                className="absolute top-0 left-0 w-20 h-20 rounded-full border border-[#E50914]/75 shadow-[0_0_24px_rgba(229,9,20,0.42)]"
              />

              {particles.map((p) => (
                <motion.span
                  key={p.key}
                  initial={{
                    x: 0,
                    y: 0,
                    scale: 0.25,
                    opacity: 0,
                    rotate: 0,
                    rotateX: 0,
                    rotateY: 0,
                  }}
                  animate={{
                    x: [0, p.dx * 0.38, p.dx * 0.82, p.dx],
                    y: [0, p.peakY * 0.65, p.peakY, p.endY],
                    scale: [0.35, p.scale, p.scale * 0.92, p.scale * 0.65],
                    opacity: [0, 0.98, 0.88, 0],
                    rotate: [0, p.rotateZ * 0.25, p.rotateZ * 0.7, p.rotateZ],
                    rotateX: [0, p.rotateX * 0.25, p.rotateX * 0.7, p.rotateX],
                    rotateY: [0, p.rotateY * 0.25, p.rotateY * 0.7, p.rotateY],
                  }}
                  exit={{opacity: 0}}
                  transition={{
                    duration: p.duration,
                    delay: p.delay,
                    ease: [0.16, 1, 0.3, 1],
                    times: [0, 0.14, 0.56, 1],
                  }}
                  style={{
                    backgroundColor: p.color,
                    boxShadow: p.glow ? `0 0 10px ${p.color}88` : undefined,
                  }}
                  className={
                    p.shape === 'ribbon'
                      ? 'absolute top-0 left-0 w-[8px] h-[3px] rounded-full will-change-transform'
                      : p.shape === 'diamond'
                        ? 'absolute top-0 left-0 w-[5px] h-[5px] rounded-[1px] will-change-transform'
                        : 'absolute top-0 left-0 w-[3.5px] h-[3.5px] rounded-full will-change-transform'
                  }
                />
              ))}
            </div>
          );
        })}
      </AnimatePresence>
    </div>,
    document.body
  );
}
