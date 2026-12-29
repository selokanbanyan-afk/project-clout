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
    { name: tx('Store takeover', 'Jaga toko seharian'), description: tx('You stock the shelves, fans fill the aisles.', 'Kamu mengisi rak, fans mengisi lorongnya.'), scene: 'shopping-mall' },
    { name: tx('Flagship opening', 'Peresmian toko utama'), description: tx('You cut the ribbon. Then you still do the shelves.', 'Kamu menggunting pita. Setelah itu tetap mengisi rak.'), scene: 'stores' },
  ],
  'waiting-tables': [
    { name: tx('Guest waiter night', 'Semalam jadi pelayan'), description: tx('Same tray, better tips, more selfies.', 'Nampan yang sama, tip lebih besar, selfie lebih banyak.'), scene: 'cafe-terrace' },
    { name: tx('Gala dinner host', 'Host gala dinner'), description: tx('Black tie. You carry one plate per table, very slowly.', 'Pakaian resmi. Satu piring per meja, dibawa pelan sekali.'), scene: 'hotel-lobby' },
  ],
  factory: [
    { name: tx('Merch quality check', 'Cek kualitas merch'), description: tx('A long day approving things with your face on them.', 'Seharian menyetujui barang bergambar wajahmu.'), scene: 'office' },
    { name: tx('Product line launch', 'Peluncuran produk'), description: tx('Your name is on every box, so you check every box yourself.', 'Namamu ada di setiap kotak, jadi setiap kotak kamu periksa sendiri.'), scene: 'office' },
  ],
  'boutique-shift': [
    { name: tx('Styling session', 'Sesi styling'), description: tx('Clients book you, not the store.', 'Klien datang karena kamu, bukan karena tokonya.'), scene: 'boutique' },
    { name: tx('Private styling', 'Styling pribadi'), description: tx('One client, eleven racks, no photos allowed.', 'Satu klien, sebelas rak baju, dilarang foto.'), scene: 'shopping-mall' },
  ],
  'charity-drive': [
    { name: tx('Charity drive host', 'Pembawa acara amal'), description: tx('Beloved only. You bring the crowd, and still stack the boxes.', 'Khusus Beloved. Orang-orang datang karena kamu, dan kamu tetap menumpuk kardus.'), scene: 'city-park' },
    { name: tx('Charity gala host', 'Pembawa acara gala amal'), description: tx('Beloved only. The boxes are nicer here.', 'Khusus Beloved. Kardus di sini lebih bagus.'), scene: 'hotel-lobby' },
  ],
  'flyer-promo': [
    { name: tx('Sketchy app launch', 'Peluncuran aplikasi mencurigakan'), description: tx('Controversial or worse. The app is still "totally legit".', 'Controversial atau lebih buruk. Aplikasinya masih "resmi kok, sumpah".'), scene: 'night-market' },
    { name: tx('Shady brand launch', 'Peluncuran brand abal-abal'), description: tx('Controversial or worse. The contract is one page, and it\'s blank.', 'Controversial atau lebih buruk. Kontraknya cuma selembar, dan kosong.'), scene: 'rooftop' },
  ],
  'open-mic': [
    { name: tx('Comedy club set', 'Tampil di klub komedi'), description: tx('Your name is on the poster, spelled nearly right.', 'Namamu ada di poster, ejaannya hampir benar.'), scene: 'rooftop' },
    { name: tx('Theater special', 'Special di teater'), description: tx('One mic, one stool, two thousand seats.', 'Satu mic, satu bangku, dua ribu kursi.'), scene: 'cinema' },
  ],
  'internet-cafe': [
    { name: tx('Gaming café host', 'Host kafe gaming'), description: tx('Regulars want a photo. The PCs still freeze.', 'Pelanggan tetap minta foto. PC-nya masih sering macet.'), scene: 'electronics-store' },
    { name: tx('Tournament host', 'Host turnamen'), description: tx('The big stage. The PCs freeze here too.', 'Panggungnya besar. PC-nya macet juga.'), scene: 'shopping-mall' },
  ],
  'street-food-stall': [
    { name: tx('Food truck takeover', 'Pegang food truck sehari'), description: tx('Your menu for a day, and a line around the block.', 'Sehari menjual menumu sendiri, antreannya sampai ujung jalan.'), scene: 'waterfront' },
    { name: tx('Food festival headliner', 'Bintang festival kuliner'), description: tx('They say it\'s for the food. Half of them haven\'t ordered.', 'Katanya datang demi makanan, tapi separuhnya belum pesan.'), scene: 'city-park' },
  ],
  'gym-front-desk': [
    { name: tx('Guest trainer day', 'Sehari jadi pelatih tamu'), description: tx('You lead the class and wipe the machines.', 'Kamu memimpin kelas dan mengelap alatnya.'), scene: 'gym' },
    { name: tx('Celebrity boot camp', 'Boot camp selebriti'), description: tx('Sold out. Everyone is filming, nobody is running.', 'Tiket habis. Semua orang merekam, tidak ada yang berlari.'), scene: 'beach' },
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
