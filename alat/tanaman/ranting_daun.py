# Menyusun gambar ranting berdaun untuk pohon dekat (dipakai dekat-pohon.py dan tanaman-lain.py): satu bidang = satu ranting berisi belasan helai berukuran wajar, bukan satu helai yang dibesarkan.
# Tiap helai dibaca dari foto daun CC0, dilengkungkan, dimiringkan, dan dilipat di tulangnya; helai di atas menjatuhkan bayangan ke yang di bawahnya.
# Hasil: warna beralfa, dan arah (merah hijau = kemiringan helai di bidang gambar, biru = undian helai).
import math, numpy as np
from PIL import Image, ImageDraw, ImageFilter
Z = 3 # titik kerja per titik gambar
def kecilkan(h, L): # potongan helai seukuran yang dipakai, supaya halus
    s = min(1., L / h.size[0]); return np.asarray(h.resize((max(4, round(h.size[0] * s)), max(4, round(h.size[1] * s))), Image.LANCZOS)).astype(np.float32) / 255
class Ranting:
    def __init__(s, w, h, R): s.w, s.h, s.R = w * Z, h * Z, R; s.c = np.zeros((s.h, s.w, 3), np.float32); s.a = np.zeros((s.h, s.w), np.float32); s.n = np.zeros((s.h, s.w, 3), np.float32); s.n[..., 2] = .5; s.min = np.ones((s.h, s.w), np.float32)
    def tumpuk(s, x0, y0, a, c, n, bayang=0.): # tempel satu lapis di kotak yang pangkalnya x0 y0
        H, W = a.shape; X0, Y0, X1, Y1 = max(0, x0), max(0, y0), min(s.w, x0 + W), min(s.h, y0 + H)
        if X1 <= X0 or Y1 <= Y0: return
        z = np.s_[Y0:Y1, X0:X1]; q = np.s_[Y0 - y0:Y1 - y0, X0 - x0:X1 - x0]
        if bayang:
            b = np.asarray(Image.fromarray((a * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(3.2 * Z / 3 * 2)), np.float32) / 255; b = np.roll(b, (3 * Z, Z), (0, 1)); s.c[z] *= (1 - bayang * b[q])[..., None]
        a = a[q][..., None]; s.c[z] = s.c[z] * (1 - a) + c[q] * a; s.n[z] = s.n[z] * (1 - a) + n[q] * a; s.a[z] = s.a[z] * (1 - a[..., 0]) + a[..., 0]
    def helai(s, h, x, y, arah, L, lebar=1., terang=1., rona=(1, 1, 1), tunduk=0., guling=0., lipat=.3, lengkung=0., bayang=.42): # x y L dalam titik gambar; tunduk, guling: radian
        R = s.R; L = L * Z; Lt = L * max(.35, math.cos(tunduk)); g = kecilkan(h, L); gh, gw = g.shape[:2]; x *= Z; y *= Z; r = int(L * 1.15) + 4; X0, Y0 = int(x) - r, int(y) - r; yy, xx = np.mgrid[0:2 * r, 0:2 * r].astype(np.float32); xx += X0 + .5 - x; yy += Y0 + .5 - y; ca, sa = math.cos(arah), math.sin(arah)
        u = (xx * ca + yy * sa) / Lt; v = (-xx * sa + yy * ca) / L; v = v - lengkung * u * u; kiri, kanan = max(.25, math.cos(guling - lipat)), max(.25, math.cos(guling + lipat)); v = v / np.where(v < 0, kiri, kanan) / lebar
        px, py = u * gw - .5, v * gw + gh / 2 - .5; ix, iy = np.floor(px).astype(int), np.floor(py).astype(int); fx, fy = px - ix, py - iy; o = np.zeros((2 * r, 2 * r, 4), np.float32)
        for dx, dy in ((0, 0), (1, 0), (0, 1), (1, 1)):
            jx, jy = ix + dx, iy + dy; ok = (jx >= 0) & (jx < gw) & (jy >= 0) & (jy < gh); w = (fx if dx else 1 - fx) * (fy if dy else 1 - fy) * ok; t = g[np.clip(jy, 0, gh - 1), np.clip(jx, 0, gw - 1)]; o[..., 3] += w * t[..., 3]
            for k in range(3): o[..., k] += w * t[..., 3] * t[..., k]
        a = o[..., 3]; c = o[..., :3] / np.maximum(a, 1e-4)[..., None]; p = np.sin(np.clip(tunduk + (u - .4) * .9, -1.3, 1.3)); q = np.sin(np.clip(guling + np.where(v < 0, lipat, -lipat), -1.3, 1.3)); n = np.stack([(p * ca - q * sa) * .5 + .5, (p * sa + q * ca) * .5 + .5, np.full_like(p, R.random())], -1)
        s.tumpuk(X0, Y0, np.clip(a * 1.05, 0, 1), np.clip(c * terang * np.array(rona, np.float32) , 0, 1), n, bayang)
    def tangkai(s, P, w0, w1, warna): # P titik gambar; w lebar dalam titik gambar
        P = np.asarray(P, float) * Z; n = max(2, int(np.linalg.norm(np.diff(P, axis=0), axis=1).sum() / 2)); t = np.linspace(0, len(P) - 1.0001, n); i = t.astype(int); Q = P[i] + (P[i + 1] - P[i]) * (t - i)[:, None]; m = np.zeros((s.h, s.w), np.float32)
        for k, (x, y) in enumerate(Q):
            r = (w0 + (w1 - w0) * k / n) * Z / 2; x0, x1, y0, y1 = max(0, int(x - r - 1)), min(s.w, int(x + r + 2)), max(0, int(y - r - 1)), min(s.h, int(y + r + 2))
            if x1 > x0 and y1 > y0: yy, xx = np.mgrid[y0:y1, x0:x1]; m[y0:y1, x0:x1] = np.maximum(m[y0:y1, x0:x1], np.clip(r - np.hypot(xx - x, yy - y) + .5, 0, 1))
        n = np.zeros((s.h, s.w, 3), np.float32) + .5; s.tumpuk(0, 0, m, np.zeros((s.h, s.w, 3), np.float32) + np.array(warna, np.float32) / 255, n)
    def hasil(s): # rgba dan arah pada ukuran akhirnya, warna masih dikali alfa
        k = lambda q: q.reshape(s.h // Z, Z, s.w // Z, Z, -1).mean((1, 3)); a = s.a[..., None]; return k(s.c * a), k(a), k(s.n * a)
def isiLuar(c, a): # titik di luar helai diisi warna sekitarnya supaya tepinya tidak gelap; c sudah dikali a. Sisinya boleh bukan pangkat dua asal habis dibagi dua sampai satuan
    L = [(c, a)]
    while min(L[-1][0].shape[:2]) > 1 and L[-1][0].shape[0] % 2 == 0 and L[-1][0].shape[1] % 2 == 0: p, q = L[-1]; h, w = p.shape[0] // 2, p.shape[1] // 2; L.append((p.reshape(h, 2, w, 2, -1).sum((1, 3)), q.reshape(h, 2, w, 2, 1).sum((1, 3))))
    p, q = L[-1]; r = np.where(q > 1e-6, p / np.maximum(q, 1e-6), p.sum((0, 1)) / max(1e-6, q.sum()))
    for p, q in L[-2::-1]: r = r.repeat(2, 0).repeat(2, 1); m = np.clip(q, 0, 1); r = np.where(q > 1e-6, p / np.maximum(q, 1e-6), 0) * m + r * (1 - m)
    return r
def tulisGambar(nama, c, a, n, mutu=80): # <nama>.webp warna beralfa, <nama>-arah.webp
    r = isiLuar(c, a); Image.fromarray(np.dstack([r, a[..., 0]]).__mul__(255).round().clip(0, 255).astype(np.uint8), 'RGBA').save(nama + '.webp', quality=mutu, method=6, alpha_quality=82, exact=True); Image.fromarray((isiLuar(n, a) * 255).round().clip(0, 255).astype(np.uint8)).save(nama + '-arah.webp', quality=62, method=6)
def tutupan(a, amb=.5): # kali alfa tiap tingkat mip supaya luas yang lolos sama dengan gambar aslinya
    a = a[..., 0]; t = (a > amb).mean(); o = []
    while min(a.shape) > 8: a = a[:a.shape[0] // 2 * 2, :a.shape[1] // 2 * 2]; a = a.reshape(a.shape[0] // 2, 2, a.shape[1] // 2, 2).mean((1, 3)); v = np.sort(a.reshape(-1)); o.append(round(float(amb / max(1e-3, v[int((1 - t) * (len(v) - 1))])), 3))
    return round(float(t), 3), o

# ---------- bentuk ranting
def ranting(R, helai, w, h, n, L, lebar=(.8, 1.), samping=3, sudut=(.45, 1.15), kayu=(92, 74, 54), terang=(.72, 1.2), rona=lambda R: (R.uniform(.93, 1.07), 1, R.uniform(.82, 1.05)), tebal=2.6, roset=0, rapat=1.):
    """w x h titik gambar, pangkal di kiri tengah; n helai sepanjang L titik; samping = banyaknya cabang kecil; roset = helai yang mengumpul di tiap ujung"""
    s = Ranting(w, h, R); U = R.uniform; m = h / 2; n = round(n * U(.8, 1.2)); naik = U(-.10, .10) * h; f = lambda t: (t * w * .80, m + naik * math.sin(t * 2.6) + U(-.4, .4)); T = [f(t) for t in np.linspace(0, 1, 8)]; s.tangkai(T, tebal, tebal * .4, kayu); J = [(T, .10)]; z = 1 if U(0, 1) < .5 else -1
    di = lambda P, t: (lambda q: (P[int(q)][0] + (P[int(q) + 1][0] - P[int(q)][0]) * (q - int(q)), P[int(q)][1] + (P[int(q) + 1][1] - P[int(q)][1]) * (q - int(q)), math.atan2(P[int(q) + 1][1] - P[int(q)][1], P[int(q) + 1][0] - P[int(q)][0])))(min(max(t, 0), .9999) * (len(P) - 1))
    for i in range(samping): # cabang kecil berselang-seling
        t = .16 + .62 * (i + U(-.3, .3)) / max(1, samping - 1) if samping > 1 else .4; x, y, a = di(T, max(.08, t)); z = -z; b = a + z * U(.5, .95); l = h * U(.34, .54) * (1.05 - .45 * t); l = min(l, (w * .90 - x) / max(.2, math.cos(b) + .15), (h * .46 - abs(y - m)) / max(.2, abs(math.sin(b)))); P = [(x + math.cos(b) * l * k / 4 + (k / 4) ** 2 * l * .15, y + math.sin(b) * l * k / 4) for k in range(5)]; s.tangkai(P, tebal * .6, tebal * .3, kayu); J.append((P, .15))
    pj = [math.hypot(P[-1][0] - P[0][0], P[-1][1] - P[0][1]) for P, _ in J]; D = [] # helai dibagi menurut panjang tangkainya
    for (P, t0), l in zip(J, pj):
        k = max(2, round(n * l / sum(pj)))
        for i in range(k): t = t0 + (1 - t0) * (i + U(-.25, .25) + .5) / k; x, y, a = di(P, t); D.append((x, y, a + (1 if i % 2 else -1) * U(*sudut) * (1 - .45 * max(0, t - .5)), L * U(.72, 1.15) * (1 - .22 * t), t))
        x, y, a = di(P, 1); D.append((x, y, a + U(-.2, .2), L * U(.7, 1.), 1.))
        for i in range(roset): D.append((x, y, a + (i / max(1, roset - 1) - .5) * 3.4 + U(-.25, .25), L * U(.75, 1.1), 1.))
    R.shuffle(D); D.sort(key=lambda q: q[4] + U(0, .7)); nD = len(D)
    for i, (x, y, a, l, t) in enumerate(D):
        if not (4 < x + math.cos(a) * l * 1.02 < w - 4 and 4 < y + math.sin(a) * l * 1.02 < h - 4): a = math.atan2(m - y, w * .55 - x) + U(-.5, .5); l *= .8 # helai yang keluar petak dibalik ke dalam, tidak terpotong
        q = i / nD; s.helai(helai[int(R.integers(len(helai)))], x, y, a, l, U(*lebar), U(*terang) * (.70 + .36 * q), rona(R), U(-.75, .75), U(-.65, .65), U(.12, .42), U(-.28, .28))
    return s
def bersirip(R, helai, w, h, n, L, kayu=(120, 116, 62), terang=(.78, 1.15), rona=lambda R: (R.uniform(.94, 1.06), 1, R.uniform(.85, 1.05))): # n tulang daun menyebar, tiap tulang bersirip kecil berpasangan
    s = Ranting(w, h, R); U = R.uniform; m = h / 2; s.tangkai([(0, m), (w * .5, m + U(-6, 6))], 2.6, 1.6, (96, 78, 56)); O = list(range(n)); R.shuffle(O)
    for k, i in enumerate(O):
        x0 = w * (.04 + .42 * i / n); b = (1 if i % 2 else -1) * U(.35, 1.0) * (1.05 - .8 * i / n); l = w * U(.40, .52) * (1 if i else .8); lk = U(-.25, .25); P = [(x0 + math.cos(b + lk * t) * l * t, m + math.sin(b + lk * t) * l * t) for t in np.linspace(0, 1, 9)]; s.tangkai(P, 1.6, .8, kayu); g = (.72 + .36 * k / n) * U(*terang); r = rona(R); j = int(l / (L * .43)); mr, gl = U(-.5, .5), U(-.6, .6)
        for q in range(j):
            t = .10 + .9 * q / j; e = int(min(t, .999) * 8); fr = t * 8 - e; x = P[e][0] + (P[e + 1][0] - P[e][0]) * fr; y = P[e][1] + (P[e + 1][1] - P[e][1]) * fr; a = math.atan2(P[e + 1][1] - P[e][1], P[e + 1][0] - P[e][0])
            for z in (-1, 1):
                if U(0, 1) < .05: continue
                s.helai(helai[int(R.integers(len(helai)))], x, y, a + z * U(.85, 1.2), L * U(.8, 1.1) * (1 - .4 * abs(t - .45)), U(.7, .95), g * U(.86, 1.14), r, mr + U(-.3, .3), gl + z * .2, .15, 0, .22)
    return s

# ---------- helai tunggal dari foto model Poly Haven: (pangkal x, y, ujung x, y, setengah lebar potongan), titik di gambar 1024
HELAI = {
    'island_tree_01': [(100, 410, 92, 24, 76), (280, 400, 282, 24, 98), (608, 370, 588, 56, 76), (770, 420, 720, 24, 76), (92, 996, 86, 644, 92), (322, 1000, 286, 594, 78), (502, 1000, 512, 620, 78)],
    'tree_small_02': [(380, 216, 244, 216, 46), (416, 472, 250, 466, 60), (426, 594, 268, 598, 60), (434, 712, 286, 748, 50), (236, 752, 76, 806, 62), (194, 906, 76, 948, 52)]}
