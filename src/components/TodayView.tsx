import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CalendarDays, Check, ChevronRight, Mic, MicOff, NotebookPen, Sunrise, Users, Lock, BarChart3, Wind, X } from 'lucide-react';
import type { AarambhState, ActionItem, ActionVersion, SubSheet } from '../types/aarambh';
import { toDateKey } from '../utils/dates';
import { LIFE_AREA_LABELS, STAGE_NAMES, t } from '../utils/i18n';
import {
  getMissedDaysBeforeToday,
  getPlantStage,
  getVotesForIdentity,
} from '../utils/scoring';
import { PlantSVG } from './PlantSVG';
import { TodayHero } from './TodayHero';
import { QuoteCard } from './QuoteCard';
import { DailyBloomCard } from './DailyBloomCard';
import { CalmModal } from './CalmModal';

interface TodayViewProps {
  state: AarambhState;
  onUpsertCheckin: (mood: number, sleep: number, energy: number) => void;
  onToggleAction: (actionId: string, version: ActionVersion) => void;
  onSaveActionNote: (actionId: string, note: string) => void;
  onSaveVoiceNote: (text: string) => void;
  onCompleteBloom: (questId: number) => void;
  onLogCalmSession: (seconds: number) => void;
  onOpenSheet: (sheet: SubSheet) => void;
  onOpenWrapped: () => void;
  onOpenWeek: () => void;
}

const MOOD_FACES = ['😔', '😕', '😌', '🙂', '😊'];
const SLEEP_ICONS = ['😴', '🥱', '😐', '🌙', '✨'];
const ENERGY_ICONS = ['🪫', '🫧', '🌿', '☀️', '🔥'];

export function TodayView({
  state,
  onUpsertCheckin,
  onToggleAction,
  onSaveActionNote,
  onSaveVoiceNote,
  onCompleteBloom,
  onLogCalmSession,
  onOpenSheet,
  onOpenWrapped,
  onOpenWeek,
}: TodayViewProps) {
  const { language } = state.settings;
  const todayKey = toDateKey();
  const todayCheckin = state.checkins.find((c) => c.date === todayKey);

  const [mood, setMood] = useState(todayCheckin?.mood ?? 3);
  const [sleep, setSleep] = useState(todayCheckin?.sleep ?? 3);
  const [energy, setEnergy] = useState(todayCheckin?.energy ?? 3);
  const [glowActionId, setGlowActionId] = useState<string | null>(null);
  const [growthPeek, setGrowthPeek] = useState<{ identityStatement: string; stage: number } | null>(null);
  const [noteModalAction, setNoteModalAction] = useState<ActionItem | null>(null);
  const [noteDraft, setNoteDraft] = useState('');
  const [calmOpen, setCalmOpen] = useState(false);

  // Voice note state
  const [voiceOpen, setVoiceOpen] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [voiceSeconds, setVoiceSeconds] = useState(0);
  const [speechSupported, setSpeechSupported] = useState(true);
  const recognitionRef = useRef<{ stop: () => void } | null>(null);
  const longPressTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (todayCheckin) {
      setMood(todayCheckin.mood);
      setSleep(todayCheckin.sleep);
      setEnergy(todayCheckin.energy);
    }
  }, [todayCheckin]);

  useEffect(() => {
    if (!isRecording) return;
    const timer = window.setInterval(() => {
      setVoiceSeconds((s) => {
        if (s >= 29) {
          stopRecording();
          return 30;
        }
        return s + 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isRecording]);

  const missedBeforeToday = getMissedDaysBeforeToday(state.logs, todayKey);
  const bloomDone = state.blooms.some((b) => b.date === todayKey);
  const bloomTotal = new Set(state.blooms.map((b) => b.date)).size;
  const todayPlanTasks = state.planTasks.filter((task) => task.date === todayKey);
  const todayPlanDone = todayPlanTasks.filter((task) => task.done).length;
  const nextPlanTask = todayPlanTasks
    .filter((task) => !task.done)
    .sort((a, b) => (a.time || '99:99').localeCompare(b.time || '99:99'))[0];
  const alreadyCompletedToday = state.logs.some((l) => l.date === todayKey);
  const showComebackBanner = missedBeforeToday >= 1 && !alreadyCompletedToday;
  const isLowEnergy = energy <= 2;

  const updateCheckinMetric = (key: 'mood' | 'sleep' | 'energy', val: number) => {
    const nextMood = key === 'mood' ? val : mood;
    const nextSleep = key === 'sleep' ? val : sleep;
    const nextEnergy = key === 'energy' ? val : energy;
    setMood(nextMood);
    setSleep(nextSleep);
    setEnergy(nextEnergy);
    onUpsertCheckin(nextMood, nextSleep, nextEnergy);
  };

  const handleCompleteTap = (action: ActionItem, version: ActionVersion) => {
    const wasDone = state.logs.some(
      (l) => l.date === todayKey && l.actionId === action.id && l.version === version
    );
    onToggleAction(action.id, version);
    if (!wasDone) {
      setGlowActionId(action.id);
      window.setTimeout(() => setGlowActionId(null), 900);

      const identity = state.identities.find((i) => i.id === action.identityId);
      if (identity) {
        const nextVotes = getVotesForIdentity(identity.id, state.actions, state.logs) + 1;
        setGrowthPeek({
          identityStatement: identity.statement,
          stage: getPlantStage(nextVotes),
        });
        window.setTimeout(() => setGrowthPeek(null), 2200);
      }
    }
  };

  const openNoteEditor = (action: ActionItem) => {
    const existing = state.logs.find((l) => l.date === todayKey && l.actionId === action.id);
    setNoteDraft(existing?.note || '');
    setNoteModalAction(action);
  };

  const startLongPress = (action: ActionItem) => {
    if (longPressTimerRef.current) window.clearTimeout(longPressTimerRef.current);
    longPressTimerRef.current = window.setTimeout(() => {
      openNoteEditor(action);
    }, 520);
  };

  const cancelLongPress = () => {
    if (longPressTimerRef.current) {
      window.clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
  };

  const startRecording = () => {
    const win = window as unknown as {
      SpeechRecognition?: new () => {
        continuous: boolean;
        interimResults: boolean;
        lang: string;
        onresult: (event: { results: ArrayLike<{ 0: { transcript: string } }> }) => void;
        onerror: () => void;
        onend: () => void;
        start: () => void;
        stop: () => void;
      };
      webkitSpeechRecognition?: new () => {
        continuous: boolean;
        interimResults: boolean;
        lang: string;
        onresult: (event: { results: ArrayLike<{ 0: { transcript: string } }> }) => void;
        onerror: () => void;
        onend: () => void;
        start: () => void;
        stop: () => void;
      };
    };

    const SR = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SR) {
      setSpeechSupported(false);
      return;
    }

    try {
      const rec = new SR();
      rec.continuous = true;
      rec.interimResults = true;
      rec.lang = language === 'hi' ? 'en-IN' : 'en-US';
      rec.onresult = (event) => {
        let combined = '';
        for (let i = 0; i < event.results.length; i++) {
          combined += event.results[i][0].transcript + ' ';
        }
        setTranscript(combined.trim());
      };
      rec.onerror = () => {
        setIsRecording(false);
      };
      rec.onend = () => {
        setIsRecording(false);
      };
      recognitionRef.current = rec;
      setVoiceSeconds(0);
      setIsRecording(true);
      rec.start();
    } catch {
      setSpeechSupported(false);
      setIsRecording(false);
    }
  };

  const stopRecording = () => {
    recognitionRef.current?.stop();
    setIsRecording(false);
  };

  return (
    <div className="space-y-5 pb-6">
      {/* Living dashboard hero: ring, streak, points, weekly rhythm */}
      <TodayHero state={state} />

      {/* Comeback Banner */}
      <AnimatePresence>
        {showComebackBanner && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="rounded-3xl p-4 bg-gradient-to-br from-[#f8e3d6] to-[#efe3f2] dark:from-[#3d2e42] dark:to-[#2b2d4d] border border-[#e9b9a3]/45 dark:border-[#e9b9a3]/25"
          >
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-2xl bg-white/75 dark:bg-white/10 flex items-center justify-center shrink-0">
                <Sunrise className="w-5 h-5 text-[#a96b4d] dark:text-[#f0c5aa]" />
              </div>
              <div>
                <p className="font-display text-base text-[#24302a] dark:text-[#f2f0fa]">
                  {t(
                    language,
                    'Welcome back. Comebacks count double today.',
                    'Wapas swagat hai. Aaj comeback double count hoga.'
                  )}
                </p>
                <p className="text-xs text-[#59675f] dark:text-[#c7c9e2] mt-1">
                  {missedBeforeToday >= 2
                    ? t(
                        language,
                        `Complete any action today for +15 comeback bonus points.`,
                        `Aaj koi bhi ek step complete karein aur paayein +15 comeback bonus.`
                      )
                    : t(
                        language,
                        'Pausing never breaks anything. Your plants waited softly.',
                        'Rukna kuch nahi todta. Aapke paudhe shanti se intezaar kar rahe the.'
                      )}
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* One line for today */}
      <QuoteCard language={language} dateKey={todayKey} />

      {/* Daily tiny quest */}
      <DailyBloomCard
        language={language}
        todayKey={todayKey}
        done={bloomDone}
        totalDone={bloomTotal}
        onComplete={onCompleteBloom}
      />

      {/* 10-second Energy Check-in */}
      <section className="glass-panel rounded-3xl p-4 space-y-3.5">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-base text-[#24302a] dark:text-[#f2f0fa]">
            {t(language, '10-second check-in', '10-second check-in')}
          </h2>
          <span className="text-xs text-[#7b8880] dark:text-[#888eae] tabular-nums">
            {todayCheckin ? t(language, 'Saved today', 'Aaj save hai') : t(language, 'Tap to log', 'Tap karein')}
          </span>
        </div>

        {(
          [
            { key: 'mood' as const, label: t(language, 'Mood', 'Mood'), value: mood, icons: MOOD_FACES },
            { key: 'sleep' as const, label: t(language, 'Sleep', 'Neend'), value: sleep, icons: SLEEP_ICONS },
            { key: 'energy' as const, label: t(language, 'Energy', 'Energy'), value: energy, icons: ENERGY_ICONS },
          ] as const
        ).map((row) => (
          <div key={row.key} className="space-y-1.5">
            <div className="flex items-center justify-between text-xs text-[#59675f] dark:text-[#b9bdd8]">
              <span>{row.label}</span>
              <span className="tabular-nums font-medium">{row.value}/5</span>
            </div>
            <div className="grid grid-cols-5 gap-1.5">
              {[1, 2, 3, 4, 5].map((lvl) => {
                const active = row.value === lvl;
                return (
                  <button
                    key={lvl}
                    onClick={() => updateCheckinMetric(row.key, lvl)}
                    aria-label={`${row.label} ${lvl} of 5`}
                    className={`min-h-[44px] rounded-2xl flex items-center justify-center text-lg transition-all ${
                      active
                        ? 'bg-[#e4efe8] dark:bg-[#353e66] ring-1 ring-[#587f68]/45 dark:ring-[#9ecbb0]/50 scale-[1.03]'
                        : 'bg-white/45 dark:bg-white/5 opacity-65 hover:opacity-100'
                    }`}
                  >
                    <span aria-hidden="true">{row.icons[lvl - 1]}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </section>

      {/* Low-energy notice */}
      <AnimatePresence>
        {isLowEnergy && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            className="rounded-2xl px-4 py-3 bg-[#f7ece4] dark:bg-[#2c2542] text-xs text-[#5c483d] dark:text-[#edd6c6] border border-[#e9b9a3]/40 dark:border-[#e9b9a3]/20"
          >
            {t(
              language,
              'Low-energy day? Mini version still counts.',
              'Low-energy din hai? Mini version bhi poora count hota hai.'
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Today's Actions (Votes) */}
      <section className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h2 className="font-display text-lg text-[#24302a] dark:text-[#f2f0fa]">
            {t(language, 'Today’s votes', 'Aaj ke votes')}
          </h2>
          <span className="text-xs text-[#7b8880] dark:text-[#888eae]">
            {t(language, 'Tap to log · Hold for note', 'Tap karein · Hold se note')}
          </span>
        </div>

        {state.actions.length === 0 ? (
          <div className="glass-panel rounded-3xl p-6 text-center space-y-2">
            <div className="flex justify-center">
              <PlantSVG stage={0} theme={state.settings.gardenTheme} size={84} />
            </div>
            <p className="font-display text-base text-[#24302a] dark:text-[#f2f0fa]">
              {t(language, 'Your quiet garden awaits', 'Aapka shant garden taiyaar hai')}
            </p>
            <p className="text-xs text-[#59675f] dark:text-[#b9bdd8]">
              {t(language, 'Load demo data in Settings to preview immediately.', 'Turant dekhne ke liye Settings se demo data load karein.')}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {state.actions.map((action) => {
              const identity = state.identities.find((i) => i.id === action.identityId);
              const log = state.logs.find((l) => l.date === todayKey && l.actionId === action.id);
              const recommendedVersion: ActionVersion = isLowEnergy ? 'mini' : 'full';
              const isCompleted = Boolean(log);
              const isGlowing = glowActionId === action.id;

              return (
                <motion.div
                  key={action.id}
                  layout
                  onPointerDown={() => startLongPress(action)}
                  onPointerUp={cancelLongPress}
                  onPointerLeave={cancelLongPress}
                  className={`glass-panel rounded-3xl p-4 transition-all ${
                    isGlowing ? 'animate-soft-glow' : ''
                  } ${
                    isCompleted
                      ? 'bg-[#e9f2ec]/85 dark:bg-[#22343e]/80 border-[#587f68]/35 dark:border-[#9ecbb0]/35'
                      : ''
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-[#7b8880] dark:text-[#888eae] truncate">
                        {identity?.statement || t(language, 'Identity', 'Identity')}
                        {identity && (
                          <>
                            <span className="mx-1.5" aria-hidden="true">·</span>
                            <span>{LIFE_AREA_LABELS[identity.lifeArea][language]}</span>
                          </>
                        )}
                      </p>
                      <p className="mt-1 text-[15px] font-medium text-[#24302a] dark:text-[#f2f0fa] leading-snug">
                        {recommendedVersion === 'mini' ? action.miniVersion : action.fullVersion}
                      </p>
                      {log?.note && (
                        <p className="mt-1.5 text-xs italic text-[#59675f] dark:text-[#b9bdd8]">
                          “{log.note}”
                        </p>
                      )}
                    </div>

                    <button
                      onClick={() => openNoteEditor(action)}
                      aria-label={t(language, 'Add note', 'Note jodein')}
                      className="min-w-[44px] min-h-[44px] rounded-2xl flex items-center justify-center text-[#7b8880] dark:text-[#888eae] hover:bg-black/5 dark:hover:bg-white/10 shrink-0"
                    >
                      <NotebookPen className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Primary & Mini completion controls (both valid, never shaming) */}
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <button
                      onClick={() => handleCompleteTap(action, 'full')}
                      className={`min-h-[48px] rounded-2xl px-3 text-xs font-medium flex items-center justify-center gap-1.5 transition-all active:scale-[0.98] ${
                        log?.version === 'full'
                          ? 'bg-[#587f68] text-white dark:bg-[#9ecbb0] dark:text-[#14172b]'
                          : !isLowEnergy
                            ? 'bg-[#587f68]/12 dark:bg-[#9ecbb0]/14 text-[#355644] dark:text-[#cbe6d6]'
                            : 'bg-black/4 dark:bg-white/5 text-[#59675f] dark:text-[#b9bdd8]'
                      }`}
                    >
                      {log?.version === 'full' && <Check className="w-3.5 h-3.5" />}
                      <span className="truncate">{t(language, 'Full · 10 pts', 'Full · 10 pts')}</span>
                    </button>

                    <button
                      onClick={() => handleCompleteTap(action, 'mini')}
                      className={`min-h-[48px] rounded-2xl px-3 text-xs font-medium flex items-center justify-center gap-1.5 transition-all active:scale-[0.98] ${
                        log?.version === 'mini'
                          ? 'bg-[#c98e70] text-white dark:bg-[#e9b9a3] dark:text-[#14172b]'
                          : isLowEnergy
                            ? 'bg-[#e9b9a3]/30 dark:bg-[#e9b9a3]/20 text-[#724733] dark:text-[#f4d4c5]'
                            : 'bg-black/4 dark:bg-white/5 text-[#59675f] dark:text-[#b9bdd8]'
                      }`}
                    >
                      {log?.version === 'mini' && <Check className="w-3.5 h-3.5" />}
                      <span className="truncate">{t(language, 'Mini · 7 pts', 'Mini · 7 pts')}</span>
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </section>

      {/* Today's plan shortcut */}
      <button
        onClick={onOpenWeek}
        className="w-full glass-panel rounded-3xl p-4 flex items-center gap-3.5 text-left active:scale-[0.99] transition-transform"
      >
        <div className="w-11 h-11 rounded-2xl bg-[#6b7aa1]/15 dark:bg-[#a9b6e0]/18 flex items-center justify-center shrink-0">
          <CalendarDays className="w-5 h-5 text-[#4f5d86] dark:text-[#b7c4e8]" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium text-[#24302a] dark:text-[#f2f0fa]">
            {t(language, "Today's plan", 'Aaj ka plan')}
            {todayPlanTasks.length > 0 && (
              <span className="ml-1.5 text-xs font-normal text-[#59675f] dark:text-[#b9bdd8] tabular-nums">
                · {todayPlanDone}/{todayPlanTasks.length} {t(language, 'done', 'poora')}
              </span>
            )}
          </p>
          <p className="text-xs text-[#59675f] dark:text-[#b9bdd8] truncate mt-0.5">
            {nextPlanTask
              ? nextPlanTask.title
              : todayPlanTasks.length > 0
                ? t(language, 'All planned tasks are done. Enjoy the calm.', 'Aaj ke saare kaam poore. Sukoon enjoy karein.')
                : t(language, 'Open the weekly planner and plan one small thing.', 'Weekly planner kholein aur ek chhota kaam plan karein.')}
          </p>
        </div>
        <ChevronRight className="w-4 h-4 text-[#7b8880] dark:text-[#888eae] shrink-0" />
      </button>

      {/* 60-second calm reset */}
      <button
        onClick={() => setCalmOpen(true)}
        className="w-full min-h-[52px] rounded-3xl px-4 flex items-center justify-between text-left active:scale-[0.99] transition-transform bg-gradient-to-r from-[#e3efe7] via-[#eef3ea] to-[#f7e7dc] dark:from-[#20343a] dark:via-[#232c46] dark:to-[#3a2c3c] border border-[#587f68]/25 dark:border-white/10"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-white/70 dark:bg-white/10 flex items-center justify-center">
            <Wind className="w-4 h-4 text-[#355c46] dark:text-[#a8d4ba]" />
          </div>
          <div>
            <p className="text-sm font-medium text-[#24302a] dark:text-[#f2f0fa]">
              {t(language, '60-second calm reset', '60-second calm reset')}
            </p>
            <p className="text-xs text-[#59675f] dark:text-[#b9bdd8]">
              {t(language, 'Breathe with a soft circle. No task, no score.', 'Ek narm gol ke saath saans lein. Koi task nahi.')}
            </p>
          </div>
        </div>
        <span className="text-xs font-medium text-[#355c46] dark:text-[#a8d4ba]">{t(language, 'Pause', 'Rukein')}</span>
      </button>

      {/* Quick Voice Note Button */}
      <button
        onClick={() => {
          setTranscript('');
          setVoiceSeconds(0);
          setVoiceOpen(true);
        }}
        className="w-full min-h-[52px] glass-panel rounded-3xl px-4 flex items-center justify-between text-left active:scale-[0.99] transition-transform"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#7e739e]/15 dark:bg-[#b4a9dc]/20 flex items-center justify-center">
            <Mic className="w-4 h-4 text-[#5e5480] dark:text-[#cfc6f0]" />
          </div>
          <div>
            <p className="text-sm font-medium text-[#24302a] dark:text-[#f2f0fa]">
              {t(language, 'Quick voice note', 'Quick voice note')}
            </p>
            <p className="text-xs text-[#7b8880] dark:text-[#888eae]">
              {t(language, 'Dictate a 30-second journal entry', '30 second ka journal note bolein')}
            </p>
          </div>
        </div>
        <span className="text-xs text-[#59675f] dark:text-[#b9bdd8]">{t(language, 'Record', 'Bolein')}</span>
      </button>

      {/* Calm Quick-Access Links */}
      <div className="grid grid-cols-3 gap-2">
        <button
          onClick={() => onOpenSheet('lifewheel')}
          className="glass-panel rounded-3xl p-3 min-h-[76px] flex flex-col items-start justify-between text-left"
        >
          <BarChart3 className="w-4 h-4 text-[#587f68] dark:text-[#9ecbb0]" />
          <span className="text-xs font-medium text-[#24302a] dark:text-[#f2f0fa]">
            {t(language, 'Life Wheel', 'Life Wheel')}
          </span>
        </button>
        <button
          onClick={() => onOpenSheet('vault')}
          className="glass-panel rounded-3xl p-3 min-h-[76px] flex flex-col items-start justify-between text-left"
        >
          <Lock className="w-4 h-4 text-[#7e739e] dark:text-[#b4a9dc]" />
          <span className="text-xs font-medium text-[#24302a] dark:text-[#f2f0fa]">
            {t(language, 'Future Letter', 'Future Khat')}
          </span>
        </button>
        <button
          onClick={() => onOpenSheet('pact')}
          className="glass-panel rounded-3xl p-3 min-h-[76px] flex flex-col items-start justify-between text-left"
        >
          <Users className="w-4 h-4 text-[#c48b64] dark:text-[#e9b9a3]" />
          <span className="text-xs font-medium text-[#24302a] dark:text-[#f2f0fa]">
            {t(language, 'Pact Circle', 'Pact Dost')}
          </span>
        </button>
      </div>

      {/* Subtle Year Wrapped preview entry */}
      <button
        onClick={onOpenWrapped}
        className="w-full rounded-3xl px-4 py-3.5 bg-gradient-to-r from-[#e6efe8]/90 via-[#f6e6dc]/90 to-[#e6e1f2]/90 dark:from-[#23323e] dark:via-[#36293d] dark:to-[#272748] border border-[#24302a]/8 dark:border-white/10 flex items-center justify-between text-left"
      >
        <div>
          <p className="font-display text-sm text-[#24302a] dark:text-[#f2f0fa]">
            {t(language, 'Year Wrapped preview', 'Year Wrapped preview')}
          </p>
          <p className="text-xs text-[#59675f] dark:text-[#b9bdd8]">
            {t(language, 'Story slides · Officially unlocks Dec 31', 'Story slides · 31 Dec ko khulega')}
          </p>
        </div>
        <span className="text-xs font-medium text-[#24302a] dark:text-[#f2f0fa]">
          {t(language, 'Open', 'Dekhein')}
        </span>
      </button>

      {/* Calm reset breathing overlay */}
      <AnimatePresence>
        {calmOpen && (
          <CalmModal
            language={language}
            onClose={() => setCalmOpen(false)}
            onComplete={(seconds) => onLogCalmSession(seconds)}
          />
        )}
      </AnimatePresence>

      {/* Plant Growth Peek Toast Card */}
      <AnimatePresence>
        {growthPeek && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 12 }}
            className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 glass-elevated rounded-3xl px-5 py-3 shadow-xl flex items-center gap-3 w-[calc(100%-3rem)] max-w-[360px]"
          >
            <PlantSVG stage={growthPeek.stage} theme={state.settings.gardenTheme} revived size={52} />
            <div className="min-w-0">
              <p className="font-display text-sm text-[#24302a] dark:text-[#f2f0fa] truncate">
                {growthPeek.identityStatement}
              </p>
              <p className="text-xs text-[#59675f] dark:text-[#b9bdd8]">
                {t(
                  language,
                  `Stage ${growthPeek.stage + 1} · ${STAGE_NAMES.en[growthPeek.stage]}`,
                  `Stage ${growthPeek.stage + 1} · ${STAGE_NAMES.hi[growthPeek.stage]}`
                )}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Action Note Bottom Sheet */}
      <AnimatePresence>
        {noteModalAction && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-end justify-center p-3"
            onClick={() => setNoteModalAction(null)}
          >
            <motion.div
              initial={{ y: 100 }}
              animate={{ y: 0 }}
              exit={{ y: 120 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[406px] glass-elevated rounded-3xl p-5 space-y-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-display text-lg text-[#24302a] dark:text-[#f2f0fa]">
                    {t(language, 'Add a quiet note', 'Ek chhota note likhein')}
                  </h3>
                  <p className="text-xs text-[#59675f] dark:text-[#b9bdd8] mt-0.5">
                    {noteModalAction.fullVersion}
                  </p>
                </div>
                <button
                  onClick={() => setNoteModalAction(null)}
                  aria-label="Close"
                  className="w-10 h-10 rounded-full flex items-center justify-center text-[#59675f]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <textarea
                value={noteDraft}
                onChange={(e) => setNoteDraft(e.target.value)}
                rows={4}
                placeholder={t(language, 'How did this feel today?', 'Aaj yeh kaisa laga?')}
                className="w-full rounded-2xl p-3.5 bg-white/75 dark:bg-[#14172b]/80 border border-[#24302a]/10 dark:border-white/10 text-sm text-[#24302a] dark:text-[#f2f0fa] focus:outline-none focus:ring-2 focus:ring-[#587f68]/40 resize-none"
              />
              <button
                onClick={() => {
                  onSaveActionNote(noteModalAction.id, noteDraft);
                  setNoteModalAction(null);
                }}
                className="w-full min-h-[48px] rounded-full bg-[#587f68] dark:bg-[#9ecbb0] text-white dark:text-[#14172b] text-sm font-medium"
              >
                {t(language, 'Save note', 'Note save karein')}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Voice Note Bottom Sheet */}
      <AnimatePresence>
        {voiceOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-end justify-center p-3"
            onClick={() => {
              stopRecording();
              setVoiceOpen(false);
            }}
          >
            <motion.div
              initial={{ y: 100 }}
              animate={{ y: 0 }}
              exit={{ y: 120 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[406px] glass-elevated rounded-3xl p-5 space-y-4"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-display text-lg text-[#24302a] dark:text-[#f2f0fa]">
                    {t(language, '30-second voice note', '30-second voice note')}
                  </h3>
                  <p className="text-xs text-[#59675f] dark:text-[#b9bdd8] tabular-nums">
                    {speechSupported
                      ? `${voiceSeconds}s / 30s`
                      : t(language, 'Type below — dictation unavailable in this browser', 'Is browser mein mic available nahi — neeche likhein')}
                  </p>
                </div>
                <button
                  onClick={() => {
                    stopRecording();
                    setVoiceOpen(false);
                  }}
                  aria-label="Close"
                  className="w-10 h-10 rounded-full flex items-center justify-center text-[#59675f]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {speechSupported && (
                <div className="flex justify-center py-2">
                  <button
                    onClick={isRecording ? stopRecording : startRecording}
                    className={`w-20 h-20 rounded-full flex items-center justify-center transition-all ${
                      isRecording
                        ? 'bg-[#c96e5f] text-white animate-soft-glow'
                        : 'bg-[#7e739e] dark:bg-[#b4a9dc] text-white dark:text-[#14172b]'
                    }`}
                    aria-label={isRecording ? 'Stop recording' : 'Start recording'}
                  >
                    {isRecording ? <MicOff className="w-7 h-7" /> : <Mic className="w-7 h-7" />}
                  </button>
                </div>
              )}

              <textarea
                value={transcript}
                onChange={(e) => setTranscript(e.target.value)}
                rows={4}
                placeholder={t(
                  language,
                  'Your spoken words appear here. You can also edit them gently.',
                  'Aapki baatein yahan dikhengi. Aap edit bhi kar sakte hain.'
                )}
                className="w-full rounded-2xl p-3.5 bg-white/75 dark:bg-[#14172b]/80 border border-[#24302a]/10 dark:border-white/10 text-sm text-[#24302a] dark:text-[#f2f0fa] focus:outline-none focus:ring-2 focus:ring-[#7e739e]/40 resize-none"
              />

              <button
                disabled={!transcript.trim()}
                onClick={() => {
                  stopRecording();
                  onSaveVoiceNote(transcript);
                  setVoiceOpen(false);
                }}
                className="w-full min-h-[48px] rounded-full bg-[#587f68] dark:bg-[#9ecbb0] text-white dark:text-[#14172b] text-sm font-medium disabled:opacity-45"
              >
                {t(language, 'Save to journal', 'Journal mein save karein')}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
