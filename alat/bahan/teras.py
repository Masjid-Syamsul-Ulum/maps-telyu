# Gambar lantai teras, serambi, dan aula Masjid Syamsul Ulum: maps/telyu/data/dalam/{andesit,pecah,krem,hijau}.webp
#   python3 -I alat/bahan/teras.py
# Semuanya digambar dari hitungan di sini, tanpa foto. Tiap gambar bersambung di keempat tepinya; ukurannya di masjid-teras.js.
import sys
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from scipy.spatial import cKDTree
OUT = Path(__file__).resolve().parents[2] / 'maps/telyu/data/dalam'
N = 1024
R = np.random.default_rng(11)
Y, X = np.mgrid[0:N, 0:N]
def der(s, t=None):
    a = nd.gaussian_filter(R.normal(size=(N, N)), (s, t or s), mode='wrap')
    return a / a.std()
def simpan(nama, a, q=78):
    Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).save(OUT / (nama + '.webp'), quality=q, method=6)
def warna(g, w): return g[..., None] * np.array(w)

# ---------- papan andesit 20 x 60 cm bersusun bata, satu gambar 3,6 m: 18 baris x 6 papan ----------
sy = Y * 18 / N; b = sy.astype(int); geser = R.random(18)[b]
sx = (X * 6 / N + geser) % 6; k = sx.astype(int)
nada = R.normal(size=(18, 6)); hangat = R.normal(size=(18, 6)); miring = R.normal(size=(18, 6))
fy, fx = sy - b, sx - k
tepi = np.minimum(np.minimum(fy, 1 - fy) * .2, np.minimum(fx, 1 - fx) * .6) + .0011 * der(3)
g = .43 * (1 + .11 * nada[b, k] + .05 * der(26) + .035 * der(5, 1.4) + .055 * der(.8) + .04 * miring[b, k] * (fx - .5))
g *= np.where(der(1.3) > 2.35, .72, 1)
celah = np.clip((tepi - .0022) / .0035, 0, 1); pinggir = np.clip((tepi - .004) / .02, 0, 1)
g *= .9 + .1 * pinggir
lumut = np.clip(der(38) * .5 + .1, 0, 1) * (1 - np.clip(tepi / .03, 0, 1)) * .5
c = warna(g, [1, .965, .93]) * (1 + .016 * hangat[b, k][..., None] * np.array([1, .1, -1]))
c = c * celah[..., None] + warna(.17 + .02 * der(1.5), [1, .95, .84]) * (1 - celah[..., None])
simpan('andesit', c * (1 - lumut[..., None]) + np.array([.29, .31, .2]) * lumut[..., None])

# ---------- batu pecah tak beraturan, satu gambar 3 m ----------
n = 13; p = np.array([[(i + .5 + .62 * (R.random() - .5) + .5 * (j % 2)) / n, (j + .5 + .62 * (R.random() - .5)) / n] for j in range(n) for i in range(n)]) % 1
semua = np.concatenate([p + [a, e] for a in (-1, 0, 1) for e in (-1, 0, 1)])
q = np.dstack([X / N + .0045 * der(20), Y / N + .0045 * der(20)]).reshape(-1, 2)
d, i = cKDTree(semua).query(q, k=2)
A, B = semua[i[:, 0]], semua[i[:, 1]]
s = (((A + B) / 2 - q) * (B - A)).sum(1) / np.linalg.norm(B - A, axis=1)
s = s.reshape(N, N) * 3 + .003 * der(2.5); k = (i[:, 0] % len(p)).reshape(N, N)
g = (.47 + .06 * R.normal(size=len(p)))[k] * (1 + .06 * der(18) + .04 * der(3) + .05 * der(.8))
celah = np.clip((s - .011) / .007, 0, 1); g *= .82 + .18 * np.clip(s / .05, 0, 1)
h = R.normal(size=len(p))[k]
c = warna(g, [1, .97, .9]) * (1 + .014 * h[..., None] * np.array([1, 0, -1]))
l = np.clip(.45 + .35 * der(30), 0, 1)[..., None]
c = c * celah[..., None] + (np.array([.27, .245, .2]) * (1 - l) + np.array([.24, .27, .14]) * l) * (1 + .12 * der(1))[..., None] * (1 - celah[..., None])
simpan('pecah', c)

# ---------- ubin krem 60 cm mengilap bergaris batu hitam, satu gambar 3,9 x 3,9 m: garisnya mendatar, dua per gambar ----------
v = (Y / N * 3.9) % 1.95; u = X / N * 3.9
nat = np.minimum(np.abs((u % .65) - .325 * 0), .65 - (u % .65)); br = v < .16
nb = np.minimum.reduce([np.abs(v - .16 - o) for o in (0, .597, 1.193, 1.79)])
kol = (u / .65).astype(int); bar = np.clip(((v - .16) / .597).astype(int), 0, 2) + 3 * (Y >= N / 2)
nd1 = R.normal(size=(6, 6))[bar, kol]
g = .80 * (1 + .012 * nd1 + .012 * der(40) + .016 * der(7, 16) + .012 * der(1.2))
g *= 1 - .22 * np.exp(-(np.minimum(nat, nb) / .0026) ** 2)
c = warna(g, [1, .972, .925])
hitam = warna(.085 * (1 + .25 * der(3) + .5 * (der(2, 9) > 2.4)), [1, .98, .95])
simpan('krem', np.where(br[..., None], hitam, c), 80)

# ---------- cat epoksi hijau yang tergores dan menipis, satu gambar 7 m ----------
g = 1 + .055 * der(60) + .05 * der(17) + .025 * der(1.1)
c = np.dstack([.275 * g, .44 * g, .345 * g])
kotor = np.clip(der(75) * .5 + der(20) * .2 - .1, 0, 1)[..., None] * .38
c = c * (1 - kotor) + np.array([.36, .41, .31]) * kotor
gores = np.zeros((N, N))
for _ in range(420):
    x, y, a, r = R.random() * N, R.random() * N, R.random() * 6.28, R.uniform(4, 46)
    t = np.arange(0, r, .5); bl = R.normal() * .012
    px, py = (x + np.cos(a + bl * t) * t).astype(int) % N, (y + np.sin(a + bl * t) * t).astype(int) % N
    gores[py, px] = np.maximum(gores[py, px], R.uniform(.15, .8) * (R.random(len(t)) > .25))
kelupas = np.clip((der(4) + .9 * der(33) - 3.6) * 1.6, 0, 1) * .75
m = np.maximum(nd.gaussian_filter(gores, .55, mode='wrap') * 1.1, kelupas)[..., None]
c = c * (1 - m) + np.array([.66, .69, .6]) * m
sam = np.minimum(X % (N // 2), Y % (N // 2)); c *= (1 - .22 * np.exp(-(sam / 1.2) ** 2) * np.clip(der(30) + .8, 0, 1))[..., None]
simpan('hijau', c, 76)
