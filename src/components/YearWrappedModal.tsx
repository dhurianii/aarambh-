import { useMemo, useRef, useState } from 'react';
import { toPng } from 'html-to-image';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Download, X } from 'lucide-react';
import { Area, AreaChart, ResponsiveContainer, XAxis, YAxis } from 'recharts';
import type { AarambhState } from '../types/aarambh';
import { t } from '../utils/i18n';
import {
  getBestComeback,
  getConsistencyLast30Days,
  getLongestRun,
  getMoodTrendSeries,
  getMostProductiveWeekday,
  getPlantStage,
  getTopIdentity,
  getTotalPoints,
  getVotesForIdentity,
} from '../utils/scoring';
import { PlantSVG } from './PlantSVG';

interface YearWrappedModalProps {
  state: AarambhState;
  onClose: () => void;
  onToast: (text: string, tone?: 'sage' | 'peach' | 'dusk') => void;
}

export function YearWrappedModal({ state, onClose, onToast }: YearWrappedModalProps) {
  const { language, gardenTheme, gardenName } = state.settings;
  const [slide, setSlide] = useState(0);
  const [exporting, setExporting] = useState(false);
  const slideRef = useRef<HTMLDivElement>(null);

  const metrics = useMemo(() => {
    const totalVotes = state.logs.length;
    const totalPoints = getTotalPoints(state.logs, state.comebacks);
    const longestRun = getLongestRun(state.logs);
    const bestComeback = getBestComeback(state.comebacks);
    const productiveDay = getMostProductiveWeekday(state.logs);
    const moodTrend = getMoodTrendSeries(state.checkins);
    const topId = getTopIdentity(state.identities, state.actions, state.logs);
    const consistency = getConsistencyLast30Days(state.logs);
    return { totalVotes, totalPoints, longestRun, bestComeback, productiveDay, moodTrend, topId, consistency };
  }, [state]);

  const totalSlides = 8;

  const slideStyles = [
    'from-[#dcebe2] via-[#eff3eb] to-[#d9e5f0] dark:from-[#1f3137] dark:via-[#1e2640] dark:to-[#272748]',
    'from-[#e8e1f2] via-[#f4e9e4] to-[#e1eee6] dark:from-[#292647] dark:via-[#36293d] dark:to-[#213339]',
    'from-[#f8e3d6] via-[#f5ece4] to-[#e5e0f0] dark:from-[#3d2d3a] dark:via-[#2c2842] dark:to-[#222c40]',
    'from-[#dde8df] via-[#eef2e8] to-[#f4dfcf] dark:from-[#213434] dark:via-[#252c44] dark:to-[#382f3c]',
    'from-[#e2e0f2] via-[#edf0f5] to-[#dcebe2] dark:from-[#242646] dark:via-[#1f2c40] dark:to-[#1d3238]',
    'from-[#f4e0cf] via-[#f7eee6] to-[#e2e9e2] dark:from-[#382c36] dark:via-[#292c40] dark:to-[#1f3338]',
    'from-[#d8eae2] via-[#edf2ea] to-[#e6e0f2] dark:from-[#1e3236] dark:via-[#242b44] dark:to-[#2c2648]',
    'from-[#e9e3f4] via-[#f6e8df] to-[#dfece3] dark:from-[#29264a] dark:via-[#342a3d] dark:to-[#1e3038]',
  ];

  const handleExportSlide = async () => {
    if (!slideRef.current) return;
    setExporting(true);
    try {
      const dataUrl = await toPng(slideRef.current, { cacheBust: true, pixelRatio: 2 });
      const link = document.createElement('a');
      link.download = `aarambh-wrapped-slide-${slide + 1}.png`;
      link.href = dataUrl;
      link.click();
      onToast(t(language, 'Slide saved as image', 'Slide image save ho gayi'), 'sage');
    } catch {
      onToast(t(language, 'Could not export slide', 'Slide export nahi ho payi'), 'peach');
    } finally {
      setExporting(false);
    }
  };

  const next = () => setSlide((s) => Math.min(totalSlides - 1, s + 1));
  const prev = () => setSlide((s) => Math.max(0, s - 1));

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[60] bg-[#14172b]/85 backdrop-blur-md flex items-center justify-center p-3"
    >
      <div className="relative w-full max-w-[406px] h-[min(760px,92vh)] flex flex-col">
        {/* Progress bars */}
        <div className="flex gap-1 px-2 mb-2.5">
          {Array.from({ length: totalSlides }).map((_, idx) => (
            <button
              key={idx}
              onClick={() => setSlide(idx)}
              aria-label={`Go to slide ${idx + 1}`}
              className="flex-1 h-1.5 rounded-full bg-white/25 overflow-hidden"
            >
              <div
                className={`h-full bg-white transition-all duration-300 ${
                  idx <= slide ? 'w-full' : 'w-0'
                }`}
              />
            </button>
          ))}
        </div>

        {/* Close & Preview note */}
        <div className="flex items-center justify-between px-2 mb-2 text-white/85">
          <span className="text-xs">
            {t(language, 'Year Wrapped · Preview (unlocks Dec 31)', 'Year Wrapped · Preview (31 Dec)')}
          </span>
          <button
            onClick={onClose}
            aria-label="Close Year Wrapped"
            className="w-10 h-10 rounded-full bg-white/15 flex items-center justify-center text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Slide Card */}
        <div className="relative flex-1 rounded-[32px] overflow-hidden shadow-2xl">
          <div
            ref={slideRef}
            className={`w-full h-full bg-gradient-to-br ${slideStyles[slide]} p-7 flex flex-col justify-between`}
          >
            <div className="flex items-center justify-between text-xs text-[#4f5d55] dark:text-[#c7cae2]">
              <span className="font-display text-sm">Aarambh</span>
              <span className="tabular-nums">{new Date().getFullYear()}</span>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={slide}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.28 }}
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.2}
                onDragEnd={(_e, info) => {
                  if (info.offset.x < -55) next();
                  if (info.offset.x > 55) prev();
                }}
                className="my-auto text-center space-y-4"
              >
                {slide === 0 && (
                  <>
                    <p className="text-xs text-[#59675f] dark:text-[#b9bdd8]">
                      {t(language, 'Quiet votes cast this year', 'Is saal diye gaye votes')}
                    </p>
                    <p className="font-display text-7xl text-[#24302a] dark:text-[#f2f0fa] tabular-nums">
                      {metrics.totalVotes}
                    </p>
                    <p className="text-sm text-[#4f5d55] dark:text-[#c7cae2] max-w-[260px] mx-auto leading-relaxed">
                      {t(
                        language,
                        `Every small act added up to ${metrics.totalPoints} gentle points.`,
                        `Har chhote step ne milkar ${metrics.totalPoints} points banaye.`
                      )}
                    </p>
                  </>
                )}

                {slide === 1 && (
                  <>
                    <p className="text-xs text-[#59675f] dark:text-[#b9bdd8]">
                      {t(language, 'Longest consistency run', 'Sabse lamba steady daur')}
                    </p>
                    <p className="font-display text-7xl text-[#24302a] dark:text-[#f2f0fa] tabular-nums">
                      {metrics.longestRun}
                    </p>
                    <p className="text-sm text-[#4f5d55] dark:text-[#c7cae2]">
                      {t(
                        language,
                        `days showing up gently (${metrics.consistency} of last 30 days)`,
                        `lagatar din (${metrics.consistency}/30 recent days)`
                      )}
                    </p>
                  </>
                )}

                {slide === 2 && (
                  <>
                    <p className="text-xs text-[#59675f] dark:text-[#b9bdd8]">
                      {t(language, 'Best comeback', 'Sabse pyaara comeback')}
                    </p>
                    <p className="font-display text-5xl text-[#24302a] dark:text-[#f2f0fa]">
                      {metrics.bestComeback
                        ? `${metrics.bestComeback.missedDays} days paused`
                        : t(language, 'Always steady', 'Hamesha steady')}
                    </p>
                    <p className="text-sm text-[#4f5d55] dark:text-[#c7cae2] max-w-[260px] mx-auto leading-relaxed">
                      {metrics.bestComeback
                        ? t(
                            language,
                            'And you still chose to return softly. That is real strength.',
                            'Aur aap phir bhi pyaar se laut aaye. Yehi asli taqat hai.'
                          )
                        : t(
                            language,
                            'Your rhythm stayed gentle whenever life got busy.',
                            'Busy dinon mein bhi aapka rhythm bana raha.'
                          )}
                    </p>
                  </>
                )}

                {slide === 3 && (
                  <>
                    <p className="text-xs text-[#59675f] dark:text-[#b9bdd8]">
                      {t(language, 'Most productive weekday', 'Sabse active din')}
                    </p>
                    <p className="font-display text-5xl text-[#24302a] dark:text-[#f2f0fa]">
                      {metrics.productiveDay?.day || t(language, 'Every day', 'Har din')}
                    </p>
                    <p className="text-sm text-[#4f5d55] dark:text-[#c7cae2] tabular-nums">
                      {metrics.productiveDay
                        ? `${metrics.productiveDay.count} votes cast on ${metrics.productiveDay.day}s`
                        : t(language, 'Log a few days to discover your natural rhythm.', 'Kuch din log karke apna rhythm dekhein.')}
                    </p>
                  </>
                )}

                {slide === 4 && (
                  <>
                    <p className="text-xs text-[#59675f] dark:text-[#b9bdd8]">
                      {t(language, 'Mood trend line', 'Mood ka safar')}
                    </p>
                    <div className="h-[190px] w-full pt-2">
                      {metrics.moodTrend.length >= 2 ? (
                        <ResponsiveContainer width="100%" height="100%">
                          <AreaChart data={metrics.moodTrend}>
                            <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#7b8880' }} axisLine={false} tickLine={false} />
                            <YAxis domain={[1, 5]} hide />
                            <Area
                              type="monotone"
                              dataKey="mood"
                              stroke="#587f68"
                              strokeWidth={2.5}
                              fill="#587f68"
                              fillOpacity={0.2}
                            />
                          </AreaChart>
                        </ResponsiveContainer>
                      ) : (
                        <div className="h-full flex items-center justify-center text-xs text-[#59675f] dark:text-[#b9bdd8]">
                          {t(language, 'Log a few check-ins to reveal your curve.', 'Kuch check-ins ke baad mood graph dikhega.')}
                        </div>
                      )}
                    </div>
                    <p className="text-xs text-[#4f5d55] dark:text-[#c7cae2]">
                      {t(language, 'Moods rise and dip — both belong in a human year.', 'Mood upar-neeche hota hai — dono natural hain.')}
                    </p>
                  </>
                )}

                {slide === 5 && (
                  <>
                    <p className="text-xs text-[#59675f] dark:text-[#b9bdd8]">
                      {t(language, 'Top identity nurtured', 'Sabse pyaari identity')}
                    </p>
                    <p className="font-display text-3xl leading-snug text-[#24302a] dark:text-[#f2f0fa] max-w-[270px] mx-auto">
                      {metrics.topId?.identity.statement || t(language, 'Still unfolding', 'Abhi ban rahi hai')}
                    </p>
                    {metrics.topId && (
                      <p className="text-sm text-[#4f5d55] dark:text-[#c7cae2] tabular-nums">
                        {metrics.topId.votes} votes · Stage {getPlantStage(metrics.topId.votes) + 1}
                      </p>
                    )}
                  </>
                )}

                {slide === 6 && (
                  <>
                    <p className="text-xs text-[#59675f] dark:text-[#b9bdd8]">
                      {gardenName}
                    </p>
                    <div className="flex items-end justify-center gap-1 py-4">
                      {state.identities.slice(0, 3).map((id, i) => (
                        <PlantSVG
                          key={id.id}
                          stage={getPlantStage(getVotesForIdentity(id.id, state.actions, state.logs))}
                          theme={gardenTheme}
                          variant={i}
                          size={i === 1 ? 116 : 92}
                        />
                      ))}
                      {state.identities.length === 0 && (
                        <PlantSVG stage={2} theme={gardenTheme} size={116} />
                      )}
                    </div>
                    <p className="text-sm text-[#4f5d55] dark:text-[#c7cae2]">
                      {t(language, 'Grown with patience, not perfection.', 'Sabr se uga, perfection se nahi.')}
                    </p>
                  </>
                )}

                {slide === 7 && (
                  <>
                    <p className="font-display italic text-2xl leading-relaxed text-[#24302a] dark:text-[#f2f0fa] max-w-[270px] mx-auto">
                      {t(
                        language,
                        '“You never broke your year. You just learned how to return softly.”',
                        '“Aapne apna saal kabhi nahi toda. Aapne bas pyaar se lautna seekh liya.”'
                      )}
                    </p>
                    <p className="text-xs text-[#59675f] dark:text-[#b9bdd8] pt-2">
                      {t(language, 'Here is to a kind next beginning.', 'Ek naye, calm Aarambh ke naam.')}
                    </p>
                  </>
                )}
              </motion.div>
            </AnimatePresence>

            <div className="text-center text-[11px] text-[#59675f]/80 dark:text-[#b9bdd8]/75 tabular-nums">
              {slide + 1} / {totalSlides}
            </div>
          </div>

          {/* Invisible tap zones for story navigation */}
          <button
            onClick={prev}
            aria-label="Previous slide"
            className="absolute inset-y-12 left-0 w-1/4 focus:outline-none"
          />
          <button
            onClick={next}
            aria-label="Next slide"
            className="absolute inset-y-12 right-0 w-1/4 focus:outline-none"
          />
        </div>

        {/* Bottom action controls */}
        <div className="flex items-center justify-between gap-3 mt-3 px-1">
          <button
            onClick={prev}
            disabled={slide === 0}
            aria-label="Previous"
            className="w-12 h-12 rounded-full bg-white/15 text-white flex items-center justify-center disabled:opacity-30"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <button
            onClick={handleExportSlide}
            disabled={exporting}
            className="flex-1 min-h-[48px] rounded-full bg-white text-[#24302a] text-sm font-medium flex items-center justify-center gap-2 disabled:opacity-60"
          >
            <Download className="w-4 h-4" />
            <span>{exporting ? t(language, 'Saving...', 'Save...') : t(language, 'Share slide', 'Slide save karein')}</span>
          </button>

          <button
            onClick={next}
            disabled={slide === totalSlides - 1}
            aria-label="Next"
            className="w-12 h-12 rounded-full bg-white/15 text-white flex items-center justify-center disabled:opacity-30"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}
