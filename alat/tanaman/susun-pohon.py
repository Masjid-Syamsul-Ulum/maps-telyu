# Menyusun pohon untuk impostor dari model pohon utuh Poly Haven (CC0): beberapa salinan tajuk ditumpuk jadi satu pohon
# yang rimbunnya seperti pohon kampus, dengan daun berukuran wajar. Hasilnya dibaca potret-pohon.cpp.
#   python3 -I alat/tanaman/susun-pohon.py <folder unduhan> <folder kerja> [jenis ...]
# Folder unduhan berisi <aset>/<aset>.gltf, .bin, textures/, dan alpha.png (gambar alfa daunnya, 2k).
import sys, json, os, math, numpy as np
from PIL import Image
D, K = sys.argv[1:3]
Image.MAX_IMAGE_PIXELS = None
TIPE = {5123: np.uint16, 5125: np.uint32, 5126: np.float32}
def muat(aset, mesh=0):
    g = json.load(open(f'{D}/{aset}/{aset}.gltf')); B = np.memmap(f'{D}/{aset}/{aset}.bin', dtype=np.uint8, mode='r')
    def ambil(i):
        a = g['accessors'][i]; v = g['bufferViews'][a['bufferView']]; n = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3}[a['type']]; o = v.get('byteOffset', 0) + a.get('byteOffset', 0); t = TIPE[a['componentType']]
        return np.frombuffer(B[o:o + a['count'] * n * np.dtype(t).itemsize].tobytes(), t).reshape(-1, n)
    L = []
    for p in g['meshes'][mesh]['primitives']:
        m = g['materials'][p['material']]; nm = m['name']; tx = g['images'][g['textures'][m['pbrMetallicRoughness']['baseColorTexture']['index']]['source']]['uri']
        jenis = 'daun' if 'leaves' in nm else 'ranting' if 'branch' in nm or 'twig' in nm else 'batang'
        if aset.startswith('searsia') and jenis == 'batang': jenis = 'kayu'
        L.append(dict(j=jenis, P=ambil(p['attributes']['POSITION']).astype(np.float32), N=ambil(p['attributes']['NORMAL']).astype(np.float32), U=ambil(p['attributes']['TEXCOORD_0']).astype(np.float32), I=ambil(p['indices']).reshape(-1).astype(np.uint32), t=f'{D}/{aset}/{tx}', a=f'{D}/{aset}/alpha.png' if m.get('alphaMode') == 'BLEND' else None))
    return L
ingat = {}
def model(a, m=0):
    if (a, m) not in ingat: ingat[a, m] = muat(a, m)
    return ingat[a, m]
class Pohon:
    def __init__(s): s.P, s.N, s.U, s.I, s.T, s.tex, s.n = [], [], [], [], [], [], 0
    # tempel satu salinan: pilih bagian, skala (x, y, z), putar, geser, bentuk(P) untuk melengkungkan, warna pengali
    def tempel(s, aset, mesh=0, bagian=('daun', 'ranting', 'batang', 'kayu'), skala=1., putar=0., geser=(0, 0, 0), miring=0., bentuk=None, warna=(1, 1, 1), pusat=(0, 0), sisa=None):
        S = np.array(skala if hasattr(skala, '__len__') else [skala] * 3, np.float32); c, e = math.cos(putar), math.sin(putar); R = np.array([[c, 0, e], [0, 1, 0], [-e, 0, c]], np.float32); c, e = math.cos(miring), math.sin(miring); R = R @ np.array([[c, -e, 0], [e, c, 0], [0, 0, 1]], np.float32)
        for p in model(aset, mesh):
            if p['j'] not in bagian: continue
            P = (p['P'] - np.array([pusat[0], 0, pusat[1]], np.float32)) * S
            if bentuk is not None: P = bentuk(P)
            P = P @ R.T + np.array(geser, np.float32); N = (p['N'] / S) @ R.T; N /= np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-6)
            I = p['I']
            if sisa is not None and p['j'] != 'batang': # buang segitiga di luar batas yang diminta
                q = P[I.reshape(-1, 3)[:, 0]]; I = I.reshape(-1, 3)[sisa(q)].reshape(-1)
            k = (p['t'], p['a'], tuple(warna), p['j'])
            if k not in s.tex: s.tex.append(k)
            s.P.append(P.astype(np.float32)); s.N.append(N.astype(np.float32)); s.U.append(p['U']); s.I.append(I + s.n); s.T.append(np.full(len(I) // 3, s.tex.index(k), np.uint8)); s.n += len(P)
    def simpan(s, nama):
        P, N, U, I, T = (np.concatenate(q) for q in (s.P, s.N, s.U, s.I, s.T)); daun = np.isin(T, [i for i, k in enumerate(s.tex) if k[3] == 'daun']); q = P[I.reshape(-1, 3)[daun][:, 0]]
        # sumbu tajuk ke tengah; tinggi dan jari-jari dicatat untuk penskalaan di map
        lo, hi = np.percentile(q, .4, 0), np.percentile(q, 99.6, 0); r = np.hypot(q[:, 0] - (lo[0] + hi[0]) / 2, q[:, 2] - (lo[2] + hi[2]) / 2)
        info = dict(H=float(np.percentile(q[:, 1], 99.7)), kaki=float(np.percentile(q[:, 1], 3)), Rm=float(np.percentile(r, 96)), cx=float((lo[0] + hi[0]) / 2), cz=float((lo[2] + hi[2]) / 2)); A = P[np.unique(I)]; top = float(A[:, 1].max()); y0 = top / 2
        R = float(np.sqrt(A[:, 0] ** 2 + (A[:, 1] - y0) ** 2 + A[:, 2] ** 2).max()); info.update(R=min(R, float(np.percentile(np.sqrt(A[:, 0] ** 2 + (A[:, 1] - y0) ** 2 + A[:, 2] ** 2), 99.97)) * 1.01), y0=y0, top=top)
        os.makedirs(f'{K}/{nama}', exist_ok=True)
        with open(f'{K}/{nama}/pohon.bin', 'wb') as f:
            np.array([len(P), len(I) // 3, len(s.tex)], np.int32).tofile(f); np.array([info['R'], y0], np.float32).tofile(f); P.tofile(f); N.tofile(f); U.tofile(f); I.tofile(f); T.tofile(f)
            for t, a, w, j in s.tex:
                g = np.asarray(Image.open(t).convert('RGB').resize((1024, 1024), Image.LANCZOS)); al = np.asarray(Image.open(a).convert('L').resize((1024, 1024), Image.LANCZOS)) if a else np.full((1024, 1024), 255, np.uint8)
                np.array([1 if j == 'daun' else 0], np.int32).tofile(f); np.array(w, np.float32).tofile(f); np.dstack([g, al]).tofile(f)
        json.dump(info, open(f'{K}/{nama}/info.json', 'w')); print(nama, len(T), {k: round(v, 2) for k, v in info.items()}, flush=True)
TJ = ('daun', 'ranting', 'kayu')
def payung(): # tajuk lebar berlapis: jacaranda yang tajuknya digepengkan sedikit
    o = Pohon(); f = .46
    def b(P): P = P.copy(); y = P[:, 1]; P[:, 1] = np.where(y > 3.2, 3.2 + (y - 3.2) * .84 , y); return P
    o.tempel('jacaranda_tree', skala=f, bentuk=b, pusat=(0, 0)); o.simpan('payung')
# salinan tajuk (tanpa batang) yang pusatnya diletakkan di (sudut, jarak, tinggi)
PT = {'tree_small_02': (.15, 3.0, .77), 'island_tree_01': (.03, 2.9, -.17), 'island_tree_02': (.07, 2.35, .93), 'searsia_burchellii': (.2, 1.6, .1)}
def tajuk(o, aset, a, d, y, s, putar, mesh=0, tegak=1., warna=(1, 1, 1), x0=0., z0=0.):
    c = PT[aset]; o.tempel(aset, mesh, TJ, (s, s * tegak, s), putar, (math.cos(a) * d + x0, y - c[1] * s * tegak, math.sin(a) * d + z0), pusat=(c[0], c[2]), warna=warna)
def batang(o, sx, sy): o.tempel('tree_small_02', bagian=('batang',), skala=(sx, sy, sx))
def bulat(): # tajuk bulat rapat berdaun lebar gelap
    o = Pohon(); batang(o, 1.3, 1.15); x, z = .13, .9
    for a, d, y, s in [(.3, 1.5, 4.4, 1.35), (2.4, 1.55, 4.2, 1.4), (4.5, 1.5, 4.6, 1.35), (1.2, .15, 6.1, 1.2)]: tajuk(o, 'island_tree_01', a, d, y, s, a * 2.3, tegak=.95, x0=x, z0=z)
    o.simpan('bulat')
def lobus(): # tajuk bergumpal hijau sedang
    o = Pohon(); batang(o, 1.5, 1.2); x, z = .2, 1.
    for a, d, y, s in [(.9, .1, 6.2, 1.4), (.4, 1.75, 4.3, 1.4), (2.5, 1.8, 4.5, 1.45), (4.6, 1.7, 4.0, 1.4)]: tajuk(o, 'tree_small_02', a, d, y, s, a * 1.7, tegak=.95, x0=x, z0=z)
    o.simpan('lobus')
def tinggi(): # tajuk tinggi rapat sampai hampir ke bawah
    o = Pohon(); batang(o, 1.4, 1.7); x, z = .1, .6
    for i, (d, y, s) in enumerate([(1.35, 3.2, 1.2), (1.4, 3.6, 1.25), (1.3, 4.1, 1.2), (1.2, 5.2, 1.25), (1.25, 5.8, 1.2), (1.05, 6.4, 1.15), (.8, 7.4, 1.15), (.75, 8.0, 1.05), (.1, 9.0, .95)]): tajuk(o, 'island_tree_02', i * 2.2, d, y, s, i * 1.9, tegak=1.25, x0=x, z0=z)
    o.simpan('tinggi')
def kerucut(): # meruncing, hijau kelabu berdebu
    o = Pohon(); batang(o, .9, 1.9); x, z = .05, .3
    for i, (d, y, s) in enumerate([(1.0, 2.2, .95), (1.0, 2.5, .95), (.95, 2.9, .95), (.75, 3.9, .85), (.7, 4.6, .8), (.5, 5.6, .72), (.3, 6.6, .62), (.05, 7.5, .5)]): tajuk(o, 'searsia_burchellii', i * 2.2, d, y, s, i * 1.3, mesh=i % 2, tegak=1.05, x0=x, z0=z)
    o.simpan('kerucut')
for n in sys.argv[3:] or ['payung', 'bulat', 'lobus', 'tinggi', 'kerucut']: globals()[n]()
