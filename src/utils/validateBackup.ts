import type {
  AarambhState,
  ActionVersion,
  GardenTheme,
  Language,
  LifeArea,
  ReminderTone,
  ThemeMode,
} from '../types/aarambh';

const LIFE_AREAS = new Set<LifeArea>(['health', 'money', 'career', 'relationships', 'learning', 'joy']);
const GARDEN_THEMES = new Set<GardenTheme>(['zen', 'tropical', 'desert', 'himalayan']);
const LANGUAGES = new Set<Language>(['en', 'hi']);
const THEME_MODES = new Set<ThemeMode>(['light', 'dark']);
const REMINDER_TONES = new Set<ReminderTone>(['gentle', 'playful', 'poetic']);
const ACTION_VERSIONS = new Set<ActionVersion>(['full', 'mini']);
const LETTER_KINDS = new Set(['future-self', 'time-capsule']);
const JOURNAL_SOURCES = new Set(['voice', 'text', 'chapter']);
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
    state.journalEntries.length > 0
  );
}

export type BackupValidationResult =
  | { ok: true; state: AarambhState }
  | { ok: false; reason: string };

export function validateBackup(raw: unknown): BackupValidationResult {
  if (!isRecord(raw)) {
    return { ok: false, reason: 'Backup must be a JSON object.' };
  }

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

  // Validate identities
  for (const item of raw.identities as unknown[]) {
    if (
      !isRecord(item) ||
      !isNonEmptyString(item.id) ||
      !isNonEmptyString(item.statement) ||
      !LIFE_AREAS.has(item.lifeArea as LifeArea) ||
      !isString(item.createdAt) ||
      !isFiniteNumber(item.plantVariant)
    ) {
      return { ok: false, reason: 'Invalid entry found in identities.' };
    }
  }

  // Validate actions
  for (const item of raw.actions as unknown[]) {
    if (
      !isRecord(item) ||
      !isNonEmptyString(item.id) ||
      !isNonEmptyString(item.identityId) ||
      !isNonEmptyString(item.fullVersion) ||
      !isNonEmptyString(item.miniVersion) ||
      !isString(item.createdAt)
    ) {
      return { ok: false, reason: 'Invalid entry found in actions.' };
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

  // Validate lifeWheelRatings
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
    for (const area of LIFE_AREAS) {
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
    (s.aiConsentGiven !== undefined && typeof s.aiConsentGiven !== 'boolean')
  ) {
    return { ok: false, reason: 'Invalid or missing settings in backup.' };
  }

  for (const val of Object.values(s.chapterReflections)) {
    if (typeof val !== 'string') {
      return { ok: false, reason: 'Invalid chapter reflections in backup.' };
    }
  }

  // Optional pendingNotes validation (backwards-compatible with older backups)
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

  return {
    ok: true,
    state: {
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
    },
  };
}
