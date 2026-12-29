import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BarChart3,
  BookOpen,
  CalendarDays,
  Compass,
  Lock,
  Moon,
  Settings,
  Sparkles,
  Sprout,
  Sun,
  Users,
  X,
} from 'lucide-react';
import type { MainTab, SubSheet } from './types/aarambh';
import { useAarambhStore } from './hooks/useAarambhStore';
import { t } from './utils/i18n';
import { Onboarding } from './components/Onboarding';
import { TodayView } from './components/TodayView';
import { WeekView } from './components/WeekView';
import { GardenView } from './components/GardenView';
import { JourneyView } from './components/JourneyView';
import { ReflectView } from './components/ReflectView';
import { LifeWheelView } from './components/LifeWheelView';
import { PactView } from './components/PactView';
import { FutureLetterView } from './components/FutureLetterView';
import { SettingsView } from './components/SettingsView';
import { YearWrappedModal } from './components/YearWrappedModal';

export default function App() {
  const store = useAarambhStore();
  const { state, toasts } = store;
  const { language, themeMode, onboarded } = state.settings;

  const [tab, setTab] = useState<MainTab>('today');
  const [sheet, setSheet] = useState<SubSheet>(null);
  const [wrappedOpen, setWrappedOpen] = useState(false);

  const navItems: { id: MainTab; label: string; icon: typeof Sun }[] = [
    { id: 'today', label: t(language, 'Today', 'Aaj'), icon: Sun },
    { id: 'week', label: t(language, 'Week', 'Saptah'), icon: CalendarDays },
    { id: 'garden', label: t(language, 'Garden', 'Garden'), icon: Sprout },
    { id: 'journey', label: t(language, 'Journey', 'Safar'), icon: BookOpen },
    { id: 'reflect', label: t(language, 'Reflect', 'Chintan'), icon: Sparkles },
    { id: 'more', label: t(language, 'More', 'Aur'), icon: Compass },
  ];

  const sheetTitle =
    sheet === 'lifewheel'
      ? t(language, 'Life Wheel', 'Life Wheel')
      : sheet === 'pact'
        ? t(language, 'Pact Circle', 'Pact Dost')
        : sheet === 'vault'
          ? t(language, 'Future Letter Vault', 'Future Khat Vault')
          : sheet === 'settings'
            ? t(language, 'Settings', 'Settings')
            : '';

  return (
    <div className="min-h-screen w-full app-aura-light flex justify-center">
      {/* Mobile-first 430px centered shell */}
      <div className="relative w-full max-w-[430px] min-h-screen flex flex-col bg-transparent sm:border-x sm:border-[#24302a]/8 dark:sm:border-white/8 sm:shadow-[0_24px_80px_rgba(36,48,42,0.08)]">
        {!onboarded ? (
          <Onboarding
            language={language}
            onComplete={(payload) => {
              store.completeOnboarding(payload);
              setTab('today');
            }}
            onSeedDemo={() => {
              store.seedDemoData();
              setTab('today');
            }}
          />
        ) : (
          <>
            {/* Compact Top App Bar (52px) */}
            <header className="sticky top-0 z-30 h-[52px] px-4 flex items-center justify-between backdrop-blur-md bg-[#f6f4ef]/72 dark:bg-[#14172b]/72 border-b border-[#24302a]/6 dark:border-white/8">
              <button
                onClick={() => setTab('today')}
                className="font-display text-lg tracking-tight text-[#24302a] dark:text-[#f2f0fa] whitespace-nowrap shrink-0"
              >
                Aarambh
              </button>

              <div className="flex items-center gap-1">
                <button
                  onClick={() =>
                    store.updateSettings({
                      themeMode: themeMode === 'light' ? 'dark' : 'light',
                    })
                  }
                  aria-label="Toggle dark mode"
                  className="w-11 h-11 rounded-full flex items-center justify-center text-[#59675f] dark:text-[#b9bdd8] hover:bg-black/5 dark:hover:bg-white/10"
                >
                  {themeMode === 'light' ? <Moon className="w-[18px] h-[18px]" /> : <Sun className="w-[18px] h-[18px]" />}
                </button>
                <button
                  onClick={() => setSheet('settings')}
                  aria-label="Open settings"
                  className="w-11 h-11 rounded-full flex items-center justify-center text-[#59675f] dark:text-[#b9bdd8] hover:bg-black/5 dark:hover:bg-white/10"
                >
                  <Settings className="w-[18px] h-[18px]" />
                </button>
              </div>
            </header>

            {/* Main Scrollable Viewport */}
            <main className="flex-1 px-4 pt-3 pb-24">
              <AnimatePresence mode="wait">
                <motion.div
                  key={tab}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                >
                  {tab === 'today' && (
                    <TodayView
                      state={state}
                      onUpsertCheckin={store.upsertCheckin}
                      onToggleAction={store.toggleActionLog}
                      onSaveActionNote={store.saveActionNote}
                      onSaveVoiceNote={(text) => store.addJournalEntry(text, 'voice')}
                      onCompleteBloom={store.completeBloom}
                      onLogCalmSession={store.logCalmSession}
                      onOpenSheet={setSheet}
                      onOpenWrapped={() => setWrappedOpen(true)}
                      onOpenWeek={() => setTab('week')}
                    />
                  )}

                  {tab === 'week' && (
                    <WeekView
                      state={state}
                      onAddPlanTask={store.addPlanTask}
                      onTogglePlanTask={store.togglePlanTask}
                      onRemovePlanTask={store.removePlanTask}
                      onTogglePlanPriority={store.togglePlanPriority}
                    />
                  )}

                  {tab === 'garden' && (
                    <GardenView
                      state={state}
                      onUpdateTheme={(gardenTheme) => store.updateSettings({ gardenTheme })}
                      onToast={store.pushToast}
                    />
                  )}

                  {tab === 'journey' && (
                    <JourneyView
                      state={state}
                      onSaveChapterReflection={store.saveChapterReflection}
                    />
                  )}

                  {tab === 'reflect' && (
                    <ReflectView
                      state={state}
                      onSaveInsight={store.saveInsight}
                      onAddJournalEntry={store.addJournalEntry}
                    />
                  )}

                  {tab === 'more' && (
                    <div className="space-y-4 pb-6">
                      <div className="pt-1">
                        <h1 className="font-display text-[28px] leading-tight text-[#24302a] dark:text-[#f2f0fa]">
                          {t(language, 'More', 'Aur bhi')}
                        </h1>
                        <p className="text-xs text-[#59675f] dark:text-[#b9bdd8] mt-0.5">
                          {t(language, 'Quiet spaces for balance, letters, and friends', 'Balance, khat aur doston ke liye shant jagah')}
                        </p>
                      </div>

                      <div className="space-y-2.5">
                        {[
                          {
                            icon: BarChart3,
                            title: t(language, 'Life Wheel', 'Life Wheel'),
                            desc: t(language, 'Weekly 6-area radar with 4-week layers', '6 areas ka balance aur 4-week layers'),
                            color: 'text-[#587f68] dark:text-[#9ecbb0]',
                            action: () => setSheet('lifewheel'),
                          },
                          {
                            icon: Lock,
                            title: t(language, 'Future Letter Vault', 'Future Khat Vault'),
                            desc: t(language, 'Sealed until Dec 31, 2027 + time capsules', '31 Dec 2027 tak sealed + time capsules'),
                            color: 'text-[#7e739e] dark:text-[#b4a9dc]',
                            action: () => setSheet('vault'),
                          },
                          {
                            icon: Users,
                            title: t(language, 'Pact Circle', 'Pact Dost'),
                            desc: t(language, 'Up to 3 friends · gentle nudges & high-fives', '3 tak dost · gentle nudges aur high-fives'),
                            color: 'text-[#c48b64] dark:text-[#e9b9a3]',
                            action: () => setSheet('pact'),
                          },
                          {
                            icon: Sparkles,
                            title: t(language, 'Year Wrapped', 'Year Wrapped'),
                            desc: t(language, 'Preview your story slides & export cards', 'Story slides preview aur PNG export'),
                            color: 'text-[#6b7aa1] dark:text-[#b7c4e8]',
                            action: () => setWrappedOpen(true),
                          },
                          {
                            icon: Settings,
                            title: t(language, 'Settings', 'Settings'),
                            desc: t(language, 'English / Hinglish, theme, backup & demo data', 'Bhasha, theme, backup aur demo data'),
                            color: 'text-[#59675f] dark:text-[#b9bdd8]',
                            action: () => setSheet('settings'),
                          },
                        ].map((item) => (
                          <button
                            key={item.title}
                            onClick={item.action}
                            className="w-full glass-panel rounded-3xl p-4 flex items-center gap-3.5 text-left active:scale-[0.99] transition-transform min-h-[68px]"
                          >
                            <div className="w-11 h-11 rounded-2xl bg-white/60 dark:bg-white/8 flex items-center justify-center shrink-0">
                              <item.icon className={`w-5 h-5 ${item.color}`} />
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="font-display text-base text-[#24302a] dark:text-[#f2f0fa]">
                                {item.title}
                              </p>
                              <p className="text-xs text-[#59675f] dark:text-[#b9bdd8] truncate">
                                {item.desc}
                              </p>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </main>

            {/* Fixed Bottom Tab Bar (64px) */}
            <nav
              aria-label="Primary navigation"
              className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] z-40 backdrop-blur-lg bg-[#f6f4ef]/88 dark:bg-[#14172b]/88 border-t border-[#24302a]/8 dark:border-white/10 pb-safe"
            >
              <div className="grid grid-cols-6 h-16 items-center px-0.5">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const active = tab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => setTab(item.id)}
                      className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 rounded-2xl transition-colors ${
                        active
                          ? 'text-[#355c46] dark:text-[#a8d4ba]'
                          : 'text-[#6c7a72] dark:text-[#8c92b4]'
                      }`}
                      aria-current={active ? 'page' : undefined}
                    >
                      <Icon className={`w-[20px] h-[20px] ${active ? 'stroke-[2.2]' : 'stroke-[1.7]'}`} />
                      <span className="text-[10px] font-medium whitespace-nowrap">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </nav>
          </>
        )}

        {/* Sub-screen Bottom Sheet Modal */}
        <AnimatePresence>
          {sheet && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-end justify-center"
              onClick={() => setSheet(null)}
            >
              <motion.div
                initial={{ y: '100%' }}
                animate={{ y: 0 }}
                exit={{ y: '100%' }}
                transition={{ type: 'spring', stiffness: 300, damping: 32 }}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-[430px] max-h-[88vh] flex flex-col rounded-t-[32px] bg-[#f6f4ef] dark:bg-[#181c33] border-t border-[#24302a]/10 dark:border-white/10 shadow-2xl"
              >
                <div className="pt-2.5 pb-1 flex justify-center">
                  <div className="w-10 h-1 rounded-full bg-[#24302a]/15 dark:bg-white/20" />
                </div>
                <div className="px-5 pb-3 flex items-center justify-between border-b border-[#24302a]/6 dark:border-white/8">
                  <h2 className="font-display text-xl text-[#24302a] dark:text-[#f2f0fa]">
                    {sheetTitle}
                  </h2>
                  <button
                    onClick={() => setSheet(null)}
                    aria-label="Close sheet"
                    className="w-11 h-11 rounded-full flex items-center justify-center text-[#59675f] dark:text-[#b9bdd8] hover:bg-black/5 dark:hover:bg-white/10"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto px-5 pt-4 pb-8">
                  {sheet === 'lifewheel' && (
                    <LifeWheelView state={state} onSaveRating={store.saveLifeWheelRating} />
                  )}
                  {sheet === 'pact' && (
                    <PactView
                      state={state}
                      onAddFriend={store.addFriend}
                      onRemoveFriend={store.removeFriend}
                      onPingFriend={store.pingFriend}
                      onToast={store.pushToast}
                    />
                  )}
                  {sheet === 'vault' && (
                    <FutureLetterView state={state} onAddLetter={store.addLetter} />
                  )}
                  {sheet === 'settings' && (
                    <SettingsView
                      state={state}
                      onUpdateSettings={store.updateSettings}
                      onSeedDemo={() => {
                        store.seedDemoData();
                        setSheet(null);
                      }}
                      onImportJson={store.importJsonData}
                      onResetAll={() => {
                        store.resetAllData();
                        setSheet(null);
                      }}
                      onToast={store.pushToast}
                    />
                  )}
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Full-screen Year Wrapped Modal */}
        <AnimatePresence>
          {wrappedOpen && (
            <YearWrappedModal
              state={state}
              onClose={() => setWrappedOpen(false)}
              onToast={store.pushToast}
            />
          )}
        </AnimatePresence>

        {/* Subtle Floating Toast Stack */}
        <div className="fixed top-[62px] left-1/2 -translate-x-1/2 z-[70] flex flex-col items-center gap-2 pointer-events-none w-[calc(100%-2rem)] max-w-[390px]">
          <AnimatePresence>
            {toasts.map((toast) => (
              <motion.div
                key={toast.id}
                initial={{ opacity: 0, y: -14, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.96 }}
                className={`rounded-full px-4 py-2.5 text-xs font-medium shadow-lg backdrop-blur-md border ${
                  toast.tone === 'peach'
                    ? 'bg-[#f8e6db]/95 dark:bg-[#443140]/95 text-[#66412e] dark:text-[#f6d9c9] border-[#e9b9a3]/45'
                    : toast.tone === 'dusk'
                      ? 'bg-[#eae6f4]/95 dark:bg-[#2c2a4d]/95 text-[#49416a] dark:text-[#dfd8f7] border-[#7e739e]/30'
                      : 'bg-[#e6f1ea]/95 dark:bg-[#23383a]/95 text-[#2d4e3b] dark:text-[#cbe8d6] border-[#587f68]/30'
                }`}
              >
                {toast.text}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
