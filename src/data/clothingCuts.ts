// The one-pieces with a bib and straps, worn over a top: the rig's own two and the cuts added in
// character/moreCuts.ts. Its own file, so the data and the drawing both read one list.
export const BIB_CUTS = ['short_overalls', 'frayed_overalls', 'wide_overalls', 'cargo_overalls', 'cuffed_overalls', 'flared_overalls', 'pleated_pinafore', 'midi_pinafore', 'tiered_pinafore'] as const;
export const OVER_TOP: readonly string[] = ['overalls', 'pinafore', ...BIB_CUTS];
