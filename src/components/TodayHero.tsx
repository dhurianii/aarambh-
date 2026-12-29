import type { AarambhState } from '../types/aarambh';
import { formatReadableDate, fromDateKey, toDateKey } from '../utils/dates';
import { getGreeting, t } from '../utils/i18n';
import {
  getConsistencyLast30Days,
  getCurrentStreak,
  getTotalPoints,
  getWeeklyRhythm,
} from '../utils/scoring';

interface TodayHeroProps {
  state: AarambhState;
}

const DAY_INITIALS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

export function Ring({
  pct,
  size = 96,
  stroke = 8,
  className = '',
  children,
}: {
  pct: number;
  size?: number;
  stroke?: number;
  className?: string;
  children?: React.ReactNode;
}) {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (circumference * Math.min(100, Math.max(0, pct))) / 100;
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={stroke}
          className="text-[#24302a]/8 dark:text-white/10"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className={`transition-all duration-700 ease-out ${className}`}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">{children}</div>
    </div>
  );
}

export function TodayHero({ state }: TodayHeroProps) {
  const { language, gardenName } = state.settings;
  const todayKey = toDateKey();

  const totalActions = state.actions.length;
  const doneToday = new Set(
    state.logs.filter((l) => l.date === todayKey).map((l) => l.actionId)
  ).size;
  const pct = totalActions > 0 ? Math.min(100, Math.round((doneToday / totalActions) * 100)) : 0;
  const consistency = getConsistencyLast30Days(state.logs, todayKey);
  const streak = getCurrentStreak(state.logs, todayKey);
  const points = getTotalPoints(state.logs, state.comebacks);
  const rhythm = getWeeklyRhythm(state.logs, totalActions, todayKey);

  return (
    <section className="relative overflow-hidden rounded-[32px] p-5 bg-gradient-to-br from-[#dfeade] via-[#f6ede4] to-[#e3def2] dark:from-[#23294f] dark:via-[#2e2748] dark:to-[#1b2244] border border-white/60 dark:border-white/10 shadow-[0_18px_50px_rgba(36,48,42,0.12)] dark:shadow-[0_18px_50px_rgba(0,0,0,0.4)]">
      {/* Soft light blobs */}
      <div className="absolute -top-16 -right-12 w-44 h-44 rounded-full bg-[#e9b9a3]/45 dark:bg-[#e9b9a3]/18 blur-2xl pointer-events-none" />
      <div className="absolute -bottom-20 -left-10 w-44 h-44 rounded-full bg-[#9ecbb0]/40 dark:bg-[#7e739e]/25 blur-2xl pointer-events-none" />

      {/* Floating petals */}
      <span className="absolute top-4 right-8 w-2 h-2 rounded-full bg-[#e9b9a3]/80 animate-petal pointer-events-none" />
      <span
        className="absolute top-16 right-20 w-1.5 h-1.5 rounded-full bg-[#b4a9dc]/80 animate-petal pointer-events-none"
        style={{ animationDelay: '1.4s' }}
      />
      <span
        className="absolute bottom-10 right-6 w-2 h-2 rounded-full bg-[#9ecbb0]/80 animate-petal pointer-events-none"
        style={{ animationDelay: '2.6s' }}
      />

      <div className="relative">
        <div className="flex items-center justify-between gap-2">
          <p className="text-[11px] font-medium text-[#59675f] dark:text-[#c7cae2]">
            {formatReadableDate(new Date(), language)}
          </p>
          <span className="text-[11px] px-2.5 py-1 rounded-full bg-white/65 dark:bg-white/10 text-[#355c46] dark:text-[#cbe6d6] font-medium truncate max-w-[150px]">
            🌿 {gardenName}
          </span>
        </div>

        <h1 className="font-display text-[30px] leading-tight text-[#24302a] dark:text-[#f2f0fa] mt-1">
          {getGreeting(language)}
        </h1>
        <p className="mt-0.5 text-xs text-[#59675f] dark:text-[#b9bdd8] tabular-nums">
          {t(
            language,
            `Consistency: ${consistency} of last 30 days`,
            `Consistency: pichle 30 mein se ${consistency} din`
          )}
        </p>

        {/* Ring + stat tiles */}
        <div className="mt-4 flex items-center gap-4">
          <div className="flex flex-col items-center">
            <Ring pct={pct} size={96} stroke={8} className="text-[#587f68] dark:text-[#9ecbb0]">
              <span className="font-display text-2xl leading-none text-[#24302a] dark:text-[#f2f0fa] tabular-nums">
                {pct}%
              </span>
              <span className="text-[10px] text-[#59675f] dark:text-[#b9bdd8] mt-0.5">
                {t(language, 'today', 'aaj')}
              </span>
            </Ring>
            <span className="text-[10px] text-[#59675f] dark:text-[#b9bdd8] mt-1.5 tabular-nums">
              {doneToday}/{totalActions} {t(language, 'votes', 'votes')}
            </span>
          </div>

          <div className="flex-1 grid grid-cols-2 gap-2">
            <div className="rounded-2xl bg-white/65 dark:bg-white/8 px-3 py-2.5 backdrop-blur-sm">
              <p className="text-lg leading-none">🔥</p>
              <p className="font-display text-xl text-[#24302a] dark:text-[#f2f0fa] leading-tight mt-1 tabular-nums">
                {streak}
              </p>
              <p className="text-[10px] text-[#59675f] dark:text-[#b9bdd8]">
                {t(language, 'day streak', 'din streak')}
              </p>
            </div>
            <div className="rounded-2xl bg-white/65 dark:bg-white/8 px-3 py-2.5 backdrop-blur-sm">
              <p className="text-lg leading-none">✨</p>
              <p className="font-display text-xl text-[#24302a] dark:text-[#f2f0fa] leading-tight mt-1 tabular-nums">
                {points}
              </p>
              <p className="text-[10px] text-[#59675f] dark:text-[#b9bdd8]">
                {t(language, 'gentle points', 'pyaare points')}
              </p>
            </div>
            <div className="col-span-2 rounded-2xl bg-white/65 dark:bg-white/8 px-3 py-2 backdrop-blur-sm flex items-center justify-between gap-2">
              <span className="text-[11px] text-[#59675f] dark:text-[#b9bdd8]">
                {t(language, 'This week', 'Is hafta')}
              </span>
              <span className="text-[11px] font-medium text-[#355c46] dark:text-[#cbe6d6] tabular-nums">
                {rhythm.filter((d) => d.done > 0).length}/7 {t(language, 'days shown up', 'din aaye')}
              </span>
            </div>
          </div>
        </div>

        {/* Weekly rhythm rings (Mon -> Sun like a planner strip) */}
        <div className="mt-4 flex items-end justify-between gap-1 rounded-2xl bg-white/55 dark:bg-white/6 px-3 py-3 backdrop-blur-sm">
          {rhythm.map((day) => {
            const isToday = day.date === todayKey;
            const weekday = DAY_INITIALS[fromDateKey(day.date).getDay()];
            return (
              <div key={day.date} className="flex flex-col items-center gap-1">
                <Ring
                  pct={day.pct}
                  size={32}
                  stroke={4}
                  className={isToday ? 'text-[#c48b64] dark:text-[#e9b9a3]' : 'text-[#587f68] dark:text-[#9ecbb0]'}
                >
                  <span
                    className={`text-[11px] leading-none tabular-nums ${
                      day.done > 0
                        ? 'text-[#24302a] dark:text-[#f2f0fa]'
                        : 'text-[#7b8880] dark:text-[#888eae]'
                    }`}
                  >
                    {day.done > 0 ? day.done : '·'}
                  </span>
                </Ring>
                <span
                  className={`text-[10px] ${
                    isToday
                      ? 'font-semibold text-[#a96b4d] dark:text-[#f0c5aa]'
                      : 'text-[#7b8880] dark:text-[#888eae]'
                  }`}
                >
                  {weekday}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
