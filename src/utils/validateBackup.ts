import type {
  AarambhState,
  ActionVersion,
  FlowerType,
  GardenTheme,
  Language,
  LifeArea,
  LifeWheelArea,
  ReminderTone,
  ThemeMode,
} from '../types/aarambh';
import { ALL_LIFE_AREAS, CURRENT_DATA_VERSION, FLOWER_TYPES, LIFE_WHEEL_AREAS } from '../types/aarambh';
import { migrateState } from './migrations';

const LIFE_AREA_SET = new Set<LifeArea>(ALL_LIFE_AREAS);
const LIFE_WHEEL_SET = new Set<LifeWheelArea>(LIFE_WHEEL_AREAS);
const FLOWER_SET = new Set<FlowerType>(FLOWER_TYPES);
const GARDEN_THEMES = new Set<GardenTheme>(['zen', 'tropical', 'desert', 'himalayan']);
const LANGUAGES = new Set<Language>(['en', 'hi']);
const THEME_MODES = new Set<ThemeMode>(['light', 'dark']);
const REMINDER_TONES = new Set<ReminderTone>(['gentle', 'playful', 'poetic']);
const ACTION_VERSIONS = new Set<ActionVersion>(['full', 'mini']);
const LETTER_KINDS = new Set(['future-self', 'time-capsule']);
const JOURNAL_SOURCES = new Set(['voice', 'text', 'chapter']);
const GOAL_MODES = new Set(['milestones', 'target']);
const GOAL_STATUSES = new Set(['active', 'completed', 'archived']);
const VALID_TIMER_MINUTES = new Set([5, 15, 25, 45]);
const DATE_KEY_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^\d{2}:\d{2}$/;

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function isNonEmptyString(v: unknown): v is string {
  return typeof v === 'string' && v.trim().length > 0;
}

function isString(v: unknown): v is string {
  return typeof v === 'string';
}

function isFiniteNumber(v: unknown): v is number {
  return typeof v === 'number' && Number.isFinite(v);
}

function isOptionalString(v: unknown): boolean {
  return v === undefined || typeof v === 'string';
}

function isValidDateKey(v: unknown): v is string {
  return typeof v === 'string' && DATE_KEY_RE.test(v);
}

export function hasUserData(state: AarambhState): boolean {
  return (
    state.identities.length > 0 ||
    state.logs.length > 0 ||
    state.letters.length > 0 ||
    state.journalEntries.length > 0 ||
    (state.goals?.length ?? 0) > 0
  );
}

export type BackupValidationResult =
  | { ok: true; state: AarambhState; migratedFrom?: number }
  | { ok: false; reason: string };

export function validateBackup(raw: unknown): BackupValidationResult {
  if (!isRecord(raw)) {
    return { ok: false, reason: 'Backup must be a JSON object.' };
  }

  // Version check: allow unversioned (v1), v1, and v2; reject unknown versions
  const rawVersion = raw.version;
  if (rawVersion !== undefined) {
    if (!isFiniteNumber(rawVersion) || !Number.isInteger(rawVersion) || rawVersion < 1 || rawVersion > CURRENT_DATA_VERSION) {
      return {
        ok: false,
        reason: `Unsupported backup version (${String(rawVersion)}). Expected version 1 or ${CURRENT_DATA_VERSION}.`,
      };
    }
  }
  const version = typeof rawVersion === 'number' ? rawVersion : 1;

  const requiredArrays = [
    'identities',
    'actions',
    'logs',
    'checkins',
    'comebacks',
    'letters',
    'lifeWheelRatings',
    'friends',
    'journalEntries',
    'insights',
  ] as const;

  for (const key of requiredArrays) {
    if (!Array.isArray(raw[key])) {
      return { ok: false, reason: `Missing or invalid "${key}" list.` };
    }
  }

  // Validate identities (supports expanded life areas including mind & home)
  for (const item of raw.identities as unknown[]) {
    if (
      !isRecord(item) ||
      !isNonEmptyString(item.id) ||
      !isNonEmptyString(item.statement) ||
      !LIFE_AREA_SET.has(item.lifeArea as LifeArea) ||
      !isString(item.createdAt) ||
      !isFiniteNumber(item.plantVariant)
    ) {
      return { ok: false, reason: 'Invalid entry found in identities.' };
    }
  }

  // Validate actions / habits (new v2 fields optional on v1 backups, strictly validated if present)
  for (const item of raw.actions as unknown[]) {
    if (
      !isRecord(item) ||
      !isNonEmptyString(item.id) ||
      !isNonEmptyString(item.identityId) ||
      !isNonEmptyString(item.fullVersion) ||
      !isNonEmptyString(item.miniVersion) ||
      !isString(item.createdAt)
    ) {
      return { ok: false, reason: 'Invalid entry found in habits (actions).' };
    }
    if (item.name !== undefined && !isString(item.name)) {
      return { ok: false, reason: 'Invalid habit name.' };
    }
    if (item.lifeArea !== undefined && !LIFE_AREA_SET.has(item.lifeArea as LifeArea)) {
      return { ok: false, reason: 'Invalid life area on habit.' };
    }
    if (item.icon !== undefined && !isString(item.icon)) {
      return { ok: false, reason: 'Invalid icon on habit.' };
    }
    if (item.flowerType !== undefined && !FLOWER_SET.has(item.flowerType as FlowerType)) {
      return { ok: false, reason: 'Invalid flower type on habit.' };
    }
    if (
      item.timerMinutes !== undefined &&
      item.timerMinutes !== null &&
      (!isFiniteNumber(item.timerMinutes) || !VALID_TIMER_MINUTES.has(item.timerMinutes))
    ) {
      return { ok: false, reason: 'Invalid timer minutes on habit (must be 5, 15, 25, 45, or null).' };
    }
    if (item.archived !== undefined && typeof item.archived !== 'boolean') {
      return { ok: false, reason: 'Invalid archived flag on habit.' };
    }
  }

  // Validate logs
  for (const item of raw.logs as unknown[]) {
    if (
      !isRecord(item) ||
      !isNonEmptyString(item.id) ||
      !isValidDateKey(item.date) ||
      !isNonEmptyString(item.actionId) ||
      !ACTION_VERSIONS.has(item.version as ActionVersion) ||
      !isFiniteNumber(item.points) ||
      item.points < 0 ||
      !isOptionalString(item.note) ||
      !isString(item.createdAt)
    ) {
      return { ok: false, reason: 'Invalid entry found in logs.' };
    }
    if (item.timerBonus !== undefined && (!isFiniteNumber(item.timerBonus) || item.timerBonus < 0)) {
      return { ok: false, reason: 'Invalid timerBonus on log.' };
    }
  }

  // Validate checkins
  for (const item of raw.checkins as unknown[]) {
    if (
      !isRecord(item) ||
      !isValidDateKey(item.date) ||
      !isFiniteNumber(item.mood) ||
      item.mood < 1 ||
      item.mood > 5 ||
      !isFiniteNumber(item.sleep) ||
      item.sleep < 1 ||
      item.sleep > 5 ||
      !isFiniteNumber(item.energy) ||
      item.energy < 1 ||
      item.energy > 5 ||
      !isString(item.updatedAt)
    ) {
      return { ok: false, reason: 'Invalid entry found in check-ins.' };
    }
  }

  // Validate comebacks
  for (const item of raw.comebacks as unknown[]) {
    if (
      !isRecord(item) ||
      !isNonEmptyString(item.id) ||
      !isValidDateKey(item.date) ||
      !isFiniteNumber(item.missedDays) ||
      item.missedDays < 0 ||
      !isFiniteNumber(item.bonusPoints) ||
      item.bonusPoints < 0
    ) {
      return { ok: false, reason: 'Invalid entry found in comebacks.' };
    }
  }

  // Validate letters
  for (const item of raw.letters as unknown[]) {
    if (
      !isRecord(item) ||
      !isNonEmptyString(item.id) ||
      !isString(item.title) ||
      !isString(item.content) ||
      !isValidDateKey(item.unlockDate) ||
      !isString(item.createdAt) ||
      !LETTER_KINDS.has(item.kind as string)
    ) {
      return { ok: false, reason: 'Invalid entry found in letters.' };
    }
  }

  // Validate lifeWheelRatings (strictly original 6 Life Wheel areas)
  for (const item of raw.lifeWheelRatings as unknown[]) {
    if (
      !isRecord(item) ||
      !isNonEmptyString(item.id) ||
      !isValidDateKey(item.weekKey) ||
      !isString(item.label) ||
      !isRecord(item.scores) ||
      !isString(item.updatedAt)
    ) {
      return { ok: false, reason: 'Invalid entry found in Life Wheel ratings.' };
    }
    for (const area of LIFE_WHEEL_SET) {
      const score = item.scores[area];
      if (!isFiniteNumber(score) || score < 1 || score > 10) {
        return { ok: false, reason: `Invalid Life Wheel score for "${area}".` };
      }
    }
  }

  // Validate friends
  for (const item of raw.friends as unknown[]) {
    if (
      !isRecord(item) ||
      !isNonEmptyString(item.id) ||
      !isNonEmptyString(item.name) ||
      !isString(item.addedAt) ||
      !isOptionalString(item.lastHighFiveAt) ||
      !isOptionalString(item.lastNudgeAt)
    ) {
      return { ok: false, reason: 'Invalid entry found in friends.' };
    }
  }

  // Validate journalEntries
  for (const item of raw.journalEntries as unknown[]) {
    if (
      !isRecord(item) ||
      !isNonEmptyString(item.id) ||
      !isValidDateKey(item.date) ||
      !isString(item.text) ||
      !JOURNAL_SOURCES.has(item.source as string) ||
      (item.chapterMonth !== undefined && (!isFiniteNumber(item.chapterMonth) || item.chapterMonth < 0 || item.chapterMonth > 11)) ||
      !isString(item.createdAt)
    ) {
      return { ok: false, reason: 'Invalid entry found in journal entries.' };
    }
  }

  // Validate insights
  for (const item of raw.insights as unknown[]) {
    if (
      !isRecord(item) ||
      !isNonEmptyString(item.id) ||
      !isString(item.dateRange) ||
      !isString(item.pattern) ||
      !isString(item.win) ||
      !isString(item.suggestion) ||
      !LANGUAGES.has(item.language as Language) ||
      !isString(item.generatedAt)
    ) {
      return { ok: false, reason: 'Invalid entry found in insights.' };
    }
  }

  // Validate optional goals (required to be valid array if present, or in v2)
  if (raw.goals !== undefined) {
    if (!Array.isArray(raw.goals)) {
      return { ok: false, reason: 'Invalid goals list.' };
    }
    for (const g of raw.goals as unknown[]) {
      if (
        !isRecord(g) ||
        !isNonEmptyString(g.id) ||
        !isNonEmptyString(g.title) ||
        !isString(g.why) ||
        !isString(g.icon) ||
        !LIFE_AREA_SET.has(g.lifeArea as LifeArea) ||
        !isFiniteNumber(g.year) ||
        !Number.isInteger(g.year) ||
        !isValidDateKey(g.deadline) ||
        !GOAL_MODES.has(g.mode as string) ||
        !Array.isArray(g.milestones) ||
        !Array.isArray(g.linkedHabitIds) ||
        !GOAL_STATUSES.has(g.status as string) ||
        !Array.isArray(g.history) ||
        !isString(g.createdAt) ||
        !isOptionalString(g.completedAt)
      ) {
        return { ok: false, reason: 'Invalid entry found in goals.' };
      }
      for (const ms of g.milestones as unknown[]) {
        if (
          !isRecord(ms) ||
          !isNonEmptyString(ms.id) ||
          !isString(ms.title) ||
          typeof ms.done !== 'boolean' ||
          !isOptionalString(ms.autoFromLogKey)
        ) {
          return { ok: false, reason: 'Invalid milestone found in goal.' };
        }
      }
      for (const h of g.history as unknown[]) {
        if (
          !isRecord(h) ||
          !isNonEmptyString(h.id) ||
          !isValidDateKey(h.date) ||
          !isString(h.label) ||
          !isString(h.createdAt) ||
          (h.delta !== undefined && !isFiniteNumber(h.delta)) ||
          !isOptionalString(h.autoLogKey)
        ) {
          return { ok: false, reason: 'Invalid history entry found in goal.' };
        }
      }
      for (const hid of g.linkedHabitIds as unknown[]) {
        if (!isNonEmptyString(hid)) {
          return { ok: false, reason: 'Invalid linked habit ID in goal.' };
        }
      }
      if (g.targetValue !== undefined && !isFiniteNumber(g.targetValue)) {
        return { ok: false, reason: 'Invalid targetValue in goal.' };
      }
      if (g.currentValue !== undefined && !isFiniteNumber(g.currentValue)) {
        return { ok: false, reason: 'Invalid currentValue in goal.' };
      }
      if (g.unit !== undefined && !isString(g.unit)) {
        return { ok: false, reason: 'Invalid unit in goal.' };
      }
      if (g.incrementPerHabit !== undefined && !isFiniteNumber(g.incrementPerHabit)) {
        return { ok: false, reason: 'Invalid incrementPerHabit in goal.' };
      }
    }
  } else if (version >= 2) {
    return { ok: false, reason: 'Missing "goals" list in v2 backup.' };
  }

  // Validate optional waterLogs (required if present or v2)
  if (raw.waterLogs !== undefined) {
    if (!isRecord(raw.waterLogs)) {
      return { ok: false, reason: 'Invalid waterLogs object.' };
    }
    for (const [k, v] of Object.entries(raw.waterLogs)) {
      if (!DATE_KEY_RE.test(k) || !isFiniteNumber(v) || v < 0 || v > 8) {
        return { ok: false, reason: 'Invalid entry found in waterLogs.' };
      }
    }
  } else if (version >= 2) {
    return { ok: false, reason: 'Missing "waterLogs" in v2 backup.' };
  }

  // Validate settings
  const s = raw.settings;
  if (
    !isRecord(s) ||
    typeof s.onboarded !== 'boolean' ||
    !LANGUAGES.has(s.language as Language) ||
    !THEME_MODES.has(s.themeMode as ThemeMode) ||
    !isString(s.gardenName) ||
    !GARDEN_THEMES.has(s.gardenTheme as GardenTheme) ||
    typeof s.notificationTime !== 'string' ||
    !TIME_RE.test(s.notificationTime) ||
    !REMINDER_TONES.has(s.reminderTone as ReminderTone) ||
    typeof s.demoSeeded !== 'boolean' ||
    !isRecord(s.chapterReflections) ||
    (s.aiConsentGiven !== undefined && typeof s.aiConsentGiven !== 'boolean') ||
    (s.showWaterTracker !== undefined && typeof s.showWaterTracker !== 'boolean')
  ) {
    return { ok: false, reason: 'Invalid or missing settings in backup.' };
  }

  for (const val of Object.values(s.chapterReflections)) {
    if (typeof val !== 'string') {
      return { ok: false, reason: 'Invalid chapter reflections in backup.' };
    }
  }

  // Optional pendingNotes validation
  const pendingNotes: Record<string, string> = {};
  if (raw.pendingNotes !== undefined) {
    if (!isRecord(raw.pendingNotes)) {
      return { ok: false, reason: 'Invalid pendingNotes in backup.' };
    }
    for (const [k, v] of Object.entries(raw.pendingNotes)) {
      if (typeof v !== 'string') {
        return { ok: false, reason: 'Invalid entry in pendingNotes.' };
      }
      pendingNotes[k] = v;
    }
  }

  // Normalize old v1 or partially populated backups cleanly to v2
  const candidate: AarambhState = {
    version,
    identities: raw.identities as AarambhState['identities'],
    actions: raw.actions as AarambhState['actions'],
    logs: raw.logs as AarambhState['logs'],
    checkins: raw.checkins as AarambhState['checkins'],
    comebacks: raw.comebacks as AarambhState['comebacks'],
    letters: raw.letters as AarambhState['letters'],
    lifeWheelRatings: raw.lifeWheelRatings as AarambhState['lifeWheelRatings'],
    friends: raw.friends as AarambhState['friends'],
    journalEntries: raw.journalEntries as AarambhState['journalEntries'],
    insights: raw.insights as AarambhState['insights'],
    settings: s as unknown as AarambhState['settings'],
    pendingNotes,
    goals: Array.isArray(raw.goals) ? (raw.goals as AarambhState['goals']) : [],
    waterLogs: isRecord(raw.waterLogs) ? (raw.waterLogs as Record<string, number>) : {},
  };

  const migrated = migrateState(candidate);

  return {
    ok: true,
    state: migrated.state,
    migratedFrom: migrated.migrated ? migrated.fromVersion : undefined,
  };
}
