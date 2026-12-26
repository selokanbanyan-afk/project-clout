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
  tip: { name: tx('Trend tip', 'Bocoran tren'), icon: 'trend', does: tx('The next trend, early', 'Tren berikutnya, lebih awal'), offer: tx('I hear things. Want to know what\'s next?', 'Gue denger-denger. Mau tahu habis ini apa?'), done: tx('You didn\'t hear it from me.', 'Bukan gue ya yang bilang.'), got: tx('#{trend} · Day {day}', '#{trend} · Hari {day}') },
  paint: { name: tx('Painted shirt', 'Kaus lukis'), icon: 'style', does: tx('A shirt that fits the trend', 'Kaus yang cocok sama tren'), offer: tx('Give me a shirt and ten minutes. I\'ll make it fit the trend.', 'Kasih gue kaus dan sepuluh menit. Gue bikin nyambung sama tren.'), done: tx('Still wet. Don\'t hug anyone.', 'Masih basah. Jangan peluk siapa-siapa dulu.'), got: tx('{item} · in Style', '{item} · di Gaya') },
  raid: { name: tx('Stream raid', 'Raid live'), icon: 'live', does: tx('Sends viewers to your livestream', 'Kirim penonton ke live-mu'), offer: tx('Go live. I\'ll send my whole chat over.', 'Live gih. Gue kirim satu chat ke sana.'), done: tx('They\'re loud. Good luck.', 'Mereka berisik. Semoga kuat.'), got: tx('Go live by Day {day}', 'Live sebelum Hari {day} habis') },
  cover: { name: tx('Night cover', 'Jaga malam'), icon: 'night', does: tx('Moderates tonight, badly', 'Moderasi malam ini, seadanya'), offer: tx('I\'ll watch your comments tonight. How hard can it be?', 'Malam ini gue yang jagain komentar lo. Emang susah?'), done: tx('Which button is block? Never mind. Found it.', 'Tombol blokir yang mana? Oh. Ketemu.'), got: tx('Your Night is free', 'Malammu bebas') },
  stall: { name: tx('Half a stall', 'Setengah lapak'), icon: 'shops', does: tx('Opens a pop-up stall', 'Membuka lapak dadakan'), offer: tx('I have half a table at the market. The good half.', 'Gue punya setengah meja di pasar. Setengah yang bagus.'), done: tx('Bring change. Nobody ever brings change.', 'Bawa uang receh. Nggak ada yang pernah bawa receh.'), got: tx('Action › Special', 'Action › Spesial') },
  dance: { name: tx('Dance-off', 'Dance-off'), icon: 'sound', does: tx('Opens a street dance-off', 'Membuka dance-off jalanan'), offer: tx('I know a corner, a speaker and some very bored people.', 'Gue tahu pojokan, ada speaker, dan orang-orang yang lagi bosen.'), done: tx('Stretch first. I didn\'t. Look at me.', 'Pemanasan dulu. Gue nggak. Lihat nih akibatnya.'), got: tx('Action › Special', 'Action › Spesial') },
  runway: { name: tx('Runway spot', 'Slot runway'), icon: 'star', does: tx('Opens a small runway show', 'Membuka runway kecil'), offer: tx('A model cancelled. You have legs. Think about it.', 'Ada model batal. Lo punya kaki. Pikirin.'), done: tx('Walk straight. Look bored. That\'s the job.', 'Jalan lurus. Muka bosen. Udah, itu kerjaannya.'), got: tx('Action › Special', 'Action › Spesial') },
  duel: { name: tx('Rematch', 'Tanding ulang'), icon: 'trophy', does: tx('Opens a Flaunt Duel', 'Membuka Flaunt Duel'), offer: tx('You and me. A duel. I\'ll even warn you first.', 'Lo sama gue. Duel. Kali ini gue kasih peringatan dulu.'), done: tx('This was the warning.', 'Ini peringatannya.'), got: tx('Action › Special', 'Action › Spesial') },
  pass: { name: tx('Landmark pass', 'Izin landmark'), icon: 'pin', does: tx('One landmark post, no Heat', 'Satu post di landmark, tanpa Heat'), offer: tx('I know the guard at the landmark. Well, the guard knows me.', 'Gue kenal satpam landmark. Eh, satpamnya yang kenal gue.'), done: tx('You have until tonight. Wave at the guard.', 'Waktu lo sampai malam ini. Dadah ke satpamnya.'), got: tx('Landmark open today', 'Landmark buka hari ini') },
  pep: { name: tx('Second wind', 'Tenaga kedua'), icon: 'muscle', does: tx('Your next post counts as the first', 'Post berikutnya dihitung yang pertama'), offer: tx('One post and you\'re done? No. Up. Shake it out.', 'Sekali post terus udahan? Nggak. Bangun. Gerakin badan.'), done: tx('There it is! Go again!', 'Nah gitu! Sekali lagi!'), got: tx('Post again today', 'Bisa post lagi hari ini') },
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
  theo: { offer: tx('The sneaker line knows everything a week early. Want it?', 'Antrean sneaker tahu semuanya seminggu lebih awal. Mau?'), done: tx('Act surprised when it drops.', 'Nanti pura-pura kaget ya pas keluar.') },
  nova: { offer: tx('My chat needs a walk. Go live and I\'ll send them over.', 'Chat gue butuh jalan-jalan. Live gih, gue kirim ke sana.'), done: tx('They bite. Mostly in capitals.', 'Mereka gigit. Seringnya pakai huruf kapital.') },
  june: { offer: tx('My market stall has room. It\'s mostly jam right now.', 'Lapakku di pasar masih muat. Sekarang isinya selai semua.'), done: tx('Your half is the half without wasps.', 'Bagianmu yang nggak ada tawonnya.') },
  rio: { offer: tx('I painted a dance floor. On a street. Want to test it?', 'Gue ngecat lantai dansa. Di jalan. Mau nyobain?'), done: tx('It\'s dry. I think. Dance fast.', 'Udah kering. Kayaknya. Jogetnya cepet aja.') },
  'harsh-critic': { offer: tx('The landmark is overrated. I can get you in. Two stars.', 'Landmark itu overrated. Gue bisa masukin lo. Dua bintang.'), done: tx('Be quick. The guard is one star.', 'Buruan. Satpamnya satu bintang.') },
  sasha: { offer: tx('Rematch. I practiced. I mean, I didn\'t. Shut up.', 'Tanding ulang. Gue udah latihan. Maksudnya, nggak. Diem.'), done: tx('Wear something nice to lose in.', 'Pakai baju bagus buat kalah.') },
  brian: { offer: tx('I\'ll do your comments tonight! I\'ve read a comment before.', 'Malam ini aku yang jaga komentarmu! Aku pernah baca komentar, kok.'), done: tx('I blocked someone! It was my mom. It\'s fine.', 'Aku berhasil blokir orang! Ternyata ibuku. Nggak apa-apa.') },
};

/** The morning after a night a friend covered. {name}, {n} = fans blocked by accident. */
export const COVER_REPORT = tx('{name} "moderated" last night. {n} fans got blocked by accident.', '{name} "moderasi" semalam. {n} fans nggak sengaja keblokir.');
