import { useMemo, useState } from 'react';
import { Mic, PenLine, Search, Sparkles } from 'lucide-react';
import type { AarambhState, WeeklyInsight } from '../types/aarambh';
import { addDays, formatShortDate, makeId, toDateKey } from '../utils/dates';
import { t } from '../utils/i18n';

interface ReflectViewProps {
  state: AarambhState;
  onSaveInsight: (insight: WeeklyInsight) => void;
  onAddJournalEntry: (text: string, source?: 'text' | 'voice') => void;
  onGrantAiConsent: () => void;
}

export function ReflectView({ state, onSaveInsight, onAddJournalEntry, onGrantAiConsent }: ReflectViewProps) {
  const { language } = state.settings;
  const [tab, setTab] = useState<'insight' | 'journal'>('insight');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [newEntry, setNewEntry] = useState('');
  const [showConsent, setShowConsent] = useState(false);

  const todayKey = toDateKey();
  const weekStartKey = addDays(todayKey, -6);

  const weeklySummary = useMemo(() => {
    const logs = state.logs.filter((l) => l.date >= weekStartKey && l.date <= todayKey);
    const checkins = state.checkins.filter((c) => c.date >= weekStartKey && c.date <= todayKey);
    const comebacks = state.comebacks.filter((c) => c.date >= weekStartKey && c.date <= todayKey);
    const journalNotes = state.journalEntries
      .filter((j) => j.date >= weekStartKey && j.date <= todayKey)
      .map((j) => ({ date: j.date, text: j.text }));
    const logNotes = logs
      .filter((l) => l.note && l.note.trim())
      .map((l) => ({ date: l.date, text: l.note! }));

    const avg = (arr: number[]) =>
      arr.length > 0 ? arr.reduce((a, b) => a + b, 0) / arr.length : null;

    return {
      dateRange: `${formatShortDate(weekStartKey)} – ${formatShortDate(todayKey)}`,
      totalVotes: logs.length,
      fullCount: logs.filter((l) => l.version === 'full').length,
      miniCount: logs.filter((l) => l.version === 'mini').length,
      comebackCount: comebacks.length,
      activeDays: new Set(logs.map((l) => l.date)).size,
      avgMood: avg(checkins.map((c) => c.mood)),
      avgEnergy: avg(checkins.map((c) => c.energy)),
      avgSleep: avg(checkins.map((c) => c.sleep)),
      identities: state.identities.map((i) => i.statement),
      notes: [...journalNotes, ...logNotes],
    };
  }, [state.checkins, state.comebacks, state.identities, state.journalEntries, state.logs, todayKey, weekStartKey]);

  const generateInsight = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/reflect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          language,
          summary: weeklySummary,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(
          data.message ||
            t(
              language,
              'Reflections are unavailable right now. Your local journal works offline anytime.',
              'Reflections abhi available nahi hain. Aapka local journal hamesha offline kaam karega.'
            )
        );
        return;
      }

      onSaveInsight({
        id: makeId('ins'),
        dateRange: weeklySummary.dateRange,
        pattern: data.pattern,
        win: data.win,
        suggestion: data.suggestion,
        language,
        generatedAt: data.generatedAt || new Date().toISOString(),
      });
    } catch {
      setErrorMsg(
        t(
          language,
          'You appear to be offline. Reconnect briefly to generate a weekly reflection.',
          'Lagta hai aap offline hain. Reflection ke liye thodi der internet se judein.'
        )
      );
    } finally {
      setLoading(false);
    }
  };

  // Combine journal entries + action notes for searchable archive
  const allEntries = useMemo(() => {
    const fromJournal = state.journalEntries.map((j) => ({
      id: j.id,
      date: j.date,
      text: j.text,
      source: j.source as string,
      createdAt: j.createdAt,
    }));
    const fromLogs = state.logs
      .filter((l) => l.note && l.note.trim())
      .map((l) => {
        const action = state.actions.find((a) => a.id === l.actionId);
        return {
          id: `ln_${l.id}`,
          date: l.date,
          text: l.note!,
          source: action ? action.fullVersion : 'Action note',
          createdAt: l.createdAt,
        };
      });

    const merged = [...fromJournal, ...fromLogs].sort((a, b) => b.date.localeCompare(a.date));
    const q = search.trim().toLowerCase();
    if (!q) return merged;
    return merged.filter(
      (item) => item.text.toLowerCase().includes(q) || item.source.toLowerCase().includes(q)
    );
  }, [search, state.actions, state.journalEntries, state.logs]);

  const latestInsight = state.insights[0];

  return (
    <div className="space-y-4 pb-6">
      <div className="pt-1">
        <h1 className="font-display text-[28px] leading-tight text-[#24302a] dark:text-[#f2f0fa]">
          {t(language, 'Reflect', 'Chintan')}
        </h1>
        <p className="text-xs text-[#59675f] dark:text-[#b9bdd8] mt-0.5">
          {t(language, 'Gentle patterns, never judgment', 'Pyaar se dekhein, bina kisi judgment ke')}
        </p>
      </div>

      {/* Segmented control */}
      <div className="grid grid-cols-2 gap-1 p-1 rounded-2xl glass-panel">
        <button
          onClick={() => setTab('insight')}
          className={`min-h-[44px] rounded-xl text-xs font-medium transition-all ${
            tab === 'insight'
              ? 'bg-[#587f68] text-white dark:bg-[#9ecbb0] dark:text-[#14172b] shadow-sm'
              : 'text-[#59675f] dark:text-[#b9bdd8]'
          }`}
        >
          {t(language, 'Weekly Insight', 'Weekly Insight')}
        </button>
        <button
          onClick={() => setTab('journal')}
          className={`min-h-[44px] rounded-xl text-xs font-medium transition-all ${
            tab === 'journal'
              ? 'bg-[#587f68] text-white dark:bg-[#9ecbb0] dark:text-[#14172b] shadow-sm'
              : 'text-[#59675f] dark:text-[#b9bdd8]'
          }`}
        >
          {t(language, 'Journal', 'Journal')}
        </button>
      </div>

      {tab === 'insight' ? (
        <div className="space-y-4">
          {/* Last 7 days snapshot */}
          <div className="glass-panel rounded-3xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#59675f] dark:text-[#b9bdd8]">
                {weeklySummary.dateRange}
              </span>
              <span className="text-xs text-[#7b8880] dark:text-[#888eae] tabular-nums">
                {weeklySummary.activeDays}/7 {t(language, 'active days', 'active din')}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-2xl bg-white/50 dark:bg-white/5 py-2.5">
                <p className="font-display text-xl text-[#24302a] dark:text-[#f2f0fa] tabular-nums">
                  {weeklySummary.totalVotes}
                </p>
                <p className="text-[11px] text-[#7b8880] dark:text-[#888eae]">
                  {t(language, 'Votes', 'Votes')}
                </p>
              </div>
              <div className="rounded-2xl bg-white/50 dark:bg-white/5 py-2.5">
                <p className="font-display text-xl text-[#24302a] dark:text-[#f2f0fa] tabular-nums">
                  {weeklySummary.avgMood !== null ? weeklySummary.avgMood.toFixed(1) : '—'}
                </p>
                <p className="text-[11px] text-[#7b8880] dark:text-[#888eae]">
                  {t(language, 'Avg mood', 'Avg mood')}
                </p>
              </div>
              <div className="rounded-2xl bg-white/50 dark:bg-white/5 py-2.5">
                <p className="font-display text-xl text-[#24302a] dark:text-[#f2f0fa] tabular-nums">
                  {weeklySummary.avgEnergy !== null ? weeklySummary.avgEnergy.toFixed(1) : '—'}
                </p>
                <p className="text-[11px] text-[#7b8880] dark:text-[#888eae]">
                  {t(language, 'Avg energy', 'Avg energy')}
                </p>
              </div>
            </div>

            <button
              onClick={() => {
                if (!state.settings.aiConsentGiven) {
                  setShowConsent(true);
                  return;
                }
                generateInsight();
              }}
              disabled={loading}
              className="w-full min-h-[48px] rounded-full bg-[#7e739e] dark:bg-[#b4a9dc] text-white dark:text-[#14172b] text-sm font-medium flex items-center justify-center gap-2 active:scale-[0.98] transition-transform disabled:opacity-60"
            >
              <Sparkles className="w-4 h-4" />
              <span>
                {loading
                  ? t(language, 'Listening to your week...', 'Aapka hafta samajh rahe hain...')
                  : t(language, 'Generate weekly insight', 'Weekly insight banayein')}
              </span>
            </button>
          </div>

          {/* First-time AI data sharing consent prompt */}
          {showConsent && !state.settings.aiConsentGiven && (
            <div className="glass-elevated rounded-3xl p-4 space-y-3 border border-[#7e739e]/35 dark:border-[#b4a9dc]/30">
              <p className="font-display text-base text-[#24302a] dark:text-[#f2f0fa]">
                {t(language, 'Before your first AI reflection', 'Pehle AI reflection se pehle')}
              </p>
              <p className="text-xs text-[#59675f] dark:text-[#b9bdd8] leading-relaxed">
                {t(
                  language,
                  'To write a gentle weekly reflection, your last 7 days of journal notes, action notes, identities, and check-in averages (mood, sleep, energy) are sent to Google Gemini. Your full history and sealed letters stay on this device.',
                  'Weekly reflection banane ke liye pichle 7 dinon ke journal notes, action notes, identities, aur check-in averages (mood, sleep, energy) Google Gemini ko bheje jayenge. Aapka baaki data aur sealed khat is device par hi rehte hain.'
                )}
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setShowConsent(false)}
                  className="min-h-[44px] rounded-full bg-black/5 dark:bg-white/10 text-xs font-medium text-[#24302a] dark:text-[#f2f0fa]"
                >
                  {t(language, 'Not now', 'Abhi nahi')}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onGrantAiConsent();
                    setShowConsent(false);
                    generateInsight();
                  }}
                  className="min-h-[44px] rounded-full bg-[#7e739e] dark:bg-[#b4a9dc] text-white dark:text-[#14172b] text-xs font-medium"
                >
                  {t(language, 'Allow & generate', 'Haan, banayein')}
                </button>
              </div>
            </div>
          )}

          {/* Graceful error message (no fake AI fallback) */}
          {errorMsg && (
            <div className="rounded-3xl p-4 bg-[#f7ece4] dark:bg-[#31283f] border border-[#e9b9a3]/45 dark:border-[#e9b9a3]/25 text-xs text-[#594438] dark:text-[#efd5c4] leading-relaxed">
              {errorMsg}
            </div>
          )}

          {/* Loading skeleton */}
          {loading && (
            <div className="glass-panel rounded-3xl p-5 space-y-3 animate-pulse">
              <div className="h-3 w-28 rounded-full bg-[#24302a]/10 dark:bg-white/10" />
              <div className="h-4 w-full rounded-full bg-[#24302a]/10 dark:bg-white/10" />
              <div className="h-4 w-5/6 rounded-full bg-[#24302a]/10 dark:bg-white/10" />
              <div className="h-3 w-20 rounded-full bg-[#24302a]/10 dark:bg-white/10 mt-3" />
              <div className="h-4 w-4/5 rounded-full bg-[#24302a]/10 dark:bg-white/10" />
            </div>
          )}

          {/* Latest Insight Card */}
          {!loading && latestInsight && (
            <div className="glass-panel rounded-3xl p-5 space-y-4">
              <div className="flex items-center justify-between text-xs text-[#7b8880] dark:text-[#888eae]">
                <span>{latestInsight.dateRange}</span>
                <span>{latestInsight.language === 'hi' ? 'Hinglish' : 'English'}</span>
              </div>

              <div className="space-y-3">
                <div>
                  <p className="text-[11px] font-medium text-[#587f68] dark:text-[#9ecbb0]">
                    {t(language, 'Pattern noticed', 'Ek pattern')}
                  </p>
                  <p className="text-sm text-[#24302a] dark:text-[#f2f0fa] leading-relaxed mt-0.5">
                    {latestInsight.pattern}
                  </p>
                </div>

                <div className="pt-2.5 border-t border-[#24302a]/8 dark:border-white/10">
                  <p className="text-[11px] font-medium text-[#a96b4d] dark:text-[#e9b9a3]">
                    {t(language, 'Quiet win', 'Is hafte ki jeet')}
                  </p>
                  <p className="text-sm text-[#24302a] dark:text-[#f2f0fa] leading-relaxed mt-0.5">
                    {latestInsight.win}
                  </p>
                </div>

                <div className="pt-2.5 border-t border-[#24302a]/8 dark:border-white/10">
                  <p className="text-[11px] font-medium text-[#7e739e] dark:text-[#b4a9dc]">
                    {t(language, 'Gentle suggestion', 'Chhota sujhav')}
                  </p>
                  <p className="text-sm text-[#24302a] dark:text-[#f2f0fa] leading-relaxed mt-0.5">
                    {latestInsight.suggestion}
                  </p>
                </div>
              </div>
            </div>
          )}

          {!loading && !latestInsight && !errorMsg && (
            <div className="glass-panel rounded-3xl p-6 text-center space-y-2">
              <p className="font-display text-base text-[#24302a] dark:text-[#f2f0fa]">
                {t(language, 'Your first reflection awaits', 'Aapka pehla reflection taiyaar hai')}
              </p>
              <p className="text-xs text-[#59675f] dark:text-[#b9bdd8] leading-relaxed">
                {t(
                  language,
                  'Tap above to turn your last 7 days of mood, energy, and notes into one calm insight (under 80 words).',
                  'Upar tap karke pichle 7 dinon ka ek chhota, calm insight banayein (80 words se kam).'
                )}
              </p>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-3.5">
          {/* Quick journal entry box */}
          <div className="glass-panel rounded-3xl p-4 space-y-2.5">
            <textarea
              value={newEntry}
              onChange={(e) => setNewEntry(e.target.value)}
              rows={3}
              placeholder={t(
                language,
                'Write a quiet note to yourself...',
                'Apne liye kuch shant lafz likhein...'
              )}
              className="w-full bg-transparent text-sm text-[#24302a] dark:text-[#f2f0fa] placeholder:text-[#7b8880]/70 resize-none focus:outline-none"
            />
            <div className="flex justify-end">
              <button
                disabled={!newEntry.trim()}
                onClick={() => {
                  onAddJournalEntry(newEntry, 'text');
                  setNewEntry('');
                }}
                className="min-h-[40px] px-4 rounded-full bg-[#587f68] dark:bg-[#9ecbb0] text-white dark:text-[#14172b] text-xs font-medium disabled:opacity-40"
              >
                {t(language, 'Save entry', 'Save karein')}
              </button>
            </div>
          </div>

          {/* Search input */}
          <div className="relative">
            <Search className="w-4 h-4 text-[#7b8880] absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t(language, 'Search journal entries...', 'Journal mein dhoondein...')}
              className="w-full min-h-[48px] glass-panel rounded-2xl pl-11 pr-4 text-sm text-[#24302a] dark:text-[#f2f0fa] placeholder:text-[#7b8880]/70 focus:outline-none focus:ring-2 focus:ring-[#587f68]/35"
            />
          </div>

          {/* Timeline */}
          {allEntries.length === 0 ? (
            <div className="glass-panel rounded-3xl p-6 text-center">
              <p className="font-display text-base text-[#24302a] dark:text-[#f2f0fa]">
                {t(language, 'No notes match yet', 'Abhi koi note nahi mila')}
              </p>
              <p className="text-xs text-[#59675f] dark:text-[#b9bdd8] mt-1">
                {t(language, 'Action notes and voice notes will collect here gently.', 'Aapke voice aur text notes yahan save honge.')}
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {allEntries.map((entry) => (
                <div key={entry.id} className="glass-panel rounded-3xl p-4 space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] text-[#7b8880] dark:text-[#888eae]">
                    <span>{formatShortDate(entry.date)}</span>
                    <span className="flex items-center gap-1 capitalize">
                      {entry.source === 'voice' ? (
                        <Mic className="w-3 h-3" />
                      ) : (
                        <PenLine className="w-3 h-3" />
                      )}
                      {entry.source === 'voice'
                        ? t(language, 'Voice note', 'Voice note')
                        : entry.source === 'text'
                          ? t(language, 'Journal', 'Journal')
                          : entry.source}
                    </span>
                  </div>
                  <p className="text-sm text-[#24302a] dark:text-[#f2f0fa] leading-relaxed">
                    {entry.text}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
