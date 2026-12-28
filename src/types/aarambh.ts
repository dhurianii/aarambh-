export type Language = 'en' | 'hi';
export type ThemeMode = 'light' | 'dark';
export type GardenTheme = 'zen' | 'tropical' | 'desert' | 'himalayan';
export type LifeArea = 'health' | 'money' | 'career' | 'relationships' | 'learning' | 'joy';
export type ActionVersion = 'full' | 'mini';
export type ReminderTone = 'gentle' | 'playful' | 'poetic';

export interface Identity {
  id: string;
  statement: string;
  lifeArea: LifeArea;
  createdAt: string;
  plantVariant: number; // 0, 1, 2
}

export interface ActionItem {
  id: string;
  identityId: string;
  fullVersion: string;
  miniVersion: string;
  createdAt: string;
}

export interface ActionLog {
  id: string;
  date: string; // YYYY-MM-DD
  actionId: string;
  version: ActionVersion;
  points: number;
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
  scores: Record<LifeArea, number>; // 1..10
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
}

export interface AarambhState {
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
}

export type MainTab = 'today' | 'garden' | 'journey' | 'reflect' | 'more';
export type SubSheet = null | 'lifewheel' | 'pact' | 'vault' | 'settings';
