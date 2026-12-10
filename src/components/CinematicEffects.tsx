import React, {useEffect, useRef, useState} from 'react';
import {createPortal} from 'react-dom';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  type Variants,
} from 'motion/react';

export const STAGGER_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export const STAGGER_VIEWPORT = {
  once: true,
  amount: 0.03,
} as const;

/**
 * Parent container variant for orchestrated staggered scroll-triggered reveals.
 */
export const staggerContainerVariants: Variants = {
  hidden: {opacity: 0},
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.05,
    },
  },
};

/**
 * Gentle fade + transform-up variant for text blocks and grid items.
 */
export const staggerFadeUpVariants: Variants = {
  hidden: {opacity: 0, y: 26},
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.68,
      ease: STAGGER_EASE,
    },
  },
};

/**
 * Architectural card variant with subtle lift, scale settle, and nested child stagger.
 */
export const staggerCardVariants: Variants = {
  hidden: {opacity: 0, y: 34, scale: 0.985},
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.72,
      ease: STAGGER_EASE,
      staggerChildren: 0.055,
      delayChildren: 0.08,
    },
  },
};

/**
 * Fine-grained nested item reveal (feature bullets, metadata rows, CTAs) inside cards.
 */
export const staggerFeatureItemVariants: Variants = {
  hidden: {opacity: 0, y: 14},
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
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

/**
 * Custom IntersectionObserver hook for reliable scroll-triggered reveals on PC & Mobile.
 * Respects prefers-reduced-motion by default and disconnects cleanly once visible.
 */
export function useIntersectionObserver<T extends Element = HTMLDivElement>({
  threshold = 0.08,
  rootMargin = '0px 0px -3% 0px',
  once = true,
  respectReducedMotion = true,
}: UseIntersectionObserverOptions = {}) {
  const ref = useRef<T>(null);
  const triggeredOnceRef = useRef(false);
  const [isInView, setIsInView] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    if (respectReducedMotion && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return true;
    }
    return typeof IntersectionObserver === 'undefined';
  });

  useEffect(() => {
    const node = ref.current;
    if (!node || (once && triggeredOnceRef.current)) return;

    if (
      typeof window === 'undefined' ||
      (respectReducedMotion && window.matchMedia('(prefers-reduced-motion: reduce)').matches) ||
      typeof IntersectionObserver === 'undefined'
    ) {
      triggeredOnceRef.current = true;
      setIsInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        if (entry.isIntersecting) {
          triggeredOnceRef.current = true;
          setIsInView(true);
          if (once) {
            observer.disconnect();
          }
        } else if (!once) {
          setIsInView(false);
        }
      },
      {threshold, rootMargin}
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [threshold, rootMargin, once, respectReducedMotion]);

  return {ref, isInView};
}

type CursorMode = 'default' | 'action' | 'input';

/**
 * Premium Brutalist Magnetic Circular Cursor for fine-pointer devices.
 * Magnetizes toward buttons, links, and form inputs with spring physics and contextual morphing.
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

  const smoothDotX = useSpring(dotX, {stiffness: 950, damping: 48, mass: 0.25});
  const smoothDotY = useSpring(dotY, {stiffness: 950, damping: 48, mass: 0.25});
  const smoothRingX = useSpring(ringX, {stiffness: 280, damping: 24, mass: 0.5});
  const smoothRingY = useSpring(ringY, {stiffness: 280, damping: 24, mass: 0.5});

  const activeElRef = useRef<HTMLElement | null>(null);
  const visibleRef = useRef(false);
  const modeRef = useRef<CursorMode>('default');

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
      'a, button, [role="button"], input, select, textarea, [data-cursor]';

    const updateTargetFromEvent = (target: EventTarget | null) => {
      const el =
        target instanceof HTMLElement
          ? (target.closest(INTERACTIVE_SELECTOR) as HTMLElement | null)
          : null;

      activeElRef.current = el;

      if (!el) {
        if (modeRef.current !== 'default') {
          modeRef.current = 'default';
          setMode('default');
        }
        setLabel('');
        return;
      }

      const tag = el.tagName.toLowerCase();
      if (tag === 'input' || tag === 'select' || tag === 'textarea') {
        modeRef.current = 'input';
        setMode('input');
        setLabel(
          el.getAttribute('data-cursor') ||
            (tag === 'input' && (el as HTMLInputElement).type === 'range' ? 'DRAG' : '')
        );
      } else {
        modeRef.current = 'action';
        setMode('action');
        setLabel(el.getAttribute('data-cursor') || '');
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

      updateTargetFromEvent(e.target);

      const activeEl = activeElRef.current;
      if (activeEl) {
        const rect = activeEl.getBoundingClientRect();
        if (rect.width <= 380 && rect.height <= 120) {
          const cx = rect.left + rect.width / 2;
          const cy = rect.top + rect.height / 2;
          const pull = modeRef.current === 'input' ? 0.14 : 0.3;
          ringX.set(x + (cx - x) * pull);
          ringY.set(y + (cy - y) * pull);
          return;
        }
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
      modeRef.current = 'default';
      setMode('default');
      setLabel('');
    };
    const handleMouseEnter = () => {
      visibleRef.current = true;
      setVisible(true);
    };

    window.addEventListener('mousemove', handleMouseMove, {passive: true});
    window.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mouseup', handleMouseUp);
    document.addEventListener('mouseleave', handleMouseLeave);
    document.addEventListener('mouseenter', handleMouseEnter);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
      document.removeEventListener('mouseleave', handleMouseLeave);
      document.removeEventListener('mouseenter', handleMouseEnter);
    };
  }, [enabled, dotX, dotY, ringX, ringY]);

  if (!enabled) return null;

  const ringSize =
    mode === 'action' ? (label ? 72 : 56) : mode === 'input' ? 46 : 34;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-[100] pointer-events-none overflow-hidden"
    >
      {/* Spring-lagged magnetic outer circle */}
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
          scale: pressed ? 0.82 : 1,
          borderColor:
            mode === 'action'
              ? '#FF4500'
              : mode === 'input'
                ? 'rgba(255, 69, 0, 0.9)'
                : 'rgba(250, 250, 250, 0.45)',
          backgroundColor:
            mode === 'action'
              ? 'rgba(255, 69, 0, 0.14)'
              : mode === 'input'
                ? 'rgba(255, 69, 0, 0.08)'
                : 'rgba(255, 255, 255, 0)',
        }}
        transition={{
          width: {type: 'spring', stiffness: 320, damping: 24},
          height: {type: 'spring', stiffness: 320, damping: 24},
          scale: {type: 'spring', stiffness: 450, damping: 24},
          opacity: {duration: 0.18},
          borderColor: {duration: 0.18},
          backgroundColor: {duration: 0.18},
        }}
        className="fixed top-0 left-0 rounded-full border-[1.5px] flex items-center justify-center backdrop-blur-[1px]"
      >
        <AnimatePresence mode="wait">
          {label && (
            <motion.span
              key={label}
              initial={{opacity: 0, scale: 0.65}}
              animate={{opacity: 1, scale: 1}}
              exit={{opacity: 0, scale: 0.65}}
              transition={{duration: 0.16}}
              className="font-mono-tabular text-[9px] font-semibold tracking-[0.16em] uppercase text-white"
            >
              {label}
            </motion.span>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Precision center dot */}
      <motion.div
        style={{
          x: smoothDotX,
          y: smoothDotY,
          translateX: '-50%',
          translateY: '-50%',
        }}
        animate={{
          opacity: visible ? (label ? 0 : 1) : 0,
          scale: pressed ? 1.5 : mode === 'action' ? 0.65 : 1,
        }}
        transition={{duration: 0.14}}
        className="fixed top-0 left-0 w-[6px] h-[6px] rounded-full bg-[#FF4500]"
      />
    </div>
  );
}

/**
 * Subtle ambient cursor-tracking spotlight for desktop fine-pointer devices.
 * Adds silky spatial depth over dark glass surfaces at 60 FPS with GPU transforms.
 */
export function AmbientCursorSpotlight() {
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const mouseX = useMotionValue(-400);
  const mouseY = useMotionValue(-400);
  const smoothX = useSpring(mouseX, {stiffness: 90, damping: 24, mass: 0.6});
  const smoothY = useSpring(mouseY, {stiffness: 90, damping: 24, mass: 0.6});

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setEnabled(finePointer.matches && !reducedMotion.matches);
    update();
    finePointer.addEventListener('change', update);
    reducedMotion.addEventListener('change', update);
    return () => {
      finePointer.removeEventListener('change', update);
      reducedMotion.removeEventListener('change', update);
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const onMove = (e: MouseEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
      setVisible(true);
    };
    const onLeave = () => setVisible(false);
    window.addEventListener('mousemove', onMove, {passive: true});
    document.addEventListener('mouseleave', onLeave);
    return () => {
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, [enabled, mouseX, mouseY]);

  if (!enabled) return null;

  return (
    <div aria-hidden="true" className="fixed inset-0 z-[5] pointer-events-none overflow-hidden">
      <motion.div
        style={{
          x: smoothX,
          y: smoothY,
          translateX: '-50%',
          translateY: '-50%',
          background:
            'radial-gradient(circle, rgba(255,69,0,0.09) 0%, rgba(56,189,248,0.045) 38%, rgba(10,10,12,0) 70%)',
        }}
        animate={{opacity: visible ? 1 : 0}}
        transition={{duration: 0.35}}
        className="fixed top-0 left-0 w-[540px] h-[540px] rounded-full will-change-transform"
      />
    </div>
  );
}

/**
 * Thin top scroll progress indicator in signature signal vermilion with soft leading glow
 */
export function ScrollProgressRail() {
  const {scrollYProgress} = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{scaleX, transformOrigin: '0% 50%'}}
      className="fixed top-0 left-0 right-0 h-[2.5px] z-[65] bg-gradient-to-r from-[#FF4500] via-[#F59E0B] to-[#38BDF8] shadow-[0_0_12px_rgba(255,69,0,0.65)] pointer-events-none will-change-transform"
    />
  );
}

/**
 * Animated horizontal architectural hairline that draws across on scroll (PC & Mobile)
 */
export function ArchitecturalRule({className = ''}: {className?: string}) {
  const {ref, isInView} = useIntersectionObserver<HTMLDivElement>({
    threshold: 0.06,
    once: true,
  });

  return (
    <div ref={ref} className={`relative w-full overflow-hidden ${className}`}>
      <motion.div
        initial={{scaleX: 0, opacity: 0.4}}
        animate={isInView ? {scaleX: 1, opacity: 1} : {scaleX: 0, opacity: 0.4}}
        transition={{duration: 0.95, ease: [0.22, 1, 0.36, 1]}}
        style={{transformOrigin: 'left'}}
        className="h-px w-full bg-gradient-to-r from-white/[0.22] via-white/[0.12] to-white/[0.06]"
      />
      <motion.div
        aria-hidden="true"
        initial={{x: '-20%', opacity: 0}}
        animate={isInView ? {x: '115%', opacity: [0, 0.9, 0]} : {x: '-20%', opacity: 0}}
        transition={{duration: 1.15, delay: 0.08, ease: [0.22, 1, 0.36, 1]}}
        className="pointer-events-none absolute top-0 left-0 h-px w-1/4 bg-gradient-to-r from-transparent via-[#FF4500] to-transparent"
      />
    </div>
  );
}

/**
 * Scroll-triggered cinematic fade-in-up heading powered by IntersectionObserver + Framer Motion
 */
interface AnimatedHeadingProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}

export function AnimatedHeading({children, className = '', delay = 0}: AnimatedHeadingProps) {
  const {ref, isInView} = useIntersectionObserver<HTMLDivElement>({
    threshold: 0.05,
    rootMargin: '0px 0px -2% 0px',
    once: true,
  });

  return (
    <motion.div
      ref={ref}
      initial={{opacity: 0, y: 30, filter: 'blur(4px)'}}
      animate={
        isInView
          ? {opacity: 1, y: 0, filter: 'blur(0px)'}
          : {opacity: 0, y: 30, filter: 'blur(4px)'}
      }
      transition={{duration: 0.8, delay, ease: [0.22, 1, 0.36, 1]}}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Individual line masked fade-in-up using the custom IntersectionObserver hook + Framer Motion
 */
interface RevealLineProps {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}

export function RevealLine({children, delay = 0, className = ''}: RevealLineProps) {
  const {ref, isInView} = useIntersectionObserver<HTMLSpanElement>({
    threshold: 0.04,
    rootMargin: '0px 0px -2% 0px',
    once: true,
  });

  return (
    <motion.span
      ref={ref}
      initial={{opacity: 0, y: 30, filter: 'blur(5px)'}}
      animate={
        isInView
          ? {opacity: 1, y: 0, filter: 'blur(0px)'}
          : {opacity: 0, y: 30, filter: 'blur(5px)'}
      }
      transition={{duration: 0.76, delay, ease: [0.22, 1, 0.36, 1]}}
      className={`block ${className}`}
    >
      {children}
    </motion.span>
  );
}

/**
 * Reusable scroll-triggered fade-in & slide-up container powered by IntersectionObserver + Framer Motion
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
  yOffset = 32,
}: ScrollFadeUpProps) {
  const {ref, isInView} = useIntersectionObserver<HTMLDivElement>({
    threshold: 0.04,
    rootMargin: '0px 0px -2% 0px',
    once: true,
  });

  return (
    <motion.div
      ref={ref}
      initial={{opacity: 0, y: yOffset, scale: 0.985}}
      animate={isInView ? {opacity: 1, y: 0, scale: 1} : {opacity: 0, y: yOffset, scale: 0.985}}
      transition={{duration: 0.82, delay, ease: [0.22, 1, 0.36, 1]}}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Scroll-scrubbed 3D depth cinema stage (works fluidly on both Mobile scroll and Desktop PC)
 */
interface ScrollCinemaStageProps {
  children: React.ReactNode;
  className?: string;
}

export function ScrollCinemaStage({children, className = ''}: ScrollCinemaStageProps) {
  const ref = useRef<HTMLDivElement>(null);
  const {scrollYProgress} = useScroll({
    target: ref,
    offset: ['start end', 'center center'],
  });
  const smooth = useSpring(scrollYProgress, {stiffness: 95, damping: 24, mass: 0.5});
  const y = useTransform(smooth, [0, 1], [38, 0]);
  const scale = useTransform(smooth, [0, 1], [0.955, 1]);
  const rotateX = useTransform(smooth, [0, 1], [4.5, 0]);

  return (
    <div ref={ref} style={{perspective: 1200}} className={`relative ${className}`}>
      <motion.div
        style={{y, scale, rotateX, transformOrigin: 'center top'}}
        className="will-change-transform"
      >
        {children}
      </motion.div>
    </div>
  );
}

/**
 * Global glossy liquid-glass ripple feedback on every click or mobile tap.
 * Spawns a crisp specular glass ring & flash at the exact pointer coordinate.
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
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const handlePointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      const isInteractive = Boolean(
        target?.closest('button, a, [role="button"], input, select, [data-gloss]')
      );
      const id = Date.now() + Math.random();
      setRipples((prev) => [...prev.slice(-4), {id, x: e.clientX, y: e.clientY, isInteractive}]);
      window.setTimeout(() => {
        setRipples((prev) => prev.filter((item) => item.id !== id));
      }, 620);
    };

    window.addEventListener('pointerdown', handlePointerDown, {passive: true});
    return () => window.removeEventListener('pointerdown', handlePointerDown);
  }, []);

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
              scale: 0.15,
              opacity: r.isInteractive ? 0.92 : 0.45,
            }}
            animate={{
              scale: r.isInteractive ? 2.2 : 1.4,
              opacity: 0,
            }}
            exit={{opacity: 0}}
            transition={{duration: 0.56, ease: [0.16, 1, 0.3, 1]}}
            style={{
              translateX: '-50%',
              translateY: '-50%',
              background: r.isInteractive
                ? 'radial-gradient(circle, rgba(255,255,255,0.42) 0%, rgba(255,69,0,0.28) 46%, rgba(255,255,255,0) 72%)'
                : 'radial-gradient(circle, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0) 70%)',
              boxShadow: r.isInteractive
                ? 'inset 0 0 0 1.5px rgba(255,255,255,0.55), 0 0 18px rgba(255,69,0,0.35)'
                : 'inset 0 0 0 1px rgba(255,255,255,0.22)',
            }}
            className="fixed top-0 left-0 w-16 h-16 rounded-full"
          />
        ))}
      </AnimatePresence>
    </div>
  );
}

/**
 * Vertical scroll-triggered parallax depth wrapper using Framer Motion (PC & Mobile).
 * Moves smoothly from +offset to -offset as the element traverses the viewport.
 */
interface ParallaxLayerProps {
  children: React.ReactNode;
  offset?: number;
  className?: string;
}

export function ParallaxLayer({children, offset = 28, className = ''}: ParallaxLayerProps) {
  const ref = useRef<HTMLDivElement>(null);
  const {scrollYProgress} = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const smooth = useSpring(scrollYProgress, {stiffness: 110, damping: 24});
  const y = useTransform(smooth, [0, 1], [offset, -offset]);

  return (
    <div ref={ref} className={`relative ${className}`}>
      <motion.div style={{y}} className="h-full will-change-transform">
        {children}
      </motion.div>
    </div>
  );
}

/**
 * Internal vertical image parallax inside an overflow-hidden photo container.
 * Gives cinema shoots authentic camera tilt/tracking depth on scroll.
 */
interface ParallaxImageFrameProps {
  children: React.ReactNode;
  className?: string;
  intensity?: number;
}

export function ParallaxImageFrame({
  children,
  className = '',
  intensity = 10,
}: ParallaxImageFrameProps) {
  const ref = useRef<HTMLDivElement>(null);
  const {scrollYProgress} = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const smooth = useSpring(scrollYProgress, {stiffness: 100, damping: 24});
  const y = useTransform(smooth, [0, 1], [`-${intensity}%`, `${intensity}%`]);
  const scale = useTransform(smooth, [0, 0.5, 1], [1.14, 1.08, 1.14]);

  return (
    <div ref={ref} className={`relative overflow-hidden ${className}`}>
      <motion.div style={{y, scale}} className="w-full h-full will-change-transform">
        {children}
      </motion.div>
    </div>
  );
}

/**
 * Film-shutter clip-path reveal container triggered by IntersectionObserver (PC & Mobile)
 */
interface ClipRevealFrameProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}

export function ClipRevealFrame({children, className = '', delay = 0}: ClipRevealFrameProps) {
  const {ref, isInView} = useIntersectionObserver<HTMLDivElement>({
    threshold: 0.08,
    once: true,
  });

  return (
    <motion.div
      ref={ref}
      initial={{clipPath: 'inset(10% 0% 10% 0% round 16px)', opacity: 0.2, scale: 0.965}}
      animate={
        isInView
          ? {clipPath: 'inset(0% 0% 0% 0% round 16px)', opacity: 1, scale: 1}
          : {clipPath: 'inset(10% 0% 10% 0% round 16px)', opacity: 0.2, scale: 0.965}
      }
      transition={{duration: 0.92, delay, ease: [0.22, 1, 0.36, 1]}}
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
      setDisplay(Math.round(latest));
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

const CONFETTI_COLORS = ['#FF4500', '#FAFAFA', '#FF7A45', '#D4D4D8', '#FF4500', '#A1A1AA'];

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
      glow: color === '#FF4500' || color === '#FF7A45',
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
                className="absolute top-0 left-0 w-20 h-20 rounded-full border border-[#FF4500]/65 shadow-[0_0_24px_rgba(255,69,0,0.35)]"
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
