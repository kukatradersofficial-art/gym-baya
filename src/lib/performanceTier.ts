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

let currentTier: PerformanceTier = 'high';
let baselineTier: PerformanceTier = 'high';
let initialized = false;
const listeners = new Set<() => void>();

// Rolling frame-time telemetry window so struggling devices automatically adapt
// AND restore richer effects if sustained smooth rendering returns.
let slowFrameStreak = 0;
let fastFrameStreak = 0;
let totalSampledScrollFrames = 0;
let slowSampledScrollFrames = 0;
let dynamicallyDowngraded = false;

function applyTierAttribute(tier: PerformanceTier) {
  if (typeof document !== 'undefined' && document.documentElement) {
    document.documentElement.dataset.perfTier = tier;
  }
}

function setTier(next: PerformanceTier) {
  if (currentTier === next) return;
  currentTier = next;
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

  // Low-RAM (2GB–4GB), low-core mobile, Save-Data, or 2G/3G start on 'lite' compositing
  // while preserving ALL scroll-linked parallax, floating lines, and interactive motion.
  if (
    saveData ||
    isSlowNet ||
    (mem !== undefined && mem <= 4) ||
    (cores !== undefined && cores <= 4 && isTouchViewport)
  ) {
    return 'lite';
  }

  if (isTouchViewport || (cores !== undefined && cores <= 6)) {
    return 'balanced';
  }

  return 'high';
}

export function initPerformanceTier(): PerformanceTier {
  if (initialized) return currentTier;
  initialized = true;
  baselineTier = detectHardwareBaselineTier();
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
 * Called by scrollEngine during active scrolling with real rAF delta ms.
 * - Steps down to 'lite' compositing if a device sustains slow scroll frames (>36ms).
 * - Restores back to baselineTier ('balanced'/'high') if sustained smooth frames (<20ms) return
 *   when the downgrade was triggered dynamically (never overrides prefers-reduced-motion or Save-Data).
 */
export function reportScrollFrameDelta(deltaMs: number) {
  // Ignore tab-switch, idle pauses, or isolated chunk-hydration pauses (> 120ms)
  if (deltaMs <= 0 || deltaMs > 120) return;

  if (currentTier === 'lite') {
    // Allow hysteresis-based restoration when performance genuinely recovers
    if (dynamicallyDowngraded && baselineTier !== 'lite') {
      if (deltaMs <= 20) {
        fastFrameStreak += 1;
        if (fastFrameStreak >= 45) {
          dynamicallyDowngraded = false;
          fastFrameStreak = 0;
          slowFrameStreak = 0;
          totalSampledScrollFrames = 0;
          slowSampledScrollFrames = 0;
          setTier(baselineTier);
        }
      } else if (deltaMs > 30) {
        fastFrameStreak = 0;
      }
    }
    return;
  }

  totalSampledScrollFrames += 1;
  if (deltaMs > 36) {
    slowFrameStreak += 1;
    slowSampledScrollFrames += 1;
    fastFrameStreak = 0;
  } else {
    slowFrameStreak = Math.max(0, slowFrameStreak - 1);
  }

  const isTouch =
    typeof window !== 'undefined' &&
    (window.matchMedia?.('(hover: none) and (pointer: coarse)').matches || window.innerWidth < 768);
  const streakLimit = isTouch ? 8 : 18;
  const sampleMin = isTouch ? 24 : 40;

  if (
    slowFrameStreak >= streakLimit ||
    (totalSampledScrollFrames >= sampleMin && slowSampledScrollFrames / totalSampledScrollFrames > 0.6)
  ) {
    dynamicallyDowngraded = true;
    fastFrameStreak = 0;
    setTier('lite');
  }
}

export function getPerformanceTier(): PerformanceTier {
  if (!initialized) initPerformanceTier();
  return currentTier;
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
