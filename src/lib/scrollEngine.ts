import {useEffect, useState, type RefObject} from 'react';
import {motionValue, type MotionValue} from 'motion/react';
import {getPerformanceTier, reportScrollFrameDelta} from './performanceTier';

export type ScrollTrackMode = 'section' | 'hero' | 'sticky';

export interface SpringPhysics {
  stiffness: number;
  damping: number;
  mass: number;
}

interface TrackedEntry {
  el: HTMLElement;
  mode: ScrollTrackMode;
  spring: SpringPhysics;
  raw: MotionValue<number>;
  smooth: MotionValue<number>;
  top: number;
  height: number;
  current: number;
  velocity: number;
  lastEmitted: number;
  initialized: boolean;
}

type ThresholdListener = {
  threshold: number;
  lastState: boolean;
  cb: (passed: boolean) => void;
};

const entries = new Set<TrackedEntry>();
const thresholdListeners = new Set<ThresholdListener>();

// Shared global scroll MotionValues (updated in the single read-once rAF loop)
export const globalScrollProgress: MotionValue<number> = motionValue(0);
export const globalSmoothProgress: MotionValue<number> = motionValue(0);
export const globalSmoothVelocity: MotionValue<number> = motionValue(0);

let isStarted = false;
let rafId: number | null = null;
let measureRafId: number | null = null;
let resizeTimerId: number | null = null;
let bodyResizeObserver: ResizeObserver | null = null;

let lastFrameTime = 0;
let lastScrollY = 0;
let latestScrollY = 0;
let cachedDocHeight = 1;
let cachedViewportHeight = 800;

let globalProgressCurrent = 0;
let globalProgressVel = 0;
let globalVelocityCurrent = 0;
let globalVelocityVel = 0;
let lastScrollEventTime = 0;
let rawScrollVelocity = 0;
let bodyResizeTimerId: number | null = null;

function clamp01(value: number): number {
  if (!Number.isFinite(value) || value <= 0) return 0;
  if (value >= 1) return 1;
  return value;
}

/**
 * Exact closed-form analytical step for a damped harmonic oscillator:
 *   m * x'' + c * x' + k * (x - target) = 0
 * Unconditionally stable at ANY frame rate (15fps..240fps) and ANY damping/mass ratio,
 * producing silky critically/overdamped motion identical to Framer Motion springs with
 * zero divergence and guaranteed convergence to target.
 */
function stepSpringAnalytical(
  x: number,
  v: number,
  target: number,
  stiffness: number,
  damping: number,
  mass: number,
  dt: number
): [number, number] {
  if (!Number.isFinite(x) || !Number.isFinite(v)) {
    return [target, 0];
  }
  const dx = x - target;
  const gamma = damping / (2 * mass);
  const w0Sq = stiffness / mass;
  const disc = gamma * gamma - w0Sq;

  if (disc > 1e-6) {
    // Overdamped (all MAX FITNESS scroll presets fall here: zero overshoot, zero jitter)
    const beta = Math.sqrt(disc);
    const r1 = -gamma + beta;
    const r2 = -gamma - beta;
    const c1 = (v - r2 * dx) / (r1 - r2);
    const c2 = dx - c1;
    const e1 = Math.exp(r1 * dt);
    const e2 = Math.exp(r2 * dt);
    const nextX = target + c1 * e1 + c2 * e2;
    const nextV = c1 * r1 * e1 + c2 * r2 * e2;
    return [nextX, nextV];
  }

  if (disc < -1e-6) {
    // Underdamped
    const wd = Math.sqrt(-disc);
    const decay = Math.exp(-gamma * dt);
    const cos = Math.cos(wd * dt);
    const sin = Math.sin(wd * dt);
    const a = dx;
    const b = (v + gamma * dx) / wd;
    const nextX = target + decay * (a * cos + b * sin);
    const nextV = decay * ((b * wd - a * gamma) * cos - (a * wd + b * gamma) * sin);
    return [nextX, nextV];
  }

  // Critically damped
  const decay = Math.exp(-gamma * dt);
  const c1 = dx;
  const c2 = v + gamma * dx;
  const nextX = target + (c1 + c2 * dt) * decay;
  const nextV = (c2 - gamma * (c1 + c2 * dt)) * decay;
  return [nextX, nextV];
}

function computeTargetProgress(entry: TrackedEntry, scrollY: number, vh: number): number {
  if (entry.mode === 'hero') {
    const span = Math.max(1, entry.height);
    return clamp01((scrollY - entry.top) / span);
  }
  if (entry.mode === 'sticky') {
    const span = Math.max(1, entry.height - vh);
    return clamp01((scrollY - entry.top) / span);
  }
  // 'section': equivalent to Framer Motion offset: ['start end', 'end start']
  const span = Math.max(1, vh + entry.height);
  return clamp01((scrollY + vh - entry.top) / span);
}

function measureAllNow() {
  measureRafId = null;
  if (typeof window === 'undefined') return;
  const scrollY = window.scrollY;
  latestScrollY = scrollY;
  cachedViewportHeight = window.innerHeight || 800;
  cachedDocHeight = Math.max(
    cachedViewportHeight + 1,
    document.documentElement.scrollHeight || cachedViewportHeight + 1
  );

  entries.forEach((entry) => {
    const rect = entry.el.getBoundingClientRect();
    entry.top = rect.top + scrollY;
    entry.height = Math.max(1, rect.height);
    const target = computeTargetProgress(entry, scrollY, cachedViewportHeight);
    entry.raw.set(target);
    if (!entry.initialized) {
      entry.initialized = true;
      entry.current = target;
      entry.velocity = 0;
      entry.lastEmitted = target;
      entry.smooth.set(target);
    }
  });

  // Also sync global progress and threshold listeners immediately
  const maxScroll = Math.max(1, cachedDocHeight - cachedViewportHeight);
  const gTarget = clamp01(scrollY / maxScroll);
  globalScrollProgress.set(gTarget);
  if (globalProgressCurrent === 0 && gTarget > 0) {
    globalProgressCurrent = gTarget;
    globalSmoothProgress.set(gTarget);
  }

  thresholdListeners.forEach((listener) => {
    const passed = scrollY > listener.threshold;
    if (passed !== listener.lastState) {
      listener.lastState = passed;
      listener.cb(passed);
    }
  });
}

export function scheduleMeasureAll() {
  if (typeof window === 'undefined') return;
  if (measureRafId !== null) return;
  measureRafId = window.requestAnimationFrame(measureAllNow);
}

function tick(now: number) {
  rafId = null;
  if (typeof window === 'undefined') return;

  const rawDeltaMs = lastFrameTime === 0 ? 16 : now - lastFrameTime;
  const dt = lastFrameTime === 0 ? 0.016 : Math.min(0.05, Math.max(0.004, rawDeltaMs / 1000));
  lastFrameTime = now;

  // ZERO DOM layout reads inside rAF: latestScrollY is captured in the pre-rAF passive scroll event!
  const scrollY = latestScrollY;
  const vh = cachedViewportHeight;
  const dy = scrollY - lastScrollY;
  lastScrollY = scrollY;

  if (dy !== 0) {
    reportScrollFrameDelta(rawDeltaMs);
    rawScrollVelocity = Math.max(-2400, Math.min(2400, dy / dt));
    lastScrollEventTime = now;
  } else if (now - lastScrollEventTime > 40) {
    rawScrollVelocity = 0;
  }

  const isLite = getPerformanceTier() === 'lite';
  const restEps = isLite ? 0.0014 : 0.0004;
  const velEps = isLite ? 0.008 : 0.002;
  const emitEps = isLite ? 0.0012 : 0.0003;

  let anyMoving = false;

  // 1. Update scroll threshold listeners (e.g., Navbar scrolled state)
  thresholdListeners.forEach((listener) => {
    const passed = scrollY > listener.threshold;
    if (passed !== listener.lastState) {
      listener.lastState = passed;
      listener.cb(passed);
    }
  });

  // 2. Update global page scroll progress bar (stiffness: 180, damping: 32, mass: 0.35)
  const maxScroll = Math.max(1, cachedDocHeight - vh);
  const gTarget = clamp01(scrollY / maxScroll);
  globalScrollProgress.set(gTarget);
  {
    const [nx, nv] = stepSpringAnalytical(
      globalProgressCurrent,
      globalProgressVel,
      gTarget,
      180,
      32,
      0.35,
      dt
    );
    globalProgressCurrent = nx;
    globalProgressVel = nv;
    if (Math.abs(globalProgressCurrent - gTarget) < restEps && Math.abs(globalProgressVel) < velEps) {
      globalProgressCurrent = gTarget;
      globalProgressVel = 0;
    } else {
      anyMoving = true;
    }
    globalSmoothProgress.set(clamp01(globalProgressCurrent));
  }

  // 3. Update global velocity aura spring (skipped on lite tier where aura is disabled)
  if (!isLite) {
    const [nx, nv] = stepSpringAnalytical(
      globalVelocityCurrent,
      globalVelocityVel,
      rawScrollVelocity,
      90,
      28,
      0.7,
      dt
    );
    globalVelocityCurrent = nx;
    globalVelocityVel = nv;
    if (
      Math.abs(globalVelocityCurrent - rawScrollVelocity) < 0.5 &&
      Math.abs(globalVelocityVel) < 2 &&
      rawScrollVelocity === 0
    ) {
      globalVelocityCurrent = 0;
      globalVelocityVel = 0;
    } else {
      anyMoving = true;
    }
    globalSmoothVelocity.set(globalVelocityCurrent);
  } else if (globalVelocityCurrent !== 0) {
    globalVelocityCurrent = 0;
    globalVelocityVel = 0;
    globalSmoothVelocity.set(0);
  }

  // 4. Update ONLY sections/stages near the current viewport (pure math, zero DOM reads!)
  const margin = isLite ? 140 : 320;
  const viewTop = scrollY - margin;
  const viewBottom = scrollY + vh + margin;

  entries.forEach((entry) => {
    const isNear = entry.top + entry.height >= viewTop && entry.top <= viewBottom;
    const target = computeTargetProgress(entry, scrollY, vh);

    if (!isNear) {
      // Offscreen: snap silently once so when scrolled back into view there's zero jump, then stay dormant
      if (entry.lastEmitted !== target) {
        entry.current = target;
        entry.velocity = 0;
        entry.lastEmitted = target;
        entry.raw.set(target);
        entry.smooth.set(target);
      }
      return;
    }

    entry.raw.set(target);
    const {stiffness, damping, mass} = entry.spring;
    const [nx, nv] = stepSpringAnalytical(
      entry.current,
      entry.velocity,
      target,
      stiffness,
      damping,
      mass,
      dt
    );
    entry.current = nx;
    entry.velocity = nv;

    if (Math.abs(entry.current - target) < restEps && Math.abs(entry.velocity) < velEps) {
      entry.current = target;
      entry.velocity = 0;
    } else {
      anyMoving = true;
    }

    const clamped = clamp01(entry.current);
    if (Math.abs(clamped - entry.lastEmitted) >= emitEps || clamped === target) {
      entry.lastEmitted = clamped;
      entry.smooth.set(clamped);
    }
  });

  if (anyMoving) {
    rafId = window.requestAnimationFrame(tick);
  } else {
    lastFrameTime = 0;
  }
}

function scheduleTick() {
  if (typeof window === 'undefined') return;
  if (rafId !== null) return;
  rafId = window.requestAnimationFrame(tick);
}

function ensureEngineStarted() {
  if (isStarted || typeof window === 'undefined') return;
  isStarted = true;
  latestScrollY = window.scrollY;
  lastScrollY = latestScrollY;
  cachedViewportHeight = window.innerHeight || 800;

  const onScroll = () => {
    // Capture scrollY during passive scroll event (pre-rAF, before any style writes = zero forced layout!)
    latestScrollY = window.scrollY;
    scheduleTick();
  };

  const onResize = () => {
    if (resizeTimerId !== null) window.clearTimeout(resizeTimerId);
    resizeTimerId = window.setTimeout(() => {
      resizeTimerId = null;
      scheduleMeasureAll();
      scheduleTick();
    }, 150);
  };

  window.addEventListener('scroll', onScroll, {passive: true});
  window.addEventListener('resize', onResize, {passive: true});
  window.addEventListener('orientationchange', onResize, {passive: true});

  if (typeof ResizeObserver !== 'undefined' && document.body) {
    bodyResizeObserver = new ResizeObserver(() => {
      if (bodyResizeTimerId !== null) window.clearTimeout(bodyResizeTimerId);
      bodyResizeTimerId = window.setTimeout(() => {
        bodyResizeTimerId = null;
        scheduleMeasureAll();
      }, 180);
    });
    bodyResizeObserver.observe(document.body);
  }

  scheduleMeasureAll();
}

export function subscribeScrollThreshold(threshold: number, cb: (passed: boolean) => void): () => void {
  if (typeof window === 'undefined') return () => {};
  ensureEngineStarted();
  const passed = window.scrollY > threshold;
  const listener: ThresholdListener = {threshold, lastState: passed, cb};
  thresholdListeners.add(listener);
  cb(passed);
  return () => {
    thresholdListeners.delete(listener);
  };
}

export function useTrackedScrollProgress(
  targetRef: RefObject<HTMLElement | null>,
  mode: ScrollTrackMode,
  spring: SpringPhysics,
  enabled = true
): {rawProgress: MotionValue<number>; smoothProgress: MotionValue<number>} {
  const [values] = useState(() => ({
    raw: motionValue(mode === 'section' ? 0.5 : 0),
    smooth: motionValue(mode === 'section' ? 0.5 : 0),
  }));

  useEffect(() => {
    if (!enabled) return;
    const el = targetRef.current;
    if (!el || typeof window === 'undefined') return;

    ensureEngineStarted();

    const initialVal = mode === 'section' ? 0.5 : 0;
    const entry: TrackedEntry = {
      el,
      mode,
      spring,
      raw: values.raw,
      smooth: values.smooth,
      top: 0,
      height: 1,
      current: initialVal,
      velocity: 0,
      lastEmitted: initialVal,
      initialized: false,
    };

    entries.add(entry);
    scheduleMeasureAll();
    scheduleTick();

    return () => {
      entries.delete(entry);
    };
  }, [enabled, mode, spring.damping, spring.mass, spring.stiffness, targetRef, values]);

  return {rawProgress: values.raw, smoothProgress: values.smooth};
}
