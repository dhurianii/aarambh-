import { useState } from 'react';
import { Bell, Check, Copy, Hand, UserPlus, X } from 'lucide-react';
import type { AarambhState } from '../types/aarambh';
import { t } from '../utils/i18n';

interface PactViewProps {
  state: AarambhState;
  onAddFriend: (name: string) => void;
  onRemoveFriend: (id: string) => void;
  onPingFriend: (id: string, kind: 'nudge' | 'highfive') => void;
  onToast: (text: string, tone?: 'sage' | 'peach' | 'dusk') => void;
}

export function PactView({ state, onAddFriend, onRemoveFriend, onPingFriend, onToast }: PactViewProps) {
  const { language } = state.settings;
  const [name, setName] = useState('');
  const [copied, setCopied] = useState(false);

  const inviteUrl = `https://aarambh.app/pact/${state.settings.gardenName.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'circle'}`;

  const handleCopyInvite = async () => {
    try {
      await navigator.clipboard.writeText(inviteUrl);
      setCopied(true);
      onToast(t(language, 'Invite link copied', 'Invite link copy ho gaya'), 'dusk');
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      onToast(t(language, 'Copy unavailable in this context', 'Link copy nahi ho paya'), 'peach');
    }
  };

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
            {t(language, 'Add up to 3 friends to send gentle nudges.', '3 tak dost jodein aur gentle nudge bhejein.')}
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
                      {t(language, 'In your gentle pact', 'Aapke saath pact mein')}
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
                  onClick={() => onPingFriend(friend.id, 'nudge')}
                  className="min-h-[44px] rounded-2xl bg-[#7e739e]/14 dark:bg-[#b4a9dc]/18 text-[#524872] dark:text-[#d5cef2] text-xs font-medium flex items-center justify-center gap-1.5 active:scale-[0.98] transition-transform"
                >
                  <Bell className="w-3.5 h-3.5" />
                  <span>{t(language, 'Gentle nudge', 'Nudge bhejein')}</span>
                </button>
                <button
                  onClick={() => onPingFriend(friend.id, 'highfive')}
                  className="min-h-[44px] rounded-2xl bg-[#e9b9a3]/28 dark:bg-[#e9b9a3]/20 text-[#724733] dark:text-[#f4d4c5] text-xs font-medium flex items-center justify-center gap-1.5 active:scale-[0.98] transition-transform"
                >
                  <Hand className="w-3.5 h-3.5" />
                  <span>{t(language, 'High-five', 'High-five')}</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Shareable invite link placeholder */}
      <div className="glass-panel rounded-3xl p-4 space-y-2.5">
        <p className="text-xs font-medium text-[#24302a] dark:text-[#f2f0fa]">
          {t(language, 'Shareable invite link (preview)', 'Shareable invite link (preview)')}
        </p>
        <div className="flex items-center gap-2">
          <div className="flex-1 min-w-0 rounded-xl bg-white/60 dark:bg-[#14172b]/60 px-3 py-2.5 text-xs text-[#59675f] dark:text-[#b9bdd8] truncate border border-[#24302a]/8 dark:border-white/10">
            {inviteUrl}
          </div>
          <button
            onClick={handleCopyInvite}
            aria-label="Copy invite link"
            className="min-w-[44px] min-h-[44px] rounded-xl glass-elevated flex items-center justify-center text-[#24302a] dark:text-[#f2f0fa]"
          >
            {copied ? <Check className="w-4 h-4 text-[#587f68]" /> : <Copy className="w-4 h-4" />}
          </button>
        </div>
        <p className="text-[11px] text-[#7b8880] dark:text-[#888eae]">
          {t(
            language,
            'Local simulation — nudges and high-fives stay private on this device.',
            'Local simulation — nudges aur high-fives sirf is device par dikhte hain.'
          )}
        </p>
      </div>
    </div>
  );
}
