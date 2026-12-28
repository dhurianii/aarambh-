import type {
  AarambhState,
  ActionItem,
  FlowerType,
  Identity,
  LifeArea,
} from '../types/aarambh';
import { CURRENT_DATA_VERSION, FLOWER_TYPES } from '../types/aarambh';
import { LIFE_AREA_LABELS } from './i18n';

export const DEFAULT_ICON_BY_AREA: Record<LifeArea, string> = {
  health: 'heart-pulse',
  mind: 'brain',
  career: 'briefcase',
  relationships: 'users',
  learning: 'book-open',
  money: 'wallet',
  home: 'home',
  joy: 'sun',
};

export function pickFlowerForIndex(index: number): FlowerType {
  return FLOWER_TYPES[index % FLOWER_TYPES.length];
}

export function normalizeActionItem(
  action: ActionItem,
  identities: Identity[],
  index: number
): ActionItem {
  const identity = identities.find((i) => i.id === action.identityId);
  const lifeArea: LifeArea =
    action.lifeArea && action.lifeArea in LIFE_AREA_LABELS
      ? action.lifeArea
      : identity?.lifeArea && identity.lifeArea in LIFE_AREA_LABELS
        ? identity.lifeArea
        : 'health';

  return {
    ...action,
    name: action.name && action.name.trim() ? action.name.trim() : action.fullVersion,
    lifeArea,
    icon: action.icon || DEFAULT_ICON_BY_AREA[lifeArea],
    flowerType:
      action.flowerType && FLOWER_TYPES.includes(action.flowerType)
        ? action.flowerType
        : pickFlowerForIndex(index),
    timerMinutes:
      action.timerMinutes === 5 ||
      action.timerMinutes === 15 ||
      action.timerMinutes === 25 ||
      action.timerMinutes === 45
        ? action.timerMinutes
        : null,
    archived: Boolean(action.archived),
  };
}

export interface MigrationResult {
  state: AarambhState;
  migrated: boolean;
  fromVersion: number;
}

/**
 * Pure, lossless migration from v1 (unversioned) to CURRENT_DATA_VERSION (v2).
 * Old habits inherit their linked identity's lifeArea, icon, unique flower, timer=null, archived=false.
 */
export function migrateState(raw: AarambhState): MigrationResult {
  const rawVersion = typeof raw.version === 'number' && Number.isInteger(raw.version) ? raw.version : 1;
  const identities = raw.identities || [];

  const needsActionMigration = (raw.actions || []).some(
    (a) =>
      !a.lifeArea ||
      !a.icon ||
      !a.flowerType ||
      typeof a.archived !== 'boolean'
  );

  const migrated =
    rawVersion < CURRENT_DATA_VERSION ||
    !Array.isArray(raw.goals) ||
    !raw.waterLogs ||
    needsActionMigration;

  const actions = (raw.actions || []).map((a, idx) => normalizeActionItem(a, identities, idx));

  const nextState: AarambhState = {
    ...raw,
    version: CURRENT_DATA_VERSION,
    identities,
    actions,
    logs: raw.logs || [],
    checkins: raw.checkins || [],
    comebacks: raw.comebacks || [],
    letters: raw.letters || [],
    lifeWheelRatings: raw.lifeWheelRatings || [],
    friends: raw.friends || [],
    journalEntries: raw.journalEntries || [],
    insights: raw.insights || [],
    pendingNotes: raw.pendingNotes && typeof raw.pendingNotes === 'object' ? raw.pendingNotes : {},
    goals: Array.isArray(raw.goals) ? raw.goals : [],
    waterLogs: raw.waterLogs && typeof raw.waterLogs === 'object' ? raw.waterLogs : {},
    settings: {
      ...raw.settings,
      chapterReflections: raw.settings?.chapterReflections || {},
      aiConsentGiven: Boolean(raw.settings?.aiConsentGiven),
      showWaterTracker: Boolean(raw.settings?.showWaterTracker),
    },
  };

  return {
    state: nextState,
    migrated,
    fromVersion: rawVersion,
  };
}

/**
 * Safely snapshots raw localStorage data before applying any version migration.
 * Never overwrites an existing backup for the same source version.
 */
export function backupRawBeforeMigration(rawJson: string, fromVersion: number): string {
  const backupKey = `aarambh_state_backup_v${fromVersion}`;
  try {
    if (!localStorage.getItem(backupKey)) {
      localStorage.setItem(backupKey, rawJson);
    }
    localStorage.setItem('aarambh_state_backup_latest', rawJson);
  } catch {
    // Ignore storage quota issues so migration can still proceed in memory
  }
  return backupKey;
}
