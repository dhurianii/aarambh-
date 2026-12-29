import { useRef, useState } from 'react';
import { toPng } from 'html-to-image';
import { AnimatePresence, motion } from 'framer-motion';
import { Minus, Plus, Share2, X } from 'lucide-react';
import type { AarambhState, GardenTheme, Identity } from '../types/aarambh';
import { getTimeOfDayBucket, toDateKey } from '../utils/dates';
import { GARDEN_THEME_META, LIFE_AREA_LABELS, STAGE_NAMES, t } from '../utils/i18n';
import {
  getConsistencyLast30Days,
  getNextStageVotes,
  getPlantDroopLevel,
  getPlantStage,
  getTotalPoints,
  getVotesForIdentity,
  isPlantRecentlyRevived,
} from '../utils/scoring';
import { PlantSVG } from './PlantSVG';
import { GardenBadges } from './GardenBadges';

interface GardenViewProps {
  state: AarambhState;
  onUpdateTheme: (theme: GardenTheme) => void;
  onToast: (text: string, tone?: 'sage' | 'peach' | 'dusk') => void;
}

const SKY_GRADIENTS: Record<ReturnType<typeof getTimeOfDayBucket>, string> = {
  dawn: 'from-[#f4d7cb] via-[#e9e2eb] to-[#dce7e2]',
  day: 'from-[#d9ebe7] via-[#edf2ea] to-[#dce8d8]',
  golden: 'from-[#f2d6b8] via-[#f6e8d4] to-[#dfdcca]',
  dusk: 'from-[#7d79a3] via-[#b8a5c2] to-[#d9c2bc]',
  night: 'from-[#1c2142] via-[#2c3158] to-[#303d4d]',
};

const GROUND_COLORS: Record<GardenTheme, string> = {
  zen: 'bg-gradient-to-b from-[#cfdcd1] to-[#b8cbbd] dark:from-[#263638] dark:to-[#1e2c30]',
  tropical: 'bg-gradient-to-b from-[#a7c9b1] to-[#87b097] dark:from-[#203834] dark:to-[#172c2a]',
  desert: 'bg-gradient-to-b from-[#ebd1b3] to-[#d9b793] dark:from-[#463630] dark:to-[#352825]',
  himalayan: 'bg-gradient-to-b from-[#c7d2df] to-[#aebdcb] dark:from-[#262f46] dark:to-[#1d2538]',
};

export function GardenView({ state, onUpdateTheme, onToast }: GardenViewProps) {
  const { language, gardenTheme, gardenName } = state.settings;
  const [zoom, setZoom] = useState(1);
  const [selectedIdentity, setSelectedIdentity] = useState<Identity | null>(null);
  const [exporting, setExporting] = useState(false);
  const captureRef = useRef<HTMLDivElement>(null);

  const todayKey = toDateKey();
  const timeBucket = getTimeOfDayBucket();
  const consistency = getConsistencyLast30Days(state.logs, todayKey);
  const totalVotes = state.logs.length;
  const totalPoints = getTotalPoints(state.logs, state.comebacks);
  const revived = isPlantRecentlyRevived(state.comebacks, todayKey);

  const handleShare = async () => {
    if (!captureRef.current) return;
    setExporting(true);
    try {
      const dataUrl = await toPng(captureRef.current, {
        cacheBust: true,
        pixelRatio: 2,
      });
      const link = document.createElement('a');
      link.download = `${gardenName.toLowerCase().replace(/\s+/g, '-')}-aarambh.png`;
      link.href = dataUrl;
      link.click();
      onToast(t(language, 'Garden saved as PNG card', 'Garden PNG card save ho gaya'), 'sage');
    } catch {
      onToast(t(language, 'Could not export image right now', 'Image export nahi ho payi'), 'peach');
    } finally {
      setExporting(false);
    }
  };

  const isDarkSky = timeBucket === 'night' || timeBucket === 'dusk';

  return (
    <div className="space-y-4 pb-6">
      <div className="flex items-start justify-between pt-1">
        <div>
          <h1 className="font-display text-[28px] leading-tight text-[#24302a] dark:text-[#f2f0fa]">
            {gardenName}
          </h1>
          <p className="text-xs text-[#59675f] dark:text-[#b9bdd8] mt-1 tabular-nums">
            {totalVotes} {t(language, 'votes', 'votes')}
            <span className="mx-1.5" aria-hidden="true">·</span>
            {consistency}/30 {t(language, 'days', 'din')}
            <span className="mx-1.5" aria-hidden="true">·</span>
            {totalPoints} pts
          </p>
        </div>

        <button
          onClick={handleShare}
          disabled={exporting}
          className="min-h-[44px] px-3.5 rounded-full glass-panel text-xs font-medium text-[#24302a] dark:text-[#f2f0fa] flex items-center gap-1.5 active:scale-95 transition-transform disabled:opacity-50 whitespace-nowrap"
        >
          <Share2 className="w-3.5 h-3.5" />
          <span>{exporting ? t(language, 'Saving...', 'Save...') : t(language, 'Share', 'Share')}</span>
        </button>
      </div>

      {/* Theme Switcher */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {(['zen', 'tropical', 'desert', 'himalayan'] as GardenTheme[]).map((th) => {
          const active = gardenTheme === th;
          return (
            <button
              key={th}
              onClick={() => onUpdateTheme(th)}
              className={`min-h-[40px] px-4 rounded-full text-xs font-medium whitespace-nowrap shrink-0 transition-all ${
                active
                  ? 'bg-[#587f68] text-white dark:bg-[#9ecbb0] dark:text-[#14172b]'
                  : 'glass-panel text-[#59675f] dark:text-[#b9bdd8]'
              }`}
            >
              {language === 'hi' ? GARDEN_THEME_META[th].nameHi : GARDEN_THEME_META[th].nameEn}
            </button>
          );
        })}
      </div>

      {/* Zoomable & Scrollable Garden Card (exported by html-to-image) */}
      <div
        ref={captureRef}
        className={`relative rounded-[28px] overflow-hidden border border-[#24302a]/10 dark:border-white/10 shadow-sm bg-gradient-to-b ${SKY_GRADIENTS[timeBucket]}`}
      >
        {/* Top subtle scene lighting header */}
        <div className={`px-4 pt-3.5 flex items-center justify-between text-xs ${isDarkSky ? 'text-white/85' : 'text-[#394840]/80'}`}>
          <span className="font-display text-sm">{gardenName}</span>
          <span className="capitalize">
            {timeBucket === 'golden' ? 'Golden hour' : timeBucket} · {new Date().getFullYear()}
          </span>
        </div>

        {/* Scrollable scene viewport */}
        <div className="relative h-[340px] overflow-auto no-scrollbar">
          <div
            className="relative min-w-[460px] h-full flex flex-col justify-end transition-transform duration-300 ease-out origin-bottom-left"
            style={{ transform: `scale(${zoom})`, width: `${100 / Math.min(1, zoom)}%` }}
          >
            {/* Theme background SVG scenery */}
            <svg
              viewBox="0 0 500 220"
              className="absolute inset-x-0 bottom-[66px] w-full h-[210px] pointer-events-none"
              preserveAspectRatio="none"
            >
              {/* Sun / Moon */}
              <circle
                cx={timeBucket === 'dawn' ? 90 : timeBucket === 'golden' ? 405 : 370}
                cy={timeBucket === 'night' ? 52 : 66}
                r={timeBucket === 'night' ? 20 : 28}
                fill={timeBucket === 'night' ? '#eef0ff' : '#fff3d6'}
                opacity={timeBucket === 'night' ? 0.85 : 0.72}
              />

              {gardenTheme === 'himalayan' && (
                <>
                  <polygon points="0,220 110,82 220,220" fill="#8fa2b8" opacity="0.55" />
                  <polygon points="150,220 275,62 405,220" fill="#778ca6" opacity="0.65" />
                  <polygon points="275,62 246,98 265,92 275,104 290,90 307,99" fill="#f3f6fa" opacity="0.88" />
                  <polygon points="325,220 435,96 520,220" fill="#8397ad" opacity="0.5" />
                </>
              )}
              {gardenTheme === 'desert' && (
                <>
                  <path d="M0 165 Q130 118 260 156 T500 140 L500 220 L0 220 Z" fill="#e5be96" opacity="0.62" />
                  <path d="M0 185 Q180 145 360 176 T500 168 L500 220 L0 220 Z" fill="#d9ad84" opacity="0.7" />
                </>
              )}
              {gardenTheme === 'zen' && (
                <>
                  <path d="M0 180 Q120 140 240 168 T500 156 L500 220 L0 220 Z" fill="#b7cbbd" opacity="0.55" />
                  <ellipse cx="95" cy="186" rx="22" ry="9" fill="#9da9a0" opacity="0.7" />
                  <ellipse cx="415" cy="184" rx="18" ry="8" fill="#8e9b92" opacity="0.65" />
                </>
              )}
              {gardenTheme === 'tropical' && (
                <>
                  <path d="M0 172 Q150 130 300 166 T500 148 L500 220 L0 220 Z" fill="#7fae91" opacity="0.48" />
                  <circle cx="52" cy="170" r="34" fill="#639879" opacity="0.45" />
                  <circle cx="458" cy="164" r="38" fill="#578c6d" opacity="0.42" />
                </>
              )}
            </svg>

            {/* Ground layer holding plants */}
            <div className={`relative w-full h-[108px] ${GROUND_COLORS[gardenTheme]} px-6 flex items-end justify-around`}>
              {state.identities.length === 0 ? (
                <div className="pb-6 text-center w-full">
                  <p className="font-display text-sm text-[#24302a]/70 dark:text-white/75">
                    {t(language, 'Add an identity to plant your first seed', 'Pehla beej bone ke liye ek identity jodein')}
                  </p>
                </div>
              ) : (
                state.identities.map((identity, idx) => {
                  const votes = getVotesForIdentity(identity.id, state.actions, state.logs);
                  const stage = getPlantStage(votes);
                  const droop = getPlantDroopLevel(identity.id, state.actions, state.logs, todayKey);
                  return (
                    <button
                      key={identity.id}
                      onClick={() => setSelectedIdentity(identity)}
                      className="relative -mb-1 pb-2 flex flex-col items-center group focus:outline-none"
                      aria-label={`Inspect ${identity.statement}`}
                    >
                      <div className="transform -translate-y-11 transition-transform group-hover:-translate-y-12">
                        <PlantSVG
                          stage={stage}
                          theme={gardenTheme}
                          variant={idx}
                          droop={droop}
                          revived={revived}
                          size={idx === 1 ? 132 : 116}
                        />
                      </div>
                      <span className=" -mt-12 text-[11px] font-medium text-[#24302a] dark:text-[#eef1ff] bg-white/65 dark:bg-[#14172b]/65 backdrop-blur-sm px-2.5 py-0.5 rounded-full max-w-[126px] truncate">
                        {LIFE_AREA_LABELS[identity.lifeArea][language]} · S{stage + 1}
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Bottom exported stats ribbon */}
        <div className="px-4 py-3 bg-white/65 dark:bg-[#14172b]/70 backdrop-blur-md flex items-center justify-between text-xs text-[#394840] dark:text-[#d5d8ee]">
          <span>
            {state.identities.length} {t(language, 'plants growing', 'paudhe badh rahe hain')}
          </span>
          <span className="tabular-nums font-medium">
            {totalVotes} {t(language, 'votes', 'votes')} · {consistency}/30 {t(language, 'days', 'din')}
          </span>
        </div>
      </div>

      {/* Collectible bloom badges */}
      <GardenBadges state={state} />

      {/* Zoom Controls */}
      <div className="flex items-center justify-between px-1">
        <p className="text-xs text-[#59675f] dark:text-[#b9bdd8]">
          {t(language, 'Tap any plant to view growth & linked votes', 'Growth dekhne ke liye kisi paudhe par tap karein')}
        </p>
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setZoom((z) => Math.max(0.8, Number((z - 0.15).toFixed(2))))}
            aria-label="Zoom out garden"
            className="w-10 h-10 rounded-full glass-panel flex items-center justify-center text-[#24302a] dark:text-[#f2f0fa]"
          >
            <Minus className="w-4 h-4" />
          </button>
          <span className="text-xs tabular-nums w-10 text-center text-[#59675f] dark:text-[#b9bdd8]">
            {Math.round(zoom * 100)}%
          </span>
          <button
            onClick={() => setZoom((z) => Math.min(1.6, Number((z + 0.15).toFixed(2))))}
            aria-label="Zoom in garden"
            className="w-10 h-10 rounded-full glass-panel flex items-center justify-center text-[#24302a] dark:text-[#f2f0fa]"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Growth list below garden */}
      <div className="space-y-2.5">
        {state.identities.map((identity, idx) => {
          const votes = getVotesForIdentity(identity.id, state.actions, state.logs);
          const stage = getPlantStage(votes);
          const nextVotes = getNextStageVotes(stage);
          const droop = getPlantDroopLevel(identity.id, state.actions, state.logs, todayKey);
          const progress = nextVotes ? Math.min(100, (votes / nextVotes) * 100) : 100;

          return (
            <button
              key={identity.id}
              onClick={() => setSelectedIdentity(identity)}
              className="w-full glass-panel rounded-3xl p-3.5 flex items-center gap-3 text-left active:scale-[0.99] transition-transform"
            >
              <div className="w-14 h-14 rounded-2xl bg-[#e9f0eb] dark:bg-[#232947] flex items-center justify-center shrink-0">
                <PlantSVG stage={stage} theme={gardenTheme} variant={idx} droop={droop} revived={revived} size={50} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-display text-[15px] text-[#24302a] dark:text-[#f2f0fa] truncate">
                  {identity.statement}
                </p>
                <p className="text-xs text-[#59675f] dark:text-[#b9bdd8] mt-0.5 tabular-nums">
                  {STAGE_NAMES[language][stage]} · {votes} {t(language, 'votes', 'votes')}
                  {droop > 0.3 && (
                    <>
                      <span className="mx-1.5" aria-hidden="true">·</span>
                      <span className="text-[#a96b4d] dark:text-[#e9b9a3]">
                        {t(language, 'Resting softly', 'Halka aaraam')}
                      </span>
                    </>
                  )}
                </p>
                <div className="mt-2 h-1.5 w-full rounded-full bg-[#24302a]/8 dark:bg-white/10 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#587f68] dark:bg-[#9ecbb0] transition-all duration-500"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Plant Sheet */}
      <AnimatePresence>
        {selectedIdentity && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-end justify-center p-3"
            onClick={() => setSelectedIdentity(null)}
          >
            <motion.div
              initial={{ y: 120 }}
              animate={{ y: 0 }}
              exit={{ y: 140 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[406px] glass-elevated rounded-3xl p-5 space-y-4"
            >
              {(() => {
                const votes = getVotesForIdentity(selectedIdentity.id, state.actions, state.logs);
                const stage = getPlantStage(votes);
                const nextVotes = getNextStageVotes(stage);
                const droop = getPlantDroopLevel(selectedIdentity.id, state.actions, state.logs, todayKey);
                const linkedActions = state.actions.filter((a) => a.identityId === selectedIdentity.id);

                return (
                  <>
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-xs text-[#7b8880] dark:text-[#888eae]">
                          {LIFE_AREA_LABELS[selectedIdentity.lifeArea][language]}
                        </p>
                        <h3 className="font-display text-xl text-[#24302a] dark:text-[#f2f0fa] mt-0.5">
                          {selectedIdentity.statement}
                        </h3>
                      </div>
                      <button
                        onClick={() => setSelectedIdentity(null)}
                        aria-label="Close"
                        className="w-10 h-10 rounded-full flex items-center justify-center text-[#59675f]"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>

                    <div className="flex flex-col items-center py-2">
                      <PlantSVG
                        stage={stage}
                        theme={gardenTheme}
                        variant={selectedIdentity.plantVariant}
                        droop={droop}
                        revived={revived}
                        size={140}
                      />
                      <p className="text-xs text-[#59675f] dark:text-[#b9bdd8] mt-1 tabular-nums">
                        {t(
                          language,
                          `Stage ${stage + 1} of 6 · ${STAGE_NAMES.en[stage]} · ${votes} total votes`,
                          `Stage ${stage + 1} / 6 · ${STAGE_NAMES.hi[stage]} · ${votes} votes`
                        )}
                      </p>
                      {nextVotes && (
                        <p className="text-xs text-[#7b8880] dark:text-[#888eae] mt-0.5 tabular-nums">
                          {t(
                            language,
                            `${nextVotes - votes} more votes to next bloom`,
                            `Agle bloom ke liye ${nextVotes - votes} aur votes`
                          )}
                        </p>
                      )}
                    </div>

                    <div className="space-y-2 border-t border-[#24302a]/8 dark:border-white/10 pt-3">
                      <p className="text-xs font-medium text-[#59675f] dark:text-[#b9bdd8]">
                        {t(language, 'Actions feeding this plant', 'Is paudhe ke steps')}
                      </p>
                      {linkedActions.map((a) => (
                        <div key={a.id} className="text-sm text-[#24302a] dark:text-[#f2f0fa] py-1">
                          <p>{a.fullVersion}</p>
                          <p className="text-xs text-[#7b8880] dark:text-[#888eae]">
                            {t(language, 'Mini:', 'Mini:')} {a.miniVersion}
                          </p>
                        </div>
                      ))}
                    </div>
                  </>
                );
              })()}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
