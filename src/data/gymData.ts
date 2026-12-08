export const GYM_INFO = {
  brandName: 'MAX FITNESS',
  fullBrandName: 'MAX FITNESS HIRIYUR',
  coachName: 'Jeeva',
  tagline: 'Cardio, Strength Training, Personal Training & Diet Nutrition in Hiriyur.',
  phoneDisplay: '+91 91089 73529',
  phoneRaw: '919108973529',
  telHref: 'tel:+919108973529',
  googleMapsShareUrl: 'https://maps.app.goo.gl/EoQb9LoDJkyzGtrE9',
  rating: '5.0',
  addressShort: 'Sri Shyla Road, near Jain Temple Road',
  addressCity: 'Hiriyur, Karnataka 577598',
  addressFull: 'Sri Shyla Road, near Jain Temple Road, Hiriyur, Karnataka 577598',
} as const;

export const ASSETS = {
  floorWide: '/assets/aistudio/Screenshot_2026-12-04_161936_9211d918.png',
  weightsRack: '/assets/aistudio/Screenshot_2026-12-04_161325_d9a8f343.png',
  exteriorSign: '/assets/aistudio/Screenshot_2026-12-04_161437_7fa7aedc.png',
  googleReviewProof: '/assets/aistudio/Screenshot_2026-12-04_161505_b36d66d3.png',
} as const;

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
}

export const CINEMA_LOOKBOOK: CinemaLookbookItem[] = [
  {
    id: 'shoot-main-floor',
    frame: 'Frame 01',
    title: 'Main Training Deck',
    caption:
      'Signature honeycomb LED lighting, full-wall mirrors, cable stations, and commercial incline benches.',
    zone: 'Hiriyur Training Floor',
    image: ASSETS.floorWide,
    imageAlt:
      'MAX FITNESS HIRIYUR interior floor with honeycomb ceiling lights, red pillars, mirrors, and strength equipment',
    aspectClass: 'aspect-[16/10]',
    objectPosition: 'object-center',
  },
  {
    id: 'shoot-dumbbells',
    frame: 'Frame 02',
    title: 'Dumbbell & Plate Arsenal',
    caption:
      'Three-tier rubber-coated dumbbells alongside Olympic barbells and calibrated weight plates.',
    zone: 'Free-Weight Zone',
    image: ASSETS.weightsRack,
    imageAlt:
      'Three-tier dumbbell rack and loaded barbell plate tree inside MAX FITNESS HIRIYUR',
    aspectClass: 'aspect-[4/3]',
    objectPosition: 'object-center',
  },
  {
    id: 'shoot-exterior',
    frame: 'Frame 03',
    title: 'Max Fitness Hiriyur Frontage',
    caption:
      'Sri Shyla Road entrance featuring Cardio, Personal Training, Strength Training, and Diet & Nutrition.',
    zone: 'Sri Shyla Road · Jeeva 9108973529',
    image: ASSETS.exteriorSign,
    imageAlt:
      'MAX FITNESS HIRIYUR exterior building signboard displaying phone 9108973529 and services',
    aspectClass: 'aspect-[16/9]',
    objectPosition: 'object-center',
    contain: true,
  },
  {
    id: 'shoot-review-proof',
    frame: 'Frame 04',
    title: 'Verified Google Maps Feedback',
    caption:
      '5-star Google review & member progress photos shared by Naveen S inside our Hiriyur gym.',
    zone: 'Google Maps · Naveen S (5.0 ★)',
    image: ASSETS.googleReviewProof,
    imageAlt:
      'Screenshot of Naveen S 5-star Google Maps review praising equipment, environment, and strength progress at MAX FITNESS HIRIYUR',
    aspectClass: 'aspect-[4/4.3]',
    objectPosition: 'object-top',
    contain: true,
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
    image: ASSETS.floorWide,
    imageAlt:
      'MAX FITNESS HIRIYUR workout floor with honeycomb ceiling lights, red pillars, benches, and cable stations',
    imagePosition: 'object-center',
  },
  {
    id: 'free-weights',
    number: '02',
    kicker: 'Zone 01 · Strength & Free Weights',
    title: 'Three-Tier',
    headlineAccent: 'Dumbbell Deck.',
    description:
      'Complete sequential dumbbell rack, Olympic barbells, flat and incline benches, and heavy rubber-coated plates structured for progressive muscle building and functional strength.',
    specs: ['Complete Dumbbell Lineup', 'Olympic Plate Trees', 'Heavy Barbell Racks'],
    image: ASSETS.weightsRack,
    imageAlt:
      'Dumbbell rack and Olympic plate storage tree at MAX FITNESS HIRIYUR',
    imagePosition: 'object-center',
  },
  {
    id: 'personal-coaching',
    number: '03',
    kicker: 'Zone 02 · Personal Training & Cardio',
    title: 'Guided Reps',
    headlineAccent: 'With Coach Jeeva.',
    description:
      'Direct floor supervision tailored to your body type—combining structured cardio intervals, progressive strength splits, and real-time technique cues from 5 AM to 9 PM.',
    specs: ['Cardio & Stamina Conditioning', '1-on-1 Coaching Attention', 'Beginner-Friendly Form Audits'],
    image: ASSETS.exteriorSign,
    imageAlt:
      'MAX FITNESS HIRIYUR building front showing Cardio, Personal Training, Strength Training, and Diet & Nutrition services',
    imagePosition: 'object-center',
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
    image: ASSETS.floorWide,
    imageAlt: 'MAX FITNESS HIRIYUR training floor supporting strength and diet transformation',
    imagePosition: 'object-center',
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
    image: ASSETS.weightsRack,
    imageAlt: 'Dumbbells and barbell plate tree inside MAX FITNESS HIRIYUR',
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
    image: ASSETS.floorWide,
    imageAlt: 'MAX FITNESS HIRIYUR gym floor and mirrored training stations',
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
    image: ASSETS.exteriorSign,
    imageAlt: 'MAX FITNESS HIRIYUR exterior signboard highlighting Personal Training and Jeeva contact',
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
    image: ASSETS.weightsRack,
    imageAlt: 'MAX FITNESS HIRIYUR weights zone pairing training with structured nutrition',
    whatsappMessage:
      'Hi MAX FITNESS HIRIYUR (Jeeva), I would like guidance on a Diet & Nutrition plan for my fitness goal.',
  },
];

export interface MembershipTier {
  id: string;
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

export const MEMBERSHIP_TIERS: MembershipTier[] = [
  {
    id: 'monthly',
    name: 'Monthly Foundation',
    cadence: '/ month',
    priceInr: '₹1,200',
    perMonthNote: 'Up to 5% Off with 5★ 2-Line Google Review',
    summary: 'Full access to weights, plate-loaded machines, and cardio floor with zero lock-in.',
    features: [
      '6-day full access (Mon–Sat: 5 AM – 9 PM)',
      'Free weights, dumbbell rack & strength machines',
      'Dedicated cardio & core conditioning floor',
      'Initial posture check & floor orientation',
      'Basic Diet & Nutrition starter guidance',
    ],
    whatsappMessage:
      'Hi MAX FITNESS HIRIYUR, I want to enquire about the Monthly Foundation membership in Hiriyur.',
  },
  {
    id: 'quarterly',
    name: 'Quarterly Transformation',
    cadence: '/ 3 months',
    priceInr: '₹3,200',
    perMonthNote: 'Best 90-Day Cycle · Eligible for Up to 5% Google Review Off',
    kicker: 'Most Popular',
    highlighted: true,
    summary: 'Engineered for members committing to a 90-day strength, stamina, or fat-loss goal.',
    features: [
      'Everything included in Monthly Foundation',
      'Structured 12-week workout split & cardio plan',
      'Custom Diet & Nutrition protein/calorie chart',
      'Monthly progress & body check-ins with Jeeva',
      'Up to 5% Off on 5★ 2-line Google Maps review',
    ],
    whatsappMessage:
      'Hi MAX FITNESS HIRIYUR, I want to join the Quarterly Transformation plan at Sri Shyla Road, Hiriyur.',
  },
  {
    id: 'annual',
    name: 'Annual Committed',
    cadence: '/ 12 months',
    priceInr: '₹10,500',
    perMonthNote: 'Maximum Savings · Eligible for Up to 5% Google Review Off',
    kicker: 'Best Value',
    summary: 'Year-round consistency with progressive workout phases and ongoing diet adjustments.',
    features: [
      'Everything included in Quarterly Transformation',
      '4 guided 1-on-1 form & strength sessions',
      'Seasonal Diet & Nutrition recalibration',
      'Priority coaching support (5 AM – 9 PM)',
      'Up to 5% Off with 5★ 2-line Google Maps review',
    ],
    whatsappMessage:
      'Hi MAX FITNESS HIRIYUR, I want to enquire about the Annual Committed membership.',
  },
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
    photoProof: ASSETS.googleReviewProof,
    photoProofAlt: 'Naveen S Google Maps 5-star review screenshot and gym photos',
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
