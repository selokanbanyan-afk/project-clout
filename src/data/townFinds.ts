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
  { id: 'fitting-room', at: 'clothing', gives: 'fans', there: tx('A fan is waiting to take a photo with you', 'Ada fans yang menunggu mau berfoto denganmu'), got: tx('You took a photo with a fan. They posted it before you left.', 'Kamu berfoto dengan seorang fans. Belum sempat kamu pergi, fotonya sudah diunggah.') },
  { id: 'coat-pocket', at: 'clothing', gives: 'cash', there: tx('The store overcharged you and wants to pay you back', 'Tokonya pernah menagihmu kemahalan dan mau mengembalikan selisihnya'), got: tx('The clothing store paid back what it overcharged you.', 'Toko baju mengembalikan kelebihan bayarmu.') },
  { id: 'demo-day', at: 'equipment', gives: 'fans', there: tx('A camera demo that films every visitor', 'Ada demo kamera yang merekam semua pengunjung'), got: tx('You walked through the camera demo, and people looked you up.', 'Kamu lewat di depan demo kamera, lalu orang-orang mencari akunmu.') },
  { id: 'old-gear', at: 'equipment', gives: 'cash', there: tx('They buy old cables today', 'Hari ini tokonya membeli kabel bekas'), got: tx('You sold a bag of old cables. You never found out what they were for.', 'Kamu menjual sekantong kabel bekas. Sampai akhir pun kamu tidak tahu itu kabel apa.') },
  { id: 'sofa-test', at: 'furniture', gives: 'calm', there: tx('You can try the massage chair for free', 'Kursi pijatnya bisa dicoba gratis'), got: tx('You sat down in the massage chair and got up much calmer.', 'Kamu duduk di kursi pijat, dan bangun dengan jauh lebih tenang.') },
  { id: 'couch-coins', at: 'furniture', gives: 'tokens', there: tx('Someone left van tokens under a sofa', 'Ada token van yang tertinggal di bawah sofa'), got: tx('You looked under a sofa and found van tokens.', 'Kamu mengintip ke bawah sofa dan menemukan token van.') },
  { id: 'open-house', at: 'realestate', gives: 'calm', there: tx('Free snacks at an open house', 'Ada camilan gratis di open house'), got: tx('You ate free snacks in a kitchen with three sinks. You feel calmer.', 'Kamu makan camilan gratis di dapur dengan tiga wastafel. Kamu merasa lebih tenang.') },
  { id: 'flyers', at: 'realestate', gives: 'cash', there: tx('They pay for help with flyers', 'Ada yang butuh bantuan membagikan brosur, dan dibayar'), got: tx('You handed out flyers for ten minutes and got paid. One person read theirs.', 'Kamu membagikan brosur selama sepuluh menit dan dibayar. Yang membacanya cuma satu orang.') },
  { id: 'free-box', at: 'van', gives: 'box', there: tx('Yin and Yang give away one free box tonight', 'Malam ini Yin dan Yang membagikan satu kotak gratis'), got: tx('Yin and Yang gave you a free box. It\'s in your storage at the van.', 'Yin dan Yang memberimu kotak gratis. Kotaknya disimpan di gudangmu di van.') },
];
