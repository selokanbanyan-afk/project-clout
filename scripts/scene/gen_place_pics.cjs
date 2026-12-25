// Makes public/places/<scene>.webp: a small picture of every place in the scene engine, for the place, job and
// hangout cards (src/components/PlacePic.tsx). Run it again when the scene package changes or a place is added:
//   npx vite --port 5199        (in another terminal)
//   node scripts/scene/gen_place_pics.cjs http://localhost:5199
// To make only some pictures (and leave the others as they are), name them after the address:
//   node scripts/scene/gen_place_pics.cjs http://localhost:5199 factory
// Needs Playwright on the machine (not a dependency of the game).
const { chromium } = require('playwright');
const { mkdirSync, writeFileSync } = require('node:fs');
const { join } = require('node:path');
(async () => {
  const base = process.argv[2] ?? 'http://localhost:5199';
  const only = process.argv.slice(3);
  const out = join(__dirname, '../../public/places');
  mkdirSync(out, { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto(`${base}/ui-lab/game.html`);
  await page.waitForTimeout(1500);
  const pics = await page.evaluate(async (only) => {
    const { capture } = await import('/src/world/capture.ts');
    const { LOCATIONS } = await import('/src/data/locations.ts');
    const { HANGOUT_SPOTS } = await import('/src/data/hangouts.ts');
    const { JOB_SCENE, locationScene } = await import('/src/data/sceneMap.ts');
    const ids = [...LOCATIONS.map((l) => locationScene(l.id)), ...HANGOUT_SPOTS.map((s) => s.scene), ...Object.values(JOB_SCENE)];
    const list = {};
    for (const id of new Set(ids.filter((x) => x !== 'home' && (!only.length || only.includes(x))))) {
      const light = ['night-market', 'rooftop', 'mystery-van'].includes(id) ? 2 : 1; // evening places in the evening
      const pic = await capture(`thumb|${id}`, () => ({ place: { kind: 'location', id, light, crowd: false }, actors: [] }));
      if (!pic) { list[id] = null; continue; }
      const img = new Image(); img.src = pic.url; await img.decode();
      const c = Object.assign(document.createElement('canvas'), { width: 220, height: 108 });
      const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(img, 0, 0, 220, 108);
      list[id] = c.toDataURL('image/webp', 0.86);
    }
    return list;
  }, only);
  for (const [id, url] of Object.entries(pics)) {
    if (!url) { console.log('no picture for', id); continue; }
    writeFileSync(join(out, `${id}.webp`), Buffer.from(url.split(',')[1], 'base64'));
  }
  console.log(Object.keys(pics).length, 'places');
  await browser.close();
})();
