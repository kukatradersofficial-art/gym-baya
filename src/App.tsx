import {useEffect, useState} from 'react';
import {MotionConfig} from 'motion/react';
import {
  AmbientCursorSpotlight,
  CustomMagneticCursor,
  GlobalClickGloss,
  ScrollEnergyAura,
  ScrollProgressRail,
  ScrollSurfProvider,
} from './components/CinematicEffects';
import {CinemaLookbookSection} from './components/CinemaLookbookSection';
import {FacilitySection} from './components/FacilitySection';
import {Footer} from './components/Footer';
import {GoalPlannerSection} from './components/GoalPlannerSection';
import {HeroSection} from './components/HeroSection';
import {LocationSection} from './components/LocationSection';
import {MemberSuccessStoriesSection} from './components/MemberSuccessStoriesSection';
import {MembershipSection} from './components/MembershipSection';
import {MobileStickyBar} from './components/MobileStickyBar';
import {Navbar} from './components/Navbar';
import {NutritionSection} from './components/NutritionSection';
import {PreloaderCurtain} from './components/PreloaderCurtain';
import {TrainingDisciplinesSection} from './components/TrainingDisciplinesSection';
import {TrialModal} from './components/TrialModal';
import {getLiveIstGymStatus, type LiveGymStatus} from './data/gymData';

export default function App() {
  const [liveStatus, setLiveStatus] = useState<LiveGymStatus>(() => getLiveIstGymStatus());
  const [trialModalOpen, setTrialModalOpen] = useState(false);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setLiveStatus(getLiveIstGymStatus());
    }, 60_000);
    return () => window.clearInterval(interval);
  }, []);

  return (
    <MotionConfig reducedMotion="never">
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
            <MembershipSection onOpenTrialModal={() => setTrialModalOpen(true)} />
            <FacilitySection />
            <CinemaLookbookSection />
            <TrainingDisciplinesSection />
            <GoalPlannerSection />
            <NutritionSection />
            <MemberSuccessStoriesSection />
            <LocationSection liveStatus={liveStatus} />
          </main>

          <Footer />

          <MobileStickyBar />

          <TrialModal open={trialModalOpen} onClose={() => setTrialModalOpen(false)} />
        </div>
      </ScrollSurfProvider>
    </MotionConfig>
  );
}
