# Mengemas hasil potret-pohon.cpp jadi webp untuk maps/telyu/data/pohon/: warna-s (setengah), alfa (abu-abu, penuh), rinci (setengah ukuran, empat petak abu-abu: arah x, arah y, kedalaman, langit), halus (abu-abu, penuh: terang gelap tiap helai terhadap sekitarnya).
#   python3 -I alat/tanaman/kemas-pohon.py <folder kerja> <folder keluaran> <N> <titik per petak> <jenis ...>
import sys, json, os, numpy as np
from PIL import Image
def kotak(a, r): # rata-rata kotak (2r + 1) dari jumlah kumulatif
    p = np.pad(a, r + 1, mode='edge').cumsum(0).cumsum(1); k = 2 * r + 1; return ((p[k:, k:] - p[:-k, k:] - p[k:, :-k] + p[:-k, :-k]) / k ** 2)[:a.shape[0], :a.shape[1]].astype(np.float32)
def halus(w, a, c): # helai yang di depan dan menghadap ke atas lebih terang daripada sekitarnya, sela di belakangnya lebih gelap
    b = (a / 255.).astype(np.float64) + 1e-3; n = c.astype(np.float32) / 127.5 - 1; l = ((w / 255.) ** 2 @ np.array([.3, .6, .1])).astype(np.float64); r = lambda v, q: kotak(v * b, q) / kotak(b, q)
    s = l * (.62 + .5 * n[..., 1] + .12 * n[..., 0]); m = r(s, 7); d = n[..., 2] - r(n[..., 2].astype(np.float64), 5); return np.clip(.5 + .5 * np.tanh(1.1 * (s / np.maximum(m, 1e-4) - 1) + 4.5 * d), 0, 1)
K, O, N, S = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]); A = N * S; os.makedirs(O, exist_ok=True); daftar = {}; tot = 0
for i, n in enumerate(sys.argv[5:]):
    w = np.fromfile(f'{K}/{n}/warna.rgb', np.uint8).reshape(A, A, 3); a = np.fromfile(f'{K}/{n}/alfa.gray', np.uint8).reshape(A, A); c = np.fromfile(f'{K}/{n}/rinci.rgba', np.uint8).reshape(A, A, 4)
    g = halus(w, a, c); g[a < 4] = .5; Image.fromarray((g * 255).round().astype(np.uint8)).save(f'{O}/{n}-halus.webp', quality=24, method=6)
    # warna jauh di luar siluet diratakan (tidak terlihat, menghemat berkas)
    c = c.reshape(A // 2, 2, A // 2, 2, 4).astype(np.float32).mean((1, 3)).round().astype(np.uint8); h = A // 2; r = np.zeros((A, A), np.uint8); r[:h, :h], r[:h, h:], r[h:, :h], r[h:, h:] = c[..., 0], c[..., 1], c[..., 2], c[..., 3]
    Image.fromarray(a).save(f'{O}/{n}-alfa.webp', quality=38, method=6); Image.fromarray(r).save(f'{O}/{n}-rinci.webp', quality=48, method=6)
    Image.fromarray(w).resize((A // 2, A // 2), Image.BOX).save(f'{O}/{n}-warna-s.webp', quality=58, method=6)
    daftar[n] = {k: round(v, 3) for k, v in json.load(open(f'{K}/{n}/info.json')).items()}; u = [os.path.getsize(f'{O}/{n}-{x}.webp') // 1024 for x in ('warna-s', 'alfa', 'rinci', 'halus')]; tot += sum(u); print(n, u, flush=True)
json.dump(daftar, open(f'{K}/daftar.json', 'w')); print('total KB', tot, json.dumps(daftar))
