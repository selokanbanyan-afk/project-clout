"""Tiny pixel-drawing kit for the theme backgrounds (plain Python, nothing to install).
Everything is drawn without smoothing, one art pixel at a time, at the scenes' own size (960 x 540)."""
import zlib, struct, math

W, H = 960, 540

class Canvas:
    def __init__(s, w=W, h=H): s.w, s.h, s.px = w, h, bytearray(w * h * 4)
    def dot(s, x, y, c):
        x, y = int(x), int(y)
        if 0 <= x < s.w and 0 <= y < s.h: i = (y * s.w + x) * 4; s.px[i:i+4] = bytes(c if len(c) == 4 else (*c, 255))
    def get(s, x, y): i = (y * s.w + x) * 4; return tuple(s.px[i:i+4])
    def disc(s, cx, cy, r, c, ry=None):
        ry = ry or r
        for y in range(math.floor(cy - ry), math.ceil(cy + ry) + 1):
            t = 1 - ((y + .5 - cy) / ry) ** 2
            if t > 0:
                d = r * math.sqrt(t)
                for x in range(math.ceil(cx - d - .5), math.floor(cx + d - .5) + 1): s.dot(x, y, c)
    def poly(s, pts, c):
        for y in range(math.floor(min(p[1] for p in pts)), math.ceil(max(p[1] for p in pts)) + 1):
            xs = []
            for (x1, y1), (x2, y2) in zip(pts, pts[1:] + pts[:1]):
                if (y1 <= y + .5) != (y2 <= y + .5): xs.append(x1 + (y + .5 - y1) * (x2 - x1) / (y2 - y1))
            xs.sort()
            for a, b in zip(xs[::2], xs[1::2]):
                for x in range(math.ceil(a - .5), math.floor(b - .5) + 1): s.dot(x, y, c)
    def limb(s, pts, c):
        """A tapering shape along a curve: pts = (x, y, radius)."""
        for x, y, r in curve(pts, 26):
            if r >= .8: s.disc(x, y, r, c)
            else: s.dot(x, y, c)
    def line(s, pts, c, w=1):
        last = None
        for p in curve([(*q, 0) for q in pts], 60) if len(pts) > 2 else [(*q, 0) for q in pts]:
            if last:
                n = int(max(abs(p[0] - last[0]), abs(p[1] - last[1]))) + 1
                for i in range(n + 1):
                    x, y = last[0] + (p[0] - last[0]) * i / n, last[1] + (p[1] - last[1]) * i / n
                    if w == 1: s.dot(round(x), round(y), c)
                    else: s.disc(x, y, w / 2, c)
            last = p
    def over(s, o, dx=0, dy=0, flip=False, sy=0):
        for y in range(H):
            for x in range(min(s.w, o.w)):
                if y + sy < o.h:
                    p = o.get(x, y + sy)
                    if p[3] > 127: s.dot((W - 1 - x if flip else x) + dx, y + dy, p)

def curve(pts, n):
    """A smooth curve through every point (Catmull-Rom)."""
    p = [pts[0], *pts, pts[-1]]; out = []
    for i in range(1, len(p) - 2):
        for k in range(n):
            t = k / n
            out.append(tuple(.5 * (2 * b + (c - a) * t + (2*a - 5*b + 4*c - d) * t*t + (3*b - a - 3*c + d) * t**3) for a, b, c, d in zip(p[i-1], p[i], p[i+1], p[i+2])))
    return out + [pts[-1]]

def save(path, frames):
    w = frames[0].w; rows = b''.join(b'\0' + bytes(f.px[y*w*4:(y+1)*w*4]) for f in frames for y in range(f.h)); h = sum(f.h for f in frames)
    ch = lambda t, d: struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t + d))
    open(path, 'wb').write(b'\x89PNG\r\n\x1a\n' + ch(b'IHDR', struct.pack('>IIBBBBB', w, h, 8, 6, 0, 0, 0)) + ch(b'IDAT', zlib.compress(rows, 9)) + ch(b'IEND', b''))

def load(path):
    d = open(path, 'rb').read(); i = 8; idat = b''; pal = trns = None
    while i < len(d):
        n, t = struct.unpack('>I4s', d[i:i+8]); b = d[i+8:i+8+n]; i += 12 + n
        if t == b'IHDR': w, h, bd, ct = struct.unpack('>IIBB', b[:10])
        elif t == b'PLTE': pal = b
        elif t == b'tRNS': trns = b
        elif t == b'IDAT': idat += b
    ch = {0: 1, 2: 3, 3: 1, 4: 2, 6: 4}[ct]; bpp = max(1, ch * bd // 8); st = (w * ch * bd + 7) // 8
    raw = zlib.decompress(idat); prev = bytearray(st); c = Canvas(w, h); o = 0
    for y in range(h):
        f = raw[o]; r = bytearray(raw[o+1:o+1+st]); o += 1 + st
        for x in range(st):
            a = r[x-bpp] if x >= bpp else 0; u = prev[x]; q = prev[x-bpp] if x >= bpp else 0
            if f == 1: r[x] = (r[x] + a) & 255
            elif f == 2: r[x] = (r[x] + u) & 255
            elif f == 3: r[x] = (r[x] + (a + u) // 2) & 255
            elif f == 4:
                p = a + u - q; pa, pb, pc = abs(p-a), abs(p-u), abs(p-q); r[x] = (r[x] + (a if pa <= pb and pa <= pc else u if pb <= pc else q)) & 255
        prev = r
        for x in range(w):
            if ct == 3:
                v = r[x] if bd == 8 else (r[x*bd//8] >> (8 - bd - (x*bd) % 8)) & ((1 << bd) - 1)
                px = (*pal[v*3:v*3+3], trns[v] if trns and v < len(trns) else 255)
            elif ct == 6: px = tuple(r[x*4:x*4+4])
            elif ct == 2: px = (*r[x*3:x*3+3], 255)
            else: px = (r[x*ch],) * 3 + (r[x*ch+1] if ct == 4 else 255,)
            c.px[(y*w+x)*4:(y*w+x)*4+4] = bytes(px)
    return c
