import type { AarambhState } from '../types/aarambh';
import { getBadges } from '../utils/joy';
import { t } from '../utils/i18n';

interface GardenBadgesProps {
  state: AarambhState;
}

/** Collectible bloom badges. A reason to come back and complete gentle goals. */
export function GardenBadges({ state }: GardenBadgesProps) {
  const { language } = state.settings;
  const badges = getBadges(state);
  const unlockedCount = badges.filter((b) => b.unlocked).length;

  return (
    <section className="glass-panel rounded-3xl p-4 space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-base text-[#24302a] dark:text-[#f2f0fa]">
          {t(language, 'Bloom badges', 'Bloom badges')}
        </h2>
        <span className="text-[11px] text-[#59675f] dark:text-[#b9bdd8] tabular-nums">
          {unlockedCount}/{badges.length} {t(language, 'collected', 'mile')}
        </span>
      </div>

      <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1">
        {badges.map((badge) => {
          const name = language === 'hi' ? badge.nameHi : badge.nameEn;
          const desc = language === 'hi' ? badge.descHi : badge.descEn;
          return (
            <div
              key={badge.id}
              title={desc}
              className={`shrink-0 w-[86px] rounded-2xl p-2.5 flex flex-col items-center text-center gap-1.5 border ${
                badge.unlocked
                  ? 'bg-gradient-to-b from-[#f6e7db] to-[#e9f1e6] dark:from-[#3a2c3c] dark:to-[#22343d] border-[#e9b9a3]/50 dark:border-white/12'
                  : 'bg-white/35 dark:bg-white/4 border-transparent opacity-70'
              }`}
            >
              <div
                className={`relative w-12 h-12 rounded-full flex items-center justify-center text-2xl ${
                  badge.unlocked
                    ? 'bg-white/80 dark:bg-white/12 shadow-sm'
                    : 'bg-[#24302a]/6 dark:bg-white/8 grayscale'
                }`}
              >
                <span aria-hidden="true">{badge.unlocked ? badge.emoji : '🔒'}</span>
                {!badge.unlocked && (
                  <span className="absolute inset-x-2 bottom-1.5 h-1 rounded-full bg-[#24302a]/10 dark:bg-white/15 overflow-hidden">
                    <span
                      className="block h-full rounded-full bg-[#587f68] dark:bg-[#9ecbb0]"
                      style={{ width: `${Math.round(badge.progress * 100)}%` }}
                    />
                  </span>
                )}
              </div>
              <p className="text-[10px] font-medium leading-tight text-[#24302a] dark:text-[#f2f0fa]">
                {name}
              </p>
              <p className="text-[9px] leading-tight text-[#7b8880] dark:text-[#888eae] line-clamp-2">
                {desc}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
