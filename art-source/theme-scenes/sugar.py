"""Sugar Gloss: the dancing woman (8 frames), the grunge cluster with turning rings (8 frames), and the theme card.
Run: python3 art-source/theme-scenes/sugar.py"""
import math, os, random, sys
from pixel import *
HERE = os.path.dirname(os.path.abspath(__file__)); GAME = HERE + '/../../public/assets/ui/backgrounds/'
BODY, SOFT, WHITE, MID, DEEP = (126, 74, 94), (158, 102, 122), (255, 250, 252), (196, 120, 150), (104, 58, 78)
X, Y, N, K = 716, 500, 8, .95              # where she stands, how many frames, and her size

def dancer(f):
    c = Canvas(); a = 2 * math.pi * f / N; s, k = math.sin(a), math.cos(a)
    hip, rib, head, bob = 5 * s, -2.5 * s, 3 * math.sin(a - .7), 2 * abs(s)
    P = lambda x, y, r: (X + x * K, Y + y * K, r * K)
    h = lambda x, y, r: P(x + hip, y + bob, r)
    t = lambda x, y, r: P(x + rib, y + bob, r)
    d = lambda x, y, r: P(x + rib + head, y + bob, r)
    # hair behind: long strands thrown back, each with its own delay
    for i in range(24):
        u = i / 23; w = math.sin(a - 1.1 - u * 2.2); n = 1 + .13 * math.sin(i * 2.4)
        ex, ey = (104 - 66 * u) * n, -318 + 112 * u * n                     # strand tips fan from shoulder height down her back
        c.limb([d(5, -374 + u * 10, 11), d(24 + 8 * (1 - u), -366 + 22 * u, 9), d(ex * .74 + 3 * w, -356 + 62 * u + 5 * w, 5.5), d(ex * .9 + 6 * w, ey - 16 + 5 * w, 3), d(ex + 9 * w + 8, ey - 4 * w, .6)], BODY)
    # far arm, then the bent leg in flared jeans
    c.limb([t(13, -318, 9.5), t(34, -342, 8), d(51, -366, 6.5), d(34, -380, 5.5), d(12, -384, 5)], BODY)
    c.limb([h(-2, -204, 25), h(-28, -172, 21), P(-58, -138 - 3 * k, 14.5)], BODY)
    kx, ky = -58, -138 - 3 * k; fx, fy = 46, -84 - 5 * k
    c.limb([P(kx, ky, 14.5), P(-30, ky + 24, 13.5), P(4, (ky + fy) / 2 + 20, 11.5)], BODY)
    c.poly([P(-6, ky + 24, 0)[:2], P(fx - 4, fy - 12, 0)[:2], P(fx + 13, fy + 22, 0)[:2], P(-10, ky + 49, 0)[:2]], BODY)
    c.limb([P(fx, fy + 4, 7), P(fx + 14, fy - 2, 6), P(fx + 22, fy - 13, 4.5)], BODY)           # shoe, toe up
    c.poly([P(fx - 2, fy + 12, 0)[:2], P(fx + 8, fy + 26, 0)[:2], P(fx + 15, fy + 22, 0)[:2], P(fx + 9, fy + 4, 0)[:2]], BODY)
    # standing leg, flare over a platform shoe
    c.limb([h(8, -206, 27), P(7 + hip * .7, -160, 21.5), P(1 + hip * .3, -108, 14), P(3, -70, 14)], BODY)
    c.poly([P(-11, -78, 0)[:2], P(17, -78, 0)[:2], P(27, -9, 0)[:2], P(-22, -9, 0)[:2]], BODY)
    c.poly([P(-34, 0, 0)[:2], P(-32, -7, 0)[:2], P(-16, -14, 0)[:2], P(19, -12, 0)[:2], P(20, 0, 0)[:2], P(8, 0, 0)[:2], P(5, -4, 0)[:2], P(-8, -3, 0)[:2], P(-10, 0, 0)[:2]], BODY)
    # hips, waist, back, chest, neck
    c.disc(*h(20, -209, 24), BODY)
    c.limb([h(7, -212, 27), h(2, -234, 20), P((hip + rib) / 2 - 1, -260 + bob, 14.5), t(-3, -284, 18), t(1, -306, 18.5), t(3, -318, 13)], BODY)
    c.limb([t(-8, -280, 14), t(-17, -293, 12), t(-9, -309, 12)], BODY)
    c.limb([t(3, -318, 10), d(2, -336, 7.5), d(1, -350, 8)], BODY)
    # head, chin lifted: face to the left
    c.disc(*d(3, -365, 18), BODY, 20 * K)
    c.poly([d(-10, -380, 0)[:2], d(-16, -370, 0)[:2], d(-20.5, -363, 0)[:2], d(-17, -360, 0)[:2], d(-18, -356, 0)[:2], d(-15.5, -353, 0)[:2], d(-14, -346, 0)[:2], d(0, -343, 0)[:2], d(6, -370, 0)[:2]], BODY)
    # near arm, elbow high, hand in her hair
    c.limb([t(-5, -316, 10.5), t(-27, -337, 9), d(-46, -364, 7), d(-30, -383, 6), d(-4, -389, 5.5), d(10, -388, 4)], BODY)
    # a fringe top hem, belt and jeans seam: thin lighter lines so the outfit reads
    c.line([h(-17, -229, 0)[:2], h(0, -224, 0)[:2], h(23, -230, 0)[:2]], SOFT, 2)
    c.line([h(12, -222, 0)[:2], P(15 + hip * .6, -160, 0)[:2], P(9, -105, 0)[:2], P(12, -60, 0)[:2], P(19, -12, 0)[:2]], SOFT)
    # earphones and the player clipped at her hip
    c.disc(*d(1, -362, 3), WHITE)
    c.line([d(0, -360, 0)[:2], t(-7, -335, 0)[:2], t(-17 + 2 * k, -306, 0)[:2], P(-9 + rib, -262 + bob, 0)[:2], h(-13, -236, 0)[:2]], WHITE)
    c.line([t(8, -330, 0)[:2], t(-3 - 2 * k, -306, 0)[:2], t(-10, -292, 0)[:2]], WHITE)
    x, y, _ = map(round, h(-20, -236, 0)); c.poly([(x, y), (x + 11, y), (x + 11, y + 17), (x, y + 17)], WHITE); c.poly([(x + 2, y + 2), (x + 9, y + 2), (x + 9, y + 7), (x + 2, y + 7)], MID); c.disc(x + 5.5, y + 12, 2.2, MID)
    # her reflection in the floor, dithered and fading
    for y in range(Y + 2, min(H, Y + 46)):
        for x in range(X - 120, X + 120):
            if (x + y * 2) % (2 + (y - Y) // 12) == 0 and (x % 2 == 0) and c.get(x, max(0, 2 * Y - y))[3] and y > Y + 1: c.dot(x, y, (206, 140, 168))
    return c

def clef(c, x, y, s, col):
    p = lambda a, b: (x + a * s, y + b * s)
    c.line([p(3, 34), p(-4, 38), p(-9, 33), p(-5, 27), p(2, 29), p(5, 20), p(0, -24), p(1, -40), p(8, -50), p(11, -40), p(4, -26), p(-11, -12), p(-15, 3), p(-6, 13), p(8, 11), p(13, 1), p(6, -8), p(-4, -5), p(-6, 3), p(0, 7)], col, 4 * s)

def leaf(c, x, y, ang, n, col):
    ca, sa = math.cos(ang), math.sin(ang); L = [(0, 0), (.3, -.26), (.62, -.24), (1, 0), (.62, .2), (.3, .22)]
    c.poly([(x + (u * ca - v * sa) * n, y + (u * sa + v * ca) * n) for u, v in L], col)

def vine(c, pts, col, rnd, curl=1, size=26):
    path = curve([(*p, 0) for p in pts], 40)
    for i, (x, y, _) in enumerate(path): c.disc(x, y, 1 + 1.6 * (1 - i / len(path)), col)
    for j, i in enumerate(range(16, len(path) - 6, 13)):
        x, y, _ = path[i]; x2, y2, _ = path[i + 3]; ang = math.atan2(y2 - y, x2 - x); side = 1 if j % 2 else -1
        if j % 3 == 2: spiral(c, x, y, ang + side * .6, side, col)
        else: leaf(c, x, y, ang + side * .85, size * (1.1 - .5 * i / len(path)), col)
    x, y, _ = path[-1]; x0, y0, _ = path[-4]; spiral(c, x, y, math.atan2(y - y0, x - x0), curl, col)

def spiral(c, x, y, ang, side, col, n=46):
    for i in range(n):
        x += math.cos(ang); y += math.sin(ang); ang += side * (.05 + .011 * i); c.disc(x, y, 1.3, col)

def cluster(f):
    c = Canvas(); rnd = random.Random(4); cx, cy = 236, 236; turn = 2 * math.pi / 24 * f / N
    # ink splash behind
    for i in range(1500):
        r = abs(rnd.gauss(0, 46)); t = rnd.random() * 6.283; x, y = cx + 58 + r * math.cos(t) * 1.25, cy - 92 + r * math.sin(t)
        c.disc(x, y, rnd.choice([.8, .8, 1.2, 1.8, 2.6]) if r > 44 else rnd.choice([2, 3, 5]), MID if i % 5 else SOFT)
    # rays, fanned out
    for i in range(22):
        t = -2.75 + i * .055; n = 62 + 34 * math.sin(i * .9) ** 2; c.line([(cx + 128 * math.cos(t), cy + 128 * math.sin(t)), (cx + (128 + n) * math.cos(t), cy + (128 + n) * math.sin(t))], DEEP, 2)
    for i in range(14):
        t = .42 + i * .055; n = 34 + 26 * math.sin(i * .8) ** 2; c.line([(cx + 130 * math.cos(t), cy + 130 * math.sin(t)), (cx + (130 + n) * math.cos(t), cy + (130 + n) * math.sin(t))], DEEP, 2)
    # vines grow up from the floor, with leaves and curls
    vine(c, [(206, 540), (190, 470), (122, 420), (96, 346), (128, 292), (112, 236)], BODY, rnd, -1)
    vine(c, [(214, 540), (236, 462), (322, 440), (368, 384), (352, 326)], BODY, rnd, -1)
    vine(c, [(198, 540), (150, 506), (92, 500), (54, 452), (62, 410)], SOFT, rnd, 1, 20)
    vine(c, [(224, 540), (272, 512), (340, 512), (388, 472)], SOFT, rnd, -1, 20)
    # the record: solid and dashed rings that turn
    c.disc(cx, cy, 84, (243, 176, 205))
    for r, w, dash, dr in ((84, 5, 0, 0), (72, 3, 36, 1), (60, 6, 0, 0), (48, 3, 24, -1), (37, 5, 0, 0), (26, 3, 12, 1), (15, 15, 0, 0), (126, 3, 72, 1), (104, 2, 48, -1)):
        steps = int(r * 7)
        for i in range(steps):
            t = 6.2832 * i / steps
            if not dash or int((t + dr * turn * 24 / dash * 1.0) * dash / 6.2832 * 2) % 2 == 0:
                for q in range(w): c.dot(cx + (r - q) * math.cos(t), cy + (r - q) * math.sin(t), BODY if r in (84, 37, 126) else SOFT if r != 15 else DEEP)
    c.disc(cx, cy, 5, WHITE)
    for x, y, r in ((136, 126, 25), (104, 176, 17), (318, 300, 20)):
        c.disc(x, y, r, BODY); c.disc(x, y, r - 4, (255, 214, 230)); c.disc(x, y, r - 8, SOFT); c.disc(x, y, r - 12, (255, 214, 230)); c.disc(x, y, max(2, r - 16), BODY)
    # treble clef and the staff sweeping to the dancer
    clef(c, 330, 168, 1.9, WHITE)
    for i in range(5): c.line([(318, 352 + i * 11), (440, 420 + i * 8), (560, 424 + i * 5), (644, 350 + i * 5)], WHITE)
    for i, (x, y) in enumerate([(372, 398), (436, 436), (500, 432), (560, 420), (604, 384)]):
        c.disc(x, y, 6, WHITE, 4.5); c.line([(x + 5, y), (x + 5, y - 28 - i % 2 * 4)], WHITE, 2)
        if i % 2: c.limb([(x + 5, y - 30, 2), (x + 13, y - 22, 1.5), (x + 12, y - 13, .7)], WHITE)
    # white flourishes in the corner
    for x, y, t, q in ((60, 96, -1.2, 1), (44, 150, -.6, -1), (410, 92, 2.2, 1), (452, 132, 2.6, -1)): spiral(c, x, y, t, q, WHITE, 60); leaf(c, x, y, t + 2.6, 26, WHITE)
    return c

if __name__ == '__main__':
    d = [dancer(f) for f in range(N)]; save(GAME + 'bg_sugar-gloss_dancer.png', d)
    g = [cluster(f) for f in range(N)]; save(GAME + 'bg_sugar-gloss_deco.png', g)
    p = load(GAME + 'bg_sugar-gloss_back.png')
    for o in (g[0], load(GAME + 'bg_sugar-gloss_flowers.png'), d[1]): p.over(o)
    save(GAME + 'bg_sugar-gloss_preview.png', [p])
