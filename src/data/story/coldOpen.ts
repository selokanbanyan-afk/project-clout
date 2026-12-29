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
      '**The last night of winter.** Royale, the most famous creator in the world, is throwing a party on a yacht called the *Clout Nine*. Thirty million people are watching it live.',
      '**Malam terakhir musim dingin.** Di atas yacht bernama *Clout Nine*, Royale, kreator paling terkenal di dunia, menggelar pesta. Tiga puluh juta orang menyaksikannya secara langsung.') },
  { id: 'overboard-2', backdrop: 'dark',
    text: tx(
      'You\'re not a guest. You\'re a waiter for one night, carrying a tower of champagne glasses. You want to be a creator too, and your phone is full of videos you\'ve never posted.',
      'Kamu bukan tamu. Kamu pelayan untuk satu malam, dan kamu sedang membawa menara gelas sampanye. Kamu juga bermimpi menjadi kreator, dan HP-mu penuh dengan video yang belum pernah kamu posting.') },
  { id: 'overboard-3', backdrop: 'dark', screen: ['live'],
    text: tx(
      'Royale is live, and the chat is moving fast: *"MOTHER"*, *"drop the jacket link"*, *"who\'s the waiter lol"*. You walk around the ring light and trip over its cable.',
      'Royale sedang live, dan chat mengalir deras: *"IBU NEGARA"*, *"spill jaketnya kak"*, *"pelayannya siapa wkwk"*. Kamu berjalan mengitari ring light, lalu tersandung kabelnya.') },
  { id: 'overboard-4', backdrop: 'dark', screen: ['live', 'boom'],
    text: tx(
      'All thirty glasses fly through the air and land on Royale. The chat goes quiet for a second. Then Royale, soaking wet, turns to the camera and smiles: ^^"Content!"^^',
      'Tiga puluh gelas melayang di udara dan mendarat di tubuh Royale. Chat hening sejenak. Lalu Royale yang basah kuyup menoleh ke kamera dan tersenyum: ^^"Konten!"^^') },
  { id: 'overboard-5', backdrop: 'dark',
    text: tx(
      'Security picks you up and throws you over the rail. The sea is freezing.',
      'Petugas keamanan mengangkatmu dan melemparmu melewati pagar kapal. Laut malam itu dingin sekali.') },
  { id: 'overboard-6', backdrop: 'post', screen: ['phone'], post: { handle: '{rival.handle}', caption: tx('yacht waiter gets YEETED 💀', 'pelayan yacht DILEMPAR ke laut 💀'), views: '40M' },
    text: tx(
      '{rival}, another creator at the party, filmed it and posted it. By morning the video has 40 million views. The top comment is *"LMFAOOO what an idiot"*. You lost your job, you didn\'t get paid, and your phone screen is cracked.',
      '{rival}, kreator lain di pesta itu, merekam dan mempostingnya. Saat pagi tiba, videonya sudah ditonton 40 juta kali. Komentar teratasnya: *"WKWKWK tolol banget"*. Kamu dipecat, tidak dibayar, dan layar HP-mu retak.') },
  { id: 'overboard-7', backdrop: 'dark',
    text: tx(
      'That same night, at 3 a.m., you\'re sitting on the dock, soaked, with nowhere to go. An old friend finds you: *"Wait, is that you? Come on, get up. I have a spare room above a bakery, and you can stay there."* It\'s Brian.',
      'Pada malam yang sama, pukul 3 pagi, kamu duduk di dermaga, basah kuyup dan tanpa tujuan. Lalu seorang teman lama menemukanmu: *"Loh, ini kamu? Ayo, bangun. Aku punya kamar kosong di atas toko roti, kamu bisa tinggal di sana."* Dia Brian.') },
];

/** After card 7: the title card, then the creator. */
/** The title line is "small: big" ("But first:" over "who are you?"). Keep the colon. */
export const WHO_ARE_YOU: StoryCardDef = { id: 'who-are-you', backdrop: 'dark', text: tx('But first: who are you?', 'Namun sebelum itu, siapakah kamu?'), button: tx('Create your character', 'Buat karaktermu') };

/** After Start Day 1, over the Studio. Its button starts D1-1. */
export const BRIDGE: StoryCardDef = {
  id: 'bridge', backdrop: { place: 'home', night: false },
  text: tx(
    '**Spring 1, year 1.** You wake up in Brian\'s spare room above the bakery. Your phone won\'t stop buzzing. People are still sharing the video of your fall.',
    '**Musim Semi 1, tahun 1.** Kamu terbangun di kamar kosong Brian, di atas toko roti. HP-mu terus bergetar. Orang-orang masih membagikan video saat kamu jatuh.'),
  button: tx('Check phone', 'Lihat HP'),
};
