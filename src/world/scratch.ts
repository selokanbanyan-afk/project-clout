// ─────────────────────────────────────────────────────────────
// SCRATCH CANVASES (ADR-085): small off-screen canvases that hold one
// picture on its way to the screen.
//
// THE RULE: one canvas, one picture. Never draw a second picture into a
// scratch canvas in the same frame. iPhones (WebKit) may copy a canvas
// later than drawImage was called, so a shared canvas arrives with the
// LAST thing drawn in it: the Studio lost its room that way, because the
// room, its front layer and the camera all went through one canvas.
// ─────────────────────────────────────────────────────────────

/** A canvas for the pixels of one thing (a room's back layer, one character), kept and used again each frame. */
export class Scratch {
  /** `willReadFrequently` keeps it in ordinary memory, where the pixels are written: no trip to the graphics chip and back. */
  readonly canvas = document.createElement('canvas');
  private ctx = this.canvas.getContext('2d', { willReadFrequently: true })!;

  /** Puts a picture in it and gives the canvas, ready for drawImage. */
  put(img: ImageData): HTMLCanvasElement {
    if (this.canvas.width !== img.width) this.canvas.width = img.width;
    if (this.canvas.height !== img.height) this.canvas.height = img.height;
    this.ctx.putImageData(img, 0, 0);
    return this.canvas;
  }

  /** Gives the memory back now (iOS counts it until the canvas is collected). */
  free(): void { this.canvas.width = 0; }
}
