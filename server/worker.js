// ─────────────────────────────────────────────────────────────
// THE GAME'S SMALL SERVER PART (v0.9, ADR-105): short save codes.
// Runs on Cloudflare next to the static files (wrangler.jsonc). It only
// answers /api/save; every other address is the game itself.
//
//   POST /api/save          the packed save  →  { "code": "K7M2XQ9P" }
//   GET  /api/save/K7M2XQ9P  the packed save back, or 404
//
// Each code is its own little storage box (a Durable Object). A save is
// kept for KEEP_DAYS after it was made or last loaded, then deleted.
// No account, no email and no address is stored: whoever has the code can
// load the game, so codes are random and the number of tries is limited.
// There is no key or password in this file, and there must never be one.
// ─────────────────────────────────────────────────────────────

import { DurableObject } from 'cloudflare:workers';

/** No 0/O, 1/I/L: letters and numbers that can't be mixed up when typed over. */
const LETTERS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const LENGTH = 8;
const KEEP_DAYS = 90;
/** A long game packs to about 40 KB. */
const MAX_BYTES = 400_000;

const json = (data, status = 200) => Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } });

function newCode() {
  let code = '';
  // Only bytes below the largest multiple of the alphabet, so every letter is as likely as the others.
  const top = 256 - (256 % LETTERS.length);
  while (code.length < LENGTH) for (const b of crypto.getRandomValues(new Uint8Array(LENGTH * 2))) if (b < top && code.length < LENGTH) code += LETTERS[b % LETTERS.length];
  return code;
}

export class SaveBox extends DurableObject {
  /** Keeps a save under this code. False when the code is taken. */
  async put(bytes) {
    if (await this.ctx.storage.get('save')) return false;
    await this.ctx.storage.put('save', bytes);
    await this.ctx.storage.setAlarm(Date.now() + KEEP_DAYS * 86_400_000);
    return true;
  }
  async read() {
    const bytes = await this.ctx.storage.get('save');
    if (!bytes) return null;
    await this.ctx.storage.setAlarm(Date.now() + KEEP_DAYS * 86_400_000);
    return bytes;
  }
  async alarm() { await this.ctx.storage.deleteAll(); }
}

export default {
  async fetch(request, env) {
    const path = new URL(request.url).pathname;
    if (path !== '/api/save' && !path.startsWith('/api/save/')) return path.startsWith('/api/') ? json({ error: 'not found' }, 404) : env.ASSETS.fetch(request);

    // Only the game's own page may use this.
    const origin = request.headers.get('Origin');
    if (origin && origin !== new URL(request.url).origin) return json({ error: 'not allowed' }, 403);

    // A few tries a minute for each visitor. The address is only counted in memory, never stored.
    const { success } = await env.SAVE_LIMIT.limit({ key: request.headers.get('CF-Connecting-IP') ?? 'local' });
    if (!success) return json({ error: 'slow down' }, 429);

    if (path === '/api/save' && request.method === 'POST') {
      const size = Number(request.headers.get('Content-Length'));
      if (!size) return json({ error: 'no size' }, 411);
      if (size > MAX_BYTES) return json({ error: 'too big' }, 413);
      const bytes = new Uint8Array(await request.arrayBuffer());
      // A packed save starts with gzip's two marker bytes.
      if (bytes.length > MAX_BYTES) return json({ error: 'too big' }, 413);
      if (bytes.length < 20 || bytes[0] !== 0x1f || bytes[1] !== 0x8b) return json({ error: 'not a save' }, 400);
      for (let i = 0; i < 3; i++) {
        const code = newCode();
        if (await env.SAVES.get(env.SAVES.idFromName(code)).put(bytes)) return json({ code });
      }
      return json({ error: 'try again' }, 503);
    }
    if (request.method === 'GET') {
      const code = path.slice('/api/save/'.length);
      const good = code.length === LENGTH && [...code].every((c) => LETTERS.includes(c));
      const bytes = good ? await env.SAVES.get(env.SAVES.idFromName(code)).read() : null;
      return bytes ? new Response(bytes, { headers: { 'Content-Type': 'application/x-clout-save', 'Cache-Control': 'no-store' } }) : json({ error: 'not found' }, 404);
    }
    return json({ error: 'not allowed' }, 405);
  },
};
