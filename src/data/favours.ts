// ─────────────────────────────────────────────────────────────
// FAVOURS (v0.9, ADR-086): what a friend can do for you, about once a
// week. A favour opens something the player could not do otherwise; it
// is never a permanent bonus.
//
//   FAVOURS          the ten favours: name, picture, what it does
//   PERSON_FAVOUR    whose favour is whose (everyone has one)
//   OWN_LINES        a person's own words, where the usual ones won't do
//
// Two people with the same favour share its week (config/socialConfig.ts
// FAVOUR), so different friends are worth more than many alike.
// The rules are in game/favours.ts.
//
// PLACEHOLDER text; the team rewrites it when ready. SAFE TO EDIT: names,
// lines, and who offers what. `offer` is what they say before, `done`
// after. {trend}, {day}, {item} and {fits} are filled in by the game.
// ─────────────────────────────────────────────────────────────

import { tx } from '../text/language';
import type { IconName } from '../components/Icon';

export type FavourKind = 'tip' | 'paint' | 'raid' | 'cover' | 'stall' | 'dance' | 'runway' | 'duel' | 'pass' | 'pep';

export type FavourDef = {
  name: string;
  icon: IconName;
  /** What it does, in a few words (under the name). */
  does: string;
  offer: string;
  done: string;
  /** What the player has now, on the last picture. */
  got: string;
};

export const FAVOURS: Record<FavourKind, FavourDef> = {
  tip: { name: tx('Trend tip', 'Bocoran tren'), icon: 'trend', does: tx('Tells you the next trend early', 'Memberi tahu tren berikutnya lebih awal'), offer: tx('I know what the next trend is. Want me to tell you?', 'Gue tahu tren berikutnya. Mau gue kasih tahu?'), done: tx('That\'s the next trend. Don\'t tell anyone I told you, okay?', 'Itu tren berikutnya. Jangan bilang siapa-siapa kalau dari gue, ya.'), got: tx('#{trend} · Day {day}', '#{trend} · Hari {day}') },
  paint: { name: tx('Painted shirt', 'Kaus lukis'), icon: 'style', does: tx('Gives you a shirt that fits the trend', 'Memberimu kaus yang cocok dengan tren'), offer: tx('I can paint a shirt for you that fits the trend. Want one?', 'Gue bisa lukis kaus buat lo yang cocok sama tren. Mau?'), done: tx('Your shirt\'s ready! Be careful, the paint is still wet.', 'Kaus lo udah jadi! Hati-hati, catnya masih basah.'), got: tx('{item} · in Style', '{item} · di Gaya') },
  raid: { name: tx('Stream raid', 'Raid live'), icon: 'live', does: tx('Sends extra viewers to your next livestream', 'Mengirim penonton tambahan ke live-mu berikutnya'), offer: tx('If you go live soon, I\'ll send my viewers to your stream.', 'Kalau lo live dalam waktu dekat, gue kirim penonton gue ke sana.'), done: tx('Just tell me when you go live. My viewers will be there.', 'Kabarin aja kalau lo mulai live. Penonton gue bakal datang.'), got: tx('Go live by Day {day}', 'Live paling lambat Hari {day}') },
  cover: { name: tx('Night cover', 'Jaga malam'), icon: 'night', does: tx('Moderates your comments tonight', 'Memoderasi komentarmu malam ini'), offer: tx('I can answer your comments tonight if you want a break.', 'Malam ini gue bisa balas komentar lo kalau lo mau istirahat.'), done: tx('Okay, I\'ll take care of the comments. Have a good night!', 'Oke, komentarnya gue yang urus. Selamat istirahat, ya!'), got: tx('Your Night slot is free', 'Slot Malammu bebas') },
  stall: { name: tx('Half a stall', 'Setengah lapak'), icon: 'shops', does: tx('Opens a pop-up stall in Specials', 'Membuka lapak pop-up di Spesial'), offer: tx('I have a table at the market, and you can use half of it.', 'Gue punya meja di pasar, dan lo boleh pakai setengahnya.'), done: tx('Half of the table is yours. Good luck with your sales!', 'Setengah mejanya buat lo. Semoga laris, ya!'), got: tx('Action › Special', 'Action › Spesial') },
  dance: { name: tx('Dance-off', 'Dance-off'), icon: 'sound', does: tx('Opens a small dance-off in Specials', 'Membuka dance-off kecil di Spesial'), offer: tx('I know a good street corner for a dance-off. Want to join?', 'Gue tahu tempat yang pas buat dance-off. Mau ikut?'), done: tx('Everything\'s ready. Don\'t forget to warm up first!', 'Semuanya udah siap. Jangan lupa pemanasan dulu, ya!'), got: tx('Action › Special', 'Action › Spesial') },
  runway: { name: tx('Runway spot', 'Slot runway'), icon: 'star', does: tx('Opens a small runway show in Specials', 'Membuka runway kecil di Spesial'), offer: tx('A small runway show needs one more model. Do you want to do it?', 'Ada runway kecil yang kurang satu model. Lo mau ikut?'), done: tx('You\'re in! Just walk normally, you\'ll be fine.', 'Lo udah terdaftar! Jalan biasa aja, pasti lancar.'), got: tx('Action › Special', 'Action › Spesial') },
  duel: { name: tx('Rematch', 'Tanding ulang'), icon: 'trophy', does: tx('Opens a Flaunt Duel against your rival', 'Membuka Duel Flaunt melawan rivalmu'), offer: tx('Let\'s have another duel, just you and me. Are you in?', 'Duel lagi, yuk, gue lawan lo. Mau?'), done: tx('The duel is open. Come when you\'re ready.', 'Duelnya udah dibuka. Datang aja kalau lo udah siap.'), got: tx('Action › Special', 'Action › Spesial') },
  pass: { name: tx('Landmark pass', 'Izin landmark'), icon: 'pin', does: tx('Lets you post from the landmark today without Heat', 'Kamu bisa posting dari landmark hari ini tanpa Heat'), offer: tx('I know the guard at the landmark. I can get you in today.', 'Gue kenal penjaga landmark. Hari ini gue bisa bantu lo masuk.'), done: tx('You can post there until tonight. I already asked the guard.', 'Lo bisa posting di sana sampai malam ini. Gue udah izin ke penjaganya.'), got: tx('Landmark open today', 'Landmark terbuka hari ini') },
  pep: { name: tx('One more post', 'Satu post lagi'), icon: 'muscle', does: tx('Your next post today reaches as many people as your first', 'Post-mu berikutnya hari ini menjangkau orang sebanyak post pertama'), offer: tx('You can still make one more good post today. Need some motivation?', 'Hari ini lo masih bisa bikin satu post bagus lagi. Mau gue semangatin?'), done: tx('You can do it! Go make another post!', 'Lo pasti bisa! Ayo bikin satu post lagi!'), got: tx('You can post again today at full reach', 'Kamu bisa posting lagi hari ini dengan jangkauan penuh') },
};

/** Where the favour's picture is set (public/places/). */
export const FAVOUR_SCENE: Record<FavourKind, string> = {
  tip: 'city-street', paint: 'thrift-shop', raid: 'electronics-store', cover: 'cafe', stall: 'night-market',
  dance: 'waterfront', runway: 'boutique', duel: 'rooftop', pass: 'landmark', pep: 'gym',
};

export const PERSON_FAVOUR: Record<string, FavourKind> = {
  theo: 'tip', felix: 'tip', hana: 'tip', min: 'tip',
  priya: 'paint', kiki: 'paint', noor: 'paint',
  nova: 'raid', dae: 'raid', raven: 'raid', ash: 'raid', 'rage-streamer': 'raid',
  brian: 'cover', beth: 'cover',
  june: 'stall', otto: 'stall', ivy: 'stall',
  rio: 'dance', sam: 'dance', bea: 'dance', cruz: 'dance',
  imani: 'runway', kofi: 'runway', lux: 'runway',
  sasha: 'duel', simon: 'duel', 'joke-thief': 'duel',
  'harsh-critic': 'pass', arjun: 'pass', wren: 'pass', sol: 'pass',
  lena: 'pep', marcus: 'pep', tori: 'pep', 'supplement-guru': 'pep',
};

export const OWN_LINES: Record<string, { offer: string; done: string }> = {
  theo: { offer: tx('My friends at the sneaker store told me the next trend. Want to know?', 'Teman gue di toko sneaker ngasih tahu tren berikutnya. Mau tahu?'), done: tx('That\'s the next trend. You can start preparing now.', 'Itu tren berikutnya. Lo bisa siap-siap dari sekarang.') },
  nova: { offer: tx('If you go live soon, I\'ll send all my viewers to you.', 'Kalau lo live dalam waktu dekat, gue kirim semua penonton gue ke sana.'), done: tx('Okay, they\'ll join your next livestream. Have fun!', 'Oke, mereka bakal datang ke live lo berikutnya. Have fun, ya!') },
  june: { offer: tx('I have some space at my market stall. Want to sell something there?', 'Lapakku di pasar masih ada tempat. Mau jualan di sana?'), done: tx('Half of the stall is yours. Tell me if you need help.', 'Setengah lapaknya buat kamu. Bilang aja kalau butuh bantuan, ya.') },
  rio: { offer: tx('I found a good place for a dance-off. Want to join?', 'Gue nemu tempat yang pas buat dance-off. Mau ikut?'), done: tx('It\'s all ready. Let\'s go have some fun!', 'Udah siap semua. Ayo kita seru-seruan!') },
  'harsh-critic': { offer: tx('I can get you into the landmark today if you want.', 'Gue bisa bantu lo masuk ke landmark hari ini kalau lo mau.'), done: tx('You can post there until tonight. I told the guard you\'re coming.', 'Lo bisa posting di sana sampai malam ini. Penjaganya udah gue kasih tahu.') },
  sasha: { offer: tx('I\'ve been practicing, and I want another duel with you. Are you in?', 'Aku udah latihan, dan aku mau duel lagi sama kamu. Mau?'), done: tx('The duel is open. Good luck, but I want to win this time.', 'Duelnya udah dibuka. Semoga sukses, tapi kali ini aku mau menang.') },
  brian: { offer: tx('I can answer your comments tonight, so you can take a break!', 'Malam ini aku bisa balas komentarmu, jadi kamu bisa istirahat!'), done: tx('I\'ll take care of your comments! Have a good night!', 'Komentarmu aku yang urus! Selamat istirahat, ya!') },
};

/** The morning after a night a friend covered. {name}, {n} = fans blocked by accident. */
export const COVER_REPORT = tx('{name} "moderated" your comments last night and blocked {n} fans by accident.', '{name} "memoderasi" komentarmu semalam dan tidak sengaja memblokir {n} fans.');
