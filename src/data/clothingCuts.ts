// The one-pieces with a bib and straps, worn over a top: the rig's own two and the cuts added in
// character/moreCuts.ts. Its own file, so the data and the drawing both read one list.
export const BIB_CUTS = ['short_overalls', 'frayed_overalls', 'wide_overalls', 'cargo_overalls', 'cuffed_overalls', 'flared_overalls', 'pleated_pinafore', 'midi_pinafore', 'tiered_pinafore'] as const;
export const OVER_TOP: readonly string[] = ['overalls', 'pinafore', ...BIB_CUTS];

/** Vests worn over a top (ADR-114): the shapes are in character/moreCuts.ts. The rig has the first two as tops. */
export const VEST_CUTS = ['waistcoat', 'sweater_vest', 'cardigan_vest'] as const;
export type VestCut = (typeof VEST_CUTS)[number];
