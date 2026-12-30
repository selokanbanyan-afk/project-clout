// ─────────────────────────────────────────────────────────────
// THE WORDS OF THE TIER AND MILESTONE CUTSCENES. Text only, no logic.
// The pictures are in src/story/cinema/moments/, and THEY tell the story:
// there is no text under them (lead, Dec 21) and no dialogue in them (Dec 22).
// They must make sense with every word below covered up.
//
//   about  one sentence saying what happens, for players who use a screen
//          reader. Nobody else sees it.
//   say    the few words inside the picture: names, numbers, a noise.
//          Pixel capitals: letters, numbers and . , ! ? ' : - + $ % / " @ & # …
//          Keep them short, and keep the names on the left.
//
// Tokens in both: {rival}, {rival.handle} and the like (as in Brian's
// messages), {yacht} (the name the internet gave you), {name} (your handle),
// and {wrong1} {wrong2} {wrong3} (your handle, mispronounced).
//
// SAFE TO EDIT: every word here is a DRAFT for the lead.
// ─────────────────────────────────────────────────────────────

import { tx } from '../../text/language';

export type MomentWords = { about: string; say: Record<string, string> };

/** By tier name (config/gameConfig.ts FOLLOWER_TIERS). */
export const TIER_WORDS: Record<string, MomentWords> = {
  Micro: {
    about: tx('A stranger recognizes you in the street and asks for a photo together.', 'Orang asing mengenalimu di jalan dan mengajakmu foto bersama.'),
    say: {},
  },
  Rising: {
    about: tx('Brian bakes a small loaf. The hearts from your phone make it grow until it lifts you above the clouds.', 'Brian memanggang roti kecil. Tanda hati dari HP-mu membuatnya membesar sampai mengangkatmu ke atas awan.'),
    say: {},
  },
  Influencer: {
    about: tx('Everyone in the street copies you. You sneeze, and they sneeze too.', 'Semua orang di jalan menirumu. Kamu bersin, mereka ikut bersin.'),
    say: {},
  },
  Celebrity: {
    about: tx('You take out the trash and find photographers on a red carpet. They photograph your trash bag instead of you.', 'Kamu membuang sampah dan melihat para fotografer di karpet merah. Mereka memotret kantong sampahmu, bukan kamu.'),
    say: {},
  },
  Icon: {
    about: tx('The city unveils a gold statue of you tripping on the yacht. You\'re embarrassed, but everyone copies the pose, so you join in.', 'Kota meresmikan patung emas dirimu yang tersandung di yacht. Kamu malu, tapi semua orang meniru posenya, jadi kamu ikut.'),
    say: { plaque: '{yacht}' },
  },
};

/** By follower count (data/goals.ts MILESTONES, `at`). */
export const MILESTONE_WORDS: Record<number, MomentWords> = {
  100: {
    about: tx('You sit alone at 2 a.m. with 99 followers. Then you get number 100, and all your followers appear in the room.', 'Jam 2 pagi kamu duduk sendirian dengan 99 followers. Lalu datang yang ke-100, dan semua followers-mu muncul di kamarmu.'),
    say: {},
  },
  500: {
    about: tx('You buy milk at the corner store. The clerk recognizes you, takes your photo and hangs it on the wall.', 'Kamu membeli susu di minimarket. Kasirnya mengenalimu, memotretmu, dan memajang fotonya di dinding.'),
    say: { beep: 'BEEP' },
  },
  2_500: {
    about: tx('A giant thumb scrolls through the feed. It almost passes you, but you beg, and it comes back to like your post.', 'Jempol raksasa menggulir feed. Jempol itu hampir melewatimu, tapi kamu memohon, lalu ia kembali dan memberi like di post-mu.'),
    say: {},
  },
  5_000: {
    about: tx('You post a photo and hearts float into the sky. Then your first ad money comes down: three cents. You\'re thrilled.', 'Kamu memposting foto, dan tanda hati melayang ke langit. Lalu uang iklan pertamamu turun: tiga sen. Kamu senang sekali.'),
    say: { pay: '+$0.03' },
  },
  25_000: {
    about: tx('You and {rival} have a phone duel at sunset. Your photo gets 25,000 hearts, and {rival.handle}\'s battery dies.', 'Kamu dan {rival} berduel dengan HP saat matahari terbenam. Fotomu dapat 25.000 tanda hati, dan baterai HP {rival.handle} habis.'),
    say: {},
  },
  35_000: {
    about: tx('You join a very long line and find out everyone is waiting for you, so you sit down and sign photos.', 'Kamu ikut antrean yang sangat panjang. Ternyata semua orang menunggumu, jadi kamu duduk dan menandatangani foto.'),
    say: {},
  },
  50_000: {
    about: tx('A crowd carries you on its hands. The scene becomes a huge painting in a museum, and everyone takes photos of it.', 'Kerumunan mengangkatmu dengan tangan mereka. Adegan itu jadi lukisan raksasa di museum, dan semua orang memotretnya.'),
    say: {},
  },
  250_000: {
    about: tx('A grandma sees you in a magazine and calls all the other grandmas. One of them knits you a sweater with your face on it.', 'Seorang nenek melihatmu di majalah dan menelepon semua nenek lain. Salah satunya merajut sweter bergambar wajahmu untukmu.'),
    say: {},
  },
  500_000: {
    about: tx('Your shoelace comes undone in the street, and a racing pit crew ties it in 2.1 seconds.', 'Tali sepatumu lepas di jalan, dan kru pit balap mengikatnya dalam 2,1 detik.'),
    say: {},
  },
  2_500_000: {
    about: tx('{rival} wakes up happy, then sees you on the billboard, on the milk and in the mirror. In the end, {rival.she} likes one of your posts.', '{rival} bangun dengan senang, lalu melihatmu di papan iklan, di kotak susu, dan di cermin. Akhirnya dia memberi like di satu post-mu.'),
    say: {},
  },
  5_000_000: {
    about: tx('You win a trophy, but the host says your name wrong and the trophy has the wrong name too. You cross it out and write your own.', 'Kamu memenangkan piala, tapi pembawa acara salah menyebut namamu, dan nama di pialanya juga salah. Kamu mencoretnya dan menulis namamu sendiri.'),
    say: { w1: '{wrong1}!', w2: '{wrong2}?', w3: '{wrong3}!!!' },
  },
  25_000_000: {
    about: tx('You walk past a painting of yourself on a building at midnight. A stranger asks you to take their photo in front of it, and doesn\'t recognize you.', 'Tengah malam kamu melewati lukisan dirimu di sebuah gedung. Orang asing minta difoto di depannya, dan dia tidak mengenalimu.'),
    say: {},
  },
};
