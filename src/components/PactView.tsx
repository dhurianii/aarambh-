import { useState } from 'react';
import { Bell, Hand, UserPlus, X } from 'lucide-react';
import type { AarambhState } from '../types/aarambh';
import { t } from '../utils/i18n';

interface PactViewProps {
  state: AarambhState;
  onAddFriend: (name: string) => void;
  onRemoveFriend: (id: string) => void;
}

export function PactView({ state, onAddFriend, onRemoveFriend }: PactViewProps) {
  const { language } = state.settings;
  const [name, setName] = useState('');

  return (
    <div className="space-y-4 pb-4">
      <p className="text-xs text-[#59675f] dark:text-[#b9bdd8] leading-relaxed">
        {t(
          language,
          'Up to 3 trusted friends. No feeds, no scores, no comparison — only quiet encouragement.',
          'Sirf 3 close dost. Koi feed nahi, koi leaderboard nahi — sirf pyaara support.'
        )}
      </p>

      {/* Add Friend Form */}
      {state.friends.length < 3 && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!name.trim()) return;
            onAddFriend(name);
            setName('');
          }}
          className="flex gap-2"
        >
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t(language, 'Friend’s first name', 'Dost ka naam')}
            className="flex-1 min-h-[48px] glass-panel rounded-2xl px-4 text-sm text-[#24302a] dark:text-[#f2f0fa] placeholder:text-[#7b8880]/70 focus:outline-none focus:ring-2 focus:ring-[#587f68]/40"
          />
          <button
            type="submit"
            disabled={!name.trim()}
            aria-label="Add friend"
            className="min-w-[52px] min-h-[48px] rounded-2xl bg-[#587f68] dark:bg-[#9ecbb0] text-white dark:text-[#14172b] flex items-center justify-center disabled:opacity-45"
          >
            <UserPlus className="w-5 h-5" />
          </button>
        </form>
      )}

      {/* Friends list */}
      {state.friends.length === 0 ? (
        <div className="glass-panel rounded-3xl p-6 text-center space-y-1.5">
          <p className="font-display text-base text-[#24302a] dark:text-[#f2f0fa]">
            {t(language, 'Your circle is quiet right now', 'Abhi aapka pact khali hai')}
          </p>
          <p className="text-xs text-[#59675f] dark:text-[#b9bdd8]">
            {t(language, 'Add up to 3 friends to keep in your circle.', '3 tak dost apni circle mein jodein.')}
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {state.friends.map((friend) => (
            <div key={friend.id} className="glass-panel rounded-3xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#dce9df] to-[#f4d7cb] dark:from-[#303d4d] dark:to-[#4c394e] flex items-center justify-center font-display text-base text-[#24302a] dark:text-[#f2f0fa]">
                    {friend.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="font-medium text-sm text-[#24302a] dark:text-[#f2f0fa]">
                      {friend.name}
                    </p>
                    <p className="text-[11px] text-[#7b8880] dark:text-[#888eae]">
                      {t(language, 'Saved locally in your circle', 'Is device par saved')}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => onRemoveFriend(friend.id)}
                  aria-label={`Remove ${friend.name}`}
                  className="w-9 h-9 rounded-full flex items-center justify-center text-[#7b8880] hover:text-[#b56666]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled
                  aria-label={`${t(language, 'Gentle nudge', 'Nudge')} — ${t(language, 'Coming soon', 'Jald aa raha hai')}`}
                  className="min-h-[44px] rounded-2xl bg-[#7e739e]/10 dark:bg-[#b4a9dc]/10 text-[#6e6a82] dark:text-[#9c99b8] text-xs font-medium flex flex-col items-center justify-center opacity-65 cursor-not-allowed"
                >
                  <span className="flex items-center gap-1.5">
                    <Bell className="w-3.5 h-3.5" />
                    <span>{t(language, 'Gentle nudge', 'Nudge')}</span>
                  </span>
                  <span className="text-[10px] font-normal">{t(language, 'Coming soon', 'Jald aa raha hai')}</span>
                </button>
                <button
                  type="button"
                  disabled
                  aria-label={`${t(language, 'High-five', 'High-five')} — ${t(language, 'Coming soon', 'Jald aa raha hai')}`}
                  className="min-h-[44px] rounded-2xl bg-[#e9b9a3]/18 dark:bg-[#e9b9a3]/10 text-[#7d6254] dark:text-[#bda294] text-xs font-medium flex flex-col items-center justify-center opacity-65 cursor-not-allowed"
                >
                  <span className="flex items-center gap-1.5">
                    <Hand className="w-3.5 h-3.5" />
                    <span>{t(language, 'High-five', 'High-five')}</span>
                  </span>
                  <span className="text-[10px] font-normal">{t(language, 'Coming soon', 'Jald aa raha hai')}</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
