import type { Language } from '../types/aarambh';
import { getDailyQuote } from '../utils/joy';

interface QuoteCardProps {
  language: Language;
  dateKey: string;
}

/** A small "motivational card" with a quiet dusk landscape and one line for today. */
export function QuoteCard({ language, dateKey }: QuoteCardProps) {
  const quote = getDailyQuote(dateKey);
  return (
    <div className="relative overflow-hidden rounded-3xl min-h-[148px] p-4 flex flex-col justify-between text-white bg-gradient-to-br from-[#2a3550] via-[#3b3452] to-[#835f55] dark:from-[#1e2547] dark:via-[#322a4e] dark:to-[#5d4148] border border-white/10 shadow-[0_14px_40px_rgba(36,48,42,0.18)]">
      {/* Simple dusk landscape silhouette */}
      <svg
        viewBox="0 0 400 120"
        preserveAspectRatio="none"
        className="absolute inset-x-0 bottom-0 w-full h-[104px] pointer-events-none"
        aria-hidden="true"
      >
        <circle cx="305" cy="46" r="26" fill="#f6c79a" opacity="0.55" />
        <path d="M0 92 Q90 60 180 88 T400 78 L400 120 L0 120 Z" fill="#1f2a3d" opacity="0.65" />
        <path d="M0 104 Q120 78 230 100 T400 94 L400 120 L0 120 Z" fill="#161e30" opacity="0.8" />
        <path d="M120 120 Q200 84 262 120 Z" fill="#0f1626" opacity="0.85" />
      </svg>

      <p className="relative text-[10px] uppercase tracking-[0.18em] text-white/65">
        {language === 'hi' ? 'Aaj ki ek line' : 'One line for today'}
      </p>
      <p className="relative font-display italic text-[15px] leading-snug pr-16 mt-2">
        “{language === 'hi' ? quote.hi : quote.en}”
      </p>
      <p className="relative text-[11px] text-white/70 mt-2 self-end">
        — {language === 'hi' ? quote.authorHi : quote.authorEn}
      </p>
    </div>
  );
}
