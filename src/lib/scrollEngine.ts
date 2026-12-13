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
  sharedHost: HTMLElement | null;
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
  refCount: number;
}

type ThresholdListener = {
  threshold: number;
  lastState: boolean;
  cb: (passed: boolean) => void;
};

const entries = new Set<TrackedEntry>();
const pendingEntries = new Set<TrackedEntry>();
const sharedSectionMap = new WeakMap<HTMLElement, TrackedEntry>();
const thresholdListeners = new Set<ThresholdListener>();

// Shared global scroll MotionValues (updated in the single read-once rAF loop)
export const globalScrollProgress: MotionValue<number> = motionValue(0);
export const globalSmoothProgress: MotionValue<number> = motionValue(0);
export const globalSmoothVelocity: MotionValue<number> = motionValue(0);

let isStarted = false;
let rafId: number | null = null;
let resizeTimerId: number | null = null;
let idleMeasureTimerId: number | null = null;
let bodyResizeTimerId: number | null = null;
let bodyResizeObserver: ResizeObserver | null = null;

let needsFullMeasure = false;
let lastFrameTime = 0;
let lastScrollY = 0;
let latestScrollY = 0;
let cachedDocHeight = 1;
let cachedViewportHeight = 800;

let globalProgressCurrent = 0;
let globalProgressVel = 0;
let globalProgressEmitted = 0;
let lastScrollActivityMs = 0;

// Smoothly blended tier stiffness/damping factor (0 = high/balanced, 1 = lite)
// so runtime tier changes adapt gradually over ~300ms with zero velocity discontinuities.
let liteBlend = 0;

export function isActivelyScrolling(): boolean {
  if (typeof performance === 'undefined' || lastScrollActivityMs === 0) return false;
  return performance.now() - lastScrollActivityMs < 200;
}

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

function syncEntryRect(entry: TrackedEntry, scrollY: number, vh: number) {
  const rect = entry.el.getBoundingClientRect();
  entry.top = rect.top + scrollY;
  entry.height = Math.max(1, rect.height);
  const target = computeTargetProgress(entry, scrollY, vh);
  if (!entry.initialized) {
    entry.initialized = true;
    entry.current = target;
    entry.velocity = 0;
    entry.lastEmitted = target;
    entry.raw.set(target);
    entry.smooth.set(target);
  }
}

/**
 * Marks a single section entry (or all entries) for measurement in the read-before-write
 * phase at the start of the next single rAF tick — eliminating interleaved read/write layout thrashing.
 */
export function markElementRectDirty(el: HTMLElement | null) {
  if (!el) return;
  const sectionHost = el.closest('section, footer') as HTMLElement | null;
  if (sectionHost) {
    const shared = sharedSectionMap.get(sectionHost);
    if (shared && entries.has(shared)) {
      pendingEntries.add(shared);
      scheduleTick();
      return;
    }
  }
  entries.forEach((entry) => {
    if (entry.el === el || entry.sharedHost === sectionHost) {
      pendingEntries.add(entry);
    }
  });
  scheduleTick();
}

export function scheduleMeasureAll(allowDuringScroll = false) {
  if (typeof window === 'undefined') return;
  if (!allowDuringScroll && isActivelyScrolling()) {
    if (idleMeasureTimerId !== null) window.clearTimeout(idleMeasureTimerId);
    idleMeasureTimerId = window.setTimeout(() => {
      idleMeasureTimerId = null;
      scheduleMeasureAll(true);
    }, 240);
    return;
  }
  needsFullMeasure = true;
  scheduleTick();
}

function tick(now: number) {
  rafId = null;
  if (typeof window === 'undefined') return;

  // =========================================================================
  // PHASE 1: STRICT READ-BEFORE-WRITE (all DOM reads happen BEFORE any writes)
  // =========================================================================
  const scrollY = window.scrollY;
  latestScrollY = scrollY;

  if (needsFullMeasure) {
    needsFullMeasure = false;
    pendingEntries.clear();
    cachedViewportHeight = window.innerHeight || cachedViewportHeight || 800;
    cachedDocHeight = Math.max(
      cachedViewportHeight + 1,
      document.documentElement.scrollHeight || cachedViewportHeight + 1
    );
    entries.forEach((entry) => {
      syncEntryRect(entry, scrollY, cachedViewportHeight);
    });
  } else if (pendingEntries.size > 0) {
    cachedViewportHeight = window.innerHeight || cachedViewportHeight || 800;
    cachedDocHeight = Math.max(
      cachedViewportHeight + 1,
      document.documentElement.scrollHeight || cachedViewportHeight + 1
    );
    const batch = Array.from(pendingEntries);
    pendingEntries.clear();
    for (let i = 0; i < batch.length; i++) {
      const entry = batch[i];
      if (entries.has(entry)) {
        syncEntryRect(entry, scrollY, cachedViewportHeight);
      }
    }
  }

  // =========================================================================
  // PHASE 2: PURE MATH & MOTIONVALUE WRITES (zero DOM layout reads below!)
  // =========================================================================
  const rawDeltaMs = lastFrameTime === 0 ? 16 : now - lastFrameTime;
  const dt = lastFrameTime === 0 ? 0.016 : Math.min(0.05, Math.max(0.004, rawDeltaMs / 1000));
  lastFrameTime = now;

  const vh = cachedViewportHeight;
  const dy = scrollY - lastScrollY;
  lastScrollY = scrollY;

  if (dy !== 0) {
    reportScrollFrameDelta(rawDeltaMs);
  }

  const tier = getPerformanceTier();
  const targetBlend = tier === 'lite' ? 1 : 0;
  // Smoothly transition spring parameters over ~300ms so tier changes never jolt
  const blendStep = Math.min(1, dt * 3.4);
  liteBlend += (targetBlend - liteBlend) * blendStep;

  const isLite = tier === 'lite';
  const restEps = isLite ? 0.003 : tier === 'balanced' ? 0.0014 : 0.0007;
  const velEps = isLite ? 0.014 : tier === 'balanced' ? 0.006 : 0.003;
  const emitEps = isLite ? 0.0026 : tier === 'balanced' ? 0.0014 : 0.0007;

  let anyMoving = false;

  // 1. Update scroll threshold listeners (e.g., Navbar scrolled state)
  thresholdListeners.forEach((listener) => {
    const passed = scrollY > listener.threshold;
    if (passed !== listener.lastState) {
      listener.lastState = passed;
      listener.cb(passed);
    }
  });

  // 2. Update global page scroll progress bar (stiffness: 200, damping: 34, mass: 0.32)
  const maxScroll = Math.max(1, cachedDocHeight - vh);
  const gTarget = clamp01(scrollY / maxScroll);
  {
    const [nx, nv] = stepSpringAnalytical(
      globalProgressCurrent,
      globalProgressVel,
      gTarget,
      200,
      34,
      0.32,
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
    const clampedG = clamp01(globalProgressCurrent);
    if (Math.abs(clampedG - globalProgressEmitted) >= emitEps || clampedG === gTarget) {
      globalProgressEmitted = clampedG;
      globalSmoothProgress.set(clampedG);
    }
  }

  // 3. Update ONLY sections/stages near the current viewport (pure math, zero DOM reads!)
  const margin = isLite ? 90 : 180;
  const viewTop = scrollY - margin;
  const viewBottom = scrollY + vh + margin;

  entries.forEach((entry) => {
    if (!entry.initialized) return;
    const isNear = entry.top + entry.height >= viewTop && entry.top <= viewBottom;
    const target = computeTargetProgress(entry, scrollY, vh);

    if (!isNear) {
      // Offscreen: snap only if meaningfully shifted (prevents waking Framer Motion loop for distant sections)
      if (Math.abs(entry.lastEmitted - target) > 0.025 || (target === 0 && entry.lastEmitted !== 0) || (target === 1 && entry.lastEmitted !== 1)) {
        entry.current = target;
        entry.velocity = 0;
        entry.lastEmitted = target;
        entry.smooth.set(target);
      }
      return;
    }

    // Gradual spring adaptation via liteBlend (zero sudden stiffness jumps)
    const stiffness = entry.spring.stiffness * (1 + 0.18 * liteBlend);
    const damping = entry.spring.damping * (1 + 0.1 * liteBlend);
    const {mass} = entry.spring;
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

  if (anyMoving || needsFullMeasure || pendingEntries.size > 0) {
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
  liteBlend = getPerformanceTier() === 'lite' ? 1 : 0;
  latestScrollY = window.scrollY;
  lastScrollY = latestScrollY;
  cachedViewportHeight = window.innerHeight || 800;

  const onScroll = () => {
    // Zero DOM reads in high-frequency scroll events: simply schedule the single rAF tick
    lastScrollActivityMs = performance.now();
    scheduleTick();
  };

  const onResize = () => {
    if (resizeTimerId !== null) window.clearTimeout(resizeTimerId);
    resizeTimerId = window.setTimeout(() => {
      resizeTimerId = null;
      scheduleMeasureAll(true);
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
        scheduleMeasureAll(false);
      }, 280);
    });
    bodyResizeObserver.observe(document.body);
  }

  scheduleMeasureAll(true);
}

export function subscribeScrollThreshold(threshold: number, cb: (passed: boolean) => void): () => void {
  if (typeof window === 'undefined') return () => {};
  ensureEngineStarted();
  const passed = latestScrollY > threshold;
  const listener: ThresholdListener = {threshold, lastState: passed, cb};
  thresholdListeners.add(listener);
  cb(passed);
  return () => {
    thresholdListeners.delete(listener);
  };
}

/**
 * Subscribes an element to the unified read-before-write scroll engine.
 * When `shareWithSection` is true (default for `section` mode), sibling trackers inside the same
 * `<section>` or `<footer>` automatically deduplicate onto ONE shared spring & ONE DOM rect read,
 * cutting per-frame math in half while keeping background watermarks/lines and foreground content
 * 100% synchronized.
 */
export function useTrackedScrollProgress(
  targetRef: RefObject<HTMLElement | null>,
  mode: ScrollTrackMode,
  spring: SpringPhysics,
  enabled = true,
  shareWithSection = mode === 'section'
): {rawProgress: MotionValue<number>; smoothProgress: MotionValue<number>} {
  const [fallbackValues] = useState(() => ({
    raw: motionValue(mode === 'section' ? 0.5 : 0),
    smooth: motionValue(mode === 'section' ? 0.5 : 0),
  }));

  const [boundValues, setBoundValues] = useState(fallbackValues);

  useEffect(() => {
    if (!enabled) return;
    const el = targetRef.current;
    if (!el || typeof window === 'undefined') return;

    ensureEngineStarted();

    const sectionHost = shareWithSection
      ? (el.closest('section, footer') as HTMLElement | null)
      : null;

    if (sectionHost) {
      const existing = sharedSectionMap.get(sectionHost);
      if (existing && entries.has(existing)) {
        existing.refCount += 1;
        setBoundValues({raw: existing.raw, smooth: existing.smooth});
        return () => {
          existing.refCount -= 1;
          if (existing.refCount <= 0) {
            entries.delete(existing);
            pendingEntries.delete(existing);
            sharedSectionMap.delete(sectionHost);
          }
        };
      }
    }

    const trackedEl = sectionHost ?? el;
    const initialVal = mode === 'section' ? 0.5 : 0;
    const entry: TrackedEntry = {
      el: trackedEl,
      sharedHost: sectionHost,
      mode,
      spring,
      raw: fallbackValues.raw,
      smooth: fallbackValues.smooth,
      top: 0,
      height: 1,
      current: initialVal,
      velocity: 0,
      lastEmitted: initialVal,
      initialized: false,
      refCount: 1,
    };

    entries.add(entry);
    pendingEntries.add(entry);
    if (sectionHost) {
      sharedSectionMap.set(sectionHost, entry);
    }
    setBoundValues(fallbackValues);
    scheduleTick();

    return () => {
      entry.refCount -= 1;
      if (entry.refCount <= 0) {
        entries.delete(entry);
        pendingEntries.delete(entry);
        if (sectionHost && sharedSectionMap.get(sectionHost) === entry) {
          sharedSectionMap.delete(sectionHost);
        }
      }
    };
  }, [enabled, fallbackValues, mode, shareWithSection, spring.damping, spring.mass, spring.stiffness, targetRef]);

  return {rawProgress: boundValues.raw, smoothProgress: boundValues.smooth};
}
