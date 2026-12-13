import {memo, useCallback, useState} from 'react';
import {motion, type Variants} from 'motion/react';
import {ArrowUpRight} from 'lucide-react';
import {
  PERSONAL_TRAINER_TIERS,
  STRENGTH_TRAINING_TIERS,
  buildWhatsAppUrl,
  type MembershipTier,
} from '../data/gymData';
import {
  AnimatedHeading,
  ArchitecturalRule,
  ParallaxLayer,
  ParallaxText,
  RevealLine,
  STAGGER_VIEWPORT,
  ScrollCinemaStage,
  ScrollSlideIn,
  SectionFlowingLines,
  SectionReveal,
  staggerContainerVariants,
  staggerFadeUpVariants,
  useOffscreenPause,
} from './CinematicEffects';
import {EnquiryModal} from './EnquiryModal';

interface MembershipSectionProps {
  onOpenTrialModal: () => void;
}

const TIER_OFFSETS = [72, -68, 72];
const ENTRY_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const pricingGridVariants: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.12,
      delayChildren: 0.04,
    },
  },
};

const pricingCardEntryVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 20,
    scale: 0.985,
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.62,
      ease: ENTRY_EASE,
    },
  },
};

const MembershipPricingCard = memo(function MembershipPricingCard({
  tier,
  index,
  onEnquire,
}: {
  tier: MembershipTier;
  index: number;
  onEnquire: (tier: MembershipTier) => void;
}) {
  const borderClass = tier.highlighted
    ? 'border-[#E50914]/80 hover:border-[#E50914]'
    : 'border-white/[0.12] hover:border-[#E50914]/65';

  return (
    <motion.div variants={pricingCardEntryVariants} className="flex">
      <ParallaxLayer offset={TIER_OFFSETS[index] ?? 42} className="flex w-full">
        <div className="relative flex w-full">
          {tier.highlighted && (
            <div
              aria-hidden="true"
              style={{
                background:
                  'radial-gradient(66% 58% at 50% 58%, rgba(229, 9, 20, 0.22) 0%, rgba(229, 9, 20, 0.06) 46%, transparent 76%)',
              }}
              className="pointer-events-none absolute -inset-4 rounded-[28px]"
            />
          )}

          <div
            data-gloss="true"
            className={`group relative w-full rounded-2xl p-7 flex flex-col justify-between border transition-[transform,border-color,box-shadow] duration-250 ease-out hover:-translate-y-1 hover:shadow-[0_18px_36px_-12px_rgba(229,9,20,0.32),0_12px_24px_-10px_rgba(0,0,0,0.75)] ${
              tier.highlighted ? `liquid-glass ${borderClass}` : `gloss-surface ${borderClass}`
            }`}
          >
            {/* Crisp top hairline accent */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-2xl overflow-hidden"
            >
              <div
                style={{
                  background: `linear-gradient(90deg, transparent 8%, rgba(229, 9, 20, ${
                    tier.highlighted ? 0.78 : 0.36
                  }) 50%, transparent 92%)`,
                }}
                className="absolute inset-x-0 top-0 h-[1.5px]"
              />
            </div>

            <div className="relative z-10">
              {tier.kicker && (
                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono-tabular text-xs font-semibold uppercase tracking-[0.14em] text-[#E50914]">
                    {tier.kicker}
                  </span>
                  <span
                    aria-hidden="true"
                    className={`h-1.5 w-1.5 rounded-full transition-colors duration-200 ${
                      tier.highlighted
                        ? 'bg-[#E50914] shadow-[0_0_8px_rgba(229,9,20,0.85)]'
                        : 'bg-white/30 group-hover:bg-[#E50914]'
                    }`}
                  />
                </div>
              )}

              <div
                className={`${tier.kicker ? 'mt-7' : 'flex items-center justify-between gap-3'} pb-6 border-b border-white/[0.1]`}
              >
                <h4 className="font-display text-4xl sm:text-[2.75rem] font-extrabold tracking-tight leading-none text-white">
                  {tier.name}
                </h4>
                {!tier.kicker && (
                  <span
                    aria-hidden="true"
                    className={`h-1.5 w-1.5 rounded-full shrink-0 transition-colors duration-200 ${
                      tier.highlighted
                        ? 'bg-[#E50914] shadow-[0_0_8px_rgba(229,9,20,0.85)]'
                        : 'bg-white/30 group-hover:bg-[#E50914]'
                    }`}
                  />
                )}
              </div>
            </div>

            <div className="relative z-10 mt-7">
              <button
                type="button"
                onClick={() => onEnquire(tier)}
                data-cursor="ENQUIRE"
                className="group/btn btn-kinetic w-full inline-flex items-center justify-center gap-2 min-h-[50px] px-5 py-3 rounded-full text-xs sm:text-sm font-bold tracking-[0.08em] uppercase bg-[#E50914] hover:bg-[#B80710] hover:shadow-[0_12px_26px_-8px_rgba(229,9,20,0.68)] active:scale-[0.98] text-white transition-[background-color,box-shadow,transform] duration-200 whitespace-nowrap cursor-pointer"
              >
                <span>ENQUIRE NOW</span>
                <ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5" />
              </button>
            </div>
          </div>
        </div>
      </ParallaxLayer>
    </motion.div>
  );
});

function MembershipTierGrid({
  title,
  sectionLabel,
  subtitle,
  tiers,
  onEnquire,
}: {
  title: string;
  sectionLabel?: string;
  subtitle: string;
  tiers: MembershipTier[];
  onEnquire: (tier: MembershipTier) => void;
}) {
  return (
    <div className="mt-10">
      <motion.div
        initial={{opacity: 0, y: 14}}
        whileInView={{opacity: 1, y: 0}}
        viewport={STAGGER_VIEWPORT}
        transition={{duration: 0.72, ease: ENTRY_EASE}}
        className="flex flex-wrap items-baseline justify-between gap-2 mb-5"
      >
        <div className="flex flex-wrap items-baseline gap-x-3.5 gap-y-1">
          <ParallaxText speed="kicker-up" as="span" withFade>
            <h3 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-white">
              {title}
            </h3>
          </ParallaxText>
          {sectionLabel && (
            <span className="text-xs sm:text-sm font-bold italic tracking-[0.04em] text-[#E50914]">
              {sectionLabel}
            </span>
          )}
        </div>
        <ParallaxText speed="split-bottom" as="span" withFade>
          <span className="font-mono-tabular text-xs text-[#A1A1AA]">{subtitle}</span>
        </ParallaxText>
      </motion.div>

      <ScrollCinemaStage>
        <motion.div
          variants={pricingGridVariants}
          initial="hidden"
          whileInView="visible"
          viewport={STAGGER_VIEWPORT}
          className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch"
        >
          {tiers.map((tier, index) => (
            <MembershipPricingCard
              key={tier.id}
              tier={tier}
              index={index}
              onEnquire={onEnquire}
            />
          ))}
        </motion.div>
      </ScrollCinemaStage>
    </div>
  );
}

export function MembershipSection({onOpenTrialModal}: MembershipSectionProps) {
  const [selectedTier, setSelectedTier] = useState<MembershipTier | null>(null);
  const {ref: sectionRef} = useOffscreenPause<HTMLElement>({
    rootMargin: '200px 0px',
  });

  const handleEnquire = useCallback((tier: MembershipTier) => {
    setSelectedTier(tier);
  }, []);

  const handleCloseEnquiry = useCallback(() => {
    setSelectedTier(null);
  }, []);

  return (
    <section
      id="membership"
      ref={sectionRef}
      className="section-contain relative bg-[#0E0E11] py-16 md:py-24 border-b border-white/[0.08] overflow-x-clip offscreen-paused"
    >
      <SectionFlowingLines variant="warm" watermark="MEMBERSHIP" />
      <SectionReveal className="relative z-10 mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8">
        {/* Heading powered by Scroll-Linked Opposing Parallax Typography */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
          <AnimatedHeading className="max-w-2xl">
            <ParallaxText speed="kicker-up" as="span">
              <p className="font-mono-tabular text-xs font-medium tracking-[0.14em] text-[#A1A1AA]">
                <span className="text-[#E50914]">01.</span> Membership Plans
              </p>
            </ParallaxText>
            <h2 className="mt-3 font-display text-3xl sm:text-5xl font-bold tracking-tight leading-[1.06] text-white [text-wrap:balance]">
              <RevealLine>Strength &amp; Personal Training.</RevealLine>
              <RevealLine delay={0.08} className="text-[#A1A1AA]">
                Built for Hiriyur lifters.
              </RevealLine>
            </h2>
          </AnimatedHeading>

          <ScrollSlideIn direction="right" delay={0.14} className="self-start md:self-auto shrink-0">
            <button
              type="button"
              data-cursor="TRIAL"
              onClick={onOpenTrialModal}
              className="gloss-interactive inline-flex items-center gap-2 min-h-[44px] px-5 py-2 rounded-full border border-white/20 hover:border-[#E50914]/70 hover:-translate-y-0.5 active:scale-[0.98] bg-[#121215] text-xs font-semibold text-white transition-[border-color,transform] duration-200 cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>Try 3 Days Free First</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-[#E50914]" />
            </button>
          </ScrollSlideIn>
        </div>

        <ArchitecturalRule className="mt-8" />

        {/* Strength Training Durations Grid */}
        <MembershipTierGrid
          title="Strength Training"
          subtitle="3 Months · 6 Months · 12 Months"
          tiers={STRENGTH_TRAINING_TIERS}
          onEnquire={handleEnquire}
        />

        {/* Personal Trainer Durations Grid */}
        <MembershipTierGrid
          title="Personal Trainer"
          sectionLabel="Personal Training Available"
          subtitle="30 Days · 60 Days · 100 Days"
          tiers={PERSONAL_TRAINER_TIERS}
          onEnquire={handleEnquire}
        />

        {/* Direct Consultation Callout */}
        <motion.div
          variants={staggerContainerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={STAGGER_VIEWPORT}
          className="gloss-surface mt-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-[#E50914]/35 hover:border-[#E50914]/65 px-6 py-4 transition-colors duration-250"
        >
          <motion.div variants={staggerFadeUpVariants} className="min-w-0 text-sm text-[#D4D4D8]">
            <span className="font-semibold text-white">
              Direct Club Enquiry · Coach Jeeva:
            </span>{' '}
            Select any duration above or reach out directly on WhatsApp for membership and
            personal training details on Sri Shyla Road, Hiriyur.
          </motion.div>
          <div className="flex flex-wrap items-center gap-4 shrink-0">
            <motion.a
              variants={staggerFadeUpVariants}
              href={buildWhatsAppUrl(
                'Hi MAX FITNESS HIRIYUR (Jeeva), I would like to enquire about membership and personal training in Hiriyur.'
              )}
              target="_blank"
              rel="noopener noreferrer"
              data-cursor="ENQUIRE"
              className="group inline-flex items-center gap-1.5 font-mono-tabular text-xs font-semibold uppercase tracking-[0.08em] text-[#E50914] hover:text-white transition-colors whitespace-nowrap"
            >
              <span>Enquire Now</span>
              <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </motion.a>
          </div>
        </motion.div>
      </SectionReveal>
      {selectedTier && <EnquiryModal tier={selectedTier} onClose={handleCloseEnquiry} />}
    </section>
  );
}
