import {useSyncExternalStore} from 'react';

export type PerformanceTier = 'high' | 'balanced' | 'lite';

interface NetworkInformationLike {
  saveData?: boolean;
  effectiveType?: string;
}

type NavigatorWithHints = Navigator & {
  deviceMemory?: number;
  connection?: NetworkInformationLike;
  mozConnection?: NetworkInformationLike;
  webkitConnection?: NetworkInformationLike;
};

const TIER_ORDER: PerformanceTier[] = ['lite', 'balanced', 'high'];

let currentTier: PerformanceTier = 'balanced';
let baselineTier: PerformanceTier = 'balanced';
let initialHardwareTier: PerformanceTier = 'balanced';
let initialized = false;
const listeners = new Set<() => void>();

// Smoothed EMA frame telemetry + hysteresis + cooldown to eliminate unnecessary tier flapping
let emaFrameMs = 16.7;
let steadySampleCount = 0;
let slowSteadyStreak = 0;
let fastSteadyStreak = 0;
let lastTierSwitchMs = 0;
let hydrationIgnoreUntilMs = 0;
let dynamicallyDowngraded = false;

const TIER_SWITCH_COOLDOWN_MS = 4500;

function nowMs(): number {
  return typeof performance !== 'undefined' ? performance.now() : Date.now();
}

function applyTierAttribute(tier: PerformanceTier) {
  if (typeof document !== 'undefined' && document.documentElement) {
    document.documentElement.dataset.perfTier = tier;
  }
}

function setTier(next: PerformanceTier) {
  if (currentTier === next) return;
  currentTier = next;
  lastTierSwitchMs = nowMs();
  applyTierAttribute(next);
  listeners.forEach((cb) => cb());
}

function detectHardwareBaselineTier(): PerformanceTier {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return 'balanced';
  }

  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
    return 'lite';
  }

  const nav = navigator as NavigatorWithHints;
  const mem = typeof nav.deviceMemory === 'number' ? nav.deviceMemory : undefined;
  const cores = typeof nav.hardwareConcurrency === 'number' ? nav.hardwareConcurrency : undefined;
  const conn = nav.connection || nav.mozConnection || nav.webkitConnection;
  const saveData = Boolean(conn?.saveData);
  const netType = conn?.effectiveType || '';
  const isSlowNet = netType === 'slow-2g' || netType === '2g' || netType === '3g';
  const isTouchViewport =
    window.matchMedia?.('(hover: none) and (pointer: coarse)').matches || window.innerWidth < 768;

  // Low-RAM (<= 4GB), low-core PCs/phones (<= 4 cores), Save-Data, or 2G/3G start on 'lite' compositing
  // while preserving ALL scroll-linked parallax typography, watermarks, architectural lines, and sticky galleries.
  if (
    saveData ||
    isSlowNet ||
    (mem !== undefined && mem <= 4) ||
    (cores !== undefined && cores <= 4)
  ) {
    return 'lite';
  }

  // Standard Windows laptops/desktops (<= 8 cores) & mobile touch devices use 'balanced' compositing
  if (isTouchViewport || (cores !== undefined && cores <= 8)) {
    return 'balanced';
  }

  return 'high';
}

export function initPerformanceTier(): PerformanceTier {
  if (initialized) return currentTier;
  initialized = true;
  baselineTier = detectHardwareBaselineTier();
  initialHardwareTier = baselineTier;
  currentTier = baselineTier;
  applyTierAttribute(currentTier);

  if (typeof window !== 'undefined') {
    const nav = navigator as NavigatorWithHints;
    const conn = nav.connection || nav.mozConnection || nav.webkitConnection;
    if (conn && 'addEventListener' in conn && typeof (conn as EventTarget).addEventListener === 'function') {
      (conn as EventTarget).addEventListener('change', () => {
        baselineTier = detectHardwareBaselineTier();
        if (baselineTier === 'lite') {
          dynamicallyDowngraded = false;
          setTier('lite');
        } else if (!dynamicallyDowngraded) {
          setTier(baselineTier);
        }
      });
    }

    const reducedMql = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (reducedMql) {
      const onReducedChange = () => {
        baselineTier = detectHardwareBaselineTier();
        dynamicallyDowngraded = false;
        setTier(baselineTier);
      };
      reducedMql.addEventListener('change', onReducedChange);
    }
  }

  return currentTier;
}

/**
 * Called briefly when a deferred section mounts so one-time React hydration frames
 * are never misread as steady-state scroll lag and never trigger false tier downgrades.
 */
export function markHydrationWindow(durationMs = 260) {
  const until = nowMs() + durationMs;
  if (until > hydrationIgnoreUntilMs) {
    hydrationIgnoreUntilMs = until;
  }
}

/**
 * Called by scrollEngine during active steady-state scrolling with real rAF delta ms.
 * - Ignores tab-switches, idle pauses, and section hydration windows.
 * - Uses an exponential moving average (EMA) + cooldown + single-step hysteresis
 *   so tier changes are gradual, reliable, and never cause oscillation or jumps.
 */
export function reportScrollFrameDelta(deltaMs: number) {
  if (deltaMs <= 4 || deltaMs > 95) return;

  const now = nowMs();
  if (now < hydrationIgnoreUntilMs) return;

  // Smooth EMA prevents isolated 1-frame GC pauses from triggering false tier switches
  emaFrameMs = emaFrameMs * 0.84 + deltaMs * 0.16;
  steadySampleCount += 1;

  if (now - lastTierSwitchMs < TIER_SWITCH_COOLDOWN_MS) return;

  const currentIdx = TIER_ORDER.indexOf(currentTier);
  const baselineIdx = TIER_ORDER.indexOf(baselineTier);

  // Gradual step-down (one tier at a time: high -> balanced -> lite) only on sustained slow scrolling
  if (currentIdx > 0) {
    if (deltaMs > 36) {
      slowSteadyStreak += 1;
      fastSteadyStreak = 0;
    } else if (deltaMs < 24) {
      slowSteadyStreak = Math.max(0, slowSteadyStreak - 2);
    }

    if (
      steadySampleCount >= 24 &&
      (slowSteadyStreak >= 14 || (emaFrameMs > 40 && slowSteadyStreak >= 8))
    ) {
      const nextTier = TIER_ORDER[currentIdx - 1];
      dynamicallyDowngraded = true;
      slowSteadyStreak = 0;
      fastSteadyStreak = 0;
      steadySampleCount = 0;
      setTier(nextTier);
      return;
    }
  }

  // Gradual step-up back toward hardware baselineTier when sustained smooth rendering returns
  if (dynamicallyDowngraded && currentIdx < baselineIdx) {
    if (deltaMs <= 20 && emaFrameMs <= 22) {
      fastSteadyStreak += 1;
      if (fastSteadyStreak >= 55) {
        const nextTier = TIER_ORDER[currentIdx + 1];
        if (nextTier === baselineTier) {
          dynamicallyDowngraded = false;
        }
        fastSteadyStreak = 0;
        slowSteadyStreak = 0;
        steadySampleCount = 0;
        setTier(nextTier);
      }
    } else if (deltaMs > 30) {
      fastSteadyStreak = 0;
    }
  }
}

export function getPerformanceTier(): PerformanceTier {
  if (!initialized) initPerformanceTier();
  return currentTier;
}

/**
 * Returns the initial hardware-detected baseline tier (stable across the session).
 * Structural layout/amplitude choices read this so runtime tier adaptation NEVER causes
 * sudden positional jumps or mid-scroll element popping.
 */
export function getInitialPerformanceTier(): PerformanceTier {
  if (!initialized) initPerformanceTier();
  return initialHardwareTier;
}

export function usePerformanceTier(): PerformanceTier {
  return useSyncExternalStore(
    (cb) => {
      initPerformanceTier();
      listeners.add(cb);
      return () => {
        listeners.delete(cb);
      };
    },
    () => getPerformanceTier(),
    () => 'balanced' as PerformanceTier
  );
}
