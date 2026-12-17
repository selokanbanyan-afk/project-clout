// Types for the v0.6 converter (from-v06.js, M12): draws a Character v0.6 look with the Neon rig.
// It attaches itself as globalThis.CTFromV06; it never changes the look it reads.
import type { NeonCharacter } from './ct-rig.bundle';
export type ConvertNote = { what: string; id: string; grade: 'close' | 'stand-in' | 'none' | 'unknown'; why?: string };
export type CTFromV06Api = {
  convert(v06: unknown, o?: { pose?: string; expression?: string }): { character: NeonCharacter; pose?: string; expression?: string; notes: ConvertNote[] };
  MAP: { poses: Record<string, unknown>; expressions: Record<string, unknown>; pieces: Record<string, unknown> };
};
declare const FV: CTFromV06Api;
export default FV;
