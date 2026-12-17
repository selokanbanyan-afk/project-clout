// Types for the Neon Editorial rig (ct-rig.bundle.js, M12). The bundle is plain JavaScript that
// attaches itself as globalThis.CTRig (and module.exports under CommonJS). Only what the game uses.
export type NeonImage = { width: number; height: number; data: Uint8ClampedArray; slots?: (string | null)[] };
export type NeonCharacter = Record<string, unknown> & { pose?: string; expression?: string };
export type NeonSkeleton = unknown;
export type NeonStyle = { canvas: [number, number]; cx: number; ground: number };
export type NeonRenderOptions = {
  style: 'neon'; pose?: string; expression?: string; t?: number; blink?: boolean;
  turn?: 'look' | 'head'; dir?: 1 | -1; back?: boolean; skeleton?: NeonSkeleton;
};
export type CTRigApi = {
  render(c: NeonCharacter, o: NeonRenderOptions): NeonImage;
  renderSide(c: NeonCharacter, o: { dir: 1 | -1; phase: number; gait: number; expression?: string; blink?: boolean }): NeonImage;
  solve(style: NeonStyle, c: NeonCharacter, pose: string, t: number): NeonSkeleton;
  mix(a: NeonSkeleton, b: NeonSkeleton, k: number): NeonSkeleton;
  normalize2(c: Record<string, unknown>): NeonCharacter;
  styles: { neon: NeonStyle };
  stride: number;
  poses: Record<string, unknown>;
  expressions: string[] | Record<string, unknown>;
  catalog: Record<string, unknown>;
};
declare const CT: CTRigApi;
export default CT;
