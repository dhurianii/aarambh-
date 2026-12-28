import type { GardenTheme, Language, LifeArea, ReminderTone } from '../types/aarambh';

export const CHAPTER_DATA = [
  {
    index: 0,
    month: 'January',
    themeEn: 'Foundation',
    themeHi: 'Neev (Foundation)',
    promptEn: 'What quiet promise kept you grounded when the year felt wide open?',
    promptHi: 'Jab naya saal shuru hua, kis chhote promise ne aapko steady rakha?',
  },
  {
    index: 1,
    month: 'February',
    themeEn: 'Focus',
    themeHi: 'Dhyan (Focus)',
    promptEn: 'What became easier once you stopped trying to do everything at once?',
    promptHi: 'Sab kuch ek saath chhodne par kaunsi cheez aasaan lagne lagi?',
  },
  {
    index: 2,
    month: 'March',
    themeEn: 'Momentum',
    themeHi: 'Raftaar (Momentum)',
    promptEn: 'Where did tiny votes quietly compound into something you felt proud of?',
    promptHi: 'Kahan aapke chhote steps dheere-dheere ek badi jeet ban gaye?',
  },
  {
    index: 3,
    month: 'April',
    themeEn: 'Renewal',
    themeHi: 'Navchetna (Renewal)',
    promptEn: 'What old expectation are you gently ready to let go of this season?',
    promptHi: 'Is season aap kis purani expectation ko pyaar se chhod sakte hain?',
  },
  {
    index: 4,
    month: 'May',
    themeEn: 'Resilience',
    themeHi: 'Hausla (Resilience)',
    promptEn: 'Which comeback reminded you that pausing is never the same as quitting?',
    promptHi: 'Kis comeback ne yaad dilaya ki rukna aur haar maanna alag hota hai?',
  },
  {
    index: 5,
    month: 'June',
    themeEn: 'Reflection',
    themeHi: 'Chintan (Reflection)',
    promptEn: 'Halfway through — which identity feels most naturally like you now?',
    promptHi: 'Aadhe saal mein kaunsi identity ab bilkul natural lagne lagi hai?',
  },
  {
    index: 6,
    month: 'July',
    themeEn: 'Expansion',
    themeHi: 'Vistaar (Expansion)',
    promptEn: 'Where did curiosity pull you forward more than willpower ever could?',
    promptHi: 'Kahan willpower se zyada curiosity ne aapko aage badhaya?',
  },
  {
    index: 7,
    month: 'August',
    themeEn: 'Courage',
    themeHi: 'Himmat (Courage)',
    promptEn: 'What small brave choice felt uncomfortable first and freeing after?',
    promptHi: 'Kaunsa chhota brave decision pehle mushkil aur baad mein sukoon wala laga?',
  },
  {
    index: 8,
    month: 'September',
    themeEn: 'Discipline',
    themeHi: 'Sanyam (Discipline)',
    promptEn: 'Which mini version saved your rhythm on your busiest days?',
    promptHi: 'Sabse busy dinon mein kis mini version ne aapka rhythm bachaya?',
  },
  {
    index: 9,
    month: 'October',
    themeEn: 'Joy',
    themeHi: 'Khushi (Joy)',
    promptEn: 'Which moments this month felt light, playful, and genuinely yours?',
    promptHi: 'Is mahine ke kaunse pal halka, khush aur bilkul aapke apne lage?',
  },
  {
    index: 10,
    month: 'November',
    themeEn: 'Gratitude',
    themeHi: 'Shukriya (Gratitude)',
    promptEn: 'Who or what steadied your energy when you needed kindness most?',
    promptHi: 'Jab aapko sabse zyada zaroorat thi, kis cheez ne aapka saath diya?',
  },
  {
    index: 11,
    month: 'December',
    themeEn: 'Harvest',
    themeHi: 'Fasal (Harvest)',
    promptEn: 'Looking at your garden, what grew that you did not expect in January?',
    promptHi: 'Apne garden ko dekh kar batayein — kya aisa uga jo January mein socha nahi tha?',
  },
];

export const LIFE_AREA_LABELS: Record<
  LifeArea,
  { en: string; hi: string; color: string; icon: string }
> = {
  health: { en: 'Health & Body', hi: 'Sehat & Body', color: '#587f68', icon: 'heart-pulse' },
  mind: { en: 'Mind', hi: 'Mann & Shanti', color: '#6b9496', icon: 'brain' },
  career: { en: 'Work & Study', hi: 'Kaam & Padhai', color: '#5d6fa0', icon: 'briefcase' },
  relationships: { en: 'Relationships', hi: 'Rishte', color: '#c67a7d', icon: 'users' },
  learning: { en: 'Learning', hi: 'Seekhna', color: '#7e739e', icon: 'book-open' },
  money: { en: 'Money', hi: 'Paisa', color: '#c48b54', icon: 'wallet' },
  home: { en: 'Home', hi: 'Ghar', color: '#b58470', icon: 'home' },
  joy: { en: 'Joy', hi: 'Khushi', color: '#cf9d4f', icon: 'sun' },
};

export const GARDEN_THEME_META: Record<
  GardenTheme,
  { nameEn: string; nameHi: string; descEn: string; descHi: string; swatch: string }
> = {
  zen: {
    nameEn: 'Zen',
    nameHi: 'Zen',
    descEn: 'Soft moss, river stones, misty calm',
    descHi: 'Shant moss, nadi ke patthar, halki dhund',
    swatch: 'from-[#dce9df] via-[#eef2e8] to-[#cfdcd2]',
  },
  tropical: {
    nameEn: 'Tropical',
    nameHi: 'Tropical',
    descEn: 'Lush palms, warm rain, sunlit ferns',
    descHi: 'Hare-bhare leaves, garm dhoop, gehri hariyali',
    swatch: 'from-[#cde5d6] via-[#e2f0df] to-[#b5d6c5]',
  },
  desert: {
    nameEn: 'Desert',
    nameHi: 'Desert',
    descEn: 'Terracotta dunes, golden silence, blooms',
    descHi: 'Sone ke dunes, shant hawa, hardy phool',
    swatch: 'from-[#f4dfc9] via-[#f8ecdc] to-[#e6c4a8]',
  },
  himalayan: {
    nameEn: 'Himalayan',
    nameHi: 'Himalayan',
    descEn: 'Crisp peaks, pine ridge, twilight sky',
    descHi: 'Pahadi hawa, deodar ped, neela aasmaan',
    swatch: 'from-[#d7dfec] via-[#e9ecf4] to-[#c7d3e3]',
  },
};

export const STAGE_NAMES: Record<Language, string[]> = {
  en: ['Seed', 'Sprout', 'Sapling', 'Leafy', 'Blooming', 'Radiant'],
  hi: ['Beej', 'Ankur', 'Paudha', 'Hara-bhara', 'Phoolta', 'Poorna'],
};

export const REMINDER_COPIES: Record<ReminderTone, { en: string; hi: string; labelEn: string; labelHi: string }> = {
  gentle: {
    labelEn: 'Gentle',
    labelHi: 'Narm',
    en: 'Just 2 minutes today?',
    hi: 'Aaj sirf 2 minute?',
  },
  playful: {
    labelEn: 'Warm & light',
    labelHi: 'Halka-phulka',
    en: 'Your garden misses you, no pressure.',
    hi: 'Aapka garden aapko yaad kar raha hai, koi pressure nahi.',
  },
  poetic: {
    labelEn: 'Reflective',
    labelHi: 'Shant',
    en: 'One small vote keeps the quiet promise alive.',
    hi: 'Ek chhota step aaj ki shanti ko zinda rakhta hai.',
  },
};

export function getGreeting(language: Language, date: Date = new Date()): string {
  const hour = date.getHours();
  if (language === 'hi') {
    if (hour < 12) return 'Suprabhat';
    if (hour < 17) return 'Namaste';
    if (hour < 21) return 'Shubh sandhya';
    return 'Shubh ratri';
  }
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  if (hour < 21) return 'Good evening';
  return 'Quiet night';
}

export function t(language: Language, en: string, hi: string): string {
  return language === 'hi' ? hi : en;
}
