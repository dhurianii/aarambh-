import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, BookOpen } from 'lucide-react';
import type { AarambhState } from '../types/aarambh';
import { getDaysInMonth, getFirstWeekdayOfMonth, getMonthKey } from '../utils/dates';
import { CHAPTER_DATA, t } from '../utils/i18n';
import { YearHeatmap } from './YearHeatmap';

interface JourneyViewProps {
  state: AarambhState;
  onSaveChapterReflection: (monthKey: string, text: string) => void;
}

export function JourneyView({ state, onSaveChapterReflection }: JourneyViewProps) {
  const { language } = state.settings;
  const currentYear = new Date().getFullYear();
  const [selectedMonth, setSelectedMonth] = useState<number | null>(null);

  const getMonthStats = (monthIdx: number) => {
    const prefix = getMonthKey(currentYear, monthIdx);
    const logs = state.logs.filter((l) => l.date.startsWith(prefix));
    const comebacks = state.comebacks.filter((c) => c.date.startsWith(prefix));
    const bestComeback = comebacks.sort((a, b) => b.missedDays - a.missedDays)[0] || null;

    const countsByDay: Record<string, number> = {};
    for (const log of logs) {
      countsByDay[log.date] = (countsByDay[log.date] || 0) + 1;
    }

    return {
      totalVotes: logs.length,
      activeDays: Object.keys(countsByDay).length,
      bestComeback,
      countsByDay,
      monthKey: prefix,
    };
  };

  return (
    <div className="space-y-4 pb-6" style={{ perspective: '1100px' }}>
      <AnimatePresence mode="wait">
        {selectedMonth === null ? (
          <motion.div
            key="chapters-grid"
            initial={{ opacity: 0, rotateY: -10 }}
            animate={{ opacity: 1, rotateY: 0 }}
            exit={{ opacity: 0, rotateY: 16 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-4"
          >
            <div className="pt-1">
              <h1 className="font-display text-[28px] leading-tight text-[#24302a] dark:text-[#f2f0fa]">
                {t(language, 'Journey', 'Safar')}
              </h1>
              <p className="text-xs text-[#59675f] dark:text-[#b9bdd8] mt-1">
                {t(language, `12 monthly chapters of ${currentYear}`, `${currentYear} ke 12 mahine ke chapters`)}
              </p>
            </div>

            <YearHeatmap state={state} onSelectMonth={(idx) => setSelectedMonth(idx)} />

            <div className="grid grid-cols-2 gap-3">
              {CHAPTER_DATA.map((ch) => {
                const stats = getMonthStats(ch.index);
                const isCurrent = new Date().getMonth() === ch.index;
                return (
                  <button
                    key={ch.index}
                    onClick={() => setSelectedMonth(ch.index)}
                    className={`text-left rounded-3xl p-4 min-h-[116px] flex flex-col justify-between transition-all active:scale-[0.98] border ${
                      isCurrent
                        ? 'glass-elevated border-[#587f68]/45 dark:border-[#9ecbb0]/45'
                        : 'glass-panel border-transparent'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <span className="text-xs text-[#7b8880] dark:text-[#888eae] tabular-nums">
                        {String(ch.index + 1).padStart(2, '0')}
                      </span>
                      <BookOpen className="w-3.5 h-3.5 text-[#7b8880] dark:text-[#888eae]" />
                    </div>
                    <div>
                      <p className="text-xs text-[#59675f] dark:text-[#b9bdd8]">{ch.month}</p>
                      <p className="font-display text-lg text-[#24302a] dark:text-[#f2f0fa] leading-tight">
                        {language === 'hi' ? ch.themeHi : ch.themeEn}
                      </p>
                      <p className="text-[11px] text-[#7b8880] dark:text-[#888eae] mt-1 tabular-nums">
                        {stats.totalVotes > 0
                          ? `${stats.totalVotes} ${t(language, 'votes', 'votes')}`
                          : t(language, 'Open chapter', 'Kholein')}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </motion.div>
        ) : (
          <motion.div
            key={`chapter-${selectedMonth}`}
            initial={{ opacity: 0, rotateY: 55, transformOrigin: 'left center' }}
            animate={{ opacity: 1, rotateY: 0, transformOrigin: 'left center' }}
            exit={{ opacity: 0, rotateY: -35, transformOrigin: 'left center' }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-4"
          >
            {(() => {
              const ch = CHAPTER_DATA[selectedMonth];
              const stats = getMonthStats(selectedMonth);
              const daysInMonth = getDaysInMonth(currentYear, selectedMonth);
              const firstDay = getFirstWeekdayOfMonth(currentYear, selectedMonth);
              const reflection = state.settings.chapterReflections[stats.monthKey] || '';

              return (
                <>
                  <div className="flex items-center gap-3 pt-1">
                    <button
                      onClick={() => setSelectedMonth(null)}
                      aria-label="Back to chapters"
                      className="min-w-[44px] min-h-[44px] rounded-full glass-panel flex items-center justify-center text-[#24302a] dark:text-[#f2f0fa]"
                    >
                      <ArrowLeft className="w-5 h-5" />
                    </button>
                    <div>
                      <p className="text-xs text-[#7b8880] dark:text-[#888eae]">
                        Chapter {String(ch.index + 1).padStart(2, '0')} · {ch.month} {currentYear}
                      </p>
                      <h1 className="font-display text-2xl text-[#24302a] dark:text-[#f2f0fa] leading-tight">
                        {language === 'hi' ? ch.themeHi : ch.themeEn}
                      </h1>
                    </div>
                  </div>

                  {/* Stats row */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="glass-panel rounded-3xl p-4">
                      <p className="text-xs text-[#7b8880] dark:text-[#888eae]">
                        {t(language, 'Total votes', 'Total votes')}
                      </p>
                      <p className="font-display text-3xl text-[#24302a] dark:text-[#f2f0fa] mt-1 tabular-nums">
                        {stats.totalVotes}
                      </p>
                      <p className="text-[11px] text-[#59675f] dark:text-[#b9bdd8] mt-0.5 tabular-nums">
                        {stats.activeDays} {t(language, 'active days', 'active din')}
                      </p>
                    </div>
                    <div className="glass-panel rounded-3xl p-4">
                      <p className="text-xs text-[#7b8880] dark:text-[#888eae]">
                        {t(language, 'Best comeback', 'Best comeback')}
                      </p>
                      <p className="font-display text-2xl text-[#24302a] dark:text-[#f2f0fa] mt-1 tabular-nums">
                        {stats.bestComeback
                          ? `${stats.bestComeback.missedDays}d gap`
                          : t(language, 'Steady', 'Steady')}
                      </p>
                      <p className="text-[11px] text-[#59675f] dark:text-[#b9bdd8] mt-0.5">
                        {stats.bestComeback
                          ? `+${stats.bestComeback.bonusPoints || 0} bonus`
                          : t(language, 'Always waiting softly', 'Shanti se jaari')}
                      </p>
                    </div>
                  </div>

                  {/* Calendar Heatmap */}
                  <div className="glass-panel rounded-3xl p-4 space-y-3">
                    <h2 className="font-display text-base text-[#24302a] dark:text-[#f2f0fa]">
                      {t(language, 'Monthly heatmap', 'Mahine ka heatmap')}
                    </h2>
                    <div className="grid grid-cols-7 gap-1.5 text-center text-[10px] text-[#7b8880] dark:text-[#888eae]">
                      {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
                        <span key={i}>{d}</span>
                      ))}
                    </div>
                    <div className="grid grid-cols-7 gap-1.5">
                      {Array.from({ length: firstDay }).map((_, i) => (
                        <div key={`pad-${i}`} className="aspect-square" />
                      ))}
                      {Array.from({ length: daysInMonth }).map((_, idx) => {
                        const dayNum = idx + 1;
                        const key = `${stats.monthKey}-${String(dayNum).padStart(2, '0')}`;
                        const count = stats.countsByDay[key] || 0;
                        const shade =
                          count === 0
                            ? 'bg-[#24302a]/5 dark:bg-white/5 text-[#7b8880]'
                            : count === 1
                              ? 'bg-[#c5dfd0] dark:bg-[#3a5c4f] text-[#24302a] dark:text-white'
                              : count === 2
                                ? 'bg-[#8cb89d] dark:bg-[#588a74] text-white'
                                : 'bg-[#587f68] dark:bg-[#9ecbb0] text-white dark:text-[#14172b]';
                        return (
                          <div
                            key={key}
                            title={`${key}: ${count} votes`}
                            className={`aspect-square rounded-xl flex items-center justify-center text-[11px] tabular-nums font-medium ${shade}`}
                          >
                            {dayNum}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Chapter Reflection Prompt */}
                  <div className="glass-panel rounded-3xl p-4 space-y-3">
                    <h2 className="font-display text-base text-[#24302a] dark:text-[#f2f0fa]">
                      {t(language, 'Chapter reflection', 'Chapter reflection')}
                    </h2>
                    <p className="text-sm text-[#59675f] dark:text-[#b9bdd8] leading-relaxed">
                      {language === 'hi' ? ch.promptHi : ch.promptEn}
                    </p>
                    <textarea
                      value={reflection}
                      onChange={(e) => onSaveChapterReflection(stats.monthKey, e.target.value)}
                      rows={4}
                      placeholder={t(
                        language,
                        'Write a few honest lines before closing this chapter...',
                        'Is chapter ko band karne se pehle kuch dil ki baatein likhein...'
                      )}
                      className="w-full rounded-2xl p-3.5 bg-white/70 dark:bg-[#14172b]/75 border border-[#24302a]/10 dark:border-white/10 text-sm text-[#24302a] dark:text-[#f2f0fa] resize-none focus:outline-none focus:ring-2 focus:ring-[#587f68]/40"
                    />
                  </div>
                </>
              );
            })()}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
