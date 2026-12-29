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
    expression: 'Delighted', story: tx('Your Flaunt account is live, but nobody has seen it yet. The app\'s mascot suggests completing your profile so people can find you.', 'Akun Flaunt-mu sudah aktif, tapi belum ada yang lihat. Maskot aplikasinya menyarankan kamu melengkapi profil supaya orang menemukanmu.'),
    choices: [
      { label: tx('Post an introduction', 'Posting perkenalan'), outcome: tx('Three accounts say hi to you, and one of them is a bot.', 'Tiga akun menyapamu, dan salah satunya bot.'), change: {}, size: { fans: 1 } },
      { label: tx('Leave your profile empty', 'Biarkan profil kosong'), outcome: tx('You leave your bio empty, and the mascot reminds you about it four times before lunch.', 'Bio-mu tetap kosong, dan maskotnya mengingatkanmu empat kali sebelum siang.'), change: {} },
    ],
  },
  // M13 (plan D1-8): the story card after the first job of a new game. Never drawn by chance and never in
  // SCHEDULE; game/tutorial.ts queues it. Flags starting "story:" go to the story's own flags.
  {
    id: 'yacht-receipt', category: 'scheduled', title: tx('Are you {yacht}?', 'Kamu {yacht}, ya?'), cast: tx('A customer', 'Seorang pelanggan'),
    expression: 'Shocked', story: tx('A customer keeps looking from you to their phone. They show you the video of your fall and ask if that\'s you.', 'Seorang pelanggan bolak-balik melihat kamu dan HP-nya. Dia menunjukkan video kamu jatuh dan bertanya itu kamu atau bukan.'),
    choices: [
      { label: tx('Say it isn\'t you', 'Bilang bukan'), outcome: tx('They say you really look like that person, and leave you a tip just in case.', 'Katanya kamu mirip banget sama orang itu, dan dia tetap kasih tip buat jaga-jaga.'), change: {}, flag: 'story:saidNo' },
      { label: tx('Sign their receipt', 'Tanda tangani struknya'), outcome: tx('You sign it "{yacht}", and they post a photo of it right away.', 'Kamu tulis "{yacht}", dan dia langsung posting fotonya.'), change: {}, size: { fans: 1 }, flag: 'story:ownedTheMeme' },
    ],
  },
  {
    id: 'valentines', category: 'scheduled', title: tx("Valentine's Day", "Hari Valentine"), cast: tx('Couples in the feed', 'Pasangan-pasangan di feed'),
    expression: 'Happy', story: tx('It\'s Valentine\'s Day, and your whole feed is couples in matching hoodies. You could post something about being single.', 'Hari Valentine, dan isi feed-mu cuma pasangan pakai hoodie kembar. Kamu bisa posting soal jadi jomblo.'),
    choices: [
      { label: tx('Post about self-love', 'Posting self-love'), outcome: tx('You post yourself with a cake for two and one fork, and people relate: "needed this tbh".', 'Kamu posting foto bareng kue buat berdua dan satu garpu, dan banyak yang relate: "butuh banget lihat ini".'), change: {}, size: { fans: 2 } },
      { label: tx('Make fun of couples', 'Ledek para pasangan'), outcome: tx('Many people laugh, but the couples get annoyed and reply to you two at a time.', 'Banyak yang ketawa, tapi para pasangan kesal dan membalasmu berdua-berdua.'), change: { heat: 10, trouble: 'Outrage' }, size: { fans: 1, haters: 2 } },
    ],
  },

  // ── The rival's feud chain ({rival} is Sasha or Simon, M11) (SD 9.11) ──
  {
    id: 'sasha-copy', category: 'chance', mood: 'trouble', trouble: 'Outrage', title: tx('{rival} says you copied {rival.him}', '{rival} bilang kamu meniru dia'), cast: tx('{rival.handle} (rival)', '{rival.handle} (rival)'),
    expression: 'Shocked', story: tx('{rival.handle} is telling everyone that you copied {rival.his} outfit, and {rival.his} followers are already in your comments.', '{rival.handle} bilang ke semua orang kalau kamu meniru outfit-nya, dan followers-nya sudah menyerbu komentarmu.'),
    causePost: { authorId: 'sasha', caption: tx('copy my fit harder bestie 🙄 #Y2K', 'niru outfit gue yang niat dikit dong bestie 🙄 #Y2K') },
    reactsTo: ['trend:'], niche: 'Fashion', repeat: 'once', weight: 3,
    choices: [
      { label: tx('Apologize publicly', 'Minta maaf terbuka'), outcome: tx('Things calm down. {rival} likes your apology, then pins it so everyone can see {rival.she} was right.', 'Suasana mereda. {rival} nge-like permintaan maafmu, terus nge-pin biar semua orang lihat dia yang benar.'), change: { heat: -8 }, size: { fans: -1 }, followUp: 'sasha-collab', followUpDays: 3, feedPost: tx('hey {rival.handle} genuinely didn\'t mean to copy, sorry if it came off that way 💕', 'hai {rival.handle} sumpah nggak niat niru, maaf ya kalau kesannya gitu 💕') },
      { label: tx('Argue back online', 'Serang balik'), outcome: tx('The argument grows until even people\'s moms are picking a side.', 'Ributnya makin besar, sampai ibu-ibu pun ikut pilih kubu.'), change: { heat: 10, trouble: 'Outrage' }, size: { fans: 2, haters: 3 }, followUp: 'sasha-receipts', followUpDays: 3, flag: 'feud:sasha', feedPost: tx('wore it first. posted it first. but go off i guess 💅', 'gue yang pake duluan. gue yang posting duluan. tapi yaudah lanjut aja 💅') },
      { label: tx('Mock {rival.his} post', 'Ledek post-nya'), outcome: tx('You duet {rival.his} accusation in the same outfit while calmly eating popcorn, and people take your side.', 'Kamu duet tuduhannya dengan outfit yang sama sambil santai makan popcorn, dan orang-orang memihakmu.'), change: { heat: 8, trouble: 'Outrage' }, size: { fans: 3, haters: 2 }, requires: ['Infamous'], flag: 'feud:sasha' },
    ],
  },
  {
    id: 'sasha-receipts', category: 'stat', trouble: 'Outrage', title: tx('{rival} posts "proof"', '{rival} posting "bukti"'), cast: tx('{rival.handle} (rival)', '{rival.handle} (rival)'),
    expression: 'Shocked', story: tx('{rival} posted nine blurry photos as "proof" that you copied {rival.him}, and the post is trending.', '{rival} posting sembilan foto buram sebagai "bukti" kamu meniru dia, dan post-nya trending.'),
    causePost: { authorId: 'sasha', caption: tx('since some of u wanted receipts 🧾 ➡️', 'nih yang kemarin minta bukti 🧾 ➡️') },
    choices: [
      { label: tx('Explain on a livestream', 'Jelaskan lewat live'), outcome: tx('You can now do a livestream to tell your side in Action → Special.', 'Sekarang kamu bisa livestream buat menjelaskan versimu di Action → Spesial.'), change: {}, opensSpecial: 'damage-control' },
      { label: tx('Stay quiet', 'Diam saja'), outcome: tx('People take your silence as proof that {rival.she} is right, and stop waiting for your side.', 'Orang mengira kamu diam karena memang salah, dan nggak ada lagi yang menunggu penjelasanmu.'), change: { heat: 4, trouble: 'Outrage' }, size: { fans: -2 } },
    ],
  },
  {
    id: 'sasha-collab', category: 'stat', title: tx('{rival} offers a collab', '{rival} ngajak collab'), cast: tx('{rival.handle} (rival)', '{rival.handle} (rival)'),
    expression: 'Smug', story: tx('After your apology, {rival} is in your DMs: "ok no hard feelings. collab? u could use my audience lol 👀"', 'Setelah kamu minta maaf, {rival} masuk DM: "oke damai. collab yuk? lumayan lo numpang audiens gue wkwk 👀"'),
    choices: [
      { label: tx('Accept {rival.his} offer', 'Terima ajakannya'), outcome: tx('{rival} is now your Friend, so collabs with {rival.him} are easier. {rival.She} already wants to change your outfit.', '{rival} sekarang Teman, jadi collab dengannya lebih gampang. Dia sudah mau mengubah outfit-mu.'), change: {}, size: { fans: 2 }, flag: 'ally:sasha' },
      { label: tx('Politely decline', 'Tolak baik-baik'), outcome: tx('{rival.She} reads your message and doesn\'t reply.', 'Pesanmu dia baca, tapi nggak dibalas.'), change: {} },
    ],
  },

  // ── Chance events from before M4 ──
  {
    id: 'fan-shows-up', category: 'chance', mood: 'trouble', trouble: 'Obsession', title: tx('A fan keeps showing up', 'Fans yang selalu muncul'), cast: tx('A very dedicated fan', 'Fans yang sangat setia'),
    expression: 'Shocked', story: tx('The same fan has shown up at your last three filming spots with snacks for you. You never told them where you\'d be.', 'Fans yang sama muncul di tiga lokasi syuting terakhirmu bawa camilan. Padahal kamu nggak pernah memberi tahu lokasinya.'),
    reactsTo: ['risk:location'],
    choices: [
      { label: tx('Change your routine', 'Ubah rutinitasmu'), outcome: tx('The fan can\'t find you anymore, but you post less for a few days.', 'Fans itu nggak bisa menemukanmu lagi, tapi beberapa hari kamu jarang posting.'), change: { heat: -4 }, size: { fans: -1 } },
      { label: tx('Post your location anyway', 'Tetap bagikan lokasi'), outcome: tx('The post does well, but people warn you: "bestie that\'s a stalker".', 'Post-nya ramai, tapi orang memperingatkanmu: "bestie itu mah stalker".'), change: { heat: 10, trouble: 'Obsession' }, size: { fans: 2 }, rolled: { bad: { outcome: tx('Twelve more fans show up, and one of them brings a tent to stay.', 'Dua belas fans lagi datang, dan satu bawa tenda buat menginap.'), change: { heat: 14, trouble: 'Obsession' }, size: { fans: -1 } }, unique: { outcome: tx('The fan turns out to be a fashion student and styles you for free for a week.', 'Ternyata fans itu mahasiswa fashion, dan kamu dapat styling gratis seminggu.'), size: { fans: 3 } } } },
    ],
  },
  {
    id: 'followers-for-sale', category: 'chance', mood: 'trouble', trouble: 'Legal', title: tx('Followers for sale', 'Jual followers'), cast: tx('Yin and Yang', 'Yin dan Yang'),
    expression: 'Smug', story: tx('Yin offers to sell you followers that arrive by Friday. Yang says it\'s better to grow slowly with real people.', 'Yin menawarkan followers yang sudah masuk hari Jumat. Kata Yang, lebih baik tumbuh pelan-pelan dengan orang asli.'),
    repeat: 'season',
    choices: [
      { label: tx("Take Yang's advice", "Ikuti saran Yang"), outcome: tx('You say no to Yin and keep your real followers. Yang gives you a very slow thumbs-up.', 'Kamu menolak Yin dan tetap dengan followers asli. Yang mengacungkan jempol pelan-pelan banget.'), change: {} },
      { label: tx("Buy Yin's followers", "Beli followers dari Yin"), outcome: tx('Your follower count jumps, though the new accounts write strange comments like "Nice Post Dear".', 'Jumlah followers-mu melonjak, walaupun akun barunya komentar aneh kayak "Bagus Sekali Kak".'), change: { money: -40 }, size: { fans: 3 }, rolled: { bad: { outcome: tx('The followers were bots and Flaunt deletes them all overnight. Some of your real fans notice and leave.', 'Followers-nya ternyata bot dan Flaunt menghapus semuanya dalam semalam. Sebagian fans aslimu tahu dan pergi.'), change: { money: -40, heat: 8, trouble: 'Legal' }, size: { fans: -2 } } } },
    ],
  },

  // ── Stat-triggered (SD 9.7, 8.4) ──
  {
    id: 'friends-warning', category: 'stat', title: tx("A friend's warning", "Peringatan teman"), cast: tx('An old friend', 'Teman lama'),
    expression: 'Upset', story: tx('Your Heat just passed 50. A friend texts: "hey u good?? ur name is all over my feed and not in a fun way"', 'Heat-mu baru lewat 50. Seorang teman kirim pesan: "eh lo gapapa?? nama lo di feed gue semua, dan bukan yang bagus-bagus"'),
    choices: [
      { label: tx('Take a break', 'Rehat dulu'), outcome: tx('You leave your phone in another room for the evening, and things calm down.', 'Semalaman kamu tinggalkan HP di kamar lain, dan suasananya mereda.'), change: { heat: -10 } },
      { label: tx('Ignore it', 'Abaikan'), outcome: tx('You keep posting, and the replies keep getting angrier.', 'Kamu lanjut posting, dan balasannya makin marah.'), change: {}, size: { haters: 1 } },
    ],
  },
  {
    id: 'bills-overdue', category: 'stat', title: tx('Bills overdue', 'Tagihan menunggak'), cast: tx('A stack of envelopes', 'Setumpuk amplop'),
    expression: 'Upset', story: tx('Your balance is below $0. After three days in debt you lose followers every night, and after a week your things are taken. Do a job to get out of it.', 'Saldomu di bawah $0. Setelah tiga hari berutang kamu kehilangan followers tiap malam, dan setelah seminggu barangmu disita. Kerja buat keluar dari utang.'), sticky: true,
    choices: [{ label: tx('Got it', 'Oke'), outcome: tx('From day 3 in debt, you\'ll start losing followers.', 'Mulai hari ke-3 berutang, kamu akan kehilangan followers.'), change: {} }],
  },
  {
    id: 'lifeline', category: 'stat', title: tx('Help with your debt', 'Bantuan buat utangmu'), cast: tx('Someone who can help', 'Orang yang bisa membantu'),
    expression: 'Upset', story: tx('You\'ve been in debt for five days. A few people are willing to help you, but most of them will want something back.', 'Kamu sudah lima hari berutang. Beberapa orang mau membantu, tapi kebanyakan akan minta balasan.'), sticky: true, hideLocked: true,
    choices: [
      { label: tx('Call friends and family', 'Hubungi teman dan keluarga'), outcome: tx('Your family pays your debt without making you feel bad, but they\'ll want a favor later.', 'Keluargamu melunasi utangmu tanpa menyindir, tapi nanti mereka akan minta tolong balik.'), change: {}, clearDebt: true, flag: 'favour:family', requires: ['Beloved', 'Relatable'] },
      { label: tx('Start a fan fundraiser', 'Buka donasi fans'), outcome: tx('Your fans pay your debt, but other people accuse you of misusing the money.', 'Fans-mu melunasi utangmu, tapi ada orang yang menuduhmu menyalahgunakan uangnya.'), change: {}, size: { haters: 1 }, clearDebt: true, requires: ['Beloved', 'Relatable'], heatMax: 74 },
      { label: tx("Take Yin's shady deal", "Ambil tawaran Yin"), outcome: tx('Yin pays your debt, so now you owe him a favor.', 'Yin melunasi utangmu, jadi sekarang kamu berutang budi ke dia.'), change: {}, clearDebt: true, flag: 'favour:yin', requires: ['Controversial', 'Infamous'] },
      { label: tx('Call a loan shark', 'Pinjam ke rentenir'), outcome: tx('Your debt is paid, but the loan shark will come back for the money with interest. He already knows your address.', 'Utangmu lunas, tapi rentenirnya akan menagih plus bunga. Dia sudah tahu alamatmu.'), change: { heat: DEBT.loanSharkLegalHeat, trouble: 'Legal' }, clearDebt: true, flag: 'loan:shark', requires: ['Controversial', 'Infamous'], heatMin: 50 },
      { label: tx('Sell your story', 'Jual rahasia ke tabloid'), outcome: tx('A tabloid pays your debt for your story. Everyone is reading it, and the people you talked about are furious.', 'Tabloid melunasi utangmu demi ceritamu. Semua orang membacanya, dan orang-orang yang kamu sebut marah besar.'), change: { heat: DEBT.sellStoryOutrage, trouble: 'Outrage' }, clearDebt: true, requires: ['Infamous'], heatMin: 50 },
      { label: tx('Refuse help', 'Tolak bantuan'), outcome: tx('You turn everyone down, so you\'re still in debt.', 'Kamu menolak semuanya, jadi utangmu tetap ada.'), change: {} },
    ],
  },
  {
    id: 'rival-passed', category: 'stat', title: tx('You passed {rival.handle}', 'Kamu menyalip {rival.handle}'), cast: tx('{rival.handle} (rival)', '{rival.handle} (rival)'),
    expression: 'Delighted', story: tx('You now have more followers than {rival}. {rival.She} posted a sunset with "some of us have peace", so {rival.she} has clearly noticed.', 'Followers-mu sekarang lebih banyak dari {rival}. Dia posting matahari terbenam, caption-nya "yang penting hati tenang", jadi jelas dia sadar.'),
    choices: [
      { label: tx('Keep it to yourself', 'Simpan buat diri sendiri'), outcome: tx('You save a screenshot of both numbers and look at it eleven times before bed.', 'Kamu simpan screenshot kedua angkanya dan melihatnya sebelas kali sebelum tidur.'), change: {}, size: { fans: 1 } },
      { label: tx('Post about it', 'Posting soal itu'), outcome: tx('Your fans celebrate in the comments, and {rival} posts another sunset.', 'Fans-mu merayakannya di komentar, dan {rival} posting matahari terbenam lagi.'), change: { heat: 4, trouble: 'Outrage' }, size: { fans: 2, haters: 1 }, feedPost: tx('no thoughts just numbers going up 🏆', 'nggak mau komentar, angkanya aja yang naik 🏆') },
    ],
  },
  {
    id: 'sasha-fan', category: 'stat', title: tx('{rival} thinks you are a fan now', '{rival} mengira kamu fans-nya'), cast: tx('{rival.handle} (rival)', '{rival.handle} (rival)'),
    expression: 'Smug', story: tx('You liked one of {rival.his} posts. {rival.She} pinned a screenshot of it to show everyone that you\'re {rival.his} fan.', 'Kamu nge-like satu post-nya. Dia menyematkan screenshot-nya supaya semua orang mengira kamu fans-nya.'),
    choices: [
      { label: tx('Pretend you\'re a fan', 'Pura-pura jadi fans'), outcome: tx('You ask for a signed photo as a joke. Both fandoms love it, and {rival.she} really mails you one.', 'Kamu bercanda minta foto bertanda tangan. Kedua fandom suka banget, dan fotonya beneran dikirim.'), change: {}, size: { fans: 1 } },
      { label: tx('Say you slipped', 'Bilang nggak sengaja'), outcome: tx('You say your thumb slipped, but nobody believes you.', 'Kamu bilang kepencet, tapi nggak ada yang percaya.'), change: {}, size: { haters: 1 } },
    ],
  },
  // M11 S4: dating privately carries a small chance of a rumour (game/hangouts.ts nightSocial).
  {
    id: 'dating-rumour', category: 'stat', title: tx('Dating rumors', 'Gosip pacaran'), cast: tx('A gossip account', 'Akun gosip'),
    expression: 'Shocked', story: tx('Someone posted a blurry photo of you on a date, and people are trying to work out who you were with.', 'Ada yang posting foto buram kamu lagi kencan, dan orang-orang menebak kamu sama siapa.'),
    choices: [
      { label: tx('Confirm it', 'Akui'), outcome: tx('You\'re now officially a couple in public, and your fans are already making videos about you two.', 'Kalian resmi go public, dan fans-mu sudah bikin video soal kalian berdua.'), change: { heat: 6, trouble: 'Obsession' }, size: { fans: 1 }, flag: 'romance:public' },
      { label: tx('Don\'t comment', 'Jangan komentar'), outcome: tx('People spend three days guessing who it was from a sleeve in the photo.', 'Selama tiga hari orang menebak-nebak dari lengan baju di fotonya.'), change: { heat: 3, trouble: 'Obsession' } },
    ],
  },
  {
    id: 'rival-took-deal', category: 'stat', title: tx('{rival} took your deal', '{rival} mengambil deal-mu'), cast: tx('{rival.handle} (rival)', '{rival.handle} (rival)'),
    expression: 'Upset', story: tx('You missed the deadline for your brand deal, so the brand gave it to {rival}, and {rival.she} tagged you in the post.', 'Kamu melewatkan tenggat brand deal-mu, jadi brand-nya memberikannya ke {rival}, dan kamu di-tag di post-nya.'),
    choices: [
      { label: tx('Let it go', 'Relakan'), outcome: tx('You say nothing, but some of your fans go to look at {rival.his} post and stay there.', 'Kamu diam saja, tapi sebagian fans-mu melihat post-nya dan pindah ke sana.'), change: {}, fanLossShare: 0.04 },
      { label: tx('Complain about it publicly', 'Protes di depan umum'), outcome: tx('Fewer fans leave, but all day people remind you that you missed the deadline.', 'Fans yang pergi lebih sedikit, tapi seharian orang mengingatkan kalau kamu yang telat.'), change: { heat: 6, trouble: 'Outrage' }, size: { haters: 1 }, fanLossShare: 0.02 },
    ],
  },
  {
    id: 'debt-asset', category: 'stat', title: tx('Your things are being taken', 'Barangmu disita'), cast: tx('A repo van outside', 'Mobil sita di depan rumah'),
    expression: 'Upset', story: tx('You\'ve been in debt for seven days, so one of your things is being taken to pay for it. You can get it back later.', 'Kamu sudah tujuh hari berutang, jadi satu barangmu disita untuk menutupnya. Nanti bisa kamu dapatkan lagi.'), sticky: true,
    choices: [{ label: tx('Let them take it', 'Biarkan disita'), outcome: tx('They politely take one of your things and close the door behind them.', 'Dengan sopan mereka mengambil satu barangmu lalu menutup pintu.'), change: {} }],
  },
  {
    id: 'unmoderated', category: 'stat', trouble: 'Obsession', title: tx('Nobody checked your comments', 'Komentarmu nggak dicek'), cast: tx('A scam bot in your comments', 'Bot penipu di komentarmu'),
    expression: 'Shocked', story: tx('Nobody checked your comments last night. A scam bot pretended to be you, and some of your fans sent it money.', 'Semalam nggak ada yang mengecek komentarmu. Bot penipu menyamar jadi kamu, dan beberapa fans mengirim uang.'),
    choices: [
      { label: tx('Refund the fans', 'Ganti uang mereka'), outcome: tx('You pay the fans back. It costs you, but they\'re grateful and stay.', 'Kamu ganti uang mereka. Lumayan keluar uang, tapi mereka berterima kasih dan bertahan.'), change: { money: -SKIP_RISK.refund } },
      { label: tx('Don\'t pay them back', 'Jangan ganti'), outcome: tx('The fans who lost money leave, and others make fun of them for falling for a bot.', 'Fans yang kehilangan uang pergi, dan yang lain ngetawain mereka karena ketipu bot.'), change: {}, size: { fans: -1, haters: 1 } },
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
