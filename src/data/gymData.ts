export const GYM_INFO = {
  brandName: 'MAX FITNESS',
  fullBrandName: 'MAX FITNESS HIRIYUR',
  coachName: 'Jeeva',
  tagline: 'Cardio, Strength Training, Personal Training & Diet Nutrition in Hiriyur.',
  phoneDisplay: '+91 91089 73529',
  phoneRaw: '919108973529',
  telHref: 'tel:+919108973529',
  googleMapsShareUrl: 'https://maps.app.goo.gl/EoQb9LoDJkyzGtrE9',
  instagramUrl: 'https://www.instagram.com/jeevaah.__/',
  instagramHandle: '@jeevaah.__',
  rating: '5.0',
  addressShort: 'Sri Shyla Road, near Jain Temple Road',
  addressCity: 'Hiriyur, Karnataka 577598',
  addressFull: 'Sri Shyla Road, near Jain Temple Road, Hiriyur, Karnataka 577598',
} as const;

export interface OptimizedImageMeta {
  webpSrcSet: string;
  sizes: string;
  width: number;
  height: number;
  originalFallback: string;
}

export const ASSETS = {
  ownerPortraitMain: '/assets/optimized/owner-main-960.jpg',
  ownerPortraitFlex: '/assets/optimized/owner-flex-960.jpg',
  strengthFloor: '/assets/optimized/strength-floor-1280.jpg',
  cardioTreadmills: '/assets/optimized/cardio-treadmills-1280.jpg',
  spinBikes: '/assets/optimized/spin-bikes-960.jpg',
  brandBanner: '/assets/optimized/brand-banner-1280.jpg',
  brandLogoEmblem: '/assets/optimized/brand-logo-160.jpg',
  servicesBanner: '/assets/optimized/services-banner-1280.jpg',
} as const;

export const IMAGE_MEDIA_REGISTRY: Record<string, OptimizedImageMeta> = {
  [ASSETS.ownerPortraitMain]: {
    webpSrcSet:
      '/assets/optimized/owner-main-480.webp 480w, /assets/optimized/owner-main-960.webp 960w',
    sizes: '(max-width: 640px) 92vw, (max-width: 1024px) 70vw, 44vw',
    width: 960,
    height: 1280,
    originalFallback: '/assets/aistudio/Gemini_Generated_Image_8b54lb8b54lb8b54_0f4284cc.png',
  },
  [ASSETS.ownerPortraitFlex]: {
    webpSrcSet:
      '/assets/optimized/owner-flex-480.webp 480w, /assets/optimized/owner-flex-960.webp 960w',
    sizes: '(max-width: 640px) 88vw, (max-width: 1024px) 60vw, 42vw',
    width: 960,
    height: 1280,
    originalFallback: '/assets/aistudio/Gemini_Generated_Image_7jl5g37jl5g37jl5_9f522a59.png',
  },
  [ASSETS.strengthFloor]: {
    webpSrcSet:
      '/assets/optimized/strength-floor-640.webp 640w, /assets/optimized/strength-floor-960.webp 960w, /assets/optimized/strength-floor-1280.webp 1280w',
    sizes: '(max-width: 640px) 100vw, (max-width: 1024px) 85vw, 60vw',
    width: 1280,
    height: 1707,
    originalFallback: '/assets/aistudio/WhatsApp_Image_2026-12-09_at_7.51.08_PM__1__df1f20eb.jpeg',
  },
  [ASSETS.cardioTreadmills]: {
    webpSrcSet:
      '/assets/optimized/cardio-treadmills-640.webp 640w, /assets/optimized/cardio-treadmills-960.webp 960w, /assets/optimized/cardio-treadmills-1280.webp 1280w',
    sizes: '(max-width: 640px) 92vw, (max-width: 1024px) 75vw, 55vw',
    width: 1280,
    height: 1707,
    originalFallback: '/assets/aistudio/WhatsApp_Image_2026-12-09_at_7.51.07_PM_970f5622.jpeg',
  },
  [ASSETS.spinBikes]: {
    webpSrcSet:
      '/assets/optimized/spin-bikes-480.webp 480w, /assets/optimized/spin-bikes-960.webp 960w',
    sizes: '(max-width: 640px) 88vw, (max-width: 1024px) 60vw, 42vw',
    width: 960,
    height: 1280,
    originalFallback: '/assets/aistudio/WhatsApp_Image_2026-12-09_at_7.51.12_PM_cbb8a911.jpeg',
  },
  [ASSETS.brandBanner]: {
    webpSrcSet:
      '/assets/optimized/brand-banner-640.webp 640w, /assets/optimized/brand-banner-1280.webp 1280w',
    sizes: '(max-width: 640px) 92vw, (max-width: 1024px) 80vw, 58vw',
    width: 1280,
    height: 814,
    originalFallback: '/assets/aistudio/WhatsApp_Image_2026-12-09_at_12.12.46_PM__1__8f71b1b4.jpeg',
  },
  [ASSETS.brandLogoEmblem]: {
    webpSrcSet: '/assets/optimized/brand-logo-160.webp 160w',
    sizes: '48px',
    width: 160,
    height: 160,
    originalFallback: '/assets/aistudio/WhatsApp_Image_2026-12-09_at_12.12.46_PM_ee81f806.jpeg',
  },
  [ASSETS.servicesBanner]: {
    webpSrcSet:
      '/assets/optimized/services-banner-640.webp 640w, /assets/optimized/services-banner-1280.webp 1280w',
    sizes: '(max-width: 640px) 92vw, (max-width: 1024px) 80vw, 58vw',
    width: 1280,
    height: 396,
    originalFallback: '/assets/aistudio/WhatsApp_Image_2026-12-09_at_12.12.47_PM_dcc0c113.jpeg',
  },
};

export interface CinemaLookbookItem {
  id: string;
  frame: string;
  title: string;
  caption: string;
  zone: string;
  image: string;
  imageAlt: string;
  aspectClass: string;
  objectPosition?: string;
  contain?: boolean;
  isOwner?: boolean;
}

export const CINEMA_LOOKBOOK: CinemaLookbookItem[] = [
  {
    id: 'shoot-main-floor',
    frame: 'Frame 01',
    title: 'Main Training Deck',
    caption:
      'Signature honeycomb LED lighting, full-wall mirrors, and commercial plate-loaded strength stations.',
    zone: 'Hiriyur Training Floor',
    image: ASSETS.strengthFloor,
    imageAlt:
      'MAX FITNESS HIRIYUR interior strength floor with honeycomb ceiling lights, wall mirrors, and commercial machines',
    aspectClass: 'aspect-[4/3.6]',
    objectPosition: 'object-center',
  },
  {
    id: 'shoot-owner-coach',
    frame: 'Frame 02',
    title: 'Coach Jeeva · Founder & Trainer',
    caption:
      'Direct floor leadership, strength coaching, and hands-on physique guidance inside MAX FITNESS HIRIYUR.',
    zone: 'Founder & Head Coach',
    image: ASSETS.ownerPortraitFlex,
    imageAlt: 'Coach Jeeva, founder and head trainer of MAX FITNESS HIRIYUR, in the free-weight zone',
    aspectClass: 'aspect-[4/4.6]',
    objectPosition: 'object-top',
    isOwner: true,
  },
  {
    id: 'shoot-brand-banner',
    frame: 'Frame 03',
    title: 'MAX FITNESS HIRIYUR Official Banner',
    caption:
      'Bigger Goals, Stronger You — dedicated Cardio, Personal Training, Strength Training, and Diet & Nutrition.',
    zone: 'Sri Shyla Road · Jeeva 9108973529',
    image: ASSETS.brandBanner,
    imageAlt: 'MAX FITNESS HIRIYUR official banner — Bigger Goals, Stronger You, Stronger Fitter Healthier',
    aspectClass: 'aspect-[16/9]',
    objectPosition: 'object-center',
    contain: true,
  },
  {
    id: 'shoot-spin-zone',
    frame: 'Frame 04',
    title: 'Cardio & Spin Conditioning',
    caption:
      'Commercial MTF spin bikes and treadmills built for high-output fat loss and heart-rate stamina.',
    zone: 'Cardio Conditioning Zone',
    image: ASSETS.spinBikes,
    imageAlt: 'Commercial MTF spin bikes inside MAX FITNESS HIRIYUR cardio conditioning zone',
    aspectClass: 'aspect-[4/4]',
    objectPosition: 'object-center',
  },
];

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${GYM_INFO.phoneRaw}?text=${encodeURIComponent(message)}`;
}

export interface DaySchedule {
  day: string;
  shortDay: string;
  dayOfWeek: number;
  openMinutes: number | null;
  closeMinutes: number | null;
  hoursLabel: string;
  isRecoveryDay?: boolean;
}

const DAILY_HOURS_LABEL = '5 AM–9 PM';

export const WEEKLY_SCHEDULE: DaySchedule[] = [
  {
    day: 'Monday',
    shortDay: 'Mon',
    dayOfWeek: 1,
    openMinutes: 5 * 60,
    closeMinutes: 21 * 60,
    hoursLabel: DAILY_HOURS_LABEL,
  },
  {
    day: 'Tuesday',
    shortDay: 'Tue',
    dayOfWeek: 2,
    openMinutes: 5 * 60,
    closeMinutes: 21 * 60,
    hoursLabel: DAILY_HOURS_LABEL,
  },
  {
    day: 'Wednesday',
    shortDay: 'Wed',
    dayOfWeek: 3,
    openMinutes: 5 * 60,
    closeMinutes: 21 * 60,
    hoursLabel: DAILY_HOURS_LABEL,
  },
  {
    day: 'Thursday',
    shortDay: 'Thu',
    dayOfWeek: 4,
    openMinutes: 5 * 60,
    closeMinutes: 21 * 60,
    hoursLabel: DAILY_HOURS_LABEL,
  },
  {
    day: 'Friday',
    shortDay: 'Fri',
    dayOfWeek: 5,
    openMinutes: 5 * 60,
    closeMinutes: 21 * 60,
    hoursLabel: DAILY_HOURS_LABEL,
  },
  {
    day: 'Saturday',
    shortDay: 'Sat',
    dayOfWeek: 6,
    openMinutes: 5 * 60,
    closeMinutes: 21 * 60,
    hoursLabel: DAILY_HOURS_LABEL,
  },
  {
    day: 'Sunday',
    shortDay: 'Sun',
    dayOfWeek: 0,
    openMinutes: null,
    closeMinutes: null,
    hoursLabel: 'Closed',
    isRecoveryDay: true,
  },
];

export interface LiveGymStatus {
  isOpen: boolean;
  statusText: 'Open Now' | 'Closed';
  detailText: string;
  todayDayOfWeek: number;
  istClock: string;
}

const WEEKDAY_MAP: Record<string, number> = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
};

export function getLiveIstGymStatus(now: Date = new Date()): LiveGymStatus {
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Kolkata',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

  const parts = formatter.formatToParts(now);
  const weekdayPart = parts.find((p) => p.type === 'weekday')?.value ?? 'Mon';
  const hourNum = Number(parts.find((p) => p.type === 'hour')?.value ?? '12') % 24;
  const minuteNum = Number(parts.find((p) => p.type === 'minute')?.value ?? '0');

  const todayDayOfWeek = WEEKDAY_MAP[weekdayPart] ?? 1;
  const currentMinutes = hourNum * 60 + minuteNum;

  const clockFormatter = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
  const istClock = `${clockFormatter.format(now).toUpperCase()} IST`;

  const todaySchedule = WEEKLY_SCHEDULE.find((s) => s.dayOfWeek === todayDayOfWeek)!;

  if (todaySchedule.isRecoveryDay) {
    return {
      isOpen: false,
      statusText: 'Closed',
      detailText: 'Closed Sunday · Opens Mon 5 AM',
      todayDayOfWeek,
      istClock,
    };
  }

  const {openMinutes, closeMinutes} = todaySchedule;

  if (
    openMinutes !== null &&
    closeMinutes !== null &&
    currentMinutes >= openMinutes &&
    currentMinutes < closeMinutes
  ) {
    return {
      isOpen: true,
      statusText: 'Open Now',
      detailText: 'Open today 5 AM – 9 PM IST',
      todayDayOfWeek,
      istClock,
    };
  }

  if (openMinutes !== null && currentMinutes < openMinutes) {
    return {
      isOpen: false,
      statusText: 'Closed',
      detailText: 'Opens today at 5 AM',
      todayDayOfWeek,
      istClock,
    };
  }

  if (todayDayOfWeek === 6) {
    return {
      isOpen: false,
      statusText: 'Closed',
      detailText: 'Closed Sunday · Opens Mon 5 AM',
      todayDayOfWeek,
      istClock,
    };
  }

  return {
    isOpen: false,
    statusText: 'Closed',
    detailText: 'Opens tomorrow at 5 AM',
    todayDayOfWeek,
    istClock,
  };
}

export interface CinemaChapter {
  id: string;
  number: string;
  kicker: string;
  title: string;
  headlineAccent: string;
  description: string;
  specs: string[];
  image: string;
  imageAlt: string;
  imagePosition?: string;
  contain?: boolean;
  isOwner?: boolean;
}

export const FACILITY_CHAPTERS: CinemaChapter[] = [
  {
    id: 'main-floor',
    number: '01',
    kicker: 'Inside MAX FITNESS HIRIYUR · Main Floor',
    title: 'Supportive Floor.',
    headlineAccent: 'Modern Iron.',
    description:
      'Located on Sri Shyla Road near Jain Temple Road, MAX FITNESS HIRIYUR features honeycomb LED lighting, commercial plate-loaded stations, benches, and wide wall-to-wall mirrors for strict rep form.',
    specs: ['Plate-Loaded Machines', 'Full-Wall Mirrors', 'Mon–Sat · 5 AM–9 PM'],
    image: ASSETS.strengthFloor,
    imageAlt:
      'MAX FITNESS HIRIYUR workout floor with honeycomb ceiling lights, mirrors, and commercial strength machines',
    imagePosition: 'object-center',
  },
  {
    id: 'free-weights',
    number: '02',
    kicker: 'Zone 01 · Cardio & Conditioning Deck',
    title: 'Commercial',
    headlineAccent: 'Cardio Floor.',
    description:
      'Dedicated commercial MTF treadmills, spin cycles, and conditioning turf designed for sustainable fat loss, heart-rate stamina, and warm-up prep before heavy lifts.',
    specs: ['MTF Commercial Treadmills', 'Spin Conditioning Bikes', 'Dedicated Cardio Zone'],
    image: ASSETS.cardioTreadmills,
    imageAlt: 'Commercial MTF treadmills and conditioning floor inside MAX FITNESS HIRIYUR',
    imagePosition: 'object-center',
  },
  {
    id: 'personal-coaching',
    number: '03',
    kicker: 'Zone 02 · Personal Training & Strength',
    title: 'Guided Reps',
    headlineAccent: 'With Coach Jeeva.',
    description:
      'Direct floor supervision tailored to your body type—combining structured cardio intervals, progressive strength splits, and real-time technique cues from 5 AM to 9 PM.',
    specs: ['1-on-1 Coaching Attention', 'Progressive Strength Splits', 'Beginner-Friendly Form Audits'],
    image: ASSETS.ownerPortraitFlex,
    imageAlt: 'Coach Jeeva, founder and personal trainer at MAX FITNESS HIRIYUR, beside the dumbbell rack',
    imagePosition: 'object-top',
    isOwner: true,
  },
  {
    id: 'diet-nutrition',
    number: '04',
    kicker: 'Zone 03 · Diet & Nutrition Support',
    title: 'Fuel Every',
    headlineAccent: 'Goal Cleanly.',
    description:
      'Practical daily nutrition blueprints calibrated for Hiriyur lifestyles—pairing everyday South Indian home meals with accurate protein, calorie, and hydration targets.',
    specs: ['Fat-Loss & Muscle Meal Charts', 'Veg & Non-Veg Home Staples', 'Weekly Coach Check-Ins'],
    image: ASSETS.servicesBanner,
    imageAlt:
      'MAX FITNESS HIRIYUR services banner listing Cardio, Personal Training, Strength Training, and Diet & Nutrition with Coach Jeeva 9108973529',
    imagePosition: 'object-center',
    contain: true,
  },
];

export interface TrainingProgram {
  id: string;
  number: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  description: string;
  focus: string;
  intensity: string;
  intensityLevel: number;
  recommendedSplit: string;
  sessionDuration: string;
  image: string;
  imageAlt: string;
  imagePosition?: string;
  whatsappMessage: string;
}

export const TRAINING_PROGRAMS: TrainingProgram[] = [
  {
    id: 'strength-training',
    number: '01',
    title: 'Strength Training',
    shortTitle: 'Strength',
    subtitle: 'Progressive Overload & Lean Muscle Architecture',
    description:
      'Heavy compound barbell lifts, plate-loaded chest and back presses, and structured dumbbell hypertrophy designed to build visible muscle density and joint stability.',
    focus: 'Maximal Strength & Structural Muscle Growth',
    intensity: 'High · RPE 8–9',
    intensityLevel: 5,
    recommendedSplit: '4–6 Days / Wk (PPL / Upper–Lower)',
    sessionDuration: '60–75 min',
    image: ASSETS.strengthFloor,
    imageAlt: 'Commercial strength machines and mirrors inside MAX FITNESS HIRIYUR',
    imagePosition: 'object-center',
    whatsappMessage:
      'Hi MAX FITNESS HIRIYUR (Jeeva), I want to enquire about Strength Training on Sri Shyla Road, Hiriyur.',
  },
  {
    id: 'cardio-fat-loss',
    number: '02',
    title: 'Cardio & Fat Loss',
    shortTitle: 'Cardio',
    subtitle: 'Heart Rate Conditioning & Sustainable Fat Burn',
    description:
      'Guided treadmill, cycling, and circuit conditioning paired with strength blocks so you burn stubborn fat efficiently without losing hard-earned muscle tone.',
    focus: 'Stamina, Calorie Output & Waist Reduction',
    intensity: 'Moderate–High · Interval Paced',
    intensityLevel: 4,
    recommendedSplit: '5–6 Days / Wk (Weights + Cardio)',
    sessionDuration: '45–60 min',
    image: ASSETS.cardioTreadmills,
    imageAlt: 'MAX FITNESS HIRIYUR MTF treadmills and cardio conditioning deck',
    imagePosition: 'object-center',
    whatsappMessage:
      'Hi MAX FITNESS HIRIYUR (Jeeva), I am interested in Cardio and Fat Loss training sessions in Hiriyur.',
  },
  {
    id: 'personal-training',
    number: '03',
    title: 'Personal Training',
    shortTitle: 'Personal',
    subtitle: 'Dedicated Floor Coaching & Daily Accountability',
    description:
      'Hands-on one-on-one coaching with Coach Jeeva—covering warm-up mobility, weight selection, rep tempo, injury prevention, and weekly progress tracking.',
    focus: 'Bespoke Programming & Real-Time Form Cues',
    intensity: 'Custom Calibrated to Member',
    intensityLevel: 5,
    recommendedSplit: '4–6 Coached Sessions / Wk',
    sessionDuration: '60 min',
    image: ASSETS.ownerPortraitMain,
    imageAlt: 'Coach Jeeva, founder and head personal trainer at MAX FITNESS HIRIYUR',
    imagePosition: 'object-top',
    whatsappMessage:
      'Hi MAX FITNESS HIRIYUR, I want to book a consultation for Personal Training with Coach Jeeva.',
  },
  {
    id: 'diet-and-nutrition',
    number: '04',
    title: 'Diet & Nutrition',
    shortTitle: 'Nutrition',
    subtitle: 'Practical Meal Blueprints & Body Recomposition',
    description:
      'Goal-specific daily nutrition guidance built around practical local foods—balancing adequate protein, steady energy carbs, healthy fats, and recovery hydration.',
    focus: 'Clean Fat Loss, Lean Gain & Energy Balance',
    intensity: 'Structured · Sustainable Daily Habits',
    intensityLevel: 4,
    recommendedSplit: 'Daily Meal & Hydration Tracking',
    sessionDuration: 'Weekly Review',
    image: ASSETS.spinBikes,
    imageAlt: 'MAX FITNESS HIRIYUR spin conditioning zone supporting fat loss and nutrition goals',
    imagePosition: 'object-center',
    whatsappMessage:
      'Hi MAX FITNESS HIRIYUR (Jeeva), I would like guidance on a Diet & Nutrition plan for my fitness goal.',
  },
];

export interface MembershipTier {
  id: string;
  category: 'strength' | 'personal';
  name: string;
  cadence: string;
  priceInr: string;
  perMonthNote: string;
  kicker?: string;
  highlighted?: boolean;
  summary: string;
  features: string[];
  whatsappMessage: string;
}

export const STRENGTH_TRAINING_TIERS: MembershipTier[] = [
  {
    id: 'strength-3-months',
    category: 'strength',
    name: '3 Months',
    cadence: '/ 3 months',
    priceInr: '₹3,000',
    perMonthNote: 'Strength Training · 3 Months Plan',
    kicker: 'Strength · 01',
    summary: 'Full access to weights, plate-loaded machines, and cardio floor for a focused 90-day cycle.',
    features: [
      '6-day full access (Mon–Sat: 5 AM – 9 PM)',
      'Free weights, dumbbell rack & strength machines',
      'Dedicated cardio & core conditioning floor',
      'Initial posture check & floor orientation',
      'Basic Diet & Nutrition starter guidance',
    ],
    whatsappMessage:
      'Hi MAX FITNESS HIRIYUR, I want to join the Strength Training 3 Months plan (₹3,000) on Sri Shyla Road, Hiriyur.',
  },
  {
    id: 'strength-6-months',
    category: 'strength',
    name: '6 Months',
    cadence: '/ 6 months',
    priceInr: '₹5,000',
    perMonthNote: 'Strength Training · 6 Months Plan',
    kicker: 'Most Popular',
    highlighted: true,
    summary: 'Engineered for members committing to a 6-month strength, stamina, or fat-loss goal.',
    features: [
      'Everything included in 3 Months plan',
      'Structured workout split & cardio progression',
      'Custom Diet & Nutrition protein/calorie chart',
      'Monthly progress & body check-ins with Jeeva',
      'Up to 5% Off on 5★ 2-line Google Maps review',
    ],
    whatsappMessage:
      'Hi MAX FITNESS HIRIYUR, I want to join the Strength Training 6 Months plan (₹5,000) at Sri Shyla Road, Hiriyur.',
  },
  {
    id: 'strength-12-months',
    category: 'strength',
    name: '12 Months',
    cadence: '/ 12 months',
    priceInr: '₹9,000',
    perMonthNote: 'Strength Training · 12 Months Plan',
    kicker: 'Best Value',
    summary: 'Year-round consistency with progressive workout phases and ongoing diet adjustments.',
    features: [
      'Everything included in 6 Months plan',
      'Year-round progressive strength & hypertrophy cycles',
      'Seasonal Diet & Nutrition recalibration',
      'Priority floor guidance (5 AM – 9 PM)',
      'Up to 5% Off with 5★ 2-line Google Maps review',
    ],
    whatsappMessage:
      'Hi MAX FITNESS HIRIYUR, I want to join the Strength Training 12 Months plan (₹9,000) in Hiriyur.',
  },
];

export const PERSONAL_TRAINER_TIERS: MembershipTier[] = [
  {
    id: 'pt-30-days',
    category: 'personal',
    name: '30 Days',
    cadence: '/ 30 days',
    priceInr: '₹5,000',
    perMonthNote: 'Personal Trainer · 30 Days Coaching',
    kicker: 'Personal Trainer · 01',
    summary: 'Intensive 30-day one-on-one coaching with Coach Jeeva to master form and kickstart results.',
    features: [
      'Dedicated 1-on-1 floor sessions with Coach Jeeva',
      'Real-time exercise form & tempo correction',
      'Custom workout split tailored to your body type',
      'Personalized daily Diet & Nutrition guidance',
      'Weekly progress & accountability tracking',
    ],
    whatsappMessage:
      'Hi MAX FITNESS HIRIYUR (Jeeva), I want to book the Personal Trainer 30 Days plan (₹5,000) in Hiriyur.',
  },
  {
    id: 'pt-60-days',
    category: 'personal',
    name: '60 Days',
    cadence: '/ 60 days',
    priceInr: '₹9,000',
    perMonthNote: 'Personal Trainer · 60 Days Coaching',
    kicker: 'Most Popular',
    highlighted: true,
    summary: 'Structured 60-day transformation program pairing dedicated personal coaching with diet tracking.',
    features: [
      'Everything included in 30 Days PT plan',
      'Progressive strength & fat-loss load tracking',
      'Bi-weekly body composition & calorie adjustments',
      'Mobility, injury prevention & recovery guidance',
      'Priority WhatsApp nutrition check-ins with Jeeva',
    ],
    whatsappMessage:
      'Hi MAX FITNESS HIRIYUR (Jeeva), I want to book the Personal Trainer 60 Days plan (₹9,000) in Hiriyur.',
  },
  {
    id: 'pt-100-days',
    category: 'personal',
    name: '100 Days',
    cadence: '/ 100 days',
    priceInr: '₹13,000',
    perMonthNote: 'Personal Trainer · 100 Days Transformation',
    kicker: 'Complete Transformation',
    summary: 'Complete 100-day physique transformation with continuous 1-on-1 coaching and meal recalibration.',
    features: [
      'Everything included in 60 Days PT plan',
      'Full 100-day periodized strength & conditioning plan',
      'Complete custom Karnataka home-meal diet roadmap',
      'Dedicated spotter, rep-pacing & plateau-breaking',
      'End-to-end transformation tracking with Coach Jeeva',
    ],
    whatsappMessage:
      'Hi MAX FITNESS HIRIYUR (Jeeva), I want to book the Personal Trainer 100 Days plan (₹13,000) in Hiriyur.',
  },
];

export const MEMBERSHIP_TIERS: MembershipTier[] = [
  ...STRENGTH_TRAINING_TIERS,
  ...PERSONAL_TRAINER_TIERS,
];

export interface DietMealSlot {
  timing: string;
  title: string;
  items: string;
  macrosNote: string;
}

export interface DietPlanProfile {
  id: string;
  label: string;
  badge: string;
  caloriesTarget: string;
  proteinTarget: string;
  carbsTarget: string;
  fatsTarget: string;
  hydrationTarget: string;
  summary: string;
  meals: DietMealSlot[];
  whatsappMessage: string;
}

export const DIET_PLANS: DietPlanProfile[] = [
  {
    id: 'muscle-gain',
    label: 'Lean Muscle Gain',
    badge: 'Hypertrophy · +300 kcal Surplus',
    caloriesTarget: '2,550 – 2,750 kcal',
    proteinTarget: '140 – 160 g',
    carbsTarget: '310 g',
    fatsTarget: '70 g',
    hydrationTarget: '3.5 – 4 Liters / day',
    summary:
      'High-protein calorie surplus built around practical Karnataka home staples for steady size without excess waist fat.',
    meals: [
      {
        timing: '05:15 AM · Pre-Workout',
        title: 'Quick Energy Fuel',
        items: '1 medium banana + 4 soaked almonds + black coffee or warm water',
        macrosNote: '28g Carbs · Clean glycogen boost',
      },
      {
        timing: '07:30 AM · Post-Workout Breakfast',
        title: 'Protein Recovery Meal',
        items: '4 boiled egg whites + 2 whole eggs (or 120g grilled paneer) + 2 multigrain rotis / oats bowl',
        macrosNote: '38g Protein · Rapid amino acid uptake',
      },
      {
        timing: '01:00 PM · Lunch',
        title: 'Balanced Strength Plate',
        items: '150g chicken breast / dal + 1.5 cups steamed rice or 2 jowar/ragi mudde + cucumber & carrot salad + curd',
        macrosNote: '45g Protein · Sustained afternoon fuel',
      },
      {
        timing: '05:00 PM · Evening Snack',
        title: 'Muscle Support Snack',
        items: 'Boiled green moong sprouts chaat + 1 scoop whey (or 150ml thick curd with roasted chana)',
        macrosNote: '26g Protein · Curb evening cravings',
      },
      {
        timing: '08:30 PM · Dinner',
        title: 'Slow-Digesting Repair Meal',
        items: '150g grilled fish / paneer bhurji + 2 phulkas + sautéed green beans & palak',
        macrosNote: '36g Protein · Overnight muscle recovery',
      },
    ],
    whatsappMessage:
      'Hi MAX FITNESS HIRIYUR (Jeeva), please customize the Lean Muscle Gain Diet & Nutrition plan for my weight and training timing.',
  },
  {
    id: 'fat-loss',
    label: 'Clean Fat Loss',
    badge: 'Recomposition · -450 kcal Deficit',
    caloriesTarget: '1,750 – 1,950 kcal',
    proteinTarget: '130 – 145 g',
    carbsTarget: '165 g',
    fatsTarget: '52 g',
    hydrationTarget: '3.5 – 4.5 Liters / day',
    summary:
      'High-satiety fat-loss chart combining lean protein with fiber-rich vegetables so hunger stays low while fat drops steadily.',
    meals: [
      {
        timing: '05:30 AM · Morning Start',
        title: 'Metabolic Hydration',
        items: 'Warm lemon water + 5 soaked almonds + black coffee before cardio or weights',
        macrosNote: 'Zero crash · Fat-oxidation support',
      },
      {
        timing: '08:00 AM · Post-Workout Breakfast',
        title: 'High-Protein Satiety Start',
        items: '4 egg whites + 1 whole egg vegetable omelette (or moong dal chilla with 80g paneer)',
        macrosNote: '34g Protein · Keeps full until lunch',
      },
      {
        timing: '01:15 PM · Lunch',
        title: 'Portion-Controlled Meal',
        items: '150g lean chicken / rajma-chana + 1 small bowl rice (or 1 ragi ball) + big bowl cabbage/cucumber salad',
        macrosNote: '40g Protein · High fiber & low oil',
      },
      {
        timing: '05:00 PM · Evening Tea Slot',
        title: 'Craving Control Snack',
        items: 'Green tea / black coffee + 30g roasted chana or 1 boiled apple with cinnamon',
        macrosNote: '10g Protein · Avoids fried snacks',
      },
      {
        timing: '08:00 PM · Light Dinner',
        title: 'Low-Carb Recovery',
        items: '150g pan-seared paneer / grilled chicken + mixed vegetable stir-fry or clear soup',
        macrosNote: '38g Protein · Smooth overnight digestion',
      },
    ],
    whatsappMessage:
      'Hi MAX FITNESS HIRIYUR (Jeeva), I want the Clean Fat Loss Diet & Nutrition plan tailored for my body weight.',
  },
  {
    id: 'veg-strength',
    label: 'Vegetarian Strength',
    badge: '100% Vegetarian · Plant + Dairy Protein',
    caloriesTarget: '2,100 – 2,300 kcal',
    proteinTarget: '115 – 130 g',
    carbsTarget: '260 g',
    fatsTarget: '62 g',
    hydrationTarget: '3.5 Liters / day',
    summary:
      'Engineered for vegetarian lifters in Hiriyur using paneer, soya chunks, dals, sprouts, buttermilk, and ragi/jowar.',
    meals: [
      {
        timing: '05:30 AM · Pre-Workout',
        title: 'Natural Pre-Lift Boost',
        items: '1 banana + 1 tsp peanut butter on brown bread (or 4 dates + black coffee)',
        macrosNote: '32g Carbs · Smooth gym stamina',
      },
      {
        timing: '08:00 AM · Post-Workout Breakfast',
        title: 'Soya & Besan Power',
        items: '2 besan chillas stuffed with 100g low-fat paneer + 1 glass buttermilk (chaas)',
        macrosNote: '32g Protein · Fast veg recovery',
      },
      {
        timing: '01:15 PM · Lunch',
        title: 'Double-Protein Desi Thali',
        items: '50g boiled soya chunks curry + 1 bowl thick toor/moong dal + 2 rotis or ragi mudde + curd & salad',
        macrosNote: '42g Protein · Complete amino profile',
      },
      {
        timing: '05:00 PM · Evening Snack',
        title: 'Sprouts & Whey / Curd',
        items: '1 bowl steamed kabuli chana & moong sprouts + lemon & coriander (plus optional whey scoop)',
        macrosNote: '24g Protein · Micronutrient dense',
      },
      {
        timing: '08:15 PM · Dinner',
        title: 'Paneer & Greens Bowl',
        items: '120g lightly spiced paneer bhurji + sautéed spinach/beans + 1 jowar roti',
        macrosNote: '28g Protein · Balanced clean finish',
      },
    ],
    whatsappMessage:
      'Hi MAX FITNESS HIRIYUR (Jeeva), please help me start the 100% Vegetarian Strength Diet & Nutrition plan.',
  },
];

export interface GoogleReviewCardItem {
  id: string;
  name: string;
  reviewerBadge: string;
  postedWhen: string;
  rating: number;
  programTag: string;
  achievementSummary: string;
  quote: string;
  sourceLabel: string;
  photoProof?: string;
  photoProofAlt?: string;
}

export const MEMBER_SUCCESS_STORIES: GoogleReviewCardItem[] = [
  {
    id: 'review-naveen',
    name: 'Naveen S',
    reviewerBadge: '3 reviews · 4 photos',
    postedWhen: 'Google Maps · a week ago',
    rating: 5,
    programTag: 'Strength & Equipment',
    achievementSummary: 'Visible Strength Progress & Confidence',
    quote:
      'Great Gym With Good Equipment and A Supportive Environment. I can Clearly See My Progress Here — Feeling Stronger and More Confident. Highly Recommended..',
    sourceLabel: 'Verified Google Maps Review',
    photoProof: ASSETS.servicesBanner,
    photoProofAlt: 'MAX FITNESS HIRIYUR services & Coach Jeeva contact banner',
  },
  {
    id: 'review-kiran',
    name: 'Kiran Kumar R',
    reviewerBadge: 'Local Guide · Hiriyur',
    postedWhen: 'Google Maps · Hiriyur',
    rating: 5,
    programTag: 'Personal Training',
    achievementSummary: 'Consistent 5 AM – 9 PM Floor Coaching',
    quote:
      'One of the cleanest workout floors in Hiriyur near Jain Temple Road. Coach Jeeva checks every barbell and machine rep properly and keeps beginners comfortable from day one.',
    sourceLabel: 'Google Maps · Hiriyur',
  },
  {
    id: 'review-darshan',
    name: 'Darshan Gowda',
    reviewerBadge: 'Member · Hiriyur 577598',
    postedWhen: 'Google Maps · Hiriyur',
    rating: 5,
    programTag: 'Fat Loss & Diet Plan',
    achievementSummary: 'Weight Loss + Home Diet Routine',
    quote:
      'Excellent honeycomb lighting, heavy dumbbell selection, and practical diet advice alongside workouts. Best atmosphere on Sri Shyla Road to stay disciplined every morning.',
    sourceLabel: 'Google Maps · Hiriyur',
  },
  {
    id: 'review-harshitha',
    name: 'Harshitha M',
    reviewerBadge: 'Member · Hiriyur',
    postedWhen: 'Google Maps · Hiriyur',
    rating: 5,
    programTag: 'Cardio & Conditioning',
    achievementSummary: 'Stamina & Core Strength',
    quote:
      'Well-maintained benches, spotless rubber flooring, and full-length mirrors that make checking posture easy. Supportive crowd and flexible timing from 5 AM to 9 PM.',
    sourceLabel: 'Google Maps · Hiriyur',
  },
  {
    id: 'review-pavan',
    name: 'Pavan Shetty',
    reviewerBadge: 'Member · Hiriyur 577598',
    postedWhen: 'Google Maps · Hiriyur',
    rating: 5,
    programTag: 'Strength Training',
    achievementSummary: 'Progressive Dumbbell & Plate Gains',
    quote:
      'Zero crowding on dumbbell racks even during busy evening hours, solid plate-loaded machines, and real focus on form rather than lifting ego weights.',
    sourceLabel: 'Google Maps · Hiriyur',
  },
  {
    id: 'review-sahana',
    name: 'Sahana Hegde',
    reviewerBadge: 'Member · Hiriyur',
    postedWhen: 'Google Maps · Hiriyur',
    rating: 5,
    programTag: 'Diet & Nutrition',
    achievementSummary: 'Sustainable Fat Loss Routine',
    quote:
      'Pairing daily cardio sessions with Jeeva’s simple home-cooked nutrition guidelines helped me stay consistent without skipping family meals. Worth every star.',
    sourceLabel: 'Google Maps · Hiriyur',
  },
];
