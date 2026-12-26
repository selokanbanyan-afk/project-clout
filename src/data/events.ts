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

import { DEBT, SKIP_RISK, type HeatBand, type ReputationBand, type TierName, type TroubleType } from '../config/gameConfig';
import { tx } from '../text/language';
import type { StatChange } from './actions';
import { EVENT_LIBRARY } from './eventLibrary';
import { JOB_EVENTS } from './jobEvents';
import { CONTENT_EVENTS } from './contentEvents';
import { CALLBACK_EVENTS } from './callbacks';
import { FLAUNTIES_EVENTS } from './flaunties';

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
  share?: { followers?: number; haters?: number; money?: number };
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
  /** "?": the result is rolled. The fields above are the good version. */
  rolled?: { bad: Outcome; unique?: Outcome };
  /** Shown greyed out with its requirement (at most one per card). Notorious counts as Infamous. */
  requires?: ReputationBand[];
  /** Heat range the choice needs (SD 8.4: lifeline choices). */
  heatMin?: number;
  heatMax?: number;
  /** Rescue: sets the balance back to $0 (SD 8.4, "debt cleared"). */
  clearDebt?: boolean;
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
    expression: 'Delighted', story: tx('Your account is live. "Complete your profile to be seen!" says the mascot. Nobody has seen it yet.', 'Akunmu sudah aktif. "Lengkapi profil biar dilihat orang!" kata maskotnya. Belum ada yang lihat.'),
    choices: [
      { label: tx('Post an intro', 'Posting perkenalan'), outcome: tx('Three strangers reply "hiii". Two of them are people.', 'Tiga orang asing membalas "haiii". Dua di antaranya manusia.'), change: {}, size: { fans: 1 } },
      { label: tx('Stay mysterious', 'Tetap misterius'), outcome: tx('You leave the bio empty. The mascot sends a reminder.', 'Bio kamu kosongkan. Maskotnya mengirim pengingat.'), change: {} },
    ],
  },
  // M13 (plan D1-8): the story card after the first job of a new game. Never drawn by chance and never in
  // SCHEDULE; game/tutorial.ts queues it. Flags starting "story:" go to the story's own flags.
  {
    id: 'yacht-receipt', category: 'scheduled', title: tx('Are you {yacht}?', 'Kamu {yacht}, ya?'), cast: tx('A customer', 'Seorang pelanggan'),
    expression: 'Shocked', story: tx('A customer keeps looking at you, then at their phone, then at you. They turn the screen around. It\'s the clip.', 'Seorang pelanggan melihatmu, lalu HP-nya, lalu kamu lagi. Dia membalik layarnya. Itu klipnya.'),
    choices: [
      { label: tx('Smile and say no', 'Senyum, bilang bukan'), outcome: tx('"Huh. You really look like them." They leave a tip, just in case.', '"Hmm. Mirip banget, lho." Dia tetap kasih tip, buat jaga-jaga.'), change: {}, flag: 'story:saidNo' },
      { label: tx('Sign their receipt', 'Tanda tangani struknya'), outcome: tx('You sign it "{yacht}". They\'ve posted it before you hand back the pen.', 'Kamu tulis "{yacht}". Belum sempat pulpennya kamu kembalikan, fotonya sudah diposting.'), change: {}, size: { fans: 1 }, flag: 'story:ownedTheMeme' },
    ],
  },
  {
    id: 'valentines', category: 'scheduled', title: tx("Valentine's Day", "Hari Valentine"), cast: tx('Couples in the feed', 'Pasangan-pasangan di feed'),
    expression: 'Happy', story: tx('Spring 14. The feed is couples in matching hoodies, as far as you can scroll.', 'Musim Semi 14. Isi feed cuma pasangan pakai hoodie kembar, sejauh jempol menggulir.'),
    choices: [
      { label: tx('Post self-love', 'Posting self-love'), outcome: tx('You, a cake for two, one fork. "needed this tbh".', 'Kamu, kue buat berdua, satu garpu. "butuh banget lihat ini".'), change: {}, size: { fans: 2 } },
      { label: tx('Roast the couples', 'Roasting para pasangan'), outcome: tx('Very funny. Then the couples start replying, in pairs.', 'Lucu banget. Lalu para pasangan mulai membalas, berdua-dua.'), change: { heat: 10, trouble: 'Outrage' }, size: { fans: 1, haters: 2 } },
    ],
  },

  // ── The rival's feud chain ({rival} is Sasha or Simon, M11) (SD 9.11) ──
  {
    id: 'sasha-copy', category: 'chance', mood: 'trouble', trouble: 'Outrage', title: tx('{rival} says you copied {rival.him}', '{rival} bilang kamu meniru dia'), cast: tx('{rival.handle} (rival)', '{rival.handle} (rival)'),
    expression: 'Shocked', story: tx('{rival.handle} says your fit is a copy of {rival.hers}. {rival.His} followers are already in your comments.', '{rival.handle} bilang outfit-mu jiplakan punya dia. Followers-nya sudah menyerbu komentarmu.'),
    causePost: { authorId: 'sasha', caption: tx('copy my fit harder bestie 🙄 #Y2K', 'niru outfit gue yang niat dikit dong bestie 🙄 #Y2K') },
    reactsTo: ['trend:'], niche: 'Fashion', repeat: 'once', weight: 3,
    choices: [
      { label: tx('Apologize publicly', 'Minta maaf terbuka'), outcome: tx('It blows over. {rival} likes your apology, then pins it.', 'Dramanya reda. {rival} nge-like permintaan maafmu, lalu menyematkannya.'), change: { heat: -8 }, size: { fans: -1 }, followUp: 'sasha-collab', followUpDays: 3, feedPost: tx('hey {rival.handle} genuinely didn\'t mean to copy, sorry if it came off that way 💕', 'hai {rival.handle} sumpah nggak niat niru, maaf ya kalau kesannya gitu 💕') },
      { label: tx('Clap back online', 'Serang balik'), outcome: tx('Everyone picks a side. Someone makes a chart of who\'s on which.', 'Semua orang memilih kubu. Ada yang bikin tabel siapa di pihak siapa.'), change: { heat: 10, trouble: 'Outrage' }, size: { fans: 2, haters: 3 }, followUp: 'sasha-receipts', followUpDays: 3, flag: 'feud:sasha', feedPost: tx('wore it first. posted it first. but go off i guess 💅', 'gue yang pake duluan. gue yang posting duluan. tapi yaudah lanjut aja 💅') },
      { label: tx('Duet {rival.his} post', 'Duet post-nya'), outcome: tx('You duet {rival.his} accusation in the exact fit, eating popcorn, saying nothing. The internet picks you.', 'Kamu duet tuduhannya dengan outfit yang sama persis, makan popcorn, tanpa bicara. Internet memihakmu.'), change: { heat: 8, trouble: 'Outrage' }, size: { fans: 3, haters: 2 }, requires: ['Infamous'], flag: 'feud:sasha' },
    ],
  },
  {
    id: 'sasha-receipts', category: 'stat', trouble: 'Outrage', title: tx('{rival} posts receipts', '{rival} keluarkan bukti'), cast: tx('{rival.handle} (rival)', '{rival.handle} (rival)'),
    expression: 'Shocked', story: tx('{rival} posted a slideshow of "proof": nine blurry photos and one red circle around a sleeve. It\'s trending.', '{rival} posting slideshow "bukti": sembilan foto buram dan satu lingkaran merah di lengan baju. Trending pula.'),
    causePost: { authorId: 'sasha', caption: tx('since some of u wanted receipts 🧾 ➡️', 'nih yang kemarin minta bukti 🧾 ➡️') },
    choices: [
      { label: tx('Go live, explain', 'Live, jelaskan'), outcome: tx('A damage-control livestream is now open in Action → Special.', 'Livestream klarifikasi sekarang terbuka di Action → Spesial.'), change: {}, opensSpecial: 'damage-control' },
      { label: tx('Stay quiet', 'Diam saja'), outcome: tx('"the silence is LOUD". People stop waiting for your side of it.', '"diemnya BERISIK banget". Orang berhenti menunggu versimu.'), change: { heat: 4, trouble: 'Outrage' }, size: { fans: -2 } },
    ],
  },
  {
    id: 'sasha-collab', category: 'stat', title: tx('{rival} offers a collab', '{rival} ngajak collab'), cast: tx('{rival.handle} (rival)', '{rival.handle} (rival)'),
    expression: 'Smug', story: tx('After your apology, {rival} is in your DMs: "ok no hard feelings. collab? u could use my audience lol 👀"', 'Setelah kamu minta maaf, {rival} masuk DM: "oke damai. collab yuk? lumayan lo numpang audiens gue wkwk 👀"'),
    choices: [
      { label: tx('Accept {rival.his} offer', 'Terima ajakannya'), outcome: tx('{rival} is now a Friend: collabs with {rival.him} are easy. {rival.She} already has notes on your outfit.', '{rival} sekarang Teman: collab dengannya jadi gampang. Dia sudah punya catatan soal outfit-mu.'), change: {}, size: { fans: 2 }, flag: 'ally:sasha' },
      { label: tx('Politely decline', 'Tolak baik-baik'), outcome: tx('"seen, 4:02 p.m."', '"dilihat, 16.02"'), change: {} },
    ],
  },

  // ── Chance events from before M4 ──
  {
    id: 'fan-shows-up', category: 'chance', mood: 'trouble', trouble: 'Obsession', title: tx('A fan keeps showing up', 'Fans yang selalu muncul'), cast: tx('A very dedicated fan', 'Fans yang sangat setia'),
    expression: 'Shocked', story: tx('The same fan has been at your last three filming spots. They brought snacks, labeled with your name.', 'Fans yang sama muncul di tiga lokasi syuting terakhirmu. Dia bawa camilan, ada label namamu.'),
    reactsTo: ['risk:location'],
    choices: [
      { label: tx('Change your routine', 'Ubah rutinitasmu'), outcome: tx('They lose your trail. You post less for a few days, and you do miss the snacks.', 'Dia kehilangan jejakmu. Beberapa hari kamu jarang posting, dan agak kangen camilannya.'), change: { heat: -4 }, size: { fans: -1 } },
      { label: tx('Post location anyway', 'Tetap bagikan lokasi'), outcome: tx('Great content. Top reply: "bestie that\'s a stalker".', 'Kontennya bagus. Balasan teratas: "bestie itu mah stalker".'), change: { heat: 10, trouble: 'Obsession' }, size: { fans: 2 }, rolled: { bad: { outcome: tx('Twelve more fans show up. One has brought a tent.', 'Dua belas fans lagi datang. Satu bawa tenda.'), change: { heat: 14, trouble: 'Obsession' }, size: { fans: -1 } }, unique: { outcome: tx('The fan turns out to be a stylist, still in fashion school. You get a week of free styling.', 'Ternyata fans itu stylist yang masih kuliah fashion. Kamu dapat styling gratis seminggu.'), size: { fans: 3 } } } },
    ],
  },
  {
    id: 'followers-for-sale', category: 'chance', mood: 'trouble', trouble: 'Legal', title: tx('Followers for sale', 'Jual followers'), cast: tx('Yin and Yang', 'Yin dan Yang'),
    expression: 'Smug', story: tx('Yang purrs: "Grow slowly, grow true." Yin pushes a bag across the table: "Or by Friday."', 'Yang mendengkur: "Tumbuh pelan, tumbuh sejati." Yin menyodorkan kantong: "Atau hari Jumat sudah jadi."'),
    repeat: 'season',
    choices: [
      { label: tx("Take Yang's advice", "Ikuti saran Yang"), outcome: tx('Yang smiles at you for a while. Yin takes the bag back.', 'Yang tersenyum lama padamu. Yin menarik lagi kantongnya.'), change: {} },
      { label: tx("Buy Yin's followers", "Beli followers dari Yin"), outcome: tx('The number jumps. One of them comments "Nice Post Dear" on your oldest photo.', 'Angkanya melonjak. Satu di antaranya komentar "Bagus Sekali Kak" di foto paling lamamu.'), change: { money: -40 }, size: { fans: 3 }, rolled: { bad: { outcome: tx('They were bots, and Flaunt purges them all in one night. Some real fans saw it happen.', 'Ternyata bot, dan Flaunt menghapus semuanya dalam semalam. Beberapa fans asli melihatnya.'), change: { money: -40, heat: 8, trouble: 'Legal' }, size: { fans: -2 } } } },
    ],
  },

  // ── Stat-triggered (SD 9.7, 8.4) ──
  {
    id: 'friends-warning', category: 'stat', title: tx("A friend's warning", "Peringatan teman"), cast: tx('An old friend', 'Teman lama'),
    expression: 'Upset', story: tx('Heat just passed 50. A friend texts: "hey u good?? ur name is all over my feed and not in a fun way"', 'Heat baru lewat 50. Seorang teman kirim pesan: "eh lo gapapa?? nama lo di feed gue semua, dan bukan yang bagus-bagus"'),
    choices: [
      { label: tx('Take a break', 'Rehat dulu'), outcome: tx('You cook dinner with the phone in another room. It helps.', 'Kamu masak makan malam, HP di kamar lain. Lumayan membantu.'), change: { heat: -10 } },
      { label: tx('Ignore it', 'Abaikan'), outcome: tx('You keep posting. The replies keep getting worse.', 'Kamu lanjut posting. Balasannya makin parah.'), change: {}, size: { haters: 1 } },
    ],
  },
  {
    id: 'bills-overdue', category: 'stat', title: tx('Bills overdue', 'Tagihan menunggak'), cast: tx('A stack of envelopes', 'Setumpuk amplop'),
    expression: 'Upset', story: tx('Your balance is below $0. After three days in debt, followers start leaving every night. After a week, your things start going too. The quickest way out is a job.', 'Saldomu di bawah $0. Setelah tiga hari berutang, followers mulai pergi tiap malam. Setelah seminggu, barang-barangmu ikut pergi. Jalan keluar tercepat: kerja.'), sticky: true,
    choices: [{ label: tx('Got it', 'Oke'), outcome: tx('From day 3 in debt, followers start to leave.', 'Mulai hari ke-3 berutang, followers mulai pergi.'), change: {} }],
  },
  {
    id: 'lifeline', category: 'stat', title: tx('A last-ditch lifeline', 'Pertolongan terakhir'), cast: tx('Whoever still picks up', 'Siapa pun yang masih angkat telepon'),
    expression: 'Upset', story: tx('Five days in debt. Your phone has stopped ringing. Then, for once, it rings.', 'Lima hari berutang. HP-mu sudah lama tidak bunyi. Lalu, tumben, bunyi.'), sticky: true, hideLocked: true,
    choices: [
      { label: tx('Call friends and family', 'Hubungi teman dan keluarga'), outcome: tx('Debt cleared. Nobody makes you feel bad about it. They\'ll want a favor later.', 'Utang lunas. Tak ada yang menyindir. Nanti mereka akan minta tolong balik.'), change: {}, clearDebt: true, flag: 'favour:family', requires: ['Beloved', 'Relatable'] },
      { label: tx('Start a fan fundraiser', 'Buka donasi fans'), outcome: tx('Debt cleared: fans chip in. Others ask where the money went, and some of them stay to keep asking.', 'Utang lunas berkat patungan fans. Yang lain tanya uangnya ke mana, dan sebagian betah bertanya terus.'), change: {}, size: { haters: 1 }, clearDebt: true, requires: ['Beloved', 'Relatable'], heatMax: 74 },
      { label: tx("Take Yin's shady deal", "Ambil tawaran Yin"), outcome: tx('Debt cleared. "We\'ll talk," says Yin, about what you owe him now.', 'Utang lunas. "Nanti kita ngobrol," kata Yin, soal utang budimu.'), change: {}, clearDebt: true, flag: 'favour:yin', requires: ['Controversial', 'Infamous'] },
      { label: tx('Call a loan shark', 'Pinjam ke rentenir'), outcome: tx('Debt cleared, with interest to come. They didn\'t ask for your address. They read it to you.', 'Utang lunas, bunganya menyusul. Mereka tidak tanya alamatmu. Mereka yang menyebutkannya.'), change: { heat: DEBT.loanSharkLegalHeat, trouble: 'Legal' }, clearDebt: true, flag: 'loan:shark', requires: ['Controversial', 'Infamous'], heatMin: 50 },
      { label: tx('Sell your story', 'Jual ceritamu'), outcome: tx('Debt cleared by a tabloid tell-all. Everyone in it is furious, and everyone else is reading it.', 'Utang lunas dari wawancara buka-bukaan. Semua yang disebut marah, sisanya sibuk membaca.'), change: { heat: DEBT.sellStoryOutrage, trouble: 'Outrage' }, clearDebt: true, requires: ['Infamous'], heatMin: 50 },
      { label: tx('Refuse help', 'Tolak bantuan'), outcome: tx('You put the phone down. Nobody calls twice.', 'Kamu tutup teleponnya. Tak ada yang menelepon dua kali.'), change: {} },
    ],
  },
  {
    id: 'rival-passed', category: 'stat', title: tx('You passed {rival.handle}', 'Kamu menyalip {rival.handle}'), cast: tx('{rival.handle} (rival)', '{rival.handle} (rival)'),
    expression: 'Delighted', story: tx('As of today you have more followers than {rival}. {rival.She} has posted a sunset, captioned "some of us have peace".', 'Mulai hari ini followers-mu lebih banyak dari {rival}. Dia posting matahari terbenam, caption-nya "yang penting hati tenang".'),
    choices: [
      { label: tx('Celebrate quietly', 'Rayakan diam-diam'), outcome: tx('You screenshot both numbers. You look at them eleven times before bed.', 'Kamu screenshot kedua angkanya. Sebelum tidur kamu lihat sebelas kali.'), change: {}, size: { fans: 1 } },
      { label: tx('Post about it', 'Posting soal itu'), outcome: tx('Your fans throw a party in the comments. {rival} posts another sunset.', 'Fans-mu pesta di kolom komentar. {rival} posting matahari terbenam lagi.'), change: { heat: 4, trouble: 'Outrage' }, size: { fans: 2, haters: 1 }, feedPost: tx('no thoughts just numbers going up 🏆', 'nggak mau komentar, angkanya aja yang naik 🏆') },
    ],
  },
  {
    id: 'sasha-fan', category: 'stat', title: tx('{rival} thinks you are a fan now', '{rival} mengira kamu fans-nya'), cast: tx('{rival.handle} (rival)', '{rival.handle} (rival)'),
    expression: 'Smug', story: tx('You liked {rival.his} post. {rival.She} screenshotted it, circled your name, and pinned it.', 'Kamu nge-like post-nya. Dia screenshot, namamu dilingkari, lalu disematkan.'),
    choices: [
      { label: tx('Play along', 'Ikuti saja'), outcome: tx('You reply "can i get a signed photo". Both fandoms lose it. {rival.She} mails you one.', 'Kamu balas "minta foto bertanda tangan dong". Kedua fandom heboh. Fotonya beneran dikirim.'), change: {}, size: { fans: 1 } },
      { label: tx('Deny everything', 'Bantah semuanya'), outcome: tx('"my thumb slipped". "sure it did 🙂", says everyone.', '"kepencet". "iya deh percaya 🙂", kata semua orang.'), change: {}, size: { haters: 1 } },
    ],
  },
  // M11 S4: dating privately carries a small chance of a rumour (game/hangouts.ts nightSocial).
  {
    id: 'dating-rumour', category: 'stat', title: tx('Dating rumors', 'Gosip pacaran'), cast: tx('A gossip account', 'Akun gosip'),
    expression: 'Shocked', story: tx('Someone posted a blurry photo of you on a date. The comments: "WHO IS THAT" "zoom in on the hand??"', 'Ada yang posting foto buram kamu lagi kencan. Komentarnya: "ITU SIAPA" "zoom tangannya dong??"'),
    choices: [
      { label: tx('Confirm it', 'Akui'), outcome: tx('"I KNEW IT". You\'re officially a public couple, and somebody has already made the edit.', '"TUH KAN BENER". Kalian resmi go public, dan sudah ada yang bikin video editannya.'), change: { heat: 6, trouble: 'Obsession' }, size: { fans: 1 }, flag: 'romance:public' },
      { label: tx('No comment', 'No comment'), outcome: tx('They spend three days on a sleeve.', 'Mereka membahas satu lengan baju selama tiga hari.'), change: { heat: 3, trouble: 'Obsession' } },
    ],
  },
  {
    id: 'rival-took-deal', category: 'stat', title: tx('{rival} took your deal', '{rival} mengambil deal-mu'), cast: tx('{rival.handle} (rival)', '{rival.handle} (rival)'),
    expression: 'Upset', story: tx('You missed the due day. The brand went to {rival} instead, and {rival.she} tagged you in the post.', 'Kamu lewat tenggat. Brand-nya pindah ke {rival}, dan kamu di-tag di post-nya.'),
    choices: [
      { label: tx('Let it go', 'Relakan'), outcome: tx('You say nothing. Some of your fans go over there to look, and stay.', 'Kamu diam. Sebagian fans-mu mampir ke sana buat lihat, lalu betah.'), change: {}, fanLossShare: 0.04 },
      { label: tx('Call it out', 'Sindir balik'), outcome: tx('Fewer people leave, but "you missed the deadline tho" follows you around all day.', 'Yang pergi lebih sedikit, tapi "kan lo yang telat" mengikutimu seharian.'), change: { heat: 6, trouble: 'Outrage' }, size: { haters: 1 }, fanLossShare: 0.02 },
    ],
  },
  {
    id: 'debt-asset', category: 'stat', title: tx('Something has to go', 'Ada yang harus dilepas'), cast: tx('A repo van outside', 'Mobil sita di depan rumah'),
    expression: 'Upset', story: tx('Seven days in debt. One of your things is being taken to cover what you owe. You can get it back later.', 'Tujuh hari berutang. Satu barangmu disita untuk menutup utang. Nanti bisa kamu dapatkan lagi.'), sticky: true,
    choices: [{ label: tx('Let it go', 'Relakan'), outcome: tx('They were polite about it. They even closed the door.', 'Mereka sopan. Pintunya sampai ditutupkan.'), change: {} }],
  },
  {
    id: 'unmoderated', category: 'stat', trouble: 'Obsession', title: tx('Unmoderated comments', 'Komentar tak dimoderasi'), cast: tx('A scam bot in your comments', 'Bot penipu di komentarmu'),
    expression: 'Shocked', story: tx('Nobody checked the comments last night. A scam bot posted under your name, and some fans sent it money.', 'Semalam tidak ada yang mengecek komentar. Bot penipu memakai namamu, dan beberapa fans mengirim uang.'),
    choices: [
      { label: tx('Refund the fans', 'Ganti uang mereka'), outcome: tx('It\'s not cheap. "you didn\'t have to do that 🥹" They stay.', 'Nggak murah. "padahal nggak perlu lho kak 🥹" Mereka bertahan.'), change: { money: -SKIP_RISK.refund } },
      { label: tx('Ignore it', 'Abaikan'), outcome: tx('The ones who paid leave. "imagine getting scammed by a bot lmao".', 'Yang telanjur bayar pergi. "bisa-bisanya ketipu bot wkwk".'), change: {}, size: { fans: -1, haters: 1 } },
    ],
  },
];

export const EVENTS: GameEvent[] = [...CORE_EVENTS, ...EVENT_LIBRARY, ...JOB_EVENTS, ...CONTENT_EVENTS, ...CALLBACK_EVENTS, ...FLAUNTIES_EVENTS];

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
