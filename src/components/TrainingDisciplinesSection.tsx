import {useState} from 'react';
import {AnimatePresence, motion} from 'motion/react';
import {ArrowUpRight, ChevronDown} from 'lucide-react';
import {TRAINING_PROGRAMS, buildWhatsAppUrl} from '../data/gymData';
import {
  AnimatedHeading,
  ArchitecturalRule,
  ParallaxLayer,
  RevealLine,
  ScrollCinemaStage,
  ScrollFadeUp,
} from './CinematicEffects';
import {ResilientImage} from './ResilientImage';

const DISCIPLINE_ACCENTS: Record<string, {text: string; bar: string}> = {
  'strength-training': {text: 'text-[#FF4500]', bar: 'bg-[#FF4500]'},
  'cardio-fat-loss': {text: 'text-[#38BDF8]', bar: 'bg-[#38BDF8]'},
  'personal-training': {text: 'text-[#F59E0B]', bar: 'bg-[#F59E0B]'},
  'diet-and-nutrition': {text: 'text-[#22C55E]', bar: 'bg-[#22C55E]'},
};

export function TrainingDisciplinesSection() {
  const [activeId, setActiveId] = useState<string>(TRAINING_PROGRAMS[0].id);

  return (
    <section
      id="training"
      className="relative bg-[#0E0E11] py-16 md:py-24 border-b border-white/[0.08] overflow-hidden"
    >
      <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8">
        {/* Heading powered by IntersectionObserver + Framer Motion */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
          <AnimatedHeading className="max-w-2xl">
            <p className="font-mono-tabular text-xs font-medium tracking-[0.14em] text-[#A1A1AA]">
              <span className="text-[#FF4500]">03.</span> Training Disciplines
            </p>
            <h2 className="mt-3 font-display text-3xl sm:text-5xl font-bold tracking-tight leading-[1.06] text-white [text-wrap:balance]">
              <RevealLine>Four disciplines built</RevealLine>
              <RevealLine delay={0.08} className="text-[#A1A1AA]">
                for measurable output.
              </RevealLine>
            </h2>
          </AnimatedHeading>
          <ScrollFadeUp delay={0.14} yOffset={24}>
            <p className="text-sm text-[#A1A1AA] max-w-sm leading-relaxed">
              Select any training track to inspect its intensity profile, weekly split, and direct
              WhatsApp coaching enquiry.
            </p>
          </ScrollFadeUp>
        </div>

        <ArchitecturalRule className="mt-8" />

        {/* Desktop Expanding Glossy Editorial Blades with Scroll Fade-Up + Vertical Depth */}
        <ParallaxLayer offset={22} className="hidden lg:block mt-10">
          <ScrollFadeUp delay={0.08} yOffset={36}>
            <ScrollCinemaStage>
              <div className="flex h-[520px] gap-3.5">
              {TRAINING_PROGRAMS.map((program, bIdx) => {
                const isActive = program.id === activeId;
                const accent = DISCIPLINE_ACCENTS[program.id] ?? DISCIPLINE_ACCENTS['strength-training'];
                return (
                  <motion.div
                    key={program.id}
                    layout
                    initial={{opacity: 0, y: 24}}
                    whileInView={{opacity: 1, y: 0}}
                    viewport={{once: true, amount: 0.1}}
                    data-cursor="EXPAND"
                    data-gloss="true"
                    onMouseEnter={() => setActiveId(program.id)}
                    onClick={() => setActiveId(program.id)}
                    whileTap={{scale: 0.99}}
                    transition={{
                      layout: {type: 'spring', stiffness: 180, damping: 26},
                      opacity: {duration: 0.65, delay: bIdx * 0.08, ease: [0.22, 1, 0.36, 1]},
                      y: {duration: 0.72, delay: bIdx * 0.08, ease: [0.22, 1, 0.36, 1]},
                    }}
                    style={{flex: isActive ? 3.2 : 0.92}}
                    className={`gloss-interactive relative rounded-2xl overflow-hidden border cursor-pointer group transition-[border-color,box-shadow] duration-300 ${
                      isActive
                        ? 'border-white/30 bg-[#0A0A0C] shadow-[0_24px_60px_-20px_rgba(0,0,0,0.85)]'
                        : 'border-white/[0.09] bg-[#121215] hover:border-white/30'
                    }`}
                  >
                    {/* Full-Bleed Authentic Gym Photography */}
                    <ResilientImage
                      src={program.image}
                      alt={program.imageAlt}
                      loading="lazy"
                      className={`absolute inset-0 w-full h-full object-cover ${
                        program.imagePosition ?? 'object-center'
                      } transition-all duration-700 ease-out ${
                        isActive
                          ? 'scale-105 opacity-75'
                          : 'scale-100 opacity-45 grayscale group-hover:opacity-60 group-hover:grayscale-0'
                      }`}
                    />

                    <div
                      className={`absolute inset-0 transition-opacity duration-300 ${
                        isActive
                          ? 'bg-gradient-to-t from-[#0A0A0C] via-[#0A0A0C]/65 to-[#0A0A0C]/20'
                          : 'bg-gradient-to-t from-[#0A0A0C]/95 via-[#0A0A0C]/55 to-[#0A0A0C]/40'
                      }`}
                    />

                    {/* Top Number & Duration */}
                    <div className="relative z-10 p-6 flex items-center justify-between">
                      <span
                        className={`font-mono-tabular text-sm font-semibold ${
                          isActive ? accent.text : 'text-[#A1A1AA]'
                        }`}
                      >
                        {program.number}.
                      </span>
                      {isActive && (
                        <motion.span
                          initial={{opacity: 0, x: 6}}
                          animate={{opacity: 1, x: 0}}
                          transition={{duration: 0.24}}
                          className="font-mono-tabular text-xs text-[#D4D4D8]"
                        >
                          {program.sessionDuration}
                        </motion.span>
                      )}
                    </div>

                    {/* Collapsed Vertical Title */}
                    {!isActive && (
                      <div className="absolute inset-x-0 bottom-8 z-10 flex flex-col items-center justify-end px-3">
                        <span
                          style={{writingMode: 'vertical-rl'}}
                          className="rotate-180 font-display text-2xl font-semibold tracking-tight text-white/85 group-hover:text-white group-hover:-translate-y-2 transition-all duration-300 whitespace-nowrap"
                        >
                          {program.shortTitle}
                        </span>
                      </div>
                    )}

                    {/* Expanded Content */}
                    <AnimatePresence>
                      {isActive && (
                        <motion.div
                          key={`expanded-${program.id}`}
                          initial={{opacity: 0, y: 18}}
                          animate={{opacity: 1, y: 0}}
                          exit={{opacity: 0, y: 10}}
                          transition={{duration: 0.3, delay: 0.04, ease: [0.16, 1, 0.3, 1]}}
                          className="absolute inset-x-0 bottom-0 z-10 p-7"
                        >
                          <p className={`font-mono-tabular text-xs font-medium ${accent.text}`}>
                            {program.subtitle}
                          </p>
                          <h3 className="mt-1.5 font-display text-3xl xl:text-4xl font-bold tracking-tight text-white">
                            {program.title}
                          </h3>
                          <p className="mt-2.5 max-w-xl text-sm leading-[1.65] text-[#D4D4D8]">
                            {program.description}
                          </p>

                          <div className="mt-5 pt-4 border-t border-white/12 grid grid-cols-3 gap-4">
                            <div>
                              <span className="block font-mono-tabular text-[11px] text-[#71717A]">
                                Focus
                              </span>
                              <span className="mt-1 block text-xs font-medium text-white">
                                {program.focus}
                              </span>
                            </div>
                            <div>
                              <span className="block font-mono-tabular text-[11px] text-[#71717A]">
                                Intensity
                              </span>
                              <div
                                className="mt-1.5 flex items-center gap-1"
                                aria-label={program.intensity}
                              >
                                {[1, 2, 3, 4, 5].map((bar) => (
                                  <motion.span
                                    key={bar}
                                    initial={{scaleX: 0}}
                                    animate={{scaleX: 1}}
                                    transition={{delay: 0.06 + bar * 0.035, duration: 0.24}}
                                    style={{transformOrigin: 'left'}}
                                    className={`h-1.5 w-5 rounded-full ${
                                      bar <= program.intensityLevel ? accent.bar : 'bg-white/15'
                                    }`}
                                  />
                                ))}
                              </div>
                              <span className="mt-1 block font-mono-tabular text-[11px] text-[#D4D4D8]">
                                {program.intensity}
                              </span>
                            </div>
                            <div>
                              <span className="block font-mono-tabular text-[11px] text-[#71717A]">
                                Weekly Split
                              </span>
                              <span className="mt-1 block text-xs font-medium text-white">
                                {program.recommendedSplit}
                              </span>
                            </div>
                          </div>

                          <div className="mt-5">
                            <motion.a
                              href={buildWhatsAppUrl(program.whatsappMessage)}
                              target="_blank"
                              rel="noopener noreferrer"
                              data-cursor="CHAT"
                              whileHover={{y: -2, scale: 1.03}}
                              whileTap={{scale: 0.96}}
                              transition={{type: 'spring', stiffness: 380, damping: 22}}
                              onClick={(e) => e.stopPropagation()}
                              className="group/cta btn-kinetic inline-flex items-center gap-2 min-h-[44px] px-6 py-2.5 rounded-full bg-[#FF4500] hover:bg-[#E63E00] hover:shadow-[0_12px_28px_-8px_rgba(255,69,0,0.6)] text-white text-xs font-semibold tracking-[0.02em] transition-[background-color,box-shadow] duration-200 whitespace-nowrap"
                            >
                              <span>Start {program.shortTitle} on WhatsApp</span>
                              <ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover/cta:translate-x-0.5 group-hover/cta:-translate-y-0.5" />
                            </motion.a>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                );
              })}
            </div>
          </ScrollCinemaStage>
          </ScrollFadeUp>
        </ParallaxLayer>

        {/* Mobile & Tablet Glossy Cinematic Accordion (< lg) */}
        <ParallaxLayer offset={16} className="lg:hidden mt-8">
          <div className="space-y-3">
            {TRAINING_PROGRAMS.map((program, pIdx) => {
              const isActive = program.id === activeId;
              const accent =
                DISCIPLINE_ACCENTS[program.id] ?? DISCIPLINE_ACCENTS['strength-training'];
              return (
                <ScrollFadeUp key={program.id} delay={pIdx * 0.08} yOffset={26}>
                  <motion.div
                    layout
                    transition={{layout: {type: 'spring', stiffness: 260, damping: 28}}}
                    className={`gloss-surface rounded-2xl border overflow-hidden transition-all duration-300 ${
                      isActive
                        ? 'border-white/30 shadow-[0_18px_42px_-16px_rgba(255,69,0,0.22)]'
                        : 'border-white/[0.09]'
                    }`}
                  >
                  <motion.button
                    type="button"
                    data-gloss="true"
                    whileTap={{scale: 0.975}}
                    onClick={() => setActiveId(program.id)}
                    aria-expanded={isActive}
                    className="gloss-interactive w-full px-5 py-4 flex items-center justify-between gap-4 text-left cursor-pointer"
                  >
                    <div className="flex items-baseline gap-3 min-w-0">
                      <span
                        className={`font-mono-tabular text-sm ${
                          isActive ? `${accent.text} font-semibold` : 'text-[#71717A]'
                        }`}
                      >
                        {program.number}.
                      </span>
                      <div className="min-w-0">
                        <h3 className="font-display text-xl font-semibold tracking-tight text-white">
                          {program.title}
                        </h3>
                        <p className="text-xs text-[#A1A1AA] truncate">{program.subtitle}</p>
                      </div>
                    </div>
                    <motion.span
                      animate={{rotate: isActive ? 180 : 0}}
                      transition={{type: 'spring', stiffness: 280, damping: 22}}
                      className="shrink-0"
                    >
                      <ChevronDown
                        className={`w-5 h-5 transition-colors duration-200 ${
                          isActive ? accent.text : 'text-[#71717A]'
                        }`}
                      />
                    </motion.span>
                  </motion.button>

                  <AnimatePresence initial={false}>
                    {isActive && (
                      <motion.div
                        initial={{opacity: 0, height: 0}}
                        animate={{opacity: 1, height: 'auto'}}
                        exit={{opacity: 0, height: 0}}
                        transition={{duration: 0.34, ease: [0.16, 1, 0.3, 1]}}
                        className="overflow-hidden"
                      >
                        <div className="px-5 pb-5 space-y-4">
                          <motion.div
                            initial={{clipPath: 'inset(0% 0% 100% 0% round 12px)', scale: 1.06}}
                            animate={{clipPath: 'inset(0% 0% 0% 0% round 12px)', scale: 1}}
                            transition={{duration: 0.55, ease: [0.16, 1, 0.3, 1]}}
                            className="aspect-[16/10] rounded-xl overflow-hidden border border-white/10"
                          >
                            <ResilientImage
                              src={program.image}
                              alt={program.imageAlt}
                              loading="lazy"
                              className={`w-full h-full object-cover ${
                                program.imagePosition ?? 'object-center'
                              }`}
                            />
                          </motion.div>
                          <p className="text-sm leading-relaxed text-[#D4D4D8]">
                            {program.description}
                          </p>
                          <div className="grid grid-cols-2 gap-4 pt-3 border-t border-white/[0.08] text-xs">
                            <div>
                              <span className="block font-mono-tabular text-[11px] text-[#71717A]">
                                Intensity
                              </span>
                              <div className="mt-1.5 flex items-center gap-1">
                                {[1, 2, 3, 4, 5].map((bar) => (
                                  <motion.span
                                    key={bar}
                                    initial={{scaleX: 0}}
                                    animate={{scaleX: 1}}
                                    transition={{delay: 0.08 + bar * 0.04, duration: 0.24}}
                                    style={{transformOrigin: 'left'}}
                                    className={`h-1.5 w-4 rounded-full ${
                                      bar <= program.intensityLevel ? accent.bar : 'bg-white/15'
                                    }`}
                                  />
                                ))}
                              </div>
                              <span className="mt-1 block font-mono-tabular text-[#D4D4D8]">
                                {program.intensity}
                              </span>
                            </div>
                            <div>
                              <span className="block font-mono-tabular text-[11px] text-[#71717A]">
                                Split
                              </span>
                              <span className="mt-1 block text-white">
                                {program.recommendedSplit}
                              </span>
                            </div>
                          </div>
                          <motion.a
                            href={buildWhatsAppUrl(program.whatsappMessage)}
                            target="_blank"
                            rel="noopener noreferrer"
                            whileTap={{scale: 0.96}}
                            className="btn-kinetic w-full inline-flex items-center justify-center gap-2 min-h-[48px] rounded-full bg-[#FF4500] hover:bg-[#E63E00] text-white text-xs font-semibold transition-colors"
                          >
                            <span>Enquire on WhatsApp</span>
                            <ArrowUpRight className="w-4 h-4" />
                          </motion.a>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
                </ScrollFadeUp>
              );
            })}
          </div>
        </ParallaxLayer>
      </div>
    </section>
  );
}
