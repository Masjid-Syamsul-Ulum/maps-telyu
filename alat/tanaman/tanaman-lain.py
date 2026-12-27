# Tanaman yang bukan pohon besar untuk impostor.js: ketapang bertingkat, pohon berdaun menjari, perdu plaza, tanaman selokan, belukar, dan ilalang.
# Rangkanya disusun menurut bentuk di rekaman, daunnya potongan foto dari model Poly Haven (CC0). Bentuk dekat dan bentuk yang dipotret berasal dari susunan yang sama.
#   python3 -I alat/tanaman/tanaman-lain.py <folder unduhan> <folder kerja> <folder keluaran> daun            -> lain.webp (gambar daun) dan lain-arah.webp (kemiringan tiap helai)
#   python3 -I alat/tanaman/tanaman-lain.py <folder unduhan> <folder kerja> <folder keluaran> susun [jenis]   -> <kerja>/<jenis>/pohon.bin (untuk potret-pohon.cpp, 9 x 9 x 160) dan lain.bin
#   python3 -I alat/tanaman/tanaman-lain.py <folder unduhan> <folder kerja> <folder keluaran> kemas           -> kecil1-*.webp sampai kecil3-*.webp (empat jenis per lembar)
import sys, os, json, math, numpy as np
from PIL import Image, ImageDraw
D, K, O, KERJA = sys.argv[1:5]; SINI = os.path.dirname(os.path.abspath(__file__)); PILIH = sys.argv[5:]; exec(open(f'{SINI}/ranting_daun.py').read())
JENIS = ['ketapang', 'ketapanglebat', 'ketapangmuda', 'jari', 'perdu', 'selokan', 'belukar', 'ilalang', 'ketapangdua', 'perdudua', 'jaridua', 'belukardua'] # yang berakhiran dua: bentuk lain dari jenis yang sama
Rg = np.random.default_rng(11); U = lambda a, b, n=None: Rg.uniform(a, b, n); sin, cos, pi = math.sin, math.cos, math.pi; V = lambda *a: np.array(a, float)
satu = lambda v: v / max(1e-9, np.linalg.norm(v)); arah = lambda y, e: V(cos(y) * cos(e), sin(e), sin(y) * cos(e)); ATAS = V(0, 1, 0)

# ---------- gambar daun: 4 x 4 petak 256 titik. Pangkal selalu di kiri, ujung di kanan
def sumber(a, saring=''): # foto beserta alfanya; petunjuk pelukis di luar segitiga daunnya dibuang
    g = json.load(open(f'{D}/{a}/{a}.gltf')); B = np.memmap(f'{D}/{a}/{a}.bin', dtype=np.uint8, mode='r'); T = {5123: np.uint16, 5125: np.uint32, 5126: np.float32}
    def ambil(i): c = g['accessors'][i]; v = g['bufferViews'][c['bufferView']]; n = {'SCALAR': 1, 'VEC2': 2}[c['type']]; o = v.get('byteOffset', 0) + c.get('byteOffset', 0); t = T[c['componentType']]; return np.frombuffer(B[o:o + c['count'] * n * np.dtype(t).itemsize].tobytes(), t).reshape(-1, n)
    m = Image.new('L', (1024, 1024)); d = ImageDraw.Draw(m)
    for q in g['meshes']:
        for p in q['primitives']:
            if saring and saring not in g['materials'][p['material']]['name']: continue
            for t in np.unique((np.mod(ambil(p['attributes']['TEXCOORD_0']), 1.0001)[ambil(p['indices']).reshape(-1, 3).astype(int)] * 1024).round().astype(np.int16).reshape(-1, 6), axis=0):
                if np.ptp(t[::2]) < 512 and np.ptp(t[1::2]) < 512: d.polygon(t.tolist(), fill=255)
    f = sorted([x for x in os.listdir(f'{D}/{a}/textures') if 'diff' in x and 'dry' not in x and 'bark' not in x], key=lambda x: 'leaves' not in x)[0]; al = [x for x in os.listdir(f'{D}/{a}') if x.lower().endswith('alpha.png')][0]
    r = np.asarray(Image.open(f'{D}/{a}/textures/{f}').convert('RGB').resize((1024, 1024))); A = np.asarray(Image.open(f'{D}/{a}/{al}').convert('L').resize((1024, 1024))); return Image.fromarray(np.dstack([r, np.where(np.asarray(m) > 0, A, 0)]).astype(np.uint8), 'RGBA')
HELAI |= { # asal: [(pangkal x, y, ujung x, y, setengah lebar potongan)], titik di gambar 1024
    'shrub_04': [(138, 326, 220, 106, 56), (586, 334, 554, 82, 50), (306, 934, 290, 660, 52), (464, 946, 430, 720, 54), (626, 898, 600, 704, 50), (686, 594, 644, 400, 50)],
    'searsia_lucida': [(60, 82, 192, 212, 44), (230, 170, 340, 76, 36), (286, 216, 452, 144, 46), (34, 216, 174, 396, 58), (188, 244, 330, 404, 56), (374, 386, 510, 236, 50), (528, 204, 580, 30, 40)],
    'shrub_02': [(266, 876, 244, 300, 72), (574, 870, 576, 326, 56), (806, 836, 704, 420, 44), (952, 836, 854, 416, 44)],
    'weed_plant_02': [(760, 144, 244, 114, 150), (900, 590, 148, 726, 150), (930, 912, 350, 974, 120), (740, 404, 272, 380, 72)],
    'shrub_01': [(610, 408, 582, 16, 132), (374, 824, 344, 420, 144), (834, 788, 880, 404, 118), (844, 358, 804, 132, 80)],
    'nettle_plant': [(512, 850, 496, 636, 116), (330, 378, 30, 360, 90), (170, 160, 20, 130, 96)],
    'grass_medium_01': [(780, 732, 22, 712, 130), (840, 160, 255, 330, 190), (777, 202, 770, 578, 11), (806, 624, 806, 198, 10), (832, 628, 832, 200, 11), (752, 608, 748, 218, 10), (772, 578, 777, 202, 11), (882, 670, 872, 240, 12), (948, 588, 890, 184, 24), (978, 570, 984, 230, 30), (565, 612, 540, 318, 60)]}
def satuPulau(im, runcing=False): # hanya potongan terbesar; helai tetangga yang ikut terpotong dibuang. runcing: ujung rumput dibuat lancip
    r = np.asarray(im).copy(); m = r[..., 3] > 90; l = np.where(m, np.arange(m.size).reshape(m.shape) + 1, 0)
    while True:
        o = l; q = np.pad(l, 1); l = np.where(m, np.maximum.reduce([l, q[:-2, 1:-1], q[2:, 1:-1], q[1:-1, :-2], q[1:-1, 2:]]), 0); f = np.r_[0, l.reshape(-1)]; l = np.where(m, np.maximum(l, f[l]), 0)
        if (l == o).all(): break
    b = np.bincount(l[m]); k = l == b.argmax(); q = np.pad(k, 1); k = k | q[:-2, 1:-1] | q[2:, 1:-1] | q[1:-1, :-2] | q[1:-1, 2:]; r[..., 3] = np.where(k, r[..., 3], 0)
    if runcing: h, w = r.shape[:2]; y, x = np.mgrid[:h, :w]; c = (r[..., 3] * y).sum(0) / np.maximum(r[..., 3].sum(0), 1); r[..., 3] = np.where(abs(y - c) < h * .5 * np.clip((1 - x / w) * 2.2, 0, 1) + .3, r[..., 3], 0)
    return Image.fromarray(r, 'RGBA')
def potongan(a, gelap=False): # semua helai tunggal dari satu model: 400 titik panjang, pangkal di kiri tengah
    S = sumber(a, 'leaves' if a in ('searsia_lucida', 'island_tree_01', 'tree_small_02') else ''); o = []
    for x0, y0, x1, y1, w in HELAI[a]: e = np.array([x1 - x0, y1 - y0], float); n = np.array([-e[1], e[0]]) / np.hypot(*e); W = 400; h = max(8, int(round(W * 2 * w / np.hypot(*e)))); M = (e[0] / W, 2 * w * n[0] / h, x0 - n[0] * w, e[1] / W, 2 * w * n[1] / h, y0 - n[1] * w); o.append(satuPulau(S.transform((W, h), Image.AFFINE, M, Image.BICUBIC), a.startswith('grass') and w < 40))
    return o
def daun():
    H = {a: potongan(a) for a in HELAI if a not in ('island_tree_01', 'tree_small_02')}
    Z = 2; G = Image.new('RGBA', (1024 * Z, 1024 * Z)); PT = []; SISIP = []; lin = lambda c: np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4); srg = lambda c: np.where(c <= .0031308, c * 12.92, 1.055 * np.maximum(c, 1e-9) ** (1 / 2.4) - .055)
    def baris(j, h, f, uk, rata): # empat ranting berdaun (ranting_daun.py) dengan warna rata-rata yang sama
        Q = [f(k).hasil() for k in range(4)]; w = sum((lin(c / np.maximum(a, 1e-6)) * a).sum((0, 1)) for c, a, _ in Q) / sum(a.sum() for _, a, _ in Q)
        for k, (c, a, n) in enumerate(Q): PT.append([0, (k * 256 + 1) / 1024, (j + 1) / 1024, (k * 256 + 255) / 1024, (j + h - 1) / 1024, h / 256, uk]); SISIP.append((k * 256, j, np.clip(srg(lin(c / np.maximum(a, 1e-6)) * rata / w), 0, 1) * a, a, n))
        print('tutupan', uk, [round(float(a.mean()), 2) for _, a, _ in Q], tutupan(Q[0][1]))
    def cap(C, h, x, y, a, L, lb=1., k=1., t=(1, 1, 1)): # tempel satu helai: pangkal di x y, arah a, panjang L, lebar x lb
        w0, h0 = h.size; s = L / w0; c, e = cos(a), sin(a); hs = h0 * s * lb; R = int(math.hypot(L, hs) + 4); X, Y = int(x) - R, int(y) - R; fx, fy = x - X, y - Y
        q = h.transform((2 * R, 2 * R), Image.AFFINE, (c / s, e / s, -(c * fx + e * fy) / s, -e / (s * lb), c / (s * lb), (e * fx - c * fy) / (s * lb) + h0 / 2), Image.BICUBIC)
        r = np.asarray(q).astype(float); r[..., :3] = np.clip(r[..., :3] * k * np.array(t), 0, 255); q = Image.fromarray(r.astype(np.uint8), 'RGBA'); C.alpha_composite(q, (max(0, X), max(0, Y)), (max(0, -X), max(0, -Y)))
    def tangkai(C, P, w, c): ImageDraw.Draw(C).line([tuple(p) for p in P], fill=c + (255,), width=w, joint='curve')
    def pasang(C, i, j, w, h, uk): PT.append([0, (i + 2) / 1024, (j + 2) / 1024, (i + w - 2) / 1024, (j + h - 2) / 1024, (h - 4) / (w - 4), uk]); G.paste(C, (i * Z, j * Z))
    pil = lambda a: H[a][int(U(0, len(H[a])))]
    # 0..3 ranting ketapang kencana: helai bulat telur sungsang yang kecil, mengumpul di ujung tunas pendek, langit terlihat di selanya. 4..7 ranting perdu: helai lonjong kecil berhadapan, rapat
    baris(0, 160, lambda k: ranting(Rg, H['shrub_04'], 256, 160, 34, 34, (.66, .88), 5, kayu=(70, 54, 42), tebal=2.4, roset=3), 0, (.150, .172, .056))
    baris(160, 192, lambda k: ranting(Rg, H['searsia_lucida'], 256, 192, 62, 46, (.6, .82), 5, kayu=(78, 56, 42)), 1, (.1296, .1547, .033))
    for k in range(8): # 8..15 helai pohon berdaun menjari: sempit panjang, hijau keperakan
        C = Image.new('RGBA', (256 * Z, 56 * Z)); h = H['shrub_02'][k % 4]; cap(C, h, 2 * Z, 28 * Z, 0, 250 * Z, min(.95, 52 * 400 / 250 / h.size[1]), U(.85, 1.15), (U(.95, 1.08), 1, U(.85, .98))); pasang(C, k % 4 * 256, 352 + k // 4 * 56, 256, 56, 2)
    for k in range(4): # 16..19 helai lebar panjang untuk tanaman selokan
        C = Image.new('RGBA', (256 * Z, 96 * Z)); h = H['weed_plant_02'][k]; cap(C, h, 1 * Z, 48 * Z, 0, 253 * Z, min(1., 92 * 400 / 253 / h.size[1]), U(.9, 1.1), (.95, 1, .8)); pasang(C, k * 256, 464, 256, 96, 3)
    baris(560, 208, lambda k: ranting(Rg, H['shrub_01'] if k % 2 == 0 else H['searsia_lucida'], 256, 208, 34 if k % 2 == 0 else 44, 52, (.62, .85), 4, kayu=(92, 80, 52)), 4, (.062, .092, .0165)) # 20..23 ranting belukar
    for k in range(4): # 24..27 berkas rumput tinggi, pangkal di kiri
        C = Image.new('RGBA', (256 * Z, 256 * Z)); m = 128 * Z
        for i in range(34): h = H['grass_medium_01'][int(U(2, 9)) if i > 3 else int(U(0, 2))]; cap(C, h, U(0, 8) * Z, m + U(-16, 16) * Z, U(-.48, .48) * (1 if i > 3 else .6), U(120, 246) * Z, U(.6, 1.) if i > 3 else .8, U(.75, 1.35), (U(.9, 1.15), 1, U(.6, .9)))
        if k > 1:
            for i in range(3): cap(C, H['grass_medium_01'][9 + i % 2], U(70, 120) * Z, m + U(-20, 20) * Z, U(-.3, .3), U(90, 125) * Z, .9, 1.3, (1.25, 1.1, .8))
        pasang(C, k * 256, 768, 256, 256, 5)
    a = np.asarray(G).astype(np.float64).reshape(1024, Z, 1024, Z, 4); al = a[..., 3:] / 255; w = (a[..., :3] * al).sum((1, 3)) / np.maximum(al.sum((1, 3)), 1e-6); al = al.mean((1, 3))
    c = w / 255 * al; n = np.full((1024, 1024, 3), .5); n[:512, :, 2] = np.repeat(np.repeat(Rg.random((8, 8)), 64, 0), 128, 1); n = n * al
    for x, y, c1, a1, n1 in SISIP: z = np.s_[y:y + a1.shape[0], x:x + 256]; c[z], al[z], n[z] = c1, a1, n1
    os.makedirs(O, exist_ok=True); Image.fromarray((np.dstack([isiLuar(c, al), al]) * 255).round().clip(0, 255).astype(np.uint8), 'RGBA').save(f'{K}/lain.png'); tulisGambar(f'{O}/lain', c, al, n); json.dump(PT, open(f'{K}/petak.json', 'w')); print('lain.webp', os.path.getsize(f'{O}/lain.webp') // 1024, 'KB', len(PT), 'petak')

# ---------- perakit: helai (tengah, setengah panjang, setengah lebar, nomor gambar), kayu (jaring), ranting (ruas)
class Tanaman:
    def __init__(s, lipat=0): s.h, s.n, s.kp, s.ki, s.r, s.nk, s.lipat = [], [], [], [], [], 0, lipat
    def helai(s, p, e, l, kel, atas=None, putar=0.): # p pangkal, e arah, l panjang; sisi depannya menghadap ke atas
        e = satu(e); a = ATAS if atas is None else atas; w = np.cross(a, e); w = satu(w if np.linalg.norm(w) > .05 else np.cross(V(1, 0, .3), e)); z = np.cross(e, w); w = w * cos(putar) + z * sin(putar); no = int(Rg.choice(KEL[kel])); s.h.append((p + e * l / 2, e * l / 2, w * l / 2 * PT[no][5])); s.n.append(no)
    def pipa(s, P, r, sisi=8, benjol=.06, f=0.): # r: jari-jari tiap titik. Batangnya tidak bulat sempurna
        P = np.asarray(P, float); n = len(P); T = np.gradient(P, axis=0); T /= np.maximum(np.linalg.norm(T, axis=1, keepdims=True), 1e-9); a0 = satu(np.cross(T[0], V(.3, .1, 1))); Q = []; pj = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]
        for i in range(n):
            a0 = satu(a0 - T[i] * (a0 @ T[i])); b = np.cross(T[i], a0)
            for j in range(sisi): t = j / sisi * 2 * pi; y = pj[i]; k = 1 + benjol * (sin(2 * t + y * 3.1 + f) + .7 * sin(3 * t - y * 7.3 + f * 2) + .6 * sin(t + y * 17 + f * 3)); Q.append(P[i] + (a0 * cos(t) + b * sin(t)) * r[i] * k)
        J = [(i * sisi + j, i * sisi + (j + 1) % sisi, (i + 1) * sisi + j) for i in range(n - 1) for j in range(sisi)] + [(i * sisi + (j + 1) % sisi, (i + 1) * sisi + (j + 1) % sisi, (i + 1) * sisi + j) for i in range(n - 1) for j in range(sisi)]
        s.kp.append(np.array(Q)); s.ki.append(np.array(J, int) + s.nk); s.nk += len(Q)
    def ranting(s, P, r0, r1):
        for i in range(len(P) - 1): t = i / (len(P) - 1); u = (i + 1) / (len(P) - 1); s.r.append((*P[i], *P[i + 1], r0 + (r1 - r0) * t, r0 + (r1 - r0) * u))
KEL = {'ket': range(0, 4), 'perdu': range(4, 8), 'jari': range(8, 16), 'selokan': range(16, 20), 'belukar': range(20, 24), 'nettle': [21, 23], 'ilalang': [24, 24, 24, 25, 25, 25, 26, 27]}
def jalur(p, y, e, L, n, naik=0., liuk=.06):
    o = [np.array(p, float)]
    for _ in range(n): o.append(o[-1] + arah(y, e) * L / n); y += U(-liuk, liuk); e += naik / n + U(-liuk, liuk) * .7
    return np.array(o)
def pada(P, t): f = min(len(P) - 1.0001, max(0, t) * (len(P) - 1)); i = int(f); return P[i] + (P[i + 1] - P[i]) * (f - i), satu(P[i + 1] - P[i])
def rapat(P, n): t = np.linspace(0, 1, n); return np.array([pada(P, x)[0] for x in t])

def ketapangan(fork, arms, rb, rantingan, l0, renggang, lebar=.36, awal=.12, puncak=.7): # arms: tinggi dari cabang, sudut, elevasi, panjang
    o = Tanaman(); B = np.array([[0, -.06, 0], [.012, fork * .22, .01], [-.02, fork * .5, .02], [.02, fork * .78, -.01], [.0, fork, 0], [.03, fork + puncak * .6, .02], [.0, fork + puncak, 0]]); t = rapat(B, 26); y = np.maximum(0, t[:, 1]); o.pipa(t, rb * (1 - .55 * y / (fork + puncak)) * (1 + .75 * np.exp(-y / .10)), 10, .055)
    for h, yaw, el, LL in arms:
        p0 = pada(B, 0)[0] * 0 + V(0, fork + h, 0); P = jalur(p0, yaw, el - .03, LL, 9, .13, .05); r0 = rb * .34 * math.sqrt(LL / 3) + .006; o.pipa(P, np.linspace(r0, .005, 10), 6, .05, yaw)
        d = LL * awal; j = int(U(0, 6))
        while d < LL * .985:
            t = d / LL; q, dr = pada(P, t); sm = satu(V(-dr[2], 0, dr[0])); s = 1 if j % 2 else -1; kecil = 1 - .30 * t; tegak = j % 4 == 3
            if tegak: l2 = U(.16, .55) * (1 - t) ** .6 + .07; e = dr * U(.6, 1) + sm * U(-.4, .4) + ATAS * U(.25, .5)
            else: l2 = LL * lebar * (1 - t) ** .75 * min(1, .35 + t * 2.) * U(.5, 1.2) + .06; sd = U(.55, .95); e = dr * cos(sd) + sm * s * sin(sd) + ATAS * U(-.02, .16)
            e = satu(e); Q = jalur(q, math.atan2(e[2], e[0]), math.asin(np.clip(e[1], -1, 1)), l2, 3, .10, .10)
            if l2 > .14: o.ranting(Q, .0035 + .005 * l2, .0022)
            a = .01; i = j # helaian menyusur rantingnya, diputar ke segala arah, jadi tiap ranting berupa bulu yang sempit dan langit terlihat di selanya
            while a < l2:
                p, f = pada(Q, a / l2); le = satu(V(-f[2], 0, f[0])); z = 1 if i % 2 else -1; g = f + le * z * U(.05, .55) + ATAS * U(-.10, .28); o.helai(p - satu(g) * .01, g, l0 * U(.75, 1.2) * kecil, 'ket', putar=U(-1.2, 1.2)); a += renggang * U(.7, 1.3); i += 1
            p, f = pada(Q, 1); o.helai(p - f * .03, f, l0 * U(.8, 1.2) * kecil, 'ket', putar=U(-.5, .5)); d += rantingan * U(.7, 1.3) * (1 - .3 * t); j += 1
        for i in range(4): p, f = pada(P, .94 + .02 * i); o.helai(p, f + V(U(-.4, .4), U(-.1, .3), U(-.4, .4)), l0 * U(.7, 1.1), 'ket')
    return o
ukur = lambda y0, A: [(h, math.radians(y0 + f), e, l) for h, f, e, l in A]
def lengan(L, y0): # [tinggi, jumlah, elevasi, panjang]
    A = []
    for h, n, e, l in L: A += [(h + U(-.08, .12), y0 + i * 2 * pi / n + U(-.25, .25), e + U(-.09, .09), l * U(.84, 1.12)) for i in range(n)]; y0 += pi / n + U(-.3, .3)
    return A
def ketapang(): return ketapangan(2.7, ukur(-144.3, [[0, 178, .48, 3.3], [.3, 188, .80, 2.9], [.5, 164, .95, 3.0], [.65, 95, 1.15, 2.5], [.1, 4, .75, 3.6], [0, -14, .42, 2.5], [.05, 122, .36, 3.1], [.12, 62, .46, 3.2], [.15, 238, .4, 3.2], [.2, 298, .5, 3.3], [.4, 332, .8, 2.8], [.3, 213, .64, 2.7], [.35, 35, .72, 2.5], [-.95, 270, .30, 1.3], [-.9, 40, .28, 1.5]]), .075, .125, .32, .080, .42)
def ketapanglebat(): return ketapangan(2.5, lengan([[-.1, 5, .10, 4.4], [.35, 5, .30, 4.6], [.9, 5, .52, 4.0], [1.5, 4, .85, 2.9]], .4), .115, .15, .32, .092, .36, .07, 1.5)
def ketapangdua(): return ketapangan(2.35, lengan([[-.55, 2, .22, 1.7], [-.1, 4, .16, 3.4], [.55, 4, .30, 3.5], [1.25, 4, .46, 2.8], [1.95, 3, .66, 2.0]], 1.7), .085, .14, .33, .090, .40, .10, 2.1) # bertingkat jelas, sela antar tingkatnya lebar
def ketapangmuda(): return ketapangan(1.45, lengan([[-.1, 4, .30, 1.45], [.25, 4, .52, 1.4], [.65, 3, .85, 1.2]], .9), .040, .11, .245, .068, .50, .08, .7)
def perdunya(H, W, y0, batang, lekuk, bentuk, ranting, isi, celah): # pucuk merah: batang pendek terlihat, tajuk bulat telur bergumpal, sela gelap di antara gumpalnya
    o = Tanaman(); r = lambda t: W * math.sin(pi * min(1, max(0, t)) ** bentuk) ** .62; G = [(U(0, 6.28), U(.0, .95), U(.10, .34), U(.20, .38)) for _ in range(lekuk)]; C = [V(U(-1, 1), U(-.1, 1.), U(-1, 1)) for _ in range(celah)]
    def kulit(a, t): return max(.10, r(t) * (.66 + sum(k * math.exp(-(((a - b + pi) % (2 * pi) - pi) ** 2 + ((t - c) * 2.6) ** 2) / w ** 2) for b, c, k, w in G)))
    B = [jalur((U(-.07, .07) * (batang > 1), -.05, U(-.07, .07) * (batang > 1)), i * 2 * pi / batang + U(-.4, .4), 1.25 if batang > 1 else 1.5, H * .74, 8, .15, .09) for i in range(batang)]
    for i, P in enumerate(B): o.pipa(P, np.linspace(.050 / batang ** .4, .008, 9), 8, .09, i)
    for i in range(ranting): # tiap cabang membawa segerombol ranting berdaun di separuh luarnya
        t = (i + U(0, 1)) / ranting; a = i * 2.39996 + U(-.3, .3); R = kulit(a, t); d = satu(V(cos(a), (t - .40) * 1.8, sin(a))); e = V(cos(a) * R * .86, y0 + t * (H - y0) * .97 + U(-.05, .03), sin(a) * R * .86)
        if any(np.linalg.norm(d - satu(c)) < .30 for c in C) : e = e * V(.62, 1, .62)
        P = B[i % batang]; q, _ = pada(P, min(1, .34 + .62 * t * U(.7, 1))); m = (q * .55 + e * .45) + V(U(-.05, .05), U(-.10, .0), U(-.05, .05)); L = np.array([q, m, e]); o.ranting(L, .0085, .003)
        for k in range(isi): f = U(.55, 1.) if k % 5 else U(.2, .5); p, h = pada(L, f); g = d * U(.5, 1.) + ATAS * U(.0, .75) + V(U(-.8, .8), U(-.45, .45), U(-.8, .8)); o.helai(p, g, U(.17, .27), 'perdu', d * .8 + ATAS * .5 + V(U(-.5, .5), U(-.2, .4), U(-.5, .5)), U(-.6, .6))
    for i in range(26): # tunas liar yang belum dipangkas
        t = U(.30, 1.); a = U(0, 6.28); R = kulit(a, t) * .86; p = V(cos(a) * R, y0 + t * (H - y0), sin(a) * R); g = satu(V(cos(a) * .6 * (1.2 - t), 1, sin(a) * .6 * (1.2 - t))); L = U(.12, .30); o.ranting(np.array([p - g * .1, p + g * L]), .004, .002)
        for k in range(4): o.helai(p + g * L * k / 4, g + V(U(-.7, .7), U(-.1, .4), U(-.7, .7)), U(.14, .20), 'perdu', putar=U(-.6, .6))
    return o
def perdu(): return perdunya(2.5, 1.12, .58, 2, 24, .74, 430, 9, 5)
def perdudua(): return perdunya(2.75, 1.08, .74, 3, 13, .90, 360, 9, 9)
def jarinya(B, C, L0, padat): # batang bengkok pucat, tajuk beberapa gumpal, daun menjari sempit keperakan
    o = Tanaman(1); B = np.array(B); t = rapat(B, 30); y = np.maximum(0, t[:, 1]); o.pipa(t, .056 * (1 - .25 * y / 1.75) * (1 + .5 * np.exp(-y / .07)) * (1 + .07 * np.sin(y * 9) + .06 * np.sin(y * 23 + 1)), 14, .05); pucuk = []
    for i, (yw, el, L, dari) in enumerate(C):
        P = jalur(pada(B, dari)[0], yw, el, L * .72, 6, .15, .16); o.pipa(rapat(P, 12), np.linspace(.040, .012, 12), 8, .09, i); pucuk.append((P[-1], .42))
        for j in range(3): q, d = pada(P, U(.5, .95)); e = q + (arah(yw + (j - 1) * 1.5 + U(-.4, .4), U(.1, .9))) * U(.22, .42); o.ranting(np.array([q, (q + e) / 2 + V(0, .03, 0), e]), .011, .006); pucuk.append((e, .30))
    for c, R in pucuk:
        n = int(padat * (R / .32) ** 1.3)
        for i in range(n): # tiap tangkai membawa lima sampai tujuh helai
            d = arah(i * 2.39996 + U(-.4, .4), math.asin(np.clip(1 - 1.55 * (i + U(0, 1)) / n, -1, 1))); q = c + d * R * U(.35, 1.); o.ranting(np.array([c + d * R * .1, q]), .0032, .0022); s = satu(np.cross(d, V(.2, 1, .1))); b = np.cross(d, s); m = int(U(5, 8)); f = U(0, 6.28); L = L0 * U(.8, 1.25)
            for k in range(m): w = f + k / m * 2 * pi + U(-.2, .2); g = d * U(.15, .6) + (s * cos(w) + b * sin(w)) * 1. - ATAS * U(.0, .45); o.helai(q, g, L * U(.7, 1.12), 'jari', d + ATAS * .3)
    return o
def jari(): return jarinya([[0, -.08, 0], [.03, .3, .01], [.10, .65, .03], [.16, 1.0, 0], [.27, 1.42, -.03], [.33, 1.75, .02]], [(2.6, 1.0, .95, .97), (.3, .75, 1.05, .97), (1.5, .95, 1.35, .97), (-1.6, .8, 1.0, .97), (.1, .55, .95, .78), (4.0, 1.2, 1.35, .97)], .145, 31)
def jaridua(): return jarinya([[0, -.08, 0], [-.04, .35, .02], [-.05, .7, .05], [.02, 1.05, .06], [.10, 1.35, .0], [.08, 1.6, -.05]], [(.4, 1.15, 1.7, .97), (2.2, .7, 1.2, .9), (4.1, .85, 1.45, .97), (5.3, .45, 1.0, .72), (3.1, 1.3, 2.0, .97)], .155, 30)
def selokan(): # rumpun berdaun lebar panjang yang tumbuh rapat di sepanjang pagar
    o = Tanaman(1)
    for i in range(20):
        a = i * 2.4 + U(-.4, .4); d = .42 * math.sqrt(U(0, 1)); H = U(.45, 1.0) * (1.1 - .6 * d); P = jalur((cos(a) * d, -.04, sin(a) * d), a, U(1.15, 1.5), H, 4, -.1, .10); o.ranting(P, .010, .004)
        for j in range(int(8 + H * 7)): t = U(.12, 1); p, f = pada(P, t); b = a + j * 2.5 + U(-.5, .5); o.helai(p, arah(b, U(.15, 1.15) if t < .8 else U(.8, 1.4)), U(.20, .38) * (1.1 - .3 * t), 'selokan')
    return o
def belukar(): # perdu liar bercabang dari pangkal, tidak pernah bulat
    o = Tanaman()
    for i in range(16):
        a = i * 2.4 + U(-.5, .5); d = U(.03, .45); H = U(.5, 1.75) * (1.05 - .35 * (i % 3) / 2); P = jalur((cos(a) * d, -.05, sin(a) * d), a, U(.7, 1.45), H, 6, -.25, .18); o.pipa(P, np.linspace(.016, .005, 7), 5, .06)
        for j in range(int(12 + 12 * H)):
            t = U(.18, 1); p, f = pada(P, t); e = satu(f * .5 + arah(U(0, 6.28), U(-.2, 1.0))); l = U(.14, .42) * (1.2 - .6 * t); Q = np.array([p, p + e * l]); o.ranting(Q, .005, .0025)
            for k in range(4): q = p + e * l * (.3 + .23 * k); o.helai(q, e * .7 + arah(U(0, 6.28), U(-.4, .9)), U(.17, .30), 'belukar', putar=U(-.6, .6))
    return o
def belukardua(): # anak pohon berbatang satu yang dahannya bertingkat dan tidak seimbang
    o = Tanaman(); B = jalur((0, -.05, 0), .7, 1.36, 2.0, 9, .1, .10); o.pipa(rapat(B, 16), np.linspace(.028, .006, 16), 7, .07)
    for i in range(20):
        t = .20 + .80 * i / 19; q, _ = pada(B, t); a = i * 2.4 + U(-.5, .5); L = (.95 - .70 * t) * U(.5, 1.15); P = jalur(q, a, U(.1, .75), L, 4, .1, .16); o.ranting(P, .009, .003)
        for j in range(int(14 + 58 * L)): f = U(.25, 1.); p, h = pada(P, f); e = h * .6 + arah(U(0, 6.28), U(-.4, .9)); m = p + satu(e) * U(.0, .10); o.helai(m, e, U(.17, .28), 'belukar', putar=U(-.5, .5))
    return o
def ilalang(): # rumput tinggi yang jarang: helainya tegak dan tidak sama tinggi, tanahnya terlihat di sela, tepinya menipis
    o = Tanaman()
    for i in range(120): a = i * 2.39996 + U(-.7, .7); d = .72 * ((i + .5) / 120) ** .62; H = U(.30, .92) * U(.75, 1.) * (1.08 - .55 * d); o.helai(V(cos(a) * d, -.05, sin(a) * d), arah(a + U(-1.6, 1.6), U(1.02, 1.5)), H, 'ilalang', V(cos(a), .2, sin(a)), U(-1.5, 1.5))
    return o

def simpan(nama, o): # yang dipotret: helai jadi dua segitiga (terlipat di tulangnya kalau lipat), kayu dan ranting jadi jaring
    c, u, v = (np.array(q) for q in zip(*o.h)); n = len(c); z = np.cross(u, v); z /= np.maximum(np.linalg.norm(z, axis=1, keepdims=True), 1e-9); lv = np.linalg.norm(v, axis=1, keepdims=True); no = np.array(o.n); pt = np.array(PT)[no]; f = lv * (.45 if o.lipat else 0); t = np.linalg.norm(u, axis=1, keepdims=True) * (.22 if o.lipat else 0)
    P, N, W = [], [], []
    for e in (-1, 1):
        for g in (-1, 0, 1): P.append(c + u * e + v * g + z * (f * abs(g) - (t if e > 0 else 0))); q = z - (v / np.maximum(lv, 1e-9)) * g * (.42 if o.lipat else 0); N.append(q / np.linalg.norm(q, axis=1, keepdims=True)); W.append(np.c_[pt[:, 1] + (pt[:, 3] - pt[:, 1]) * (e + 1) / 2, pt[:, 2] + (pt[:, 4] - pt[:, 2]) * (g + 1) / 2])
    P, N, W = (np.stack(q, 1).reshape(n * 6, -1) for q in (P, N, W)); I = (np.arange(n)[:, None, None] * 6 + np.array([[0, 3, 1], [1, 3, 4], [1, 4, 2], [2, 4, 5]])).reshape(-1, 3); T = np.zeros(len(I), np.uint8)
    q = o.kp + [np.zeros((0, 3))]; J = list(o.ki); k = o.nk; TR = [] # ranting: prisma bersisi tiga
    for r in o.r: a, b = V(*r[:3]), V(*r[3:6]); d = satu(b - a); s = satu(np.cross(d, V(.31, .2, .93))); w = np.cross(d, s); TR.append([x + (s * cos(g) + w * sin(g)) * h for x, h in ((a, r[6]), (b, r[7])) for g in (0, 2.0944, 4.18879)]); J.append(np.array([[0, 1, 3], [1, 4, 3], [1, 2, 4], [2, 5, 4], [2, 0, 5], [0, 3, 5]]) + k); k += 6
    PK = np.concatenate(q + [np.array(TR).reshape(-1, 3)]); PK[:, 1] = np.maximum(PK[:, 1], -.1)
    if len(J): J = np.concatenate(J); NK = np.zeros_like(PK); fn = np.cross(PK[J[:, 1]] - PK[J[:, 0]], PK[J[:, 2]] - PK[J[:, 0]]); [np.add.at(NK, J[:, e], fn) for e in range(3)]; NK /= np.maximum(np.linalg.norm(NK, axis=1, keepdims=True), 1e-12); UK = np.c_[np.arctan2(PK[:, 2], PK[:, 0]) * .3 + PK[:, 0], PK[:, 1] * 1.5]; I = np.r_[I, J + len(P)]; T = np.r_[T, np.ones(len(J), np.uint8)]; P, N, W = np.r_[P, PK], np.r_[N, NK], np.r_[W, UK]
    A = P; top = float(A[:, 1].max()); y0 = top / 2; r = np.hypot(c[:, 0], c[:, 2]); info = dict(H=float(np.percentile(c[:, 1] + abs(u[:, 1]), 99.5)), Rm=float(np.percentile(r, 96)), y0=y0, R=float(np.sqrt(A[:, 0] ** 2 + (A[:, 1] - y0) ** 2 + A[:, 2] ** 2).max()) * 1.005, top=top)
    os.makedirs(f'{K}/{nama}', exist_ok=True); json.dump(info, open(f'{K}/{nama}/info.json', 'w')); kulit = np.asarray(Image.open([f'{D}/searsia_lucida/textures/{x}' for x in os.listdir(f'{D}/searsia_lucida/textures') if 'diff' in x][0]).convert('RGB').crop((700, 250, 1000, 900)).resize((1024, 512))); kulit = np.concatenate([kulit, kulit[::-1]])
    with open(f'{K}/{nama}/pohon.bin', 'wb') as F:
        np.array([len(P), len(I), 2], np.int32).tofile(F); np.array([info['R'], y0], np.float32).tofile(F); [x.astype(np.float32).tofile(F) for x in (P, N, W)]; I.astype(np.uint32).tofile(F); T.tofile(F)
        for d, w, g in ((1, (1, 1, 1), np.asarray(Image.open(f'{K}/lain.png'))), (0, (2., 1.9, 1.75) if nama == 'jari' else (1, 1, 1), np.dstack([kulit, np.full((1024, 1024), 255, np.uint8)]))): np.array([d], np.int32).tofile(F); np.array(w, np.float32).tofile(F); g.astype(np.uint8).tofile(F)
    print(nama, 'helai', n, 'segitiga', len(I), {k: round(v, 3) for k, v in info.items()}, flush=True)

if KERJA == 'daun': daun()
if KERJA == 'susun':
    PT = json.load(open(f'{K}/petak.json')); s = open(f'{SINI}/dekat-pohon.py').read(); sys.argv = ['', D, K, O, '99999']; ns = {'__file__': f'{SINI}/dekat-pohon.py'}; exec(s[:s.index('# ---------- susunan pohon')], ns)
    for i, n in enumerate(JENIS):
        Rg = np.random.default_rng(100 + i); o = globals()[n]()
        if not PILIH or n in PILIH: simpan(n, o)
        ns['tanaman'](n, o)
    ns['tulis']('lain.bin', [q[:6] for q in PT])
if KERJA == 'kemas':
    s = open(f'{SINI}/kemas-pohon.py').read(); ns = {}; exec(s[:s.index('K, O, N, S =')], ns); A, L = 1440, 2880; tot = 0
    for i in range(0, len(JENIS), 4):
        al, hl, w, c = np.zeros((L, L), np.uint8), np.full((L, L), 128, np.uint8), np.zeros((L, L, 3), np.uint8), np.full((L, L, 4), 128, np.uint8)
        for j, n in enumerate(JENIS[i:i + 4]):
            z = np.s_[j // 2 * A:j // 2 * A + A, j % 2 * A:j % 2 * A + A]; a = np.fromfile(f'{K}/{n}/alfa.gray', np.uint8).reshape(A, A); w[z] = np.fromfile(f'{K}/{n}/warna.rgb', np.uint8).reshape(A, A, 3); c[z] = np.fromfile(f'{K}/{n}/rinci.rgba', np.uint8).reshape(A, A, 4); al[z] = a; g = ns['halus'](w[z], a, c[z]); g[a < 4] = .5; hl[z] = (g * 255).round()
        n = f'{O}/kecil{i // 4 + 1}'; h = L // 2; c = c.reshape(h, 2, h, 2, 4).astype(np.float32).mean((1, 3)).round().astype(np.uint8); r = np.block([[c[..., 0], c[..., 1]], [c[..., 2], c[..., 3]]])
        for x, im, q in (('alfa', Image.fromarray(al), 38), ('halus', Image.fromarray(hl), 24), ('rinci', Image.fromarray(r), 48), ('warna-s', Image.fromarray(w).resize((h, h), Image.BOX), 60)): im.save(f'{n}-{x}.webp', quality=q, method=6); tot += os.path.getsize(f'{n}-{x}.webp'); print(n, x, os.path.getsize(f'{n}-{x}.webp') // 1024, flush=True)
    print('total KB', tot // 1024); print(json.dumps({n: {k: round(v, 3) for k, v in json.load(open(f'{K}/{n}/info.json')).items() if k != 'top'} for n in JENIS}))
