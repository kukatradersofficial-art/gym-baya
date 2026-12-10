import {type MouseEvent, useRef, useState} from 'react';
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type Variants,
} from 'motion/react';
import {ArrowUpRight, Check} from 'lucide-react';
import {
  PERSONAL_TRAINER_TIERS,
  STRENGTH_TRAINING_TIERS,
  buildWhatsAppUrl,
  type MembershipTier,
} from '../data/gymData';
import {
  ArchitecturalRule,
  ParallaxLayer,
  STAGGER_VIEWPORT,
  staggerContainerVariants,
  staggerFadeUpVariants,
} from './CinematicEffects';

interface MembershipSectionProps {
  onOpenTrialModal: () => void;
}

const TIER_OFFSETS = [20, -14, 24];

const TILT_SPRING = {stiffness: 220, damping: 24, mass: 0.6};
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

const pricingCardEntryVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 44,
    scale: 0.94,
    rotateX: 8,
    filter: 'blur(6px)',
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    rotateX: 0,
    filter: 'blur(0px)',
    transition: {
      duration: 0.85,
      ease: ENTRY_EASE,
      staggerChildren: 0.045,
      delayChildren: 0.14,
    },
  },
};

const pricingReducedEntryVariants: Variants = {
  hidden: {opacity: 0, y: 12},
  visible: {
    opacity: 1,
    y: 0,
    transition: {duration: 0.45, ease: ENTRY_EASE},
  },
};

const pricingItemVariants: Variants = {
  hidden: {opacity: 0, y: 12},
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.52,
      ease: ENTRY_EASE,
    },
  },
};

function MembershipPricingCard({tier, index}: {tier: MembershipTier; index: number}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const [isHovered, setIsHovered] = useState(false);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const glareX = useMotionValue(50);
  const glareY = useMotionValue(30);

  const smoothRotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [7, -7]), TILT_SPRING);
  const smoothRotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-7, 7]), TILT_SPRING);
  const smoothGlareX = useSpring(glareX, {stiffness: 190, damping: 25});
  const smoothGlareY = useSpring(glareY, {stiffness: 190, damping: 25});

  const tierAccent = tier.highlighted
    ? {
        text: 'text-[#FF4500]',
        border: 'border-[#FF4500]/75',
        glowRgb: '255, 69, 0',
        secondaryRgb: '245, 158, 11',
        shadowHover:
          '0 32px 76px -18px rgba(255, 69, 0, 0.42), 0 0 28px -6px rgba(255, 69, 0, 0.28), 0 18px 36px -12px rgba(0, 0, 0, 0.8)',
      }
    : index === 0
      ? {
          text: 'text-[#38BDF8]',
          border: 'border-white/[0.1] hover:border-[#38BDF8]/60',
          glowRgb: '56, 189, 248',
          secondaryRgb: '125, 211, 252',
          shadowHover:
            '0 30px 72px -18px rgba(56, 189, 248, 0.32), 0 0 26px -6px rgba(56, 189, 248, 0.22), 0 18px 36px -12px rgba(0, 0, 0, 0.78)',
        }
      : {
          text: 'text-[#22C55E]',
          border: 'border-white/[0.1] hover:border-[#22C55E]/60',
          glowRgb: '34, 197, 94',
          secondaryRgb: '134, 239, 172',
          shadowHover:
            '0 30px 72px -18px rgba(34, 197, 94, 0.32), 0 0 26px -6px rgba(34, 197, 94, 0.22), 0 18px 36px -12px rgba(0, 0, 0, 0.78)',
        };

  const spotlightBackground = useMotionTemplate`radial-gradient(420px circle at ${smoothGlareX}% ${smoothGlareY}%, rgba(${tierAccent.glowRgb}, 0.16) 0%, rgba(255, 255, 255, 0.05) 35%, transparent 72%)`;

  // Pointer-tracking razor-sharp luminous border highlight
  const borderGlowBackground = useMotionTemplate`radial-gradient(290px circle at ${smoothGlareX}% ${smoothGlareY}%, rgba(255, 255, 255, 0.92) 0%, rgba(${tierAccent.glowRgb}, 0.95) 32%, rgba(${tierAccent.secondaryRgb}, 0.45) 56%, rgba(${tierAccent.glowRgb}, 0.14) 76%, transparent 92%)`;

  // Soft outer rim halo matching the illuminated border edge
  const borderHaloBackground = useMotionTemplate`radial-gradient(260px circle at ${smoothGlareX}% ${smoothGlareY}%, rgba(${tierAccent.glowRgb}, 0.65) 0%, rgba(${tierAccent.secondaryRgb}, 0.28) 45%, transparent 78%)`;

  const handleMouseMove = (event: MouseEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const xRatio = (event.clientX - rect.left) / rect.width;
    const yRatio = (event.clientY - rect.top) / rect.height;
    mouseX.set(xRatio - 0.5);
    mouseY.set(yRatio - 0.5);
    glareX.set(xRatio * 100);
    glareY.set(yRatio * 100);
  };

  const handleMouseEnter = () => {
    setIsHovered(true);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    mouseX.set(0);
    mouseY.set(0);
    glareX.set(50);
    glareY.set(30);
  };

  return (
    <motion.div
      variants={prefersReducedMotion ? pricingReducedEntryVariants : pricingCardEntryVariants}
      className="flex [perspective:1200px]"
    >
      <ParallaxLayer offset={TIER_OFFSETS[index] ?? 18} className="flex w-full">
        <div
          ref={cardRef}
          onMouseMove={handleMouseMove}
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
          className="relative flex w-full [perspective:1150px]"
        >
          {/* Ambient levitation floor aura that blooms as the card floats upward */}
          <motion.div
            aria-hidden="true"
            animate={{
              opacity: isHovered ? 1 : tier.highlighted ? 0.3 : 0,
              scale: isHovered ? 1.03 : 0.92,
              y: isHovered ? 12 : 4,
            }}
            transition={{duration: 0.55, ease: ENTRY_EASE}}
            style={{
              background: `radial-gradient(65% 55% at 50% 60%, rgba(${tierAccent.glowRgb}, 0.36) 0%, transparent 78%)`,
            }}
            className="pointer-events-none absolute -inset-2.5 rounded-3xl blur-2xl"
          />

          {/* Cinematic floating + spring 3D tilt body */}
          <motion.div
            animate={
              prefersReducedMotion
                ? {y: isHovered ? -4 : 0}
                : isHovered
                  ? {
                      y: [-10, -16, -10],
                      scale: 1.018,
                    }
                  : {
                      y: 0,
                      scale: 1,
                    }
            }
            transition={
              isHovered && !prefersReducedMotion
                ? {
                    y: {
                      duration: 3.4,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    },
                    scale: {type: 'spring', stiffness: 260, damping: 22},
                  }
                : {
                    y: {type: 'spring', stiffness: 240, damping: 24},
                    scale: {type: 'spring', stiffness: 260, damping: 24},
                  }
            }
            style={{
              rotateX: prefersReducedMotion ? 0 : smoothRotateX,
              rotateY: prefersReducedMotion ? 0 : smoothRotateY,
              transformStyle: 'preserve-3d',
              boxShadow: isHovered ? tierAccent.shadowHover : undefined,
            }}
            data-gloss="true"
            className={`relative w-full rounded-2xl p-7 flex flex-col justify-between border transition-[border-color,box-shadow] duration-500 will-change-transform ${
              tier.highlighted
                ? `liquid-glass ${tierAccent.border}`
                : `gloss-surface ${tierAccent.border}`
            }`}
          >
            {/* Outer soft rim glow synced to pointer border illumination */}
            <motion.div
              aria-hidden="true"
              animate={{opacity: isHovered ? 0.85 : 0}}
              transition={{duration: 0.35, ease: 'easeOut'}}
              style={{
                background: borderHaloBackground,
                padding: '2px',
                WebkitMask:
                  'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
                WebkitMaskComposite: 'xor',
                maskComposite: 'exclude',
              }}
              className="pointer-events-none absolute -inset-[2px] rounded-[18px] blur-[5px]"
            />

            {/* Crisp pointer-tracking glowing interactive border highlight */}
            <motion.div
              aria-hidden="true"
              animate={{opacity: isHovered ? 1 : tier.highlighted ? 0.35 : 0}}
              transition={{duration: 0.35, ease: 'easeOut'}}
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

            {/* Clipped specular spotlight + diagonal sheen layer */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-2xl overflow-hidden"
            >
              <motion.div
                style={{background: spotlightBackground}}
                animate={{opacity: isHovered ? 1 : 0}}
                transition={{duration: 0.35, ease: 'easeOut'}}
                className="absolute inset-0"
              />
              {/* Cinematic diagonal specular sheen sweep on hover */}
              <motion.div
                initial={false}
                animate={{x: isHovered ? '240%' : '-160%'}}
                transition={{duration: 0.85, ease: [0.16, 1, 0.3, 1]}}
                style={{
                  background:
                    'linear-gradient(108deg, transparent 0%, rgba(255, 255, 255, 0.13) 50%, transparent 100%)',
                }}
                className="absolute inset-y-0 left-0 w-1/2 -skew-x-[22deg]"
              />
              {/* Subtle top specular rim highlight */}
              <motion.div
                animate={{opacity: isHovered ? 1 : 0.25}}
                transition={{duration: 0.4}}
                style={{
                  background: `linear-gradient(90deg, transparent 8%, rgba(${tierAccent.glowRgb}, 0.72) 50%, transparent 92%)`,
                }}
                className="absolute inset-x-0 top-0 h-[1.5px]"
              />
            </div>

            <div className="relative z-10 [transform:translateZ(20px)]">
              <motion.div variants={pricingItemVariants} className="min-h-[20px]">
                <span className={`font-mono-tabular text-xs font-medium ${tierAccent.text}`}>
                  {tier.kicker ?? `Tier 0${index + 1}`}
                </span>
              </motion.div>

              <motion.h4
                variants={pricingItemVariants}
                className="mt-2.5 font-display text-2xl sm:text-3xl font-bold tracking-tight text-white"
              >
                {tier.name}
              </motion.h4>

              <motion.div
                variants={pricingItemVariants}
                className="mt-4 pb-5 border-b border-white/[0.08]"
              >
                <div className="flex items-baseline gap-2">
                  <span className="font-mono-tabular text-4xl sm:text-5xl font-semibold text-white">
                    {tier.priceInr}
                  </span>
                  <span className="font-mono-tabular text-xs text-[#A1A1AA]">
                    {tier.cadence}
                  </span>
                </div>
                <p className="mt-2 font-mono-tabular text-xs text-[#A1A1AA]">
                  {tier.perMonthNote}
                </p>
              </motion.div>

              <motion.p
                variants={pricingItemVariants}
                className="mt-4 text-sm leading-relaxed text-[#A1A1AA]"
              >
                {tier.summary}
              </motion.p>

              <ul className="mt-5 space-y-3">
                {tier.features.map((feature) => (
                  <motion.li
                    key={feature}
                    variants={pricingItemVariants}
                    className="flex items-start gap-3 text-sm text-[#D4D4D8]"
                  >
                    <Check className={`w-4 h-4 mt-0.5 shrink-0 ${tierAccent.text}`} />
                    <span>{feature}</span>
                  </motion.li>
                ))}
              </ul>
            </div>

            <motion.div
              variants={pricingItemVariants}
              className="relative z-10 mt-8 pt-5 border-t border-white/[0.08] [transform:translateZ(28px)]"
            >
              <motion.a
                href={buildWhatsAppUrl(tier.whatsappMessage)}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor="JOIN"
                whileHover={{scale: 1.02}}
                whileTap={{scale: 0.96}}
                className={`btn-kinetic w-full inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold transition-colors duration-150 whitespace-nowrap ${
                  tier.highlighted
                    ? 'bg-[#FF4500] hover:bg-[#E63E00] text-white'
                    : 'border border-white/20 hover:border-white/55 text-white bg-white/[0.02]'
                }`}
              >
                <span>Enquire on WhatsApp</span>
                <ArrowUpRight className="w-4 h-4" />
              </motion.a>
            </motion.div>
          </motion.div>
        </div>
      </ParallaxLayer>
    </motion.div>
  );
}

function MembershipTierGrid({
  title,
  subtitle,
  tiers,
}: {
  title: string;
  subtitle: string;
  tiers: MembershipTier[];
}) {
  return (
    <div className="mt-10">
      <motion.div
        initial={{opacity: 0, y: 18}}
        whileInView={{opacity: 1, y: 0}}
        viewport={STAGGER_VIEWPORT}
        transition={{duration: 0.65, ease: ENTRY_EASE}}
        className="flex flex-wrap items-baseline justify-between gap-2 mb-5"
      >
        <h3 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-white">
          {title}
        </h3>
        <span className="font-mono-tabular text-xs text-[#A1A1AA]">{subtitle}</span>
      </motion.div>

      <motion.div
        variants={pricingGridVariants}
        initial="hidden"
        whileInView="visible"
        viewport={STAGGER_VIEWPORT}
        className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch"
      >
        {tiers.map((tier, index) => (
          <MembershipPricingCard key={tier.id} tier={tier} index={index} />
        ))}
      </motion.div>
    </div>
  );
}

export function MembershipSection({onOpenTrialModal}: MembershipSectionProps) {
  return (
    <section
      id="membership"
      className="relative bg-[#0E0E11] py-16 md:py-24 border-b border-white/[0.08] overflow-hidden"
    >
      <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8">
        {/* Staggered Entrance Header Text Blocks & Trial Action */}
        <motion.div
          variants={staggerContainerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={STAGGER_VIEWPORT}
          className="flex flex-col md:flex-row md:items-end justify-between gap-5"
        >
          <div className="max-w-2xl">
            <motion.p
              variants={staggerFadeUpVariants}
              className="font-mono-tabular text-xs font-medium tracking-[0.14em] text-[#A1A1AA]"
            >
              <span className="text-[#FF4500]">01.</span> Transparent Membership
            </motion.p>
            <h2 className="mt-3 font-display text-3xl sm:text-5xl font-bold tracking-tight leading-[1.06] text-white [text-wrap:balance]">
              <motion.span variants={staggerFadeUpVariants} className="block">
                Zero hidden charges.
              </motion.span>
              <motion.span variants={staggerFadeUpVariants} className="block text-[#A1A1AA]">
                Built for Hiriyur lifters.
              </motion.span>
            </h2>
          </div>

          <motion.button
            type="button"
            variants={staggerFadeUpVariants}
            data-cursor="TRIAL"
            whileHover={{scale: 1.03}}
            whileTap={{scale: 0.96}}
            onClick={onOpenTrialModal}
            className="gloss-interactive inline-flex items-center gap-2 self-start md:self-auto min-h-[44px] px-5 py-2 rounded-full border border-white/20 hover:border-white/55 bg-[#121215] text-xs font-semibold text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>Try 3 Days Free First</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-[#FF4500]" />
          </motion.button>
        </motion.div>

        <ArchitecturalRule className="mt-8" />

        {/* Strength Training Pricing Grid */}
        <MembershipTierGrid
          title="Strength Training"
          subtitle="3 Months · 6 Months · 12 Months"
          tiers={STRENGTH_TRAINING_TIERS}
        />

        {/* Personal Trainer Pricing Grid */}
        <MembershipTierGrid
          title="Personal Trainer"
          subtitle="30 Days · 60 Days · 100 Days"
          tiers={PERSONAL_TRAINER_TIERS}
        />

        {/* Staggered Entrance Google Review Discount & Personal Training Callout */}
        <motion.div
          variants={staggerContainerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={STAGGER_VIEWPORT}
          className="gloss-surface mt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-[#FACC15]/35 px-6 py-4"
        >
          <motion.div variants={staggerFadeUpVariants} className="text-sm text-[#D4D4D8]">
            <span className="font-semibold text-[#FACC15]">
              Google Maps Member Reward · Get Up to 5% Off:
            </span>{' '}
            Post a 5-star review (at least 2 lines) on Google Maps or enquire about custom 1-on-1
            Personal Training with Coach Jeeva.
          </motion.div>
          <div className="flex flex-wrap items-center gap-4 shrink-0">
            <motion.a
              variants={staggerFadeUpVariants}
              href="#google-review-reward"
              data-cursor="5% OFF"
              className="inline-flex items-center gap-1.5 font-mono-tabular text-xs font-semibold text-white hover:text-[#22C55E] transition-colors whitespace-nowrap"
            >
              <span>Claim Up to 5% Off</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-[#22C55E]" />
            </motion.a>
            <motion.a
              variants={staggerFadeUpVariants}
              href={buildWhatsAppUrl(
                'Hi MAX FITNESS HIRIYUR (Jeeva), please share your membership and 1-on-1 Personal Training package rates in Hiriyur.'
              )}
              target="_blank"
              rel="noopener noreferrer"
              data-cursor="RATES"
              className="inline-flex items-center gap-1.5 font-mono-tabular text-xs font-medium text-[#38BDF8] hover:text-white transition-colors whitespace-nowrap"
            >
              <span>Request PT Rates</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </motion.a>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
