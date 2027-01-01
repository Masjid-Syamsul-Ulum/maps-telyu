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
# bekas sapuan rol dan jidar: garis halus yang hampir searah, selebar sapuan tangan
sapu = .3 * der(1.6, 18) + .35 * der(6, 60) + .25 * der(1, 4) + .3 * der(9, 16)
silang = der(34, 2) * .25
g = 1 + .04 * sapu + .018 * silang + .02 * der(30) + .035 * der(.7)
c = np.dstack([.385 * g, .445 * g, .35 * g])
# cat menipis di punggung sapuannya: semennya tembus sedikit, kecokelatan
tipis = np.clip(.5 * sapu + .55 * der(22, 40) - .6, 0, 1)[..., None] * .3
c = c * (1 - tipis) + np.array([.5, .49, .39]) * tipis * g[..., None]
# serpih putih kecil dan goresan pendek, jarang
putih = np.zeros((N, N))
for _ in range(95):
    x, y, a, r = R.random() * N, R.random() * N, R.random() * 6.28, R.uniform(1, 9) ** 1.1
    for t in np.arange(0, r, .5):
        putih[int(y + np.sin(a) * t) % N, int(x + np.cos(a) * t) % N] = R.uniform(.25, .9)
putih = np.clip(nd.gaussian_filter(putih, .5, mode='wrap') * 1.2, 0, .8)[..., None]
c = c * (1 - putih) + np.array([.68, .69, .6]) * putih
# sambungan cor tiap 3,5 m: garis retak rambut yang tidak lurus benar
geser = .9 * der(40)
for S in (X + geser, Y + geser):
    d = np.abs((S + N // 4) % (N // 2) - N // 4)
    c *= (1 - .26 * np.exp(-(d / 1.0) ** 2) * np.clip(.75 + .4 * der(14), 0, 1))[..., None]
    c *= (1 - .06 * np.exp(-(d / 9) ** 2))[..., None]
Image.fromarray((np.clip(c, 0, 1) * 255).astype(np.uint8)).save(OUT, quality=74, method=6)
print(OUT.stat().st_size, (c.mean((0, 1)) * 255).round())
