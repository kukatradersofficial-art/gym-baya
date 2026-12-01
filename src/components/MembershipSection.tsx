import {motion} from 'motion/react';
import {ArrowUpRight, Check} from 'lucide-react';
import {MEMBERSHIP_TIERS, buildWhatsAppUrl} from '../data/gymData';
import {
  ArchitecturalRule,
  ParallaxLayer,
  STAGGER_VIEWPORT,
  staggerCardVariants,
  staggerContainerVariants,
  staggerFadeUpVariants,
  staggerFeatureItemVariants,
} from './CinematicEffects';

interface MembershipSectionProps {
  onOpenTrialModal: () => void;
}

const TIER_OFFSETS = [20, -14, 24];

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
                Built for Chandkhuri lifters.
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

        {/* Staggered Entrance 3-Tier Membership Grid + Vertical Parallax */}
        <motion.div
          variants={staggerContainerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={STAGGER_VIEWPORT}
          className="mt-10 grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch"
        >
          {MEMBERSHIP_TIERS.map((tier, index) => (
            <motion.div key={tier.id} variants={staggerCardVariants} className="flex">
              <ParallaxLayer offset={TIER_OFFSETS[index] ?? 18} className="flex w-full">
                <motion.div
                  data-gloss="true"
                  whileHover={{y: -6}}
                  className={`gloss-surface gloss-interactive w-full rounded-2xl p-7 flex flex-col justify-between border transition-colors duration-200 ${
                    tier.highlighted
                      ? 'border-[#FF4500]/80'
                      : 'border-white/[0.1] hover:border-white/25'
                  }`}
                >
                  <div>
                    <motion.div variants={staggerFeatureItemVariants} className="min-h-[20px]">
                      <span
                        className={`font-mono-tabular text-xs font-medium ${
                          tier.highlighted ? 'text-[#FF4500]' : 'text-[#71717A]'
                        }`}
                      >
                        {tier.kicker ?? `Tier 0${index + 1}`}
                      </span>
                    </motion.div>

                    <motion.h3
                      variants={staggerFeatureItemVariants}
                      className="mt-2.5 font-display text-2xl sm:text-3xl font-bold tracking-tight text-white"
                    >
                      {tier.name}
                    </motion.h3>

                    <motion.div
                      variants={staggerFeatureItemVariants}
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
                      variants={staggerFeatureItemVariants}
                      className="mt-4 text-sm leading-relaxed text-[#A1A1AA]"
                    >
                      {tier.summary}
                    </motion.p>

                    <ul className="mt-5 space-y-3">
                      {tier.features.map((feature) => (
                        <motion.li
                          key={feature}
                          variants={staggerFeatureItemVariants}
                          className="flex items-start gap-3 text-sm text-[#D4D4D8]"
                        >
                          <Check
                            className={`w-4 h-4 mt-0.5 shrink-0 ${
                              tier.highlighted ? 'text-[#FF4500]' : 'text-[#A1A1AA]'
                            }`}
                          />
                          <span>{feature}</span>
                        </motion.li>
                      ))}
                    </ul>
                  </div>

                  <motion.div
                    variants={staggerFeatureItemVariants}
                    className="mt-8 pt-5 border-t border-white/[0.08]"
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
              </ParallaxLayer>
            </motion.div>
          ))}
        </motion.div>

        {/* Staggered Entrance Add-on Personal Training Note */}
        <motion.div
          variants={staggerContainerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={STAGGER_VIEWPORT}
          className="gloss-surface mt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-white/[0.09] px-6 py-4"
        >
          <motion.div variants={staggerFadeUpVariants} className="text-sm text-[#D4D4D8]">
            <span className="font-semibold text-white">
              Looking for dedicated 1-on-1 Personal Training?
            </span>{' '}
            Custom 12-session and monthly coached packages are calibrated after your floor
            assessment.
          </motion.div>
          <motion.a
            variants={staggerFadeUpVariants}
            href={buildWhatsAppUrl(
              'Hi Shree Ram Gym and Fitness, please share your 1-on-1 Personal Training package options in Chandkhuri, Jugesar.'
            )}
            target="_blank"
            rel="noopener noreferrer"
            data-cursor="RATES"
            className="inline-flex items-center gap-1.5 font-mono-tabular text-xs font-medium text-[#FF4500] hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            <span>Request PT Rates</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </motion.a>
        </motion.div>
      </div>
    </section>
  );
}
