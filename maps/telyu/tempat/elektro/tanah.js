// Tanah lingkar Fakultas Elektro: jalan, trotoar, parkiran, dan garisnya. Dipanggil index.js.
import { jalanDaerah, luarJalan, geserGaris } from '../../perkakas/simpang.js';
import { garisParkir, tanahBelakang } from '../gsg/index.js';
import { tanahMasjid } from './masjid.js';
import { tanahSukabirus } from './sukabirus.js';
import { kot, S, GEDUNG, TENIS, PARKIR, PMOTOR, PANAHAN, TOKO } from './denah.js';
const ALAS = [
  [-640, 401],
  [-644, 420],
  [-652, 470],
  [-792, 470],
  [-912, 440],
  [-912, 50],
  [-653, 50],
  [-653, 401],
];

export async function tanah({ datar, garis, kanstin, smooth, jeda }) {
  datar(4, 6, ALAS, -0.012, { sd: 43 });
  /* kebun gelap berserasah di bawah pohon, bukan rumput terang */ await jeda();
  // halaman beton di kaki gedung, trotoar di kedua sisi jalan
  for (const q of GEDUNG) {
    const c =
      q.p.reduce((s, p, i) => {
        const b = q.p[(i + 1) % q.p.length];
        return s + p[0] * b[1] - b[0] * p[1];
      }, 0) > 0
        ? 1
        : -1;
    const n = q.p.length,
      luar = i => {
        const a = q.p[i],
          b = q.p[(i + 1) % n],
          l = Math.hypot(b[0] - a[0], b[1] - a[1]);
        return [((b[1] - a[1]) / l) * c, (-(b[0] - a[0]) / l) * c];
      };
    datar(
      7,
      3,
      q.p.map((p, i) => {
        const a = luar((i + n - 1) % n),
          b = luar(i),
          k = Math.max(0.4, 1 + a[0] * b[0] + a[1] * b[1]);
        return [p[0] + ((a[0] + b[0]) / k) * 1.8, p[1] + ((a[1] + b[1]) / k) * 1.8];
      }),
      0.024,
      { e: () => [3, 3], sd: 1 },
    );
  }
  await jeda();
  const T = smooth(S, false);
  for (const [e, a, b] of [
    [4.35, 0, 1],
    [-4.1, 0, 0.32],
  ])
    garis(7, 3, geserGaris(T.slice(Math.floor(T.length * a), Math.ceil(T.length * b)), e), 2.6, 0.06, { sd: 1 });
  await jeda();
  jalanDaerah('elektro', { datar, garis, kanstin, smooth });
  // pelataran parkir dan halaman
  await jeda();
  datar(0, 3, PARKIR, 0.012);
  datar(0, 3, PMOTOR, 0.012);
  datar(0, 3, TOKO, 0.017);
  datar(5, 2, PANAHAN, 0.02, { sd: 16 });
  datar(9, 3, kot(-858, 122, -849, 158), 0.02);
  tanahMasjid({ datar, garis, kanstin });
  tanahSukabirus({ datar, garis, kanstin });
  datar(10, 1, TENIS, 0.03);
  datar(10, 1, kot(-866, 74, -850, 96), 0.03);
  for (const p of [PARKIR, PMOTOR])
    for (const q of luarJalan(p, smooth, { tutup: true }))
      kanstin(q, false, p === PARKIR ? { sd: 41, jenis: 1, bl: 1.2 } : { sd: 41 });
  garisParkir(garis);
  tanahBelakang(datar);
  await jeda();
  for (const q of [
    [
      [-719.6, 360.5],
      [-720.4, 350],
      [-733.5, 350.6],
      [-737.3, 275.8],
      [-738.6, 246.5],
    ],
    [
      [-737.3, 275.8],
      [-663, 270.9],
      [-649.9, 270.7],
      [-648.2, 295.6],
    ],
    [
      [-835, 250.6],
      [-755, 246.8],
      [-738.6, 245.8],
    ],
    [
      [-838, 193],
      [-772.9, 189.7],
      [-741.1, 188.3],
    ],
    [
      [-809, 190],
      [-809.9, 125.1],
      [-775.1, 123.9],
      [-773, 189],
    ],
    [
      [-731, 80.5],
      [-731.5, 113.5],
      [-722.5, 134.6],
      [-698.5, 136.8],
      [-684.5, 113.6],
    ],
  ])
    garis(8, 2, q, 2.4, 0.04, { sd: 3 });
}
