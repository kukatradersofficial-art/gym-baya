import {useEffect, useState} from 'react';
import {
  CustomMagneticCursor,
  GlobalClickGloss,
  ScrollProgressRail,
} from './components/CinematicEffects';
import {CinemaLookbookSection} from './components/CinemaLookbookSection';
import {FacilitySection} from './components/FacilitySection';
import {FinalCtaSection} from './components/FinalCtaSection';
import {Footer} from './components/Footer';
import {GoalPlannerSection} from './components/GoalPlannerSection';
import {HeroSection} from './components/HeroSection';
import {LocationSection} from './components/LocationSection';
import {MemberSuccessStoriesSection} from './components/MemberSuccessStoriesSection';
import {MembershipSection} from './components/MembershipSection';
import {MobileStickyBar} from './components/MobileStickyBar';
import {Navbar} from './components/Navbar';
import {PreloaderCurtain} from './components/PreloaderCurtain';
import {TrainingDisciplinesSection} from './components/TrainingDisciplinesSection';
import {TrialModal} from './components/TrialModal';
import {getLiveIstGymStatus, type LiveGymStatus} from './data/gymData';

export default function App() {
  const [liveStatus, setLiveStatus] = useState<LiveGymStatus>(() => getLiveIstGymStatus());
  const [trialModalOpen, setTrialModalOpen] = useState(false);
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setLiveStatus(getLiveIstGymStatus());
    }, 60_000);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleQuotaExceeded = () => {
      setMapsQuotaExceeded(true);
    };
    window.addEventListener('gmp-quota-exceeded', handleQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', handleQuotaExceeded);
  }, []);

  return (
    <div className="relative min-h-screen bg-[#0A0A0C] text-[#FAFAFA]">
      <CustomMagneticCursor />
      <GlobalClickGloss />
      <ScrollProgressRail />

      {mapsQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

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
        <MemberSuccessStoriesSection />
        <LocationSection liveStatus={liveStatus} />
        <FinalCtaSection onOpenTrialModal={() => setTrialModalOpen(true)} />
      </main>

      <Footer />

      <MobileStickyBar />

      <TrialModal open={trialModalOpen} onClose={() => setTrialModalOpen(false)} />
    </div>
  );
}
