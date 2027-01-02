// ─────────────────────────────────────────────────────────────
// PETS (SD 7.5, ADR-122). They come only from the Yin and Yang Van
// (lead, Jan 2): its boxes, or tokens in its Collection. Extras beyond a
// home's pet places wait at Pet daycare. Food is a weekly cost
// (placeholder amounts). SAFE TO EXPERIMENT.
//
// v0.8 (M13-2, preview 12): the 21 pets the rig draws (CTRig.renderPet),
// in its four rarity tiers. The species and tiers are generated from the
// rig (data/homeSlots.ts ENGINE_PETS); the numbers below are PLACEHOLDERS.
// The older five keep their ids; the old "exotic" became the axolotl
// (save v12).
// ─────────────────────────────────────────────────────────────

import { tx } from '../text/language';
import { itemName } from '../text/items';
import { term } from '../text/terms';
import type { IconName } from '../components/Icon';
import { ENGINE_PETS } from './homeSlots';

export type PetTier = 'common' | 'rare' | 'epic' | 'legendary';

export type PetDef = {
  id: string;
  name: string;
  tier: PetTier;
  weeklyFood: number;
  temper: PetTemperId;
};

/** By rarity: the weekly food. PLACEHOLDERS. */
export const PET_TIER_RULES: Record<PetTier, { weeklyFood: number; label: string }> = {
  common: { weeklyFood: 6, label: term('Common') },
  rare: { weeklyFood: 12, label: term('Rare') },
  epic: { weeklyFood: 25, label: term('Epic') },
  legendary: { weeklyFood: 40, label: term('Legendary') },
};

// ── Personalities (ADR-122) ──

export type PetWay = 'play' | 'trick' | 'cuddle';
/** The three ways to spend time together. */
export const PET_WAYS: Record<PetWay, { name: string; icon: IconName }> = {
  play: { name: tx('Play', 'Bermain'), icon: 'play' },
  trick: { name: tx('Teach a trick', 'Ajari trik'), icon: 'star' },
  cuddle: { name: tx('Relax together', 'Bersantai bersama'), icon: 'sofa' },
};

export type PetTemperId = 'Playful' | 'Sweet' | 'Loud' | 'Friendly' | 'Calm' | 'Sneaky';
/**
 * One thing each personality makes likelier while the pet lives with you (game/pets.ts petPerk).
 * `loves` and `hates`: the player finds out by trying.
 */
export const PET_TEMPERS: Record<PetTemperId, { name: string; icon: IconName; line: string; perk: string; loves: PetWay; hates: PetWay }> = {
  Playful: { name: tx('Playful', 'Lincah'), icon: 'outdoors', line: tx('Always wants to run around.', 'Selalu ingin berlarian.'), perk: tx('Outdoor posts go Popular more often', 'Post di luar ruangan lebih sering jadi Popular'), loves: 'play', hates: 'cuddle' },
  Sweet: { name: tx('Sweet', 'Manis'), icon: 'sweet', line: tx('Wants to be close to you all day.', 'Selalu ingin dekat denganmu.'), perk: tx('Wholesome posts go Popular more often', 'Post Wholesome lebih sering jadi Popular'), loves: 'cuddle', hates: 'trick' },
  Loud: { name: tx('Loud', 'Berisik'), icon: 'sound', line: tx('Makes noise and loves attention.', 'Suka ribut dan suka diperhatikan.'), perk: tx('Videos and livestreams go Popular more often', 'Video dan livestream lebih sering jadi Popular'), loves: 'trick', hates: 'cuddle' },
  Friendly: { name: tx('Friendly', 'Ramah'), icon: 'duo', line: tx('Likes everyone who visits.', 'Suka semua orang yang datang.'), perk: tx('People say yes to hangouts more often', 'Orang lebih sering mau diajak nongkrong'), loves: 'play', hates: 'trick' },
  Calm: { name: tx('Calm', 'Tenang'), icon: 'chill', line: tx('Slow, quiet and never in a hurry.', 'Pelan, tenang, dan tidak pernah buru-buru.'), perk: tx('Fewer of your events are about trouble', 'Event tentang masalah lebih jarang muncul'), loves: 'cuddle', hates: 'play' },
  Sneaky: { name: tx('Sneaky', 'Usil'), icon: 'night', line: tx('Quiet all day, makes trouble at night.', 'Diam di siang hari, usil di malam hari.'), perk: tx('Night posts do well more often', 'Post malam lebih sering berhasil'), loves: 'trick', hates: 'play' },
};

const TEMPER_OF: Record<string, PetTemperId> = {
  dog: 'Playful', duck: 'Playful', penguin: 'Playful', redpanda: 'Playful', pixeldragon: 'Playful',
  bunny: 'Sweet', hamster: 'Sweet', axolotl: 'Sweet', minipig: 'Sweet',
  parrot: 'Loud', frog: 'Loud', drake: 'Loud', phoenix: 'Loud',
  corgi: 'Friendly', alpaca: 'Friendly', robotdog: 'Friendly', kitsune: 'Friendly',
  capybara: 'Calm', turtle: 'Calm', hedgehog: 'Calm', meowl: 'Calm',
  cat: 'Sneaky', raccoon: 'Sneaky', octopus: 'Sneaky', aliencat: 'Sneaky',
};

/** What each friendship level is called. */
export const PET_LEVEL_NAMES = [tx('New', 'Baru'), tx('Friendly', 'Akrab'), tx('Close', 'Dekat'), tx('Best friends', 'Sahabat')];

/**
 * v0.8 (shops package, Dec 19): four pets the Yin and Yang Van brings, drawn by character/neon/ct-shop-art.js
 * (loaded after the rig). Names and rarities are the art's own.
 */
export const VAN_PETS: [string, string, string][] = [['minipig', 'Mini pig', 'epic'], ['pixeldragon', 'Pixel dragon', 'legendary'], ['robotdog', 'Robot dog', 'legendary'], ['aliencat', 'Alien cat', 'legendary']];

export const PETS: PetDef[] = [...ENGINE_PETS, ...VAN_PETS].map(([id, name, tier]) => {
  const t = (tier in PET_TIER_RULES ? tier : 'common') as PetTier;
  return { id, name: itemName(name), tier: t, temper: TEMPER_OF[id] ?? 'Calm', weeklyFood: PET_TIER_RULES[t].weeklyFood };
});

export function findPet(id: string): PetDef | undefined {
  return PETS.find((p) => p.id === id);
}

/** Captions for a photo of the pet. */
const PET_CAPTIONS = [
  tx('{pet} said no photos. i said one', '{pet} nggak mau difoto. aku bilang sekali aja'),
  tx('this is {pet}. that\'s the whole post', 'ini {pet}. udah, itu aja'),
  tx('{pet} does nothing all day and i respect it', '{pet} seharian nggak ngapa-ngapain dan aku salut'),
  tx('everyone say hi to {pet}', 'semuanya, sapa {pet} dong'),
  tx('{pet} was in my spot, so now it\'s {pet}\'s spot', '{pet} di tempat dudukku, jadi sekarang itu tempat {pet}'),
  tx('my better side is {pet}', 'sisi terbaikku itu {pet}'),
  tx('{pet} runs this house', 'bos di rumah ini {pet}'),
];
export const petCaption = (name: string, day: number): string => PET_CAPTIONS[day % PET_CAPTIONS.length].split('{pet}').join(name);

/** What happened, by how much the pet liked it. */
export const PET_REPLIES: Record<PetWay, Record<'fine' | 'hated', string>> = {
  play: {
    fine: tx('{pet} plays with you for a while, then finds something more interesting.', '{pet} bermain sebentar denganmu, lalu menemukan hal yang lebih menarik.'),
    hated: tx('{pet} watches you play alone. This isn\'t {pet}\'s favorite.', '{pet} menontonmu bermain sendiri. Ini bukan kesukaan {pet}.'),
  },
  trick: {
    fine: tx('{pet} gets it right once. You clap for a long time.', '{pet} berhasil sekali. Kamu bertepuk tangan lama sekali.'),
    hated: tx('{pet} watches you show the trick three times, then leaves. This isn\'t {pet}\'s favorite.', '{pet} melihatmu mencontohkan triknya tiga kali, lalu pergi. Ini bukan kesukaan {pet}.'),
  },
  cuddle: {
    fine: tx('You rest together and do nothing. It feels good.', 'Kalian beristirahat dan tidak melakukan apa-apa. Rasanya enak.'),
    hated: tx('{pet} sits still for one minute, then runs away. This isn\'t {pet}\'s favorite.', '{pet} diam satu menit, lalu kabur. Ini bukan kesukaan {pet}.'),
  },
};

/** What a pet with its own account writes under its photo. */
const PET_COMMENTS = [tx('that\'s me', 'itu aku'), tx('where is my snack', 'camilanku mana'), tx('i look better than you here', 'di sini aku lebih keren dari kamu'), tx('please ask me before posting', 'lain kali izin dulu ya'), tx('hi everyone', 'halo semuanya')];
export const petComment = (day: number): string => PET_COMMENTS[day % PET_COMMENTS.length];

/** Its favorite, by personality: another line each time. */
export const PET_LOVES: Record<PetTemperId, string[]> = {
  Playful: [
    tx('{pet} loves this! You run in circles until you both need to sit down.', '{pet} suka sekali! Kalian berputar-putar sampai sama-sama kecapekan.'),
    tx('{pet} hides your shoe and waits for you to look for it.', '{pet} menyembunyikan sepatumu dan menunggu kamu mencarinya.'),
    tx('You say "last round" five times. {pet} doesn\'t believe you.', 'Kamu bilang "ini yang terakhir" lima kali. {pet} tidak percaya.'),
  ],
  Sweet: [
    tx('{pet} loves this! {pet} falls asleep next to you.', '{pet} suka sekali! {pet} tertidur di sebelahmu.'),
    tx('You watch a movie together. {pet} moves closer every ten minutes.', 'Kalian menonton film. Tiap sepuluh menit, {pet} makin mendekat.'),
    tx('You tell {pet} about your day. {pet} listens to all of it.', 'Kamu bercerita soal harimu. {pet} mendengarkan semuanya.'),
  ],
  Loud: [
    tx('{pet} loves this! {pet} gets it right and makes sure everyone hears it.', '{pet} suka sekali! {pet} berhasil dan memastikan semua orang mendengarnya.'),
    tx('You clap once. {pet} does the trick nine more times.', 'Kamu bertepuk tangan sekali. {pet} mengulang triknya sembilan kali lagi.'),
    tx('{pet} makes a new sound today. It\'s very loud, and {pet} is very proud.', 'Hari ini {pet} punya suara baru. Kencang sekali, dan {pet} bangga sekali.'),
  ],
  Friendly: [
    tx('{pet} loves this! Two neighbors come over to join you.', '{pet} suka sekali! Dua tetangga datang untuk ikut bermain.'),
    tx('{pet} brings you a toy, then another one, so nobody is left out.', '{pet} membawakanmu mainan, lalu satu lagi, supaya semua kebagian.'),
    tx('{pet} lets you win. You both know it.', '{pet} membiarkanmu menang. Kalian sama-sama tahu itu.'),
  ],
  Calm: [
    tx('{pet} loves this! You do nothing together for an hour.', '{pet} suka sekali! Kalian tidak melakukan apa-apa selama sejam.'),
    tx('You sit by the window with {pet} and forget your phone.', 'Kamu duduk di dekat jendela bersama {pet} dan lupa pada HP-mu.'),
    tx('{pet} breathes slowly. After a while, you do too.', '{pet} bernapas pelan. Lama-lama, kamu juga.'),
  ],
  Sneaky: [
    tx('{pet} loves this! {pet} learns to open a drawer. Maybe that was a mistake.', '{pet} suka sekali! {pet} jadi bisa membuka laci. Mungkin itu kesalahan.'),
    tx('{pet} does the trick perfectly, but only when you look away.', '{pet} melakukan triknya dengan sempurna, tapi hanya saat kamu tidak melihat.'),
    tx('You teach {pet} a trick. Then you can\'t find your keys.', 'Kamu mengajari {pet} trik baru. Setelah itu, kuncimu hilang.'),
  ],
};
