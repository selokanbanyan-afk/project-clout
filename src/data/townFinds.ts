// ─────────────────────────────────────────────────────────────
// TOWN FINDS (v0.9, ADR-104): a reason to look at the Map. On most days
// something small is waiting at one of the shops, only that day. Going
// there gives it to the player at once; it uses no slot, and missing one
// costs nothing (never a checklist, never a streak).
//
//   at      the shop
//   gives   cash (by tier), tokens, fans (a small ▲), calm (Heat down) or box (a free Trunk box, only at Night)
//   there   what the Studio and the Map say: why to go
//   got     what happened when the player came
// Numbers: config/economyConfig.ts (TOWN_FINDS). Rules: game/townFinds.ts.
// SAFE TO EDIT: the words, both languages.
// ─────────────────────────────────────────────────────────────

import { tx } from '../text/language';

export type TownFind = { id: string; at: 'furniture' | 'equipment' | 'van' | 'clothing' | 'realestate'; gives: 'cash' | 'tokens' | 'fans' | 'calm' | 'box'; there: string; got: string };

export const TOWN_FINDS_LIST: TownFind[] = [
  { id: 'fitting-room', at: 'clothing', gives: 'fans', there: tx('A fan is waiting to take a photo with you', 'Ada fans yang nunggu mau foto bareng'), got: tx('You took a photo with a fan, and they posted it.', 'Kamu foto bareng fans, dan fotonya dia posting.') },
  { id: 'coat-pocket', at: 'clothing', gives: 'cash', there: tx('The store overcharged you and wants to pay you back', 'Tokonya salah harga dan mau mengembalikan uangmu'), got: tx('The clothing store paid back what it overcharged you.', 'Toko baju mengembalikan uangmu karena salah harga.') },
  { id: 'demo-day', at: 'equipment', gives: 'fans', there: tx('A camera demo, and visitors get filmed', 'Ada demo kamera, pengunjung ikut direkam'), got: tx('You joined the camera demo and people looked you up.', 'Kamu ikut demo kameranya dan orang-orang mencari akunmu.') },
  { id: 'old-gear', at: 'equipment', gives: 'cash', there: tx('They buy old cables today', 'Hari ini mereka beli kabel bekas'), got: tx('You sold a bag of old cables.', 'Kamu jual sekantong kabel bekas.') },
  { id: 'sofa-test', at: 'furniture', gives: 'calm', there: tx('You can try the massage chair for free', 'Kursi pijatnya boleh dicoba gratis'), got: tx('You sat in the massage chair and feel much calmer.', 'Kamu duduk di kursi pijat dan jadi jauh lebih tenang.') },
  { id: 'couch-coins', at: 'furniture', gives: 'tokens', there: tx('Someone left van tokens under a sofa', 'Ada token van yang ketinggalan di bawah sofa'), got: tx('You found van tokens under a sofa.', 'Kamu nemu token van di bawah sofa.') },
  { id: 'open-house', at: 'realestate', gives: 'calm', there: tx('Free snacks at an open house', 'Ada camilan gratis di open house'), got: tx('You ate free snacks in a very big kitchen and feel calmer.', 'Kamu makan camilan gratis di dapur yang besar banget dan jadi lebih tenang.') },
  { id: 'flyers', at: 'realestate', gives: 'cash', there: tx('They pay for help with flyers', 'Ada bayaran kalau kamu bantu bagi brosur'), got: tx('You handed out flyers for ten minutes and got paid.', 'Kamu bagi brosur sepuluh menit dan dibayar.') },
  { id: 'free-box', at: 'van', gives: 'box', there: tx('Yin and Yang give away one free box tonight', 'Malam ini Yin dan Yang bagi satu kotak gratis'), got: tx('Yin and Yang gave you a free box. It\'s in your storage at the van.', 'Yin dan Yang kasih kamu kotak gratis. Ada di gudangmu di van.') },
];
