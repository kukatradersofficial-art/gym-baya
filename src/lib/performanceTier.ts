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
let initialized = false;
const listeners = new Set<() => void>();

// Rolling frame-time telemetry window so struggling devices automatically adapt
// based on REAL observed frame pacing rather than User-Agent assumptions.
let slowFrameStreak = 0;
let totalSampledScrollFrames = 0;
let slowSampledScrollFrames = 0;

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

function detectInitialTier(): PerformanceTier {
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

  // Low-RAM (2GB–4GB), low-core, Save-Data, or 2G/3G devices immediately get lighter compositing
  // while retaining ALL scroll-linked parallax, floating lines, and interactive motion.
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
  currentTier = detectInitialTier();
  applyTierAttribute(currentTier);

  if (typeof window !== 'undefined') {
    const nav = navigator as NavigatorWithHints;
    const conn = nav.connection || nav.mozConnection || nav.webkitConnection;
    if (conn && 'addEventListener' in conn && typeof (conn as EventTarget).addEventListener === 'function') {
      (conn as EventTarget).addEventListener('change', () => {
        const next = detectInitialTier();
        if (next === 'lite') setTier('lite');
      });
    }
  }

  return currentTier;
}

/**
 * Called by scrollEngine during active scrolling with real rAF delta ms.
 * If a device consistently exceeds a 34ms frame budget (~<30 FPS) during real scrolling,
 * automatically steps down to 'lite' compositing while keeping all parallax motion active.
 */
export function reportScrollFrameDelta(deltaMs: number) {
  if (currentTier === 'lite') return;
  // Ignore tab-switch, idle pauses, or isolated chunk-hydration pauses (> 120ms)
  if (deltaMs <= 0 || deltaMs > 120) return;

  totalSampledScrollFrames += 1;
  if (deltaMs > 36) {
    slowFrameStreak += 1;
    slowSampledScrollFrames += 1;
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
