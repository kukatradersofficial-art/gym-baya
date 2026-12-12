import React, {lazy, Suspense, useEffect, useRef, useState} from 'react';
import {MotionConfig} from 'motion/react';
import {
  AmbientCursorSpotlight,
  CustomMagneticCursor,
  GlobalClickGloss,
  ScrollEnergyAura,
  ScrollProgressRail,
  ScrollSurfProvider,
} from './components/CinematicEffects';
import {HeroSection} from './components/HeroSection';
import {MobileStickyBar} from './components/MobileStickyBar';
import {Navbar} from './components/Navbar';
import {PreloaderCurtain} from './components/PreloaderCurtain';
import {getLiveIstGymStatus, type LiveGymStatus} from './data/gymData';
import {initPerformanceTier} from './lib/performanceTier';
import {scheduleMeasureAll} from './lib/scrollEngine';

// Code-split all below-the-fold sections & modals so budget Android phones and 3G/4G connections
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

function NotifyScrollMeasure({children}: {children: React.ReactNode}) {
  useEffect(() => {
    scheduleMeasureAll();
  }, []);
  return <>{children}</>;
}

interface DeferredSectionProps {
  id: string;
  minHeightClass: string;
  eagerAfterIdleMs?: number;
  children: React.ReactNode;
}

// Shared single listener hub so 9 DeferredSections never register 18 duplicate global listeners
const deferredActivators = new Map<string, () => void>();
let deferredGlobalBound = false;

function ensureDeferredNavigationListeners() {
  if (deferredGlobalBound || typeof window === 'undefined') return;
  deferredGlobalBound = true;

  window.addEventListener('hashchange', () => {
    const hashId = window.location.hash.replace(/^#/, '');
    if (hashId) {
      deferredActivators.get(hashId)?.();
    }
  });

  document.addEventListener(
    'click',
    (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const anchor = target?.closest?.('a[href^="#"]') as HTMLAnchorElement | null;
      if (!anchor) return;
      // Mount all sections when navigating via in-page anchor so scroll targets always exist
      deferredActivators.forEach((activate) => activate());
    },
    {passive: true, capture: true}
  );
}

/**
 * Reserves exact section anchor & dark obsidian height so anchor jumps (#membership, #location, etc.)
 * work immediately with zero CLS, while deferring chunk download + React hydration until the visitor
 * approaches the section (within 750px), navigates via hash link, or the browser enters idle time.
 */
function DeferredSection({
  id,
  minHeightClass,
  eagerAfterIdleMs,
  children,
}: DeferredSectionProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [shouldMount, setShouldMount] = useState(() => {
    if (typeof window === 'undefined') return true;
    return window.location.hash === `#${id}`;
  });

  useEffect(() => {
    if (shouldMount) return;

    const activate = () => setShouldMount(true);
    ensureDeferredNavigationListeners();
    deferredActivators.set(id, activate);

    let observer: IntersectionObserver | null = null;
    if (hostRef.current && typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            activate();
          }
        },
        {rootMargin: '750px 0px'}
      );
      observer.observe(hostRef.current);
    }

    let timerId: number | null = null;
    if (typeof eagerAfterIdleMs === 'number') {
      timerId = window.setTimeout(() => {
        if ('requestIdleCallback' in window) {
          (window as Window & {requestIdleCallback: (cb: () => void, opts?: {timeout: number}) => number})
            .requestIdleCallback(activate, {timeout: 1200});
        } else {
          activate();
        }
      }, eagerAfterIdleMs);
    }

    return () => {
      deferredActivators.delete(id);
      observer?.disconnect();
      if (timerId !== null) window.clearTimeout(timerId);
    };
  }, [eagerAfterIdleMs, id, shouldMount]);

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
      <NotifyScrollMeasure>{children}</NotifyScrollMeasure>
    </Suspense>
  );
}

export default function App() {
  const [liveStatus, setLiveStatus] = useState<LiveGymStatus>(() => getLiveIstGymStatus());
  const [trialModalOpen, setTrialModalOpen] = useState(false);

  useEffect(() => {
    initPerformanceTier();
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
          <AmbientCursorSpotlight />
          <CustomMagneticCursor />
          <GlobalClickGloss />
          <ScrollProgressRail />
          <ScrollEnergyAura />

          <PreloaderCurtain />

          <Navbar liveStatus={liveStatus} onOpenTrialModal={() => setTrialModalOpen(true)} />

          <main className="relative z-10 overflow-x-clip">
            <HeroSection
              liveStatus={liveStatus}
              onOpenTrialModal={() => setTrialModalOpen(true)}
            />

            <DeferredSection id="membership" minHeightClass="min-h-[820px]" eagerAfterIdleMs={420}>
              <MembershipSection onOpenTrialModal={() => setTrialModalOpen(true)} />
            </DeferredSection>

            <DeferredSection id="facility" minHeightClass="min-h-[720px]" eagerAfterIdleMs={620}>
              <FacilitySection />
            </DeferredSection>

            <DeferredSection id="lookbook" minHeightClass="min-h-[680px]" eagerAfterIdleMs={820}>
              <CinemaLookbookSection />
            </DeferredSection>

            <DeferredSection id="training" minHeightClass="min-h-[680px]" eagerAfterIdleMs={1020}>
              <TrainingDisciplinesSection />
            </DeferredSection>

            <DeferredSection id="planner" minHeightClass="min-h-[700px]" eagerAfterIdleMs={1220}>
              <GoalPlannerSection />
            </DeferredSection>

            <DeferredSection id="nutrition" minHeightClass="min-h-[620px]" eagerAfterIdleMs={1420}>
              <NutritionSection />
            </DeferredSection>

            <DeferredSection id="stories" minHeightClass="min-h-[760px]" eagerAfterIdleMs={1620}>
              <MemberSuccessStoriesSection />
            </DeferredSection>

            <DeferredSection id="location" minHeightClass="min-h-[680px]" eagerAfterIdleMs={1820}>
              <LocationSection liveStatus={liveStatus} />
            </DeferredSection>
          </main>

          <DeferredSection id="footer-stage" minHeightClass="min-h-[340px]" eagerAfterIdleMs={2000}>
            <Footer />
          </DeferredSection>

          <MobileStickyBar />

          {trialModalOpen && (
            <Suspense fallback={null}>
              <TrialModal open={trialModalOpen} onClose={() => setTrialModalOpen(false)} />
            </Suspense>
          )}
        </div>
      </ScrollSurfProvider>
    </MotionConfig>
  );
}
