"""Crimson: an original anime swordsman against the sunset (8 frames of wind) and the theme card.
The scenery is the game's own; its rooftop is mirrored so he stands where the wallpaper shows.
Run: python3 art-source/theme-scenes/crimson.py"""
import math, os
from pixel import *
HERE = os.path.dirname(os.path.abspath(__file__)); GAME = HERE + '/../../public/assets/ui/backgrounds/'
INK, DARK, COAT, FOLD, RIM, HOT = (16, 4, 8), (34, 8, 16), (74, 12, 26), (112, 20, 34), (255, 138, 62), (255, 214, 140)
HAIR, HAIR2, HAIR3, SKIN, SKIN2, SCARF, SCARF2 = (58, 20, 34), (104, 34, 46), (170, 62, 52), (232, 150, 108), (166, 84, 70), (196, 26, 44), (120, 12, 32)
X, Y, N = 706, 466, 8

def figure(f):
    c = Canvas(); a = 2 * math.pi * f / N
    q = lambda x, y: (X + x, Y + y); P = lambda x, y, r: (X + x, Y + y, r)
    wv = lambda d, n=1: n * math.sin(a - d)
    # scarf tails streaming to the right, behind everything
    for k, (col, o, L) in enumerate(((SCARF2, 8, 150), (SCARF, 0, 178))):
        top = [(X + 10 + t * L, Y - 196 + o + 16 * t * math.sin(t * 5 - a + k) - 26 * t) for t in [i / 18 for i in range(19)]]
        bot = [(x - 3 * (i / 18), y + 15 - 5 * i / 18 + 2 * math.sin(i * .7 - a)) for i, (x, y) in enumerate(top)]
        c.poly(top + bot[::-1], col); c.line(top, RIM if k else SCARF)
        for j in (5, 9, 13): c.line([(top[j][0], top[j][1] + 5), (top[j + 2][0], top[j + 2][1] + 8)], SCARF2 if k else DARK, 1)
    # legs and boots
    c.limb([P(-9, -104, 15), P(-13, -60, 11), P(-15, -16, 8.5)], INK); c.limb([P(13, -104, 15), P(19, -60, 11), P(23, -16, 8.5)], INK)
    for x, s in ((-16, -1), (24, 1)): c.poly([q(x - 10, -22), q(x + 10, -22), q(x + 11, 0), q(x - 11 - (6 if s < 0 else 0), 0)], INK)
    c.line([q(-24, -20), q(-26, -2)], RIM); c.line([q(34, -20), q(35, -2)], RIM); c.line([q(-6, -90), q(-3, -62), q(-5, -24)], COAT); c.line([q(10, -62), q(14, -24)], COAT)
    # the long coat: split tails blown to the right
    L = [q(-24, -186), q(-30, -150), q(-27, -120), q(-36 + wv(0, 2), -82), q(-42 + wv(.4, 3), -46), q(-26 + wv(.6, 3), -52), q(-12 + wv(.8, 3), -40), q(0, -84), q(0, -186)]
    R = [q(0, -186), q(0, -92), q(16 + wv(.6, 3), -44), q(34 + wv(.9, 4), -56), q(58 + wv(1.2, 6), -40 + wv(1, 4)), q(76 + wv(1.5, 7), -62 + wv(1.2, 5)), q(50 + wv(1, 4), -90), q(32, -124), q(31, -152), q(25, -186)]
    c.poly(R, DARK); c.poly(L, DARK)
    c.poly([q(-20, -182), q(-24, -150), q(-21, -118), q(-30 + wv(0, 2), -66), q(-22, -70), q(-12, -118), q(-12, -182)], COAT)
    c.poly([q(14, -182), q(22, -150), q(22, -120), q(44 + wv(1, 4), -84), q(56 + wv(1.3, 5), -58), q(34 + wv(1, 4), -74), q(12, -116)], COAT)
    for x1, x2, d in ((6, 20, .6), (14, 40, 1), (20, 60, 1.3)): c.line([q(x1, -112), q((x1 + x2) / 2 + wv(d, 2), -84), q(x2 + wv(d, 5), -54)], FOLD)
    c.line(R[4:10], RIM); c.line(L[0:5], RIM); c.line([q(0, -180), q(0, -92)], INK)
    c.poly([q(-27, -128), q(30, -128), q(31, -119), q(-28, -119)], INK); c.poly([q(-5, -129), q(6, -129), q(6, -118), q(-5, -118)], HOT); c.poly([q(-2, -126), q(3, -126), q(3, -121), q(-2, -121)], INK)
    # shoulders and arms: one hand in the pocket, one on the sword over his shoulder
    c.limb([P(-18, -186, 11), P(0, -192, 13), P(18, -186, 11)], DARK)
    c.limb([P(-22, -182, 10), P(-38, -152, 8.5), P(-25, -122, 7.5)], COAT); c.line([q(-31, -187), q(-47, -152), q(-33, -119)], RIM); c.line([q(-26, -170), q(-34, -150)], FOLD, 2)
    c.line([q(-78, -164), q(-20, -206), q(62, -264)], INK, 8); c.line([q(-79, -168), q(-20, -210), q(61, -268)], RIM)
    c.limb([P(22, -182, 10), P(42, -196, 8.5), P(33, -226, 7)], COAT); c.line([q(31, -176), q(50, -192), q(42, -228)], RIM); c.line([q(28, -178), q(38, -192)], FOLD, 2)
    for i in range(5): x, y = 32 + i * 7.4, -244 - i * 5.2; c.line([q(x - 3, y + 3), q(x + 4, y - 4)], SCARF if i % 2 else HOT, 2)
    c.disc(*q(27, -240), 8, HOT, 4); c.disc(*q(27, -240), 4, INK, 2); c.limb([P(34, -234, 5), P(42, -244, 5.5), P(48, -243, 4)], SKIN); c.line([q(37, -238), q(46, -246)], SKIN2)
    for i in range(3): c.line([q(-62 + i * 5, -178 - i * 3.6), q(-58 + i * 5, -172 - i * 3.6)], SCARF, 2)
    # head in three-quarter view, looking back over his shoulder to the left
    c.limb([P(-1, -196, 8), P(-3, -210, 8)], SKIN2)
    c.poly([q(-27, -252), q(-25, -232), q(-27, -226), q(-22, -216), q(-13, -207), q(-5, -208), q(9, -220), q(15, -236), q(14, -258)], SKIN)
    c.poly([q(15, -238), q(9, -220), q(-5, -208), q(-13, -207), q(-6, -213), q(2, -224), q(4, -244)], SKIN2)
    c.disc(*q(12, -232), 4.5, SKIN2, 6)
    for x, w in ((-21, 7), (-5, 9)):                                # big anime eyes: lash, iris, light
        c.poly([q(x - w / 2, -239), q(x + w / 2, -239), q(x + w / 2 - 1, -227), q(x - w / 2 + 1, -227)], (255, 240, 226)); c.poly([q(x - w / 2 + 1, -238), q(x + w / 2 - 2, -238), q(x + w / 2 - 2, -228), q(x - w / 2 + 1, -228)], (206, 24, 40))
        c.poly([q(x - 1.5, -236), q(x + 1, -236), q(x + 1, -230), q(x - 1.5, -230)], INK); c.poly([q(x - w / 2 + 1, -237), q(x - w / 2 + 3, -237), q(x - w / 2 + 3, -234), q(x - w / 2 + 1, -234)], (255, 255, 255))
        c.line([q(x - w / 2 - 1, -240), q(x + w / 2 + 1, -241 + (1 if x < -10 else 0))], INK, 2)
    c.line([q(-26, -246), q(-17, -243)], HAIR, 2); c.line([q(-10, -243), q(1, -247)], HAIR, 2); c.dot(*q(-16, -222), SKIN2); c.dot(*q(-17, -221), SKIN2); c.line([q(-18, -214), q(-11, -215)], (120, 40, 44))
    # scarf wrapped at the neck
    c.limb([P(-21, -200, 8), P(-4, -195, 10.5), P(17, -202, 8.5)], SCARF); c.line([q(-24, -198), q(-4, -190), q(18, -196)], SCARF2, 2); c.line([q(-27, -205), q(-8, -203), q(10, -207)], RIM)
    # spiky hair, blown right; lit on the sun side
    spikes = [(-16, -256, -40, -246, 11), (-14, -264, -46, -276, 13), (-4, -270, -22, -306, 16), (8, -270, 22, -312, 17), (14, -264, 62, -298, 17), (16, -252, 80, -266, 16), (14, -240, 66, -232, 13), (12, -230, 40, -206, 9)]
    c.disc(*q(0, -260), 27, HAIR, 22); c.poly([q(8, -262), q(25, -258), q(22, -226), q(12, -222), q(9, -240)], HAIR)
    for i, (x, y, tx, ty, w) in enumerate(spikes):
        g = wv(i * .45, 1.2 + abs(tx) * .05); tx += g; ty += g * .5; n = math.hypot(tx - x, ty - y); ux, uy = (tx - x) / n, (ty - y) / n
        pts = [q(x - uy * w, y + ux * w), q(tx, ty), q(x + uy * w, y - ux * w)]; c.poly(pts, HAIR)
        c.poly([q(x + uy * 2, y - ux * 2), q(x + (tx - x) * .8, y + (ty - y) * .8), q(x + uy * w * .7, y - ux * w * .7)], HAIR2); c.line([pts[1], pts[2] if i < 4 else pts[0]] if i != 4 else [pts[1], pts[2]], RIM if i % 2 == 0 else HAIR3)
    for x, tx, ty in ((-22, -30, -228), (-15, -15, -226), (-8, -13, -232), (0, 4, -230), (7, 12, -234)):
        g = wv(x * .1, 1); c.poly([q(x - 6, -258), q(tx + g, ty), q(x + 6, -258)], HAIR); c.line([q(x - 1, -256), q(tx + g, ty - 5)], HAIR2)
    c.line([q(-20, -268), q(-6, -273), q(10, -270)], HAIR3, 2)
    return c

if __name__ == '__main__':
    d = [figure(f) for f in range(N)]; save(GAME + 'bg_crimson_figure.png', d)
    p = load(GAME + 'bg_crimson_sky.png')
    for n, fl in (('clouds', 0), ('city', 0), ('roof', 1)): p.over(load(GAME + f'bg_crimson_{n}.png'), flip=bool(fl))
    p.over(d[0]); p.over(load(GAME + 'bg_crimson_embers.png')); save(GAME + 'bg_crimson_preview.png', [p])
