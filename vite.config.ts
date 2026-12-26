import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

// ── The picture pack (v0.9, ADR-099) ──
// The shops and places are about 870 small pictures. Asking for them one by one takes a phone very long, so
// the game's loading screen downloads them as ONE file, packs/pictures.bin, made here from public/ every time
// the game is built (and on the fly by `npm run dev`). Nothing to update by hand: add a picture to public/shops
// or public/places and it is in the pack. src/utils/picturePack.ts opens it.
//
// The file: 4 bytes (how long the list is), the list as JSON ([address, bytes] in order), then the pictures.
const PACKED = ['shops', 'places'];
const PACK = 'packs/pictures.bin';

function packPictures(): Buffer {
  const names = PACKED.flatMap((dir) => (readdirSync(join('public', dir), { recursive: true }) as string[]).map((f) => `${dir}/${f.replaceAll('\\', '/')}`))
    .filter((f) => /\.(png|webp)$/.test(f)).sort();
  const files = names.map((n) => readFileSync(join('public', n)));
  const list = Buffer.from(JSON.stringify(names.map((n, i) => [n, files[i].length])));
  const size = Buffer.alloc(4);
  size.writeUInt32LE(list.length);
  return Buffer.concat([size, list, ...files]);
}

const picturePack = (): Plugin => ({
  name: 'picture-pack',
  configureServer(server) {
    server.middlewares.use((req, res, next) => {
      if (req.url?.split('?')[0] !== `/${PACK}`) return next();
      res.setHeader('Content-Type', 'application/octet-stream');
      res.end(packPictures());
    });
  },
  generateBundle() { this.emitFile({ type: 'asset', fileName: PACK, source: packPictures() }); },
});

// Vite settings. You rarely need to touch this file.
export default defineConfig({
  plugins: [react(), picturePack()],
});
