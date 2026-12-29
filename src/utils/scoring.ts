import type { ActionItem, ActionLog, ActionVersion, ComebackRecord, DailyCheckin, Identity } from '../types/aarambh';
import { addDays, daysBetween, fromDateKey, lastNDates, toDateKey } from './dates';

export const FULL_POINTS = 10;
export const MINI_POINTS = 7;
export const COMEBACK_BONUS = 15;

export function pointsForVersion(version: ActionVersion): number {
  return version === 'full' ? FULL_POINTS : MINI_POINTS;
}

/**
 * Returns how many full days were missed before today since the last logged action.
 * 0 = logged yesterday or today, 1 = missed yesterday, 2+ = eligible for +15 comeback bonus.
 */
export function getMissedDaysBeforeToday(logs: ActionLog[], todayKey: string = toDateKey()): number {
  const priorDates = Array.from(new Set(logs.map((l) => l.date).filter((d) => d < todayKey))).sort();
  if (priorDates.length === 0) return 0;
  const latestPrior = priorDates[priorDates.length - 1];
  const gap = daysBetween(latestPrior, todayKey) - 1;
  return Math.max(0, gap);
}

/**
 * Returns consistency count over the last 30 days (including today).
 */
export function getConsistencyLast30Days(logs: ActionLog[], todayKey: string = toDateKey()): number {
  const windowDates = new Set(lastNDates(30, todayKey));
  const active = new Set<string>();
  for (const log of logs) {
    if (windowDates.has(log.date)) {
      active.add(log.date);
    }
  }
  return active.size;
}

/**
 * Returns longest consistency run (only shown inside Year Wrapped).
 */
export function getLongestRun(logs: ActionLog[]): number {
  const uniqueDates = Array.from(new Set(logs.map((l) => l.date))).sort();
  if (uniqueDates.length === 0) return 0;
  let best = 1;
  let current = 1;
  for (let i = 1; i < uniqueDates.length; i++) {
    if (daysBetween(uniqueDates[i - 1], uniqueDates[i]) === 1) {
      current += 1;
      if (current > best) best = current;
    } else {
      current = 1;
    }
  }
  return best;
}

export function getVotesForIdentity(
  identityId: string,
  actions: ActionItem[],
  logs: ActionLog[]
): number {
  const actionIds = new Set(actions.filter((a) => a.identityId === identityId).map((a) => a.id));
  return logs.filter((l) => actionIds.has(l.actionId)).length;
}

/**
 * 6 growth stages: 0 (Seed) through 5 (Full Bloom) driven by total votes for an identity.
 */
export function getPlantStage(votes: number): number {
  if (votes <= 0) return 0;
  if (votes <= 2) return 1;
  if (votes <= 5) return 2;
  if (votes <= 9) return 3;
  if (votes <= 14) return 4;
  return 5;
}

export const STAGE_THRESHOLDS = [0, 1, 3, 6, 10, 15];

export function getNextStageVotes(stage: number): number | null {
  if (stage >= 5) return null;
  return STAGE_THRESHOLDS[stage + 1];
}

/**
 * Slight droop level (0..1) if the plant has rested for 2+ days. Never dies.
 */
export function getPlantDroopLevel(
  identityId: string,
  actions: ActionItem[],
  logs: ActionLog[],
  todayKey: string = toDateKey()
): number {
  const actionIds = new Set(actions.filter((a) => a.identityId === identityId).map((a) => a.id));
  const dates = logs
    .filter((l) => actionIds.has(l.actionId) && l.date <= todayKey)
    .map((l) => l.date)
    .sort();
  if (dates.length === 0) return 0;
  const last = dates[dates.length - 1];
  const gap = daysBetween(last, todayKey);
  if (gap <= 1) return 0;
  if (gap === 2) return 0.35;
  if (gap <= 4) return 0.6;
  return 0.85;
}

export function isPlantRecentlyRevived(
  comebacks: ComebackRecord[],
  todayKey: string = toDateKey()
): boolean {
  const yesterday = addDays(todayKey, -1);
  return comebacks.some((c) => c.date === todayKey || c.date === yesterday);
}

export function getTotalPoints(logs: ActionLog[], comebacks: ComebackRecord[]): number {
  const logPts = logs.reduce((acc, l) => acc + l.points, 0);
  const bonusPts = comebacks.reduce((acc, c) => acc + c.bonusPoints, 0);
  return logPts + bonusPts;
}

export function getBestComeback(comebacks: ComebackRecord[]): ComebackRecord | null {
  if (comebacks.length === 0) return null;
  return [...comebacks].sort((a, b) => b.missedDays - a.missedDays)[0];
}

export function getMostProductiveWeekday(logs: ActionLog[]): { day: string; count: number } | null {
  if (logs.length === 0) return null;
  const names = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const counts = [0, 0, 0, 0, 0, 0, 0];
  for (const log of logs) {
    const idx = fromDateKey(log.date).getDay();
    counts[idx] += 1;
  }
  let bestIdx = 0;
  for (let i = 1; i < 7; i++) {
    if (counts[i] > counts[bestIdx]) bestIdx = i;
  }
  return { day: names[bestIdx], count: counts[bestIdx] };
}

export function getTopIdentity(
  identities: Identity[],
  actions: ActionItem[],
  logs: ActionLog[]
): { identity: Identity; votes: number } | null {
  if (identities.length === 0) return null;
  const ranked = identities
    .map((identity) => ({
      identity,
      votes: getVotesForIdentity(identity.id, actions, logs),
    }))
    .sort((a, b) => b.votes - a.votes);
  return ranked[0];
}

/**
 * Current streak: consecutive active days ending today (or yesterday, if today is not logged yet).
 */
export function getCurrentStreak(logs: ActionLog[], todayKey: string = toDateKey()): number {
  const active = new Set(logs.map((l) => l.date));
  let cursor = active.has(todayKey) ? todayKey : addDays(todayKey, -1);
  if (!active.has(cursor)) return 0;
  let streak = 0;
  while (active.has(cursor)) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }
  return streak;
}

/**
 * Last 7 days (oldest -> today) with completion percent for the weekly rhythm rings.
 */
export function getWeeklyRhythm(
  logs: ActionLog[],
  actionCount: number,
  todayKey: string = toDateKey()
): { date: string; done: number; pct: number }[] {
  const dates = lastNDates(7, todayKey);
  const safeCount = Math.max(1, actionCount);
  return dates.map((date) => {
    const done = new Set(logs.filter((l) => l.date === date).map((l) => l.actionId)).size;
    return { date, done, pct: Math.min(100, Math.round((done / safeCount) * 100)) };
  });
}

export function getMoodTrendSeries(checkins: DailyCheckin[]): { date: string; mood: number; energy: number }[] {
  return [...checkins]
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-14)
    .map((c) => ({
      date: fromDateKey(c.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      mood: c.mood,
      energy: c.energy,
    }));
}
