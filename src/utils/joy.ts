import type { AarambhState } from '../types/aarambh';
import { daysBetween } from './dates';
import {
  getLongestRun,
  getPlantStage,
  getTotalPoints,
  getVotesForIdentity,
} from './scoring';

/** One tiny, gentle quest per day. Opening the app always has one new surprise. */
export interface BloomQuest {
  id: number;
  emoji: string;
  titleEn: string;
  titleHi: string;
  en: string;
  hi: string;
}

export const BLOOM_QUESTS: BloomQuest[] = [
  { id: 0, emoji: '🌬️', titleEn: 'One deep breath', titleHi: 'Ek gehri saans', en: 'Step outside or open a window. Take 3 slow breaths and feel the air.', hi: 'Bahir niklein ya khidki kholein. 3 dheemi saansein lein aur hawa mehsoos karein.' },
  { id: 1, emoji: '💧', titleEn: 'Drink water first', titleHi: 'Pehle paani piyein', en: 'Drink one full glass of water before your next tea or coffee.', hi: 'Agle chai ya coffee se pehle ek poora glass paani piyein.' },
  { id: 2, emoji: '☀️', titleEn: 'Find the light', titleHi: 'Roshni dhoondein', en: 'Stand in the sunlight for 60 seconds and let your shoulders drop.', hi: '60 second dhoop mein khade rahein aur kandhe dheele chhod dein.' },
  { id: 3, emoji: '💌', titleEn: 'Send one kind text', titleHi: 'Ek pyaara message', en: 'Message someone who quietly helped you recently. Just two warm lines.', hi: 'Kisi aise insaan ko message karein jisne chupchap madad ki ho. Do pyaari lines.' },
  { id: 4, emoji: '🧹', titleEn: 'One tiny corner', titleHi: 'Ek chhota kona', en: 'Clear one small surface — a desk corner or one shelf. Only one.', hi: 'Ek chhoti jagah saaf karein — table ka kona ya ek shelf. Sirf ek.' },
  { id: 5, emoji: '🎧', titleEn: 'Listen fully', titleHi: 'Dhyan se sunein', en: 'Play one song you love and do nothing else for three minutes.', hi: 'Apna pasandida gaana bajayein aur teen minute sirf sunein.' },
  { id: 6, emoji: '📝', titleEn: 'One line of gratitude', titleHi: 'Shukriya ki ek line', en: 'Write one line about something small that went right today.', hi: 'Aaj ki kisi chhoti achhi baat ke baare mein ek line likhein.' },
  { id: 7, emoji: '🌿', titleEn: 'Ten-minute walk', titleHi: 'Das minute ki sair', en: 'Walk without your phone for ten minutes. Notice the colours around you.', hi: 'Phone ke bina das minute chalein. Aas paas ke rangon par dhyan dein.' },
  { id: 8, emoji: '🧘', titleEn: 'Unclench your jaw', titleHi: 'Jabda dheela karein', en: 'Drop your shoulders, unclench your jaw, relax your forehead. Stay for 5 breaths.', hi: 'Kandhe neeche karein, jabda dheela chhodein, maatha shant karein. 5 saansein rukein.' },
  { id: 9, emoji: '🍎', titleEn: 'Eat one fruit slowly', titleHi: 'Ek phal aaram se', en: 'Eat a fruit today without any screen. Taste each bite.', hi: 'Aaj ek phal bina screen ke khayein. Har bite ka swaad lein.' },
  { id: 10, emoji: '🛏️', titleEn: 'Make your bed', titleHi: 'Bistar set karein', en: 'Smooth your blanket and fluff your pillow. A tiny fresh start.', hi: 'Kambal seedha karein aur takiya theek karein. Ek chhoti nayi shuruaat.' },
  { id: 11, emoji: '🪞', titleEn: 'One kind mirror line', titleHi: 'Aaine mein ek pyaar', en: 'Look at yourself and say one true, kind thing out loud.', hi: 'Aaine mein khud ko dekh kar ek sachchi, pyaari baat bolein.' },
  { id: 12, emoji: '📵', titleEn: 'Phone-free first 10', titleHi: 'Pehle 10 minute bina phone', en: 'For the first ten minutes after waking, leave your phone untouched.', hi: 'Uthne ke baad pehle das minute phone ko haath na lagayein.' },
  { id: 13, emoji: '🎨', titleEn: 'Doodle for two minutes', titleHi: 'Do minute ka doodle', en: 'Draw something silly on paper. No one needs to see it.', hi: 'Kaagaz par kuch bhi bana dein. Kisi ko dekhna nahi hai.' },
  { id: 14, emoji: '🌙', titleEn: 'Lower the lights', titleHi: 'Roshni kam karein', en: 'Dim one light an hour before bed. Let your eyes rest.', hi: 'Sone se ek ghanta pehle ek light kam karein. Aankhon ko aaram dein.' },
  { id: 15, emoji: '🤝', titleEn: 'Give one real compliment', titleHi: 'Ek sachchi tareef', en: 'Tell someone something specific you admire about how they do life.', hi: 'Kisi ko batayein ki aapko unke kaam karne ka kaunsa tareeqa pasand hai.' },
  { id: 16, emoji: '📚', titleEn: 'Read one page', titleHi: 'Ek page padhein', en: 'Open any book and read a single page. One page counts.', hi: 'Koi bhi kitaab kholein aur ek page padhein. Ek page bhi kaafi hai.' },
  { id: 17, emoji: '☕', titleEn: 'Savouring sip', titleHi: 'Ek khushboo wala sip', en: 'Take your first sip of tea or coffee slowly, with both hands.', hi: 'Chai ya coffee ka pehla sip dono haathon se, aaram se lein.' },
  { id: 18, emoji: '🧺', titleEn: 'Put one thing away', titleHi: 'Ek cheez rakhein', en: 'Put away one item that has been lying out of place for days.', hi: 'Ek cheez uthayein jo kai dinon se bikhri padi hai.' },
  { id: 19, emoji: '🌼', titleEn: 'Notice something green', titleHi: 'Hariyali pe dhyan', en: 'Find one tree, plant or patch of grass and really look at it.', hi: 'Koi ek ped, paudha ya ghaas dhoondein aur theek se dekhein.' },
  { id: 20, emoji: '✍️', titleEn: 'Three lines of a diary', titleHi: 'Teen lines ki diary', en: 'Write three short lines: what happened, how it felt, what to keep.', hi: 'Teen chhoti lines likhein: kya hua, kaisa laga, kya yaad rakhna hai.' },
  { id: 21, emoji: '💤', titleEn: 'Earlier by ten minutes', titleHi: 'Das minute pehle', en: 'Start winding down for sleep ten minutes earlier than usual.', hi: 'Aaj hamesha se das minute pehle sone ki taiyari karein.' },
  { id: 22, emoji: '🎁', titleEn: 'An act of patience', titleHi: 'Sabr ka chhota tohfa', en: 'Choose patience once today where you would normally rush.', hi: 'Aaj ek jagah jahan aap hasty karte hain, wahan sabr chunein.' },
  { id: 23, emoji: '🧠', titleEn: 'Learn one small word', titleHi: 'Ek naya shabd', en: 'Learn one new word, phrase or tiny fact and remember it.', hi: 'Ek naya shabd ya chhoti si nayi baat seekhein aur yaad rakhein.' },
  { id: 24, emoji: '🫶', titleEn: 'Thank past you', titleHi: 'Purane kal ko shukriya', en: 'Name one thing your past self did that made today easier.', hi: 'Ek cheez yaad karein jo aapne pehle ki thi aur aaj aasaan ban gayi.' },
  { id: 25, emoji: '🌈', titleEn: 'Notice three colours', titleHi: 'Teen rang dhoondein', en: 'Find three colours you like around you right now.', hi: 'Abhi aas paas apne pasandide teen rang dhoondein.' },
  { id: 26, emoji: '🍽️', titleEn: 'Eat one meal seated', titleHi: 'Ek waqt sukoon se', en: 'Eat one meal today sitting down, without walking around or scrolling.', hi: 'Aaj ek meal baithkar khayein, bina chalte ya scroll kiye.' },
  { id: 27, emoji: '📞', titleEn: 'A two-minute call', titleHi: 'Do minute ka call', en: 'Call someone you miss. Two minutes is enough to make their day.', hi: 'Kisi yaad aane wale ko call karein. Do minute kaafi hain.' },
  { id: 28, emoji: '🪴', titleEn: 'Tend one thing', titleHi: 'Ek cheez sambhalein', en: 'Water a plant, wipe your desk, or tidy one bag. Care in small doses.', hi: 'Paudhe ko paani dein, table saaf karein, ya ek bag theek karein.' },
  { id: 29, emoji: '🌤️', titleEn: 'Look up for a minute', titleHi: 'Ek minute upar dekhein', en: 'Go out or look out the window and watch the sky for 60 seconds.', hi: 'Bahir jaayein ya khidki se aasman ko 60 second dekhein.' },
];

export const DAILY_QUOTES: { en: string; hi: string; authorEn: string; authorHi: string }[] = [
  { en: 'Small steps every day create big results.', hi: 'Har din ke chhote kadam milkar badi manzil banate hain.', authorEn: 'Aarambh', authorHi: 'Aarambh' },
  { en: 'You do not have to be extreme. Just consistent.', hi: 'Bahut zyada nahi, bas thoda-nirdhant hona kaafi hai.', authorEn: 'James Clear', authorHi: 'James Clear' },
  { en: 'The comeback is always stronger than the setback.', hi: 'Wapas lautna har baar haar se zyada mazboot hota hai.', authorEn: 'Aarambh', authorHi: 'Aarambh' },
  { en: 'Almost everything works when you work on it gently.', hi: 'Har cheez tab kaam karti hai jab aap dheere se mehnat karte hain.', authorEn: 'Aarambh', authorHi: 'Aarambh' },
  { en: 'Rest is part of the routine, not a break from it.', hi: 'Aaram routine ka hissa hai, usse chhutti nahi.', authorEn: 'Aarambh', authorHi: 'Aarambh' },
  { en: 'You do not rise to your goals. You fall to your systems.', hi: 'Aap apne lakshya tak nahi uthte, aap apne dhaanche tak girte hain.', authorEn: 'James Clear', authorHi: 'James Clear' },
  { en: 'A little progress each day adds up to big results.', hi: 'Har din thoda sa sudhar milkar badi safalta banata hai.', authorEn: 'Aarambh', authorHi: 'Aarambh' },
  { en: 'Do it with love, or do not do it at all.', hi: 'Pyaar se karein, warna na karein.', authorEn: 'Aarambh', authorHi: 'Aarambh' },
  { en: 'What you do every day matters more than what you do once.', hi: 'Jo aap roz karte hain, woh ek baar ki koshish se zyada mayne rakhta hai.', authorEn: 'Aarambh', authorHi: 'Aarambh' },
  { en: 'Breathe first. The next step will still be there.', hi: 'Pehle saans lein. Agla kadam wahi rahega.', authorEn: 'Aarambh', authorHi: 'Aarambh' },
  { en: 'Be gentle with yourself. You are a work in progress.', hi: 'Khud ke saath narm rahein. Aap abhi bhi ban rahe hain.', authorEn: 'Aarambh', authorHi: 'Aarambh' },
  { en: 'Tiny votes, cast daily, elect a new you.', hi: 'Roz ke chhote votes ek naye aap ko chunte hain.', authorEn: 'Aarambh', authorHi: 'Aarambh' },
];

function hashString(text: string): number {
  let hash = 0;
  for (let i = 0; i < text.length; i++) {
    hash = (hash * 31 + text.charCodeAt(i)) >>> 0;
  }
  return hash;
}

export function getDailyQuest(dateKey: string): BloomQuest {
  return BLOOM_QUESTS[hashString(dateKey) % BLOOM_QUESTS.length];
}

export function getDailyQuote(dateKey: string) {
  return DAILY_QUOTES[hashString(`quote-${dateKey}`) % DAILY_QUOTES.length];
}

export interface BloomBadge {
  id: string;
  emoji: string;
  nameEn: string;
  nameHi: string;
  descEn: string;
  descHi: string;
  unlocked: boolean;
  progress: number; // 0..1
}

export function getBadges(state: AarambhState): BloomBadge[] {
  const votes = state.logs.length;
  const longestRun = getLongestRun(state.logs);
  const bestStage = state.identities.reduce((best, identity) => {
    const stage = getPlantStage(getVotesForIdentity(identity.id, state.actions, state.logs));
    return Math.max(best, stage);
  }, 0);
  const points = getTotalPoints(state.logs, state.comebacks);
  const bloomDays = new Set(state.blooms.map((b) => b.date)).size;

  const ratio = (value: number, target: number) => Math.max(0, Math.min(1, value / target));

  return [
    { id: 'first-seed', emoji: '🌱', nameEn: 'First Seed', nameHi: 'Pehla Beej', descEn: 'Cast your first quiet vote', descHi: 'Apna pehla vote daalein', unlocked: votes >= 1, progress: ratio(votes, 1) },
    { id: 'comeback', emoji: '🕊️', nameEn: 'Soft Comeback', nameHi: 'Narm Wapsi', descEn: 'Return after a pause', descHi: 'Rukne ke baad wapas aayein', unlocked: state.comebacks.length >= 1, progress: ratio(state.comebacks.length, 1) },
    { id: 'three-days', emoji: '🔥', nameEn: 'Three Gentle Days', nameHi: 'Teen Narm Din', descEn: 'Show up 3 days in a row', descHi: 'Lagataar 3 din aayein', unlocked: longestRun >= 3, progress: ratio(longestRun, 3) },
    { id: 'seven-days', emoji: '📅', nameEn: 'A Full Week', nameHi: 'Ek Poora Hafta', descEn: 'Show up 7 days in a row', descHi: 'Lagataar 7 din aayein', unlocked: longestRun >= 7, progress: ratio(longestRun, 7) },
    { id: 'blooming', emoji: '🌸', nameEn: 'First Bloom', nameHi: 'Pehla Phool', descEn: 'Grow any plant to stage 5', descHi: 'Kisi paudhe ko stage 5 tak ugayein', unlocked: bestStage >= 4, progress: ratio(bestStage, 4) },
    { id: 'radiant', emoji: '🌳', nameEn: 'Full Canopy', nameHi: 'Poorna Chhaaya', descEn: 'Grow any plant to stage 6', descHi: 'Kisi paudhe ko stage 6 tak ugayein', unlocked: bestStage >= 5, progress: ratio(bestStage, 5) },
    { id: 'writer', emoji: '✍️', nameEn: 'Quiet Writer', nameHi: 'Shant Lekhak', descEn: 'Write 3 journal notes', descHi: '3 journal notes likhein', unlocked: state.journalEntries.length >= 3, progress: ratio(state.journalEntries.length, 3) },
    { id: 'sealer', emoji: '🔒', nameEn: 'Sealed Promise', nameHi: 'Sealed Wada', descEn: 'Seal one letter to yourself', descHi: 'Khud ke naam ek khat seal karein', unlocked: state.letters.length >= 1, progress: ratio(state.letters.length, 1) },
    { id: 'calm', emoji: '🧘', nameEn: 'Calm Keeper', nameHi: 'Shanti Rakshak', descEn: 'Finish 3 calm minutes', descHi: '3 calm minute poore karein', unlocked: state.calmSessions.length >= 3, progress: ratio(state.calmSessions.length, 3) },
    { id: 'bloomer', emoji: '🌼', nameEn: 'Bloom Collector', nameHi: 'Phool Sangrahak', descEn: 'Finish 5 daily quests', descHi: '5 daily quests poore karein', unlocked: bloomDays >= 5, progress: ratio(bloomDays, 5) },
    { id: 'points', emoji: '✨', nameEn: 'Hundred Points', nameHi: 'Sau Points', descEn: 'Collect 100 gentle points', descHi: '100 pyaare points ikatthe karein', unlocked: points >= 100, progress: ratio(points, 100) },
    { id: 'wheel', emoji: '🧭', nameEn: 'Balanced Wheel', nameHi: 'Santulit Wheel', descEn: 'Log 4 weekly Life Wheel check-ins', descHi: '4 hafte Life Wheel bharein', unlocked: state.lifeWheelRatings.length >= 4, progress: ratio(state.lifeWheelRatings.length, 4) },
  ];
}

/** Days between the most recent logged day and today, used for gentle nudges. */
export function daysSinceLastVote(state: AarambhState, todayKey: string): number | null {
  if (state.logs.length === 0) return null;
  const latest = [...state.logs].map((l) => l.date).sort().pop();
  if (!latest) return null;
  return Math.max(0, daysBetween(latest, todayKey));
}

