import {type MouseEvent, useRef, useState} from 'react';
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
  useTransform,
  type Variants,
} from 'motion/react';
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
  useCanHoverPointer,
  useIntersectionObserver,
} from './CinematicEffects';
import {EnquiryModal} from './EnquiryModal';

interface MembershipSectionProps {
  onOpenTrialModal: () => void;
}

const TIER_OFFSETS = [78, -74, 78];
const TIER_SURF_X = [36, 0, -36];
const TIER_FLOAT_CLASSES = ['animate-float-a', 'animate-float-b', 'animate-float-c'];

const TILT_SPRING = {stiffness: 140, damping: 26, mass: 0.7};
const ENTRY_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const pricingGridVariants: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.14,
      delayChildren: 0.06,
    },
  },
};

const pricingCardDesktopVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 22,
    scale: 0.985,
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.95,
      ease: ENTRY_EASE,
      staggerChildren: 0.05,
      delayChildren: 0.1,
    },
  },
};

const pricingCardEntryVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 22,
    scale: 0.985,
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.92,
      ease: ENTRY_EASE,
      staggerChildren: 0.05,
      delayChildren: 0.1,
    },
  },
};

const pricingItemVariants: Variants = {
  hidden: {opacity: 0, y: 10},
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.65,
      ease: ENTRY_EASE,
    },
  },
};

function getTierAccent(tier: MembershipTier) {
  return tier.highlighted
    ? {
        text: 'text-[#E50914]',
        border: 'border-[#E50914]/80',
        glowRgb: '229, 9, 20',
        secondaryRgb: '255, 46, 59',
        shadowHover:
          '0 32px 76px -18px rgba(229, 9, 20, 0.48), 0 0 30px -6px rgba(229, 9, 20, 0.34), 0 18px 36px -12px rgba(0, 0, 0, 0.85)',
      }
    : {
        text: 'text-[#E50914]',
        border: 'border-white/[0.12] hover:border-[#E50914]/65',
        glowRgb: '229, 9, 20',
        secondaryRgb: '255, 255, 255',
        shadowHover:
          '0 30px 72px -18px rgba(229, 9, 20, 0.36), 0 0 26px -6px rgba(229, 9, 20, 0.24), 0 18px 36px -12px rgba(0, 0, 0, 0.82)',
      };
}

function MembershipCardInner({
  tier,
  index,
  isHovered,
  canHoverPointer,
  accentText,
  onEnquire,
}: {
  tier: MembershipTier;
  index: number;
  isHovered: boolean;
  canHoverPointer: boolean;
  accentText: string;
  onEnquire: (tier: MembershipTier) => void;
}) {
  return (
    <>
      <div className={`relative z-10 ${canHoverPointer ? '[transform:translateZ(20px)]' : ''}`}>
        {tier.kicker && (
          <motion.div variants={pricingItemVariants} className="flex items-center justify-between gap-3">
            <ParallaxText speed={index % 2 === 0 ? 'split-top' : 'split-bottom'} as="span">
              <span className={`font-mono-tabular text-xs font-semibold uppercase tracking-[0.14em] ${accentText}`}>
                {tier.kicker}
              </span>
            </ParallaxText>
            <span
              aria-hidden="true"
              className={`h-1.5 w-1.5 rounded-full transition-transform duration-300 ${
                tier.highlighted || isHovered ? 'bg-[#E50914] scale-125 shadow-[0_0_10px_rgba(229,9,20,0.85)]' : 'bg-white/30'
              }`}
            />
          </motion.div>
        )}

        <motion.div
          variants={pricingItemVariants}
          className={`${tier.kicker ? 'mt-7' : 'flex items-center justify-between gap-3'} pb-6 border-b border-white/[0.1]`}
        >
          <ParallaxText speed={index % 2 === 0 ? 'split-bottom' : 'split-top'}>
            <h4 className="font-display text-4xl sm:text-[2.75rem] font-extrabold tracking-tight leading-none text-white">
              {tier.name}
            </h4>
          </ParallaxText>
          {!tier.kicker && (
            <span
              aria-hidden="true"
              className={`h-1.5 w-1.5 rounded-full shrink-0 transition-transform duration-300 ${
                tier.highlighted || isHovered ? 'bg-[#E50914] scale-125 shadow-[0_0_10px_rgba(229,9,20,0.85)]' : 'bg-white/30'
              }`}
            />
          )}
        </motion.div>
      </div>

      <motion.div
        variants={pricingItemVariants}
        className={`relative z-10 mt-7 ${
          canHoverPointer ? '[transform:translateZ(28px)]' : ''
        }`}
      >
        <motion.button
          type="button"
          onClick={() => onEnquire(tier)}
          data-cursor="ENQUIRE"
          whileHover={{y: -1.5, scale: 1.015}}
          whileTap={{scale: 0.97}}
          transition={{type: 'spring', stiffness: 240, damping: 24}}
          className="group/btn btn-kinetic w-full inline-flex items-center justify-center gap-2 min-h-[50px] px-5 py-3 rounded-full text-xs sm:text-sm font-bold tracking-[0.08em] uppercase bg-[#E50914] hover:bg-[#B80710] hover:shadow-[0_14px_32px_-8px_rgba(229,9,20,0.72)] text-white transition-[background-color,box-shadow] duration-200 whitespace-nowrap cursor-pointer"
        >
          <span>ENQUIRE NOW</span>
          <ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5" />
        </motion.button>
      </motion.div>
    </>
  );
}

function TouchMembershipPricingCard({
  tier,
  index,
  onEnquire,
}: {
  tier: MembershipTier;
  index: number;
  onEnquire: (tier: MembershipTier) => void;
}) {
  const tierAccent = getTierAccent(tier);

  return (
    <motion.div variants={pricingCardEntryVariants} className="flex">
      <ParallaxLayer
        offset={TIER_OFFSETS[index] ?? 42}
        surfX={TIER_SURF_X[index] ?? 12}
        className="flex w-full"
      >
        <div
          className={`relative flex w-full ${TIER_FLOAT_CLASSES[index % TIER_FLOAT_CLASSES.length]} hover-float-pause`}
        >
          {tier.highlighted && (
            <div
              aria-hidden="true"
              style={{
                background: `radial-gradient(66% 58% at 50% 58%, rgba(${tierAccent.glowRgb}, 0.24) 0%, rgba(${tierAccent.glowRgb}, 0.08) 46%, transparent 78%)`,
              }}
              className="pointer-events-none absolute -inset-5 rounded-[32px]"
            />
          )}

          <motion.div
            whileTap={{scale: 0.985}}
            transition={{
              scale: {type: 'spring', stiffness: 190, damping: 24},
            }}
            data-gloss="true"
            className={`relative w-full rounded-2xl p-7 flex flex-col justify-between border transition-[border-color,box-shadow] duration-400 ${
              tier.highlighted
                ? `liquid-glass ${tierAccent.border}`
                : `gloss-surface ${tierAccent.border}`
            }`}
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-2xl overflow-hidden"
            >
              <div
                style={{
                  background: `linear-gradient(90deg, transparent 8%, rgba(${tierAccent.glowRgb}, ${
                    tier.highlighted ? 0.72 : 0.35
                  }) 50%, transparent 92%)`,
                }}
                className="absolute inset-x-0 top-0 h-[1.5px]"
              />
            </div>

            <MembershipCardInner
              tier={tier}
              index={index}
              isHovered={false}
              canHoverPointer={false}
              accentText={tierAccent.text}
              onEnquire={onEnquire}
            />
          </motion.div>
        </div>
      </ParallaxLayer>
    </motion.div>
  );
}

function DesktopMembershipPricingCard({
  tier,
  index,
  onEnquire,
}: {
  tier: MembershipTier;
  index: number;
  onEnquire: (tier: MembershipTier) => void;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const cardRectRef = useRef<DOMRect | null>(null);
  const [isHovered, setIsHovered] = useState(false);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const glareX = useMotionValue(50);
  const glareY = useMotionValue(30);

  const smoothRotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [3.5, -3.5]), TILT_SPRING);
  const smoothRotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-3.5, 3.5]), TILT_SPRING);
  const smoothGlareX = useSpring(glareX, {stiffness: 150, damping: 28});
  const smoothGlareY = useSpring(glareY, {stiffness: 150, damping: 28});

  const tierAccent = getTierAccent(tier);

  const spotlightBackground = useMotionTemplate`radial-gradient(420px circle at ${smoothGlareX}% ${smoothGlareY}%, rgba(${tierAccent.glowRgb}, 0.16) 0%, rgba(255, 255, 255, 0.05) 35%, transparent 72%)`;
  const borderGlowBackground = useMotionTemplate`radial-gradient(290px circle at ${smoothGlareX}% ${smoothGlareY}%, rgba(255, 255, 255, 0.92) 0%, rgba(${tierAccent.glowRgb}, 0.95) 32%, rgba(${tierAccent.secondaryRgb}, 0.45) 56%, rgba(${tierAccent.glowRgb}, 0.14) 76%, transparent 92%)`;
  const borderHaloBackground = useMotionTemplate`radial-gradient(260px circle at ${smoothGlareX}% ${smoothGlareY}%, rgba(${tierAccent.glowRgb}, 0.65) 0%, rgba(${tierAccent.secondaryRgb}, 0.28) 45%, transparent 78%)`;

  const handleMouseMove = (event: MouseEvent<HTMLDivElement>) => {
    const rect = cardRectRef.current ?? cardRef.current?.getBoundingClientRect() ?? null;
    if (!rect || rect.width === 0 || rect.height === 0) return;
    const xRatio = (event.clientX - rect.left) / rect.width;
    const yRatio = (event.clientY - rect.top) / rect.height;
    mouseX.set(xRatio - 0.5);
    mouseY.set(yRatio - 0.5);
    glareX.set(xRatio * 100);
    glareY.set(yRatio * 100);
  };

  const handleMouseEnter = () => {
    cardRectRef.current = cardRef.current?.getBoundingClientRect() ?? null;
    setIsHovered(true);
  };

  const handleMouseLeave = () => {
    cardRectRef.current = null;
    setIsHovered(false);
    mouseX.set(0);
    mouseY.set(0);
    glareX.set(50);
    glareY.set(30);
  };

  return (
    <motion.div
      variants={pricingCardDesktopVariants}
      className="flex [perspective:1200px]"
    >
      <ParallaxLayer
        offset={TIER_OFFSETS[index] ?? 42}
        surfX={TIER_SURF_X[index] ?? 12}
        className="flex w-full"
      >
        <div
          ref={cardRef}
          onMouseMove={handleMouseMove}
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
          className={`relative flex w-full ${TIER_FLOAT_CLASSES[index % TIER_FLOAT_CLASSES.length]} hover-float-pause [perspective:1150px]`}
        >
          {/* Pre-feathered ambient levitation floor aura (zero CSS filter blur cost) */}
          <motion.div
            aria-hidden="true"
            animate={{
              opacity: isHovered ? 1 : tier.highlighted ? 0.5 : 0,
              scale: isHovered ? 1.04 : 0.96,
              y: isHovered ? 12 : 4,
            }}
            transition={{duration: 0.45, ease: ENTRY_EASE}}
            style={{
              background: `radial-gradient(66% 58% at 50% 58%, rgba(${tierAccent.glowRgb}, 0.34) 0%, rgba(${tierAccent.glowRgb}, 0.1) 46%, transparent 78%)`,
            }}
            className="pointer-events-none absolute -inset-6 rounded-[32px]"
          />

          {/* Subtle hover elevation + restrained 3D spring tilt body */}
          <motion.div
            animate={{
              y: isHovered ? -5 : 0,
              scale: isHovered ? 1.01 : 1,
            }}
            transition={{
              y: {type: 'spring', stiffness: 180, damping: 24},
              scale: {type: 'spring', stiffness: 190, damping: 24},
            }}
            style={{
              rotateX: smoothRotateX,
              rotateY: smoothRotateY,
              transformStyle: 'preserve-3d',
              boxShadow: isHovered ? tierAccent.shadowHover : undefined,
            }}
            data-gloss="true"
            className={`relative w-full rounded-2xl p-7 flex flex-col justify-between border transition-[border-color,box-shadow] duration-400 ${
              tier.highlighted
                ? `liquid-glass ${tierAccent.border}`
                : `gloss-surface ${tierAccent.border}`
            }`}
          >
            <motion.div
              aria-hidden="true"
              animate={{opacity: isHovered ? 0.85 : 0}}
              transition={{duration: 0.32, ease: 'easeOut'}}
              style={{
                background: borderHaloBackground,
                padding: '2px',
                WebkitMask:
                  'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
                WebkitMaskComposite: 'xor',
                maskComposite: 'exclude',
              }}
              className="pointer-events-none absolute -inset-[2px] rounded-[18px] blur-[4px]"
            />

            <motion.div
              aria-hidden="true"
              animate={{opacity: isHovered ? 1 : tier.highlighted ? 0.38 : 0}}
              transition={{duration: 0.32, ease: 'easeOut'}}
              style={{
                background: borderGlowBackground,
                padding: '1.5px',
                WebkitMask:
                  'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
                WebkitMaskComposite: 'xor',
                maskComposite: 'exclude',
              }}
              className="pointer-events-none absolute -inset-[1px] z-20 rounded-2xl"
            />

            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-2xl overflow-hidden"
            >
              <motion.div
                style={{background: spotlightBackground}}
                animate={{opacity: isHovered ? 1 : 0}}
                transition={{duration: 0.32, ease: 'easeOut'}}
                className="absolute inset-0"
              />
              <motion.div
                initial={false}
                animate={{x: isHovered ? '240%' : '-160%'}}
                transition={{duration: 0.82, ease: [0.16, 1, 0.3, 1]}}
                style={{
                  background:
                    'linear-gradient(108deg, transparent 0%, rgba(255, 255, 255, 0.14) 50%, transparent 100%)',
                }}
                className="absolute inset-y-0 left-0 w-1/2 -skew-x-[22deg]"
              />
              <div
                style={{
                  background: `linear-gradient(90deg, transparent 8%, rgba(${tierAccent.glowRgb}, ${
                    isHovered ? 0.9 : tier.highlighted ? 0.72 : 0.35
                  }) 50%, transparent 92%)`,
                }}
                className="absolute inset-x-0 top-0 h-[1.5px] transition-opacity duration-300"
              />
            </div>

            <MembershipCardInner
              tier={tier}
              index={index}
              isHovered={isHovered}
              canHoverPointer
              accentText={tierAccent.text}
              onEnquire={onEnquire}
            />
          </motion.div>
        </div>
      </ParallaxLayer>
    </motion.div>
  );
}

function MembershipPricingCard({
  tier,
  index,
  onEnquire,
}: {
  tier: MembershipTier;
  index: number;
  onEnquire: (tier: MembershipTier) => void;
}) {
  const canHoverPointer = useCanHoverPointer();
  if (!canHoverPointer) {
    return <TouchMembershipPricingCard tier={tier} index={index} onEnquire={onEnquire} />;
  }
  return <DesktopMembershipPricingCard tier={tier} index={index} onEnquire={onEnquire} />;
}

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
        transition={{duration: 0.9, ease: ENTRY_EASE}}
        className="flex flex-wrap items-baseline justify-between gap-2 mb-5"
      >
        <div className="flex flex-wrap items-baseline gap-x-3.5 gap-y-1">
          <ParallaxText speed="kicker-up" as="span" withFade>
            <h3 className="animate-text-float font-display text-xl sm:text-2xl font-bold tracking-tight text-white">
              {title}
            </h3>
          </ParallaxText>
          {sectionLabel && (
            <span className="font-mono-tabular text-xs font-semibold uppercase tracking-[0.14em] text-[#E50914]">
              {sectionLabel}
            </span>
          )}
        </div>
        <ParallaxText speed="split-bottom" as="span" withFade>
          <span className="animate-text-kicker font-mono-tabular text-xs text-[#A1A1AA]">{subtitle}</span>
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
  const {ref: sectionRef, isInView: isSectionNearView} = useIntersectionObserver<HTMLElement>({
    threshold: 0.01,
    rootMargin: '200px 0px',
    once: false,
    respectReducedMotion: false,
  });

  const handleEnquire = (tier: MembershipTier) => {
    setSelectedTier(tier);
  };

  return (
    <section
      id="membership"
      ref={sectionRef}
      className={`section-contain relative bg-[#0E0E11] py-16 md:py-24 border-b border-white/[0.08] overflow-x-clip ${
        isSectionNearView ? '' : 'offscreen-paused'
      }`}
    >
      <SectionFlowingLines variant="warm" watermark="MEMBERSHIP" />
      <SectionReveal className="relative z-10 mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8">
        {/* Heading powered by IntersectionObserver + Framer Motion + Floating Typography */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
          <AnimatedHeading className="max-w-2xl">
            <ParallaxText speed="kicker-up" as="span">
              <p className="animate-text-kicker font-mono-tabular text-xs font-medium tracking-[0.14em] text-[#A1A1AA]">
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
            <motion.button
              type="button"
              data-cursor="TRIAL"
              whileHover={{y: -1.5, scale: 1.02}}
              whileTap={{scale: 0.97}}
              onClick={onOpenTrialModal}
              className="gloss-interactive animate-surf-glide hover-float-pause inline-flex items-center gap-2 min-h-[44px] px-5 py-2 rounded-full border border-white/20 hover:border-[#E50914]/70 hover:shadow-[0_12px_28px_-10px_rgba(229,9,20,0.45)] bg-[#121215] text-xs font-semibold text-white transition-all duration-200 cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>Try 3 Days Free First</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-[#E50914]" />
            </motion.button>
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
          sectionLabel="3 TRAINERS AVAILABLE"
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
          className="gloss-surface mt-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-[#E50914]/35 hover:border-[#E50914]/65 px-6 py-4 transition-colors duration-300"
        >
          <ParallaxText speed="split-top" className="min-w-0">
            <motion.div variants={staggerFadeUpVariants} className="text-sm text-[#D4D4D8]">
              <span className="font-semibold text-white">
                Direct Club Enquiry · Coach Jeeva:
              </span>{' '}
              Select any duration above or reach out directly on WhatsApp for membership and
              personal training details on Sri Shyla Road, Hiriyur.
            </motion.div>
          </ParallaxText>
          <ParallaxText speed="split-bottom" className="shrink-0">
            <div className="flex flex-wrap items-center gap-4 shrink-0">
              <motion.a
                variants={staggerFadeUpVariants}
                href={buildWhatsAppUrl(
                  'Hi MAX FITNESS HIRIYUR (Jeeva), I would like to enquire about membership and personal training in Hiriyur.'
                )}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor="ENQUIRE"
                whileHover={{x: 2}}
                whileTap={{scale: 0.96}}
                className="group inline-flex items-center gap-1.5 font-mono-tabular text-xs font-semibold uppercase tracking-[0.08em] text-[#E50914] hover:text-white transition-colors whitespace-nowrap"
              >
                <span>Enquire Now</span>
                <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </motion.a>
            </div>
          </ParallaxText>
        </motion.div>
      </SectionReveal>
      <EnquiryModal tier={selectedTier} onClose={() => setSelectedTier(null)} />
    </section>
  );
}
