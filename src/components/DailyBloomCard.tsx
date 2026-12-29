import { motion } from 'framer-motion';
import { Check } from 'lucide-react';
import type { Language } from '../types/aarambh';
import { BLOOM_QUESTS, getDailyQuest } from '../utils/joy';
import { t } from '../utils/i18n';

interface DailyBloomCardProps {
  language: Language;
  todayKey: string;
  done: boolean;
  totalDone: number;
  onComplete: (questId: number) => void;
}

/** One fresh, tiny quest each day — something fun to open the app for. */
export function DailyBloomCard({ language, todayKey, done, totalDone, onComplete }: DailyBloomCardProps) {
  const quest = getDailyQuest(todayKey);

  return (
    <section className="relative overflow-hidden rounded-3xl p-4 bg-gradient-to-br from-[#fbe7da] via-[#f8efe6] to-[#e8f1e7] dark:from-[#3a2c3c] dark:via-[#2c2a44] dark:to-[#22343d] border border-[#e9b9a3]/45 dark:border-white/10">
      <div className="absolute -top-10 -right-8 w-32 h-32 rounded-full bg-white/40 dark:bg-white/5 blur-2xl pointer-events-none" />
      <div className="relative flex items-start justify-between gap-3">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#a96b4d] dark:text-[#f0c5aa]">
            {t(language, "Today's tiny quest", 'Aaj ka chhota quest')}
          </p>
          <p className="font-display text-lg text-[#24302a] dark:text-[#f2f0fa] leading-tight mt-0.5">
            {language === 'hi' ? quest.titleHi : quest.titleEn}
          </p>
        </div>
        <span className="text-[10px] px-2.5 py-1 rounded-full bg-white/70 dark:bg-white/10 text-[#7b5b46] dark:text-[#f0d5c5] whitespace-nowrap tabular-nums">
          🌼 {totalDone} {t(language, 'blooms', 'phool')}
        </span>
      </div>

      <div className="relative mt-3 flex items-start gap-3">
        <div className="w-14 h-14 rounded-2xl bg-white/75 dark:bg-white/10 flex items-center justify-center text-3xl shrink-0 shadow-sm">
          <span aria-hidden="true">{quest.emoji}</span>
        </div>
        <p className="text-[13px] text-[#3d4b43] dark:text-[#d5d8ee] leading-relaxed pt-1">
          {language === 'hi' ? quest.hi : quest.en}
        </p>
      </div>

      <div className="relative mt-3.5">
        {done ? (
          <motion.div
            initial={{ scale: 0.96, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="min-h-[44px] rounded-2xl bg-[#587f68]/15 dark:bg-[#9ecbb0]/15 text-[#355644] dark:text-[#cbe6d6] text-xs font-medium flex items-center justify-center gap-1.5 px-3"
          >
            <Check className="w-4 h-4" />
            {t(language, 'Planted for today. A new quest comes tomorrow.', 'Aaj ka ho gaya. Kal ek naya quest aayega.')}
          </motion.div>
        ) : (
          <button
            onClick={() => onComplete(quest.id)}
            className="w-full min-h-[46px] rounded-2xl bg-gradient-to-r from-[#587f68] to-[#6f9a82] dark:from-[#9ecbb0] dark:to-[#7fb79a] text-white dark:text-[#14172b] text-sm font-medium active:scale-[0.98] transition-transform flex items-center justify-center gap-2 shadow-sm"
          >
            {t(language, 'I did it · plant a bloom', 'Maine kiya · phool khilayein')}
            <span aria-hidden="true">{quest.emoji}</span>
          </button>
        )}
      </div>
    </section>
  );
}

export const BLOOM_QUEST_COUNT = BLOOM_QUESTS.length;
