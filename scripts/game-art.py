"""Pixel art for the letter and the game section. Needs numpy and pillow.
python scripts/game-art.py  -> public/game/latar/*.png"""
import math, os, random
import numpy as np
from PIL import Image, ImageDraw

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public", "game", "latar")
BAYER = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16 - 0.47
INK = "#14101a"
hx = lambda s: tuple(int(s[i:i + 2], 16) for i in (1, 3, 5))
THEMES = {
    "dusk": dict(sky="#2c2350 #55305f #94385a #d4543f #f58a45 #ffbf63 #ffe39a", disc="#fff0b8 #ffd27a", far="#8a3f5c", far2="#6b3154", near="#43233f", near2="#5a2d49",
                 wall="#f3dcc0 #c9977f", roof="#3a3358 #59508a #241f3a", stone="#7d5a66 #5e4252 #96707a", win="#ffd257", cloud="#ffb27a #ff9466",
                 grass="#7fb84a #4f8a3c #2f5c34", dirt="#8a4f38 #6d3a2e #a4664a #4c2725", flag="#d8322c"),
    "night": dict(sky="#060818 #0b1130 #141d4c #232c6b #3a3f86 #575299", disc="#f4f1d8 #cfd0c4", far="#262c66", far2="#1d2253", near="#0d1230", near2="#151b40",
                  wall="#8f95c4 #5c6298", roof="#171a3c #2d3368 #0b0d22", stone="#3a3f70 #2a2e58 #4a5086", win="#ffcf4a", cloud="#2f3676 #262c66",
                  grass="#3f7a55 #285640 #173830", dirt="#3d2c44 #2c2036 #503a54 #1b1424", flag="#a8283a"),
}

def save(im, name):
    os.makedirs(OUT, exist_ok=True)
    im.save(os.path.join(OUT, name + ".png"), optimize=True)

def sky(t):
    cols = [hx(c) for c in t["sky"].split()]
    h, w = 260, 8
    im = Image.new("RGB", (w, h))
    for y in range(h):
        for x in range(w):
            v = (y / (h - 1)) ** 0.9 * (len(cols) - 1) + BAYER[y % 4, x % 4] * 0.8
            im.putpixel((x, y), cols[max(0, min(len(cols) - 1, round(v)))])
    return im

def castle(d, cx, base, t):
    w1, w2 = t["wall"].split(); r1, r2, r3 = t["roof"].split(); s1, s2, s3 = t["stone"].split()
    d.polygon([(cx - 62, base), (cx - 48, base - 30), (cx + 48, base - 30), (cx + 62, base)], fill=s1)
    for j in range(5):
        y = base - 29 + j * 6
        for i in range(-10, 11):
            x = cx + i * 12 + (j % 2) * 6
            half = 48 + (y - base + 30) * 14 / 30
            if abs(x - cx) < half - 7:
                d.rectangle([x - 5, y, x + 4, y + 4], fill=s3 if (i * 7 + j * 3) % 5 == 0 else s2 if (i + j) % 3 == 0 else s1)
                d.line([x - 5, y + 5, x + 4, y + 5], fill=s2)
    y = base - 30
    for k, (w, h) in enumerate(((42, 17), (33, 15), (24, 14), (15, 12))):
        d.rectangle([cx - w, y - h, cx + w, y], fill=w1)
        d.rectangle([cx + w // 3, y - h, cx + w, y], fill=w2)
        d.line([cx - w, y - 3, cx + w, y - 3], fill=r1)
        for x in range(cx - w + 5, cx + w - 4, 9):
            lit = (x * 13 + k * 5) % 4 != 0
            d.rectangle([x, y - h + 6, x + 3, y - 6], fill=t["win"] if lit else r3)
        y -= h
        e = w + 11
        d.polygon([(cx - e - 2, y - 1), (cx - e, y + 2), (cx + e, y + 2), (cx + e + 2, y - 1), (cx + w - 3, y - 7), (cx - w + 3, y - 7)], fill=r1)
        d.line([cx - w + 3, y - 7, cx + w - 3, y - 7], fill=r2)
        for x in range(cx - w + 2, cx + w, 4):
            d.line([x, y - 6, x + (1 if x > cx else -1), y + 1], fill=r3)
        d.line([cx - e, y + 2, cx + e, y + 2], fill=r2)
        if k in (0, 2):
            d.polygon([(cx - 11, y + 1), (cx, y - 11), (cx + 11, y + 1)], fill=r1)
            d.line([(cx - 11, y + 1), (cx, y - 11), (cx + 11, y + 1)], fill=r2)
            d.rectangle([cx - 2, y - 4, cx + 2, y], fill=w1)
        y -= 6
    d.polygon([(cx - 20, y + 5), (cx - 9, y - 5), (cx + 9, y - 5), (cx + 20, y + 5)], fill=r1)
    d.line([cx - 9, y - 5, cx + 9, y - 5], fill=r2)
    for s in (-1, 1):
        d.line([(cx + s * 8, y - 6), (cx + s * 10, y - 9), (cx + s * 8, y - 11)], fill=t["win"])

def ridge(d, W, H, base, amp, col, seed, step=1):
    f = lambda x: base + amp * (math.sin(x / W * 2 * math.pi * 3 + seed) * 0.5 + math.sin(x / W * 2 * math.pi * 7 + seed * 2) * 0.3 + math.sin(x / W * 2 * math.pi * 17 + seed * 5) * 0.14)
    for x in range(W):
        d.line([x, round(f(x // step * step)), x, H], fill=col)

def far(t):
    W, H = 640, 420 # solid below the hills, so tall phone layouts never show a gap
    im = Image.new("RGBA", (W, H)); d = ImageDraw.Draw(im)
    c1, c2 = t["disc"].split(); cx, cy, r = 420, 84, 58
    for y in range(-r, r + 1):
        w = round(math.sqrt(r * r - y * y)); d.line([cx - w, cy + y, cx + w, cy + y], fill=c1)
    if t is THEMES["dusk"]:
        for i, y in enumerate(range(8, r, 9)):
            d.rectangle([cx - r, cy + y, cx + r, cy + y + 1 + i // 2], fill=(0, 0, 0, 0))
    else:
        for a, b, q in ((-20, -14, 11), (14, 6, 15), (-8, 26, 8), (24, -24, 7)):
            d.ellipse([cx + a - q, cy + b - q, cx + a + q, cy + b + q], fill=c2)
    k1, k2 = t["cloud"].split()
    for x, y, w in ((40, 40, 70), (170, 74, 54), (300, 28, 60), (560, 52, 66)):
        for i, (o, l) in enumerate(((10, .5), (4, .8), (0, 1), (6, .86))):
            d.rectangle([x + o, y + i * 4, x + o + round(w * l), y + i * 4 + 3], fill=k1 if i < 3 else k2)
    ridge(d, W, H, 128, 26, t["far"], 1.3, 2); castle(d, 420, 158, t); ridge(d, W, H, 156, 14, t["far2"], 4.1, 2)
    return im

def mid(t):
    W, H = 640, 84
    im = Image.new("RGBA", (W, H)); d = ImageDraw.Draw(im); rnd = random.Random(5)
    ridge(d, W, H, 62, 8, t["near2"], 2.2, 2)
    for i in range(34):
        x = i * 19 + rnd.randint(-5, 5); h = rnd.randint(26, 48); y = 74
        for k in range(4):
            w = 11 - k * 2; q = y - 8 - k * (h // 5)
            d.polygon([(x - w, q), (x, q - h // 3), (x + w, q)], fill=t["near"])
        d.rectangle([x - 1, y - 10, x + 1, H], fill=t["near"])
    ridge(d, W, H, 74, 4, t["near"], 0.7, 2)
    for x in (70, 104, 138, 330, 362, 560):
        d.rectangle([x, 18, x + 1, 78], fill=INK); d.rectangle([x + 2, 20, x + 14, 58], fill=t["flag"]); d.rectangle([x + 2, 56, x + 14, 58], fill="#f3e2c4")
        d.ellipse([x + 4, 28, x + 12, 36], fill="#f3e2c4"); d.ellipse([x + 6, 30, x + 10, 34], fill=t["flag"]); d.line([x, 19, x + 15, 19], fill=INK)
    x = 226 # torii
    for s in (0, 44): d.rectangle([x + s, 26, x + s + 5, 80], fill=t["flag"]); d.rectangle([x + s, 74, x + s + 5, 80], fill=INK)
    d.polygon([(x - 12, 16), (x + 61, 16), (x + 57, 23), (x - 8, 23)], fill=t["flag"]); d.rectangle([x - 12, 14, x + 61, 16], fill=INK); d.rectangle([x - 3, 32, x + 52, 36], fill=t["flag"])
    return im

def ground(t):
    W, H = 320, 40
    g1, g2, g3 = t["grass"].split(); b1, b2, b3, b4 = t["dirt"].split(); rnd = random.Random(9)
    im = Image.new("RGBA", (W, H)); d = ImageDraw.Draw(im); d.rectangle([0, 4, W, H], fill=b2)
    for j in range(5):
        for i in range(-1, 21):
            x, y = i * 16 + (j % 2) * 8, 9 + j * 8
            c = b1 if rnd.random() < .72 else b3
            d.rectangle([x, y, x + 14, y + 6], fill=c); d.line([x, y, x + 14, y], fill=b3); d.line([x, y + 6, x + 14, y + 6], fill=b4)
    d.rectangle([0, 3, W, 8], fill=g2); d.rectangle([0, 3, W, 4], fill=g1)
    for x in range(0, W, 2):
        d.rectangle([x, 8, x + 1, 8 + rnd.choice((0, 1, 2, 3))], fill=g3 if x % 4 else g2)
        if rnd.random() < .4: d.line([x, 3 - rnd.randint(1, 3), x, 3], fill=g1)
    return im

def wall(t):
    """Dark stone passage under the ledge, with torches."""
    b = {"dusk": "#4c2a3a #3a1f30 #5f374a #24121f", "night": "#221c38 #18132a #2f2749 #0c0916"}["dusk" if t is THEMES["dusk"] else "night"].split(); rnd = random.Random(3)
    W, H = 320, 64
    im = Image.new("RGB", (W, H), b[3]); d = ImageDraw.Draw(im)
    for j in range(8):
        for i in range(-1, 14):
            x, y = i * 24 + (j % 2) * 12, j * 8
            d.rectangle([x, y, x + 22, y + 6], fill=b[0] if rnd.random() < .6 else b[1]); d.line([x, y, x + 22, y], fill=b[2])
    for x in (52, 212):
        for r, c in ((17, "#7a3b34"), (11, "#a8552f")):
            for y in range(-r, r + 1):
                for q in range(-r, r + 1):
                    if q * q + y * y <= r * r and (q + y) % 2 == 0 and 0 <= 22 + y < H: im.putpixel((x + q, 22 + y), hx(c))
        d.rectangle([x - 1, 26, x + 1, 38], fill="#8a5c38"); d.rectangle([x - 3, 24, x + 3, 26], fill=INK); d.polygon([(x - 3, 23), (x, 12), (x + 3, 23)], fill="#ff8a2e"); d.polygon([(x - 1, 23), (x, 17), (x + 1, 23)], fill="#ffe37a")
    return im

def edge(t):
    """Dithered strip that dissolves the page sky into the top of the section."""
    c = hx(t["sky"].split()[0]); im = Image.new("RGBA", (8, 24))
    for y in range(24):
        for x in range(8):
            if (y + .5) / 24 > BAYER[y % 4, x % 4] + .47: im.putpixel((x, y), c + (255,))
    return im

def letter():
    """Envelope parts, all 104x72: back, flap open, sheet, front, flap closed, seal halves."""
    W, H = 104, 72
    new = lambda: (lambda i: (i, ImageDraw.Draw(i)))(Image.new("RGBA", (W, H)))
    p, p2, p3, dk = "#f6e3bd", "#e2c492", "#c79f68", "#5a3420"
    im, d = new(); d.rectangle([4, 14, 99, 67], fill=dk); d.rectangle([5, 15, 98, 66], fill="#a87a4c"); save(im, "letter-back")
    im, d = new(); d.rectangle([4, 14, 99, 67], fill=dk); d.rectangle([5, 15, 98, 66], fill=p)
    d.polygon([(5, 15), (52, 44), (5, 66)], fill=p2); d.polygon([(98, 15), (51, 44), (98, 66)], fill=p2); d.polygon([(5, 66), (47, 37), (56, 37), (98, 66)], fill=p)
    d.line([(5, 66), (47, 37), (56, 37), (98, 66)], fill=p3); d.line([(5, 65), (47, 36), (56, 36), (98, 65)], fill="#fff4d8")
    for x in range(5, 47): d.point((x, 15 + (x - 5) * 29 // 47), fill=p3); d.point((103 - x, 15 + (x - 5) * 29 // 47), fill=p3)
    d.rectangle([5, 64, 98, 66], fill=p3); d.polygon([(5, 14), (52, 43), (98, 14)], fill=(0, 0, 0, 0)); save(im, "letter-front")
    im, d = new(); d.polygon([(4, 14), (99, 14), (56, 47), (47, 47)], fill=dk); d.polygon([(6, 15), (97, 15), (55, 45), (48, 45)], fill=p); d.line([(8, 15), (49, 44)], fill=p3); d.line([(95, 15), (54, 44)], fill=p3); d.line([6, 15, 97, 15], fill="#fff4d8"); save(im, "letter-flap")
    im, d = new(); d.polygon([(4, 15), (99, 15), (56, 0), (47, 0)], fill=dk); d.polygon([(7, 15), (96, 15), (55, 1), (48, 1)], fill="#c79f68"); d.line([7, 15, 96, 15], fill="#8a5c38"); save(im, "letter-flap-open")
    im, d = new(); d.rectangle([12, 6, 91, 60], fill=dk); d.rectangle([13, 7, 90, 59], fill="#fff8e4")
    for i, y in enumerate(range(16, 54, 6)): d.rectangle([20, y, 20 + (60, 52, 62, 44, 58, 36, 50)[i], y + 1], fill="#c9b48c")
    d.rectangle([74, 44, 84, 54], fill="#d8322c"); d.rectangle([76, 46, 82, 52], fill="#fff8e4"); d.rectangle([78, 48, 80, 50], fill="#d8322c"); save(im, "letter-sheet")
    im, d = new(); d.rectangle([4, 14, 99, 67], fill=dk); d.rectangle([5, 15, 98, 66], fill=p); d.line([5, 15, 98, 15], fill="#fff4d8"); d.rectangle([5, 64, 98, 66], fill=p3)
    for x in range(5, 99, 6): d.rectangle([x, 17, min(98, x + 2), 18], fill="#d8322c")
    for y, w in ((36, 40), (43, 32), (50, 36)): d.rectangle([14, y, 14 + w, y + 1], fill="#8a5c38")
    d.rectangle([74, 23, 91, 44], fill="#fff8e4"); d.rectangle([76, 25, 89, 42], fill="#94385a"); d.ellipse([78, 27, 87, 36], fill="#ffd257"); d.polygon([(77, 42), (82, 34), (88, 42)], fill="#3a3358"); save(im, "letter-address")
    s, d = new(); d.ellipse([40, 32, 63, 55], fill="#5c0f14"); d.ellipse([41, 32, 62, 53], fill="#d8322c"); d.ellipse([44, 35, 59, 50], fill="#a81c20"); d.arc([42, 33, 60, 51], 180, 280, fill="#ff8a70", width=2)
    for a, b in (((51, 37), (51, 48)), ((46, 42), (57, 42)), ((47, 47), (56, 38))): d.line([a, b], fill="#ffb08a")
    a = np.asarray(s).copy(); left = a.copy(); right = a.copy()
    for y in range(H):
        cut = 51 + (2 if (y // 3) % 2 else -1); left[y, cut:] = 0; right[y, :cut] = 0
    save(Image.fromarray(left), "seal-left"); save(Image.fromarray(right), "seal-right")

if __name__ == "__main__":
    for n, t in THEMES.items():
        for f in (sky, far, mid, ground, wall, edge): save(f(t), f.__name__ + "-" + n)
    letter()
