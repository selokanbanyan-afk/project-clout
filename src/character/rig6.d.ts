// Minimal typings for rig6.js, enough for puppet6.ts to compile. The runtime itself is plain JavaScript.
export interface RigImage { width: number; height: number; data: Uint8ClampedArray; }
export interface RenderOptions { scale?: number; mode?: 'native' | 'auto' | 'rotsprite' | 'nearest'; view?: [number, number, number, number]; bg?: [number, number, number]; repair?: boolean; }
export class Rig {
  constructor(data: any);
  static fromData(data: any): Rig;
  static loadSync(rootDir: string): Rig;
  rig: any; assets: any; poses: Record<string, any>; face: any; props: any;
  resolvePose(pose: string | object): any;
  worldTransforms(pose: string | object): Record<string, number[]>;
  socketWorld(pose: string | object, name: string): [number, number];
  twoBoneIK(pose: string | object, chain: [string, string, string], target: [number, number], bend?: number): any;
  clipFrames(clip: any): number;
  clipFrame(clip: any, seconds: number): number;
  sampleClip(clip: any, seconds: number): { pose: any; expression: string | null };
  renderClipFrame(character: any, clip: any, frame: number, opts?: RenderOptions): RigImage;
  render(character: any, pose?: string | object, expression?: string, opts?: RenderOptions): RigImage;
}
export class ClipPlayer {
  constructor(rig: Rig, character: any, clip: any, opts?: RenderOptions);
  readonly frames: number;
  setCharacter(character: any): this;
  frame(index: number): RigImage;
  at(seconds: number): { index: number; changed: boolean; image: RigImage };
}
