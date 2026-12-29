// ─────────────────────────────────────────────────────────────
// AD CONTRACTS (v0.9, ADR-104): from 1K followers, one slot in
// Action → Special signs a sponsor. For the next days every post of
// your own pays extra. When it runs out, sign the same or another one.
//
// Three kinds of sponsor, so there is something to choose:
//   steady   the same money for every post
//   reach    little for a normal post, a lot for a Popular or Viral one
//   loud     the most money, but every ad brings a few haters
// The numbers are in config/economyConfig.ts (AD_CONTRACT).
// SAFE TO EDIT: names and texts, both languages. Fictional names only.
// ─────────────────────────────────────────────────────────────

import type { IconName } from '../components/Icon';
import { tx } from '../text/language';

export type AdContractId = 'steady' | 'reach' | 'loud';
export type AdContractDef = { id: AdContractId; brand: string; icon: IconName; what: string; good: string };

export const AD_CONTRACTS: AdContractDef[] = [
  { id: 'steady', brand: 'Plainly Oats', icon: 'money', what: tx('Pays the same for every post.', 'Bayarannya sama untuk setiap post.'), good: tx('Good if you post every day', 'Cocok kalau kamu posting setiap hari') },
  { id: 'reach', brand: 'Zoomie Energy', icon: 'viral', what: tx('Pays little for a normal post and a lot when a post goes Popular or Viral.', 'Bayarannya kecil untuk post biasa, tapi besar kalau post menjadi Popular atau Viral.'), good: tx('Good if your posts often do well', 'Cocok kalau post-mu sering ramai') },
  { id: 'loud', brand: 'BetterBelly Tea', icon: 'hater', what: tx('Pays the most, but people don\'t like this ad: every post also brings a few haters.', 'Bayarannya paling besar, tapi iklannya tidak disukai: setiap post juga menambah beberapa haters.'), good: tx('Good if you need money fast', 'Cocok kalau kamu butuh uang cepat') },
];

export const findAdContract = (id: string | undefined): AdContractDef | undefined => AD_CONTRACTS.find((c) => c.id === id);
