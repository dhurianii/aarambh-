export type Language = 'en' | 'hi';
export type ThemeMode = 'light' | 'dark';
export type GardenTheme = 'zen' | 'tropical' | 'desert' | 'himalayan';
export type LifeWheelArea = 'health' | 'money' | 'career' | 'relationships' | 'learning' | 'joy';
export type LifeArea = LifeWheelArea | 'mind' | 'home';
export type ActionVersion = 'full' | 'mini';
export type ReminderTone = 'gentle' | 'playful' | 'poetic';
export type FlowerType =
  | 'lotus'
  | 'lavender'
  | 'marigold'
  | 'daisy'
  | 'camellia'
  | 'sunflower'
  | 'hibiscus'
  | 'jasmine';

export const CURRENT_DATA_VERSION = 2;

export const LIFE_WHEEL_AREAS: LifeWheelArea[] = [
  'health',
  'money',
  'career',
  'relationships',
  'learning',
  'joy',
];

export const ALL_LIFE_AREAS: LifeArea[] = [
  'health',
  'mind',
  'career',
  'relationships',
  'learning',
  'money',
  'home',
  'joy',
];

export const FLOWER_TYPES: FlowerType[] = [
  'lotus',
  'lavender',
  'marigold',
  'daisy',
  'camellia',
  'sunflower',
  'hibiscus',
  'jasmine',
];

export interface Identity {
  id: string;
  statement: string;
  lifeArea: LifeArea;
  createdAt: string;
  plantVariant: number; // 0, 1, 2
}

/**
 * A "habit" is represented by ActionItem (full & mini versions), linked to an Identity.
 */
export interface ActionItem {
  id: string;
  identityId: string;
  name?: string;
  fullVersion: string;
  miniVersion: string;
  createdAt: string;
  // Added in data version 2 (populated by migration)
  lifeArea?: LifeArea;
  icon?: string;
  flowerType?: FlowerType;
  timerMinutes?: number | null; // 5 | 15 | 25 | 45 | null
  archived?: boolean;
}

export interface ActionLog {
  id: string;
  date: string; // YYYY-MM-DD
  actionId: string;
  version: ActionVersion;
  points: number;
  timerBonus?: number; // +5 once per habit per day when full timer completes
  note?: string;
  createdAt: string;
}

export interface DailyCheckin {
  date: string; // YYYY-MM-DD
  mood: number; // 1..5
  sleep: number; // 1..5
  energy: number; // 1..5
  updatedAt: string;
}

export interface ComebackRecord {
  id: string;
  date: string; // YYYY-MM-DD
  missedDays: number;
  bonusPoints: number;
}

export interface Letter {
  id: string;
  title: string;
  content: string;
  unlockDate: string; // YYYY-MM-DD
  createdAt: string;
  kind: 'future-self' | 'time-capsule';
}

export interface LifeWheelRating {
  id: string;
  weekKey: string; // YYYY-MM-DD (Monday of that week)
  label: string; // e.g., "Dec 21"
  scores: Record<LifeWheelArea, number>; // 1..10 (keeps original 6 areas)
  updatedAt: string;
}

export interface Friend {
  id: string;
  name: string;
  addedAt: string;
  lastHighFiveAt?: string;
  lastNudgeAt?: string;
}

export interface JournalEntry {
  id: string;
  date: string; // YYYY-MM-DD
  text: string;
  source: 'voice' | 'text' | 'chapter';
  chapterMonth?: number; // 0..11
  createdAt: string;
}

export interface WeeklyInsight {
  id: string;
  dateRange: string;
  pattern: string;
  win: string;
  suggestion: string;
  language: Language;
  generatedAt: string;
}

export interface GoalMilestone {
  id: string;
  title: string;
  done: boolean;
  autoFromLogKey?: string; // `${date}::${actionId}` if auto-checked by a linked habit
}

export interface GoalHistoryEntry {
  id: string;
  date: string; // YYYY-MM-DD
  delta?: number;
  label: string;
  autoLogKey?: string; // `${date}::${actionId}` for reversible auto-counting
  createdAt: string;
}

export interface Goal {
  id: string;
  title: string;
  why: string;
  icon: string;
  lifeArea: LifeArea;
  year: number;
  deadline: string; // YYYY-MM-DD
  mode: 'milestones' | 'target';
  milestones: GoalMilestone[];
  targetValue?: number;
  currentValue?: number;
  unit?: string;
  incrementPerHabit?: number;
  linkedHabitIds: string[];
  status: 'active' | 'completed' | 'archived';
  history: GoalHistoryEntry[];
  createdAt: string;
  completedAt?: string;
}

export interface AppSettings {
  onboarded: boolean;
  language: Language;
  themeMode: ThemeMode;
  gardenName: string;
  gardenTheme: GardenTheme;
  notificationTime: string; // HH:mm
  reminderTone: ReminderTone;
  demoSeeded: boolean;
  chapterReflections: Record<string, string>; // key: "YYYY-MM"
  aiConsentGiven?: boolean;
  showWaterTracker?: boolean;
}

export interface AarambhState {
  version?: number; // CURRENT_DATA_VERSION = 2 (optional for reading legacy v1)
  identities: Identity[];
  actions: ActionItem[];
  logs: ActionLog[];
  checkins: DailyCheckin[];
  comebacks: ComebackRecord[];
  letters: Letter[];
  lifeWheelRatings: LifeWheelRating[];
  friends: Friend[];
  journalEntries: JournalEntry[];
  insights: WeeklyInsight[];
  settings: AppSettings;
  pendingNotes?: Record<string, string>; // key: "YYYY-MM-DD::actionId"
  goals?: Goal[];
  waterLogs?: Record<string, number>; // key: "YYYY-MM-DD" -> 0..8
}

export type MainTab = 'today' | 'goals' | 'garden' | 'journey' | 'reflect' | 'more';
export type SubSheet = null | 'lifewheel' | 'pact' | 'vault' | 'settings';
