import type { AarambhState, ActionLog, DailyCheckin } from '../types/aarambh';
import { CURRENT_DATA_VERSION } from '../types/aarambh';
import { addDays, getWeekStartKey, toDateKey } from './dates';

export function createEmptyState(): AarambhState {
  return {
    version: CURRENT_DATA_VERSION,
    identities: [],
    actions: [],
    logs: [],
    checkins: [],
    comebacks: [],
    letters: [],
    lifeWheelRatings: [],
    friends: [],
    journalEntries: [],
    insights: [],
    pendingNotes: {},
    goals: [],
    waterLogs: {},
    settings: {
      onboarded: false,
      language: 'en',
      themeMode: 'light',
      gardenName: 'Quiet Grove',
      gardenTheme: 'zen',
      notificationTime: '08:30',
      reminderTone: 'gentle',
      demoSeeded: false,
      chapterReflections: {},
      aiConsentGiven: false,
      showWaterTracker: false,
    },
  };
}

export function createDemoState(currentSettings?: Partial<AarambhState['settings']>): AarambhState {
  const today = toDateKey();
  const identities = [
    {
      id: 'id_runner',
      statement: 'I am a gentle runner',
      lifeArea: 'health' as const,
      createdAt: addDays(today, -36),
      plantVariant: 0,
    },
    {
      id: 'id_calm',
      statement: 'I am a calm, present person',
      lifeArea: 'mind' as const,
      createdAt: addDays(today, -36),
      plantVariant: 1,
    },
    {
      id: 'id_reader',
      statement: 'I am a curious reader',
      lifeArea: 'learning' as const,
      createdAt: addDays(today, -36),
      plantVariant: 2,
    },
  ];

  const actions = [
    {
      id: 'act_run',
      identityId: 'id_runner',
      name: 'Morning Run',
      fullVersion: '30 min morning run outdoors',
      miniVersion: '5 min slow walk around the block',
      lifeArea: 'health' as const,
      icon: 'heart-pulse',
      flowerType: 'lotus' as const,
      timerMinutes: 25,
      archived: false,
      createdAt: addDays(today, -36),
    },
    {
      id: 'act_breathe',
      identityId: 'id_calm',
      name: 'Quiet Breathing',
      fullVersion: '10 min quiet breathing before phone',
      miniVersion: '3 slow breaths by the window',
      lifeArea: 'mind' as const,
      icon: 'brain',
      flowerType: 'lavender' as const,
      timerMinutes: 5,
      archived: false,
      createdAt: addDays(today, -36),
    },
    {
      id: 'act_read',
      identityId: 'id_reader',
      name: 'Evening Reading',
      fullVersion: 'Read 15 pages before sleep',
      miniVersion: 'Read 1 honest page with tea',
      lifeArea: 'learning' as const,
      icon: 'book-open',
      flowerType: 'marigold' as const,
      timerMinutes: 15,
      archived: false,
      createdAt: addDays(today, -36),
    },
    {
      id: 'act_stretch',
      identityId: 'id_runner',
      name: 'Evening Stretch',
      fullVersion: '12 min evening stretch session',
      miniVersion: '2 shoulder rolls after work',
      lifeArea: 'health' as const,
      icon: 'heart-pulse',
      flowerType: 'daisy' as const,
      timerMinutes: null,
      archived: false,
      createdAt: addDays(today, -30),
    },
  ];

  // Intentional gap 3-4 days ago so the user can experience the Comeback banner right away!
  const activeOffsets = [
    -31, -30, -29, -27, -26, -24, -23, -22, -21, -18, -17, -16, -15, -13, -12, -11, -10, -9, -7, -6,
    -5, -4,
  ];
  const sampleNotes: Record<number, string> = {
    [-30]: 'Woke up sluggish, still walked five minutes under crisp trees.',
    [-26]: 'Best run in weeks. Left the headphones at home and heard birds.',
    [-21]: 'Three quiet breaths stopped me from spiraling during a busy afternoon.',
    [-16]: 'Read two pages before drifting off. Felt gentle and enough.',
    [-10]: 'Came back after a tired weekend — felt surprisingly lighter.',
    [-5]: 'Evening air felt so calm. Glad I chose the mini stretch.',
  };

  const logs: ActionLog[] = [];
  activeOffsets.forEach((offset, idx) => {
    const d = addDays(today, offset);
    const isFull = idx % 3 !== 0;
    logs.push({
      id: `log_run_${Math.abs(offset)}`,
      date: d,
      actionId: 'act_run',
      version: isFull ? 'full' : 'mini',
      points: isFull ? 10 : 7,
      note: sampleNotes[offset],
      createdAt: `${d}T07:30:00.000Z`,
    });
    if (idx % 2 === 0) {
      logs.push({
        id: `log_br_${Math.abs(offset)}`,
        date: d,
        actionId: 'act_breathe',
        version: idx % 4 === 0 ? 'full' : 'mini',
        points: idx % 4 === 0 ? 10 : 7,
        createdAt: `${d}T08:10:00.000Z`,
      });
    }
    if (idx % 3 === 1) {
      logs.push({
        id: `log_rd_${Math.abs(offset)}`,
        date: d,
        actionId: 'act_read',
        version: 'full',
        points: 10,
        createdAt: `${d}T21:15:00.000Z`,
      });
    }
  });

  const checkins: DailyCheckin[] = activeOffsets.slice(-12).map((offset, idx) => {
    const d = addDays(today, offset);
    return {
      date: d,
      mood: [3, 4, 4, 3, 5, 4, 3, 4, 5, 4, 3, 4][idx % 12],
      sleep: [3, 3, 4, 2, 4, 4, 3, 4, 4, 3, 3, 4][idx % 12],
      energy: [2, 3, 4, 2, 4, 4, 3, 3, 5, 4, 2, 3][idx % 12],
      updatedAt: `${d}T08:00:00.000Z`,
    };
  });

  const comebacks = [
    {
      id: 'cb_1',
      date: addDays(today, -18),
      missedDays: 2,
      bonusPoints: 15,
    },
    {
      id: 'cb_2',
      date: addDays(today, -13),
      missedDays: 1,
      bonusPoints: 0,
    },
  ];

  const weekStart = getWeekStartKey();
  const lifeWheelRatings = [
    {
      id: 'lw_3',
      weekKey: addDays(weekStart, -21),
      label: '3 wks ago',
      scores: { health: 5, money: 5, career: 7, relationships: 6, learning: 5, joy: 4 },
      updatedAt: addDays(weekStart, -21),
    },
    {
      id: 'lw_2',
      weekKey: addDays(weekStart, -14),
      label: '2 wks ago',
      scores: { health: 6, money: 5, career: 7, relationships: 6, learning: 6, joy: 5 },
      updatedAt: addDays(weekStart, -14),
    },
    {
      id: 'lw_1',
      weekKey: addDays(weekStart, -7),
      label: 'Last week',
      scores: { health: 7, money: 6, career: 7, relationships: 7, learning: 7, joy: 6 },
      updatedAt: addDays(weekStart, -7),
    },
    {
      id: 'lw_0',
      weekKey: weekStart,
      label: 'This week',
      scores: { health: 8, money: 6, career: 8, relationships: 7, learning: 8, joy: 7 },
      updatedAt: today,
    },
  ];

  return {
    version: CURRENT_DATA_VERSION,
    identities,
    actions,
    logs,
    checkins,
    comebacks,
    letters: [
      {
        id: 'ltr_future',
        title: 'Letter to Future Me',
        content:
          'Dear future me, I hope you remember that consistency was never about perfection. It was about returning softly after noisy weeks, drinking warm tea by the window, and honoring the small version of yourself when energy ran low. I am proud of you for staying kind.',
        unlockDate: '2027-12-31',
        createdAt: addDays(today, -36),
        kind: 'future-self',
      },
      {
        id: 'ltr_cap_locked',
        title: 'Mid-Year Check-in Capsule',
        content:
          'Pause and check whether your morning runs still bring you joy, or if another rhythm feels truer now. Adjust freely — nothing here is carved in stone.',
        unlockDate: addDays(today, 90),
        createdAt: addDays(today, -12),
        kind: 'time-capsule',
      },
      {
        id: 'ltr_cap_open',
        title: 'First Month Note',
        content:
          'Just a tiny note from your earlier self: you did not need a huge overhaul. Five calm minutes changed the tone of the entire morning.',
        unlockDate: addDays(today, -2),
        createdAt: addDays(today, -30),
        kind: 'time-capsule',
      },
    ],
    lifeWheelRatings,
    friends: [
      {
        id: 'fr_1',
        name: 'Aanya',
        addedAt: addDays(today, -25),
      },
      {
        id: 'fr_2',
        name: 'Kabir',
        addedAt: addDays(today, -14),
      },
    ],
    journalEntries: [
      {
        id: 'jr_1',
        date: addDays(today, -5),
        text: 'A low-energy week, yet taking the mini walk every few days kept my head surprisingly clear.',
        source: 'voice',
        createdAt: `${addDays(today, -5)}T20:10:00.000Z`,
      },
      {
        id: 'jr_2',
        date: addDays(today, -12),
        text: 'Notice how much kinder mornings feel when I keep my phone outside the bedroom.',
        source: 'text',
        createdAt: `${addDays(today, -12)}T07:55:00.000Z`,
      },
    ],
    insights: [],
    pendingNotes: {},
    goals: [],
    waterLogs: {
      [addDays(today, -1)]: 6,
      [today]: 2,
    },
    settings: {
      onboarded: true,
      language: currentSettings?.language ?? 'en',
      themeMode: currentSettings?.themeMode ?? 'light',
      gardenName: currentSettings?.gardenName ?? 'Morning Terracotta',
      gardenTheme: currentSettings?.gardenTheme ?? 'zen',
      notificationTime: currentSettings?.notificationTime ?? '08:30',
      reminderTone: currentSettings?.reminderTone ?? 'gentle',
      demoSeeded: true,
      chapterReflections: {
        [`${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}`]:
          'Slowing down helped me actually come back instead of starting over from guilt.',
      },
      aiConsentGiven: currentSettings?.aiConsentGiven ?? false,
      showWaterTracker: currentSettings?.showWaterTracker ?? true,
    },
  };
}
