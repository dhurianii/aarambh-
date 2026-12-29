import { useCallback, useEffect, useState } from 'react';
import type {
  AarambhState,
  ActionItem,
  ActionVersion,
  AppSettings,
  GardenTheme,
  Identity,
  LifeArea,
  PlanCategory,
  WeeklyInsight,
} from '../types/aarambh';
import { formatShortDate, getWeekStartKey, makeId, toDateKey } from '../utils/dates';
import { COMEBACK_BONUS, getMissedDaysBeforeToday, pointsForVersion } from '../utils/scoring';
import { createDemoState, createEmptyState } from '../utils/seedData';

const STORAGE_KEY = 'aarambh_state_v1';

export interface ToastMessage {
  id: string;
  text: string;
  tone?: 'sage' | 'peach' | 'dusk';
}

function loadInitialState(): AarambhState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createEmptyState();
    const parsed = JSON.parse(raw) as Partial<AarambhState>;
    const empty = createEmptyState();
    return {
      ...empty,
      ...parsed,
      settings: {
        ...empty.settings,
        ...(parsed.settings || {}),
        chapterReflections: parsed.settings?.chapterReflections || {},
      },
    };
  } catch {
    return createEmptyState();
  }
}

export function triggerHaptic(pattern: number | number[] = 18) {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(pattern);
    }
  } catch {
    // Haptics unsupported
  }
}

export function useAarambhStore() {
  const [state, setState] = useState<AarambhState>(loadInitialState);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const pushToast = useCallback((text: string, tone: ToastMessage['tone'] = 'sage') => {
    const id = makeId('toast');
    setToasts((prev) => [...prev.slice(-2), { id, text, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  // Persist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Storage quota fallback silently ignored
    }
  }, [state]);

  // Sync Tailwind dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (state.settings.themeMode === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.settings.themeMode]);

  const completeOnboarding = useCallback(
    (payload: {
      identities: Identity[];
      actions: ActionItem[];
      letterContent: string;
      gardenName: string;
      gardenTheme: GardenTheme;
    }) => {
      const today = toDateKey();
      setState((prev) => {
        const letters = payload.letterContent.trim()
          ? [
              ...prev.letters,
              {
                id: makeId('ltr'),
                title: 'Letter to Future Me',
                content: payload.letterContent.trim(),
                unlockDate: '2027-12-31',
                createdAt: today,
                kind: 'future-self' as const,
              },
            ]
          : prev.letters;

        return {
          ...prev,
          identities: payload.identities,
          actions: payload.actions,
          letters,
          settings: {
            ...prev.settings,
            onboarded: true,
            gardenName: payload.gardenName.trim() || 'Quiet Grove',
            gardenTheme: payload.gardenTheme,
          },
        };
      });
      triggerHaptic([20, 40, 20]);
    },
    []
  );

  const upsertCheckin = useCallback(
    (mood: number, sleep: number, energy: number, dateKey: string = toDateKey()) => {
      setState((prev) => {
        const filtered = prev.checkins.filter((c) => c.date !== dateKey);
        return {
          ...prev,
          checkins: [
            ...filtered,
            {
              date: dateKey,
              mood,
              sleep,
              energy,
              updatedAt: new Date().toISOString(),
            },
          ],
        };
      });
    },
    []
  );

  const toggleActionLog = useCallback(
    (actionId: string, version: ActionVersion, dateKey: string = toDateKey()) => {
      const existing = state.logs.find((l) => l.date === dateKey && l.actionId === actionId);
      let toastText = '';
      let toastTone: ToastMessage['tone'] = 'sage';

      if (existing) {
        if (existing.version === version) {
          setState((prev) => ({
            ...prev,
            logs: prev.logs.filter((l) => l.id !== existing.id),
          }));
          return;
        }
        const updatedPts = pointsForVersion(version);
        toastText =
          version === 'mini'
            ? `Switched to mini · +${updatedPts} pts`
            : `Switched to full · +${updatedPts} pts`;
        setState((prev) => ({
          ...prev,
          logs: prev.logs.map((l) =>
            l.id === existing.id ? { ...l, version, points: updatedPts } : l
          ),
        }));
      } else {
        const missed = getMissedDaysBeforeToday(state.logs, dateKey);
        const alreadyLoggedToday = state.logs.some((l) => l.date === dateKey);
        const alreadyRecordedComeback = state.comebacks.some((c) => c.date === dateKey);
        const pts = pointsForVersion(version);
        const isComeback = !alreadyLoggedToday && !alreadyRecordedComeback && missed >= 1;
        const bonus = isComeback && missed >= 2 ? COMEBACK_BONUS : 0;

        if (isComeback) {
          toastText =
            bonus > 0
              ? `Welcome back! +${pts} pts + ${bonus} comeback bonus`
              : `Welcome back! Vote counted · +${pts} pts`;
          toastTone = 'peach';
        } else {
          toastText =
            version === 'mini'
              ? `Mini vote counted · +${pts} pts`
              : `Vote counted · +${pts} pts`;
        }

        setState((prev) => ({
          ...prev,
          comebacks: isComeback
            ? [
                ...prev.comebacks,
                {
                  id: makeId('cb'),
                  date: dateKey,
                  missedDays: missed,
                  bonusPoints: bonus,
                },
              ]
            : prev.comebacks,
          logs: [
            ...prev.logs,
            {
              id: makeId('log'),
              date: dateKey,
              actionId,
              version,
              points: pts,
              createdAt: new Date().toISOString(),
            },
          ],
        }));
      }

      if (toastText) {
        triggerHaptic(toastTone === 'peach' ? [25, 35, 25] : 18);
        pushToast(toastText, toastTone);
      }
    },
    [pushToast, state.comebacks, state.logs]
  );

  const saveActionNote = useCallback(
    (actionId: string, note: string, dateKey: string = toDateKey()) => {
      setState((prev) => {
        const existing = prev.logs.find((l) => l.date === dateKey && l.actionId === actionId);
        if (existing) {
          return {
            ...prev,
            logs: prev.logs.map((l) =>
              l.id === existing.id ? { ...l, note: note.trim() } : l
            ),
          };
        }
        // If noting before marking complete, save as a journal entry so nothing is lost
        if (!note.trim()) return prev;
        return {
          ...prev,
          journalEntries: [
            {
              id: makeId('jr'),
              date: dateKey,
              text: note.trim(),
              source: 'text',
              createdAt: new Date().toISOString(),
            },
            ...prev.journalEntries,
          ],
        };
      });
      pushToast(
        state.settings.language === 'hi' ? 'Note save ho gaya' : 'Note saved quietly',
        'dusk'
      );
    },
    [pushToast, state.settings.language]
  );

  const addJournalEntry = useCallback(
    (text: string, source: 'voice' | 'text' = 'text', dateKey: string = toDateKey()) => {
      const cleaned = text.trim();
      if (!cleaned) return;
      setState((prev) => ({
        ...prev,
        journalEntries: [
          {
            id: makeId('jr'),
            date: dateKey,
            text: cleaned,
            source,
            createdAt: new Date().toISOString(),
          },
          ...prev.journalEntries,
        ],
      }));
      triggerHaptic(15);
      pushToast(source === 'voice' ? 'Voice note saved' : 'Saved to journal', 'dusk');
    },
    [pushToast]
  );

  const completeBloom = useCallback(
    (questId: number, dateKey: string = toDateKey()) => {
      let alreadyDone = false;
      setState((prev) => {
        if (prev.blooms.some((b) => b.date === dateKey)) {
          alreadyDone = true;
          return prev;
        }
        return {
          ...prev,
          blooms: [
            ...prev.blooms,
            { id: makeId('bl'), date: dateKey, questId, createdAt: new Date().toISOString() },
          ],
        };
      });
      if (alreadyDone) return;
      triggerHaptic([18, 30, 18]);
      pushToast(
        state.settings.language === 'hi'
          ? 'Chhota quest poora hua · ek phool khila'
          : 'Tiny quest done · a little bloom opened',
        'peach'
      );
    },
    [pushToast, state.settings.language]
  );

  const logCalmSession = useCallback(
    (seconds: number, dateKey: string = toDateKey()) => {
      setState((prev) => ({
        ...prev,
        calmSessions: [
          ...prev.calmSessions,
          {
            id: makeId('cm'),
            date: dateKey,
            seconds,
            createdAt: new Date().toISOString(),
          },
        ],
      }));
      triggerHaptic([22, 35, 22]);
      pushToast(
        state.settings.language === 'hi'
          ? 'Ek minute ki shanti · dil halka hua'
          : 'One calm minute · a little lighter now',
        'dusk'
      );
    },
    [pushToast, state.settings.language]
  );

  const addPlanTask = useCallback(
    (date: string, title: string, time: string | undefined, category: PlanCategory) => {
      const clean = title.trim();
      if (!clean) return;
      setState((prev) => ({
        ...prev,
        planTasks: [
          ...prev.planTasks,
          {
            id: makeId('pt'),
            date,
            title: clean,
            time: time || undefined,
            category,
            done: false,
            createdAt: new Date().toISOString(),
          },
        ],
      }));
      triggerHaptic(14);
    },
    []
  );

  const togglePlanTask = useCallback((taskId: string) => {
    setState((prev) => ({
      ...prev,
      planTasks: prev.planTasks.map((task) =>
        task.id === taskId ? { ...task, done: !task.done } : task
      ),
    }));
    triggerHaptic(16);
  }, []);

  const removePlanTask = useCallback((taskId: string) => {
    setState((prev) => ({
      ...prev,
      planTasks: prev.planTasks.filter((task) => task.id !== taskId),
    }));
  }, []);

  const togglePlanPriority = useCallback(
    (taskId: string) => {
      const target = state.planTasks.find((task) => task.id === taskId);
      if (!target) return;
      if (!target.priority) {
        const usedToday = state.planTasks.filter((t) => t.date === target.date && t.priority).length;
        if (usedToday >= 3) {
          pushToast(
            state.settings.language === 'hi'
              ? 'Ek din mein sirf 3 priorities. Pehle ek hatayein.'
              : 'Only 3 priorities per day. Unstar one first.',
            'peach'
          );
          return;
        }
      }
      setState((prev) => ({
        ...prev,
        planTasks: prev.planTasks.map((task) =>
          task.id === taskId ? { ...task, priority: !task.priority } : task
        ),
      }));
    },
    [pushToast, state.planTasks, state.settings.language]
  );

  const addAction = useCallback((identityId: string, fullVersion: string, miniVersion: string) => {
    setState((prev) => ({
      ...prev,
      actions: [
        ...prev.actions,
        {
          id: makeId('act'),
          identityId,
          fullVersion: fullVersion.trim(),
          miniVersion: miniVersion.trim(),
          createdAt: toDateKey(),
        },
      ],
    }));
  }, []);

  const addLetter = useCallback((title: string, content: string, unlockDate: string) => {
    setState((prev) => ({
      ...prev,
      letters: [
        {
          id: makeId('ltr'),
          title: title.trim() || 'Time Capsule Note',
          content: content.trim(),
          unlockDate,
          createdAt: toDateKey(),
          kind: 'time-capsule',
        },
        ...prev.letters,
      ],
    }));
    triggerHaptic([20, 30, 20]);
    pushToast('Sealed safely until unlock date', 'dusk');
  }, [pushToast]);

  const saveLifeWheelRating = useCallback((scores: Record<LifeArea, number>) => {
    const weekKey = getWeekStartKey();
    setState((prev) => {
      const exists = prev.lifeWheelRatings.find((r) => r.weekKey === weekKey);
      const nextEntry = {
        id: exists?.id || makeId('lw'),
        weekKey,
        label: formatShortDate(weekKey),
        scores,
        updatedAt: new Date().toISOString(),
      };
      const others = prev.lifeWheelRatings.filter((r) => r.weekKey !== weekKey);
      return {
        ...prev,
        lifeWheelRatings: [...others, nextEntry].sort((a, b) => a.weekKey.localeCompare(b.weekKey)),
      };
    });
    triggerHaptic(16);
    pushToast('Life Wheel updated for this week', 'sage');
  }, [pushToast]);

  const addFriend = useCallback(
    (name: string) => {
      const clean = name.trim();
      if (!clean) return;
      setState((prev) => {
        if (prev.friends.length >= 3) return prev;
        return {
          ...prev,
          friends: [
            ...prev.friends,
            { id: makeId('fr'), name: clean, addedAt: toDateKey() },
          ],
        };
      });
      pushToast(`Added ${clean} to your pact`, 'sage');
    },
    [pushToast]
  );

  const removeFriend = useCallback((friendId: string) => {
    setState((prev) => ({
      ...prev,
      friends: prev.friends.filter((f) => f.id !== friendId),
    }));
  }, []);

  const pingFriend = useCallback(
    (friendId: string, kind: 'nudge' | 'highfive') => {
      const friend = state.friends.find((f) => f.id === friendId);
      setState((prev) => ({
        ...prev,
        friends: prev.friends.map((f) =>
          f.id === friendId
            ? {
                ...f,
                lastNudgeAt: kind === 'nudge' ? new Date().toISOString() : f.lastNudgeAt,
                lastHighFiveAt: kind === 'highfive' ? new Date().toISOString() : f.lastHighFiveAt,
              }
            : f
        ),
      }));
      triggerHaptic(18);
      if (friend) {
        pushToast(
          kind === 'nudge'
            ? `Sent a gentle nudge to ${friend.name}`
            : `Sent a warm high-five to ${friend.name}`,
          kind === 'nudge' ? 'dusk' : 'peach'
        );
      }
    },
    [pushToast, state.friends]
  );

  const saveChapterReflection = useCallback((monthKey: string, text: string) => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        chapterReflections: {
          ...prev.settings.chapterReflections,
          [monthKey]: text,
        },
      },
    }));
  }, []);

  const saveInsight = useCallback((insight: WeeklyInsight) => {
    setState((prev) => ({
      ...prev,
      insights: [insight, ...prev.insights.slice(0, 9)],
    }));
  }, []);

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  }, []);

  const seedDemoData = useCallback(() => {
    setState((prev) => createDemoState(prev.settings));
    triggerHaptic([15, 25, 15]);
    pushToast('Demo garden planted for preview', 'sage');
  }, [pushToast]);

  const resetAllData = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setState(createEmptyState());
    pushToast('Fresh start ready', 'dusk');
  }, [pushToast]);

  const importJsonData = useCallback(
    (jsonString: string): boolean => {
      try {
        const parsed = JSON.parse(jsonString) as Partial<AarambhState>;
        if (!Array.isArray(parsed.identities) || !parsed.settings) {
          pushToast('Could not read that backup file', 'peach');
          return false;
        }
        const empty = createEmptyState();
        setState({
          ...empty,
          ...parsed,
          settings: { ...empty.settings, ...parsed.settings },
        });
        pushToast('Backup restored gently', 'sage');
        return true;
      } catch {
        pushToast('Invalid JSON backup file', 'peach');
        return false;
      }
    },
    [pushToast]
  );

  return {
    state,
    toasts,
    pushToast,
    completeOnboarding,
    upsertCheckin,
    toggleActionLog,
    saveActionNote,
    addJournalEntry,
    completeBloom,
    logCalmSession,
    addPlanTask,
    togglePlanTask,
    removePlanTask,
    togglePlanPriority,
    addAction,
    addLetter,
    saveLifeWheelRating,
    addFriend,
    removeFriend,
    pingFriend,
    saveChapterReflection,
    saveInsight,
    updateSettings,
    seedDemoData,
    resetAllData,
    importJsonData,
  };
}
