import type { AarambhState, ActionLog, DailyCheckin, PlanCategory, PlanTask } from '../types/aarambh';
import { addDays, daysBetween, getWeekStartKey, toDateKey } from './dates';

export function createEmptyState(): AarambhState {
  return {
    identities: [],
    actions: [],
    logs: [],
    checkins: [],
    comebacks: [],
    letters: [],
    lifeWheelRatings: [],
    friends: [],
    journalEntries: [],
    blooms: [],
    calmSessions: [],
    planTasks: [],
    insights: [],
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
      lifeArea: 'joy' as const,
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
      fullVersion: '30 min morning run outdoors',
      miniVersion: '5 min slow walk around the block',
      createdAt: addDays(today, -36),
    },
    {
      id: 'act_breathe',
      identityId: 'id_calm',
      fullVersion: '10 min quiet breathing before phone',
      miniVersion: '3 slow breaths by the window',
      createdAt: addDays(today, -36),
    },
    {
      id: 'act_read',
      identityId: 'id_reader',
      fullVersion: 'Read 15 pages before sleep',
      miniVersion: 'Read 1 honest page with tea',
      createdAt: addDays(today, -36),
    },
    {
      id: 'act_stretch',
      identityId: 'id_runner',
      fullVersion: '12 min evening stretch session',
      miniVersion: '2 shoulder rolls after work',
      createdAt: addDays(today, -30),
    },
  ];

  // A gentle mid-month gap, then a soft return yesterday and a live start for today.
  const activeOffsets = [
    -31, -30, -29, -27, -26, -24, -23, -22, -21, -18, -17, -16, -15, -13, -12, -11, -10, -9, -7, -6,
    -5, -1, 0,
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

  // Weekly planner demo tasks for the current week (Monday -> Sunday)
  const plannerWeekStart = getWeekStartKey();
  const todayOffset = Math.max(0, daysBetween(plannerWeekStart, today));
  const planBlueprint: {
    offset: number;
    title: string;
    time?: string;
    category: PlanCategory;
    priority?: boolean;
    leavePending?: boolean;
  }[] = [
    { offset: 0, title: 'Morning walk in the park', time: '07:00', category: 'care', priority: true },
    { offset: 0, title: 'Plan top 3 for the week', time: '09:30', category: 'work' },
    { offset: 0, title: 'Read 10 pages with tea', time: '21:30', category: 'study' },
    { offset: 1, title: 'Stretch for 10 minutes', time: '07:15', category: 'care' },
    { offset: 1, title: 'Deep work block', time: '11:00', category: 'work', priority: true },
    { offset: 1, title: 'Call a friend', time: '18:30', category: 'joy' },
    { offset: 2, title: 'Morning walk in the park', time: '07:00', category: 'care' },
    { offset: 2, title: 'Grocery run', time: '16:00', category: 'home', priority: true, leavePending: true },
    { offset: 2, title: 'Phone away, wind down', time: '22:00', category: 'rest' },
    { offset: 3, title: 'One-minute breathing reset', time: '08:00', category: 'rest' },
    { offset: 3, title: 'Study session', time: '10:00', category: 'study', priority: true },
    { offset: 3, title: 'Cook something nice', time: '19:00', category: 'home' },
    { offset: 4, title: 'Morning walk in the park', time: '07:00', category: 'care', priority: true },
    { offset: 4, title: 'Weekly review', time: '15:00', category: 'work' },
    { offset: 4, title: 'Movie night', time: '20:00', category: 'joy' },
    { offset: 5, title: 'Slow breakfast, no phone', time: '09:00', category: 'rest' },
    { offset: 5, title: 'Clean desk corner', time: '11:30', category: 'home', priority: true },
    { offset: 5, title: 'Doodle or journal', time: '17:00', category: 'joy' },
    { offset: 6, title: 'Plan next week gently', time: '10:00', category: 'work', priority: true },
    { offset: 6, title: 'Family lunch', time: '12:00', category: 'joy' },
    { offset: 6, title: 'Evening walk', time: '18:00', category: 'care' },
  ];
  const planTasks: PlanTask[] = planBlueprint.map((item, idx) => ({
    id: `pt_${idx}`,
    date: addDays(plannerWeekStart, item.offset),
    title: item.title,
    time: item.time,
    category: item.category,
    done: item.offset < todayOffset && !item.leavePending,
    priority: item.priority,
    createdAt: `${addDays(plannerWeekStart, item.offset)}T06:00:00.000Z`,
  }));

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
    blooms: [
      {
        id: 'bl_1',
        date: addDays(today, -2),
        questId: 3,
        createdAt: `${addDays(today, -2)}T09:10:00.000Z`,
      },
      {
        id: 'bl_2',
        date: addDays(today, -1),
        questId: 11,
        createdAt: `${addDays(today, -1)}T19:40:00.000Z`,
      },
    ],
    calmSessions: [
      {
        id: 'cm_1',
        date: addDays(today, -4),
        seconds: 60,
        createdAt: `${addDays(today, -4)}T08:20:00.000Z`,
      },
      {
        id: 'cm_2',
        date: addDays(today, -2),
        seconds: 60,
        createdAt: `${addDays(today, -2)}T22:05:00.000Z`,
      },
    ],
    planTasks,
    insights: [],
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
    },
  };
}
