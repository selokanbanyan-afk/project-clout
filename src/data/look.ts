// ─────────────────────────────────────────────────────────────
// CHARACTER LOOK OPTIONS for Style (GDD 7.1, 7.4; Bible chapter 3).
// The kit: two body types, five skin tones, twenty-two hairstyles,
// six expressions. Names here are placeholders. The real character
// is modular sprites on a skeletal rig; this wireframe only shows
// the choices. Whether looks can change after character creation
// is OPEN (SD 6.5). SAFE TO EXPERIMENT.
// ─────────────────────────────────────────────────────────────

export const BODY_TYPES = ['Body type A', 'Body type B'];
export const SKIN_TONES = ['Tone 1', 'Tone 2', 'Tone 3', 'Tone 4', 'Tone 5'];
export const HAIRSTYLES = Array.from({ length: 22 }, (_, i) => `Hair ${i + 1}`);
export const HAIR_COLOURS = Array.from({ length: 9 }, (_, i) => `Colour ${i + 1}`);
/** Six expressions; the docs name shocked, smug and delighted. The rest are placeholders. */
export const EXPRESSIONS = ['Neutral', 'Happy', 'Delighted', 'Shocked', 'Smug', 'Upset'];
/** Poses from the rig library, chosen in the post composer (SD 1.3). */
export const POSES = ['Stand', 'Wave', 'Hips', 'Phone', 'Sit'];

// Poses are cosmetic (SD 1.3, D-02): they change the post image, never the trend match.
