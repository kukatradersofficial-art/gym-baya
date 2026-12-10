import {useState} from 'react';
import {AnimatePresence, motion} from 'motion/react';
import {ArrowUpRight, Droplets, Flame, Utensils} from 'lucide-react';
import {DIET_PLANS, buildWhatsAppUrl} from '../data/gymData';
import {
  AnimatedHeading,
  ArchitecturalRule,
  ParallaxLayer,
  RevealLine,
  STAGGER_EASE,
  ScrollFadeUp,
} from './CinematicEffects';
import {Magnetic} from './Magnetic';

const MEAL_SLOT_BACKGROUNDS = [
  'bg-gradient-to-r from-[#2D142C] via-[#511835] to-[#1D162B] hover:via-[#641E42]',
  'bg-gradient-to-r from-[#261B0D] via-[#5C3A12] to-[#1C1914] hover:via-[#704616]',
  'bg-gradient-to-r from-[#0F233A] via-[#134263] to-[#0E2438] hover:via-[#17517A]',
  'bg-gradient-to-r from-[#0E291F] via-[#144B34] to-[#0E231D] hover:via-[#185E40]',
  'bg-gradient-to-r from-[#1D173A] via-[#3A2268] to-[#171832] hover:via-[#482B80]',
];

export function NutritionSection() {
  const [selectedId, setSelectedId] = useState<string>(DIET_PLANS[0].id);

  const activePlan = DIET_PLANS.find((plan) => plan.id === selectedId) ?? DIET_PLANS[0];

  return (
    <section
      id="nutrition"
      aria-labelledby="nutrition-heading"
      className="relative bg-[#0E0E11] py-16 md:py-24 border-b border-white/[0.08] overflow-hidden"
    >
      <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8">
        {/* Header + Diet Goal Tabs */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <AnimatedHeading className="max-w-2xl">
            <p className="font-mono-tabular text-xs font-medium tracking-[0.14em] text-[#A1A1AA]">
              <span className="text-[#FF4500]">05.</span> Diet Plan &amp; Nutrition
            </p>
            <h2
              id="nutrition-heading"
              className="mt-3 font-display text-3xl sm:text-5xl font-bold tracking-tight leading-[1.06] text-white [text-wrap:balance]"
            >
              <RevealLine>Eat with structure.</RevealLine>
              <RevealLine delay={0.08} className="text-[#A1A1AA]">
                Recover and grow stronger.
              </RevealLine>
            </h2>
          </AnimatedHeading>

          {/* Interactive Gliding Goal Tabs */}
          <ScrollFadeUp delay={0.14} yOffset={24} className="shrink-0">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5 p-1 rounded-xl bg-[#0A0A0C] border border-white/[0.09]">
            {DIET_PLANS.map((plan) => {
              const selected = plan.id === activePlan.id;
              return (
                <motion.button
                  key={plan.id}
                  type="button"
                  data-cursor="DIET"
                  whileTap={{scale: 0.96}}
                  onClick={() => setSelectedId(plan.id)}
                  className={`relative min-h-[42px] px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    selected ? 'text-white' : 'text-[#A1A1AA] hover:text-white'
                  }`}
                >
                  {selected && (
                    <motion.span
                      layoutId="nutrition-goal-pill"
                      transition={{type: 'spring', stiffness: 360, damping: 28}}
                      className="btn-kinetic absolute inset-0 rounded-lg bg-[#FF4500]"
                    />
                  )}
                  <span className="relative z-10">{plan.label}</span>
                </motion.button>
              );
            })}
            </div>
          </ScrollFadeUp>
        </div>

        <ArchitecturalRule className="mt-8" />

        {/* Vertical Parallax Two-Column Diet Architecture with Scroll Fade-Up */}
        <ScrollFadeUp delay={0.08} yOffset={34}>
          <AnimatePresence mode="wait">
          <motion.div
            key={activePlan.id}
            initial={{opacity: 0, y: 16}}
            animate={{opacity: 1, y: 0}}
            exit={{opacity: 0, y: -12}}
            transition={{duration: 0.34, ease: STAGGER_EASE}}
            className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch"
          >
            {/* Left 4 Columns: Daily Macro & Hydration Blueprint */}
            <ParallaxLayer offset={18} className="lg:col-span-4 flex">
              <div className="gloss-surface w-full rounded-2xl border border-white/[0.1] p-6 sm:p-7 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-mono-tabular text-xs font-medium text-[#FF4500]">
                      {activePlan.badge}
                    </span>
                    <Utensils className="w-4 h-4 text-[#FF4500] shrink-0" />
                  </div>

                  <h3 className="mt-2.5 font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
                    {activePlan.label}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#A1A1AA]">
                    {activePlan.summary}
                  </p>

                  {/* Macro Metrics Grid */}
                  <div className="mt-6 grid grid-cols-2 gap-3">
                    <motion.div
                      whileHover={{y: -3, scale: 1.015}}
                      transition={{type: 'spring', stiffness: 360, damping: 24}}
                      className="group rounded-xl border border-white/[0.08] hover:border-[#FF4500]/45 bg-[#0A0A0C]/80 p-3.5 transition-colors duration-250"
                    >
                      <span className="inline-flex items-center gap-1.5 font-mono-tabular text-[11px] text-[#A1A1AA]">
                        <Flame className="w-3.5 h-3.5 text-[#FF4500] transition-transform duration-250 group-hover:scale-115" />
                        <span>Calories</span>
                      </span>
                      <p className="mt-1 font-mono-tabular text-base sm:text-lg font-semibold text-white">
                        {activePlan.caloriesTarget}
                      </p>
                    </motion.div>
                    <motion.div
                      whileHover={{y: -3, scale: 1.015}}
                      transition={{type: 'spring', stiffness: 360, damping: 24}}
                      className="rounded-xl border border-white/[0.08] hover:border-[#F59E0B]/45 bg-[#0A0A0C]/80 p-3.5 transition-colors duration-250"
                    >
                      <span className="block font-mono-tabular text-[11px] text-[#F59E0B]">
                        Daily Protein
                      </span>
                      <p className="mt-1 font-mono-tabular text-base sm:text-lg font-semibold text-white">
                        {activePlan.proteinTarget}
                      </p>
                    </motion.div>
                    <motion.div
                      whileHover={{y: -3, scale: 1.015}}
                      transition={{type: 'spring', stiffness: 360, damping: 24}}
                      className="rounded-xl border border-white/[0.08] hover:border-[#38BDF8]/45 bg-[#0A0A0C]/80 p-3.5 transition-colors duration-250"
                    >
                      <span className="block font-mono-tabular text-[11px] text-[#38BDF8]">
                        Complex Carbs
                      </span>
                      <p className="mt-1 font-mono-tabular text-base font-semibold text-white">
                        {activePlan.carbsTarget}
                      </p>
                    </motion.div>
                    <motion.div
                      whileHover={{y: -3, scale: 1.015}}
                      transition={{type: 'spring', stiffness: 360, damping: 24}}
                      className="rounded-xl border border-white/[0.08] hover:border-[#22C55E]/45 bg-[#0A0A0C]/80 p-3.5 transition-colors duration-250"
                    >
                      <span className="block font-mono-tabular text-[11px] text-[#22C55E]">
                        Healthy Fats
                      </span>
                      <p className="mt-1 font-mono-tabular text-base font-semibold text-white">
                        {activePlan.fatsTarget}
                      </p>
                    </motion.div>
                  </div>

                  <motion.div
                    whileHover={{y: -2}}
                    transition={{type: 'spring', stiffness: 360, damping: 24}}
                    className="group mt-4 rounded-xl border border-white/[0.08] hover:border-[#38BDF8]/40 bg-[#0A0A0C]/70 px-4 py-3 flex items-center justify-between gap-3 transition-colors duration-250"
                  >
                    <span className="inline-flex items-center gap-2 font-mono-tabular text-xs text-[#D4D4D8]">
                      <Droplets className="w-4 h-4 text-[#38BDF8] transition-transform duration-250 group-hover:scale-115" />
                      <span>Daily Hydration</span>
                    </span>
                    <span className="font-mono-tabular text-xs font-semibold text-white">
                      {activePlan.hydrationTarget}
                    </span>
                  </motion.div>
                </div>

                <div className="mt-7 pt-5 border-t border-white/[0.08]">
                  <Magnetic className="w-full">
                    <motion.a
                      href={buildWhatsAppUrl(activePlan.whatsappMessage)}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-cursor="DIET"
                      whileHover={{y: -2, scale: 1.02}}
                      whileTap={{scale: 0.96}}
                      transition={{type: 'spring', stiffness: 380, damping: 22}}
                      className="group btn-kinetic w-full inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-2.5 rounded-full bg-[#FF4500] hover:bg-[#E63E00] hover:shadow-[0_14px_30px_-10px_rgba(255,69,0,0.6)] text-white text-xs sm:text-sm font-semibold transition-[background-color,box-shadow] duration-200 whitespace-nowrap"
                    >
                      <span>Get Custom Chart on WhatsApp</span>
                      <ArrowUpRight className="w-4 h-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </motion.a>
                  </Magnetic>
                  <p className="mt-2.5 text-[11px] font-mono-tabular text-[#71717A] text-center">
                    Reviewed directly by Coach Jeeva · +91 91089 73529
                  </p>
                </div>
              </div>
            </ParallaxLayer>

            {/* Right 8 Columns: Structured 5-Slot Daily Meal Schedule */}
            <ParallaxLayer offset={-18} className="lg:col-span-8 flex">
              <div className="w-full rounded-2xl border border-white/[0.16] bg-gradient-to-br from-[#1B1D2E] via-[#131826] to-[#10181D] shadow-[0_24px_60px_rgba(0,0,0,0.55)] overflow-hidden flex flex-col">
                <div className="px-6 py-4 border-b border-white/[0.12] bg-gradient-to-r from-[#4C1D24] via-[#1E2B45] to-[#153B2E] flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono-tabular text-xs font-medium text-white">
                    Daily Meal Architecture · Hiriyur Home Staples
                  </span>
                  <span className="font-mono-tabular text-[11px] text-[#A1A1AA]">
                    5 Structured Feeding Windows
                  </span>
                </div>

                <div className="divide-y divide-white/[0.08] flex-1">
                  {activePlan.meals.map((meal, mIdx) => (
                    <motion.div
                      key={meal.timing}
                      initial={{opacity: 0, x: -16}}
                      animate={{opacity: 1, x: 0}}
                      whileHover={{x: 6}}
                      transition={{
                        opacity: {delay: mIdx * 0.06, duration: 0.45, ease: STAGGER_EASE},
                        x: {type: 'spring', stiffness: 320, damping: 26},
                      }}
                      className={`p-5 sm:px-6 sm:py-5 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-6 ${
                        MEAL_SLOT_BACKGROUNDS[mIdx % MEAL_SLOT_BACKGROUNDS.length]
                      }`}
                    >
                      <div className="space-y-1 max-w-xl">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span className="font-mono-tabular text-[11px] font-semibold text-[#FF4500]">
                            {meal.timing}
                          </span>
                          <span className="text-white/20">·</span>
                          <h4 className="font-display text-base sm:text-lg font-semibold text-white">
                            {meal.title}
                          </h4>
                        </div>
                        <p className="text-sm leading-relaxed text-[#D4D4D8]">{meal.items}</p>
                      </div>

                      <div className="shrink-0 sm:text-right">
                        <span className="inline-block font-mono-tabular text-[11px] text-[#A1A1AA] border border-white/[0.1] bg-[#0A0A0C]/70 rounded-full px-3 py-1">
                          {meal.macrosNote}
                        </span>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </ParallaxLayer>
          </motion.div>
        </AnimatePresence>
        </ScrollFadeUp>
      </div>
    </section>
  );
}
