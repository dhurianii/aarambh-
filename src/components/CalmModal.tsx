import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { X } from 'lucide-react';
import type { Language } from '../types/aarambh';
import { t } from '../utils/i18n';

interface CalmModalProps {
  language: Language;
  onClose: () => void;
  onComplete: (seconds: number) => void;
}

const TOTAL_SECONDS = 60;
const CYCLE_SECONDS = 12; // 4 in + 2 hold + 6 out

const PHASE_STYLES: Record<'in' | 'hold' | 'out', { scale: number; duration: number }> = {
  in: { scale: 1, duration: 4 },
  hold: { scale: 1, duration: 2 },
  out: { scale: 0.62, duration: 6 },
};

function getPhase(elapsed: number): { key: 'in' | 'hold' | 'out'; index: number } {
  const inCycle = elapsed % CYCLE_SECONDS;
  const cycleIndex = Math.floor(elapsed / CYCLE_SECONDS);
  if (inCycle < 4) return { key: 'in', index: cycleIndex };
  if (inCycle < 6) return { key: 'hold', index: cycleIndex };
  return { key: 'out', index: cycleIndex };
}

/** A one-minute guided breathing pause. No scores, no pressure — just a soft circle. */
export function CalmModal({ language, onClose, onComplete }: CalmModalProps) {
  const [elapsed, setElapsed] = useState(0);
  const [started, setStarted] = useState(false);
  const [finished, setFinished] = useState(false);
  const completedRef = useRef(false);

  useEffect(() => {
    if (!started || finished) return;
    const id = window.setInterval(() => {
      setElapsed((e) => Math.min(TOTAL_SECONDS, Number((e + 0.2).toFixed(2))));
    }, 200);
    return () => window.clearInterval(id);
  }, [started, finished]);

  useEffect(() => {
    if (started && elapsed >= TOTAL_SECONDS && !finished) {
      setFinished(true);
      if (!completedRef.current) {
        completedRef.current = true;
        onComplete(TOTAL_SECONDS);
      }
    }
  }, [elapsed, finished, onComplete, started]);

  const phase = useMemo(() => getPhase(Math.max(0, elapsed - 0.01)), [elapsed]);
  const style = PHASE_STYLES[phase.key];
  const remaining = Math.max(0, Math.ceil(TOTAL_SECONDS - elapsed));
  const cycleDots = Math.ceil(TOTAL_SECONDS / CYCLE_SECONDS);

  const phaseLabel =
    !started
      ? t(language, 'Ready when you are', 'Jab aap taiyaar hon')
      : phase.key === 'in'
        ? t(language, 'Breathe in…', 'Saans lein…')
        : phase.key === 'hold'
          ? t(language, 'Hold gently', 'Dheere se rokein')
          : t(language, 'Breathe out…', 'Saans chhodein…');

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[65] bg-[#14172b]/80 backdrop-blur-md flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ y: 24, opacity: 0, scale: 0.97 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        exit={{ y: 24, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 260, damping: 26 }}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-[380px] rounded-[32px] p-6 text-center overflow-hidden bg-gradient-to-b from-[#eef4ee] via-[#faf3ec] to-[#eae6f5] dark:from-[#232a52] dark:via-[#2b2547] dark:to-[#1c2142] border border-white/60 dark:border-white/10 shadow-2xl"
      >
        <div className="absolute -top-14 -left-10 w-44 h-44 rounded-full bg-[#9ecbb0]/40 dark:bg-[#587f68]/25 blur-2xl pointer-events-none" />
        <div className="absolute -bottom-16 -right-10 w-44 h-44 rounded-full bg-[#e9b9a3]/45 dark:bg-[#7e739e]/25 blur-2xl pointer-events-none" />

        <div className="relative flex items-center justify-between">
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#587f68] dark:text-[#9ecbb0]">
            {t(language, '60-second calm reset', '60-second calm reset')}
          </p>
          <button
            onClick={onClose}
            aria-label="Close calm reset"
            className="w-10 h-10 rounded-full flex items-center justify-center text-[#59675f] dark:text-[#b9bdd8] hover:bg-black/5 dark:hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Breathing circle */}
        <div className="relative h-[232px] flex items-center justify-center my-1">
          <div
            className="absolute w-[196px] h-[196px] rounded-full border border-[#587f68]/20 dark:border-[#9ecbb0]/15"
            aria-hidden="true"
          />
          <motion.div
            className="w-[176px] h-[176px] rounded-full flex flex-col items-center justify-center text-white shadow-[0_18px_50px_rgba(88,127,104,0.35)]"
            style={{
              background:
                'radial-gradient(circle at 32% 28%, #a7d3b7 0%, #6f9a82 46%, #4f7560 100%)',
            }}
            animate={{ scale: started && !finished ? style.scale : 0.86 }}
            transition={{
              duration: started && !finished ? style.duration : 0.8,
              ease: [0.37, 0, 0.63, 1],
            }}
          >
            {finished ? (
              <>
                <span className="text-3xl leading-none" aria-hidden="true">
                  🌿
                </span>
                <span className="font-display text-lg mt-2">
                  {t(language, 'A little lighter', 'Thoda halka')}
                </span>
              </>
            ) : (
              <>
                <span className="font-display text-4xl leading-none tabular-nums">
                  {remaining}
                </span>
                <span className="text-[11px] mt-1 text-white/85">
                  {t(language, 'seconds', 'second')}
                </span>
              </>
            )}
          </motion.div>
        </div>

        <p className="relative font-display text-xl text-[#24302a] dark:text-[#f2f0fa]">
          {finished ? t(language, 'Calm minute complete', 'Calm minute poora hua') : phaseLabel}
        </p>

        {/* Cycle dots */}
        <div className="relative flex items-center justify-center gap-1.5 mt-3">
          {Array.from({ length: cycleDots }).map((_, idx) => {
            const active = started && !finished && Math.floor(elapsed / CYCLE_SECONDS) === idx;
            const doneDot = finished || elapsed >= (idx + 1) * CYCLE_SECONDS;
            return (
              <span
                key={idx}
                className={`h-1.5 rounded-full transition-all duration-500 ${
                  doneDot
                    ? 'w-6 bg-[#587f68] dark:bg-[#9ecbb0]'
                    : active
                      ? 'w-6 bg-[#c48b64] dark:bg-[#e9b9a3]'
                      : 'w-2.5 bg-[#24302a]/12 dark:bg-white/15'
                }`}
              />
            );
          })}
        </div>

        <p className="relative text-xs text-[#59675f] dark:text-[#b9bdd8] mt-3 leading-relaxed">
          {finished
            ? t(
                language,
                'Nothing to score. You gave yourself one quiet minute.',
                'Koi score nahi. Aapne khud ko ek shant minute diya.'
              )
            : t(
                language,
                'This is not another task. Just follow the circle: in 4, hold 2, out 6.',
                'Yeh koi aur task nahi hai. Bas gol saans lein: andar 4, roko 2, bahar 6.'
              )}
        </p>

        {finished ? (
          <button
            onClick={onClose}
            className="relative mt-4 w-full min-h-[48px] rounded-full bg-[#587f68] dark:bg-[#9ecbb0] text-white dark:text-[#14172b] text-sm font-medium"
          >
            {t(language, 'Back to my garden', 'Wapas garden par')}
          </button>
        ) : started ? (
          <button
            onClick={() => {
              if (elapsed >= 10 && !completedRef.current) {
                completedRef.current = true;
                onComplete(Math.round(elapsed));
              }
              onClose();
            }}
            className="relative mt-4 w-full min-h-[48px] rounded-full glass-panel text-[#59675f] dark:text-[#b9bdd8] text-sm font-medium"
          >
            {elapsed >= 10
              ? t(language, 'That is enough · finish', 'Itna kaafi hai · khatam')
              : t(language, 'Close', 'Band karein')}
          </button>
        ) : (
          <button
            onClick={() => setStarted(true)}
            className="relative mt-4 w-full min-h-[48px] rounded-full bg-[#587f68] dark:bg-[#9ecbb0] text-white dark:text-[#14172b] text-sm font-medium shadow-lg shadow-[#587f68]/20 active:scale-[0.98] transition-transform"
          >
            {t(language, 'Begin the minute', 'Minute shuru karein')}
          </button>
        )}
      </motion.div>
    </motion.div>
  );
}
