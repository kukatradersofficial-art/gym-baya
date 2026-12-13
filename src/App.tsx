import React, {lazy, startTransition, Suspense, useCallback, useEffect, useRef, useState} from 'react';
import {MotionConfig} from 'motion/react';
import {
  ScrollProgressRail,
  ScrollSurfProvider,
} from './components/CinematicEffects';
import {HeroSection} from './components/HeroSection';
import {MobileStickyBar} from './components/MobileStickyBar';
import {Navbar} from './components/Navbar';
import {PreloaderCurtain} from './components/PreloaderCurtain';
import {getLiveIstGymStatus, type LiveGymStatus} from './data/gymData';
import {initPerformanceTier, markHydrationWindow} from './lib/performanceTier';
import {isActivelyScrolling} from './lib/scrollEngine';

// Code-split all below-the-fold sections & modals so budget Android phones and ordinary PCs
// only download, parse, and hydrate the above-the-fold Hero + Navbar on initial paint.
const loadMembershipSection = () =>
  import('./components/MembershipSection').then((m) => ({default: m.MembershipSection}));
const loadFacilitySection = () =>
  import('./components/FacilitySection').then((m) => ({default: m.FacilitySection}));
const loadCinemaLookbookSection = () =>
  import('./components/CinemaLookbookSection').then((m) => ({default: m.CinemaLookbookSection}));
const loadTrainingDisciplinesSection = () =>
  import('./components/TrainingDisciplinesSection').then((m) => ({
    default: m.TrainingDisciplinesSection,
  }));
const loadGoalPlannerSection = () =>
  import('./components/GoalPlannerSection').then((m) => ({default: m.GoalPlannerSection}));
const loadNutritionSection = () =>
  import('./components/NutritionSection').then((m) => ({default: m.NutritionSection}));
const loadMemberSuccessStoriesSection = () =>
  import('./components/MemberSuccessStoriesSection').then((m) => ({
    default: m.MemberSuccessStoriesSection,
  }));
const loadLocationSection = () =>
  import('./components/LocationSection').then((m) => ({default: m.LocationSection}));
const loadFooter = () => import('./components/Footer').then((m) => ({default: m.Footer}));
const loadTrialModal = () =>
  import('./components/TrialModal').then((m) => ({default: m.TrialModal}));

const MembershipSection = lazy(loadMembershipSection);
const FacilitySection = lazy(loadFacilitySection);
const CinemaLookbookSection = lazy(loadCinemaLookbookSection);
const TrainingDisciplinesSection = lazy(loadTrainingDisciplinesSection);
const GoalPlannerSection = lazy(loadGoalPlannerSection);
const NutritionSection = lazy(loadNutritionSection);
const MemberSuccessStoriesSection = lazy(loadMemberSuccessStoriesSection);
const LocationSection = lazy(loadLocationSection);
const Footer = lazy(loadFooter);
const TrialModal = lazy(loadTrialModal);

// Ordered section chunk prefetchers: fetched silently one-by-one during idle time so JS modules
// are already cached in memory BEFORE any section mounts — eliminating Suspense stalls mid-scroll.
const ORDERED_SECTION_LOADERS: Array<{id: string; load: () => Promise<unknown>}> = [
  {id: 'membership', load: loadMembershipSection},
  {id: 'facility', load: loadFacilitySection},
  {id: 'lookbook', load: loadCinemaLookbookSection},
  {id: 'training', load: loadTrainingDisciplinesSection},
  {id: 'planner', load: loadGoalPlannerSection},
  {id: 'nutrition', load: loadNutritionSection},
  {id: 'stories', load: loadMemberSuccessStoriesSection},
  {id: 'location', load: loadLocationSection},
  {id: 'footer-stage', load: loadFooter},
];

const prefetchedIds = new Set<string>();
function prefetchSectionChunk(id: string) {
  if (prefetchedIds.has(id)) return;
  const entry = ORDERED_SECTION_LOADERS.find((item) => item.id === id);
  if (!entry) return;
  prefetchedIds.add(id);
  entry.load().catch(() => {
    prefetchedIds.delete(id);
  });
}

// ============================================================================
// Serialized Progressive Section Mount Queue
// Ensures AT MOST ONE heavy section mounts per turn, preventing simultaneous
// 3-4 section hydration avalanches (which caused 160-427ms Layout/Style freezes)
// while still preparing nearby sections BEFORE they enter the visible viewport.
// ============================================================================
interface MountRequest {
  id: string;
  priority: 'urgent' | 'background';
  order: number;
  mount: () => void;
}

const sectionMountCallbacks = new Map<string, {order: number; mount: () => void}>();
const mountedSectionIds = new Set<string>();
const pendingMountQueue = new Map<string, MountRequest>();
let queuePumpTimerId: number | null = null;
let queuePumpIdleId: number | null = null;
let lastMountTimestampMs = 0;
let deferredGlobalBound = false;

function scheduleIdleOrTimeout(cb: () => void, delayMs: number, timeoutMs: number) {
  if (typeof window === 'undefined') return;
  if (queuePumpTimerId !== null) window.clearTimeout(queuePumpTimerId);
  if (queuePumpIdleId !== null && 'cancelIdleCallback' in window) {
    (window as Window & {cancelIdleCallback: (id: number) => void}).cancelIdleCallback(queuePumpIdleId);
    queuePumpIdleId = null;
  }

  queuePumpTimerId = window.setTimeout(() => {
    queuePumpTimerId = null;
    if ('requestIdleCallback' in window) {
      queuePumpIdleId = (
        window as Window & {
          requestIdleCallback: (fn: () => void, opts?: {timeout: number}) => number;
        }
      ).requestIdleCallback(
        () => {
          queuePumpIdleId = null;
          cb();
        },
        {timeout: timeoutMs}
      );
    } else {
      cb();
    }
  }, delayMs);
}

function pickNextMountRequest(): MountRequest | null {
  let best: MountRequest | null = null;
  pendingMountQueue.forEach((req) => {
    if (mountedSectionIds.has(req.id)) {
      pendingMountQueue.delete(req.id);
      return;
    }
    if (!best) {
      best = req;
      return;
    }
    // Urgent (viewport-approaching or anchor-targeted) always beats background warm-up
    if (req.priority === 'urgent' && best.priority !== 'urgent') {
      best = req;
      return;
    }
    if (req.priority === best.priority && req.order < best.order) {
      best = req;
    }
  });
  return best;
}

function pumpMountQueue() {
  const next = pickNextMountRequest();
  if (!next) return;

  const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const elapsed = now - lastMountTimestampMs;

  if (next.priority === 'background') {
    // Never interrupt active scroll swipes/wheel bursts with non-urgent background hydration
    if (isActivelyScrolling()) {
      scheduleIdleOrTimeout(pumpMountQueue, 240, 1200);
      return;
    }
    // Space out background mounts by >= 220ms so main thread & image decoder stay completely responsive
    const minBgGap = 220;
    if (elapsed < minBgGap) {
      scheduleIdleOrTimeout(pumpMountQueue, minBgGap - elapsed, 900);
      return;
    }
  } else {
    // Urgent (approaching viewport): still enforce a minimum 55ms / 1-frame breathing gap
    // between consecutive section commits so two heavy sections NEVER combine into one 200ms spike
    const minUrgentGap = 55;
    if (elapsed < minUrgentGap) {
      if (queuePumpTimerId !== null) window.clearTimeout(queuePumpTimerId);
      queuePumpTimerId = window.setTimeout(() => {
        queuePumpTimerId = null;
        window.requestAnimationFrame(pumpMountQueue);
      }, minUrgentGap - elapsed);
      return;
    }
  }

  pendingMountQueue.delete(next.id);
  mountedSectionIds.add(next.id);
  lastMountTimestampMs = now;

  // Inform adaptive tier telemetry that a one-time section hydration commit is occurring
  markHydrationWindow(240);
  // Pre-warm the NEXT section's JS chunk immediately while this one commits
  const nextOrderEntry = ORDERED_SECTION_LOADERS[next.order + 1];
  if (nextOrderEntry) {
    prefetchSectionChunk(nextOrderEntry.id);
  }

  // Commit inside startTransition so active user interactions/scrolling stay high priority
  startTransition(() => {
    next.mount();
  });

  // Schedule the next item in the queue gently on a future frame
  if (pendingMountQueue.size > 0) {
    const remaining = pickNextMountRequest();
    if (remaining?.priority === 'urgent') {
      if (queuePumpTimerId !== null) window.clearTimeout(queuePumpTimerId);
      queuePumpTimerId = window.setTimeout(() => {
        queuePumpTimerId = null;
        window.requestAnimationFrame(pumpMountQueue);
      }, 60);
    } else {
      scheduleIdleOrTimeout(pumpMountQueue, 260, 1400);
    }
  }
}

function enqueueSectionMount(id: string, priority: 'urgent' | 'background') {
  if (mountedSectionIds.has(id)) return;
  const reg = sectionMountCallbacks.get(id);
  if (!reg) return;

  prefetchSectionChunk(id);

  const existing = pendingMountQueue.get(id);
  if (existing) {
    if (priority === 'urgent' && existing.priority !== 'urgent') {
      existing.priority = 'urgent';
    }
  } else {
    pendingMountQueue.set(id, {
      id,
      priority,
      order: reg.order,
      mount: reg.mount,
    });
  }

  if (priority === 'urgent') {
    if (queuePumpTimerId === null && queuePumpIdleId === null) {
      window.requestAnimationFrame(pumpMountQueue);
    }
  } else if (queuePumpTimerId === null && queuePumpIdleId === null) {
    scheduleIdleOrTimeout(pumpMountQueue, 180, 1200);
  }
}

function resolveSectionIdForHash(hashId: string): string {
  if (hashId === 'schedule') return 'location';
  if (hashId === 'google-review-reward') return 'stories';
  return hashId;
}

function ensureDeferredNavigationListeners() {
  if (deferredGlobalBound || typeof window === 'undefined') return;
  deferredGlobalBound = true;

  const handleTargetHash = (rawHash: string) => {
    const clean = rawHash.replace(/^#/, '');
    if (!clean || clean === 'top') return;
    const targetId = resolveSectionIdForHash(clean);
    const targetEntry = sectionMountCallbacks.get(targetId);

    // Mount the target section FIRST, then gently enqueue preceding sections sequentially
    // instead of committing all 9 sections in one 400ms synchronous burst.
    if (targetEntry && !mountedSectionIds.has(targetId)) {
      enqueueSectionMount(targetId, 'urgent');
    }
    if (targetEntry) {
      sectionMountCallbacks.forEach((entry, id) => {
        if (entry.order < targetEntry.order && !mountedSectionIds.has(id)) {
          enqueueSectionMount(id, 'urgent');
        }
      });
    }

    // If navigating to a nested sub-anchor (#schedule inside #location, #google-review-reward inside #stories)
    // before its host section mounts, native hash scroll finds no element; scroll once it mounts.
    if (clean !== targetId && !document.getElementById(clean)) {
      let attempts = 0;
      const tryScrollNestedAnchor = () => {
        const nestedEl = document.getElementById(clean);
        if (nestedEl) {
          nestedEl.scrollIntoView({behavior: 'smooth', block: 'start'});
          return;
        }
        attempts += 1;
        if (attempts < 40) {
          window.setTimeout(tryScrollNestedAnchor, 50);
        }
      };
      window.setTimeout(tryScrollNestedAnchor, 60);
    }
  };

  window.addEventListener('hashchange', () => {
    handleTargetHash(window.location.hash);
  });

  document.addEventListener(
    'click',
    (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const anchor = target?.closest?.('a[href^="#"]') as HTMLAnchorElement | null;
      if (!anchor) return;
      const href = anchor.getAttribute('href') || '';
      handleTargetHash(href);
    },
    {passive: true, capture: true}
  );
}

interface DeferredSectionProps {
  id: string;
  order: number;
  minHeightClass: string;
  children: React.ReactNode;
}

/**
 * Reserves accurate dark obsidian section height so anchor jumps work immediately with zero CLS,
 * prefetches JS chunks ahead of time, and hydrates strictly ONE section per frame/idle slot
 * through the centralized serialized mount queue so below-the-fold mounting never causes scroll stalls.
 */
function DeferredSection({
  id,
  order,
  minHeightClass,
  children,
}: DeferredSectionProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [shouldMount, setShouldMount] = useState(() => {
    if (typeof window === 'undefined') return true;
    const hashTarget = resolveSectionIdForHash(window.location.hash.replace(/^#/, ''));
    if (hashTarget === id) {
      mountedSectionIds.add(id);
      return true;
    }
    return false;
  });

  useEffect(() => {
    if (shouldMount) {
      mountedSectionIds.add(id);
      return;
    }

    let cancelled = false;
    const doMount = () => {
      if (!cancelled) setShouldMount(true);
    };

    ensureDeferredNavigationListeners();
    sectionMountCallbacks.set(id, {order, mount: doMount});

    // Two-stage viewport proximity observer:
    // 1. Far margin (1200px): silently prefetch JS chunk only (zero DOM/layout work).
    // 2. Near margin (650px mobile / 800px desktop): enqueue urgent serialized mount BEFORE entering view.
    let prefetchObserver: IntersectionObserver | null = null;
    let mountObserver: IntersectionObserver | null = null;

    if (hostRef.current && typeof IntersectionObserver !== 'undefined') {
      const nearMargin = window.innerWidth < 768 ? '650px 0px' : '820px 0px';

      prefetchObserver = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            prefetchSectionChunk(id);
            prefetchObserver?.disconnect();
          }
        },
        {rootMargin: '1300px 0px'}
      );
      prefetchObserver.observe(hostRef.current);

      mountObserver = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            enqueueSectionMount(id, 'urgent');
            mountObserver?.disconnect();
          }
        },
        {rootMargin: nearMargin}
      );
      mountObserver.observe(hostRef.current);
    }

    return () => {
      cancelled = true;
      sectionMountCallbacks.delete(id);
      pendingMountQueue.delete(id);
      prefetchObserver?.disconnect();
      mountObserver?.disconnect();
    };
  }, [id, order, shouldMount]);

  if (!shouldMount) {
    return (
      <div
        ref={hostRef}
        id={id}
        aria-busy="true"
        className={`bg-[#0A0A0C] border-b border-white/[0.06] ${minHeightClass}`}
      />
    );
  }

  return (
    <Suspense
      fallback={
        <div
          id={id}
          aria-busy="true"
          className={`bg-[#0A0A0C] border-b border-white/[0.06] ${minHeightClass}`}
        />
      }
    >
      {children}
    </Suspense>
  );
}

export default function App() {
  const [liveStatus, setLiveStatus] = useState<LiveGymStatus>(() => getLiveIstGymStatus());
  const [trialModalOpen, setTrialModalOpen] = useState(false);

  const handleOpenTrialModal = useCallback(() => {
    setTrialModalOpen(true);
  }, []);

  const handleCloseTrialModal = useCallback(() => {
    setTrialModalOpen(false);
  }, []);

  useEffect(() => {
    initPerformanceTier();
  }, []);

  // Progressive background preparation: once Hero settles, gently prefetch chunks and warm up
  // sections strictly ONE AT A TIME during idle windows (paused immediately during active scroll).
  useEffect(() => {
    if (typeof window === 'undefined') return;
    let cancelled = false;
    let idx = 0;
    let timerId: number | null = null;

    const warmNext = () => {
      if (cancelled || idx >= ORDERED_SECTION_LOADERS.length) return;
      if (isActivelyScrolling()) {
        timerId = window.setTimeout(warmNext, 300);
        return;
      }
      const item = ORDERED_SECTION_LOADERS[idx];
      idx += 1;
      prefetchSectionChunk(item.id);
      // Progressively warm up nearby sections one-by-one through the serialized queue
      enqueueSectionMount(item.id, 'background');
      timerId = window.setTimeout(warmNext, 420);
    };

    // Wait 550ms after initial paint so Hero LCP & entrance animations finish completely uncontested
    timerId = window.setTimeout(warmNext, 550);

    return () => {
      cancelled = true;
      if (timerId !== null) window.clearTimeout(timerId);
    };
  }, []);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setLiveStatus(getLiveIstGymStatus());
    }, 60_000);
    return () => window.clearInterval(interval);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <ScrollSurfProvider>
        <div className="relative min-h-screen bg-[#0A0A0C] text-[#FAFAFA]">
          <ScrollProgressRail />

          <PreloaderCurtain />

          <Navbar liveStatus={liveStatus} onOpenTrialModal={handleOpenTrialModal} />

          <main className="relative z-10 overflow-x-clip">
            <HeroSection
              liveStatus={liveStatus}
              onOpenTrialModal={handleOpenTrialModal}
            />

            <DeferredSection id="membership" order={0} minHeightClass="min-h-[1040px] lg:min-h-[820px]">
              <MembershipSection onOpenTrialModal={handleOpenTrialModal} />
            </DeferredSection>

            <DeferredSection id="facility" order={1} minHeightClass="min-h-[960px] lg:min-h-[780px]">
              <FacilitySection />
            </DeferredSection>

            <DeferredSection id="lookbook" order={2} minHeightClass="min-h-[680px] md:min-h-[245vh]">
              <CinemaLookbookSection />
            </DeferredSection>

            <DeferredSection id="training" order={3} minHeightClass="min-h-[760px] md:min-h-[250vh]">
              <TrainingDisciplinesSection />
            </DeferredSection>

            <DeferredSection id="planner" order={4} minHeightClass="min-h-[980px] lg:min-h-[760px]">
              <GoalPlannerSection />
            </DeferredSection>

            <DeferredSection id="nutrition" order={5} minHeightClass="min-h-[960px] lg:min-h-[720px]">
              <NutritionSection />
            </DeferredSection>

            <DeferredSection id="stories" order={6} minHeightClass="min-h-[1280px] lg:min-h-[920px]">
              <MemberSuccessStoriesSection />
            </DeferredSection>

            <DeferredSection id="location" order={7} minHeightClass="min-h-[860px] lg:min-h-[700px]">
              <LocationSection liveStatus={liveStatus} />
            </DeferredSection>
          </main>

          <DeferredSection id="footer-stage" order={8} minHeightClass="min-h-[420px] md:min-h-[340px]">
            <Footer />
          </DeferredSection>

          <MobileStickyBar />

          {trialModalOpen && (
            <Suspense fallback={null}>
              <TrialModal open={trialModalOpen} onClose={handleCloseTrialModal} />
            </Suspense>
          )}
        </div>
      </ScrollSurfProvider>
    </MotionConfig>
  );
}
