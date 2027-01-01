# Gambar cat epoksi hijau lantai aula Masjid Syamsul Ulum: maps/telyu/data/dalam/hijau.webp, satu gambar 7 m
#   python3 -I alat/bahan/hijau.py
# Digambar dari hitungan di sini, tanpa foto. Bersambung di keempat tepinya; aus di jalur orang ditambahkan masjid-hijau.js.
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as nd
OUT = Path(__file__).resolve().parents[2] / 'maps/telyu/data/dalam/hijau.webp'
N = 1024
R = np.random.default_rng(23)
Y, X = np.mgrid[0:N, 0:N]
def der(s, t=None):
    a = nd.gaussian_filter(R.normal(size=(N, N)), (s, t or s), mode='wrap')
    return a / a.std()
# belang cat tua ke segala arah, dari selebar badan sampai sebutir; hanya sedikit bekas sapuan rol
belang = .6 * der(46) + .5 * der(17) + .22 * der(5) + .15 * der(2)
sapu = .5 * der(2, 14) + .5 * der(14, 2)
g = 1 + .05 * belang + .012 * sapu + .035 * der(.7)
c = np.dstack([.36 * g, .415 * g * (1 + .015 * der(60)), .3 * g])
# cat menipis berkelompok: semennya tembus, kecokelatan, tepinya robek
tipis = np.clip(.8 * der(34) + .5 * der(7) + .3 * der(1.6) - 1., 0, 1)[..., None] * .5
c = c * (1 - tipis) + np.array([.47, .43, .32]) * tipis * g[..., None]
# tetesan dan noda gelap kecil
for s, k in ((3, 2.5), (1.4, 2.6)):
    c *= (1 - .22 * np.clip(der(s) - k, 0, 1))[..., None]
# serpih putih dan remah daun kering: bentuknya pendek, arahnya acak, sebagian berkelompok
def remah(n, r0, r1, warna, tebal, kuat):
    global c
    p = np.zeros((N, N))
    pusat = R.random((9, 2)) * N
    for _ in range(n):
        q = pusat[R.integers(9)] + R.normal(size=2) * 90 if R.random() < .55 else R.random(2) * N
        a, r = R.random() * 6.28, R.uniform(r0, r1)
        for t in np.arange(0, r, .4):
            b = a + .15 * t
            p[int(q[1] + np.sin(b) * t) % N, int(q[0] + np.cos(b) * t) % N] = R.uniform(.5, 1)
    p = np.clip(nd.gaussian_filter(p, tebal, mode='wrap') * kuat, 0, .92)[..., None]
    c = c * (1 - p) + np.array(warna) * p
remah(420, .5, 2.5, [.66, .67, .56], .45, 1.5)
remah(70, 2, 6, [.74, .74, .6], .55, 1.9)
remah(46, 2, 5, [.5, .38, .2], .8, 2.6)
remah(60, 1, 4, [.13, .13, .1], .6, 1.8)
# sambungan cor tiap 3,5 m: garis retak rambut yang tidak lurus benar
geser = .9 * der(40)
for S in (X + geser, Y + geser):
    d = np.abs((S + N // 4) % (N // 2) - N // 4)
    c *= (1 - .26 * np.exp(-(d / 1.0) ** 2) * np.clip(.75 + .4 * der(14), 0, 1))[..., None]
    c *= (1 - .06 * np.exp(-(d / 9) ** 2))[..., None]
Image.fromarray((np.clip(c, 0, 1) * 255).astype(np.uint8)).save(OUT, quality=74, method=6)
print(OUT.stat().st_size, (c.mean((0, 1)) * 255).round())
