import React, {useEffect, useMemo, useRef, useState} from 'react';
import {AnimatePresence, motion} from 'motion/react';
import {ArrowUpRight, CheckCircle2, RotateCcw} from 'lucide-react';
import {buildWhatsAppUrl} from '../data/gymData';
import {
  AnimatedHeading,
  AnimatedNumber,
  ArchitecturalRule,
  CinematicConfettiBurst,
  ParallaxLayer,
  ParallaxText,
  RevealLine,
  ScrollCinemaStage,
  ScrollFadeUp,
  ScrollSlideIn,
  SectionFlowingLines,
  SectionReveal,
  useOffscreenPause,
  type ConfettiBurstOrigin,
} from './CinematicEffects';
import {Magnetic} from './Magnetic';

type Gender = 'male' | 'female';
type FitnessGoal = 'muscle_gain' | 'fat_loss' | 'recomposition';

const GOAL_OPTIONS: {id: FitnessGoal; label: string; delta: number; track: string}[] = [
  {
    id: 'muscle_gain',
    label: 'Muscle Gain',
    delta: 300,
    track: '01. Strength Training + Diet & Nutrition',
  },
  {
    id: 'fat_loss',
    label: 'Fat Loss',
    delta: -450,
    track: '02. Cardio & Fat Loss + Nutrition',
  },
  {
    id: 'recomposition',
    label: 'Recomposition',
    delta: -120,
    track: '03. Personal Training + Balanced Diet',
  },
];

const FREQUENCY_OPTIONS: {days: number; label: string; multiplier: number}[] = [
  {days: 3, label: '3 Days / Wk', multiplier: 1.375},
  {days: 5, label: '4–5 Days / Wk', multiplier: 1.55},
  {days: 6, label: '6 Days / Wk', multiplier: 1.725},
];

function classifyBmi(bmi: number): {label: string; toneClass: string} {
  if (bmi < 18.5) return {label: 'Underweight', toneClass: 'text-[#D4D4D8]'};
  if (bmi < 25) return {label: 'Optimal Range', toneClass: 'text-[#22C55E]'};
  if (bmi < 30) return {label: 'Overweight Range', toneClass: 'text-[#D4D4D8]'};
  return {label: 'High Body-Mass Range', toneClass: 'text-[#E50914]'};
}

export function GoalPlannerSection() {
  const {ref: sectionRef} = useOffscreenPause<HTMLElement>({
    rootMargin: '200px 0px',
  });
  const [gender, setGender] = useState<Gender>('male');
  const [age, setAge] = useState<number>(26);
  const [heightCm, setHeightCm] = useState<number>(175);
  const [weightKg, setWeightKg] = useState<number>(74);
  const [trainingDays, setTrainingDays] = useState<number>(5);
  const [goal, setGoal] = useState<FitnessGoal>('muscle_gain');

  const handleReset = () => {
    setGender('male');
    setAge(26);
    setHeightCm(175);
    setWeightKg(74);
    setTrainingDays(5);
    setGoal('muscle_gain');
  };

  const results = useMemo(() => {
    const safeHeight = Math.max(130, Math.min(220, heightCm));
    const safeWeight = Math.max(38, Math.min(180, weightKg));
    const safeAge = Math.max(15, Math.min(75, age));

    const heightM = safeHeight / 100;
    const bmi = safeWeight / (heightM * heightM);
    const bmiMeta = classifyBmi(bmi);

    const bmr =
      gender === 'male'
        ? 10 * safeWeight + 6.25 * safeHeight - 5 * safeAge + 5
        : 10 * safeWeight + 6.25 * safeHeight - 5 * safeAge - 161;

    const freq =
      FREQUENCY_OPTIONS.find((item) => item.days === trainingDays) ?? FREQUENCY_OPTIONS[1];
    const maintenanceCalories = Math.round(bmr * freq.multiplier);

    const selectedGoal = GOAL_OPTIONS.find((item) => item.id === goal) ?? GOAL_OPTIONS[0];
    const targetCalories = Math.max(
      1350,
      Math.round((maintenanceCalories + selectedGoal.delta) / 10) * 10
    );

    const proteinMultiplier = goal === 'fat_loss' ? 2.1 : goal === 'recomposition' ? 2.0 : 1.9;
    const proteinGrams = Math.round(safeWeight * proteinMultiplier);
    const fatGrams = Math.round((targetCalories * 0.26) / 9);
    const remainingKcal = Math.max(200, targetCalories - proteinGrams * 4 - fatGrams * 9);
    const carbsGrams = Math.round(remainingKcal / 4);

    const totalMacroKcal = proteinGrams * 4 + carbsGrams * 4 + fatGrams * 9;
    const proteinPct = Math.round(((proteinGrams * 4) / totalMacroKcal) * 100);
    const carbsPct = Math.round(((carbsGrams * 4) / totalMacroKcal) * 100);
    const fatPct = Math.max(0, 100 - proteinPct - carbsPct);

    const whatsappText = [
      'Hi MAX FITNESS HIRIYUR (Coach Jeeva), here is my Goal Planner profile from your website:',
      `• Goal: ${selectedGoal.label}`,
      `• Stats: ${safeHeight} cm | ${safeWeight} kg | Age ${safeAge} (${gender === 'male' ? 'Male' : 'Female'})`,
      `• Training Frequency: ${freq.label}`,
      `• BMI: ${bmi.toFixed(1)} (${bmiMeta.label})`,
      `• Target Daily Calories: ${targetCalories} kcal (Maintenance: ${maintenanceCalories} kcal)`,
      `• Daily Macros: ${proteinGrams}g Protein | ${carbsGrams}g Carbs | ${fatGrams}g Fats`,
      `• Recommended Track: ${selectedGoal.track}`,
      'I would like to book my 3-Day Free Trial and discuss my Diet & Training plan at Sri Shyla Road, Hiriyur.',
    ].join('\n');

    return {
      bmi,
      bmiMeta,
      maintenanceCalories,
      targetCalories,
      proteinGrams,
      carbsGrams,
      fatGrams,
      proteinPct,
      carbsPct,
      fatPct,
      recommendedTrack: selectedGoal.track,
      goalLabel: selectedGoal.label,
      whatsappUrl: buildWhatsAppUrl(whatsappText),
    };
  }, [age, gender, goal, heightCm, trainingDays, weightKg]);

  const [confettiBursts, setConfettiBursts] = useState<ConfettiBurstOrigin[]>([]);
  const [planSent, setPlanSent] = useState(false);
  const sentTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (sentTimerRef.current !== null) {
        window.clearTimeout(sentTimerRef.current);
      }
    };
  }, []);

  const handleSendPlanClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const originX = rect.left + rect.width / 2;
    const originY = rect.top + rect.height / 2;

    setPlanSent(true);
    if (sentTimerRef.current !== null) {
      window.clearTimeout(sentTimerRef.current);
    }
    sentTimerRef.current = window.setTimeout(() => {
      setPlanSent(false);
    }, 3600);

    if (
      typeof window !== 'undefined' &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      const id = Date.now() + Math.random();
      setConfettiBursts((prev) => [...prev.slice(-2), {id, x: originX, y: originY}]);
      window.setTimeout(() => {
        setConfettiBursts((prev) => prev.filter((item) => item.id !== id));
      }, 1900);
    }
  };

  const radius = 84;
  const circumference = 2 * Math.PI * radius;
  const proteinLen = (results.proteinPct / 100) * circumference;
  const carbsLen = (results.carbsPct / 100) * circumference;
  const fatLen = (results.fatPct / 100) * circumference;

  return (
    <section
      id="planner"
      ref={sectionRef}
      className="section-contain relative bg-[#0A0A0C] py-16 md:py-24 border-b border-white/[0.08] overflow-x-clip offscreen-paused"
    >
      <SectionFlowingLines variant="cool" watermark="PLANNER" />
      <SectionReveal className="relative z-10 mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8">
        {/* Heading powered by IntersectionObserver + Framer Motion + Floating Typography */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
          <AnimatedHeading className="max-w-2xl">
            <ParallaxText speed="kicker-up" as="span">
              <p className="animate-text-kicker font-mono-tabular text-xs font-medium tracking-[0.14em] text-[#A1A1AA]">
                <span className="text-[#E50914]">04.</span> BMI &amp; Calorie Planner
              </p>
            </ParallaxText>
            <h2 className="mt-3 font-display text-3xl sm:text-5xl font-bold tracking-tight leading-[1.06] text-white [text-wrap:balance]">
              <RevealLine>Dial in your calories,</RevealLine>
              <RevealLine delay={0.08} className="text-[#A1A1AA]">
                protein, and weekly split.
              </RevealLine>
            </h2>
          </AnimatedHeading>

          <ScrollSlideIn direction="right" delay={0.14} className="self-start md:self-auto shrink-0">
            <motion.button
              type="button"
              data-cursor="RESET"
              whileHover={{y: -2, scale: 1.04}}
              whileTap={{scale: 0.95}}
              transition={{type: 'spring', stiffness: 380, damping: 22}}
              onClick={handleReset}
              className="group gloss-interactive animate-surf-glide hover-float-pause inline-flex items-center gap-2 min-h-[42px] px-5 py-2 rounded-full border border-white/15 hover:border-white/45 bg-[#121215] text-xs font-mono-tabular text-[#D4D4D8] hover:text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5 transition-transform duration-500 ease-out group-hover:-rotate-180" />
              <span>Reset</span>
            </motion.button>
          </ScrollSlideIn>
        </div>

        <ArchitecturalRule className="mt-8" />

        {/* Vertical Scroll-Parallax Split Glossy Console with 3D Scroll Cinema Entrance */}
        <ScrollCinemaStage className="mt-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left Interactive Controls (7 Columns — Upward Surfing Parallax + Floating Console) */}
          <ParallaxLayer offset={64} surfX={22} className="lg:col-span-7">
            <ScrollFadeUp delay={0.06} yOffset={52} className="h-full">
              <div className="gloss-surface animate-float-a hover-float-pause h-full rounded-2xl border border-white/[0.1] hover:border-[#E50914]/45 hover:shadow-[0_28px_68px_-24px_rgba(229,9,20,0.3)] transition-[border-color,box-shadow] duration-500 p-6 sm:p-8 space-y-7">
              {/* Shared-Layout Gliding Goal Selector */}
              <div>
                <label className="block font-mono-tabular text-xs text-[#A1A1AA] mb-3">
                  Primary Goal
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 p-1 rounded-xl bg-[#0A0A0C] border border-white/[0.08]">
                  {GOAL_OPTIONS.map((opt) => {
                    const selected = goal === opt.id;
                    return (
                      <motion.button
                        key={opt.id}
                        type="button"
                        data-cursor="SELECT"
                        whileTap={{scale: 0.96}}
                        onClick={() => setGoal(opt.id)}
                        className={`relative min-h-[44px] px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors duration-150 cursor-pointer whitespace-nowrap ${
                          selected ? 'text-white' : 'text-[#A1A1AA] hover:text-white'
                        }`}
                      >
                        {selected && (
                          <motion.span
                            initial={{opacity: 0.4, scale: 0.96}}
                            animate={{opacity: 1, scale: 1}}
                            transition={{duration: 0.2, ease: [0.22, 1, 0.36, 1]}}
                            className="btn-kinetic absolute inset-0 rounded-lg bg-[#E50914]"
                          />
                        )}
                        <span className="relative z-10">{opt.label}</span>
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              {/* Shared-Layout Gliding Sex + Frequency */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block font-mono-tabular text-xs text-[#A1A1AA] mb-2.5">
                    Biological Sex
                  </label>
                  <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#0A0A0C] border border-white/[0.08]">
                    {(['male', 'female'] as Gender[]).map((item) => {
                      const selected = gender === item;
                      return (
                        <motion.button
                          key={item}
                          type="button"
                          whileTap={{scale: 0.96}}
                          onClick={() => setGender(item)}
                          className={`relative min-h-[40px] px-3 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                            selected ? 'text-[#0A0A0C]' : 'text-[#A1A1AA] hover:text-white'
                          }`}
                        >
                          {selected && (
                            <motion.span
                              initial={{opacity: 0.4, scale: 0.96}}
                              animate={{opacity: 1, scale: 1}}
                              transition={{duration: 0.18, ease: [0.22, 1, 0.36, 1]}}
                              className="absolute inset-0 rounded-lg bg-white"
                            />
                          )}
                          <span className="relative z-10">
                            {item === 'male' ? 'Male' : 'Female'}
                          </span>
                        </motion.button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block font-mono-tabular text-xs text-[#A1A1AA] mb-2.5">
                    Weekly Sessions
                  </label>
                  <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-[#0A0A0C] border border-white/[0.08]">
                    {FREQUENCY_OPTIONS.map((opt) => {
                      const selected = trainingDays === opt.days;
                      return (
                        <motion.button
                          key={opt.days}
                          type="button"
                          whileTap={{scale: 0.96}}
                          onClick={() => setTrainingDays(opt.days)}
                          className={`relative min-h-[40px] px-2 py-2 rounded-lg font-mono-tabular text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                            selected ? 'text-[#0A0A0C]' : 'text-[#A1A1AA] hover:text-white'
                          }`}
                        >
                          {selected && (
                            <motion.span
                              initial={{opacity: 0.4, scale: 0.96}}
                              animate={{opacity: 1, scale: 1}}
                              transition={{duration: 0.18, ease: [0.22, 1, 0.36, 1]}}
                              className="absolute inset-0 rounded-lg bg-white"
                            />
                          )}
                          <span className="relative z-10">
                            {opt.days === 5 ? '4–5d' : `${opt.days}d`}
                          </span>
                        </motion.button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Height Slider */}
              <div>
                <div className="flex items-baseline justify-between mb-2.5">
                  <label htmlFor="height-range" className="font-mono-tabular text-xs text-[#A1A1AA]">
                    Height
                  </label>
                  <span className="font-mono-tabular text-xl font-semibold text-white">
                    {heightCm} <span className="text-xs text-[#71717A] font-normal">cm</span>
                  </span>
                </div>
                <input
                  id="height-range"
                  type="range"
                  data-cursor="DRAG"
                  min={140}
                  max={210}
                  value={heightCm}
                  onChange={(e) => setHeightCm(Number(e.target.value))}
                  className="parakram-slider"
                />
                <div className="mt-1.5 flex justify-between font-mono-tabular text-[11px] text-[#71717A]">
                  <span>140 cm</span>
                  <span>175 cm</span>
                  <span>210 cm</span>
                </div>
              </div>

              {/* Weight Slider */}
              <div>
                <div className="flex items-baseline justify-between mb-2.5">
                  <label htmlFor="weight-range" className="font-mono-tabular text-xs text-[#A1A1AA]">
                    Body Weight
                  </label>
                  <span className="font-mono-tabular text-xl font-semibold text-white">
                    {weightKg} <span className="text-xs text-[#71717A] font-normal">kg</span>
                  </span>
                </div>
                <input
                  id="weight-range"
                  type="range"
                  data-cursor="DRAG"
                  min={42}
                  max={145}
                  value={weightKg}
                  onChange={(e) => setWeightKg(Number(e.target.value))}
                  className="parakram-slider"
                />
                <div className="mt-1.5 flex justify-between font-mono-tabular text-[11px] text-[#71717A]">
                  <span>42 kg</span>
                  <span>90 kg</span>
                  <span>145 kg</span>
                </div>
              </div>

              {/* Age Slider */}
              <div>
                <div className="flex items-baseline justify-between mb-2.5">
                  <label htmlFor="age-range" className="font-mono-tabular text-xs text-[#A1A1AA]">
                    Age
                  </label>
                  <span className="font-mono-tabular text-xl font-semibold text-white">
                    {age} <span className="text-xs text-[#71717A] font-normal">yrs</span>
                  </span>
                </div>
                <input
                  id="age-range"
                  type="range"
                  data-cursor="DRAG"
                  min={16}
                  max={68}
                  value={age}
                  onChange={(e) => setAge(Number(e.target.value))}
                  className="parakram-slider"
                />
              </div>
              </div>
            </ScrollFadeUp>
          </ParallaxLayer>

          {/* Right Live Telemetry Readout (5 Columns — Opposing Surfing Parallax + Floating Console) */}
          <ParallaxLayer offset={-62} surfX={-22} className="lg:col-span-5">
            <ScrollFadeUp delay={0.16} yOffset={52} className="h-full">
              <div className="gloss-surface animate-float-b hover-float-pause h-full rounded-2xl border border-white/[0.1] hover:border-white/[0.26] hover:shadow-[0_28px_68px_-24px_rgba(56,189,248,0.24)] transition-[border-color,box-shadow] duration-500 p-6 sm:p-8 flex flex-col justify-between">
              <div>
                <div className="flex items-baseline justify-between border-b border-white/[0.08] pb-3.5">
                  <ParallaxText speed="split-top" as="span">
                    <span className="font-mono-tabular text-xs text-[#A1A1AA]">Daily Target</span>
                  </ParallaxText>
                  <ParallaxText speed="split-bottom" as="span">
                    <span className="font-mono-tabular text-xs text-[#A1A1AA]">
                      BMI {results.bmi.toFixed(1)} ·{' '}
                      <span className={`font-medium ${results.bmiMeta.toneClass}`}>
                        {results.bmiMeta.label}
                      </span>
                    </span>
                  </ParallaxText>
                </div>

                {/* Spring-Animated Monochrome + Vermilion Macro Ring with Zero-Gravity Levitation */}
                <div className="mt-6 flex flex-col sm:flex-row lg:flex-col xl:flex-row items-center gap-6">
                  <div className="relative w-[192px] h-[192px] shrink-0 animate-float-ring hover-float-pause">
                    <svg
                      viewBox="0 0 200 200"
                      className="w-full h-full -rotate-90"
                      aria-label={`Daily macro distribution: ${results.proteinPct}% protein, ${results.carbsPct}% carbohydrates, ${results.fatPct}% healthy fats`}
                    >
                      <circle
                        cx="100"
                        cy="100"
                        r={radius}
                        fill="none"
                        stroke="rgba(255,255,255,0.07)"
                        strokeWidth="11"
                      />
                      <motion.circle
                        cx="100"
                        cy="100"
                        r={radius}
                        fill="none"
                        stroke="#E50914"
                        strokeWidth="11"
                        animate={{
                          strokeDasharray: `${proteinLen} ${circumference}`,
                          strokeDashoffset: 0,
                        }}
                        transition={{type: 'spring', stiffness: 120, damping: 22}}
                      />
                      <motion.circle
                        cx="100"
                        cy="100"
                        r={radius}
                        fill="none"
                        stroke="#38BDF8"
                        strokeWidth="11"
                        animate={{
                          strokeDasharray: `${carbsLen} ${circumference}`,
                          strokeDashoffset: -proteinLen,
                        }}
                        transition={{type: 'spring', stiffness: 120, damping: 22}}
                      />
                      <motion.circle
                        cx="100"
                        cy="100"
                        r={radius}
                        fill="none"
                        stroke="#22C55E"
                        strokeWidth="11"
                        animate={{
                          strokeDasharray: `${fatLen} ${circumference}`,
                          strokeDashoffset: -(proteinLen + carbsLen),
                        }}
                        transition={{type: 'spring', stiffness: 120, damping: 22}}
                      />
                    </svg>

                    <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                      <span className="font-mono-tabular text-3xl font-semibold text-white">
                        <AnimatedNumber value={results.targetCalories} />
                      </span>
                      <span className="mt-1 font-mono-tabular text-[11px] text-[#A1A1AA]">
                        kcal / day
                      </span>
                      <span className="mt-1 font-mono-tabular text-[10px] text-[#71717A]">
                        TDEE <AnimatedNumber value={results.maintenanceCalories} />
                      </span>
                    </div>
                  </div>

                  {/* Macro Breakdown */}
                  <div className="w-full space-y-3.5">
                    <div className="flex items-center justify-between border-b border-white/[0.08] pb-2.5">
                      <div>
                        <span className="block text-xs font-mono-tabular font-medium text-[#E50914]">
                          Protein
                        </span>
                        <span className="text-[11px] text-[#71717A]">{results.proteinPct}% kcal</span>
                      </div>
                      <span className="font-mono-tabular text-2xl font-semibold text-white">
                        <AnimatedNumber value={results.proteinGrams} format={false} />g
                      </span>
                    </div>

                    <div className="flex items-center justify-between border-b border-white/[0.08] pb-2.5">
                      <div>
                        <span className="block text-xs font-mono-tabular font-medium text-[#38BDF8]">
                          Carbs
                        </span>
                        <span className="text-[11px] text-[#71717A]">{results.carbsPct}% kcal</span>
                      </div>
                      <span className="font-mono-tabular text-2xl font-semibold text-white">
                        <AnimatedNumber value={results.carbsGrams} format={false} />g
                      </span>
                    </div>

                    <div className="flex items-center justify-between pb-1">
                      <div>
                        <span className="block text-xs font-mono-tabular font-medium text-[#22C55E]">
                          Healthy Fats
                        </span>
                        <span className="text-[11px] text-[#71717A]">{results.fatPct}% kcal</span>
                      </div>
                      <span className="font-mono-tabular text-2xl font-semibold text-white">
                        <AnimatedNumber value={results.fatGrams} format={false} />g
                      </span>
                    </div>
                  </div>
                </div>

                {/* Matched Track */}
                <div className="mt-6 pt-4 border-t border-white/[0.08] flex items-baseline justify-between gap-4">
                  <span className="font-mono-tabular text-[11px] text-[#71717A]">Matched Track</span>
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.span
                      key={results.recommendedTrack}
                      initial={{opacity: 0, y: 6}}
                      animate={{opacity: 1, y: 0}}
                      exit={{opacity: 0, y: -6}}
                      transition={{duration: 0.25, ease: [0.22, 1, 0.36, 1]}}
                      className="font-display text-base font-semibold text-white text-right"
                    >
                      {results.recommendedTrack}
                    </motion.span>
                  </AnimatePresence>
                </div>
              </div>

              {/* Direct Glossy WhatsApp Export CTA with Cinematic Confetti Celebration */}
              <div className="mt-7">
                <Magnetic className="w-full">
                  <motion.a
                    href={results.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={handleSendPlanClick}
                    data-cursor={planSent ? 'SENT' : 'SEND'}
                    whileHover={{y: -2, scale: 1.02}}
                    whileTap={{scale: 0.96}}
                    transition={{type: 'spring', stiffness: 380, damping: 22}}
                    className={`group btn-kinetic w-full inline-flex items-center justify-center gap-2 min-h-[50px] px-6 py-3 rounded-full text-white text-xs sm:text-sm font-semibold transition-all duration-200 text-center ${
                      planSent
                        ? 'bg-[#18181C] border border-[#E50914]/75'
                        : 'bg-[#E50914] hover:bg-[#B80710] hover:shadow-[0_14px_30px_-10px_rgba(229,9,20,0.68)]'
                    }`}
                  >
                    <AnimatePresence mode="wait" initial={false}>
                      {planSent ? (
                        <motion.span
                          key="sent"
                          initial={{opacity: 0, y: 8}}
                          animate={{opacity: 1, y: 0}}
                          exit={{opacity: 0, y: -8}}
                          transition={{duration: 0.25, ease: [0.16, 1, 0.3, 1]}}
                          className="inline-flex items-center gap-2"
                        >
                          <CheckCircle2 className="w-4 h-4 text-[#E50914] shrink-0" />
                          <span>Plan Sent to Coach on WhatsApp</span>
                        </motion.span>
                      ) : (
                        <motion.span
                          key="idle"
                          initial={{opacity: 0, y: 8}}
                          animate={{opacity: 1, y: 0}}
                          exit={{opacity: 0, y: -8}}
                          transition={{duration: 0.25, ease: [0.16, 1, 0.3, 1]}}
                          className="inline-flex items-center gap-2"
                        >
                          <span>Send Plan to Coach on WhatsApp</span>
                          <ArrowUpRight className="w-4 h-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </motion.a>
                </Magnetic>
                <p
                  className={`mt-2.5 text-xs text-center transition-colors duration-200 ${
                    planSent ? 'text-[#FF2E3B]' : 'text-[#71717A]'
                  }`}
                >
                  {planSent
                    ? 'Blueprint launched — your custom BMI, calorie & protein plan is ready in WhatsApp.'
                    : 'Pre-fills your stats, BMI, calories & protein to +91 91089 73529.'}
                </p>
              </div>
              </div>
            </ScrollFadeUp>
          </ParallaxLayer>
          </div>
        </ScrollCinemaStage>
      </SectionReveal>

      <CinematicConfettiBurst bursts={confettiBursts} />
    </section>
  );
}
