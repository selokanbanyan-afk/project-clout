// ─────────────────────────────────────────────────────────────
// EVENTS (SD chapter 9). Three categories, in priority order:
// scheduled → stat-triggered → chance. Cards follow the Bible's
// anatomy (5.5): category tag, trouble-type tag, context, title,
// story, cast art with the player's expression, choices with hints.
//
// Outcomes (Milestone 4):
//   size    fans / haters as ▲ sizes (1 small … 3 large, negative = ▼),
//           a share of the audience (config/eventsConfig.ts OUTCOME_SIZES)
//   change  money, Heat and its type (fixed amounts)
//   share   a percentage of followers / haters / money (Meltdowns, SD 3.9)
//   rolled  "?": the outcome above is the good version; `bad` and `unique`
//           are the other ways it can go (decided Dec 14)
// Hints (▲ ▼, ?, ↻) are worked out from each choice, so they always match.
// The selection rules live in game/events.ts. This file holds the
// cards that existed before M4; the new library is data/eventLibrary.ts,
// each job's own cards are in data/jobEvents.ts and each content type's
// in data/contentEvents.ts.
// SAFE TO EDIT: any text, both languages (docs/WRITING_GUIDE.md).
// ─────────────────────────────────────────────────────────────

import { PET_CARDS } from './petEvents';
import type { PetTemperId } from './pets';
import { DEBT, SKIP_RISK, type DaySlot, type HeatBand, type ReputationBand, type TierName, type TroubleType } from '../config/gameConfig';
import type { LocationId } from './locations';
import { tx } from '../text/language';
import type { StatChange } from './actions';
import { EVENT_LIBRARY } from './eventLibrary';
import { JOB_EVENTS } from './jobEvents';
import { CONTENT_EVENTS } from './contentEvents';
import { CALLBACK_EVENTS } from './callbacks';
import { FLAUNTIES_EVENTS } from './flaunties';
import { LUCKY_EVENTS } from './luckyEvents';
import { CALENDAR_EVENTS } from './calendar';
import { TIER_LIFE } from './tierLife';
import { CHARACTER_EVENTS } from './characters';
import { CHAPTER_EVENTS } from './story/chapters';

/** 'main': a card of the Main Story (data/story/chapters/, ADR-120). 'story': one of a Character Story (data/characters/, ADR-119). */
export type EventCategory = 'scheduled' | 'main' | 'story' | 'stat' | 'chance';

export const EVENT_PRIORITY: Record<EventCategory, number> = { scheduled: 1, main: 2, story: 3, stat: 4, chance: 5 };
export const EVENT_CATEGORY_LABEL: Record<EventCategory, string> = { scheduled: tx('On the calendar', 'Ada di kalender'), stat: tx('Because of you', 'Gara-gara kamu'), main: tx('Your story', 'Ceritamu'), story: tx('Someone you know', 'Orang yang kamu kenal'), chance: tx('Out of the blue', 'Tiba-tiba') };

/** Fans and haters as sizes: 1 small, 2 medium, 3 large; negative is a loss (▼). */
export type OutcomeSize = { fans?: number; haters?: number };

/** One way a choice can turn out. */
export type Outcome = {
  outcome: string;
  size?: OutcomeSize;
  change?: StatChange;
  /** Money rolled evenly in a range, e.g. [-10_000, 10_000] (Milestone 5: risky offers). Added to any fixed money. */
  moneyRange?: [number, number];
  /**
   * Money as days of a typical day's income at the player's tier (TYPICAL_DAILY_INCOME, ADR-118): 1 earns a day's income,
   * -0.5 costs half a day's. For cards every tier can get. Added to any fixed money.
   */
  pay?: number;
  /** Shares of the audience or money, e.g. { followers: -0.12 } (Meltdowns). */
  share?: { followers?: number; fans?: number; haters?: number; money?: number };
  /** The likes on the player's latest posts are multiplied by this (ADR-104). */
  likesBoost?: number;
  flag?: string;
  /** Bond with the person the card is about (`with`), ADR-119. */
  bond?: number;
  /** The rival's cards: how things stand between you from now on. */
  stance?: 'ally' | 'frenemy' | 'nemesis';
  followUp?: string;
  followUpDays?: number;
  opensSpecial?: string;
  feedPost?: string;
};

export type EventChoice = Outcome & {
  /** A verb, four words or fewer (SD 9.13). */
  label: string;
  change: StatChange;
  /** ADR-106: the money it loses is part of what happens (a fine, lost pay), not a price: never shown before choosing. */
  hiddenCost?: boolean;
  /** "?": the result is rolled. The fields above are the good version. */
  rolled?: { bad: Outcome; unique?: Outcome };
  /** Shown greyed out with its requirement (at most one per card). Notorious counts as Infamous. */
  requires?: ReputationBand[];
  /** Heat range the choice needs (SD 8.4: lifeline choices). */
  heatMin?: number;
  heatMax?: number;
  /** Rescue: sets the balance back to $0 (SD 8.4, "debt cleared"). */
  clearDebt?: boolean;
  /** Slots of the day this choice takes (ADR-104). */
  costSlots?: number;
  /** A share of fans lost when chosen (Milestone 3: the rival taking a missed deal). */
  fanLossShare?: number;
};

export type EventMood = 'opportunity' | 'comedy' | 'trouble';

export type GameEvent = {
  id: string;
  category: EventCategory;
  trouble?: TroubleType;
  /** Chance events: opportunity and comedy, or trouble (SD 9.8 Heat mood). */
  mood?: EventMood;
  title: string;
  story: string;
  /** Who appears in the cast art; also used for cast spacing. */
  cast: string;
  /** Who the card is about: a person's id, 'bestFriend', 'rival', 'partner', 'twins' (both cats) or 'pet' (the one at home). They are in the picture. */
  with?: string;
  /** The player's face on the card. */
  expression: string;
  /** Why it is here: the past choice that brought it back, shown on the card (data/callbacks.ts). */
  because?: string;
  sticky?: boolean;
  /** Where and how the card's picture is staged, when its cast line isn't enough (data/eventStaging.ts reads it). */
  stage?: { place?: string; kind?: 'person' | 'online' | 'thing'; count?: 1 | 2; body?: 'feminine' | 'masculine'; /** A name for someone who returns on other cards, so they look the same on each: 'mug-owner'. Give those cards the same body and the same kind of cast line. */ who?: string };
  /** Choices the player can't take are hidden instead of shown locked (SD 8.4: the lifeline's choices are "shown to" some players). */
  hideLocked?: boolean;
  /** Public events: the post that caused it, shown in the feed before the card. */
  causePost?: { authorId: string; caption: string };
  // ── Eligibility and repeat rules (SD 9.3, 9.9) ──
  /** Action tags this event reacts to: weighted up while they're fresh (SD 9.8). */
  reactsTo?: string[];
  minTier?: TierName;
  maxTier?: TierName;
  bands?: ReputationBand[];
  heatBands?: HeatBand[];
  niche?: string;
  needsFlag?: string;
  notFlag?: string;
  /** The Flaunties (data/flaunties.ts): how many "vote:" flags the player has. */
  needsVotes?: { atLeast?: number; below?: number };
  /** 'once' ever, once a 'season', or a cooldown in days. Chance events default to the chance cooldown. */
  repeat?: 'once' | 'season' | number;
  /** Content events: the content type id. These play only after posting that type (contentCheck). */
  content?: string;
  /** Content events: only after a post made at these times of day, with one of these formats (data/contentMoves.ts), or at or not at these places (ADR-105). */
  when?: DaySlot[];
  moves?: string[];
  places?: LocationId[];
  notPlaces?: LocationId[];
  /** Job events: the job id. These play only after a shift of that job (jobCheck), never from the general chance pool. */
  job?: string;
  /** ADR-122: about the player's pet ({pet}), and when it can come: after time together, a photo of it, any post from home, a livestream from home. Level cards come by themselves. */
  pet?: { when: ('play' | 'photo' | 'home' | 'live')[]; tempers?: PetTemperId[] };
  /** Relative weight among eligible chance events (default 1). */
  weight?: number;
  choices: EventChoice[];
};

const CORE_EVENTS: GameEvent[] = [
  // ── Scheduled ──
  {
    id: 'welcome', category: 'scheduled', title: tx('Welcome to Flaunt', 'Selamat Datang di Flaunt'), cast: tx('Flaunt mascot', 'Maskot Flaunt'),
    expression: 'Delighted', story: tx('Your Flaunt account is live, but nobody has seen it yet. The app\'s mascot says you should fill in your profile.', 'Akun Flaunt-mu sudah aktif, tapi belum ada yang melihatnya. Maskot aplikasinya menyarankan kamu mengisi profilmu.'),
    choices: [
      { label: tx('Post an introduction', 'Posting perkenalan'), outcome: tx('Three accounts say hi to you, and one of them is a bot.', 'Tiga akun menyapamu, dan salah satunya bot.'), change: {}, size: { fans: 1 } },
      { label: tx('Leave your profile empty', 'Biarkan profilmu kosong'), outcome: tx('Your profile stays empty, and the mascot reminds you about it four times.', 'Profilmu tetap kosong, dan maskotnya mengingatkanmu empat kali.'), change: {} },
    ],
  },
  // M13 (plan D1-8): the story card after the first job of a new game. Never drawn by chance and never in
  // SCHEDULE; game/tutorial.ts queues it. Flags starting "story:" go to the story's own flags.
  {
    id: 'yacht-receipt', category: 'scheduled', title: tx('Are you {yacht}?', 'Kamu {yacht}, ya?'), cast: tx('A customer', 'Seorang pelanggan'),
    expression: 'Shocked', story: tx('A customer shows you the video of your fall on their phone and asks if it\'s you.', 'Seorang pelanggan menunjukkan video kamu jatuh di HP-nya dan bertanya apa itu kamu.'),
    choices: [
      { label: tx('Say it isn\'t you', 'Bilang itu bukan kamu'), outcome: tx('They say you really look like that person, and they leave.', 'Katanya kamu mirip sekali dengan orang itu, lalu dia pergi.'), change: {}, flag: 'story:saidNo' },
      { label: tx('Sign their receipt', 'Tanda tangani struknya'), outcome: tx('You sign it "{yacht}", and they post a photo of it right away.', 'Kamu menandatanganinya "{yacht}", dan dia langsung memposting fotonya.'), change: {}, size: { fans: 1 }, flag: 'story:ownedTheMeme' },
    ],
  },
  {
    id: 'valentines', category: 'scheduled', title: tx("Valentine's Day", "Hari Valentine"), cast: tx('Couples in the feed', 'Pasangan-pasangan di feed'),
    expression: 'Happy', story: tx('It\'s Valentine\'s Day, and your feed is full of couples. You could post about being single.', 'Ini Hari Valentine, dan feed-mu penuh foto pasangan. Kamu bisa memposting soal jadi jomblo.'),
    choices: [
      { label: tx('Post about self-love', 'Posting self-love'), outcome: tx('You post a photo with a cake just for yourself, and people like it: "needed this tbh".', 'Kamu memposting foto dengan kue untukmu sendiri, dan orang-orang suka: "butuh banget lihat ini".'), change: {}, size: { fans: 2 } },
      { label: tx('Make fun of couples', 'Ejek para pasangan'), outcome: tx('Some people laugh, but the couples are angry at you.', 'Ada yang tertawa, tapi para pasangan marah kepadamu.'), change: { heat: 10, trouble: 'Outrage' }, size: { fans: 1, haters: 2 } },
    ],
  },

  // ── The rival's feud chain ({rival} is Sasha or Simon, M11) (SD 9.11) ──
  {
    id: 'sasha-copy', category: 'chance', mood: 'trouble', trouble: 'Outrage', title: tx('{rival} says you copied {rival.him}', '{rival} bilang kamu meniru dia'), cast: tx('{rival.handle} (rival)', '{rival.handle} (rival)'),
    expression: 'Shocked', story: tx('{rival.handle} is telling everyone that you copied {rival.his} outfit, and {rival.his} followers are already in your comments.', '{rival.handle} bilang ke semua orang kalau kamu meniru outfit-nya, dan followers-nya sudah menyerbu komentarmu.'),
    causePost: { authorId: 'sasha', caption: tx('copy my fit harder bestie 🙄 #Y2K', 'niru outfit gue yang niat dikit dong bestie 🙄 #Y2K') },
    reactsTo: ['trend:'], niche: 'Fashion', repeat: 'once', weight: 3,
    choices: [
      { label: tx('Apologize publicly', 'Minta maaf terbuka'), outcome: tx('You say sorry and things calm down. {rival} likes your apology.', 'Kamu minta maaf dan suasana mereda. {rival} menyukai permintaan maafmu.'), change: { heat: -8 }, size: { fans: -1 }, followUp: 'sasha-collab', followUpDays: 3, feedPost: tx('hey {rival.handle} genuinely didn\'t mean to copy, sorry if it came off that way 💕', 'hai {rival.handle} sumpah nggak niat niru, maaf ya kalau kesannya gitu 💕') },
      { label: tx('Argue back online', 'Balas dia di Flaunt'), outcome: tx('You argue back, and more and more people join in.', 'Kamu membalas, dan makin banyak orang yang ikut ribut.'), change: { heat: 10, trouble: 'Outrage' }, size: { fans: 2, haters: 3 }, followUp: 'sasha-receipts', followUpDays: 3, flag: 'feud:sasha', feedPost: tx('i wore it first but ok 💅', 'aku yang pake duluan sih, tapi yaudah 💅') },
      { label: tx('Mock {rival.his} post', 'Ejek post-nya'), outcome: tx('You reply with a video in the same outfit, and most people take your side.', 'Kamu membalas lewat video dengan outfit yang sama, dan kebanyakan orang membelamu.'), change: { heat: 8, trouble: 'Outrage' }, size: { fans: 3, haters: 2 }, requires: ['Infamous'], flag: 'feud:sasha' },
    ],
  },
  {
    id: 'sasha-receipts', category: 'stat', trouble: 'Outrage', title: tx('{rival} posts "proof"', '{rival} memposting "bukti"'), cast: tx('{rival.handle} (rival)', '{rival.handle} (rival)'),
    expression: 'Shocked', story: tx('{rival} posted nine blurry photos as "proof" that you copied {rival.him}, and the post is trending.', '{rival} memposting sembilan foto buram sebagai "bukti" kamu menirunya, dan post-nya trending.'),
    causePost: { authorId: 'sasha', caption: tx('since some of u wanted receipts 🧾 ➡️', 'nih yang kemarin minta bukti 🧾 ➡️') },
    choices: [
      { label: tx('Explain on a livestream', 'Jelaskan lewat Livestream'), outcome: tx('You can now tell your side on a livestream in Action → Special.', 'Sekarang kamu bisa menjelaskan versimu lewat Livestream di Action → Spesial.'), change: {}, opensSpecial: 'damage-control' },
      { label: tx('Stay quiet', 'Diam saja'), outcome: tx('You say nothing, so people think {rival} is right, and some of your fans leave.', 'Kamu diam saja, jadi orang mengira {rival} benar, dan sebagian fans-mu pergi.'), change: { heat: 4, trouble: 'Outrage' }, size: { fans: -2 } },
    ],
  },
  {
    id: 'sasha-collab', category: 'stat', title: tx('{rival} offers a collab', '{rival} mengajak collab'), cast: tx('{rival.handle} (rival)', '{rival.handle} (rival)'),
    expression: 'Smug', story: tx('After your apology, {rival} sends you a DM: "it\'s ok. want to collab?"', 'Setelah kamu meminta maaf, {rival} mengirim DM: "udah, santai. mau collab?"'),
    choices: [
      { label: tx('Accept {rival.his} offer', 'Terima ajakannya'), outcome: tx('{rival} is now your Friend, so collabs with {rival.him} are easier.', '{rival} sekarang Teman, jadi collab dengannya lebih mudah.'), change: {}, size: { fans: 2 }, flag: 'ally:sasha' },
      { label: tx('Politely decline', 'Tolak baik-baik'), outcome: tx('{rival.She} reads your message and doesn\'t reply.', 'Dia membaca pesanmu, tapi tidak membalas.'), change: {} },
    ],
  },

  // ── Chance events from before M4 ──
  {
    id: 'fan-shows-up', category: 'chance', mood: 'trouble', trouble: 'Obsession', title: tx('A fan keeps showing up', 'Fans yang selalu muncul'), cast: tx('A very dedicated fan', 'Fans yang sangat setia'),
    expression: 'Shocked', story: tx('The same fan keeps turning up where you film, but you never told them where you\'d be.', 'Fans yang sama selalu muncul di lokasi syutingmu, padahal kamu tidak pernah memberi tahu lokasinya.'),
    reactsTo: ['risk:location'],
    choices: [
      { label: tx('Change your routine', 'Ubah rutinitasmu'), outcome: tx('The fan can\'t find you anymore, but some of your other fans can\'t either.', 'Fans itu tidak bisa menemukanmu lagi, tapi beberapa fans lain juga tidak bisa.'), change: { heat: -4 }, size: { fans: -1 } },
      { label: tx('Post your location anyway', 'Tetap bagikan lokasi'), outcome: tx('The post does well, but people warn you: "bestie that\'s a stalker".', 'Post-nya ramai, tapi orang memperingatkanmu: "bestie itu mah stalker".'), change: { heat: 10, trouble: 'Obsession' }, size: { fans: 2 }, rolled: { bad: { outcome: tx('Twelve more fans show up, and one of them brings a tent.', 'Dua belas fans lagi datang, dan salah satunya membawa tenda.'), change: { heat: 14, trouble: 'Obsession' }, size: { fans: -1 } }, unique: { outcome: tx('The fan turns out to be a fashion student and styles you for free for a week.', 'Ternyata fans itu mahasiswa fashion, dan dia mendandanimu gratis selama seminggu.'), size: { fans: 3 } } } },
    ],
  },
  {
    id: 'followers-for-sale', category: 'chance', mood: 'trouble', trouble: 'Legal', title: tx('Followers for sale', 'Followers dijual'), cast: tx('Yin and Yang', 'Yin dan Yang'),
    expression: 'Smug', story: tx('Yin offers to sell you followers, but Yang says real ones are better.', 'Yin menawarkan followers untuk dibeli, tapi kata Yang lebih baik yang asli.'),
    repeat: 'season',
    choices: [
      { label: tx('Take Yang\'s advice', "Ikuti saran Yang"), outcome: tx('You say no to Yin and keep your real followers. Yang is proud of you.', 'Kamu menolak Yin dan tetap dengan followers aslimu. Yang bangga padamu.'), change: {} },
      { label: tx("Buy Yin's followers", "Beli followers dari Yin"), outcome: tx('Your follower count jumps, but the new accounts all write "Nice Post Dear".', 'Jumlah followers-mu melonjak, tapi semua akun barunya menulis "Bagus Sekali Kak".'), change: { money: -40 }, size: { fans: 3 }, rolled: { bad: { outcome: tx('The followers were bots and Flaunt deletes them all overnight. Some of your real fans notice and leave.', 'Followers-nya ternyata bot, dan Flaunt menghapus semuanya dalam semalam. Sebagian fans aslimu tahu dan pergi.'), change: { money: -40, heat: 8, trouble: 'Legal' }, size: { fans: -2 } } } },
    ],
  },

  // ── Stat-triggered (SD 9.7, 8.4) ──
  {
    id: 'friends-warning', category: 'stat', title: tx("A friend's warning", "Peringatan dari teman"), cast: tx('An old friend', 'Teman lama'),
    expression: 'Upset', story: tx('Your Heat just passed 50. A friend texts: "hey are you ok? everyone\'s talking about you"', 'Heat-mu baru saja melewati 50. Seorang teman mengirim pesan: "eh kamu gapapa? semua orang lagi ngomongin kamu"'),
    choices: [
      { label: tx('Take a break', 'Istirahat sebentar'), outcome: tx('You leave your phone in another room for the evening, and things calm down.', 'Kamu meninggalkan HP di kamar lain semalaman, dan suasananya mereda.'), change: { heat: -10 } },
      { label: tx('Ignore it', 'Abaikan saja'), outcome: tx('You keep posting, and the replies get angrier.', 'Kamu terus posting, dan balasannya makin marah.'), change: {}, size: { haters: 1 } },
    ],
  },
  {
    id: 'bills-overdue', category: 'stat', title: tx('Bills overdue', 'Tagihan menunggak'), cast: tx('A stack of envelopes', 'Setumpuk amplop'),
    expression: 'Upset', story: tx('Your balance is below $0. After three days you lose followers every night, and after a week your things are taken. Do a job to pay it off.', 'Saldomu di bawah $0. Setelah tiga hari, followers-mu berkurang tiap malam, dan setelah seminggu barangmu disita. Ambil kerja untuk melunasinya.'), sticky: true,
    choices: [{ label: tx('Got it', 'Oke'), outcome: tx('From day 3 in debt, you\'ll start losing followers.', 'Mulai hari ke-3 berutang, kamu akan kehilangan followers.'), change: {} }],
  },
  {
    id: 'lifeline', category: 'stat', title: tx('Help with your debt', 'Bantuan untuk utangmu'), cast: tx('Someone who can help', 'Orang yang bisa membantu'),
    expression: 'Upset', story: tx('You\'ve been in debt for five days. Some people can help you, but most of them will want something back.', 'Kamu sudah lima hari berutang. Beberapa orang bisa membantu, tapi kebanyakan akan minta balasan.'), sticky: true, hideLocked: true,
    choices: [
      { label: tx('Call friends and family', 'Hubungi teman dan keluarga'), outcome: tx('Your family pays your debt, but they\'ll want a favor later.', 'Keluargamu melunasi utangmu, tapi nanti mereka akan minta bantuanmu.'), change: {}, clearDebt: true, flag: 'favour:family', requires: ['Beloved', 'Relatable'] },
      { label: tx('Start a fan fundraiser', 'Buka donasi fans'), outcome: tx('Your fans pay your debt, but some people say you misused the money.', 'Fans-mu melunasi utangmu, tapi ada yang bilang kamu menyalahgunakan uangnya.'), change: {}, size: { haters: 1 }, clearDebt: true, requires: ['Beloved', 'Relatable'], heatMax: 74 },
      { label: tx("Take Yin's shady deal", "Ambil tawaran gelap Yin"), outcome: tx('Yin pays your debt, so now you owe him a favor.', 'Yin melunasi utangmu, jadi sekarang kamu berutang budi kepadanya.'), change: {}, clearDebt: true, flag: 'favour:yin', requires: ['Controversial', 'Infamous'] },
      { label: tx('Call a loan shark', 'Telepon rentenir'), outcome: tx('Your debt is paid, but the loan shark will come back for the money, with interest.', 'Utangmu lunas, tapi rentenirnya akan datang menagih uangnya, plus bunga.'), change: { heat: DEBT.loanSharkLegalHeat, trouble: 'Legal' }, clearDebt: true, flag: 'loan:shark', requires: ['Controversial', 'Infamous'], heatMin: 50 },
      { label: tx('Sell your story', 'Jual ceritamu ke tabloid'), outcome: tx('A tabloid pays your debt for your story, and the people you talked about are furious.', 'Sebuah tabloid melunasi utangmu demi ceritamu, dan orang-orang yang kamu ceritakan marah besar.'), change: { heat: DEBT.sellStoryOutrage, trouble: 'Outrage' }, clearDebt: true, requires: ['Infamous'], heatMin: 50 },
      { label: tx('Refuse help', 'Tolak bantuan'), outcome: tx('You turn everyone down, so you\'re still in debt.', 'Kamu menolak semuanya, jadi utangmu tetap ada.'), change: {} },
    ],
  },
  {
    id: 'rival-passed', category: 'stat', title: tx('You passed {rival.handle}', 'Kamu menyalip {rival.handle}'), cast: tx('{rival.handle} (rival)', '{rival.handle} (rival)'),
    expression: 'Delighted', story: tx('You now have more followers than {rival}. {rival.She} posted a sunset with the words "some of us have peace".', 'Followers-mu sekarang lebih banyak daripada {rival}. Dia memposting matahari terbenam dengan tulisan "yang penting hati tenang".'),
    choices: [
      { label: tx('Keep it to yourself', 'Simpan sendiri saja'), outcome: tx('You save a screenshot of both numbers and look at it again before bed.', 'Kamu menyimpan screenshot kedua angkanya dan melihatnya lagi sebelum tidur.'), change: {}, size: { fans: 1 } },
      { label: tx('Post about it', 'Posting soal itu'), outcome: tx('Your fans celebrate in the comments, and {rival} posts another sunset.', 'Fans-mu merayakannya di komentar, dan {rival} memposting matahari terbenam lagi.'), change: { heat: 4, trouble: 'Outrage' }, size: { fans: 2, haters: 1 }, feedPost: tx('no thoughts just numbers going up 🏆', 'nggak mau komentar, angkanya aja yang naik 🏆') },
    ],
  },
  {
    id: 'sasha-fan', category: 'stat', title: tx('{rival} thinks you are a fan now', '{rival} mengira kamu fans-nya'), cast: tx('{rival.handle} (rival)', '{rival.handle} (rival)'),
    expression: 'Smug', story: tx('You liked one of {rival.his} posts. {rival.She} shared a screenshot of it and says you\'re {rival.his} fan.', 'Kamu menyukai salah satu post {rival}. Dia membagikan screenshot-nya dan bilang kamu fans-nya.'),
    choices: [
      { label: tx('Pretend you\'re a fan', 'Pura-pura jadi fans'), outcome: tx('You ask for a signed photo as a joke, and {rival.she} really mails you one.', 'Kamu bercanda minta foto bertanda tangan, dan dia benar-benar mengirimkannya.'), change: {}, size: { fans: 1 } },
      { label: tx('Call it an accident', 'Bilang tidak sengaja'), outcome: tx('You say it was an accident, but nobody believes you.', 'Kamu bilang tidak sengaja, tapi tidak ada yang percaya.'), change: {}, size: { haters: 1 } },
    ],
  },
  // M11 S4: dating privately carries a small chance of a rumour (game/hangouts.ts nightSocial).
  {
    id: 'dating-rumour', category: 'stat', title: tx('Dating rumors', 'Gosip pacaran'), cast: tx('A gossip account', 'Akun gosip'),
    expression: 'Shocked', story: tx('Someone posted a blurry photo of you on a date, and everyone wants to know who you were with.', 'Ada yang memposting foto buram kamu sedang kencan, dan semua orang mau tahu kamu bersama siapa.'),
    choices: [
      { label: tx('Say you\'re together', 'Bilang kalian pacaran'), outcome: tx('Everyone knows you\'re a couple now, and your fans are already making videos about you two.', 'Sekarang semua orang tahu kalian pacaran, dan fans-mu sudah membuat video soal kalian berdua.'), change: { heat: 6, trouble: 'Obsession' }, size: { fans: 1 }, flag: 'romance:public' },
      { label: tx('Don\'t comment', 'Jangan berkomentar'), outcome: tx('You say nothing, and people keep guessing who it was.', 'Kamu diam saja, dan orang-orang terus menebak itu siapa.'), change: { heat: 3, trouble: 'Obsession' } },
    ],
  },
  {
    id: 'rival-took-deal', category: 'stat', title: tx('{rival} took your deal', '{rival} mengambil tawaranmu'), cast: tx('{rival.handle} (rival)', '{rival.handle} (rival)'),
    expression: 'Upset', story: tx('You missed the deadline for your brand deal, so the brand gave it to {rival}.', 'Kamu melewatkan tenggat brand deal-mu, jadi brand-nya memberikannya kepada {rival}.'),
    choices: [
      { label: tx('Let it go', 'Relakan'), outcome: tx('You say nothing, and some of your fans go to {rival}.', 'Kamu diam saja, dan sebagian fans-mu pindah ke {rival}.'), change: {}, fanLossShare: 0.04 },
      { label: tx('Complain about it online', 'Protes di Flaunt'), outcome: tx('Fewer fans leave, but people keep reminding you that you missed the deadline.', 'Fans yang pergi lebih sedikit, tapi orang terus mengingatkan bahwa kamu yang telat.'), change: { heat: 6, trouble: 'Outrage' }, size: { haters: 1 }, fanLossShare: 0.02 },
    ],
  },
  {
    id: 'debt-asset', category: 'stat', title: tx('Your things are being taken', 'Barangmu disita'), cast: tx('A repo van outside', 'Mobil penyita di depan rumah'),
    expression: 'Upset', story: tx('You\'ve been in debt for seven days, so they\'re taking one of your things. You can get it back later.', 'Kamu sudah tujuh hari berutang, jadi satu barangmu disita. Nanti barangnya bisa kamu dapatkan lagi.'), sticky: true,
    choices: [{ label: tx('Let them take it', 'Biarkan disita'), outcome: tx('They take one of your things and leave.', 'Mereka mengambil satu barangmu, lalu pergi.'), change: {} }],
  },
  {
    id: 'unmoderated', category: 'stat', trouble: 'Obsession', title: tx('Nobody checked your comments', 'Komentarmu tidak dicek'), cast: tx('A scam bot in your comments', 'Bot penipu di komentarmu'),
    expression: 'Shocked', story: tx('Nobody checked your comments last night. A scam bot pretended to be you, and some of your fans sent it money.', 'Semalam tidak ada yang mengecek komentarmu. Bot penipu menyamar jadi kamu, dan beberapa fans mengirim uang ke bot itu.'),
    choices: [
      { label: tx('Refund the fans', 'Ganti uang para fans'), outcome: tx('You pay the fans back, and they stay.', 'Kamu mengganti uang para fans, dan mereka tidak pergi.'), change: { money: -SKIP_RISK.refund } },
      { label: tx('Don\'t pay them back', 'Jangan ganti uangnya'), outcome: tx('The fans who lost money leave, and people are angry at you.', 'Fans yang kehilangan uang pergi, dan orang-orang marah kepadamu.'), change: {}, size: { fans: -1, haters: 1 } },
    ],
  },
];

export const EVENTS: GameEvent[] = [...CORE_EVENTS, ...PET_CARDS, ...EVENT_LIBRARY, ...JOB_EVENTS, ...CONTENT_EVENTS, ...CALLBACK_EVENTS, ...FLAUNTIES_EVENTS, ...LUCKY_EVENTS, ...CALENDAR_EVENTS, ...TIER_LIFE, ...CHARACTER_EVENTS, ...CHAPTER_EVENTS];

export function findEvent(id: string): GameEvent | undefined {
  return EVENTS.find((e) => e.id === id);
}

/** Every general chance event, for the selection rules in game/events.ts (SD 9.8–9.9). Job events have their own pool. */
export const CHANCE_EVENTS: GameEvent[] = EVENTS.filter((e) => e.category === 'chance' && !e.job && !e.content && !e.pet);
/** Job events by job id (Milestone 4 addition). */
export const JOB_EVENT_POOL: GameEvent[] = EVENTS.filter((e) => e.job);
/** Content events by content type (Milestone 4 addition). */
export const CONTENT_EVENT_POOL: GameEvent[] = EVENTS.filter((e) => e.content);

/** The first spring's own events (SD 9.6). Every later date is in config/calendarConfig.ts (ADR-118). Season, day of season, first year, last year (optional), niche. */
export type ScheduleEntry = { id: string; season: 'Spring' | 'Summer' | 'Autumn' | 'Winter'; day: number; fromYear: number; toYear?: number; niche?: string };
export const SCHEDULE: ScheduleEntry[] = [
  { id: 'welcome', season: 'Spring', day: 1, fromYear: 1, toYear: 1 },
  // The Flaunties (v0.9, ADR-078): something planned every day from 12 to 20, in the first year only.
  { id: 'flaunties-nominated', season: 'Spring', day: 12, fromYear: 1, toYear: 1 },
  { id: 'flaunties-posters', season: 'Spring', day: 13, fromYear: 1, toYear: 1 },
  { id: 'flaunties-cupcakes', season: 'Spring', day: 15, fromYear: 1, toYear: 1 },
  { id: 'flaunties-radio', season: 'Spring', day: 16, fromYear: 1, toYear: 1 },
  { id: 'flaunties-outfit', season: 'Spring', day: 17, fromYear: 1, toYear: 1 },
  { id: 'flaunties-poll', season: 'Spring', day: 18, fromYear: 1, toYear: 1 },
  { id: 'flaunties-won', season: 'Spring', day: 19, fromYear: 1, toYear: 1 },
  { id: 'flaunties-lost', season: 'Spring', day: 19, fromYear: 1, toYear: 1 },
  { id: 'flaunties-bought', season: 'Spring', day: 19, fromYear: 1, toYear: 1 },
  // Fashion has its Fashion Week on Day 20 (calendarConfig).
  ...['Comedy', 'Gaming', 'Travel', 'Sport'].map((niche): ScheduleEntry => ({ id: 'flaunties-after', season: 'Spring', day: 20, fromYear: 1, toYear: 1, niche })),
];
