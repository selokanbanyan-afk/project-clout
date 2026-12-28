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
  tip: { name: tx('Trend tip', 'Bocoran tren'), icon: 'trend', does: tx('Tells you the next trend early', 'Kasih tahu tren berikutnya lebih awal'), offer: tx('I know what the next trend is. Do you want me to tell you?', 'Gue tahu tren berikutnya apa. Mau gue kasih tahu?'), done: tx('That\'s the next trend. Please don\'t tell anyone I told you.', 'Itu tren berikutnya. Jangan bilang ke siapa-siapa ya kalau gue yang ngasih tahu.'), got: tx('#{trend} · Day {day}', '#{trend} · Hari {day}') },
  paint: { name: tx('Painted shirt', 'Kaus lukis'), icon: 'style', does: tx('Gives you a shirt that fits the trend', 'Kasih kamu kaus yang cocok sama tren'), offer: tx('I can paint a shirt for you that fits the trend. It takes ten minutes.', 'Gue bisa lukis kaus buat lo yang cocok sama tren. Sepuluh menit jadi.'), done: tx('Your shirt is ready, but the paint is still wet.', 'Kaus lo udah jadi, tapi catnya masih basah.'), got: tx('{item} · in Style', '{item} · di Gaya') },
  raid: { name: tx('Stream raid', 'Raid live'), icon: 'live', does: tx('Sends extra viewers to your next livestream', 'Kirim penonton tambahan ke live-mu berikutnya'), offer: tx('If you go live soon, I\'ll send my viewers to your stream.', 'Kalau lo live dalam waktu dekat, gue kirim penonton gue ke sana.'), done: tx('My viewers will join your next livestream.', 'Penonton gue bakal datang ke live lo berikutnya.'), got: tx('Go live by Day {day}', 'Live sebelum Hari {day} habis') },
  cover: { name: tx('Night cover', 'Jaga malam'), icon: 'night', does: tx('Moderates tonight for you, but blocks a few fans by mistake', 'Moderasi malam ini buat kamu, tapi salah blokir beberapa fans'), offer: tx('I can answer your comments tonight, so you can do something else.', 'Malam ini gue bisa balas komentar lo, jadi lo bisa ngapain aja.'), done: tx('I\'m on it, but I\'m still learning which button is which.', 'Gue mulai ya, tapi gue masih belajar tombol-tombolnya.'), got: tx('Your Night slot is free', 'Slot Malammu bebas') },
  stall: { name: tx('Half a stall', 'Setengah lapak'), icon: 'shops', does: tx('Opens a pop-up stall in Specials', 'Membuka lapak pop-up di Spesial'), offer: tx('I have a table at the market, and you can use half of it.', 'Gue punya meja di pasar, dan lo boleh pakai setengahnya.'), done: tx('Half the table is yours. Bring some change for the customers.', 'Setengah mejanya buat lo. Bawa uang receh buat kembalian ya.'), got: tx('Action › Special', 'Action › Spesial') },
  dance: { name: tx('Dance-off', 'Dance-off'), icon: 'sound', does: tx('Opens a small dance-off in Specials', 'Membuka dance-off kecil di Spesial'), offer: tx('I know a good street corner for a dance-off. Do you want to join?', 'Gue tahu tempat bagus di jalan buat dance-off. Mau ikut?'), done: tx('The dance-off is ready. Stretch before you start.', 'Dance-off-nya udah siap. Pemanasan dulu sebelum mulai.'), got: tx('Action › Special', 'Action › Spesial') },
  runway: { name: tx('Runway spot', 'Slot runway'), icon: 'star', does: tx('Opens a small runway show in Specials', 'Membuka runway kecil di Spesial'), offer: tx('A model canceled on a small runway show. Do you want to take their place?', 'Ada model yang batal di runway kecil. Mau gantiin nggak?'), done: tx('You\'re in the show. Walk straight and don\'t smile.', 'Lo masuk acaranya. Jalan lurus dan jangan senyum.'), got: tx('Action › Special', 'Action › Spesial') },
  duel: { name: tx('Rematch', 'Tanding ulang'), icon: 'trophy', does: tx('Opens a Flaunt Duel against your rival', 'Membuka Flaunt Duel lawan rivalmu'), offer: tx('I want another duel with you. Are you in?', 'Gue mau duel lagi sama lo. Mau nggak?'), done: tx('The duel is open now, so come when you\'re ready.', 'Duelnya udah dibuka, datang aja kalau udah siap.'), got: tx('Action › Special', 'Action › Spesial') },
  pass: { name: tx('Landmark pass', 'Izin landmark'), icon: 'pin', does: tx('Lets you post from the landmark today without Heat', 'Bisa posting dari landmark hari ini tanpa Heat'), offer: tx('I know the guard at the landmark, so I can get you in today.', 'Gue kenal satpam landmark, jadi hari ini gue bisa masukin lo.'), done: tx('You can post there until tonight without getting in trouble.', 'Lo bisa posting di sana sampai malam ini tanpa kena masalah.'), got: tx('Landmark open today', 'Landmark buka hari ini') },
  pep: { name: tx('Second wind', 'Tenaga kedua'), icon: 'muscle', does: tx('Your next post today reaches as many people as your first', 'Post-mu berikutnya hari ini menjangkau sebanyak post pertama'), offer: tx('You can make one more good post today. Do you want some energy for it?', 'Hari ini lo masih bisa bikin satu post bagus lagi. Mau gue bantu semangatin?'), done: tx('You\'re ready, so go make another post!', 'Lo udah siap, ayo bikin post lagi!'), got: tx('You can post again today at full reach', 'Bisa post lagi hari ini dengan jangkauan penuh') },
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
  theo: { offer: tx('People in the sneaker line know the next trend early. Want me to tell you?', 'Orang di antrean sneaker tahu tren berikutnya duluan. Mau gue kasih tahu?'), done: tx('That\'s the next trend. Try to look surprised when it starts.', 'Itu tren berikutnya. Pura-pura kaget aja pas mulai.') },
  nova: { offer: tx('If you go live soon, I\'ll send my whole chat to you.', 'Kalau lo live dalam waktu dekat, gue kirim semua penonton gue ke sana.'), done: tx('They\'ll join your next livestream. They type a lot in capitals.', 'Mereka bakal datang ke live lo berikutnya. Ngetiknya suka huruf besar semua.') },
  june: { offer: tx('My market stall has space. Do you want to sell something there?', 'Lapakku di pasar masih ada tempat. Mau jualan di sana?'), done: tx('Half the stall is yours. The jam brings wasps, so be careful.', 'Setengah lapaknya buat kamu. Selainya ngundang tawon, jadi hati-hati.') },
  rio: { offer: tx('I painted a dance floor on the street. Do you want to dance on it?', 'Gue ngecat lantai dansa di jalan. Mau joget di situ?'), done: tx('It\'s ready. The paint might still be wet, so watch your shoes.', 'Udah siap. Catnya mungkin masih basah, awas sepatu lo.') },
  'harsh-critic': { offer: tx('I can get you into the landmark today, even though I\'d only give it two stars.', 'Gue bisa masukin lo ke landmark hari ini, walau menurut gue cuma bintang dua.'), done: tx('You can post there until tonight. I told the guard you\'re coming.', 'Lo bisa posting di sana sampai malam ini. Satpamnya udah gue kasih tahu.') },
  sasha: { offer: tx('I\'ve been practicing, and I want another duel with you. Are you in?', 'Gue udah latihan, dan gue mau duel lagi sama lo. Mau nggak?'), done: tx('The duel is open. Wear something nice, because I plan to win.', 'Duelnya udah dibuka. Pakai baju bagus ya, soalnya gue mau menang.') },
  brian: { offer: tx('I can answer your comments tonight, so you can do something else!', 'Malam ini aku bisa balas komentarmu, jadi kamu bisa ngapain aja!'), done: tx('I\'ll take care of it! I\'ve already blocked my mom by mistake, sorry.', 'Aku yang urus! Tadi aku nggak sengaja blokir ibuku, maaf ya.') },
};

/** The morning after a night a friend covered. {name}, {n} = fans blocked by accident. */
export const COVER_REPORT = tx('{name} "moderated" your comments last night and blocked {n} fans by accident.', '{name} "moderasi" komentarmu semalam dan nggak sengaja blokir {n} fans.');
