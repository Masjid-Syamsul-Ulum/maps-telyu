# Gambar untuk bagian imam Masjid Syamsul Ulum: maps/telyu/data/dalam/{rambat,rumput,sajadah}.webp
#   python3 -I alat/bahan/masjid.py <folder unduhan>
# Unduh dulu dari ambientCG (CC0) dan buka di folder itu: LeafSet004, LeafSet010, LeafSet014, LeafSet015, LeafSet018, LeafSet023 (1K-PNG).
# Daun: tiap helai dipisah, ditegakkan (pangkal di bawah), lalu diwarnai. Rumput sintetis dan sajadah digambar sendiri di sini.
import math, random, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as nd
A, OUT = Path(sys.argv[1]), Path(__file__).resolve().parents[2] / 'maps/telyu/data/dalam'
S = 256
def helai(nama, putar=0):
    a = next(A.glob(f'{nama}/*Color.png')); o = next(A.glob(f'{nama}/*Opacity.png'))
    c, m = np.asarray(Image.open(a).convert('RGB')), np.asarray(Image.open(o).convert('L'))
    l, n = nd.label(nd.binary_opening(m > 128, iterations=1)); hasil = []
    for i, s in enumerate(nd.find_objects(l), 1):
        k = l[s] == i
        if k.sum() < 3000: continue
        im = Image.fromarray(np.dstack([c[s], (nd.binary_dilation(k, iterations=1) * 255).astype(np.uint8)]), 'RGBA')
        hasil.append((s[0].start // 200, s[1].start, im.rotate(putar, expand=True)))
    return [h[2] for h in sorted(hasil, key=lambda h: h[:2])]
def sel(im, warna):
    k = (S - 12) / max(im.size); im = im.resize([max(1, round(v * k)) for v in im.size], Image.LANCZOS)
    s = Image.new('RGBA', (S, S)); s.paste(im, ((S - im.width) // 2, S - 6 - im.height))
    a = np.asarray(s).astype(float) / 255; g = a[..., :3] @ [.3, .6, .1]; m = a[..., 3] > .5
    g = np.clip(g / np.median(g[m]), .35, 1.7); d = nd.distance_transform_edt(m); rgb = warna(g, d / d.max(), a[..., :3])
    # warna diteruskan ke luar tepi, supaya tidak ada garis gelap waktu dikecilkan
    q = nd.distance_transform_edt(~m, return_distances=False, return_indices=True); rgb = rgb[q[0], q[1]]
    return np.dstack([np.clip(rgb, 0, 1), a[..., 3]])
der = nd.gaussian_filter(np.random.default_rng(3).normal(size=(S, S)), 7); der /= der.std()
polos = lambda w: lambda g, d, c: np.array(w) * g[..., None]
def belang(g, d, c):  # daun hijau tua bertepi krem kekuningan
    t = np.clip((d - .13 - .07 * der) / .2, 0, 1)[..., None]
    return (np.array([.66, .72, .40]) * (1 - t) + np.array([.24, .38, .19]) * t) * g[..., None] ** .8
L18, L14, L4, L10, L15, L23 = [helai(*v) for v in (('LeafSet018',), ('LeafSet014',), ('LeafSet004',), ('LeafSet010',), ('LeafSet015',), ('LeafSet023', 90))]
print([len(v) for v in (L18, L14, L4, L10, L15, L23)])
isi = [(L18[0], belang), (L18[1], belang), (L14[1], belang), (L23[0], belang),
       (L4[1], polos([.24, .36, .20])), (L4[4], polos([.21, .33, .18])), (L18[2], polos([.23, .36, .18])), (L23[2], polos([.26, .40, .19])),
       (L10[0], polos([.36, .58, .13])), (L10[1], polos([.30, .52, .14])), (L10[2], polos([.40, .62, .15])), (L10[3], polos([.30, .50, .12])),
       (L10[0], polos([.90, .25, .08])), (L10[1], polos([.94, .31, .10])), (L10[2], polos([.84, .19, .07])), (L15[0], polos([.80, .42, .38]))]
at = np.zeros((4 * S, 4 * S, 4))
for i, (im, w) in enumerate(isi): at[i // 4 * S:(i // 4 + 1) * S, i % 4 * S:(i % 4 + 1) * S] = sel(im, w)
Image.fromarray((at * 255).astype(np.uint8), 'RGBA').save(OUT / 'rambat.webp', quality=84, alpha_quality=90, method=6)
# ---------- rumput sintetis: helai pendek rebah ke segala arah, satu ubin = 60 cm ----------
random.seed(5); N = 1024; im = Image.new('RGB', (N, N), (22, 48, 16)); dr = ImageDraw.Draw(im)
for i in range(52000):
    x, y, a, r = random.random() * N, random.random() * N, random.gauss(1.2, 1.1), random.uniform(10, 24); q = (i / 52000) ** .7
    b = q * random.uniform(.75, 1.2); w = random.choice([(74, 148, 44), (60, 132, 40), (92, 160, 58), (48, 112, 36)]); f = tuple(int(v * (.35 + .65 * b)) for v in w)
    for ox in (0, -N, N):
        for oy in (0, -N, N):
            if -30 < x + ox < N + 30 and -30 < y + oy < N + 30: dr.line([x + ox, y + oy, x + ox + math.cos(a) * r, y + oy + math.sin(a) * r], fill=f, width=2)
im.resize((512, 512), Image.LANCZOS).save(OUT / 'rumput.webp', quality=80, method=6)
# ---------- kiri: sajadah beledu merah tua bersulam (0,7 x 1,2 m); kanan atas: sampul mushaf ----------
W, H, K = 768, 1024, 2; im = Image.new('RGB', (W * K, H * K), (150, 104, 62)); dr = ImageDraw.Draw(im); EMAS, MAR = (222, 200, 150), (56, 14, 22)
P = lambda x, y: (x * K, y * K)
def garis(p, w=3, c=EMAS): dr.line([P(*q) for q in p], fill=c, width=w * K, joint='curve')
def sulur(x, y, a, n, r, c=EMAS):
    p = [(x, y)]
    for i in range(n): a += r; x += math.cos(a) * 5; y += math.sin(a) * 5; p.append((x, y))
    garis(p, 3, c); return x, y, a
dr.rectangle([*P(0, 0), *P(587, H)], fill=MAR); dr.rectangle([*P(26, 26), *P(561, 998)], outline=EMAS, width=5 * K); dr.rectangle([*P(88, 88), *P(499, 936)], outline=EMAS, width=9 * K)
for i in range(26):  # sulur di bingkai
    for x in (57, 530): y = 40 + i * 37; s = 1 if i % 2 else -1; sulur(x - 14 * s, y, 1.2 * s, 9, .33 * s); sulur(x + 10 * s, y + 14, -1.9 * s, 7, -.4 * s); dr.ellipse([*P(x - 5, y + 10), *P(x + 5, y + 20)], fill=EMAS)
for i in range(13):
    for y in (57, 967): x = 60 + i * 37; s = 1 if i % 2 else -1; sulur(x, y - 14 * s, 0, 9, .33 * s); sulur(x + 14, y + 10 * s, 2, 7, -.4 * s)
tepi = [(97, 400), (120, 388), (128, 352), (142, 322), (170, 300), (176, 268), (206, 246), (242, 236), (262, 204), (293, 176)]
garis(tepi + [(587 - x, y) for x, y in tepi[::-1]], 9); garis([(97, 400), (97, 420), (118, 420)], 7); garis([(490, 400), (490, 420), (469, 420)], 7)
dr.polygon([P(*q) for q in [(262, 850), (325, 850), (312, 826), (352, 790), (344, 748), (243, 748), (235, 790), (275, 826)]], fill=EMAS)
for j in range(4): dr.line([*P(240, 762 + j * 14), *P(348, 762 + j * 14)], fill=(120, 74, 52), width=2 * K)
BUNGA = [(150, 170, 176), (206, 150, 140), (222, 200, 150), (168, 128, 146)]
for i, (a, n, r) in enumerate([(-1.57, 66, 0), (-1.9, 52, .012), (-1.24, 52, -.012), (-2.2, 40, .02), (-.94, 40, -.02), (-2.6, 30, .035), (-.54, 30, -.035), (-1.75, 62, -.004), (-1.39, 62, .004), (-2.75, 24, -.05), (-.39, 24, .05)]):
    x, y, b = sulur(293, 748, a, n, r); c = BUNGA[i % 4]
    for g in (-.8, -.4, 0, .4, .8): u, v = x + math.cos(b + g) * 17, y + math.sin(b + g) * 17; dr.ellipse([*P(u - 9, v - 9), *P(u + 9, v + 9)], fill=c, outline=EMAS, width=2 * K)
    for t in (.35, .6): u, v = 293 + (x - 293) * t, 748 + (y - 748) * t; sulur(u, v, b + 1.1, 5, .2); sulur(u, v, b - 1.1, 5, -.2)
dr.rectangle([*P(600, 0), *P(W, 220)], fill=(150, 146, 134)); dr.rectangle([*P(608, 8), *P(760, 212)], outline=(70, 72, 82), width=4 * K)
for i in range(900): x, y = random.uniform(612, 756), random.uniform(12, 208); dr.arc([*P(x - 4, y - 4), *P(x + 4, y + 4)], 0, 230, fill=(84, 86, 96), width=K)
dr.ellipse([*P(638, 38), *P(730, 182)], fill=(34, 42, 82)); dr.ellipse([*P(655, 66), *P(713, 154)], fill=(176, 172, 156)); dr.ellipse([*P(664, 80), *P(704, 140)], outline=(60, 62, 84), width=5 * K)
a = np.asarray(im.resize((W, H), Image.LANCZOS)).astype(float); q = np.random.default_rng(1).normal(size=(H, W)); q = nd.gaussian_filter(q, .7) * 9 + nd.gaussian_filter(q, 18) * 110
Image.fromarray(np.clip(a * (1 + q[..., None] / 90) + q[..., None] * .4, 0, 255).astype(np.uint8)).save(OUT / 'sajadah.webp', quality=82, method=6)
