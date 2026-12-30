# Atlas tanaman dari foto daun CC0. Tiap helai daun foto dibentuk jadi lembar 3D kecil (melengkung, terlipat, terpuntir), disusun menjadi ranting,
# lalu digambar dari depan ke atlas: warna + alfa, normal, dan tebal (seberapa mudah cahaya menembus). Letak petak = REG di maps/telyu/benda/tanaman/alat.js.
#   python3 -I alat/tanaman/atlas.py <folder sumber> maps/telyu/data/daun
# Sumber (semuanya CC0): Poly Haven pachira_aquatica_01, jacaranda_tree, island_tree_01, anthurium_botany_01, periwinkle_plant, fern_02, grass_medium_02,
# searsia_lucida, japanese_camphor_bark, tree_bark_03; ambientCG LeafSet002, 011, 013, 018, 022, Foliage001, 005, 008. Nama berkas: <nama>_C/_A/_N/_D (warna, alfa, normal GL, kering).
import sys, glob, math
import numpy as np
from PIL import Image
SRC, OUT = sys.argv[1], sys.argv[2]; HANYA = sys.argv[3].split(',') if len(sys.argv) > 3 else None
AW, AH, SK, SS = 2048, 1024, 2, 2   # ukuran nalar, skala hasil (4096 x 2048), contoh lebih
K = SK * SS; rng = np.random.default_rng(5); PI = math.pi
def R(a, b): return a + (b - a) * rng.random()
REG = dict(halus=(1024,256,256,256), lebar=(1280,256,256,256), mangga=(1536,256,256,256), ungu=(1792,256,256,256), tikar=(0,512,512,512), tunas=(1792,896,128,128), bunga=(1920,896,128,128), jr0=(512,512,512,192), jr1=(512,704,512,192), kulit1=(512,896,512,128),
  perdu=(1024,512,256,256), pita=(1280,512,256,256), heli=(1536,512,256,256), tiang=(1792,512,256,256), pisang=(1024,768,128,256), palem=(1152,768,128,256), gulma=(1280,768,256,256), kulit2=(1536,768,512,128), runcing=(1536,896,256,128))
for i in range(8):
  REG[f'ket{i}'] = (i % 4 * 256, (i >> 2) * 208, 256, 208); REG[f'gugur{i}'] = (i * 128, 416, 128, 96)
  if i < 4: REG[f'jari{i}'] = (1024 + i * 256, 0, 256, 256)
lin = lambda c: np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
srgb = lambda c: np.where(c <= .0031308, c * 12.92, 1.055 * np.clip(c, 1e-9, None) ** (1 / 2.4) - .055)

# ---------- helai: (sumber, pangkal, ujung, lebar) dalam persen gambar
H = dict(
 obo=[('LeafSet022',(50,46),(50,4),19),('LeafSet022',(81.5,45),(81.5,5),17),('LeafSet022',(49,96),(49,54),19),('LeafSet022',(81,95),(80,53),19)],
 peri=[('periwinkle_plant',(58.5,8.5),(75,11.5),8.5),('periwinkle_plant',(20.5,15),(37,16),8.5),('periwinkle_plant',(75.5,29.5),(57,32.5),10),('periwinkle_plant',(55,71),(74,69),10),('periwinkle_plant',(32,95.5),(61,82),15),('periwinkle_plant',(61,95.5),(87,82),15),('periwinkle_plant',(15.5,41),(23,23),9)],
 kuning=[('periwinkle_plant',(42,16.5),(60.5,20),9.5),('periwinkle_plant',(74.5,19.5),(96,20),12),('periwinkle_plant',(17,69),(25,44),14),('LeafSet022',(18.5,45),(17.5,3),20),('LeafSet022',(15.5,96),(16,53),19)],
 sear=[('searsia_lucida',(18,21),(5.5,8),9),('searsia_lucida',(17,38),(5,21),12),('searsia_lucida',(31.5,39),(18.5,24),11),('searsia_lucida',(49,24),(37,37),11),('searsia_lucida',(44,15),(28,22),10)],
 lebar=[('LeafSet018',(16,95),(15,3),28),('LeafSet018',(48.5,92),(48,6),25)],
 jari=[('pachira_aquatica_01',(28.6,36.5),(20,5),13),('pachira_aquatica_01',(30.2,37),(45.4,16),12),('pachira_aquatica_01',(27.5,38),(4,39.5),11),('pachira_aquatica_01',(73.6,30),(61,4),9),('pachira_aquatica_01',(74.8,30),(86.4,9),10),('pachira_aquatica_01',(73,31),(49,34.5),9.5)],
 jaka=[('jacaranda_tree',(16,23),(99,24),46),('jacaranda_tree',(0,50),(42,52),38),('jacaranda_tree',(97,78.5),(25,80),41)],
 pulau=[('island_tree_01',(9,40),(8.5,2),14),('island_tree_01',(27.5,39),(27.5,2),18),('island_tree_01',(59.5,36),(58,5),14),('island_tree_01',(75.5,41),(71,2),14),('island_tree_01',(9,94),(8,63),17),('island_tree_01',(31.5,97),(28,58),15),('island_tree_01',(49.5,96),(50,60),14)],
 anth=[('anthurium_botany_01',(3,8),(45,16.5),15),('anthurium_botany_01',(48,16.5),(99,15.5),22),('anthurium_botany_01',(22,34),(64,43),15),('anthurium_botany_01',(68,55),(2,63.5),23),('anthurium_botany_01',(5,89),(71,88),27),('anthurium_botany_01',(91.5,95),(84,42),20)],
 pakis=[('fern_02',(16.5,94),(18,11),15.5),('fern_02',(40,76),(37.5,2),14),('fern_02',(79,89),(78,11),13)],
 rumput=[('grass_medium_02',(36.5,72),(40,24),5),('grass_medium_02',(68.5,89),(68,20),4.5),('grass_medium_02',(93.5,99),(94,8),7),('grass_medium_02',(16,81),(18,20),5),('grass_medium_02',(4,96),(7,8),6)],
 bilah=[('Foliage001',(5.5,90),(8,10),5),('Foliage001',(16.5,90),(17,10),4.5),('Foliage001',(35.5,90),(35.5,10),4.5),('Foliage001',(55.5,90),(55,12),4.5),('Foliage001',(74.5,90),(77,12),5)],
 pita=[('Foliage008',(5,7),(96,7),10),('Foliage008',(7,66),(91,69),10),('Foliage008',(3,76),(97,77),8),('Foliage008',(11,91),(92,92),7)],
 kaku=[('Foliage005',(10,22),(95,19),10),('Foliage005',(17,49),(90,51),9)],
 boks=[('LeafSet002',(18,46),(18,6),13),('LeafSet002',(50,47),(48,7),20),('LeafSet002',(84,45),(82,9),18),('LeafSet002',(18.5,94),(19,57),18),('LeafSet002',(54,93),(55,57),15),('LeafSet002',(82,95),(85,56),19)],
 lanset=[('LeafSet013',(22,80),(22,17),8.5),('LeafSet013',(53,86),(54,11),9.5),('LeafSet013',(73,84),(73,11),9.5)],
 coklat=[('LeafSet011',(17.5,50),(18,3),21),('LeafSet011',(51.5,51),(52,2),20),('LeafSet011',(82.5,51),(80,2),22),('LeafSet011',(50.5,96),(49,59),19),('LeafSet011',(81,97),(81,58),18)])
H['kering'] = [('grass_medium_02:D',) + s[1:] for s in H['rumput']] + [('grass_medium_02:D',(46.5,76),(49,37),5),('grass_medium_02:D',(80.5,61),(84,26),5),('grass_medium_02:D',(60.5,80),(55,45),10)]
_g = {}
def gambar(n): # foto 2:1 diregang jadi persegi; letak helai ditulis dalam persen
  if n in _g: return _g[n]
  a, k = (n.split(':') + ['C'])[:2]; f = lambda t: Image.open(glob.glob(f'{SRC}/{a}_{t}.*')[0])
  c = f(k).convert('RGB'); s = (max(c.size),)*2; c = c.resize(s); _g[n] = (c, f('A').convert('L').resize(s), f('N').convert('RGB').resize(s)); return _g[n]
_s = {}
def sprite(jenis, i, panjang):
  n, b, t, w = H[jenis][i % len(H[jenis])]; L = int(min(1024, 2 ** (round(math.log2(max(16, panjang * K)) * 2) / 2))); key = (jenis, i % len(H[jenis]), L)
  if key in _s: return _s[key]
  c, a, nm = gambar(n); S = c.size[0]; b = np.array(b) * S / 100; t = np.array(t) * S / 100; d = t - b; l = np.hypot(*d); d /= l; p = np.array([-d[1], d[0]]); w = w * S / 100; W = max(6, int(L * w / l)); f = l / L
  q = min(8, max(1, int(f))); 
  o = b - p * w / 2; # keluaran (x = lebar, y = panjang dari pangkal)
  m = (p[0] * w / W, d[0] * l / L, o[0], p[1] * w / W, d[1] * l / L, o[1])
  if q > 1: # saring dulu
    g = lambda im: im.resize((S // q, S // q), Image.BOX); m = tuple(v / q for v in m); c, a, nm = g(c), g(a), g(nm)
  T = lambda im: np.asarray(im.transform((W, L), Image.AFFINE, m, Image.BICUBIC), np.float32) / 255
  C, A, N = lin(np.clip(T(c), 0, 1)), T(a), T(nm) * 2 - 1
  if jenis in ('jari',): # daun tetangga di dekat pangkal dibuang
    y = np.linspace(0, 1, L)[:, None]; x = np.abs(np.linspace(-1, 1, W))[None]; A = A * (x < np.clip(.16 + y * 3.2, 0, 1))
  if jenis not in ('kuning', 'coklat', 'kering'): # foto dari kamera berbeda: rona dan terangnya didekatkan ke satu hijau
    q = (C*A[..., None]).sum((0, 1))/A.sum(); t = np.array([.70, 1., .33])*.085; C = C*(t/q)**np.array([.72, .62, .72])
  gx, gy = N[..., 0], -N[..., 1]; ns = gx * p[0] + gy * p[1]; na = gx * d[0] + gy * d[1]
  _s[key] = (C, A, np.dstack([na, ns, np.sqrt(np.clip(1 - na ** 2 - ns ** 2, .05, 1))]).astype(np.float32)); return _s[key]

class Petak:
  def __init__(s, r):
    s.nama = r; _, _, w, h = REG[r]; s.w, s.h = w, h; W, Hh = w * K, h * K; s.C = np.zeros((Hh, W, 3), np.float32); s.N = np.zeros((Hh, W, 3), np.float32); s.N[..., 2] = 1; s.Z = np.full((Hh, W), -1e6, np.float32); s.n = np.zeros((Hh, W), np.float32); s.D = np.zeros((Hh, W), bool)
  def tri(s, P, UV, B, sp, tint, daun, tebal=1):  # P 3x3 (x, y ke bawah, z ke kamera), B = basis (3 titik x 3 vektor x 3)
    C, A, N = sp; x0, y0 = np.floor(P[:, :2].min(0)).astype(int); x1, y1 = np.ceil(P[:, :2].max(0)).astype(int) + 1; x0 = max(x0, 0); y0 = max(y0, 0); x1 = min(x1, s.C.shape[1]); y1 = min(y1, s.C.shape[0])
    if x0 >= x1 or y0 >= y1: return
    a, b, c = P; de = (b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
    if abs(de) < 1e-3: return
    X, Y = np.meshgrid(np.arange(x0, x1) + .5, np.arange(y0, y1) + .5); v = ((X-a[0])*(c[1]-a[1])-(c[0]-a[0])*(Y-a[1]))/de; w = ((b[0]-a[0])*(Y-a[1])-(X-a[0])*(b[1]-a[1]))/de; u = 1-v-w; M = (u >= -1e-4) & (v >= -1e-4) & (w >= -1e-4)
    if not M.any(): return
    iy, ix = np.nonzero(M); u, v, w = u[M], v[M], w[M]; q = np.stack([u, v, w], 1) @ UV; L, W = A.shape; i = np.clip((q[:, 1] * L).astype(int), 0, L-1); j = np.clip((q[:, 0] * W).astype(int), 0, W-1); al = A[i, j] > .5; iy, ix, i, j, u, v, w = [t[al] for t in (iy + y0, ix + x0, i, j, u, v, w)]
    if not len(i): return
    z = u*a[2]+v*b[2]+w*c[2]; s.n[iy, ix] += tebal; k = z > s.Z[iy, ix]; iy, ix, i, j, u, v, w, z = [t[k] for t in (iy, ix, i, j, u, v, w, z)]
    n = N[i, j]; bs = u[:, None, None]*B[0]+v[:, None, None]*B[1]+w[:, None, None]*B[2]; n = np.einsum('ni,nij->nj', n, bs); balik = n[:, 2] < 0; n[balik] *= -1; c = C[i, j] * tint
    if daun: c = np.where(balik[:, None], c * np.array([1.1, 1.08, 1.12]) + .003, c)
    s.C[iy, ix] = c; s.N[iy, ix] = n; s.Z[iy, ix] = z; s.D[iy, ix] = daun
  # p titik pangkal (satuan nalar), a sudut di gambar, el naik ke arah kamera, L panjang, gulung = putar pada sumbunya, lengkung = merunduk, lipat = sisi terangkat
  def helai(s, jenis, x, y, a, L, z=0, el=0, gulung=0, lengkung=.4, lipat=.25, w=1, k=1, tint=(1, 1, 1), i=None, balik=False, daun=True, ns=2, belok=0, tebal=1):
    i = int(rng.integers(1 << 16)) if i is None else i; sp = sprite(jenis, i, L); A = sp[1]; wl = L * A.shape[1] / A.shape[0] * w; nt = max(3, min(14, int(3 + abs(lengkung) * 3 + abs(belok) * 5 + L / 60)))
    d = np.array([math.cos(a)*math.cos(el), math.sin(a)*math.cos(el), math.sin(el)]); up = np.array([-math.cos(a)*math.sin(el), -math.sin(a)*math.sin(el), math.cos(el)]); sd = np.cross(up, d); c, e = math.cos(gulung), math.sin(gulung); sd, up = sd*c+up*e, up*c-sd*e
    P = np.array([x, y, z], float); kis = []; dl = lengkung / nt; db = belok / nt
    for t in range(nt + 1):
      row = []
      for j in range(ns + 1):
        q = j / ns * 2 - 1; nn = up - sd * lipat * 1.6 * np.sign(q) if q else up; ss = sd + up * lipat * np.sign(q) if q else sd; ss = ss / np.linalg.norm(ss); nn = nn / np.linalg.norm(nn)
        row.append((((P + sd * q * wl / 2 + up * abs(q) * lipat * wl / 2) * K), np.array([(1 - q) / 2 if balik else (q + 1) / 2, t / nt]), np.stack([d, -ss if balik else ss, nn])))
      kis.append(row); P = P + d * L / nt; d, up = d*math.cos(dl)-up*math.sin(dl), up*math.cos(dl)+d*math.sin(dl)
      if db: cb, sb = math.cos(db), math.sin(db); Rz = np.array([[cb,-sb,0],[sb,cb,0],[0,0,1]]); d, up, sd = Rz@d, Rz@up, Rz@sd
    t = np.array(tint) * k
    for m in range(nt):
      for j in range(ns):
        q = [kis[m][j], kis[m+1][j], kis[m][j+1], kis[m+1][j+1]]
        for T in ((0, 1, 2), (2, 1, 3)): s.tri(np.array([q[v][0] for v in T]), np.array([q[v][1] for v in T]), np.stack([q[v][2] for v in T]), sp, t, daun, tebal)
  def batang(s, P, w0, w1, warna, z=0):  # ranting berpenampang bulat
    P = [np.array([*p[:2], p[2] if len(p) > 2 else z], float) for p in P]; n = len(P)
    for i in range(n - 1):
      a, b = P[i]*K, P[i+1]*K; r0 = (w0+(w1-w0)*i/(n-1))*K/2; r1 = (w0+(w1-w0)*(i+1)/(n-1))*K/2; d = b[:2]-a[:2]; L = max(1e-3, np.hypot(*d)); d /= L; p = np.array([-d[1], d[0]])
      x0, y0 = np.floor(np.minimum(a[:2], b[:2])-r0-1).astype(int).clip(0); x1 = min(int(max(a[0], b[0])+r0+2), s.C.shape[1]); y1 = min(int(max(a[1], b[1])+r0+2), s.C.shape[0])
      if x0 >= x1 or y0 >= y1: continue
      X, Y = np.meshgrid(np.arange(x0, x1)+.5-a[0], np.arange(y0, y1)+.5-a[1]); t = np.clip((X*d[0]+Y*d[1])/L, 0, 1); e = (X-t*L*d[0])*p[0]+(Y-t*L*d[1])*p[1]; o = np.hypot(X-t*L*d[0], Y-t*L*d[1]); r = r0+(r1-r0)*t; h = np.clip(e/r, -1, 1); zz = a[2]+(b[2]-a[2])*t+r*np.sqrt(1-h*h); M = (o < r) & (zz > s.Z[y0:y1, x0:x1])
      iy, ix = np.nonzero(M); hh = h[M]; c = lin(np.array(warna)/255)*(.75+.5*rng.random((len(iy), 1))); s.C[iy+y0, ix+x0] = c; s.N[iy+y0, ix+x0] = np.stack([p[0]*hh, p[1]*hh, np.sqrt(1-hh*hh)+.05], 1); s.Z[iy+y0, ix+x0] = zz[M]; s.n[iy+y0, ix+x0] += 4; s.D[iy+y0, ix+x0] = False
  def jadi(s, target=None, ao=.75, jangkau=10, tepi=3):
    al = s.Z > -1e5; Z = np.where(al, s.Z, np.nan); o = np.ones_like(s.Z)
    def kabur(a, r):
      for ax in (0, 1):
        c = np.cumsum(np.pad(a, [(r+1, r) if x == ax else (0, 0) for x in (0, 1)], mode='edge'), ax, dtype=np.float64); n = a.shape[ax]; a = (np.take(c, np.arange(2*r+1, n+2*r+1), ax)-np.take(c, np.arange(n), ax))/(2*r+1)
      return a
    z0 = np.nan_to_num(Z, nan=0.); w = al.astype(np.float32); med = np.nanmedian(Z) if al.any() else 0; z0 = np.where(al, z0, med - 6*K)
    for r, g in ((int(jangkau*K*.25), .5), (int(jangkau*K*.8), .5)):
      m = kabur(kabur(z0, r), r); o -= g * np.clip((m - z0) / (jangkau * K * .8), 0, 1)
    o = 1 - ao * (1 - np.clip(o, 0, 1)); C = s.C.copy()
    if target is not None and (s.D & al).any(): C[s.D] *= lin(np.array(target)/255) / C[s.D & al].mean(0)
    C *= o[..., None]; tb = np.where(s.D, np.clip(1.25 / np.maximum(s.n, 1) ** .8, 0, 1), 0) ; tb = tb * (.6 + .4 * o)
    if tepi: e = tepi * K; m = np.zeros_like(al); m[e:-e, e:-e] = True; al &= m
    f = SS; A = al.astype(np.float32); g = lambda a: a.reshape(a.shape[0]//f, f, a.shape[1]//f, f, *a.shape[2:]).mean((1, 3)); Am = g(A); wa = np.maximum(Am, 1e-6); return [g(C*A[..., None])/wa[..., None], Am, g(s.N*A[..., None])/wa[..., None], g(tb*A)/wa]

WARNA = np.zeros((AH*SK, AW*SK, 3), np.float32); ALFA = np.zeros((AH*SK, AW*SK), np.float32); NORMAL = np.zeros_like(WARNA); NORMAL[..., 2] = 1; TEBAL = np.zeros_like(ALFA)
def taruh(r, h):
  x, y, w, l = [v*SK for v in REG[r]]
  for D, q in zip((WARNA, ALFA, NORMAL, TEBAL), h): D[y:y+l, x:x+w] = q
def ke(r, **o):
  def bungkus(f):
    if HANYA and not any(r.startswith(h) for h in HANYA): return
    p = Petak(r); f(p, p.w, p.h); taruh(r, p.jadi(**o)); print(r, flush=True)
  return bungkus
KAYU = (84, 68, 52)
exec(open(__file__.replace('atlas.py', 'susunan.py')).read())

# ---------- kulit kayu: potongan foto, diputar supaya serat searah batang (u = panjang), sambungan atas-bawah dibaurkan
for r, f, kot, target in (('kulit1', 'b_japanese_camphor_bark', (.05, .1, .55, .9), (96, 78, 64)), ('kulit2', 'b_tree_bark_03', (.3, .1, .85, .95), (116, 104, 92))):
  x, y, w, h = [v*SK for v in REG[r]]; g = lambda t: Image.open(f'{SRC}/{f}_{t}.jpg').convert('RGB'); hh = int(h*1.25); L = []
  for t in 'CNO': im = g(t); S = im.size[0]; im = im.crop([int(v*S) for v in kot]).rotate(90, expand=True); a = im.size[1] * w / hh; im = im.crop((0, 0, min(im.size[0], int(a)), im.size[1])).resize((w, hh), Image.LANCZOS); q = np.asarray(im, np.float32)/255; e = hh-h; m = np.linspace(0, 1, e)[:, None, None]; b = q[:h].copy(); b[:e] = b[:e]*m+q[h:hh]*(1-m); L.append(b)
  C, N, O = lin(L[0]), L[1]*2-1, L[2][..., :1]; C = C*(.35+.65*O); C = C.mean()+(C-C.mean())*1.15; C = np.clip(C*lin(np.array(target)/255)/C.mean((0, 1)), .004, 1)
  # diputar 90 derajat berlawanan jarum jam: x lama jadi -y, y(GL ke atas) lama jadi -x
  taruh(r, (C, np.ones((h, w)), np.dstack([-N[..., 1], -N[..., 0], N[..., 2]]), np.zeros((h, w))))

# ---------- warna dan normal ditarik keluar dari tepi daun, supaya tingkat kecil tidak menghitam
def tarik(C, A):
  lv = [(C*A[..., None], A)]
  while min(lv[-1][1].shape) > 1: c, a = lv[-1]; f = lambda q: (q[::2, ::2]+q[1::2, ::2]+q[::2, 1::2]+q[1::2, 1::2])/4; lv.append((f(c), f(a)))
  o = None
  for c, a in reversed(lv):
    q = c/np.maximum(a, 1e-5)[..., None]
    if o is not None: b = o.repeat(2, 0).repeat(2, 1)[:a.shape[0], :a.shape[1]]; t = np.clip(a*3, 0, 1)[..., None]; q = q*t+b*(1-t)
    o = q
  return o
# tiap petak ditarik sendiri supaya warna tetangga tidak bocor
for r, (x, y, w, h) in REG.items():
  x, y, w, h = x*SK, y*SK, w*SK, h*SK; A = ALFA[y:y+h, x:x+w]
  if A.max() == 0: continue
  s = max(w, h); s = 1 << math.ceil(math.log2(s)); g = np.zeros((s, s, 7), np.float32); g[:h, :w] = np.dstack([WARNA[y:y+h, x:x+w], NORMAL[y:y+h, x:x+w], TEBAL[y:y+h, x:x+w]]); a = np.zeros((s, s), np.float32); a[:h, :w] = A; g = tarik(g, a)[:h, :w]; WARNA[y:y+h, x:x+w] = g[..., :3]; NORMAL[y:y+h, x:x+w] = g[..., 3:6]; TEBAL[y:y+h, x:x+w] = g[..., 6]
n = NORMAL/np.maximum(np.linalg.norm(NORMAL, axis=2, keepdims=True), 1e-5)
for nama, f, qw, qn in (('4k', 1, 80, 72), ('2k', 2, 78, 70)):
  g = lambda a: a.reshape(a.shape[0]//f, f, a.shape[1]//f, f, *a.shape[2:]).mean((1, 3)); c = np.clip(srgb(g(WARNA)), 0, 1); a = g(ALFA); im = Image.fromarray((np.dstack([c, a])*255+.5).astype(np.uint8), 'RGBA'); im.save(f'{OUT}/daun-{nama}.webp', quality=qw, alpha_quality=70, method=6, exact=True)
  f *= 2; g2 = lambda a: a.reshape(a.shape[0]//f, f, a.shape[1]//f, f, *a.shape[2:]).mean((1, 3)); m = g2(n); m /= np.maximum(np.linalg.norm(m, axis=2, keepdims=True), 1e-5); Image.fromarray((np.clip(np.dstack([m[..., :2]*.5+.5, g2(TEBAL)]), 0, 1)*255+.5).astype(np.uint8)).save(f'{OUT}/rinci-{nama}.webp', quality=qn, method=6)
