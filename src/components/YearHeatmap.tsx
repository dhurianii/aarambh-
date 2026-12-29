import type { AarambhState } from '../types/aarambh';
import { getDaysInMonth, getFirstWeekdayOfMonth, getMonthKey } from '../utils/dates';
import { CHAPTER_DATA, t } from '../utils/i18n';

interface YearHeatmapProps {
  state: AarambhState;
  onSelectMonth: (monthIndex: number) => void;
}

/** 12 colorful mini-calendars, one per month — your whole year of votes at a glance. */
const MONTH_HUES = [
  '#e07a86',
  '#d97ab8',
  '#a97be0',
  '#7b8be0',
  '#5aa9d6',
  '#4fb3a5',
  '#5bb36a',
  '#9fbf4f',
  '#e0b84f',
  '#e09a4f',
  '#d97b6c',
  '#b06fd6',
];

export function YearHeatmap({ state, onSelectMonth }: YearHeatmapProps) {
  const { language } = state.settings;
  const year = new Date().getFullYear();
  const currentMonth = new Date().getMonth();

  const countsByDay: Record<string, number> = {};
  for (const log of state.logs) {
    countsByDay[log.date] = (countsByDay[log.date] || 0) + 1;
  }

  return (
    <section className="glass-panel rounded-3xl p-4 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-display text-base text-[#24302a] dark:text-[#f2f0fa]">
          {t(language, 'Your year in colour', 'Aapka saal rangon mein')}
        </h2>
        <span className="text-[11px] text-[#59675f] dark:text-[#b9bdd8]">
          {t(language, 'Tap a month to open it', 'Month kholne ke liye tap karein')}
        </span>
      </div>

      <div className="grid grid-cols-3 gap-2.5">
        {CHAPTER_DATA.map((ch) => {
          const monthKey = getMonthKey(year, ch.index);
          const daysInMonth = getDaysInMonth(year, ch.index);
          const firstDay = getFirstWeekdayOfMonth(year, ch.index);
          const hue = MONTH_HUES[ch.index];
          const isCurrent = ch.index === currentMonth;

          let monthVotes = 0;
          for (let d = 1; d <= daysInMonth; d++) {
            monthVotes += countsByDay[`${monthKey}-${String(d).padStart(2, '0')}`] || 0;
          }

          return (
            <button
              key={ch.index}
              onClick={() => onSelectMonth(ch.index)}
              className={`rounded-2xl p-2 text-left transition-all active:scale-[0.97] border ${
                isCurrent
                  ? 'bg-white/55 dark:bg-white/8 border-[#587f68]/35 dark:border-[#9ecbb0]/35'
                  : 'bg-white/30 dark:bg-white/4 border-transparent hover:bg-white/50 dark:hover:bg-white/8'
              }`}
              aria-label={`Open ${ch.month} ${year}, ${monthVotes} votes`}
            >
              <div className="flex items-baseline justify-between mb-1.5 px-0.5">
                <span className="text-[10px] font-semibold text-[#3d4b43] dark:text-[#dfe2f5]">
                  {ch.month.slice(0, 3)}
                </span>
                <span className="text-[9px] tabular-nums text-[#7b8880] dark:text-[#888eae]">
                  {monthVotes > 0 ? monthVotes : ''}
                </span>
              </div>
              <div className="grid grid-cols-7 gap-[3px]">
                {Array.from({ length: firstDay }).map((_, i) => (
                  <span key={`pad-${i}`} className="aspect-square" />
                ))}
                {Array.from({ length: daysInMonth }).map((_, idx) => {
                  const dayNum = idx + 1;
                  const key = `${monthKey}-${String(dayNum).padStart(2, '0')}`;
                  const count = countsByDay[key] || 0;
                  const opacity = count === 0 ? 0 : count === 1 ? 0.4 : count === 2 ? 0.7 : 1;
                  return (
                    <span
                      key={key}
                      className={`aspect-square rounded-[3px] ${
                        count === 0 ? 'bg-[#24302a]/6 dark:bg-white/8' : ''
                      }`}
                      style={count > 0 ? { backgroundColor: hue, opacity } : undefined}
                      title={`${key}: ${count} votes`}
                    />
                  );
                })}
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
