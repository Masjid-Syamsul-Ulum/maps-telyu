"""Daun taman Masjid Syamsul Ulum untuk maps/telyu/data/dalam/. Daunnya foto CC0 dari Poly Haven, dipotong satu per satu.

    python3 -I alat/bahan/taman.py FOLDER_SUMBER

- helaian.webp  delapan helai berdampingan: pakis, pakis sarang burung, daun pita (ruellia), pita bertepi pucat (lili paris),
                daun lonjong, daun bergerigi, daun jelatang, pakis kedua
- rimbun.webp   hamparan daun lebar yang rapat, berulang mulus
- rumpun.webp   hamparan daun pita yang rapat, berulang mulus
- serasah.webp  tanah merah tertutup daun kering dan ranting, berulang mulus
- tanahmerah.webp  tanah merah terbuka dengan sedikit hijau dan ranting, berulang mulus
- kerikil.webp  kerikil abu yang rapat, berulang mulus; satu-satunya yang dari hitungan
FOLDER_SUMBER berisi berkas 1k PNG dari polyhaven.com, dinamai <aset>__<peta>.png: fern_02, anthurium_botany_01, shrub_01, shrub_02,
nettle_plant (Diffuse dan Alpha), periwinkle_plant (Diffuse dan opacity), dan tex_forest_leaves_04.jpg, tex_dry_decay_leaves.jpg,
tex_brown_mud_leaves_01.jpg.
Tidak memakai foto kampus. Perlu pillow, numpy, dan scipy.
"""
import math
import pathlib
import random
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as nd

DATA = pathlib.Path(__file__).resolve().parents[2] / 'maps/telyu/data/dalam'
SUMBER = pathlib.Path(sys.argv[1])
W, H = 128, 512


def potong(aset, x, y, balik=False, alfa='Alpha', buka=3, warna=(1, 1, 1), tepi=None, halus=False):
    """Satu daun di sekitar titik (x, y): dipisah dari tetangganya, ditegakkan dengan pangkal di bawah, lalu dipaskan ke satu kolom."""
    c = Image.open(SUMBER / f'{aset}__Diffuse.png').convert('RGB')
    c = np.asarray(c.filter(ImageFilter.MedianFilter(11)) if halus else c, 'float32')
    m = np.asarray(Image.open(SUMBER / f'{aset}__{alfa}.png').convert('L')) > 110
    if buka:
        m = nd.binary_opening(m, iterations=buka)
    L, _ = nd.label(m)
    k = L[y, x] or L[max(0, y - 25):y + 25, max(0, x - 25):x + 25].max()
    m = nd.binary_erosion(nd.binary_fill_holes(L == k), iterations=2) if buka else L == k
    Y, X = np.nonzero(m)
    q = np.cov(np.stack([X, Y]))
    v = np.linalg.eigh(q)[1][:, 1]
    sudut = math.degrees(math.atan2(v[0], v[1]))
    a = np.dstack([c * np.array(warna, 'float32'), m * 255.0]).clip(0, 255).astype('uint8')
    i = Image.fromarray(a, 'RGBA').crop((X.min(), Y.min(), X.max() + 1, Y.max() + 1)).rotate(-sudut + (180 if balik else 0), 3, True)
    i = i.crop(i.getchannel('A').point(lambda w: 255 * (w > 90)).getbbox())
    i = i.resize((W - 6, H - 6), 1)
    if tepi is not None:
        b = np.asarray(i, 'float32').copy()
        d = nd.distance_transform_edt(b[..., 3] > 90, sampling=(0.3, 1))
        t = np.clip((11 - d) / 5, 0, 1)[..., None]
        b[..., :3] = b[..., :3] * (1 - t) + np.array(tepi, 'float32') * (b[..., :3].mean(2, keepdims=True) / 105) * t
        i = Image.fromarray(b.clip(0, 255).astype('uint8'), 'RGBA')
    o = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    o.paste(i, (3, 3))
    return o


def tanahmerah():
    """Tanah merah padat seluas 5,2 m. Daun hijau sumbernya dijadikan tanah, lalu lumut tipis ditumbuhkan di beberapa petak."""
    k = np.asarray(Image.open(SUMBER / 'tex_brown_mud_leaves_01.jpg').convert('RGB').resize((512, 512), 1), 'float32')
    a = np.tile(k, (2, 2, 1))
    lum = a @ np.array([0.3, 0.59, 0.11], 'float32')
    nada = (lum / nd.gaussian_filter(lum, 30, mode='wrap'))[..., None]
    daun = nd.gaussian_filter(np.clip((a[..., 1] - a[..., 0] + 6) / 14, 0, 1), 1, mode='wrap')[..., None]
    acak = np.random.default_rng(7)

    def bercak(lebar):
        r = nd.gaussian_filter(acak.standard_normal((1024, 1024)), lebar, mode='wrap')
        return (r / r.std())[..., None]

    tanah = np.array([124, 92, 75], 'float32') * (1 + (nada - 1) * (0.5 - 0.3 * daun))
    tanah *= 1 + 0.06 * bercak(50) + 0.05 * bercak(9) + 0.03 * bercak(1.2)
    lumut = np.clip((bercak(60) + 0.35 * bercak(7) + 0.5 * (daun - 0.4) - 1.0) * 1.5, 0, 0.8)
    hijau = np.array([98, 104, 58], 'float32') * (1 + 0.1 * bercak(1.5)) * (0.6 + 0.4 * nada)
    b = tanah * (1 - lumut) + hijau * lumut
    Image.fromarray(b.clip(0, 255).astype('uint8')).save(DATA / 'tanahmerah.webp', quality=76, method=6)


def helaian():
    daun = [
        potong('fern_02', 180, 555, buka=0),
        potong('anthurium_botany_01', 390, 885, warna=(2.1, 2.05, 1.5)),
        potong('shrub_02', 583, 600, buka=9, halus=True, warna=(0.74, 0.9, 0.72)),
        potong('shrub_02', 583, 600, buka=9, halus=True, warna=(0.9, 1.02, 0.72), tepi=(205, 205, 150)),
        potong('periwinkle_plant', 484, 911, alfa='opacity', warna=(0.9, 1, 1.1)),
        potong('shrub_01', 381, 583, buka=14, warna=(0.72, 0.86, 0.8)),
        potong('nettle_plant', 487, 752, warna=(1.1, 1.15, 1)),
        potong('fern_02', 400, 420, buka=0),
    ]
    lem = Image.new('RGBA', (W * 8, H), (70, 90, 50, 0))
    for k, d in enumerate(daun):
        lem.paste(d, (k * W, 0))
    # warna di luar daun disamakan supaya tepinya tidak bergaris terang
    a = np.asarray(lem, 'float32')
    j = nd.distance_transform_edt(a[..., 3] < 200, return_distances=False, return_indices=True)
    b = np.where(a[..., 3:] >= 200, a[..., :3], a[j[0], j[1], :3])
    Image.fromarray(np.dstack([b, a[..., 3]]).astype('uint8'), 'RGBA').save(DATA / 'helaian.webp', quality=84, method=6)
    return daun


def tikar(nama, daun, jumlah, panjang, benih, gelap):
    """Daun ditumpuk dari yang paling bawah dan gelap ke yang paling atas dan terang."""
    n = 1024
    acak = random.Random(benih)
    lem = Image.new('RGB', (n, n), gelap)
    for i in range(jumlah):
        f = i / jumlah
        d = daun[acak.randrange(len(daun))]
        l = panjang * acak.uniform(0.7, 1.25)
        q = d.resize((max(4, int(l * d.width / d.height * acak.uniform(0.75, 1))), int(l)), 1)
        q = q.rotate(acak.uniform(0, 360), expand=True, resample=3)
        a = np.asarray(q, 'float32').copy()
        k = (0.26 + 0.86 * f ** 1.2) * acak.uniform(0.8, 1.2)
        a[..., :3] = np.clip(a[..., :3] * k * [acak.uniform(0.9, 1.2), 1, acak.uniform(0.8, 1.05)], 0, 255)
        q = Image.fromarray(a.astype('uint8'), 'RGBA')
        bayang = Image.new('RGBA', q.size, (6, 12, 4, 0))
        bayang.putalpha(q.getchannel('A').point(lambda v: int(v * 0.45)))
        x, y = acak.randrange(n), acak.randrange(n)
        for ox in (0, -n):
            for oy in (0, -n):
                lem.paste(bayang, (x + ox + 5, y + oy + 6), bayang)
                lem.paste(q, (x + ox, y + oy), q)
    lem.resize((640, 640), 1).save(DATA / nama, quality=78, method=6)


def kerikil():
    """Butir batu beda ukuran bertumpuk; tiap butir terang di sisi atas dan membayangi sekitarnya."""
    n = 1024
    acak = random.Random(6)
    lem = Image.new('RGB', (n, n), (44, 42, 38))
    d = ImageDraw.Draw(lem, 'RGBA')
    for i in range(9000):
        x, y, r = acak.randrange(n), acak.randrange(n), acak.uniform(6, 15) * (1.25 - 0.4 * i / 9000)
        a, k = acak.uniform(0, 6.28), acak.uniform(88, 178) * (0.62 + 0.38 * i / 9000)
        w = (k * acak.uniform(0.98, 1.06), k * 0.98, k * acak.uniform(0.86, 0.98))
        sudut = [(a + j * 0.7854, r * acak.uniform(0.7, 1.1) * (1 if j % 4 < 2 else 0.8)) for j in range(8)]
        for ox in (0, n, -n):
            for oy in (0, n, -n):
                if not (-20 < x + ox < n + 20 and -20 < y + oy < n + 20):
                    continue
                for geser, m, c in ((3, 1.08, (12, 12, 10, 120)), (0, 1, tuple(int(v * 0.74) for v in w) + (255,)),
                                    (-1.6, 0.78, tuple(int(v) for v in w) + (255,)),
                                    (-3, 0.42, tuple(int(min(255, v * 1.12)) for v in w) + (255,))):
                    d.polygon([(x + ox + geser + m * q * math.cos(e), y + oy + geser + m * q * math.sin(e)) for e, q in sudut], fill=c)
    lem.resize((640, 640), 1).save(DATA / 'kerikil.webp', quality=76, method=6)


def serasah():
    """Serasah berranting ditimpa daun lapuk merah di sebagian tempat, lalu warnanya dibawa ke tanah merah."""
    a = np.asarray(Image.open(SUMBER / 'tex_forest_leaves_04.jpg').convert('RGB'), 'float32')
    b = np.asarray(Image.open(SUMBER / 'tex_dry_decay_leaves.jpg').convert('RGB'), 'float32')
    r = nd.gaussian_filter(np.random.default_rng(8).normal(size=a.shape[:2]), 60, mode='wrap')
    t = np.clip(r / r.std() * 0.5 - 0.1, 0, 0.45)[..., None]
    c = (a * (1 - t) + b * t * 0.9) * np.array([0.78, 0.84, 0.95])
    c = c * 0.62 + c.mean(-1, keepdims=True) * 0.38 * np.array([1.06, 0.99, 0.9])
    Image.fromarray(c.clip(0, 255).astype('uint8')).resize((768, 768), 1).save(DATA / 'serasah.webp', quality=68, method=6)


def utama():
    kerikil()
    serasah()
    tanahmerah()
    d = helaian()
    lonjong = [d[4].resize((230, 512), 1), d[5].resize((330, 512), 1), d[6].resize((380, 512), 1), d[4].resize((230, 512), 1)]
    tikar('rimbun.webp', lonjong, 3000, 74, 3, (16, 18, 10))
    tikar('rumpun.webp', [d[2].resize((96, 512), 1), d[3].resize((80, 512), 1), d[2].resize((96, 512), 1)], 4200, 118, 5, (18, 18, 10))


utama()
