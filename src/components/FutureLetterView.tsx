import { useEffect, useState } from 'react';
import { Lock, Plus, Unlock, X } from 'lucide-react';
import type { AarambhState } from '../types/aarambh';
import { addDays, formatShortDate, getCountdownTo, toDateKey } from '../utils/dates';
import { t } from '../utils/i18n';

interface FutureLetterViewProps {
  state: AarambhState;
  onAddLetter: (title: string, content: string, unlockDate: string) => void;
}

export function FutureLetterView({ state, onAddLetter }: FutureLetterViewProps) {
  const { language } = state.settings;
  const [countdown, setCountdown] = useState(() => getCountdownTo('2027-12-31'));
  const [composerOpen, setComposerOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [unlockDate, setUnlockDate] = useState(addDays(toDateKey(), 30));
  const [openLetterId, setOpenLetterId] = useState<string | null>(null);

  useEffect(() => {
    const id = window.setInterval(() => {
      setCountdown(getCountdownTo('2027-12-31'));
    }, 30000);
    return () => window.clearInterval(id);
  }, []);

  const todayKey = toDateKey();

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() || !unlockDate) return;
    onAddLetter(title, content, unlockDate);
    setTitle('');
    setContent('');
    setComposerOpen(false);
  };

  return (
    <div className="space-y-4 pb-4">
      {/* Main 2027 Vault Countdown */}
      <div className="rounded-3xl p-5 bg-gradient-to-br from-[#e7e2f4] via-[#f4e5dc] to-[#e1eee6] dark:from-[#262447] dark:via-[#36293d] dark:to-[#20333b] border border-[#24302a]/8 dark:border-white/10 text-center space-y-2.5">
        <div className="w-12 h-12 rounded-full mx-auto bg-gradient-to-br from-[#c96e5f] to-[#984942] flex items-center justify-center shadow-md border-2 border-[#f2cec4]/60">
          <Lock className="w-5 h-5 text-[#fcebe6]" />
        </div>
        <h3 className="font-display text-xl text-[#24302a] dark:text-[#f2f0fa]">
          {t(language, 'Unlocks Dec 31, 2027', '31 Dec 2027 ko khulega')}
        </h3>
        {!countdown.isUnlocked ? (
          <div className="flex items-center justify-center gap-4 pt-1 tabular-nums">
            <div>
              <p className="font-display text-2xl text-[#24302a] dark:text-[#f2f0fa]">{countdown.days}</p>
              <p className="text-[11px] text-[#59675f] dark:text-[#b9bdd8]">{t(language, 'days', 'din')}</p>
            </div>
            <span className="text-[#7b8880]" aria-hidden="true">·</span>
            <div>
              <p className="font-display text-2xl text-[#24302a] dark:text-[#f2f0fa]">{countdown.hours}</p>
              <p className="text-[11px] text-[#59675f] dark:text-[#b9bdd8]">{t(language, 'hours', 'ghante')}</p>
            </div>
            <span className="text-[#7b8880]" aria-hidden="true">·</span>
            <div>
              <p className="font-display text-2xl text-[#24302a] dark:text-[#f2f0fa]">{countdown.minutes}</p>
              <p className="text-[11px] text-[#59675f] dark:text-[#b9bdd8]">{t(language, 'mins', 'min')}</p>
            </div>
          </div>
        ) : (
          <p className="text-sm text-[#587f68] dark:text-[#9ecbb0]">
            {t(language, 'The seal has opened.', 'Aaj yeh khat khul chuka hai.')}
          </p>
        )}
      </div>

      {/* New Time Capsule trigger */}
      {!composerOpen ? (
        <button
          onClick={() => setComposerOpen(true)}
          className="w-full min-h-[48px] rounded-full bg-[#7e739e] dark:bg-[#b4a9dc] text-white dark:text-[#14172b] text-sm font-medium flex items-center justify-center gap-2"
        >
          <Plus className="w-4 h-4" />
          {t(language, 'Seal a monthly time capsule', 'Naya time capsule seal karein')}
        </button>
      ) : (
        <form onSubmit={handleSave} className="glass-panel rounded-3xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="font-display text-base text-[#24302a] dark:text-[#f2f0fa]">
              {t(language, 'New time capsule', 'Naya time capsule')}
            </h4>
            <button
              type="button"
              onClick={() => setComposerOpen(false)}
              aria-label="Cancel"
              className="w-9 h-9 rounded-full flex items-center justify-center text-[#59675f]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={t(language, 'Title (e.g. April check-in)', 'Title (jaise April check-in)')}
            className="w-full min-h-[46px] rounded-2xl px-3.5 bg-white/75 dark:bg-[#14172b]/75 border border-[#24302a]/10 dark:border-white/10 text-sm text-[#24302a] dark:text-[#f2f0fa]"
          />
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={4}
            placeholder={t(language, 'Write something kind to your future self...', 'Aane wale kal ke liye kuch pyaara likhein...')}
            className="w-full rounded-2xl p-3.5 bg-white/75 dark:bg-[#14172b]/75 border border-[#24302a]/10 dark:border-white/10 text-sm text-[#24302a] dark:text-[#f2f0fa] resize-none"
          />
          <div className="flex items-center justify-between gap-3">
            <label className="text-xs text-[#59675f] dark:text-[#b9bdd8]">
              {t(language, 'Unlock date', 'Unlock date')}
            </label>
            <input
              type="date"
              min={addDays(todayKey, 1)}
              value={unlockDate}
              onChange={(e) => setUnlockDate(e.target.value)}
              className="min-h-[44px] rounded-2xl px-3 bg-white/75 dark:bg-[#14172b]/75 border border-[#24302a]/10 dark:border-white/10 text-xs text-[#24302a] dark:text-[#f2f0fa]"
            />
          </div>
          <button
            type="submit"
            disabled={!content.trim()}
            className="w-full min-h-[48px] rounded-full bg-[#587f68] dark:bg-[#9ecbb0] text-white dark:text-[#14172b] text-sm font-medium disabled:opacity-45"
          >
            {t(language, 'Seal safely', 'Seal karein')}
          </button>
        </form>
      )}

      {/* Vault List */}
      <div className="space-y-3">
        {state.letters.length === 0 ? (
          <div className="glass-panel rounded-3xl p-6 text-center text-xs text-[#59675f] dark:text-[#b9bdd8]">
            {t(language, 'No letters sealed yet. Write your first note above.', 'Abhi koi khat seal nahi hai.')}
          </div>
        ) : (
          state.letters.map((ltr) => {
            const isUnlocked = ltr.unlockDate <= todayKey;
            const isOpen = openLetterId === ltr.id;

            return (
              <div key={ltr.id} className="glass-panel rounded-3xl p-4 space-y-2.5 overflow-hidden">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-display text-base text-[#24302a] dark:text-[#f2f0fa]">
                      {ltr.title}
                    </p>
                    <p className="text-[11px] text-[#7b8880] dark:text-[#888eae] tabular-nums">
                      {isUnlocked
                        ? t(language, `Unlocked · ${formatShortDate(ltr.unlockDate)}`, `Khul gaya · ${formatShortDate(ltr.unlockDate)}`)
                        : t(language, `Sealed until ${ltr.unlockDate}`, `${ltr.unlockDate} tak sealed`)}
                    </p>
                  </div>
                  <div className="w-8 h-8 rounded-full bg-[#7e739e]/14 dark:bg-[#b4a9dc]/18 flex items-center justify-center shrink-0">
                    {isUnlocked ? (
                      <Unlock className="w-4 h-4 text-[#587f68] dark:text-[#9ecbb0]" />
                    ) : (
                      <Lock className="w-4 h-4 text-[#7e739e] dark:text-[#b4a9dc]" />
                    )}
                  </div>
                </div>

                {isUnlocked ? (
                  <>
                    <button
                      onClick={() => setOpenLetterId(isOpen ? null : ltr.id)}
                      className="text-xs font-medium text-[#587f68] dark:text-[#9ecbb0] underline underline-offset-4 min-h-[36px]"
                    >
                      {isOpen ? t(language, 'Hide letter', 'Band karein') : t(language, 'Read unlocked note', 'Khat padhein')}
                    </button>
                    {isOpen && (
                      <p className="text-sm text-[#24302a] dark:text-[#f2f0fa] leading-relaxed whitespace-pre-wrap pt-1 border-t border-[#24302a]/8 dark:border-white/10">
                        {ltr.content}
                      </p>
                    )}
                  </>
                ) : (
                  <div className="relative rounded-2xl bg-white/40 dark:bg-white/5 p-3 select-none">
                    <p className="text-xs leading-relaxed text-[#24302a]/70 dark:text-white/70 blur-[5px] pointer-events-none">
                      {ltr.content}
                    </p>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="text-[11px] font-medium text-[#524872] dark:text-[#e2dcf7] bg-white/80 dark:bg-[#191d35]/85 px-3 py-1 rounded-full">
                        {t(language, 'Sealed & non-editable', 'Sealed — samay par khulega')}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
