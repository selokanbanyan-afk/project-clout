// ─────────────────────────────────────────────────────────────
// JOB GRADES (v0.9, ADR-082): the everyday jobs grow up with you.
//
// A shift in the corner shop makes no sense, and no money, once you
// are famous. So each everyday job has two bigger versions of the
// same work, with the same mini-game: one from Rising, one from
// Celebrity. The job's id never changes (events, goals and the mini-
// game keep working); only its name, line, place and pay do.
// Pay: config/economyConfig.ts JOB_PAY_BY_TIER and JOB_PAY_FLOOR.
// Jobs that already pay by audience (shoots, festival, casino) are
// not here.
//
// SAFE TO EDIT: names, lines, and places (public/places/<id>.webp).
// ─────────────────────────────────────────────────────────────

import { tx } from '../text/language';
import type { TierName } from '../config/gameConfig';
import { JOBS } from './actions';
import { JOB_SCENE } from './sceneMap';

export type JobGrade = { name: string; description: string; scene: string };

/** [from Rising, from Celebrity] */
export const JOB_GRADES: Record<string, [JobGrade, JobGrade]> = {
  'convenience-store': [
    { name: tx('Store takeover', 'Jaga toko seharian'), description: tx('You work at the store for a day while fans visit.', 'Kamu menjaga toko seharian sambil menyambut fans.'), scene: 'shopping-mall' },
    { name: tx('Flagship opening', 'Peresmian toko utama'), description: tx('You open a new store, then help fill the shelves.', 'Kamu meresmikan toko baru, lalu ikut mengisi rak.'), scene: 'stores' },
  ],
  'waiting-tables': [
    { name: tx('Guest waiter night', 'Semalam jadi pelayan'), description: tx('You serve tables, and guests want selfies with you.', 'Kamu melayani tamu, dan mereka minta selfie denganmu.'), scene: 'cafe-terrace' },
    { name: tx('Gala dinner host', 'Host gala dinner'), description: tx('You host a formal dinner and serve the guests.', 'Kamu memandu makan malam resmi dan melayani tamunya.'), scene: 'hotel-lobby' },
  ],
  factory: [
    { name: tx('Merch quality check', 'Cek kualitas merch'), description: tx('You check the quality of merch with your face on it.', 'Kamu memeriksa kualitas merch bergambar wajahmu.'), scene: 'office' },
    { name: tx('Product line launch', 'Peluncuran produk'), description: tx('You check the boxes for a product with your name on it.', 'Kamu memeriksa kotak produk yang memakai namamu.'), scene: 'office' },
  ],
  'boutique-shift': [
    { name: tx('Styling session', 'Sesi styling'), description: tx('You pick outfits for clients who booked you.', 'Kamu memilihkan outfit untuk klien yang memesanmu.'), scene: 'boutique' },
    { name: tx('Private styling', 'Styling pribadi'), description: tx('You pick outfits for one important client.', 'Kamu memilihkan outfit untuk satu klien penting.'), scene: 'shopping-mall' },
  ],
  'charity-drive': [
    { name: tx('Charity drive host', 'Host acara amal'), description: tx('Beloved only. You host a charity drive and pack boxes.', 'Khusus Beloved. Kamu memandu acara amal dan mengemas kardus.'), scene: 'city-park' },
    { name: tx('Charity gala host', 'Host gala amal'), description: tx('Beloved only. You host a big charity night.', 'Khusus Beloved. Kamu memandu malam amal yang besar.'), scene: 'hotel-lobby' },
  ],
  'flyer-promo': [
    { name: tx('Sketchy app launch', 'Peluncuran aplikasi mencurigakan'), description: tx('Controversial or worse. You promote the launch of a shady app.', 'Controversial atau lebih buruk. Kamu mempromosikan peluncuran aplikasi mencurigakan.'), scene: 'night-market' },
    { name: tx('Shady brand launch', 'Peluncuran brand abal-abal'), description: tx('Controversial or worse. You promote the launch of a shady brand.', 'Controversial atau lebih buruk. Kamu mempromosikan peluncuran brand mencurigakan.'), scene: 'rooftop' },
  ],
  'open-mic': [
    { name: tx('Comedy club set', 'Tampil di klub komedi'), description: tx('You tell jokes at a comedy club.', 'Kamu melawak di klub komedi.'), scene: 'rooftop' },
    { name: tx('Theater special', 'Special di teater'), description: tx('You do a comedy show for two thousand people.', 'Kamu tampil melawak di depan dua ribu orang.'), scene: 'cinema' },
  ],
  'internet-cafe': [
    { name: tx('Gaming café host', 'Host kafe gaming'), description: tx('You host at a gaming café and fix the PCs.', 'Kamu memandu acara di kafe gaming dan memperbaiki PC-nya.'), scene: 'electronics-store' },
    { name: tx('Tournament host', 'Host turnamen'), description: tx('You host a big gaming tournament and fix the PCs.', 'Kamu memandu turnamen gaming besar dan memperbaiki PC-nya.'), scene: 'shopping-mall' },
  ],
  'street-food-stall': [
    { name: tx('Food truck takeover', 'Pegang food truck sehari'), description: tx('You sell your own menu from a food truck for a day.', 'Kamu menjual menumu sendiri di food truck selama sehari.'), scene: 'waterfront' },
    { name: tx('Food festival headliner', 'Bintang festival kuliner'), description: tx('You cook for the crowd at a food festival.', 'Kamu memasak untuk pengunjung festival kuliner.'), scene: 'city-park' },
  ],
  'gym-front-desk': [
    { name: tx('Guest trainer day', 'Sehari jadi pelatih tamu'), description: tx('You lead a gym class and clean the machines.', 'Kamu memimpin kelas gym dan membersihkan alatnya.'), scene: 'gym' },
    { name: tx('Celebrity boot camp', 'Boot camp selebriti'), description: tx('You lead a big, sold-out workout class.', 'Kamu memimpin kelas olahraga besar yang tiketnya habis.'), scene: 'beach' },
  ],
};

const STEP: Record<TierName, 0 | 1 | 2> = { Nobody: 0, Micro: 0, Rising: 1, Influencer: 1, Celebrity: 2, Icon: 2 };

/** An everyday job's bigger version at this tier; undefined while it is still the plain job. */
export function jobGrade(id: string, tier: TierName): JobGrade | undefined {
  const step = STEP[tier];
  return step ? JOB_GRADES[id]?.[step - 1] : undefined;
}

/** What a job is called at this tier. Any other action keeps the name it is given. */
export function jobTitle(id: string, tier: TierName, plain = JOBS.find((j) => j.id === id)?.name ?? id): string {
  return jobGrade(id, tier)?.name ?? plain;
}

/** Where a job happens at this tier (a place id), for its picture and its mini-game. */
export function jobPlace(id: string, tier: TierName): string | undefined {
  return jobGrade(id, tier)?.scene ?? JOB_SCENE[id];
}
