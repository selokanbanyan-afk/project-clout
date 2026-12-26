// ─────────────────────────────────────────────────────────────
// THE COLD OPEN, "Overboard" (M13, plan step 2). Text only, no logic.
//
// Seven story cards before the creator, then the title card, then (after
// Start Day 1) the bridge card. The player has no face yet: they are never
// drawn and are called "you". Royale's lines avoid pronouns on purpose.
//
// The cold open is a cutscene (src/story/cinema: its own pixel-art places,
// shots and people). Here are only its words and what is drawn over the
// picture (`screen`): the LIVE badge, its jump at "Content!", the phone.
// Text marks: *italic*, **bold**, ^^the shout^^ (pops in when Royale says it).
// Tokens: {rival}, {rival.handle} (filled from the game, like Brian's messages).
// `backdrop` and `person` are for the plain StoryCard (the bridge and the
// story cards in the tutorial); the cold open doesn't use them.
//
// SAFE TO EDIT: any text (English first, then Indonesian). The lead owns the story.
// The cutscene package may replace how these are shown (lead, Dec 18).
// ─────────────────────────────────────────────────────────────

import { tx } from '../../text/language';

export type StoryBackdrop = { place: string; night: boolean; zoom?: 'wide' | 'close'; flash?: boolean } | 'post' | 'dark';

export type StoryCardDef = {
  id: string;
  backdrop: StoryBackdrop;
  /** Who is drawn (a person id, 'royale' for the story cast), or nobody. */
  person?: { id: string; expression?: string; pose?: string };
  text: string;
  /** Card 6: the post that is shown. */
  post?: { handle: string; caption: string; views: string };
  /** The button; Next unless set. */
  button?: string;
  /** Drawn over the cutscene: the LIVE badge, its jump at "Content!" ('boom'), the phone with the post ('phone'). */
  screen?: ('live' | 'boom' | 'phone')[];
};

export const COLD_OPEN: StoryCardDef[] = [
  { id: 'overboard-1', backdrop: 'dark',
    text: tx(
      '**The last night of winter.** The *Clout Nine* glows on black water like a phone at 3 a.m. Royale is closing the season with a party. Thirty million people are watching. None of them were invited.',
      '**Malam terakhir musim dingin.** *Clout Nine* menyala di laut yang gelap, seperti layar HP jam 3 pagi. Royale menutup musim dengan pesta. Tiga puluh juta orang menonton. Tidak satu pun diundang.') },
  { id: 'overboard-2', backdrop: 'dark',
    text: tx(
      'Neither were you. You\'re the temp with the champagne tower. In your pocket, a phone full of videos you never posted. *One day*, you keep telling yourself. Tonight you carry glasses.',
      'Kamu juga tidak. Kamu cuma pelayan harian yang membawa menara sampanye. Di sakumu ada HP penuh video yang tak pernah kamu posting. *Suatu hari nanti*, katamu terus. Malam ini, kamu bawa gelas dulu.') },
  { id: 'overboard-3', backdrop: 'dark', screen: ['live'],
    text: tx(
      'Royale is live. Royale is *always* live. The chat flies past: *"MOTHER"*, *"drop the jacket link"*, *"who\'s the waiter lol"*. You step around the ring light. Your foot finds the cable.',
      'Royale sedang live. Royale *selalu* live. Chat-nya ngebut: *"IBU NEGARA"*, *"spill jaketnya kak"*, *"pelayannya siapa wkwk"*. Kamu menghindari ring light. Kakimu malah ketemu kabelnya.') },
  { id: 'overboard-4', backdrop: 'dark', screen: ['live', 'boom'],
    text: tx(
      'Thirty glasses go up. Royale is where they come down. For one second, even the chat stops. Then Royale finds the camera, dripping, and smiles: ^^"Content!"^^',
      'Tiga puluh gelas melayang. Mendaratnya di Royale. Satu detik penuh, chat pun ikut diam. Lalu Royale mencari kamera, basah kuyup, dan tersenyum: ^^"Konten!"^^') },
  { id: 'overboard-5', backdrop: 'dark',
    text: tx(
      'Security doesn\'t even put down their drinks. The rail goes by. Then the stars. Then the water, which is very, very cold.',
      'Petugas keamanan bahkan tidak menaruh minumannya. Pagar kapal lewat. Lalu bintang-bintang. Lalu air laut, yang dinginnya bukan main.') },
  { id: 'overboard-6', backdrop: 'post', screen: ['phone'], post: { handle: '{rival.handle}', caption: tx('yacht waiter gets YEETED 💀', 'pelayan yacht DILEMPAR ke laut 💀'), views: '40M' },
    text: tx(
      '{rival} filmed the whole thing, and posted it before you hit the dock. By morning: 40 million views. Top comment: *"LMFAOOO what an idiot"*. You\'re fired. You\'re unpaid. Your phone is cracked straight across, and still playing it.',
      '{rival} merekam semuanya, dan mempostingnya sebelum kamu sampai dermaga. Paginya: 40 juta views. Komentar teratas: *"WKWKWK tolol banget"*. Kamu dipecat. Tidak dibayar. Layar HP-mu retak dari ujung ke ujung, dan videonya masih terputar.') },
  { id: 'overboard-7', backdrop: 'dark',
    text: tx(
      '3 a.m. on the dock. Soaked, with nowhere to go. Then a voice you haven\'t heard in years: *"…Bro? It IS you. Okay. Come on, up. I\'ve got a spare room over a bakery. It smells amazing and nobody there has a yacht."* It\'s Brian.',
      'Jam 3 pagi di dermaga. Basah kuyup, tanpa tujuan. Lalu suara yang sudah bertahun-tahun tidak kamu dengar: *"…Lho? Ini beneran KAMU? Oke. Ayo, bangun. Aku punya kamar kosong di atas toko roti. Wanginya enak, dan di sana nggak ada yang punya yacht."* Itu Brian.') },
];

/** After card 7: the title card, then the creator. */
/** The title line is "small: big" ("But first:" over "who are you?"). Keep the colon. */
export const WHO_ARE_YOU: StoryCardDef = { id: 'who-are-you', backdrop: 'dark', text: tx('But first: who are you?', 'Tapi sebelum itu: siapa kamu?'), button: tx('Create your character', 'Buat karaktermu') };

/** After Start Day 1, over the Studio. Its button starts D1-1. */
export const BRIDGE: StoryCardDef = {
  id: 'bridge', backdrop: { place: 'home', night: false },
  text: tx(
    '**Spring 1, year 1.** Brian\'s spare room. The radiator clanks. Downstairs, someone is already making bread. On the nightstand your phone buzzes. Then it buzzes again. Then it doesn\'t stop.',
    '**Musim Semi 1, tahun 1.** Kamar kosong di tempat Brian. Pemanas ruangan berkelontang. Di bawah, sudah ada yang membuat roti. Di meja samping kasur, HP-mu bergetar. Lalu bergetar lagi. Lalu tidak berhenti.'),
  button: tx('Check phone', 'Lihat HP'),
};
