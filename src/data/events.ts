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

export type EventCategory = 'scheduled' | 'stat' | 'chance';

export const EVENT_PRIORITY: Record<EventCategory, number> = { scheduled: 1, stat: 2, chance: 3 };
export const EVENT_CATEGORY_LABEL: Record<EventCategory, string> = { scheduled: tx('On the calendar', 'Ada di kalender'), stat: tx('Because of you', 'Gara-gara kamu'), chance: tx('Out of the blue', 'Tiba-tiba') };

/** Fans and haters as sizes: 1 small, 2 medium, 3 large; negative is a loss (▼). */
export type OutcomeSize = { fans?: number; haters?: number };

/** One way a choice can turn out. */
export type Outcome = {
  outcome: string;
  size?: OutcomeSize;
  change?: StatChange;
  /** Money rolled evenly in a range, e.g. [-10_000, 10_000] (Milestone 5: risky offers). Added to any fixed money. */
  moneyRange?: [number, number];
  /** Shares of the audience or money, e.g. { followers: -0.12 } (Meltdowns). */
  share?: { followers?: number; fans?: number; haters?: number; money?: number };
  /** The likes on the player's latest posts are multiplied by this (ADR-104). */
  likesBoost?: number;
  flag?: string;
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
  /** The player's face on the card. */
  expression: string;
  /** Why it is here: the past choice that brought it back, shown on the card (data/callbacks.ts). */
  because?: string;
  sticky?: boolean;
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
  /** Relative weight among eligible chance events (default 1). */
  weight?: number;
  choices: EventChoice[];
};

const CORE_EVENTS: GameEvent[] = [
  // ── Scheduled ──
  {
    id: 'welcome', category: 'scheduled', title: tx('Welcome to Flaunt', 'Selamat Datang di Flaunt'), cast: tx('Flaunt mascot', 'Maskot Flaunt'),
    expression: 'Delighted', story: tx('Your Flaunt account is live, but nobody has seen it yet. The app\'s mascot says people could find you if you filled in your profile.', 'Akun Flaunt-mu sudah aktif, tapi belum ada yang melihatnya. Kata maskot aplikasinya, orang akan lebih mudah menemukanmu kalau profilmu diisi.'),
    choices: [
      { label: tx('Post an introduction', 'Posting perkenalan diri'), outcome: tx('You introduce yourself to the world. Three accounts say hi, and one of them is a bot.', 'Kamu memperkenalkan diri kepada dunia. Tiga akun membalas sapaanmu, dan salah satunya bot.'), change: {}, size: { fans: 1 } },
      { label: tx('Maybe later', 'Nanti saja'), outcome: tx('You leave your profile empty. The mascot reminds you four times before lunch.', 'Kamu membiarkan profilmu kosong. Belum jam makan siang, maskotnya sudah empat kali mengingatkanmu.'), change: {} },
    ],
  },
  // M13 (plan D1-8): the story card after the first job of a new game. Never drawn by chance and never in
  // SCHEDULE; game/tutorial.ts queues it. Flags starting "story:" go to the story's own flags.
  {
    id: 'yacht-receipt', category: 'scheduled', title: tx('Are you {yacht}?', 'Kamu {yacht}, ya?'), cast: tx('A customer', 'Seorang pelanggan'),
    expression: 'Shocked', story: tx('A customer looks at you, then at their phone, then at you. They show you the video of your fall. "Is this you?"', 'Seorang pelanggan melihatmu, lalu ponselnya, lalu kamu lagi. Dia menunjukkan video waktu kamu jatuh. "Ini Kakak, ya?"'),
    choices: [
      { label: tx('That\'s not me', 'Bukan, itu bukan aku'), outcome: tx('They say you look exactly like that person. They study your ears all the way to the door.', 'Katanya kamu mirip sekali dengan orang di video itu. Dia memperhatikan telingamu terus sampai ke pintu.'), change: {}, flag: 'story:saidNo' },
      { label: tx('Sign their receipt', 'Tanda tangani struknya'), outcome: tx('You sign it "{yacht}". They post a photo of it before you put the pen down.', 'Kamu menandatanganinya "{yacht}". Belum sempat kamu meletakkan pulpen, fotonya sudah diunggah.'), change: {}, size: { fans: 1 }, flag: 'story:ownedTheMeme' },
    ],
  },
  {
    id: 'valentines', category: 'scheduled', title: tx("Valentine's Day", "Hari Valentine"), cast: tx('Couples in the feed', 'Pasangan-pasangan di feed'),
    expression: 'Happy', story: tx('It\'s Valentine\'s Day, and your whole feed is couples in matching hoodies. You\'re wearing a hoodie too. It matches nobody\'s.', 'Ini Hari Valentine, dan feed-mu penuh pasangan yang memakai hoodie kembaran. Kamu juga memakai hoodie, tapi tidak kembaran dengan siapa-siapa.'),
    choices: [
      { label: tx('Post about self-love', 'Posting soal self-love'), outcome: tx('You post a cake for two and one fork. The top comment: "needed this tbh".', 'Kamu mengunggah foto kue untuk berdua dan satu garpu. Komentar teratasnya: "butuh banget lihat ini".'), change: {}, size: { fans: 2 } },
      { label: tx('Make fun of couples', 'Ejek para pasangan'), outcome: tx('You post a joke about the hoodies, and some people laugh. The couples reply two at a time.', 'Kamu mengunggah lelucon soal hoodie mereka, dan ada yang tertawa. Para pasangan membalasnya berdua-dua.'), change: { heat: 10, trouble: 'Outrage' }, size: { fans: 1, haters: 2 } },
    ],
  },

  // ── The rival's feud chain ({rival} is Sasha or Simon, M11) (SD 9.11) ──
  {
    id: 'sasha-copy', category: 'chance', mood: 'trouble', trouble: 'Outrage', title: tx('{rival} says you copied {rival.him}', '{rival} bilang kamu meniru dia'), cast: tx('{rival.handle} (rival)', '{rival.handle} (rival)'),
    expression: 'Shocked', story: tx('{rival.handle} tells everyone you copied {rival.his} outfit. By lunch, {rival.his} followers are in your comments.', '{rival.handle} bilang ke semua orang bahwa kamu meniru outfit-nya. Belum sampai siang, followers-nya sudah memenuhi komentarmu.'),
    causePost: { authorId: 'sasha', caption: tx('copy my fit harder bestie 🙄 #Y2K', 'niru outfit gue yang niat dikit dong bestie 🙄 #Y2K') },
    reactsTo: ['trend:'], niche: 'Fashion', repeat: 'once', weight: 3,
    choices: [
      { label: tx('Apologize publicly', 'Minta maaf secara terbuka'), outcome: tx('You say sorry, and things calm down. {rival} likes your apology. Then {rival.she} pins it.', 'Kamu minta maaf, dan suasana mereda. {rival} menyukai permintaan maafmu. Lalu dia menyematkannya.'), change: { heat: -8 }, size: { fans: -1 }, followUp: 'sasha-collab', followUpDays: 3, feedPost: tx('hey {rival.handle} genuinely didn\'t mean to copy, sorry if it came off that way 💕', 'hai {rival.handle} sumpah nggak niat niru, maaf ya kalau kesannya gitu 💕') },
      { label: tx('Argue back online', 'Balas di Flaunt'), outcome: tx('You argue back, and it grows all day. By evening, people\'s moms are picking sides.', 'Kamu membalas, dan keributannya makin besar sepanjang hari. Malamnya, ibu-ibu pun ikut memilih kubu.'), change: { heat: 10, trouble: 'Outrage' }, size: { fans: 2, haters: 3 }, followUp: 'sasha-receipts', followUpDays: 3, flag: 'feud:sasha', feedPost: tx('wore it first. posted it first. but go off i guess 💅', 'aku yang pake duluan. aku yang posting duluan. tapi yaudah lanjut aja 💅') },
      { label: tx('Mock {rival.his} post', 'Ejek post-nya'), outcome: tx('You duet {rival.his} accusation in the same outfit, slowly eating popcorn. Most people take your side.', 'Kamu membuat duet dengan video tuduhannya, memakai outfit yang sama, sambil makan popcorn pelan-pelan. Kebanyakan orang membelamu.'), change: { heat: 8, trouble: 'Outrage' }, size: { fans: 3, haters: 2 }, requires: ['Infamous'], flag: 'feud:sasha' },
    ],
  },
  {
    id: 'sasha-receipts', category: 'stat', trouble: 'Outrage', title: tx('{rival} posts "proof"', '{rival} mengunggah "bukti"'), cast: tx('{rival.handle} (rival)', '{rival.handle} (rival)'),
    expression: 'Shocked', story: tx('{rival} posts nine photos as "proof" that you copied {rival.him}. All nine are blurry, and all nine are trending.', '{rival} mengunggah sembilan foto sebagai "bukti" bahwa kamu menirunya. Semuanya buram, dan semuanya trending.'),
    causePost: { authorId: 'sasha', caption: tx('since some of u wanted receipts 🧾 ➡️', 'nih yang kemarin minta bukti 🧾 ➡️') },
    choices: [
      { label: tx('Explain on a livestream', 'Jelaskan lewat livestream'), outcome: tx('People want your side of it. You can now tell it on a livestream in Action → Special.', 'Orang-orang ingin mendengar ceritamu. Sekarang kamu bisa menjelaskannya lewat livestream di Action → Spesial.'), change: {}, opensSpecial: 'damage-control' },
      { label: tx('Stay quiet', 'Diam saja'), outcome: tx('You say nothing, and people decide that {rival} is right. Some of your fans stop waiting and leave.', 'Kamu tidak berkata apa-apa, jadi orang-orang menganggap {rival} benar. Sebagian fans-mu bosan menunggu dan pergi.'), change: { heat: 4, trouble: 'Outrage' }, size: { fans: -2 } },
    ],
  },
  {
    id: 'sasha-collab', category: 'stat', title: tx('{rival} offers a collab', '{rival} mengajak collab'), cast: tx('{rival.handle} (rival)', '{rival.handle} (rival)'),
    expression: 'Smug', story: tx('After your apology, {rival} is in your DMs: "ok no hard feelings. collab? u could use my audience lol 👀"', 'Setelah kamu meminta maaf, {rival} mengirim DM: "oke damai. collab yuk? lumayan lo numpang audiens gue wkwk 👀"'),
    choices: [
      { label: tx('Accept {rival.his} offer', 'Terima ajakannya'), outcome: tx('{rival} is your Friend now, so collabs with {rival.him} are easier. {rival.She} already has notes on your outfit.', '{rival} sekarang Teman, jadi collab dengannya lebih mudah. Dia sudah menyiapkan catatan soal outfit-mu.'), change: {}, size: { fans: 2 }, flag: 'ally:sasha' },
      { label: tx('Politely decline', 'Tolak baik-baik'), outcome: tx('You say no, very nicely. {rival.She} reads it and doesn\'t reply.', 'Kamu menolak dengan sopan sekali. {rival} membaca pesanmu, tapi tidak membalas.'), change: {} },
    ],
  },

  // ── Chance events from before M4 ──
  {
    id: 'fan-shows-up', category: 'chance', mood: 'trouble', trouble: 'Obsession', title: tx('A fan keeps showing up', 'Fans yang selalu muncul'), cast: tx('A very dedicated fan', 'Fans yang sangat setia'),
    expression: 'Shocked', story: tx('The same fan has been at your last three filming spots. They always bring you snacks. You never told them where you\'d be.', 'Fans yang sama muncul di tiga lokasi syuting terakhirmu, dan selalu membawakanmu camilan. Padahal kamu tidak pernah bilang mau syuting di mana.'),
    reactsTo: ['risk:location'],
    choices: [
      { label: tx('Change your routine', 'Ubah rutinitasmu'), outcome: tx('You film at new times, in new places. The fan can\'t find you, and neither can some of the others.', 'Kamu syuting di jam dan tempat yang baru. Fans itu tidak bisa menemukanmu lagi, begitu juga beberapa fans lain.'), change: { heat: -4 }, size: { fans: -1 } },
      { label: tx('Post your location anyway', 'Tetap posting lokasimu'), outcome: tx('You post exactly where you are, and it does well. The top comment: "bestie that\'s a stalker".', 'Kamu memposting lokasi lengkapmu, dan post-nya ramai. Komentar teratasnya: "bestie itu mah stalker".'), change: { heat: 10, trouble: 'Obsession' }, size: { fans: 2 }, rolled: { bad: { outcome: tx('You post where you are, and twelve more fans show up. One of them brings a tent.', 'Kamu mengunggah lokasimu, dan datanglah dua belas fans lagi. Salah satunya membawa tenda.'), change: { heat: 14, trouble: 'Obsession' }, size: { fans: -1 } }, unique: { outcome: tx('The fan shows up with a sewing kit. They\'re a fashion student, and they style you for free all week.', 'Fans itu datang membawa alat jahit. Ternyata dia mahasiswa fashion, dan seminggu penuh kamu didandani gratis.'), size: { fans: 3 } } } },
    ],
  },
  {
    id: 'followers-for-sale', category: 'chance', mood: 'trouble', trouble: 'Legal', title: tx('Followers for sale', 'Followers dijual'), cast: tx('Yin and Yang', 'Yin dan Yang'),
    expression: 'Smug', story: tx('Yin offers to sell you followers that arrive by Friday. Yang says real people take longer.', 'Yin menawarimu followers, dijamin sampai sebelum hari Jumat. Kata Yang, followers asli memang lebih lama datangnya.'),
    repeat: 'season',
    choices: [
      { label: tx('I want real ones', "Aku mau yang asli"), outcome: tx('You say no to Yin. Yang gives you a very slow thumbs-up.', 'Kamu menolak Yin. Yang mengacungkan jempol, pelan sekali.'), change: {} },
      { label: tx("Buy Yin's followers", "Beli followers dari Yin"), outcome: tx('Your follower count jumps. The new accounts all leave the same comment: "Nice Post Dear".', 'Jumlah followers-mu melonjak. Semua akun baru itu menulis komentar yang sama: "Bagus Sekali Kak".'), change: { money: -40 }, size: { fans: 3 }, rolled: { bad: { outcome: tx('The new followers are bots, and Flaunt deletes them all overnight. Some of your real fans notice and leave too.', 'Followers barumu ternyata bot, dan dalam semalam Flaunt menghapus semuanya. Sebagian fans aslimu tahu dan ikut pergi.'), change: { money: -40, heat: 8, trouble: 'Legal' }, size: { fans: -2 } } } },
    ],
  },

  // ── Stat-triggered (SD 9.7, 8.4) ──
  {
    id: 'friends-warning', category: 'stat', title: tx("A friend's warning", "Peringatan dari teman"), cast: tx('An old friend', 'Teman lama'),
    expression: 'Upset', story: tx('Your Heat just passed 50. A friend texts: "hey u good?? ur name is all over my feed and not in a fun way"', 'Heat-mu baru saja melewati 50. Seorang teman mengirim pesan: "eh kamu gapapa?? namamu di feed-ku semua, dan bukan yang bagus-bagus"'),
    choices: [
      { label: tx('Take a break', 'Istirahat dulu'), outcome: tx('You leave your phone in another room for the evening. It buzzes for an hour, then stops.', 'Semalaman kamu meninggalkan ponselmu di kamar lain. Ponselnya bergetar terus selama satu jam, lalu diam.'), change: { heat: -10 } },
      { label: tx('I\'m totally fine', 'Aku baik-baik saja'), outcome: tx('You say you\'re fine and keep posting. The replies get angrier. They also get longer.', 'Kamu bilang baik-baik saja dan terus posting. Balasan orang makin marah. Makin panjang juga.'), change: {}, size: { haters: 1 } },
    ],
  },
  {
    id: 'bills-overdue', category: 'stat', title: tx('Bills overdue', 'Tagihan menunggak'), cast: tx('A stack of envelopes', 'Setumpuk amplop'),
    expression: 'Upset', story: tx('Your balance is below $0. After three days in debt, you lose followers every night. After a week, they take your things. Do a job to get out of it.', 'Saldomu di bawah $0. Setelah tiga hari berutang, followers-mu berkurang setiap malam. Setelah seminggu, barangmu disita. Ambil kerja supaya utangmu lunas.'), sticky: true,
    choices: [{ label: tx('Got it', 'Oke'), outcome: tx('From day 3 in debt, you\'ll start losing followers.', 'Mulai hari ke-3 berutang, kamu akan kehilangan followers.'), change: {} }],
  },
  {
    id: 'lifeline', category: 'stat', title: tx('Help with your debt', 'Bantuan untuk utangmu'), cast: tx('Someone who can help', 'Orang yang bisa membantu'),
    expression: 'Upset', story: tx('You\'ve been in debt for five days. A few people offer to help. Most of them will want something back.', 'Kamu sudah lima hari berutang. Beberapa orang menawarkan bantuan. Kebanyakan akan minta imbalan nanti.'), sticky: true, hideLocked: true,
    choices: [
      { label: tx('Call friends and family', 'Hubungi teman dan keluarga'), outcome: tx('Your family pays your debt and says nothing about it at dinner. They\'ll want a favor later.', 'Keluargamu melunasi utangmu dan tidak menyinggungnya saat makan malam. Nanti giliran mereka yang minta bantuan.'), change: {}, clearDebt: true, flag: 'favour:family', requires: ['Beloved', 'Relatable'] },
      { label: tx('Start a fan fundraiser', 'Buka donasi fans'), outcome: tx('Your fans pay your debt in one evening. Someone else asks where the money went and makes a chart about it.', 'Dalam semalam fans-mu melunasi utangmu. Lalu ada orang yang mempertanyakan ke mana uangnya, lengkap dengan grafik.'), change: {}, size: { haters: 1 }, clearDebt: true, requires: ['Beloved', 'Relatable'], heatMax: 74 },
      { label: tx("Take Yin's shady deal", "Ambil tawaran gelap Yin"), outcome: tx('Yin pays your debt before you finish asking. You owe him a favor now.', 'Belum selesai kamu meminta, Yin sudah melunasi utangmu. Sekarang kamu berutang budi kepadanya.'), change: {}, clearDebt: true, flag: 'favour:yin', requires: ['Controversial', 'Infamous'] },
      { label: tx('Call a loan shark', 'Telepon rentenir'), outcome: tx('Your debt is paid. The loan shark will be back for the money, with interest, and he already knows your address.', 'Utangmu lunas. Nanti rentenirnya akan datang menagih uangnya beserta bunga, dan dia sudah tahu alamatmu.'), change: { heat: DEBT.loanSharkLegalHeat, trouble: 'Legal' }, clearDebt: true, flag: 'loan:shark', requires: ['Controversial', 'Infamous'], heatMin: 50 },
      { label: tx('Sell your story', 'Jual ceritamu ke tabloid'), outcome: tx('A tabloid pays your debt and prints everything you said. The people you talked about read it too, and they\'re furious.', 'Sebuah tabloid melunasi utangmu dan memuat semua ucapanmu. Orang-orang yang kamu ceritakan ikut membacanya, dan mereka marah besar.'), change: { heat: DEBT.sellStoryOutrage, trouble: 'Outrage' }, clearDebt: true, requires: ['Infamous'], heatMin: 50 },
      { label: tx('I can handle it', 'Aku bisa sendiri, kok'), outcome: tx('You turn everyone down and feel very independent. You\'re still in debt.', 'Kamu menolak semua bantuan dan merasa mandiri sekali. Utangmu masih ada.'), change: {} },
    ],
  },
  {
    id: 'rival-passed', category: 'stat', title: tx('You passed {rival.handle}', 'Kamu menyalip {rival.handle}'), cast: tx('{rival.handle} (rival)', '{rival.handle} (rival)'),
    expression: 'Delighted', story: tx('You have more followers than {rival} now. {rival.She} posts a sunset with the words "some of us have peace".', 'Followers-mu sekarang lebih banyak daripada {rival}. Dia mengunggah foto matahari terbenam dengan tulisan "yang penting hati tenang".'),
    choices: [
      { label: tx('Keep it to yourself', 'Simpan sendiri saja'), outcome: tx('You tell nobody. You save a screenshot of both numbers and look at it eleven times before bed.', 'Kamu tidak bilang siapa-siapa. Kamu cuma menyimpan screenshot kedua angkanya, lalu melihatnya sebelas kali sebelum tidur.'), change: {}, size: { fans: 1 } },
      { label: tx('Post about it', 'Posting soal itu'), outcome: tx('Your fans celebrate in the comments. {rival} posts another sunset.', 'Fans-mu merayakannya di komentar. {rival} mengunggah foto matahari terbenam lagi.'), change: { heat: 4, trouble: 'Outrage' }, size: { fans: 2, haters: 1 }, feedPost: tx('no thoughts just numbers going up 🏆', 'nggak mau komentar, angkanya aja yang naik 🏆') },
    ],
  },
  {
    id: 'sasha-fan', category: 'stat', title: tx('{rival} thinks you are a fan now', '{rival} mengira kamu fans-nya'), cast: tx('{rival.handle} (rival)', '{rival.handle} (rival)'),
    expression: 'Smug', story: tx('You liked one of {rival}\'s posts. {rival.She} pinned a screenshot of it and says you\'re {rival.his} biggest fan.', 'Kamu menyukai salah satu post {rival}. Dia menyematkan screenshot-nya dan bilang kamu fans terberatnya.'),
    choices: [
      { label: tx('Pretend you\'re a fan', 'Pura-pura jadi fans'), outcome: tx('You ask {rival.him} for a signed photo, and both fandoms love it. The photo really comes in the mail.', 'Kamu minta foto bertanda tangan darinya, dan kedua fandom suka sekali. Fotonya benar-benar dikirim lewat pos.'), change: {}, size: { fans: 1 } },
      { label: tx('My thumb slipped', 'Itu kepencet!'), outcome: tx('You blame your thumb. Nobody believes you or your thumb.', 'Kamu menyalahkan jempolmu. Tidak ada yang percaya kamu. Jempolmu juga tidak dipercaya.'), change: {}, size: { haters: 1 } },
    ],
  },
  // M11 S4: dating privately carries a small chance of a rumour (game/hangouts.ts nightSocial).
  {
    id: 'dating-rumour', category: 'stat', title: tx('Dating rumors', 'Gosip pacaran'), cast: tx('A gossip account', 'Akun gosip'),
    expression: 'Shocked', story: tx('Someone posts a blurry photo of you on a date. Everyone wants to know who you were with. All you can see is a sleeve.', 'Seseorang mengunggah foto buram kamu sedang berkencan. Semua orang penasaran kamu bersama siapa. Yang kelihatan cuma lengan bajunya.'),
    choices: [
      { label: tx('Yes, we\'re together', 'Iya, kami pacaran'), outcome: tx('You two are official now. There\'s already a fan video about you, with a wedding song.', 'Kalian resmi pacaran. Fans sudah membuat video tentang kalian, dengan lagu pernikahan.'), change: { heat: 6, trouble: 'Obsession' }, size: { fans: 1 }, flag: 'romance:public' },
      { label: tx('No comment', 'Tidak ada komentar'), outcome: tx('You say nothing. People spend three days trying to identify a sleeve.', 'Kamu tidak berkata apa-apa. Tiga hari orang-orang menyelidiki itu lengan baju siapa.'), change: { heat: 3, trouble: 'Obsession' } },
    ],
  },
  {
    id: 'rival-took-deal', category: 'stat', title: tx('{rival} took your deal', '{rival} mengambil tawaranmu'), cast: tx('{rival.handle} (rival)', '{rival.handle} (rival)'),
    expression: 'Upset', story: tx('You missed the deadline for your brand deal, and the brand gave it to {rival}. {rival.She} tags you in the post.', 'Kamu melewatkan tenggat brand deal-mu, jadi brand-nya memberikannya kepada {rival}. Kamu ditandai di post-nya.'),
    choices: [
      { label: tx('Let it go', 'Relakan saja'), outcome: tx('You say nothing. Some of your fans go to look at {rival.his} post and don\'t come back.', 'Kamu tidak berkata apa-apa. Sebagian fans-mu pergi melihat post {rival}, lalu tidak kembali lagi.'), change: {}, fanLossShare: 0.04 },
      { label: tx('Complain about it publicly', 'Protes di Flaunt'), outcome: tx('You complain, and only a few fans leave. All day, people send you pictures of a calendar.', 'Kamu protes, dan cuma sedikit fans yang pergi. Seharian orang mengirimimu gambar kalender.'), change: { heat: 6, trouble: 'Outrage' }, size: { haters: 1 }, fanLossShare: 0.02 },
    ],
  },
  {
    id: 'debt-asset', category: 'stat', title: tx('Your things are being taken', 'Barangmu disita'), cast: tx('A repo van outside', 'Mobil penyita di depan rumah'),
    expression: 'Upset', story: tx('You\'ve been in debt for seven days. A repo van is outside to take one of your things. You can get it back later.', 'Kamu sudah tujuh hari berutang. Mobil penyita datang untuk mengambil satu barangmu. Nanti barangnya bisa kamu ambil lagi.'), sticky: true,
    choices: [{ label: tx('Let them take it', 'Biarkan disita'), outcome: tx('They carry one of your things out the door and wish you a nice day.', 'Mereka mengangkut satu barangmu ke luar, lalu berkata, "Semoga harimu menyenangkan."'), change: {} }],
  },
  {
    id: 'unmoderated', category: 'stat', trouble: 'Obsession', title: tx('Nobody checked your comments', 'Komentarmu tidak dicek'), cast: tx('A scam bot in your comments', 'Bot penipu di komentarmu'),
    expression: 'Shocked', story: tx('Nobody checked your comments last night. A scam bot did. It pretended to be you, and some of your fans sent it money.', 'Semalam tidak ada yang mengecek komentarmu, kecuali bot penipu. Bot itu menyamar jadi kamu, dan beberapa fans telanjur mengirim uang.'),
    choices: [
      { label: tx('Refund the fans', 'Ganti uang para fans'), outcome: tx('You pay every one of them back. It costs you, but they all stay.', 'Kamu mengganti uang mereka satu per satu. Uangmu berkurang, tapi tidak ada yang pergi.'), change: { money: -SKIP_RISK.refund } },
      { label: tx('Not my problem', 'Bukan urusanku'), outcome: tx('The fans who lost money leave, and they tell everyone why. The scam bot likes your latest post.', 'Fans yang tertipu pergi, dan mereka memberi tahu semua orang alasannya. Bot penipunya menyukai post terakhirmu.'), change: {}, size: { fans: -1, haters: 1 } },
    ],
  },
];

export const EVENTS: GameEvent[] = [...CORE_EVENTS, ...EVENT_LIBRARY, ...JOB_EVENTS, ...CONTENT_EVENTS, ...CALLBACK_EVENTS, ...FLAUNTIES_EVENTS, ...LUCKY_EVENTS];

export function findEvent(id: string): GameEvent | undefined {
  return EVENTS.find((e) => e.id === id);
}

/** Every general chance event, for the selection rules in game/events.ts (SD 9.8–9.9). Job events have their own pool. */
export const CHANCE_EVENTS: GameEvent[] = EVENTS.filter((e) => e.category === 'chance' && !e.job && !e.content);
/** Job events by job id (Milestone 4 addition). */
export const JOB_EVENT_POOL: GameEvent[] = EVENTS.filter((e) => e.job);
/** Content events by content type (Milestone 4 addition). */
export const CONTENT_EVENT_POOL: GameEvent[] = EVENTS.filter((e) => e.content);

/** Scheduled events by date (SD 9.6): season, day of season, first year, last year (optional), niche. */
export type ScheduleEntry = { id: string; season: 'Spring' | 'Summer' | 'Autumn' | 'Winter'; day: number; fromYear: number; toYear?: number; niche?: string };
export const SCHEDULE: ScheduleEntry[] = [
  { id: 'welcome', season: 'Spring', day: 1, fromYear: 1, toYear: 1 },
  { id: 'new-year', season: 'Spring', day: 1, fromYear: 2 },
  // The Flaunties (v0.9, ADR-078): something planned every day from 12 to 20, in the first year only.
  { id: 'flaunties-nominated', season: 'Spring', day: 12, fromYear: 1, toYear: 1 },
  { id: 'flaunties-posters', season: 'Spring', day: 13, fromYear: 1, toYear: 1 },
  { id: 'valentines', season: 'Spring', day: 14, fromYear: 1 },
  { id: 'flaunties-cupcakes', season: 'Spring', day: 15, fromYear: 1, toYear: 1 },
  { id: 'flaunties-radio', season: 'Spring', day: 16, fromYear: 1, toYear: 1 },
  { id: 'flaunties-outfit', season: 'Spring', day: 17, fromYear: 1, toYear: 1 },
  { id: 'flaunties-poll', season: 'Spring', day: 18, fromYear: 1, toYear: 1 },
  { id: 'flaunties-won', season: 'Spring', day: 19, fromYear: 1, toYear: 1 },
  { id: 'flaunties-lost', season: 'Spring', day: 19, fromYear: 1, toYear: 1 },
  { id: 'flaunties-bought', season: 'Spring', day: 19, fromYear: 1, toYear: 1 },
  // Fashion has its Fashion Week on Day 20.
  ...['Comedy', 'Gaming', 'Travel', 'Sport'].map((niche): ScheduleEntry => ({ id: 'flaunties-after', season: 'Spring', day: 20, fromYear: 1, toYear: 1, niche })),
  { id: 'spring-fashion-week', season: 'Spring', day: 20, fromYear: 1, niche: 'Fashion' },
  { id: 'halloween', season: 'Autumn', day: 28, fromYear: 1 },
  { id: 'mega-sale', season: 'Winter', day: 7, fromYear: 1 },
  { id: 'gift-season', season: 'Winter', day: 24, fromYear: 1 },
  { id: 'new-years-eve', season: 'Winter', day: 28, fromYear: 1 },
];
