#!/usr/bin/env python3
"""Daun taman Masjid Syamsul Ulum untuk maps/telyu/data/dalam/, seluruhnya dari hitungan dan daun CC0 di rambat.webp.

    python3 -I alat/bahan/taman.py

- helaian.webp  empat helai berdampingan: pakis, pakis sarang burung, daun pita (ruellia), daun pita bertepi pucat (lili paris)
- rimbun.webp   hamparan daun lebar yang rapat, berulang mulus
- rumpun.webp   hamparan daun pita yang rapat, berulang mulus
- kerikil.webp  kerikil abu yang rapat, berulang mulus
Tidak memakai foto kampus. Perlu pillow dan numpy.
"""
import math
import pathlib
import random

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

DATA = pathlib.Path(__file__).resolve().parents[2] / 'maps/telyu/data/dalam'
SS = 3


def serat(w, h, benih):
    """Corak halus memanjang, supaya permukaan daun tidak rata."""
    r = np.random.default_rng(benih)
    a = Image.fromarray((r.random((h // 24, w // 3)) * 255).astype('uint8')).resize((w, h), 3)
    return np.asarray(a, 'float32') / 255 - 0.5


def pakis(w, h):
    g = Image.new('RGBA', (w * SS, h * SS), (60, 104, 34, 0))
    d = ImageDraw.Draw(g)
    acak = random.Random(4)
    x0 = w * SS / 2
    for i in range(46):
        e = (i + 0.5) / 46
        y = (1 - e) * h * SS
        l = w * SS * 0.49 * min(1, (e + 0.05) * 5) ** 0.7 * (1 - e) ** 0.62 * acak.uniform(0.92, 1.06)
        for s in (-1, 1):
            naik = 0.34 + 0.35 * e
            tebal = h * SS / 46 * 0.44
            c = acak.uniform(0.82, 1.15)
            warna = (int(74 * c), int(122 * c), int(40 * c), 255)
            # anak daun bergerigi: deret tonjolan yang mengecil ke ujung
            for k in range(14):
                f = k / 14
                x, yy = x0 + s * l * f, y - l * naik * f
                r = tebal * (1 - f) ** 0.55 * 0.86
                d.ellipse((x - l / 15, yy - r, x + l / 15, yy + r), fill=warna)
            d.line((x0, y, x0 + s * l * 0.95, y - l * naik * 0.95), fill=(46, 84, 26, 255), width=SS)
    d.line((x0, h * SS, x0, h * SS * 0.02), fill=(88, 96, 44, 255), width=4 * SS)
    return g.resize((w, h), 1)


def bilah(w, h, bentuk, warna, tulang, benih, tepi=None, ombak=0.0):
    y, x = np.mgrid[0:h, 0:w].astype('float32')
    e = 1 - (y + 0.5) / h
    s = (x + 0.5) / w * 2 - 1
    r = np.random.default_rng(benih)
    goyang = sum(np.sin(e * f + r.random() * 6) * a for f, a in ((19, 0.5), (34, 0.35), (53, 0.2)))
    lebar = bentuk(e) * (1 + ombak * goyang)
    q = np.abs(s) / np.maximum(lebar, 1e-3)
    alfa = np.clip((1 - q) * lebar * w / 2 + 0.5, 0, 1)
    k = 0.86 + 0.28 * serat(w, h, benih) + 0.16 * (1 - q)
    # tulang samping miring ke ujung
    k += 0.05 * np.sin((e * h - np.abs(s) * w * 0.55) * 0.55)
    c = np.array(warna, 'float32')[None, None] * k[..., None]
    t = np.exp(-((s / 0.07) ** 2))[..., None]
    c = c * (1 - t) + np.array(tulang, 'float32') * t
    if tepi is not None:
        t = np.clip((q - 0.62) * 7, 0, 1)[..., None]
        c = c * (1 - t) + np.array(tepi, 'float32') * t
    return Image.fromarray(np.dstack([np.clip(c, 0, 255), alfa * 255]).astype('uint8'), 'RGBA')


def helaian():
    w, h = 128, 512
    lem = Image.new('RGBA', (w * 4, h), (70, 110, 40, 0))
    lem.paste(pakis(w, h), (0, 0))
    lem.paste(bilah(w, h, lambda e: 0.86 * np.clip(e * 3 + 0.16, 0, 1) ** 0.6 * np.clip((1 - e) * 5, 0, 1) ** 0.6,
                    (104, 160, 46), (52, 62, 26), 7, ombak=0.09), (w, 0))
    lem.paste(bilah(w, h, lambda e: 0.6 * np.clip(e * 4, 0.12, 1) * np.clip((1 - e) * 1.9, 0, 1) ** 0.8,
                    (58, 98, 44), (116, 142, 84), 8, ombak=0.02), (2 * w, 0))
    lem.paste(bilah(w, h, lambda e: 0.5 * np.clip((1 - e) * 1.6, 0, 1) ** 0.8,
                    (92, 132, 60), (120, 156, 86), 9, tepi=(204, 206, 150)), (3 * w, 0))
    # warna di luar daun disamakan supaya tepinya tidak bergaris terang
    a = np.asarray(lem, 'float32')
    al = a[..., 3:] / 255
    kabur = np.asarray(Image.fromarray((a * np.concatenate([al.repeat(3, 2), np.ones_like(al)], 2)).astype('uint8'), 'RGBA')
                       .filter(ImageFilter.GaussianBlur(9)), 'float32')
    isi = kabur[..., :3] / np.maximum(kabur[..., 3:] / 255, 0.02)
    b = np.where(al > 0.3, a[..., :3], np.clip(isi, 0, 255))
    Image.fromarray(np.dstack([b, a[..., 3]]).astype('uint8'), 'RGBA').save(DATA / 'helaian.webp', quality=86, method=6)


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
    lem.resize((640, 640), 1).save(DATA / nama, quality=80, method=6)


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


def utama():
    kerikil()
    helaian()
    r = Image.open(DATA / 'rambat.webp').convert('RGBA')
    s = r.width // 4
    lebar = []
    for i in range(4):
        d = r.crop((i * s, s, (i + 1) * s, 2 * s))
        a = np.asarray(d, 'float32').copy()
        a[..., :3] = np.clip(a[..., :3] * [1.25, 1.3, 1.0], 0, 255)
        lebar.append(Image.fromarray(a.astype('uint8'), 'RGBA'))
    tikar('rimbun.webp', lebar, 2600, 92, 3, (14, 22, 8))
    h = Image.open(DATA / 'helaian.webp').convert('RGBA')
    tikar('rumpun.webp', [h.crop((256, 0, 384, 512))], 3600, 120, 5, (14, 22, 8))


utama()
