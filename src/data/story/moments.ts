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
    about: tx('A stranger in the street stares at you, goes through every face they know, and finds yours. They ask for a photo together.', 'Orang asing di jalan menatapmu, mengingat-ingat semua wajah yang dia kenal, lalu menemukan wajahmu. Dia minta foto bareng.'),
    say: {},
  },
  Rising: {
    about: tx('Brian puts a small loaf in the oven. The hearts from your phone make it grow until it carries you through the bakery roof and above the clouds.', 'Brian memasukkan roti kecil ke oven. Hati dari HP-mu membuatnya membesar sampai mengangkatmu menembus atap toko roti, ke atas awan.'),
    say: {},
  },
  Influencer: {
    about: tx('Everything you do, the whole street does a moment later: a sip of coffee, a toast. Then a feather lands on your nose and you sneeze, and so does everybody else. So you make a heart, and they make one too.', 'Semua yang kamu lakukan ditiru satu jalan sedetik kemudian: menyeruput kopi, bersulang. Lalu sehelai bulu hinggap di hidungmu dan kamu bersin, dan semua orang ikut bersin. Jadi kamu bikin tangan hati, dan mereka juga.'),
    say: {},
  },
  Celebrity: {
    about: tx('You take the trash out and find a red carpet and photographers waiting at the can. You throw your bag in. It comes back in a glass case, and everybody photographs it instead of you.', 'Kamu buang sampah dan menemukan karpet merah serta fotografer menunggu di tong sampah. Kamu lempar kantongnya. Kantong itu kembali dalam kotak kaca, dan semua orang memotretnya, bukan kamu.'),
    say: {},
  },
  Icon: {
    about: tx('The city unveils a solid gold statue of you, tripping on the yacht. You\'re mortified, until everybody starts doing the pose, and you join in.', 'Kota meresmikan patung emas dirimu yang sedang tersandung di yacht. Kamu malu setengah mati, sampai semua orang menirukan posenya, dan kamu ikut.'),
    say: { plaque: '{yacht}' },
  },
};

/** By follower count (data/goals.ts MILESTONES, `at`). */
export const MILESTONE_WORDS: Record<number, MomentWords> = {
  100: {
    about: tx('You sit alone at 2 a.m. with 99 followers. You refresh, and it\'s 100. For a moment everybody who followed you is standing in the room.', 'Jam 2 pagi kamu duduk sendirian dengan 99 followers. Kamu refresh, jadi 100. Sesaat, semua orang yang mem-follow kamu berdiri di kamarmu.'),
    say: {},
  },
  500: {
    about: tx('You buy milk at the corner store. The clerk recognizes you, takes your photo, and hangs it in the gap on the wall of local faces.', 'Kamu beli susu di minimarket. Kasirnya mengenalimu, memotretmu, dan memajang fotonya di celah kosong di antara foto-foto warga sekitar.'),
    say: { beep: 'BEEP' },
  },
  2_500: {
    about: tx('A giant thumb scrolls through the feed. It starts to scroll past you, you plead with it, and it comes back and taps the heart.', 'Jempol raksasa men-scroll feed. Dia hampir melewatimu, kamu memohon, lalu dia balik dan mengetuk hatinya.'),
    say: {},
  },
  5_000: {
    about: tx('You post a photo and hearts float up into the sky. Down comes your first ad money, in a beam of light: three cents. You are thrilled.', 'Kamu posting foto, dan gambar hati melayang ke langit. Lalu turunlah uang iklan pertamamu dalam seberkas cahaya: tiga sen. Kamu girang bukan main.'),
    say: { pay: '+$0.03' },
  },
  25_000: {
    about: tx('You and {rival} meet at sunset for a duel with phones. You both draw. Your photo gets 25,000 hearts; {rival.handle}\'s battery dies.', 'Kamu dan {rival} bertemu saat matahari terbenam untuk duel HP. Kalian mencabut HP bersamaan. Fotomu dapat 25.000 hati; baterai {rival.handle} habis.'),
    say: {},
  },
  35_000: {
    about: tx('You join a very long line to see what it\'s for. Everybody in it is thinking of you. At the front there is your picture and an empty chair, so you sit down, sign a photo and hand it to the first fan.', 'Kamu ikut antrean yang panjang sekali karena penasaran. Semua orang di situ memikirkanmu. Di depan ada fotomu dan kursi kosong, jadi kamu duduk, tanda tangan foto, dan memberikannya ke fan pertama.'),
    say: {},
  },
  50_000: {
    about: tx('A crowd carries you on its hands. The scene becomes a huge painting in a museum, next to a tiny one of Nova. Everybody comes to photograph yours.', 'Kerumunan mengangkatmu dengan tangan mereka. Adegan itu jadi lukisan besar di museum, di sebelah lukisan kecil Nova. Semua orang datang memotret punyamu.'),
    say: {},
  },
  250_000: {
    about: tx('A grandma sees you in a magazine and calls another grandma, who calls another. One of them starts to knit. You get a sweater with your own face on it.', 'Seorang nenek melihatmu di majalah dan menelepon nenek lain, yang menelepon nenek lain lagi. Salah satunya mulai merajut. Kamu dapat sweter bergambar wajahmu sendiri.'),
    say: {},
  },
  500_000: {
    about: tx('You walk down the street and your shoelace comes undone. A pit crew ties it in 2.1 seconds. Then the other one comes undone, and back they come.', 'Kamu jalan dan tali sepatumu lepas. Kru pit mengikatnya dalam 2,1 detik. Lalu yang satunya lepas, dan mereka datang lagi.'),
    say: {},
  },
  2_500_000: {
    about: tx('{rival} wakes up happy, and finds you on the billboard, on every carton of milk and in the mirror. In the end, {rival.she} looks you up and likes a post.', '{rival} bangun dengan bahagia, lalu menemukanmu di billboard, di setiap kotak susu, dan di cermin. Akhirnya dia mencari akunmu dan nge-like satu post.'),
    say: {},
  },
  5_000_000: {
    about: tx('Every fan in the room has a sign with your name on it. The host still gets it wrong three times, and hands you a trophy with the wrong name on it. You take out a pen, cross it out and write your own.', 'Semua fans di ruangan memegang papan bertuliskan namamu. Pembawa acaranya tetap salah sebut tiga kali, dan memberimu piala dengan nama yang salah. Kamu ambil pulpen, mencoretnya, dan menulis namamu sendiri.'),
    say: { w1: '{wrong1}!', w2: '{wrong2}?', w3: '{wrong3}!!!' },
  },
  25_000_000: {
    about: tx('At midnight you walk past a painting of yourself that covers a whole building. A stranger loves it, and hands you their phone to take a photo in front of it. They never recognize you. The painting winks.', 'Tengah malam kamu melewati lukisan dirimu yang menutupi satu gedung. Orang asing yang mengaguminya menyodorkan HP dan minta difoto di depannya. Dia nggak sadar itu kamu. Lukisannya mengedip.'),
    say: {},
  },
};
