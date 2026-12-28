import { useRef, useState } from 'react';
import { Download, Moon, RotateCcw, Sparkles, Sun, Upload } from 'lucide-react';
import type { AarambhState, AppSettings, GardenTheme, ReminderTone } from '../types/aarambh';
import { GARDEN_THEME_META, REMINDER_COPIES, t } from '../utils/i18n';
import { hasUserData } from '../utils/validateBackup';

interface SettingsViewProps {
  state: AarambhState;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onSeedDemo: () => void;
  onImportJson: (json: string) => boolean;
  onResetAll: () => void;
  onRevisitOnboarding: () => void;
  onToast: (text: string, tone?: 'sage' | 'peach' | 'dusk') => void;
}

export function SettingsView({
  state,
  onUpdateSettings,
  onSeedDemo,
  onImportJson,
  onResetAll,
  onRevisitOnboarding,
  onToast,
}: SettingsViewProps) {
  const { settings } = state;
  const { language, themeMode } = settings;
  const [confirmReset, setConfirmReset] = useState(false);
  const [confirmDemo, setConfirmDemo] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const dataExists = hasUserData(state);

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `aarambh-backup-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    onToast(t(language, 'Backup downloaded as JSON', 'JSON backup download ho gaya'), 'sage');
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onImportJson(reader.result);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-4 pb-4">
      {/* Language & Theme */}
      <div className="glass-panel rounded-3xl p-4 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-[#24302a] dark:text-[#f2f0fa]">
              {t(language, 'Language', 'Bhasha')}
            </p>
            <p className="text-xs text-[#7b8880] dark:text-[#888eae]">English / Hinglish</p>
          </div>
          <div className="flex p-1 rounded-2xl bg-black/5 dark:bg-white/10">
            <button
              onClick={() => onUpdateSettings({ language: 'en' })}
              className={`min-h-[38px] px-3.5 rounded-xl text-xs font-medium ${
                language === 'en'
                  ? 'bg-white dark:bg-[#2a3152] text-[#24302a] dark:text-white shadow-sm'
                  : 'text-[#59675f] dark:text-[#b9bdd8]'
              }`}
            >
              EN
            </button>
            <button
              onClick={() => onUpdateSettings({ language: 'hi' })}
              className={`min-h-[38px] px-3.5 rounded-xl text-xs font-medium ${
                language === 'hi'
                  ? 'bg-white dark:bg-[#2a3152] text-[#24302a] dark:text-white shadow-sm'
                  : 'text-[#59675f] dark:text-[#b9bdd8]'
              }`}
            >
              Hinglish
            </button>
          </div>
        </div>

        <div className="pt-3 border-t border-[#24302a]/8 dark:border-white/10 flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-[#24302a] dark:text-[#f2f0fa]">
              {t(language, 'Appearance', 'Theme')}
            </p>
            <p className="text-xs text-[#7b8880] dark:text-[#888eae]">
              {themeMode === 'dark'
                ? t(language, 'Deep indigo calm', 'Gehra indigo')
                : t(language, 'Soft daylight', 'Halki roshni')}
            </p>
          </div>
          <button
            onClick={() => onUpdateSettings({ themeMode: themeMode === 'light' ? 'dark' : 'light' })}
            className="min-h-[44px] px-4 rounded-full glass-elevated flex items-center gap-2 text-xs font-medium text-[#24302a] dark:text-[#f2f0fa]"
          >
            {themeMode === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            <span>{themeMode === 'light' ? t(language, 'Dark', 'Dark') : t(language, 'Light', 'Light')}</span>
          </button>
        </div>
      </div>

      {/* Garden Name & Theme */}
      <div className="glass-panel rounded-3xl p-4 space-y-3">
        <label className="block text-sm font-medium text-[#24302a] dark:text-[#f2f0fa]">
          {t(language, 'Garden name', 'Garden ka naam')}
        </label>
        <input
          value={settings.gardenName}
          onChange={(e) => onUpdateSettings({ gardenName: e.target.value })}
          className="w-full min-h-[46px] rounded-2xl px-4 bg-white/70 dark:bg-[#14172b]/70 border border-[#24302a]/10 dark:border-white/10 text-sm text-[#24302a] dark:text-[#f2f0fa]"
        />
        <div className="grid grid-cols-2 gap-2 pt-1">
          {(['zen', 'tropical', 'desert', 'himalayan'] as GardenTheme[]).map((th) => (
            <button
              key={th}
              onClick={() => onUpdateSettings({ gardenTheme: th })}
              className={`min-h-[44px] rounded-2xl text-xs font-medium transition-all ${
                settings.gardenTheme === th
                  ? 'bg-[#587f68] text-white dark:bg-[#9ecbb0] dark:text-[#14172b]'
                  : 'bg-white/50 dark:bg-white/5 text-[#59675f] dark:text-[#b9bdd8]'
              }`}
            >
              {language === 'hi' ? GARDEN_THEME_META[th].nameHi : GARDEN_THEME_META[th].nameEn}
            </button>
          ))}
        </div>
      </div>

      {/* Reminders (Coming soon) */}
      <div className="glass-panel rounded-3xl p-4 space-y-3 opacity-70">
        <div className="flex items-center justify-between gap-2">
          <div>
            <span className="text-sm font-medium text-[#24302a] dark:text-[#f2f0fa]">
              {t(language, 'Reminder time', 'Reminder time')}
            </span>
            <span className="ml-2 text-[11px] text-[#7b8880] dark:text-[#888eae]">
              · {t(language, 'Coming soon', 'Jald aa raha hai')}
            </span>
          </div>
          <input
            type="time"
            disabled
            value={settings.notificationTime}
            onChange={() => {}}
            className="min-h-[42px] rounded-xl px-3 bg-white/50 dark:bg-[#14172b]/50 border border-[#24302a]/10 dark:border-white/10 text-xs text-[#7b8880] dark:text-[#888eae] tabular-nums cursor-not-allowed"
          />
        </div>
        <div className="space-y-2">
          <p className="text-xs text-[#7b8880] dark:text-[#888eae]">
            {t(language, 'Gentle reminder tone (coming soon)', 'Reminder ka andaaz (jald aa raha hai)')}
          </p>
          {(['gentle', 'playful', 'poetic'] as ReminderTone[]).map((tone) => {
            const meta = REMINDER_COPIES[tone];
            const active = settings.reminderTone === tone;
            return (
              <button
                key={tone}
                type="button"
                disabled
                className={`w-full text-left rounded-2xl p-3 border cursor-not-allowed ${
                  active
                    ? 'bg-[#e4efe8]/50 dark:bg-[#2a3846]/50 border-[#587f68]/25 dark:border-[#9ecbb0]/25'
                    : 'bg-white/30 dark:bg-white/5 border-transparent'
                }`}
              >
                <p className="text-xs font-medium text-[#59675f] dark:text-[#b9bdd8]">
                  {language === 'hi' ? meta.labelHi : meta.labelEn}
                </p>
                <p className="text-xs text-[#7b8880] dark:text-[#888eae] mt-0.5 italic">
                  “{language === 'hi' ? meta.hi : meta.en}”
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Demo Data & Backup */}
      <div className="glass-panel rounded-3xl p-4 space-y-2.5">
        {!confirmDemo ? (
          <button
            onClick={() => {
              if (dataExists) {
                setConfirmDemo(true);
              } else {
                onSeedDemo();
              }
            }}
            className="w-full min-h-[48px] rounded-2xl bg-[#7e739e]/14 dark:bg-[#b4a9dc]/18 text-[#524872] dark:text-[#dfd8f7] text-sm font-medium flex items-center justify-center gap-2"
          >
            <Sparkles className="w-4 h-4" />
            <span>{t(language, 'Seed demo data for preview', 'Preview ke liye demo data dalein')}</span>
          </button>
        ) : (
          <div className="rounded-2xl p-3 bg-[#f9e7e4] dark:bg-[#3e2831] space-y-2">
            <p className="text-xs text-[#6f3a38] dark:text-[#f4ceca] leading-relaxed text-center">
              {t(
                language,
                `This replaces and erases your current data: ${state.identities.length} identities, ${state.logs.length} logs, ${state.letters.length} letters, and ${state.journalEntries.length} journal entries.`,
                `Isse aapka maujooda data hat jayega: ${state.identities.length} identities, ${state.logs.length} logs, ${state.letters.length} khat, aur ${state.journalEntries.length} journal entries.`
              )}
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setConfirmDemo(false)}
                className="min-h-[42px] rounded-xl bg-white/80 dark:bg-white/10 text-xs font-medium text-[#24302a] dark:text-white"
              >
                {t(language, 'Cancel', 'Ruk jayein')}
              </button>
              <button
                onClick={() => {
                  setConfirmDemo(false);
                  onSeedDemo();
                }}
                className="min-h-[42px] rounded-xl bg-[#a85c5c] text-white text-xs font-medium"
              >
                {t(language, 'Replace with demo', 'Demo se badlein')}
              </button>
            </div>
          </div>
        )}

        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={handleExport}
            className="min-h-[48px] rounded-2xl glass-elevated text-xs font-medium text-[#24302a] dark:text-[#f2f0fa] flex items-center justify-center gap-1.5"
          >
            <Download className="w-4 h-4" />
            <span>{t(language, 'Export JSON', 'Export JSON')}</span>
          </button>

          <button
            onClick={() => fileRef.current?.click()}
            className="min-h-[48px] rounded-2xl glass-elevated text-xs font-medium text-[#24302a] dark:text-[#f2f0fa] flex items-center justify-center gap-1.5"
          >
            <Upload className="w-4 h-4" />
            <span>{t(language, 'Import JSON', 'Import JSON')}</span>
          </button>
          <input ref={fileRef} type="file" accept="application/json" onChange={handleFileChange} className="hidden" />
        </div>

        <button
          onClick={onRevisitOnboarding}
          className="w-full min-h-[44px] rounded-2xl text-xs text-[#59675f] dark:text-[#b9bdd8] hover:bg-black/5 dark:hover:bg-white/5"
        >
          {t(language, 'Revisit onboarding ritual', 'Onboarding dobara dekhein')}
        </button>

        {!confirmReset ? (
          <button
            onClick={() => setConfirmReset(true)}
            className="w-full min-h-[44px] rounded-2xl text-xs text-[#a85c5c] dark:text-[#e8a3a3] flex items-center justify-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{t(language, 'Reset all local data', 'Saara data reset karein')}</span>
          </button>
        ) : (
          <div className="rounded-2xl p-3 bg-[#f9e7e4] dark:bg-[#3e2831] space-y-2">
            <p className="text-xs text-[#6f3a38] dark:text-[#f4ceca] text-center">
              {t(language, 'Clear all identities, logs, and letters from this device?', 'Is device se saara data hata dein?')}
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setConfirmReset(false)}
                className="min-h-[42px] rounded-xl bg-white/80 dark:bg-white/10 text-xs font-medium text-[#24302a] dark:text-white"
              >
                {t(language, 'Cancel', 'Ruk jayein')}
              </button>
              <button
                onClick={() => {
                  setConfirmReset(false);
                  onResetAll();
                }}
                className="min-h-[42px] rounded-xl bg-[#a85c5c] text-white text-xs font-medium"
              >
                {t(language, 'Yes, reset', 'Haan, reset')}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
