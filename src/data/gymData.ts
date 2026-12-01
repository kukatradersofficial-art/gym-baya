export const GYM_INFO = {
  brandName: 'SHREE RAM',
  fullBrandName: 'Shree Ram Gym and Fitness',
  tagline: 'Strength, Discipline, and Modern Conditioning in Chandkhuri.',
  phoneDisplay: '+91 96694 23777',
  phoneRaw: '919669423777',
  telHref: 'tel:+919669423777',
  googleMapsShareUrl:
    'https://www.google.com/maps/search/?api=1&query=Shree+Ram+Gym+and+Fitness+near+Sai+Green+City,+Chandkhuri,+Jugesar,+Chhattisgarh+492101',
  rating: '5.0',
  addressShort: 'Near Sai Green City, Chandkhuri',
  addressCity: 'Jugesar, Chhattisgarh 492101',
  addressFull:
    'near Sai Green City, Chandkhuri, Jugesar, Chhattisgarh 492101',
} as const;

export const ASSETS = {
  hero: '/src/assets/images/hero_parakram_gym_1795181655036.jpg',
  realFloorAthlete: '/src/assets/images/shree_ram_floor_clean_1796117706857.jpg',
  facilityIron: '/src/assets/images/facility_iron_zone_1795181657063.jpg',
  programStrength: '/src/assets/images/program_strength_iron_1795181776208.jpg',
  programConditioning: '/src/assets/images/program_conditioning_zone_1795181703020.jpg',
  programCoaching: '/src/assets/images/program_personal_coaching_1795181757137.jpg',
  cinemaDeadlift: '/src/assets/images/cinema_deadlift_chalk_1795187294754.jpg',
  cinemaDumbbellRack: '/src/assets/images/cinema_dumbbell_rack_1795187345154.jpg',
  cinemaKettlebellTurf: '/src/assets/images/cinema_kettlebell_turf_1795187184574.jpg',
  cinemaAthleteFocus: '/src/assets/images/cinema_athlete_focus_1795187192007.jpg',
  shreeRamBanner: '/assets/aistudio/Screenshot_2026-12-01_143800_bac0b870.png',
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
}

export const CINEMA_LOOKBOOK: CinemaLookbookItem[] = [
  {
    id: 'shoot-deadlift',
    frame: 'Frame 01',
    title: 'Raw Chalk & Iron',
    caption: 'Olympic barbells and calibrated cast-iron plates built for heavy pulls.',
    zone: 'Free-Weight Platform',
    image: ASSETS.cinemaDeadlift,
    imageAlt: 'Chalk-dusted hands gripping a loaded black Olympic barbell under directional gym lighting',
    aspectClass: 'aspect-[16/10]',
    objectPosition: 'object-center',
  },
  {
    id: 'shoot-dumbbells',
    frame: 'Frame 02',
    title: 'The Dumbbell Row',
    caption: 'Precision-knurled steel handles lined across our main hypertrophy deck.',
    zone: 'Strength Floor',
    image: ASSETS.cinemaDumbbellRack,
    imageAlt: 'Architectural row of matte black knurled dumbbells illuminated from above',
    aspectClass: 'aspect-[4/3]',
    objectPosition: 'object-center',
  },
  {
    id: 'shoot-real-floor',
    frame: 'Frame 03',
    title: 'Chandkhuri Culture',
    caption: 'Real local lifters putting in work every morning from 5:30 AM.',
    zone: 'Shree Ram Gym Floor',
    image: ASSETS.realFloorAthlete,
    imageAlt: 'Shree Ram Gym and Fitness athletes training inside the Chandkhuri, Jugesar floor',
    aspectClass: 'aspect-[4/5]',
    objectPosition: 'object-center',
  },
  {
    id: 'shoot-turf',
    frame: 'Frame 04',
    title: 'Sleds & Kettlebells',
    caption: 'Dedicated conditioning lane for athletic stamina and fat-loss finishers.',
    zone: 'Conditioning Track',
    image: ASSETS.cinemaKettlebellTurf,
    imageAlt: 'Cast-iron kettlebells and weighted prowler sled on dark indoor conditioning turf',
    aspectClass: 'aspect-[4/3]',
    objectPosition: 'object-center',
  },
  {
    id: 'shoot-focus',
    frame: 'Frame 05',
    title: 'Between Heavy Sets',
    caption: 'Focused atmosphere, serious racks, and zero distractions on the floor.',
    zone: 'Power Rack Bay',
    image: ASSETS.cinemaAthleteFocus,
    imageAlt: 'Focused strength athlete standing beside a loaded power rack in moody lighting',
    aspectClass: 'aspect-[16/10]',
    objectPosition: 'object-center',
  },
  {
    id: 'shoot-banner',
    frame: 'Frame 06',
    title: 'Shree Ram Gym Official Board',
    caption: 'Pasina Bahaao Manzil Paao — Morning 5:30–10:00 AM & Evening 5:30–9:30 PM near Sai City, Chandkhuri.',
    zone: 'Prop. Mayank Tiwari · Chandkhuri',
    image: ASSETS.shreeRamBanner,
    imageAlt: 'Shree Ram Gym official signboard showing timings, services, Sai City Chandkhuri address and 9669423777 phone number',
    aspectClass: 'aspect-[4/3]',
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
  morningOpenMinutes: number | null;
  morningCloseMinutes: number | null;
  eveningOpenMinutes: number | null;
  eveningCloseMinutes: number | null;
  hoursLabel: string;
  isRecoveryDay?: boolean;
}

const SPLIT_HOURS_LABEL = '5:30–10 AM · 5:30–9:30 PM';

export const WEEKLY_SCHEDULE: DaySchedule[] = [
  {
    day: 'Monday',
    shortDay: 'Mon',
    dayOfWeek: 1,
    morningOpenMinutes: 5 * 60 + 30,
    morningCloseMinutes: 10 * 60,
    eveningOpenMinutes: 17 * 60 + 30,
    eveningCloseMinutes: 21 * 60 + 30,
    hoursLabel: SPLIT_HOURS_LABEL,
  },
  {
    day: 'Tuesday',
    shortDay: 'Tue',
    dayOfWeek: 2,
    morningOpenMinutes: 5 * 60 + 30,
    morningCloseMinutes: 10 * 60,
    eveningOpenMinutes: 17 * 60 + 30,
    eveningCloseMinutes: 21 * 60 + 30,
    hoursLabel: SPLIT_HOURS_LABEL,
  },
  {
    day: 'Wednesday',
    shortDay: 'Wed',
    dayOfWeek: 3,
    morningOpenMinutes: 5 * 60 + 30,
    morningCloseMinutes: 10 * 60,
    eveningOpenMinutes: 17 * 60 + 30,
    eveningCloseMinutes: 21 * 60 + 30,
    hoursLabel: SPLIT_HOURS_LABEL,
  },
  {
    day: 'Thursday',
    shortDay: 'Thu',
    dayOfWeek: 4,
    morningOpenMinutes: 5 * 60 + 30,
    morningCloseMinutes: 10 * 60,
    eveningOpenMinutes: 17 * 60 + 30,
    eveningCloseMinutes: 21 * 60 + 30,
    hoursLabel: SPLIT_HOURS_LABEL,
  },
  {
    day: 'Friday',
    shortDay: 'Fri',
    dayOfWeek: 5,
    morningOpenMinutes: 5 * 60 + 30,
    morningCloseMinutes: 10 * 60,
    eveningOpenMinutes: 17 * 60 + 30,
    eveningCloseMinutes: 21 * 60 + 30,
    hoursLabel: SPLIT_HOURS_LABEL,
  },
  {
    day: 'Saturday',
    shortDay: 'Sat',
    dayOfWeek: 6,
    morningOpenMinutes: 5 * 60 + 30,
    morningCloseMinutes: 10 * 60,
    eveningOpenMinutes: 17 * 60 + 30,
    eveningCloseMinutes: 21 * 60 + 30,
    hoursLabel: SPLIT_HOURS_LABEL,
  },
  {
    day: 'Sunday',
    shortDay: 'Sun',
    dayOfWeek: 0,
    morningOpenMinutes: null,
    morningCloseMinutes: null,
    eveningOpenMinutes: null,
    eveningCloseMinutes: null,
    hoursLabel: 'Closed · Recovery Day',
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
      detailText: 'Closed Sunday · Opens Mon 5:30 AM',
      todayDayOfWeek,
      istClock,
    };
  }

  const {
    morningOpenMinutes,
    morningCloseMinutes,
    eveningOpenMinutes,
    eveningCloseMinutes,
  } = todaySchedule;

  if (
    morningOpenMinutes !== null &&
    morningCloseMinutes !== null &&
    currentMinutes >= morningOpenMinutes &&
    currentMinutes < morningCloseMinutes
  ) {
    return {
      isOpen: true,
      statusText: 'Open Now',
      detailText: 'Morning Session until 10:00 AM IST',
      todayDayOfWeek,
      istClock,
    };
  }

  if (
    eveningOpenMinutes !== null &&
    eveningCloseMinutes !== null &&
    currentMinutes >= eveningOpenMinutes &&
    currentMinutes < eveningCloseMinutes
  ) {
    return {
      isOpen: true,
      statusText: 'Open Now',
      detailText: 'Evening Session until 9:30 PM IST',
      todayDayOfWeek,
      istClock,
    };
  }

  if (morningOpenMinutes !== null && currentMinutes < morningOpenMinutes) {
    return {
      isOpen: false,
      statusText: 'Closed',
      detailText: 'Opens today at 5:30 AM',
      todayDayOfWeek,
      istClock,
    };
  }

  if (
    morningCloseMinutes !== null &&
    eveningOpenMinutes !== null &&
    currentMinutes >= morningCloseMinutes &&
    currentMinutes < eveningOpenMinutes
  ) {
    return {
      isOpen: false,
      statusText: 'Closed',
      detailText: 'Evening session opens at 5:30 PM',
      todayDayOfWeek,
      istClock,
    };
  }

  if (todayDayOfWeek === 6) {
    return {
      isOpen: false,
      statusText: 'Closed',
      detailText: 'Sunday Closed · Opens Mon 5:30 AM',
      todayDayOfWeek,
      istClock,
    };
  }

  return {
    isOpen: false,
    statusText: 'Closed',
    detailText: 'Opens tomorrow at 5:30 AM',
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
    id: 'real-culture',
    number: '01',
    kicker: 'Inside Shree Ram Gym · Chandkhuri Floor',
    title: 'Real Lifters.',
    headlineAccent: 'Zero Egos.',
    description:
      'Step in near Sai Green City into Chandkhuri’s premier training floor. Heavy barbells, commercial cable crossovers, and a disciplined brotherhood that shows up from 5:30 AM every morning.',
    specs: ['Authentic Chandkhuri Floor', 'Heavy Dumbbells & Cable Rigs', '5.0 ★ Community'],
    image: ASSETS.realFloorAthlete,
    imageAlt: 'Athletes training inside Shree Ram Gym and Fitness in Chandkhuri, Jugesar, Chhattisgarh',
    imagePosition: 'object-center',
  },
  {
    id: 'free-weights',
    number: '02',
    kicker: 'Zone 01 · Free-Weight Arsenal',
    title: 'Calibrated',
    headlineAccent: 'Heavy Iron.',
    description:
      'Olympic barbells, deadlift platforms, competition-grade plates, and multi-station power cages built for uncompromising compound progression without waiting on crowded racks.',
    specs: ['Olympic Barbells & Platforms', 'Knurled Steel Dumbbells', 'Heavy Squat & Bench Racks'],
    image: ASSETS.facilityIron,
    imageAlt: 'Heavy matte black knurled dumbbells and calibrated Olympic iron plates at Shree Ram Gym and Fitness',
    imagePosition: 'object-center',
  },
  {
    id: 'conditioning',
    number: '03',
    kicker: 'Zone 02 · Conditioning & Cardio Deck',
    title: 'Engineered',
    headlineAccent: 'Work Capacity.',
    description:
      'Dedicated high-output cardio machines, kettlebell complexes, battle ropes, and open turf conditioning built to melt stubborn body fat while preserving dense lean strength.',
    specs: ['Metabolic Interval Zones', 'Commercial Cardio Deck', 'Kettlebells & Functional Turf'],
    image: ASSETS.programConditioning,
    imageAlt: 'Dark turf conditioning track with prowler sled, kettlebells, and ropes',
    imagePosition: 'object-center',
  },
  {
    id: 'floor-coaching',
    number: '04',
    kicker: 'Zone 03 · Goal-Focused Coaching',
    title: 'Precision',
    headlineAccent: 'Every Rep.',
    description:
      'Every member—from day-one beginners to competitive physique athletes—gets active technique audits, structured weekly training splits, and accountable floor guidance.',
    specs: ['Biomechanics & Form Audits', 'Custom Weekly Splits', '17 Hours Daily Floor Access'],
    image: ASSETS.programCoaching,
    imageAlt: 'Strength coach guiding an athlete performing a heavy barbell squat inside a steel power rack',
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
  intensityLevel: number; // 1-5
  recommendedSplit: string;
  sessionDuration: string;
  image: string;
  imageAlt: string;
  whatsappMessage: string;
}

export const TRAINING_PROGRAMS: TrainingProgram[] = [
  {
    id: 'strength-hypertrophy',
    number: '01',
    title: 'Strength & Hypertrophy',
    shortTitle: 'Strength',
    subtitle: 'Progressive Overload & Lean Muscle Architecture',
    description:
      'Built around heavy compound barbell movements—squat, bench, deadlift, and overhead press—layered with high-precision machine hypertrophy work for dense, functional muscle mass.',
    focus: 'Maximal Strength & Structural Muscle Growth',
    intensity: 'High · RPE 8–9',
    intensityLevel: 5,
    recommendedSplit: '4–5 Days / Wk (Upper–Lower / PPL)',
    sessionDuration: '60–75 min',
    image: ASSETS.programStrength,
    imageAlt: 'Athlete gripping chalk-dusted Olympic barbell loaded with iron plates',
    whatsappMessage:
      'Hi Shree Ram Gym and Fitness, I want to enquire about the Strength & Hypertrophy training program near Sai Green City, Chandkhuri.',
  },
  {
    id: 'functional-conditioning',
    number: '02',
    title: 'Functional Conditioning',
    shortTitle: 'Conditioning',
    subtitle: 'Athletic Engine, Work Capacity & Core Stability',
    description:
      'High-output conditioning blocks blending kettlebell complexes, sled drives, battle ropes, and structured interval pacing to sharpen cardiovascular endurance and raw athletic mobility.',
    focus: 'Stamina, Metabolic Output & Agility',
    intensity: 'Moderate–High · Interval Paced',
    intensityLevel: 4,
    recommendedSplit: '3–4 Days / Wk (Hybrid Conditioning)',
    sessionDuration: '45–60 min',
    image: ASSETS.programConditioning,
    imageAlt: 'Dark turf conditioning track with prowler sled, kettlebells, and ropes',
    whatsappMessage:
      'Hi Shree Ram Gym and Fitness, I am interested in Functional Conditioning sessions at your Chandkhuri facility.',
  },
  {
    id: 'body-transformation',
    number: '03',
    title: 'Body Transformation',
    shortTitle: 'Transformation',
    subtitle: '12-Week Fat Loss & Body Recomposition Protocol',
    description:
      'A disciplined synergy of resistance training, strategic daily calorie deficits, protein accountability, and fortnightly progress benchmarks engineered for sustainable fat loss.',
    focus: 'Sustainable Fat Loss & Muscle Retention',
    intensity: 'Structured · Progressive',
    intensityLevel: 4,
    recommendedSplit: '5 Days / Wk (Iron + Zone 2 Cardio)',
    sessionDuration: '60 min',
    image: ASSETS.realFloorAthlete,
    imageAlt: 'Shree Ram Gym and Fitness athletes physique progress inside the Chandkhuri gym floor',
    whatsappMessage:
      'Hi Shree Ram Gym and Fitness, I would like details on the 12-Week Body Transformation program.',
  },
  {
    id: 'personal-training',
    number: '04',
    title: '1-on-1 Personal Training',
    shortTitle: '1-on-1 Coaching',
    subtitle: 'Dedicated Coach, Custom Periodization & Accountability',
    description:
      'Direct one-on-one coaching tailored to your anatomy, schedule, and injury history. Every warm-up, working set, rest timer, and nutrition adjustment is actively tracked on the floor.',
    focus: 'Bespoke Programming & Real-Time Biomechanics',
    intensity: 'Custom Calibrated to Athlete',
    intensityLevel: 5,
    recommendedSplit: '3–6 Coached Sessions / Wk',
    sessionDuration: '60 min',
    image: ASSETS.programCoaching,
    imageAlt: 'Personal strength coach supervising a heavy barbell squat inside a steel power rack',
    whatsappMessage:
      'Hi Shree Ram Gym and Fitness, I want to book a consultation for 1-on-1 Personal Training in Chandkhuri.',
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
    priceInr: '₹1,800',
    perMonthNote: 'Flexible month-to-month access',
    summary: 'Complete access to the strength floor, machines, and cardio deck with zero lock-in.',
    features: [
      '6-day access (Mon–Sat: 5:30–10 AM & 5:30–9:30 PM)',
      'Free weights, Olympic platforms & plate-loaded machines',
      'Dedicated cardio & functional conditioning zone',
      'Initial floor orientation & posture screening',
      'Clean locker & changing room access',
    ],
    whatsappMessage:
      'Hi Shree Ram Gym and Fitness, I want to join the Monthly Foundation membership (₹1,800/month) in Chandkhuri, Jugesar.',
  },
  {
    id: 'quarterly',
    name: 'Quarterly Transformation',
    cadence: '/ 3 months',
    priceInr: '₹4,800',
    perMonthNote: '₹1,600 / mo · Save ₹600',
    kicker: 'Most Popular',
    highlighted: true,
    summary: 'Built for lifters committing to a measurable 90-day strength or fat-loss cycle.',
    features: [
      'Everything included in Monthly Foundation',
      'Structured 12-week strength or recomposition split',
      'Monthly body-composition & measurement check-in',
      'Goal-calibrated daily calorie & protein blueprint',
      'Priority form review from floor coaches',
    ],
    whatsappMessage:
      'Hi Shree Ram Gym and Fitness, I want to sign up for the Quarterly Transformation plan (₹4,800 for 3 months).',
  },
  {
    id: 'annual',
    name: 'Annual Elite',
    cadence: '/ 12 months',
    priceInr: '₹15,000',
    perMonthNote: '₹1,250 / mo · Save ₹6,600',
    kicker: 'Best Value',
    summary: 'Year-round architectural discipline with dedicated coaching checkpoints and maximum savings.',
    features: [
      'Everything included in Quarterly Transformation',
      '4 complimentary 1-on-1 personal coaching sessions',
      'Quarterly periodization & strength reassessment',
      '2 complimentary guest day passes per quarter',
      'Membership freeze option up to 21 days/year',
    ],
    whatsappMessage:
      'Hi Shree Ram Gym and Fitness, I want to enquire about the Annual Elite membership (₹15,000/year).',
  },
];

export interface MemberSuccessStory {
  id: string;
  name: string;
  memberSince: string;
  program: string;
  achievementMetric: string;
  achievementLabel: string;
  timeframe: string;
  quote: string;
}

export const MEMBER_SUCCESS_STORIES: MemberSuccessStory[] = [
  {
    id: 'story-rohan',
    name: 'Rohan Verma',
    memberSince: 'Sai Green City, Chandkhuri',
    program: 'Body Transformation',
    achievementMetric: '-14 kg',
    achievementLabel: 'Fat Loss · Waist Down 5 Inches',
    timeframe: '16 Weeks',
    quote:
      'Joining Shree Ram Gym and Fitness at 5:30 AM completely reset my routine. The trainers dialed in my macro targets and kept every compound lift clean without crash dieting.',
  },
  {
    id: 'story-simran',
    name: 'Simran Sahu',
    memberSince: 'Chandkhuri · Jugesar',
    program: 'Strength & Hypertrophy',
    achievementMetric: '+35 kg',
    achievementLabel: 'Added to Barbell Squat & Deadlift',
    timeframe: '5 Months',
    quote:
      'One of the most disciplined training floors around Chandkhuri. I started hesitant around free weights and now deadlift 85 kg with confident form.',
  },
  {
    id: 'story-vikram',
    name: 'Vikram Tiwari',
    memberSince: 'Jugesar, Chhattisgarh',
    program: '1-on-1 Personal Training',
    achievementMetric: '+6.5 kg',
    achievementLabel: 'Lean Muscle Recomposition',
    timeframe: '24 Weeks',
    quote:
      'Zero ego, serious iron, and coaches who actually track your working sets. My bench and overhead strength progressed more in six months here than in two years prior.',
  },
  {
    id: 'story-ananya',
    name: 'Ananya Patel',
    memberSince: 'Sai Green City, Raipur',
    program: 'Functional Conditioning',
    achievementMetric: '-11 kg',
    achievementLabel: 'Post-Desk Stamina & Core Rebuild',
    timeframe: '14 Weeks',
    quote:
      'The turf sleds, kettlebell blocks, and structured evening 5:30 PM sessions eliminated my lower-back stiffness while dropping 11 kg steadily.',
  },
  {
    id: 'story-sahil',
    name: 'Sahil Deshmukh',
    memberSince: 'Chandkhuri · Raipur',
    program: 'Strength & Hypertrophy',
    achievementMetric: '160 kg',
    achievementLabel: 'Conventional Deadlift Milestone',
    timeframe: '8 Months',
    quote:
      'Calibrated plates, heavy dumbbells, and zero waiting on squat racks even during evening rush. Shree Ram Gym is built for people who genuinely want results.',
  },
  {
    id: 'story-mehak',
    name: 'Mehak Thakur',
    memberSince: 'Mandir Hasaud, Chhattisgarh',
    program: 'Body Transformation',
    achievementMetric: '10 Reps',
    achievementLabel: 'Unassisted Pull-Ups & -9% Body Fat',
    timeframe: '20 Weeks',
    quote:
      'Every check-in was backed by numbers—protein intake, progressive overload, and recovery. Easily the cleanest and most disciplined gym in Chandkhuri.',
  },
];

