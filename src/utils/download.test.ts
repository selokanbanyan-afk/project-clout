import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DOWNLOAD } from '../config/loadingConfig';
import { download, inMemory, waitBefore } from './download';

const ok = () => new Response('hello', { headers: { 'content-type': 'image/png' } });

describe('downloads that don\'t give up (ADR-091)', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal('window', Object.assign(new EventTarget(), { setTimeout: (f: () => void, ms: number) => setTimeout(f, ms), clearTimeout: (t: number) => clearTimeout(t) }));
  });
  afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

  it('a failed request is asked again until the file is here', async () => {
    const get = vi.fn().mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce(new Response('', { status: 503 })).mockImplementation(async () => ok());
    vi.stubGlobal('fetch', get);
    const p = download('/a.png');
    await vi.advanceTimersByTimeAsync(5000);
    expect(await p).toMatch(/^blob:/);
    expect(get).toHaveBeenCalledTimes(3);
    expect(inMemory('/a.png')).toBe(await p);
    await download('/a.png');
    expect(get).toHaveBeenCalledTimes(3);
  });

  it('a request that hangs is dropped and asked again', async () => {
    const get = vi.fn().mockImplementationOnce((_u: string, o: RequestInit) => new Promise((_ok, fail) => { o.signal!.addEventListener('abort', () => fail(new Error('dropped'))); })).mockImplementation(async () => ok());
    vi.stubGlobal('fetch', get);
    const p = download('/b.png');
    await vi.advanceTimersByTimeAsync(DOWNLOAD.stallMs - 1);
    expect(get).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(1000);
    expect(await p).toMatch(/^blob:/);
  });

  it('back online: asked again at once', async () => {
    const get = vi.fn().mockRejectedValueOnce(new Error('offline')).mockImplementation(async () => ok());
    vi.stubGlobal('fetch', get);
    const p = download('/c.png');
    await vi.advanceTimersByTimeAsync(1);
    window.dispatchEvent(new Event('online'));
    expect(await p).toMatch(/^blob:/);
  });

  it('only a file that isn\'t there fails (the host answers those with the game\'s page)', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('<html>', { headers: { 'content-type': 'text/html' } })));
    await expect(download('/nope.png')).rejects.toThrow('No such file');
  });

  it('waits a little longer each time, never more than the last wait', () => {
    expect(waitBefore(0)).toBeLessThan(waitBefore(1));
    expect(waitBefore(99)).toBe(DOWNLOAD.waitMs.at(-1));
  });
});
