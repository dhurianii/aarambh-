import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Check, Lock, Plus, Trash2 } from 'lucide-react';
import type { ActionItem, GardenTheme, Identity, Language, LifeArea } from '../types/aarambh';
import { makeId, toDateKey } from '../utils/dates';
import { GARDEN_THEME_META, LIFE_AREA_LABELS, t } from '../utils/i18n';
import { PlantSVG } from './PlantSVG';

interface OnboardingProps {
  language: Language;
  onComplete: (payload: {
    identities: Identity[];
    actions: ActionItem[];
    letterContent: string;
    gardenName: string;
    gardenTheme: GardenTheme;
  }) => void;
  onSeedDemo: () => void;
}

interface DraftAction {
  id: string;
  fullVersion: string;
  miniVersion: string;
}

interface DraftIdentity {
  id: string;
  statement: string;
  lifeArea: LifeArea;
  actions: DraftAction[];
}

const AREAS: LifeArea[] = ['health', 'money', 'career', 'relationships', 'learning', 'joy'];
const THEMES: GardenTheme[] = ['zen', 'tropical', 'desert', 'himalayan'];

export function Onboarding({ language, onComplete, onSeedDemo }: OnboardingProps) {
  const [step, setStep] = useState(0); // 0..4
  const [drafts, setDrafts] = useState<DraftIdentity[]>([
    {
      id: makeId('id'),
      statement: '',
      lifeArea: 'health',
      actions: [{ id: makeId('act'), fullVersion: '', miniVersion: '' }],
    },
  ]);
  const [letterContent, setLetterContent] = useState('');
  const [isSealing, setIsSealing] = useState(false);
  const [letterSealed, setLetterSealed] = useState(false);
  const [gardenName, setGardenName] = useState('Quiet Grove');
  const [gardenTheme, setGardenTheme] = useState<GardenTheme>('zen');

  const validDrafts = drafts.filter((d) => d.statement.trim().length > 0);

  const canProceed = () => {
    if (step === 0) return validDrafts.length >= 1;
    if (step === 1) {
      return validDrafts.every((d) =>
        d.actions.some((a) => a.fullVersion.trim().length > 0 && a.miniVersion.trim().length > 0)
      );
    }
    if (step === 4) return gardenName.trim().length > 0;
    return true;
  };

  const addIdentity = () => {
    if (drafts.length >= 3) return;
    setDrafts((prev) => [
      ...prev,
      {
        id: makeId('id'),
        statement: '',
        lifeArea: AREAS[prev.length % AREAS.length],
        actions: [{ id: makeId('act'), fullVersion: '', miniVersion: '' }],
      },
    ]);
  };

  const removeIdentity = (id: string) => {
    setDrafts((prev) => prev.filter((d) => d.id !== id));
  };

  const addActionToIdentity = (identityId: string) => {
    setDrafts((prev) =>
      prev.map((d) =>
        d.id === identityId && d.actions.length < 3
          ? {
              ...d,
              actions: [...d.actions, { id: makeId('act'), fullVersion: '', miniVersion: '' }],
            }
          : d
      )
    );
  };

  const handleSealLetter = () => {
    if (!letterContent.trim()) {
      setStep(4);
      return;
    }
    setIsSealing(true);
    window.setTimeout(() => {
      setLetterSealed(true);
      window.setTimeout(() => {
        setIsSealing(false);
        setStep(4);
      }, 650);
    }, 550);
  };

  const finish = () => {
    const today = toDateKey();
    const identities: Identity[] = validDrafts.map((d, i) => ({
      id: d.id,
      statement: d.statement.trim(),
      lifeArea: d.lifeArea,
      createdAt: today,
      plantVariant: i % 3,
    }));
    const actions: ActionItem[] = validDrafts.flatMap((d) =>
      d.actions
        .filter((a) => a.fullVersion.trim() && a.miniVersion.trim())
        .map((a) => ({
          id: a.id,
          identityId: d.id,
          fullVersion: a.fullVersion.trim(),
          miniVersion: a.miniVersion.trim(),
          createdAt: today,
        }))
    );

    onComplete({
      identities,
      actions,
      letterContent,
      gardenName,
      gardenTheme,
    });
  };

  return (
    <div className="min-h-screen flex flex-col px-5 pt-8 pb-10">
      {/* Calm ritual progress */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          {[0, 1, 2, 3, 4].map((idx) => (
            <div
              key={idx}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                idx <= step
                  ? 'w-6 bg-[#587f68] dark:bg-[#9ecbb0]'
                  : 'w-2.5 bg-[#24302a]/12 dark:bg-white/15'
              }`}
            />
          ))}
        </div>
        <button
          onClick={onSeedDemo}
          className="text-xs font-medium text-[#59675f] dark:text-[#b9bdd8] hover:text-[#24302a] dark:hover:text-white underline underline-offset-4 min-h-[44px] px-2 flex items-center whitespace-nowrap"
        >
          {t(language, 'Try demo', 'Demo dekhein')}
        </button>
      </div>

      {/* Brand intro on step 0 */}
      {step === 0 && (
        <div className="mb-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#e4efe8] dark:bg-[#2a3152] flex items-center justify-center">
            <PlantSVG stage={1} theme="zen" size={34} />
          </div>
          <div>
            <p className="font-display text-lg text-[#24302a] dark:text-[#f2f0fa] leading-tight">
              Aarambh
            </p>
            <p className="text-xs text-[#59675f] dark:text-[#b9bdd8]">
              {t(language, 'Begin softly, return anytime', 'Dheere se shuru karein, kabhi bhi laut aayein')}
            </p>
          </div>
        </div>
      )}

      {/* Animated step content */}
      <div className="flex-1 flex flex-col">
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 18 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -18 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="flex-1 flex flex-col"
          >
            {/* STEP 1: IDENTITIES */}
            {step === 0 && (
              <div className="space-y-5">
                <div>
                  <h1 className="font-display text-[28px] leading-tight text-[#24302a] dark:text-[#f2f0fa]">
                    {t(language, 'Who do you want to become this year?', 'Is saal aap kya banna chahte hain?')}
                  </h1>
                  <p className="mt-2 text-sm text-[#59675f] dark:text-[#b9bdd8] leading-relaxed">
                    {t(
                      language,
                      'Choose up to 3 gentle identities. Every small action becomes a quiet vote for them.',
                      '3 tak soft identities chunein. Har chhota step unke liye ek vote banega.'
                    )}
                  </p>
                </div>

                <div className="space-y-3">
                  {drafts.map((d, idx) => (
                    <div key={d.id} className="glass-panel rounded-3xl p-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-medium text-[#7b8880] dark:text-[#888eae]">
                          {t(language, `Identity ${idx + 1}`, `Identity ${idx + 1}`)}
                        </span>
                        {drafts.length > 1 && (
                          <button
                            onClick={() => removeIdentity(d.id)}
                            aria-label="Remove identity"
                            className="w-8 h-8 rounded-full flex items-center justify-center text-[#7b8880] hover:text-[#b56666]"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                      <input
                        value={d.statement}
                        onChange={(e) =>
                          setDrafts((prev) =>
                            prev.map((item) =>
                              item.id === d.id ? { ...item, statement: e.target.value } : item
                            )
                          )
                        }
                        placeholder={
                          idx === 0
                            ? 'I am a gentle runner'
                            : idx === 1
                              ? 'I am a calm person'
                              : 'I am a curious reader'
                        }
                        className="w-full min-h-[48px] bg-white/70 dark:bg-[#161930]/70 rounded-2xl px-4 text-sm text-[#24302a] dark:text-[#f2f0fa] placeholder:text-[#7b8880]/70 border border-[#24302a]/8 dark:border-white/10 focus:outline-none focus:ring-2 focus:ring-[#587f68]/40"
                      />
                    </div>
                  ))}

                  {drafts.length < 3 && (
                    <button
                      onClick={addIdentity}
                      className="w-full min-h-[48px] rounded-3xl border border-dashed border-[#587f68]/40 dark:border-[#9ecbb0]/35 text-sm font-medium text-[#587f68] dark:text-[#9ecbb0] flex items-center justify-center gap-2 hover:bg-[#e4efe8]/40 dark:hover:bg-white/5 transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                      {t(language, 'Add another identity', 'Ek aur identity jodein')}
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* STEP 2: FULL & MINI ACTIONS */}
            {step === 1 && (
              <div className="space-y-5">
                <div>
                  <h1 className="font-display text-[28px] leading-tight text-[#24302a] dark:text-[#f2f0fa]">
                    {t(language, 'Tiny actions that count as votes', 'Chhote steps jo vote banenge')}
                  </h1>
                  <p className="mt-2 text-sm text-[#59675f] dark:text-[#b9bdd8] leading-relaxed">
                    {t(
                      language,
                      'Pair a full version with a mini version for tired days. Both nurture your garden.',
                      'Full version ke saath low-energy dinon ke liye mini version bhi likhein.'
                    )}
                  </p>
                </div>

                <div className="space-y-4">
                  {validDrafts.map((d) => (
                    <div key={d.id} className="glass-panel rounded-3xl p-4 space-y-3">
                      <p className="font-display text-base text-[#24302a] dark:text-[#f2f0fa]">
                        {d.statement}
                      </p>
                      {d.actions.map((a, aIdx) => (
                        <div key={a.id} className="space-y-2 pt-2 border-t border-[#24302a]/8 dark:border-white/10 first:border-t-0 first:pt-0">
                          <div className="flex items-center justify-between">
                            <span className="text-xs text-[#7b8880] dark:text-[#888eae]">
                              {t(language, `Action ${aIdx + 1}`, `Step ${aIdx + 1}`)}
                            </span>
                            {d.actions.length > 1 && (
                              <button
                                onClick={() =>
                                  setDrafts((prev) =>
                                    prev.map((item) =>
                                      item.id === d.id
                                        ? {
                                            ...item,
                                            actions: item.actions.filter((x) => x.id !== a.id),
                                          }
                                        : item
                                    )
                                  )
                                }
                                className="text-xs text-[#7b8880] hover:text-[#b56666]"
                              >
                                {t(language, 'Remove', 'Hatayein')}
                              </button>
                            )}
                          </div>
                          <input
                            value={a.fullVersion}
                            onChange={(e) =>
                              setDrafts((prev) =>
                                prev.map((item) =>
                                  item.id === d.id
                                    ? {
                                        ...item,
                                        actions: item.actions.map((x) =>
                                          x.id === a.id ? { ...x, fullVersion: e.target.value } : x
                                        ),
                                      }
                                    : item
                                )
                              )
                            }
                            placeholder={t(language, 'Full: e.g. 30 min run', 'Full: jaise 30 min run')}
                            className="w-full min-h-[48px] bg-white/75 dark:bg-[#161930]/75 rounded-2xl px-4 text-sm text-[#24302a] dark:text-[#f2f0fa] placeholder:text-[#7b8880]/70 border border-[#24302a]/8 dark:border-white/10 focus:outline-none focus:ring-2 focus:ring-[#587f68]/40"
                          />
                          <input
                            value={a.miniVersion}
                            onChange={(e) =>
                              setDrafts((prev) =>
                                prev.map((item) =>
                                  item.id === d.id
                                    ? {
                                        ...item,
                                        actions: item.actions.map((x) =>
                                          x.id === a.id ? { ...x, miniVersion: e.target.value } : x
                                        ),
                                      }
                                    : item
                                )
                              )
                            }
                            placeholder={t(language, 'Mini: e.g. 5 min walk', 'Mini: jaise 5 min walk')}
                            className="w-full min-h-[48px] bg-[#fdf5ef]/80 dark:bg-[#26223e]/80 rounded-2xl px-4 text-sm text-[#24302a] dark:text-[#f2f0fa] placeholder:text-[#7b8880]/70 border border-[#e9b9a3]/40 dark:border-[#e9b9a3]/20 focus:outline-none focus:ring-2 focus:ring-[#e9b9a3]/60"
                          />
                        </div>
                      ))}
                      {d.actions.length < 3 && (
                        <button
                          onClick={() => addActionToIdentity(d.id)}
                          className="text-xs font-medium text-[#587f68] dark:text-[#9ecbb0] min-h-[40px] flex items-center gap-1.5"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          {t(language, 'Add another action', 'Ek aur step jodein')}
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* STEP 3: LIFE WHEEL FOCUS */}
            {step === 2 && (
              <div className="space-y-5">
                <div>
                  <h1 className="font-display text-[28px] leading-tight text-[#24302a] dark:text-[#f2f0fa]">
                    {t(language, 'Choose a Life Wheel focus', 'Life Wheel focus chunein')}
                  </h1>
                  <p className="mt-2 text-sm text-[#59675f] dark:text-[#b9bdd8] leading-relaxed">
                    {t(
                      language,
                      'Connect each identity to the part of life it gently nourishes.',
                      'Har identity ko life ke us area se jodein jise woh behtar banati hai.'
                    )}
                  </p>
                </div>

                <div className="space-y-4">
                  {validDrafts.map((d) => (
                    <div key={d.id} className="glass-panel rounded-3xl p-4 space-y-3">
                      <p className="font-display text-base text-[#24302a] dark:text-[#f2f0fa]">
                        {d.statement}
                      </p>
                      <div className="grid grid-cols-2 gap-2">
                        {AREAS.map((area) => {
                          const active = d.lifeArea === area;
                          return (
                            <button
                              key={area}
                              onClick={() =>
                                setDrafts((prev) =>
                                  prev.map((item) =>
                                    item.id === d.id ? { ...item, lifeArea: area } : item
                                  )
                                )
                              }
                              className={`min-h-[48px] rounded-2xl px-3 text-sm font-medium transition-all flex items-center justify-between ${
                                active
                                  ? 'bg-[#587f68] text-white dark:bg-[#9ecbb0] dark:text-[#14172b] shadow-sm'
                                  : 'bg-white/60 dark:bg-white/5 text-[#59675f] dark:text-[#b9bdd8]'
                              }`}
                            >
                              <span>{LIFE_AREA_LABELS[area][language]}</span>
                              {active && <Check className="w-4 h-4" />}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* STEP 4: LETTER TO FUTURE ME + WAX SEAL */}
            {step === 3 && (
              <div className="space-y-5">
                <div>
                  <h1 className="font-display text-[28px] leading-tight text-[#24302a] dark:text-[#f2f0fa]">
                    {t(language, 'Letter to Future Me', 'Future Me ke naam khat')}
                  </h1>
                  <p className="mt-2 text-sm text-[#59675f] dark:text-[#b9bdd8] leading-relaxed">
                    {t(
                      language,
                      'This stays gently sealed in your vault until December 31, 2027.',
                      'Yeh khat 31 December 2027 tak aapke vault mein safely sealed rahega.'
                    )}
                  </p>
                </div>

                <div className="relative glass-panel rounded-3xl p-4 overflow-hidden">
                  <textarea
                    value={letterContent}
                    onChange={(e) => setLetterContent(e.target.value)}
                    rows={7}
                    placeholder={t(
                      language,
                      'Dear future me, this year I want to remember...',
                      'Dear future me, is saal main yeh yaad rakhna chahta/chahti hoon...'
                    )}
                    className="w-full bg-transparent text-sm leading-relaxed text-[#24302a] dark:text-[#f2f0fa] placeholder:text-[#7b8880]/70 resize-none focus:outline-none"
                  />
                  <div className="mt-3 pt-3 border-t border-[#24302a]/8 dark:border-white/10 flex items-center justify-between text-xs text-[#7b8880] dark:text-[#888eae]">
                    <span>{t(language, 'Unlocks Dec 31, 2027', '31 Dec 2027 ko khulega')}</span>
                    <Lock className="w-3.5 h-3.5" />
                  </div>

                  {/* Wax-seal animation overlay */}
                  <AnimatePresence>
                    {isSealing && (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 bg-[#f6f4ef]/90 dark:bg-[#191d35]/92 backdrop-blur-md flex flex-col items-center justify-center gap-3 rounded-3xl"
                      >
                        <motion.div
                          initial={{ scale: 1.8, rotate: -18, opacity: 0 }}
                          animate={{ scale: letterSealed ? 1 : 1.08, rotate: 0, opacity: 1 }}
                          transition={{ type: 'spring', stiffness: 260, damping: 18 }}
                          className="w-20 h-20 rounded-full bg-gradient-to-br from-[#c96e5f] to-[#984942] shadow-xl flex items-center justify-center border-4 border-[#e5a89c]/60"
                        >
                          <Lock className="w-8 h-8 text-[#fcebe6]" />
                        </motion.div>
                        <p className="font-display text-lg text-[#24302a] dark:text-[#f2f0fa]">
                          {letterSealed
                            ? t(language, 'Sealed with care', 'Pyaar se seal ho gaya')
                            : t(language, 'Sealing your letter...', 'Khat seal ho raha hai...')}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            )}

            {/* STEP 5: NAME & THEME GARDEN */}
            {step === 4 && (
              <div className="space-y-5">
                <div>
                  <h1 className="font-display text-[28px] leading-tight text-[#24302a] dark:text-[#f2f0fa]">
                    {t(language, 'Name your garden', 'Apne garden ko naam dein')}
                  </h1>
                  <p className="mt-2 text-sm text-[#59675f] dark:text-[#b9bdd8] leading-relaxed">
                    {t(
                      language,
                      'Every vote helps a plant grow a little taller. Pick a landscape that feels like home.',
                      'Har vote se ek paudha thoda aur badhta hai. Apna pasandida mahaul chunein.'
                    )}
                  </p>
                </div>

                <div className="glass-panel rounded-3xl p-4 flex flex-col items-center gap-3">
                  <div className={`w-full rounded-2xl bg-gradient-to-b ${GARDEN_THEME_META[gardenTheme].swatch} py-3 flex items-end justify-center gap-2`}>
                    <PlantSVG stage={2} theme={gardenTheme} variant={0} size={86} />
                    <PlantSVG stage={4} theme={gardenTheme} variant={1} size={108} />
                    <PlantSVG stage={3} theme={gardenTheme} variant={2} size={86} />
                  </div>
                  <input
                    value={gardenName}
                    onChange={(e) => setGardenName(e.target.value)}
                    placeholder={t(language, 'Garden name', 'Garden ka naam')}
                    className="w-full min-h-[48px] bg-white/75 dark:bg-[#161930]/75 rounded-2xl px-4 text-center font-display text-lg text-[#24302a] dark:text-[#f2f0fa] border border-[#24302a]/8 dark:border-white/10 focus:outline-none focus:ring-2 focus:ring-[#587f68]/40"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  {THEMES.map((th) => {
                    const active = gardenTheme === th;
                    const meta = GARDEN_THEME_META[th];
                    return (
                      <button
                        key={th}
                        onClick={() => setGardenTheme(th)}
                        className={`text-left rounded-3xl p-3.5 min-h-[82px] transition-all border ${
                          active
                            ? 'glass-elevated border-[#587f68] dark:border-[#9ecbb0] shadow-sm'
                            : 'glass-panel border-transparent'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-display text-base text-[#24302a] dark:text-[#f2f0fa]">
                            {language === 'hi' ? meta.nameHi : meta.nameEn}
                          </span>
                          {active && <Check className="w-4 h-4 text-[#587f68] dark:text-[#9ecbb0]" />}
                        </div>
                        <p className="mt-1 text-xs text-[#59675f] dark:text-[#b9bdd8] leading-snug">
                          {language === 'hi' ? meta.descHi : meta.descEn}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Bottom primary navigation button */}
      <div className="pt-6 flex items-center gap-3">
        {step > 0 && (
          <button
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            aria-label="Previous step"
            className="min-w-[52px] min-h-[52px] rounded-full glass-panel flex items-center justify-center text-[#24302a] dark:text-[#f2f0fa] active:scale-95 transition-transform"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
        )}

        <button
          disabled={!canProceed() || isSealing}
          onClick={() => {
            if (step === 3) {
              handleSealLetter();
            } else if (step < 4) {
              setStep((s) => s + 1);
            } else {
              finish();
            }
          }}
          className="flex-1 min-h-[52px] rounded-full bg-[#587f68] dark:bg-[#9ecbb0] text-white dark:text-[#14172b] font-medium text-sm flex items-center justify-center gap-2 shadow-lg shadow-[#587f68]/20 disabled:opacity-45 active:scale-[0.98] transition-all"
        >
          <span>
            {step === 3
              ? letterContent.trim()
                ? t(language, 'Seal letter & continue', 'Seal karein aur aage badhein')
                : t(language, 'Skip for now', 'Abhi skip karein')
              : step === 4
                ? t(language, 'Plant my garden', 'Mera garden shuru karein')
                : t(language, 'Continue', 'Aage badhein')}
          </span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
