import type { Language, PlanCategory } from '../types/aarambh';

export const PLAN_CATEGORIES: PlanCategory[] = ['care', 'work', 'study', 'home', 'joy', 'rest'];

export const PLAN_CATEGORY_META: Record<
  PlanCategory,
  { emoji: string; en: string; hi: string; color: string }
> = {
  care: { emoji: '🌿', en: 'Self-care', hi: 'Seva', color: '#587f68' },
  work: { emoji: '💼', en: 'Work', hi: 'Kaam', color: '#6b7aa1' },
  study: { emoji: '📚', en: 'Learning', hi: 'Padhai', color: '#7e739e' },
  home: { emoji: '🏡', en: 'Home', hi: 'Ghar', color: '#c48b64' },
  joy: { emoji: '🎉', en: 'Joy', hi: 'Masti', color: '#d4a359' },
  rest: { emoji: '🌙', en: 'Rest', hi: 'Aaram', color: '#c97e7e' },
};

export interface WeekdayMeta {
  en: string;
  hi: string;
  shortEn: string;
  shortHi: string;
  bg: string; // soft card gradient
  ring: string; // ring + accent color classes
}

/** Index 0 = Monday ... 6 = Sunday (the planner week starts on Monday). */
export const WEEKDAY_META: WeekdayMeta[] = [
  {
    en: 'Monday',
    hi: 'Somvar',
    shortEn: 'Mon',
    shortHi: 'Som',
    bg: 'from-[#fbe8ea] via-[#fdf4f0] to-[#f6f2fa] dark:from-[#3a2938] dark:via-[#2e2a44] dark:to-[#242b44]',
    ring: 'text-[#c97e7e] dark:text-[#e9a8a8]',
  },
  {
    en: 'Tuesday',
    hi: 'Mangalvar',
    shortEn: 'Tue',
    shortHi: 'Man',
    bg: 'from-[#fceadf] via-[#fdf4ec] to-[#f4f5f0] dark:from-[#3b2d32] dark:via-[#302b44] dark:to-[#252c40]',
    ring: 'text-[#c48b64] dark:text-[#e9b9a3]',
  },
  {
    en: 'Wednesday',
    hi: 'Budhvar',
    shortEn: 'Wed',
    shortHi: 'Budh',
    bg: 'from-[#fbf3d9] via-[#faf6ea] to-[#eff4e8] dark:from-[#3a3527] dark:via-[#2f2e44] dark:to-[#232e3f]',
    ring: 'text-[#c9a04f] dark:text-[#e6c983]',
  },
  {
    en: 'Thursday',
    hi: 'Guruvar',
    shortEn: 'Thu',
    shortHi: 'Guru',
    bg: 'from-[#e6f2e7] via-[#f1f6ee] to-[#f6f1e8] dark:from-[#223632] dark:via-[#252e44] dark:to-[#2a2b3f]',
    ring: 'text-[#587f68] dark:text-[#9ecbb0]',
  },
  {
    en: 'Friday',
    hi: 'Shukravar',
    shortEn: 'Fri',
    shortHi: 'Shukra',
    bg: 'from-[#e2f0ee] via-[#eef4f2] to-[#f5eef2] dark:from-[#1f3338] dark:via-[#252d46] dark:to-[#2c2a40]',
    ring: 'text-[#4f9a94] dark:text-[#8ccfc9]',
  },
  {
    en: 'Saturday',
    hi: 'Shanivar',
    shortEn: 'Sat',
    shortHi: 'Shani',
    bg: 'from-[#e5ebf8] via-[#f0f2f8] to-[#f6efe9] dark:from-[#232b48] dark:via-[#272d46] dark:to-[#322c40]',
    ring: 'text-[#6b7aa1] dark:text-[#a9b6e0]',
  },
  {
    en: 'Sunday',
    hi: 'Ravivar',
    shortEn: 'Sun',
    shortHi: 'Ravi',
    bg: 'from-[#f0e7f8] via-[#f7f1f6] to-[#fbf0e6] dark:from-[#30263f] dark:via-[#2f2a46] dark:to-[#35303c]',
    ring: 'text-[#7e739e] dark:text-[#b4a9dc]',
  },
];

/** Monday = 0 ... Sunday = 6 */
export function getWeekdayIndex(dateKey: string): number {
  const [y, m, d] = dateKey.split('-').map(Number);
  const jsDay = new Date(y, (m || 1) - 1, d || 1).getDay();
  return (jsDay + 6) % 7;
}

/** "07:30" -> "7:30 am" (empty string when no time) */
export function formatTimeLabel(time?: string): string {
  if (!time) return '';
  const [hStr, mStr] = time.split(':');
  const hours = Number(hStr);
  const minutes = mStr || '00';
  if (Number.isNaN(hours)) return time;
  const suffix = hours >= 12 ? 'pm' : 'am';
  const hour12 = hours % 12 === 0 ? 12 : hours % 12;
  return `${hour12}:${minutes} ${suffix}`;
}

export function categoryLabel(category: PlanCategory, language: Language): string {
  const meta = PLAN_CATEGORY_META[category];
  return language === 'hi' ? meta.hi : meta.en;
}
