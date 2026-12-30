# Bentuk dekat untuk pohon impostor: susunan yang sama dengan susun-pohon.py, tetapi tiap daun jadi satu bidang bergambar dan hanya daun yang kelihatan dari luar yang diambil.
#   python3 -I alat/tanaman/dekat-pohon.py <folder unduhan> <folder kerja> <folder keluaran> <daun per pohon>
# Keluaran: dekat.bin (dibaca maps/telyu/tampilan/impostor.js) dan dekat.webp (2 x 2 gambar daun dan kulit, beralfa).
#   dekat.bin: panjang kepala (uint32), kepala JSON, lalu tiap jenis: daun 15 bait (letak int16 x3, putaran int8 x4, ukuran, nomor gambar, langit, arah tajuk int8 x2) urut dari yang paling lama tampil, titik kayu 11 bait, indeks uint16,
#   ranting 15 bait (pangkal dan ujung int16 x3, jari-jari pangkal dan ujung, langit) urut dari yang paling besar. Ranting tipis dari model aslinya terlalu berat, jadi gugus daun disambung lagi ke dahan terdekat dengan ranting sederhana.
import sys, os, json, math, numpy as np
from PIL import Image, ImageDraw
D, K, O, NL = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4]); G = 56; acak = np.random.default_rng(7)
s = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'susun-pohon.py')).read(); sys.argv = ['', D, K]; exec(s[:s.index('for n in sys.argv[3:]')])
def kelompok(J, m): # nomor bagian yang bersambung
    l = np.arange(m)
    while True:
        o = l.copy(); a = np.minimum.reduce([l[J[:, 0]], l[J[:, 1]], l[J[:, 2]]])
        for e in range(3): np.minimum.at(l, J[:, e], a)
        l = l[l]
        if (o == l).all(): return np.unique(l, return_inverse=True)[1].reshape(-1)
kartu, petak = {}, [] # petak: (gambar, u0, v0, u1, v1, tinggi banding lebar, setengah lebar tengah)
def daunnya(a, mesh):
    if (a, mesh) in kartu: return kartu[a, mesh]
    H = []
    for p in model(a, mesh):
        if p['j'] != 'daun': continue
        P, U, I = p['P'].astype(np.float64), p['U'].astype(np.float64), p['I'].reshape(-1, 3); q = np.unique((P * 20000).round().astype(np.int64) @ np.array([1, 1 << 21, 1 << 42]), return_inverse=True)[1].reshape(-1)
        l = kelompok(q[I], q.max() + 1)[q]; k = l.max() + 1; n = np.bincount(l, minlength=k).astype(float); lo, hi = np.full((k, 2), 9.), np.full((k, 2), -9.); np.minimum.at(lo, l, U); np.maximum.at(hi, l, U)
        S = lambda w: np.bincount(l, w, k); X = np.c_[U - ((lo + hi) / 2)[l], np.ones(len(U))]; A = np.zeros((k, 3, 3)); B = np.zeros((k, 3, 3))
        for i in range(3):
            for j in range(3): A[:, i, j] = S(X[:, i] * X[:, j]); B[:, i, j] = S(X[:, i] * P[:, j])
        A += np.eye(3) * 1e-9; C = np.linalg.solve(A, B); sisa = np.sqrt(S(((X[:, None] @ C[l])[:, 0] - P).__pow__(2).sum(1)) / n); u, v, c = C[:, 0] * ((hi - lo)[:, :1] / 2), C[:, 1] * ((hi - lo)[:, 1:] / 2), C[:, 2]; bs = np.linalg.norm(u, axis=1); ok = (sisa < .4 * bs) & (bs > .004) & (np.linalg.norm(v, axis=1) > .003)
        if a == 'tree_small_02': ok &= ~(((lo[:, 0] > .39) & (lo[:, 0] < .53)) | ((lo[:, 0] < .3) & ((hi - lo)[:, 1] > .5))) # tangkai, bukan daun
        kunci = np.unique((np.c_[lo, hi] * 40).round().astype(int), axis=0, return_inverse=True)[1].reshape(-1); no = np.zeros(k, int)
        for t in np.unique(kunci):
            w = kunci == t
            if not (w & ok).any(): continue
            uu, vv = np.linalg.norm(u[w & ok], axis=1), np.linalg.norm(v[w & ok], axis=1); no[w] = 0; petak.append(0)
        print(a, mesh, 'daun', k, 'dipakai', int(ok.sum()), 'petak', len(np.unique(kunci)), 'ukuran', np.median(bs).round(3), flush=True); H.append((c[ok], u[ok], v[ok], no[ok]))
    kartu[a, mesh] = [np.concatenate(q) for q in zip(*H)]; return kartu[a, mesh]
class Pohon:
    def __init__(s): s.d = []; s.k = []
    def tempel(s, aset, mesh=0, bagian=('daun', 'ranting', 'batang', 'kayu'), skala=1., putar=0., geser=(0, 0, 0), miring=0., bentuk=None, warna=(1, 1, 1), pusat=(0, 0), sisa=None):
        S = np.array(skala if hasattr(skala, '__len__') else [skala] * 3); c, e = math.cos(putar), math.sin(putar); R = np.array([[c, 0, e], [0, 1, 0], [-e, 0, c]])
        def ke(P): P = (P - np.array([pusat[0], 0, pusat[1]])) * S; P = bentuk(P) if bentuk is not None else P; return P @ R.T + np.array(geser)
        if 'daun' in bagian: c, u, v, no = daunnya(aset, mesh); s.d.append((ke(c), (u * S) @ R.T, (v * S) @ R.T, no))
        for p in model(aset, mesh):
            if p['j'] in bagian and p['j'] != 'daun': s.k.append((ke(p['P'].astype(np.float64)), p['I'].reshape(-1, 3), p['j']))
    def simpan(s, nama): semua(nama, s)
def kabur(A, n):
    for _ in range(n):
        for e in range(3): a = np.moveaxis(A, e, 0); A = np.moveaxis(.5 * a + .25 * (np.concatenate([a[:1], a[:-1]]) + np.concatenate([a[1:], a[-1:]])), 0, e)
    return A
def tertutup(J, C, sel): # ranting yang lebih tipis dari selnya gepeng jadi lembaran segitiga: yang bersisi terbuka dibuang, kecuali yang setipis ranting
    E = np.sort(J[:, [0, 1, 1, 2, 2, 0]].reshape(-1, 2), 1); _, k, n = np.unique(E @ np.array([1, 1 << 24]), return_inverse=True, return_counts=True); buka = (n[k.reshape(-1)] == 1).reshape(-1, 3).any(1)
    p = C[J]; sisi = np.linalg.norm(p - np.roll(p, 1, 1), axis=2).max(1); tebal = np.linalg.norm(np.cross(p[:, 1] - p[:, 0], p[:, 2] - p[:, 0]), axis=1) / np.maximum(sisi, 1e-9); return J[~buka | (tebal < .22 * sel)]
def utuh(J, C): # serpihan yang tertinggal sendirian dibuang
    if not len(J): return J
    z = kelompok(J, len(C)); k = np.unique(J); lo, hi = np.full((z.max() + 1, 3), 9.), np.full((z.max() + 1, 3), -9.); np.minimum.at(lo, z[k], C[k]); np.maximum.at(hi, z[k], C[k]); return J[(np.linalg.norm(hi - lo, axis=1) > .3)[z[J[:, 0]]]]
hasil = {}; isi = []
def cahaya(c, luas, gd_di=None): # kerapatan daun per kotak, arah luar tajuk, dan langit yang terlihat; c sudah dalam satuan bola pohon
    ki = lambda p: np.clip(((p * .5 + .5) * G).astype(int), 0, G - 1); q = ki(c); rapat = np.zeros((G,) * 3); np.add.at(rapat, (q[:, 0], q[:, 1], q[:, 2]), luas * .62 * (G / 2) ** 2); rapat = kabur(rapat, 1); g = np.stack(np.gradient(kabur(rapat, 7)), -1) * -1; g /= np.maximum(np.linalg.norm(g, axis=-1, keepdims=True), 1e-9)
    m = np.stack(np.meshgrid(*[(np.arange(G) + .5) / G * 2 - 1] * 3, indexing='ij'), -1).reshape(-1, 3); langit = np.zeros(len(m)); jml = 0; buka = np.zeros(len(m))
    for i in range(60):
        y = (i + .5) / 40 if i < 40 else -(i - 39.5) / 20; a = i * 2.399963; r = math.sqrt(1 - y * y); d = np.array([r * math.cos(a), y, r * math.sin(a)]); t = np.zeros(len(m))
        for w in range(1, 40): p = m + d * (w * 2.4 / G); ada = (np.abs(p) < 1).all(1); z = ki(p); t += rapat[z[:, 0], z[:, 1], z[:, 2]] * 1.2 * ada
        e = np.exp(-.38 * t); buka = np.maximum(buka, np.exp(-.9 * t))
        if i < 40: b = .35 + .65 * y; langit += b * e; jml += b
    langit = (langit / jml).reshape(rapat.shape); buka = buka.reshape(rapat.shape); di = lambda p: langit[tuple(ki(p).T)]; gd = g[q[:, 0], q[:, 1], q[:, 2]]; return gd, di(c + gd * 1.2 / G), buka[q[:, 0], q[:, 1], q[:, 2]], di
def tulisJenis(nama, info, c, u, v, no, L, gd, PK, IK, R, di):
    n = len(c); us = np.linalg.norm(u, axis=1); X = u / us[:, None]; V = v - X * (v * X).sum(1, keepdims=True); Y = V / np.maximum(np.linalg.norm(V, axis=1, keepdims=True), 1e-9); Z = np.cross(X, Y); M = np.stack([X, Y, Z], -1)
    # matriks ke putaran
    tr = lambda *k: 1 + k[0] * M[:, 0, 0] + k[1] * M[:, 1, 1] + k[2] * M[:, 2, 2]; qq = np.stack([tr(1, -1, -1), tr(-1, 1, -1), tr(-1, -1, 1), tr(1, 1, 1)], -1); k = qq.argmax(1); a = np.sqrt(np.maximum(qq, 0)) / 2; tanda = np.stack([[np.ones(n), M[:, 0, 1] + M[:, 1, 0], M[:, 0, 2] + M[:, 2, 0], M[:, 2, 1] - M[:, 1, 2]], [M[:, 0, 1] + M[:, 1, 0], np.ones(n), M[:, 1, 2] + M[:, 2, 1], M[:, 0, 2] - M[:, 2, 0]], [M[:, 0, 2] + M[:, 2, 0], M[:, 1, 2] + M[:, 2, 1], np.ones(n), M[:, 1, 0] - M[:, 0, 1]], [M[:, 2, 1] - M[:, 1, 2], M[:, 0, 2] - M[:, 2, 0], M[:, 1, 0] - M[:, 0, 1], np.ones(n)]]) ; Q = a * np.where(tanda[k, :, np.arange(n)] < 0, -1, 1)
    maks = float(np.percentile(us * 1, 99.5)); us = np.minimum(us, maks); on = gd / np.maximum(np.abs(gd).sum(1, keepdims=True), 1e-9); ox, oy = on[:, 0], on[:, 2]; bw = on[:, 1] < 0; ox, oy = np.where(bw, (1 - np.abs(oy)) * np.where(ox < 0, -1, 1), ox), np.where(bw, (1 - np.abs(ox)) * np.where(oy < 0, -1, 1), oy)
    urut = acak.permutation(n); T = np.zeros(n, np.dtype([('p', '<i2', 3), ('q', 'i1', 4), ('s', 'u1'), ('n', 'u1'), ('l', 'u1'), ('g', 'i1', 2)])); T['p'] = (np.clip(c, -1, 1) * 32767).round(); T['q'] = (Q * 127).round(); T['s'] = (us / maks * 255).round(); T['n'] = no; T['l'] = (np.clip(L, 0, 1) * 255).round(); T['g'] = np.c_[ox * 127, oy * 127].round(); T = T[urut]
    TK = np.zeros(len(PK), np.dtype([('p', '<i2', 3), ('n', 'i1', 3), ('l', 'u1'), ('x', 'u1')])); IK = np.asarray(IK).reshape(-1, 3)
    if len(PK):
        N = np.zeros_like(PK); fn = np.cross(PK[IK[:, 1]] - PK[IK[:, 0]], PK[IK[:, 2]] - PK[IK[:, 0]])
        for e in range(3): np.add.at(N, IK[:, e], fn)
        N /= np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-12); TK['p'] = (np.clip(PK, -1, 1) * 32767).round(); TK['n'] = (N * 127).round(); TK['l'] = di(PK + N * 1.2 / G) * 255
    R = np.asarray(R, float).reshape(-1, 8); R = R[np.argsort(-(R[:, 6] + R[:, 7]))]; tr = np.zeros(len(R), np.dtype([('p', '<i2', 6), ('r', 'u1', 2), ('l', 'u1')])); mr = float(R[:, 6:].max()) if len(R) else 1.; tr['p'] = (np.clip(R[:, :6], -1, 1) * 32767).round(); tr['r'] = np.maximum(1, (R[:, 6:] / mr * 255).round()); tr['l'] = di((R[:, :3] + R[:, 3:6]) / 2) * 255 if len(R) else 0
    print(nama, 'daun', n, 'setengah lebar', round(float(np.median(us)) * info['R'], 3), 'm; kayu', len(PK), len(IK), 'ranting', len(R), flush=True); assert len(PK) < 65536; hasil[nama] = dict(daun=n, titik=len(PK), segitiga=len(IK), maks=maks, ranting=len(R), jari=mr); isi.append(T.tobytes() + TK.tobytes() + IK.astype('<u2').tobytes() + tr.tobytes())
def sambung(c, PK, info, banyak=1250): # pohon ranting: tiap gugus daun disambung ke dahan atau gugus lain yang terdekat. Hasil: ruas ranting, gugus tiap daun, letak gugus, pangkal ruas menuju gugus itu
    s = .05
    while True:
        k = np.unique(((c + 1) / s).astype(int) @ np.array([1, 1 << 10, 1 << 20]), return_inverse=True, return_counts=True); ada = k[2] >= 3
        if ada.sum() <= banyak: break
        s *= 1.04
    i = k[1].reshape(-1); P = np.stack([np.bincount(i, c[:, e]) for e in range(3)], 1) / k[2][:, None]; nomor = np.where(ada, np.cumsum(ada) - 1, -1)[i]; P = P[ada]; n = len(P); d = np.full(n, 9.); asal = np.zeros(n, int)
    for a in range(0, n, 200): q = np.linalg.norm(P[a:a + 200, None] - PK[None], axis=2); d[a:a + 200] = q.min(1); asal[a:a + 200] = -1 - q.argmin(1)
    panjang = np.zeros(n); sudah = np.zeros(n, bool); urut = []; biaya = d.copy()
    for _ in range(n):
        j = int(np.where(sudah, 9e9, biaya).argmin()); sudah[j] = True; urut.append(j); panjang[j] = biaya[j]; q = np.linalg.norm(P - P[j], axis=1); b = q + .35 * panjang[j]; m = ~sudah & (b < biaya); biaya[m] = b[m]; asal[m] = j; d[m] = q[m]
    beban = np.ones(n)
    for j in urut[::-1]:
        if asal[j] >= 0: beban[asal[j]] += beban[j]
    r = lambda b: (.0032 + .0030 * np.sqrt(b)) / info['R']; o = []; pangkal = np.zeros((n, 3))
    for j in range(n):
        a = PK[-1 - asal[j]] if asal[j] < 0 else P[asal[j]]; b = P[j]; l = np.linalg.norm(b - a); t = (a + b) / 2 + acak.normal(size=3) * l * .09; ra, rb = r(beban[j]) * 1.15, r(beban[j]) * .8; pangkal[j] = t if l > .05 else a
        if l > .05: o += [(*a, *t, ra, (ra + rb) / 2), (*t, *b, (ra + rb) / 2, rb)]
        else: o.append((*a, *b, ra, rb))
    return o, nomor, P, pangkal
def tanaman(nama, o): # susunan dari tanaman-lain.py: semua helainya dipakai
    info = json.load(open(f'{K}/{nama}/info.json')); R, y0 = info['R'], np.array([0, info['y0'], 0]); c, u, v = (np.array(q) for q in zip(*o.h)); c = (c - y0) / R; u = u / R; v = v / R; luas = 4 * np.linalg.norm(np.cross(u, v), axis=1) * .5; gd, L, _, di = cahaya(c, luas)
    PK = (np.concatenate(o.kp) - y0) / R if o.kp else np.zeros((0, 3)); IK = np.concatenate(o.ki) if o.ki else np.zeros((0, 3), int); r = np.array(o.r).reshape(-1, 8).copy(); r[:, :3] = (r[:, :3] - y0) / R; r[:, 3:6] = (r[:, 3:6] - y0) / R; r[:, 6:] /= R; tulisJenis(nama, info, c, u, v, np.array(o.n), L, gd, PK, IK, r, di); hasil[nama]['lipat'] = o.lipat
def semua(nama, o):
    info = json.load(open(f'{K}/{nama}/info.json')); n0 = lambda P: (P - np.array([0, info['y0'], 0])) / info['R']; c, u, v, no = (np.concatenate(q) for q in zip(*o.d)); c = n0(c); u = u / info['R']; v = v / info['R']; luas = 4 * np.linalg.norm(np.cross(u, v), axis=1) * .55; gd, L, bk, di = cahaya(c, luas)
    # kayu: titik yang berdekatan disatukan; ranting pendek dibuang
    VK, IK = [], []; nk = 0
    for P, I, j in o.k:
        P = n0(P); sel = .013 if j == 'batang' else .026; kk = np.round(P / sel).astype(np.int64) + 200; r = np.unique(kk @ np.array([1, 1 << 12, 1 << 24]), return_inverse=True)[1].reshape(-1)
        if j != 'batang':
            z = kelompok(r[I], r.max() + 1)[r]; lo, hi = np.full((z.max() + 1, 3), 9.), np.full((z.max() + 1, 3), -9.); np.minimum.at(lo, z, P); np.maximum.at(hi, z, P); I = I[(np.linalg.norm(hi - lo, axis=1) > .28)[z[I[:, 0]]]]
        if not len(I): continue
        J = r[I]; J = J[(J[:, 0] != J[:, 1]) & (J[:, 1] != J[:, 2]) & (J[:, 0] != J[:, 2])]; J = J[np.unique(np.sort(J, 1), axis=0, return_index=True)[1]]; m = r.max() + 1; C = np.stack([np.bincount(r, P[:, e], m) / np.bincount(r, minlength=m) for e in range(3)], 1); J = utuh(tertutup(tertutup(tertutup(J, C, sel), C, sel), C, sel), C); pk, J = np.unique(J, return_inverse=True)
        if not len(pk): continue
        VK.append(C[pk]); IK.append(J.reshape(-1, 3) + nk); nk += len(pk)
    PK, IK = np.concatenate(VK), np.concatenate(IK); s0, r0 = UKURAN[nama]
    # tiap bidang satu ranting berdaun (ranting_daun.py): pangkalnya di ujung atau di sepanjang ranting, arahnya ke salah satu daun aslinya, mukanya ke atas dan ke luar tajuk. Yang dalam tajuk lebih sedikit
    R, gugus, P, pk = sambung(c, PK, info, 1500); b = luas * (.03 + bk) ** 1.4 * (gugus >= 0); e = acak.choice(len(c), NL, False, b / b.sum()); g = gugus[e]; U = acak.uniform; t = U(.25, 1., (NL, 1)) ** .6; p = pk[g] + (P[g] - pk[g]) * t; s = s0 / info['R'] * U(.78, 1.18, NL)
    n1 = lambda v: v / np.maximum(np.linalg.norm(v, axis=1, keepdims=True), 1e-9); q = c[e] - p; x = n1(q + gd[e] * .45 * np.linalg.norm(q, axis=1, keepdims=True) + n1(acak.normal(size=(NL, 3))) * .012 + np.array([0, .004, 0])); z = np.array([0, .75, 0]) + gd[e] * .55 + n1(acak.normal(size=(NL, 3))) * .6; z = n1(z - x * (z * x).sum(1, keepdims=True)); y = np.cross(z, x)
    u = x * s[:, None]; v = y * (s * r0 * U(.85, 1.1, NL))[:, None]; print(nama, len(c), '->', NL, 'gugus', len(P)); tulisJenis(nama, info, p + u * .97, u, v, NAMA.index(nama) * 8 + acak.integers(0, 8, NL), L[e], gd[e], PK, IK, R, di); hasil[nama]['lipat'] = 2
def tulis(berkas, petak):
    assert len(petak) < 256; kepala = json.dumps(dict(jenis=hasil, petak=[[round(float(x), 4) for x in p] for p in petak]), separators=(',', ':')).encode(); kepala += b' ' * (-len(kepala) % 4); os.makedirs(O, exist_ok=True); open(f'{O}/{berkas}', 'wb').write(np.uint32(len(kepala)).tobytes() + kepala + b''.join(isi)); print(berkas, os.path.getsize(f'{O}/{berkas}') // 1024, 'KB')
# ---------- susunan pohon
NAMA = ['payung', 'bulat', 'lobus', 'tinggi', 'kerucut']; UKURAN = {'payung': (.25, .92), 'bulat': (.20, .92), 'lobus': (.18, .92), 'tinggi': (.19, .92), 'kerucut': (.165, .92)} # setengah panjang ranting (meter) dan lebarnya
for n in NAMA: globals()[n]()
# ---------- gambar ranting: 8 x 5 petak 256 titik, satu baris tiap pohon. Warna rata-ratanya disamakan dengan daun di foto kelilingnya
SINI = os.path.dirname(os.path.abspath(__file__)); exec(open(f'{SINI}/ranting_daun.py').read()); L1 = {k: v for k, v in HELAI.items()}; t = open(f'{SINI}/tanaman-lain.py').read(); exec(t[t.index('def sumber'):t.index('def daun()')]); HELAI.update(L1)
A = {a: potongan(a) for a in ('island_tree_01', 'tree_small_02', 'searsia_lucida')}; Rn = np.random.default_rng(5); lin = lambda c: np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4); srg = lambda c: np.where(c <= .0031308, c * 12.92, 1.055 * np.maximum(c, 1e-9) ** (1 / 2.4) - .055)
def rata(a): # warna rata-rata daun aslinya (linear)
    p = [p for p in model(a) if p['j'] == 'daun'][0]; t = np.asarray(Image.open(p['t']).convert('RGB').resize((512, 512), Image.LANCZOS)) / 255.; m = np.asarray(Image.open(p['a']).convert('L').resize((512, 512), Image.LANCZOS)) / 255.; k = Image.new('L', (512, 512)); d = ImageDraw.Draw(k)
    for q in np.unique((p['U'][p['I'].reshape(-1, 3)] * 511).round().astype(np.int16).reshape(-1, 6), axis=0): d.polygon(q.tolist(), fill=255)
    m = (m * np.asarray(k) / 255.)[..., None]; return (lin(t) * m).sum((0, 1)) / m.sum()
BUAT = [('jacaranda_tree', lambda: bersirip(Rn, A['searsia_lucida'], 256, 256, 9, 17)), ('island_tree_01', lambda: ranting(Rn, A['island_tree_01'], 256, 256, 34, 54, (.8, 1.))), ('tree_small_02', lambda: ranting(Rn, A['tree_small_02'], 256, 256, 38, 44, (.85, 1.05), 4)), ('island_tree_02', lambda: ranting(Rn, A['island_tree_01'], 256, 256, 48, 54, (.55, .75), 4)), ('searsia_burchellii', lambda: ranting(Rn, A['searsia_lucida'], 256, 256, 64, 38, (.55, .75), 5))]
C, AL, AR = np.zeros((1280, 2048, 3)), np.zeros((1280, 2048, 1)), np.zeros((1280, 2048, 3)); petak = []
for j, (a, f) in enumerate(BUAT):
    H = [f().hasil() for _ in range(8)]; w = sum(lin(c / np.maximum(q, 1e-6)).__mul__(q).sum((0, 1)) for c, q, _ in H) / sum(q.sum() for _, q, _ in H); k = rata(a) / w; print(a, 'kali', k.round(2), 'tutupan', [round(float(q.mean()), 2) for _, q, _ in H], tutupan(H[0][1]))
    for i, (c, q, n) in enumerate(H): z = np.s_[j * 256:j * 256 + 256, i * 256:i * 256 + 256]; C[z] = np.clip(srg(lin(c / np.maximum(q, 1e-6)) * k), 0, 1) * q; AL[z] = q; AR[z] = n; petak.append([0, (i * 256 + 1) / 2048, (j * 256 + 1) / 1280, (i * 256 + 255) / 2048, (j * 256 + 255) / 1280, 1.])
tulis('dekat.bin', petak); tulisGambar(f'{O}/dekat', C, AL, AR); print(len(petak), 'petak', {f: os.path.getsize(f'{O}/{f}') // 1024 for f in ('dekat.bin', 'dekat.webp', 'dekat-arah.webp')})
