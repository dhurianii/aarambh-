import { useEffect, useMemo, useRef, useState } from 'react';
import { Cell, Pie, PieChart, ResponsiveContainer } from 'recharts';
import { Check, ChevronLeft, ChevronRight, Plus, Star, Trash2, X } from 'lucide-react';
import type { AarambhState, Language, PlanCategory, PlanTask } from '../types/aarambh';
import {
  addDays,
  formatShortDate,
  fromDateKey,
  getDaysInMonth,
  getFirstWeekdayOfMonth,
  getMonthKey,
  getWeekStartKey,
  toDateKey,
} from '../utils/dates';
import { t } from '../utils/i18n';
import {
  PLAN_CATEGORIES,
  PLAN_CATEGORY_META,
  WEEKDAY_META,
  categoryLabel,
  formatTimeLabel,
  getWeekdayIndex,
} from '../utils/planner';
import { Ring } from './TodayHero';

interface WeekViewProps {
  state: AarambhState;
  onAddPlanTask: (
    date: string,
    title: string,
    time: string | undefined,
    category: PlanCategory
  ) => void;
  onTogglePlanTask: (taskId: string) => void;
  onRemovePlanTask: (taskId: string) => void;
  onTogglePlanPriority: (taskId: string) => void;
}

function formatDayLabel(dayKey: string, language: Language): string {
  return fromDateKey(dayKey).toLocaleDateString(language === 'hi' ? 'en-IN' : 'en-US', {
    month: 'short',
    day: 'numeric',
  });
}

/* ---------------------------------- Day column ---------------------------------- */

interface DayCardProps {
  dayKey: string;
  weekdayIndex: number;
  tasks: PlanTask[];
  language: Language;
  isToday: boolean;
  onToggle: (taskId: string) => void;
  onRemove: (taskId: string) => void;
  onTogglePriority: (taskId: string) => void;
  onAdd: (date: string, title: string, time: string | undefined, category: PlanCategory) => void;
}

function DayCard({
  dayKey,
  weekdayIndex,
  tasks,
  language,
  isToday,
  onToggle,
  onRemove,
  onTogglePriority,
  onAdd,
}: DayCardProps) {
  const [composerOpen, setComposerOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [time, setTime] = useState('');
  const [category, setCategory] = useState<PlanCategory>('care');

  const meta = WEEKDAY_META[weekdayIndex];
  const done = tasks.filter((task) => task.done).length;
  const pending = tasks.length - done;
  const pct = tasks.length > 0 ? Math.round((done / tasks.length) * 100) : 0;
  const priorities = tasks.filter((task) => task.priority).slice(0, 3);
  const timed = tasks
    .filter((task) => task.time)
    .sort((a, b) => (a.time || '').localeCompare(b.time || ''));

  const submitTask = () => {
    if (!title.trim()) return;
    onAdd(dayKey, title, time || undefined, category);
    setTitle('');
    setTime('');
  };

  const renderTaskRow = (task: PlanTask) => {
    const catMeta = PLAN_CATEGORY_META[task.category];
    return (
      <div
        key={task.id}
        className={`flex items-start gap-2 rounded-2xl px-2.5 py-2 bg-white/55 dark:bg-white/6 transition-opacity ${
          task.done ? 'opacity-60' : ''
        }`}
      >
        <button
          onClick={() => onToggle(task.id)}
          aria-label={
            task.done
              ? t(language, `Mark ${task.title} as pending`, `${task.title} ko pending karein`)
              : t(language, `Mark ${task.title} as done`, `${task.title} ko done karein`)
          }
          className={`mt-0.5 w-6 h-6 rounded-full flex items-center justify-center shrink-0 border transition-all active:scale-90 ${
            task.done
              ? 'bg-[#587f68] border-[#587f68] text-white dark:bg-[#9ecbb0] dark:border-[#9ecbb0] dark:text-[#14172b]'
              : 'border-[#24302a]/25 dark:border-white/25 text-transparent hover:border-[#587f68]'
          }`}
        >
          <Check className="w-3.5 h-3.5" />
        </button>

        <div className="min-w-0 flex-1">
          <p
            className={`text-[13px] font-medium leading-snug text-[#24302a] dark:text-[#f2f0fa] ${
              task.done ? 'line-through decoration-[#24302a]/40 dark:decoration-white/40' : ''
            }`}
          >
            {task.title}
          </p>
          <div className="flex items-center gap-1.5 mt-1 flex-wrap">
            {task.time && (
              <span className="text-[10px] tabular-nums px-1.5 py-0.5 rounded-full bg-[#24302a]/6 dark:bg-white/10 text-[#4a5a51] dark:text-[#cfd2e8]">
                {formatTimeLabel(task.time)}
              </span>
            )}
            <span
              className="text-[10px] px-1.5 py-0.5 rounded-full font-medium"
              style={{
                backgroundColor: `${catMeta.color}22`,
                color: catMeta.color,
              }}
            >
              {catMeta.emoji} {categoryLabel(task.category, language)}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-0.5 shrink-0">
          <button
            onClick={() => onTogglePriority(task.id)}
            aria-label={
              task.priority
                ? t(language, `Remove ${task.title} from top 3`, `${task.title} ko top 3 se hatayein`)
                : t(language, `Star ${task.title} as top priority`, `${task.title} ko priority banayein`)
            }
            className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
              task.priority
                ? 'text-[#c48b64] dark:text-[#e9b9a3] bg-[#e9b9a3]/25'
                : 'text-[#7b8880] dark:text-[#888eae] hover:bg-black/5 dark:hover:bg-white/10'
            }`}
          >
            <Star className={`w-3.5 h-3.5 ${task.priority ? 'fill-current' : ''}`} />
          </button>
          <button
            onClick={() => onRemove(task.id)}
            aria-label={t(language, `Delete ${task.title}`, `${task.title} ko hatayein`)}
            className="w-8 h-8 rounded-full flex items-center justify-center text-[#7b8880] dark:text-[#888eae] hover:text-[#b56666] hover:bg-black/5 dark:hover:bg-white/10"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    );
  };

  return (
    <div
      data-day={dayKey}
      className={`snap-center shrink-0 w-[86%] max-w-[334px] rounded-[28px] p-4 bg-gradient-to-b ${meta.bg} border ${
        isToday
          ? 'border-[#587f68]/40 dark:border-[#9ecbb0]/35'
          : 'border-white/60 dark:border-white/10'
      } shadow-[0_14px_36px_rgba(36,48,42,0.08)] dark:shadow-[0_14px_36px_rgba(0,0,0,0.3)] space-y-3.5`}
    >
      {/* Day header */}
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-[11px] text-[#59675f] dark:text-[#b9bdd8] tabular-nums">
            {formatDayLabel(dayKey, language)} · {fromDateKey(dayKey).getFullYear()}
          </p>
          <h3 className="font-display text-2xl leading-tight text-[#24302a] dark:text-[#f2f0fa]">
            {language === 'hi' ? meta.hi : meta.en}
          </h3>
        </div>
        {isToday && (
          <span className="text-[10px] font-semibold px-2.5 py-1 rounded-full bg-[#587f68] text-white dark:bg-[#9ecbb0] dark:text-[#14172b]">
            {t(language, 'Today', 'Aaj')}
          </span>
        )}
      </div>

      {/* Big ring + counts */}
      <div className="flex flex-col items-center gap-2.5">
        <Ring pct={pct} size={104} stroke={8} className={meta.ring}>
          <span className="font-display text-2xl leading-none text-[#24302a] dark:text-[#f2f0fa] tabular-nums">
            {pct}%
          </span>
          <span className="text-[10px] text-[#59675f] dark:text-[#b9bdd8] mt-0.5">
            {t(language, 'done', 'poora')}
          </span>
        </Ring>
        <div className="grid grid-cols-3 gap-2 w-full">
          {[
            { label: t(language, 'Done', 'Poora'), value: done, color: 'text-[#355644] dark:text-[#9ecbb0]' },
            { label: t(language, 'Pending', 'Baaki'), value: pending, color: 'text-[#a96b4d] dark:text-[#e9b9a3]' },
            { label: t(language, 'Total', 'Kul'), value: tasks.length, color: 'text-[#24302a] dark:text-[#f2f0fa]' },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl bg-white/65 dark:bg-white/8 py-1.5 text-center"
            >
              <p className={`font-display text-lg leading-tight tabular-nums ${stat.color}`}>
                {stat.value}
              </p>
              <p className="text-[10px] text-[#59675f] dark:text-[#b9bdd8]">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Top 3 priorities */}
      <div className="space-y-1.5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#59675f] dark:text-[#b9bdd8]">
          ⭐ {t(language, 'Top 3 priorities', 'Top 3 priorities')}
        </p>
        {priorities.length === 0 ? (
          <p className="text-[11px] text-[#7b8880] dark:text-[#888eae] rounded-2xl border border-dashed border-[#24302a]/12 dark:border-white/12 px-3 py-2">
            {t(
              language,
              'Tap the star on up to 3 tasks to focus them here.',
              '3 tak tasks par star tap karein, woh yahan dikhenge.'
            )}
          </p>
        ) : (
          <div className="space-y-1.5">
            {priorities.map((task, idx) => (
              <div
                key={task.id}
                className="flex items-start gap-2 rounded-2xl px-2.5 py-2 bg-white/70 dark:bg-white/10"
              >
                <span className="w-5 h-5 rounded-full bg-[#e9b9a3]/50 dark:bg-[#e9b9a3]/25 text-[#724733] dark:text-[#f4d4c5] text-[11px] font-semibold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                  {idx + 1}
                </span>
                <button
                  onClick={() => onToggle(task.id)}
                  className={`min-w-0 flex-1 text-left text-[13px] font-medium leading-snug text-[#24302a] dark:text-[#f2f0fa] ${
                    task.done ? 'line-through opacity-60' : ''
                  }`}
                >
                  {task.title}
                  {task.time && (
                    <span className="ml-1.5 text-[10px] font-normal tabular-nums text-[#59675f] dark:text-[#b9bdd8]">
                      {formatTimeLabel(task.time)}
                    </span>
                  )}
                </button>
                <button
                  onClick={() => onToggle(task.id)}
                  aria-label={t(language, `Complete ${task.title}`, `${task.title} poora karein`)}
                  className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 border transition-all active:scale-90 ${
                    task.done
                      ? 'bg-[#587f68] border-[#587f68] text-white dark:bg-[#9ecbb0] dark:border-[#9ecbb0] dark:text-[#14172b]'
                      : 'border-[#24302a]/25 dark:border-white/25 text-transparent'
                  }`}
                >
                  <Check className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* To-do checklist */}
      <div className="space-y-1.5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#59675f] dark:text-[#b9bdd8]">
          ✅ {t(language, 'To do today', 'Aaj ke kaam')}
        </p>
        {tasks.length === 0 ? (
          <p className="text-[11px] text-[#7b8880] dark:text-[#888eae] rounded-2xl border border-dashed border-[#24302a]/12 dark:border-white/12 px-3 py-2.5">
            {t(
              language,
              'Nothing planned yet. Add one small, kind thing.',
              'Abhi kuch plan nahi hai. Ek chhota kaam jodein.'
            )}
          </p>
        ) : (
          <div className="space-y-1.5">{tasks.map(renderTaskRow)}</div>
        )}
      </div>

      {/* Day timeline */}
      {timed.length > 0 && (
        <div className="space-y-1.5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#59675f] dark:text-[#b9bdd8]">
            🕒 {t(language, 'Day flow', 'Din ka flow')}
          </p>
          <div className="space-y-1.5">
            {timed.map((task) => {
              const catMeta = PLAN_CATEGORY_META[task.category];
              return (
                <div key={task.id} className="flex items-center gap-2">
                  <span className="w-[62px] shrink-0 text-right text-[10px] font-medium tabular-nums text-[#59675f] dark:text-[#b9bdd8]">
                    {formatTimeLabel(task.time)}
                  </span>
                  <div
                    className={`flex-1 min-w-0 rounded-xl px-2.5 py-1.5 text-[12px] font-medium text-[#24302a] dark:text-[#f2f0fa] ${
                      task.done ? 'opacity-55 line-through' : ''
                    }`}
                    style={{
                      backgroundColor: `${catMeta.color}1f`,
                      borderLeft: `3px solid ${catMeta.color}`,
                    }}
                  >
                    <span className="mr-1" aria-hidden="true">
                      {catMeta.emoji}
                    </span>
                    {task.title}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Add task composer */}
      {composerOpen ? (
        <div className="rounded-2xl bg-white/70 dark:bg-white/8 p-3 space-y-2.5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-[#24302a] dark:text-[#f2f0fa]">
              {t(language, 'New task', 'Naya kaam')}
            </p>
            <button
              onClick={() => setComposerOpen(false)}
              aria-label="Close composer"
              className="w-7 h-7 rounded-full flex items-center justify-center text-[#59675f] dark:text-[#b9bdd8]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={t(language, 'e.g. Water the plants', 'jaise: paudhon ko paani')}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                submitTask();
              }
            }}
            className="w-full min-h-[44px] rounded-xl px-3 text-sm text-[#24302a] dark:text-[#f2f0fa] bg-white/85 dark:bg-[#14172b]/70 placeholder:text-[#7b8880]/70 border border-[#24302a]/8 dark:border-white/10 focus:outline-none focus:ring-2 focus:ring-[#587f68]/35"
          />
          <div className="flex items-center gap-2">
            <label className="text-[11px] text-[#59675f] dark:text-[#b9bdd8] shrink-0">
              {t(language, 'Time', 'Samay')}
            </label>
            <input
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="min-h-[40px] rounded-xl px-2.5 text-xs text-[#24302a] dark:text-[#f2f0fa] bg-white/85 dark:bg-[#14172b]/70 border border-[#24302a]/8 dark:border-white/10"
            />
            {time && (
              <button
                onClick={() => setTime('')}
                className="text-[11px] text-[#7b8880] underline underline-offset-2"
              >
                {t(language, 'clear', 'hatayein')}
              </button>
            )}
          </div>
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            {PLAN_CATEGORIES.map((cat) => {
              const catMeta = PLAN_CATEGORY_META[cat];
              const active = category === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setCategory(cat)}
                  className={`shrink-0 min-h-[36px] px-2.5 rounded-full text-[11px] font-medium whitespace-nowrap transition-all ${
                    active ? 'text-white' : 'text-[#59675f] dark:text-[#b9bdd8] bg-white/60 dark:bg-white/8'
                  }`}
                  style={active ? { backgroundColor: catMeta.color } : undefined}
                >
                  {catMeta.emoji} {categoryLabel(cat, language)}
                </button>
              );
            })}
          </div>
          <button
            onClick={submitTask}
            disabled={!title.trim()}
            className="w-full min-h-[44px] rounded-full bg-[#587f68] dark:bg-[#9ecbb0] text-white dark:text-[#14172b] text-sm font-medium disabled:opacity-45 active:scale-[0.98] transition-transform"
          >
            {t(language, 'Add to this day', 'Is din mein jodein')}
          </button>
        </div>
      ) : (
        <button
          onClick={() => setComposerOpen(true)}
          className="w-full min-h-[44px] rounded-2xl border border-dashed border-[#587f68]/40 dark:border-[#9ecbb0]/35 text-xs font-medium text-[#355c46] dark:text-[#9ecbb0] flex items-center justify-center gap-1.5 hover:bg-white/40 dark:hover:bg-white/5 transition-colors"
        >
          <Plus className="w-4 h-4" />
          {t(language, 'Add a task', 'Ek kaam jodein')}
        </button>
      )}
    </div>
  );
}

/* ---------------------------------- Week view ---------------------------------- */

export function WeekView({
  state,
  onAddPlanTask,
  onTogglePlanTask,
  onRemovePlanTask,
  onTogglePlanPriority,
}: WeekViewProps) {
  const { language } = state.settings;
  const todayKey = toDateKey();
  const [weekOffset, setWeekOffset] = useState(0);
  const scrollerRef = useRef<HTMLDivElement>(null);

  const weekStartKey = addDays(getWeekStartKey(), weekOffset * 7);
  const weekEndKey = addDays(weekStartKey, 6);
  const days = useMemo(
    () => Array.from({ length: 7 }, (_, i) => addDays(weekStartKey, i)),
    [weekStartKey]
  );

  const tasksByDay = useMemo(() => {
    const map: Record<string, PlanTask[]> = {};
    for (const task of state.planTasks) {
      if (!map[task.date]) map[task.date] = [];
      map[task.date].push(task);
    }
    return map;
  }, [state.planTasks]);

  const weekTasks = days.flatMap((day) => tasksByDay[day] || []);
  const weekDone = weekTasks.filter((task) => task.done).length;
  const weekPct = weekTasks.length > 0 ? Math.round((weekDone / weekTasks.length) * 100) : 0;

  // Scroll to today (or to Monday on other weeks) when the week changes
  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const id = window.setTimeout(() => {
      if (weekOffset === 0) {
        const el = scroller.querySelector<HTMLElement>(`[data-day="${todayKey}"]`);
        if (el) scroller.scrollLeft = el.offsetLeft - 16;
      } else {
        scroller.scrollLeft = 0;
      }
    }, 80);
    return () => window.clearTimeout(id);
  }, [weekOffset, todayKey]);

  const scrollToDay = (dayKey: string) => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const el = scroller.querySelector<HTMLElement>(`[data-day="${dayKey}"]`);
    if (el) scroller.scrollTo({ left: el.offsetLeft - 16, behavior: 'smooth' });
  };

  // Mini month calendar around the displayed week
  const anchorKey = days.includes(todayKey) ? todayKey : weekStartKey;
  const anchorDate = fromDateKey(anchorKey);
  const calYear = anchorDate.getFullYear();
  const calMonth = anchorDate.getMonth();
  const calMonthKey = getMonthKey(calYear, calMonth);
  const daysInMonth = getDaysInMonth(calYear, calMonth);
  const firstDay = getFirstWeekdayOfMonth(calYear, calMonth);

  // Weekly progression for each identity (this week's votes vs a gentle target)
  const weekSet = new Set(days);
  const identityProgress = state.identities.map((identity) => {
    const actionIds = new Set(
      state.actions.filter((action) => action.identityId === identity.id).map((a) => a.id)
    );
    const votes = state.logs.filter((l) => weekSet.has(l.date) && actionIds.has(l.actionId)).length;
    const target = Math.max(actionIds.size * 4, 4);
    return {
      identity,
      votes,
      target,
      pct: Math.min(100, Math.round((votes / target) * 100)),
    };
  });

  // Donut: week tasks by category
  const categoryData = PLAN_CATEGORIES.map((cat) => ({
    name: categoryLabel(cat, language),
    value: weekTasks.filter((task) => task.category === cat).length,
    color: PLAN_CATEGORY_META[cat].color,
  })).filter((item) => item.value > 0);

  return (
    <div className="space-y-4 pb-6">
      {/* Header */}
      <div className="pt-1 flex items-start justify-between gap-3">
        <div>
          <h1 className="font-display text-[28px] leading-tight text-[#24302a] dark:text-[#f2f0fa]">
            {t(language, 'Weekly Planner', 'Saptah Planner')}
          </h1>
          <p className="text-xs text-[#59675f] dark:text-[#b9bdd8] mt-0.5 tabular-nums">
            {formatShortDate(weekStartKey)} – {formatShortDate(weekEndKey)} ·{' '}
            {fromDateKey(weekStartKey).getFullYear()}
          </p>
        </div>
        <div className="flex items-center gap-1.5 pt-1 shrink-0">
          <button
            onClick={() => setWeekOffset((w) => w - 1)}
            aria-label="Previous week"
            className="w-10 h-10 rounded-full glass-panel flex items-center justify-center text-[#24302a] dark:text-[#f2f0fa] active:scale-95 transition-transform"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={() => setWeekOffset((w) => w + 1)}
            aria-label="Next week"
            className="w-10 h-10 rounded-full glass-panel flex items-center justify-center text-[#24302a] dark:text-[#f2f0fa] active:scale-95 transition-transform"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {weekOffset !== 0 && (
        <button
          onClick={() => setWeekOffset(0)}
          className="text-xs font-medium text-[#587f68] dark:text-[#9ecbb0] underline underline-offset-4 min-h-[32px]"
        >
          {t(language, 'Jump back to this week', 'Wapas is hafte par jayein')}
        </button>
      )}

      {/* Week overview: ring + counts + identity progress */}
      <section className="glass-panel rounded-3xl p-4 space-y-4">
        <div className="flex items-center gap-4">
          <Ring pct={weekPct} size={82} stroke={8} className="text-[#587f68] dark:text-[#9ecbb0]">
            <span className="font-display text-xl leading-none text-[#24302a] dark:text-[#f2f0fa] tabular-nums">
              {weekPct}%
            </span>
            <span className="text-[9px] text-[#59675f] dark:text-[#b9bdd8] mt-0.5">
              {t(language, 'week', 'hafta')}
            </span>
          </Ring>
          <div className="flex-1 grid grid-cols-3 gap-2">
            {[
              { label: t(language, 'Done', 'Poora'), value: weekDone, cls: 'text-[#355644] dark:text-[#9ecbb0]' },
              { label: t(language, 'Pending', 'Baaki'), value: weekTasks.length - weekDone, cls: 'text-[#a96b4d] dark:text-[#e9b9a3]' },
              { label: t(language, 'Total', 'Kul'), value: weekTasks.length, cls: 'text-[#24302a] dark:text-[#f2f0fa]' },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl bg-white/55 dark:bg-white/6 py-2 text-center"
              >
                <p className={`font-display text-xl leading-tight tabular-nums ${stat.cls}`}>
                  {stat.value}
                </p>
                <p className="text-[10px] text-[#59675f] dark:text-[#b9bdd8]">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Progression of the week per identity */}
        <div className="space-y-2.5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#59675f] dark:text-[#b9bdd8]">
            📈 {t(language, 'Progress of the week', 'Hafte ki pragati')}
          </p>
          {identityProgress.length === 0 ? (
            <p className="text-[11px] text-[#7b8880] dark:text-[#888eae]">
              {t(
                language,
                'Add identities to see their weekly progress here.',
                'Weekly progress dekhne ke liye identities jodein.'
              )}
            </p>
          ) : (
            identityProgress.map((item) => (
              <div key={item.identity.id} className="space-y-1">
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="truncate font-medium text-[#24302a] dark:text-[#f2f0fa]">
                    {item.identity.statement}
                  </span>
                  <span className="shrink-0 tabular-nums text-[#59675f] dark:text-[#b9bdd8]">
                    {item.votes}/{item.target} {t(language, 'votes', 'votes')} · {item.pct}%
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-[#24302a]/8 dark:bg-white/10 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#587f68] dark:bg-[#9ecbb0] transition-all duration-500"
                    style={{ width: `${item.pct}%` }}
                  />
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Mini calendar + category donut */}
      <div className="grid grid-cols-5 gap-3">
        <section className="col-span-3 glass-panel rounded-3xl p-3.5">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs font-medium text-[#24302a] dark:text-[#f2f0fa]">
              {fromDateKey(`${calMonthKey}-01`).toLocaleDateString(
                language === 'hi' ? 'en-IN' : 'en-US',
                { month: 'long', year: 'numeric' }
              )}
            </p>
            <span className="text-[10px] text-[#7b8880] dark:text-[#888eae]">
              {t(language, 'Tap a day', 'Din chunein')}
            </span>
          </div>
          <div className="grid grid-cols-7 gap-1 text-center text-[9px] text-[#7b8880] dark:text-[#888eae] mb-1">
            {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => (
              <span key={i}>{d}</span>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {Array.from({ length: (firstDay + 6) % 7 }).map((_, i) => (
              <span key={`pad-${i}`} className="aspect-square" />
            ))}
            {Array.from({ length: daysInMonth }).map((_, idx) => {
              const dayNum = idx + 1;
              const key = `${calMonthKey}-${String(dayNum).padStart(2, '0')}`;
              const inWeek = weekSet.has(key);
              const isToday = key === todayKey;
              const hasTasks = (tasksByDay[key]?.length || 0) > 0;
              return (
                <button
                  key={key}
                  onClick={() => inWeek && scrollToDay(key)}
                  disabled={!inWeek}
                  aria-label={`${key}${hasTasks ? ', has tasks' : ''}`}
                  className={`relative aspect-square rounded-lg text-[10px] tabular-nums flex items-center justify-center transition-colors ${
                    isToday
                      ? 'bg-[#587f68] text-white dark:bg-[#9ecbb0] dark:text-[#14172b] font-semibold'
                      : inWeek
                        ? 'bg-[#587f68]/12 dark:bg-[#9ecbb0]/15 text-[#24302a] dark:text-[#f2f0fa] font-medium'
                        : 'text-[#7b8880] dark:text-[#888eae]'
                  }`}
                >
                  {dayNum}
                  {hasTasks && !isToday && (
                    <span className="absolute bottom-0.5 w-1 h-1 rounded-full bg-[#c48b64] dark:bg-[#e9b9a3]" />
                  )}
                </button>
              );
            })}
          </div>
        </section>

        <section className="col-span-2 glass-panel rounded-3xl p-3.5 flex flex-col">
          <p className="text-xs font-medium text-[#24302a] dark:text-[#f2f0fa] mb-1">
            {t(language, 'By category', 'Category se')}
          </p>
          {categoryData.length === 0 ? (
            <div className="flex-1 flex items-center justify-center py-6">
              <p className="text-[10px] text-center text-[#7b8880] dark:text-[#888eae] leading-relaxed">
                {t(language, 'Add tasks to see your mix.', 'Mix dekhne ke liye tasks jodein.')}
              </p>
            </div>
          ) : (
            <>
              <div className="relative h-[116px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryData}
                      dataKey="value"
                      innerRadius={34}
                      outerRadius={54}
                      paddingAngle={3}
                      stroke="none"
                    >
                      {categoryData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="font-display text-lg leading-none text-[#24302a] dark:text-[#f2f0fa] tabular-nums">
                    {weekTasks.length}
                  </span>
                  <span className="text-[9px] text-[#59675f] dark:text-[#b9bdd8]">
                    {t(language, 'tasks', 'kaam')}
                  </span>
                </div>
              </div>
              <div className="mt-1.5 space-y-0.5">
                {categoryData.map((entry) => (
                  <div key={entry.name} className="flex items-center gap-1.5 text-[10px]">
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: entry.color }}
                    />
                    <span className="flex-1 truncate text-[#59675f] dark:text-[#b9bdd8]">
                      {entry.name}
                    </span>
                    <span className="tabular-nums text-[#24302a] dark:text-[#f2f0fa] font-medium">
                      {entry.value}
                    </span>
                  </div>
                ))}
              </div>
            </>
          )}
        </section>
      </div>

      {/* Day columns */}
      <div className="flex items-center justify-between px-1 pt-1">
        <h2 className="font-display text-lg text-[#24302a] dark:text-[#f2f0fa]">
          {t(language, 'The 7 days', 'Saaton din')}
        </h2>
        <span className="text-[11px] text-[#7b8880] dark:text-[#888eae]">
          {t(language, 'Swipe to move through the week →', 'Hafta dekhne ke liye swipe karein →')}
        </span>
      </div>

      <div
        ref={scrollerRef}
        className="relative flex gap-3 overflow-x-auto snap-x snap-mandatory no-scrollbar -mx-4 px-4 pb-2"
      >
        {days.map((dayKey) => (
          <DayCard
            key={`${weekStartKey}-${dayKey}`}
            dayKey={dayKey}
            weekdayIndex={getWeekdayIndex(dayKey)}
            tasks={tasksByDay[dayKey] || []}
            language={language}
            isToday={dayKey === todayKey}
            onToggle={onTogglePlanTask}
            onRemove={onRemovePlanTask}
            onTogglePriority={onTogglePlanPriority}
            onAdd={onAddPlanTask}
          />
        ))}
      </div>
    </div>
  );
}
