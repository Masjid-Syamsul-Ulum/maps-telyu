# Menyiapkan foto bahan CC0 dari Poly Haven untuk tanah dan dinding map TULT.
#   python3 alat/bahan/bahan.py <folder unduhan sementara>      (perlu pillow dan numpy)
# Tiap bahan jadi dua berkas webp per ukuran (1k untuk komputer, 512 untuk telepon):
#   <nama>.webp     warna dibagi rata-ratanya sendiri, disimpan akar(nisbah/4): warna asli tempatnya diatur di shader
#   <nama>-r.webp   abu-abu ditumpuk: tinggi, kemiringan x, kemiringan y, lalu kasar dan naungan celah berdampingan setengah ukuran
import sys, os, json, subprocess
import numpy as np
from PIL import Image
SEMENTARA = sys.argv[1]; KELUAR = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../maps/telyu/data/bahan')
UB = 1.2  # kemiringan terbesar, sama dengan SL di ground.js
# nama -> (aset Poly Haven, penguat kemiringan, mutu warna, mutu rincian)
DAFTAR = {
  'batako': ('herringbone_pavement_03', 1.0, 76, 52), 'blok': ('interlocking_concrete_pavers', 1.0, 76, 46), 'jerami': ('forrest_ground_03', 1.0, 68, 26),
  'rumput': ('grass_ground', 1.0, 68, 24), 'aspal': ('asphalt_pit_lane', 1.0, 62, 36), 'beton': ('brushed_concrete_2', 1.0, 74, 40), 'hijau': ('painted_concrete', 1.0, 70, 40),
  'plester': ('painted_plaster_wall', 1.0, 74, 36), 'seng': ('corrugated_iron_02', 1.0, 74, 50), 'genteng': ('clay_roof_tiles_03', 1.0, 74, 48) }
os.makedirs(SEMENTARA, exist_ok=True)
def ambil(k):
    d = None
    for m, n in (('Diffuse', 'diff'), ('nor_gl', 'nor'), ('Rough', 'rough'), ('AO', 'ao'), ('Displacement', 'disp')):
        f = f'{SEMENTARA}/{k}_{n}.jpg'
        if not os.path.exists(f):
            d = d or json.loads(subprocess.check_output(['curl', '-s', 'https://api.polyhaven.com/files/' + k])); subprocess.run(['curl', '-sf', '-o', f, d[m]['2k']['jpg']['url']], check=True)
        yield n, Image.open(f)
lin = lambda a: np.where(a <= .04045, a / 12.92, ((a + .055) / 1.055) ** 2.4)
def kecil(a, n):  # rata-rata kotak, tepi tetap menyambung
    k = a.shape[0] // n; return a.reshape(n, k, n, k, *a.shape[2:]).mean((1, 3))
total = {}
for nama, (aset, kuat, q1, q2) in DAFTAR.items():
    P = dict(ambil(aset)); f = lambda n, m: np.asarray(P[n].convert(m).resize((2048, 2048), 1) if P[n].size != (2048, 2048) else P[n].convert(m)).astype(np.float32) / 255
    w = lin(f('diff', 'RGB')); nr = f('nor', 'RGB') * 2 - 1; z = np.maximum(nr[..., 2], .25); sx = -nr[..., 0] / z * kuat; sy = nr[..., 1] / z * kuat; t = f('disp', 'L'); ks = f('rough', 'L'); ao = f('ao', 'L')
    # pola tulang ikan disamakan dengan rumus di ground.js: (x - y) mod 4 = 0,1 bata mendatar; 2,3 bata tegak
    if nama == 'batako': w, sx, sy, t, ks, ao = [np.roll(a[:, ::-1], 256, 1) for a in (w, -sx, sy, t, ks, ao)]
    rt = w.mean((0, 1)); w = w / rt; a, b = np.percentile(t, [.5, 99.5]); t = np.clip((t - a) / (b - a), 0, 1)
    print(nama, aset, 'rata', rt.round(3), 'kasar', ks.mean().round(2), ks.std().round(3), 'miring', np.abs(sx).mean().round(3), 'tinggi', a.round(2), b.round(2))
    for n, map_ in ((1024, '1k'), (512, '512')):
        os.makedirs(f'{KELUAR}/{map_}', exist_ok=True); u8 = lambda a: (np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)
        Image.fromarray(u8(np.sqrt(kecil(w, n) / 4))).save(f'{KELUAR}/{map_}/{nama}.webp', quality=q1, method=6)
        g = np.concatenate([u8(kecil(t, n)), u8(kecil(sx, n) / UB / 2 + .5), u8(kecil(sy, n) / UB / 2 + .5), np.concatenate([u8(kecil(ks, n // 2)), u8(kecil(ao, n // 2))], 1)])
        Image.fromarray(g).save(f'{KELUAR}/{map_}/{nama}-r.webp', quality=q2, method=6)
        s = [os.path.getsize(f'{KELUAR}/{map_}/{nama}{e}.webp') // 1024 for e in ('', '-r')]; total[map_] = total.get(map_, 0) + sum(s); print('  ', map_, s)
print(total)
