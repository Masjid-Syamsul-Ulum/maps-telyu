// Jalan barat kampus: dari ujung jalan asrama putri, menyusuri tepi barat, sampai jalan raya di depan gerbang.
// Letak jalannya dari OpenStreetMap (© kontributor OpenStreetMap, ODbL). Pohon, pos jaga, dan lebar jalannya perkiraan.
// Koordinat denah: x utara, z timur, meter.
import { rinci } from '../perkakas/rinci.js';
import { JALAN } from './kampus.js';
import { jalanDaerah, diJalan } from '../perkakas/simpang.js';
const ALAS = [
  [-654, 58],
  [-499, 58],
  [-499, 161],
  [-599, 161],
  [-599, 400],
  [-639, 400.5],
  [-654, 402],
];

export async function bangun({ K, lantai, tanam, jeda }) {
  const g = await lantai(tanah);
  await jeda();
  g.add(...(await bangunan(K)).children);
  await jeda();
  g.add(...(await pohon(K, tanam)));
  return g;
}

async function tanah({ datar, garis, kanstin, smooth, jeda }) {
  datar(5, 6, ALAS, -0.012, { sd: 16 });
  await jeda();
  jalanDaerah('barat', { datar, garis, kanstin, smooth });
  await jeda(); // tanah bekas kebun di sela jalan dan rumput
  for (const [x, z, a, b] of [
    [-614, 130, 9, 24],
    [-562, 112, 30, 17],
  ])
    datar(
      4,
      5,
      Array.from({ length: 22 }, (_, i) => {
        const t = (i / 11) * Math.PI,
          k = 1 + 0.13 * Math.sin(t * 3 + x);
        return [x + Math.cos(t) * a * k, z + Math.sin(t) * b * k];
      }),
      0.006,
      { sd: 9 },
    );
}

async function bangunan(K) {
  const D = K.daerah('barat'),
    A = rinci(D, K);
  A.sepanjang(...JALAN.barat, { jarak: 30, mulai: 14 });
  // gerbang ke jalan raya: dua tiang bata, pos jaga, palang terbuka
  const S = JALAN.barat[0],
    [a, b] = [S.at(-5), S.at(-4)],
    L = Math.hypot(b[0] - a[0], b[1] - a[1]),
    u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L],
    n = [-u[1], u[0]],
    r = Math.atan2(u[1], u[0]),
    P = (s, e) => [a[0] + u[0] * s + n[0] * e, a[1] + u[1] * s + n[1] * e];
  await K.jeda();
  for (const e of [-4.7, 4.7]) {
    D.kotak(...P(L * 0.5, e), 0.8, 0.8, 0, 2.7, r, '#a8553f');
    D.kotak(...P(L * 0.5, e), 1, 1, 2.7, 2.86, r, '#d9d8d2');
  }
  {
    const [x, z] = P(L * 0.5 - 3.4, 6.2);
    D.kotak(x, z, 2.6, 2.2, 0, 2.5, r, '#dcdad2');
    D.kotak(x, z, 3.4, 3, 2.5, 2.72, r, '#a8363c', { bawah: true });
    for (let i = 0; i < 4; i++) {
      const f = D.mukaKe(D.sudut(x, z, 2.6, 2.2, r), i);
      f(0.35, f.L - 0.35, 1, 2.1, '#262d31', { b: 'kaca' });
    }
  }
  {
    const [x, z] = P(L * 0.5 - 1.4, 4.4),
      [X, Z] = P(L * 0.5 - 1.4, 3.5);
    D.kotak(x, z, 0.3, 0.3, 0, 1.05, r, '#c23b36');
    D.balok([x, 1, z], [X, 4.9, Z], 0.09, '#e3e3df');
    for (const t of [0.25, 0.55, 0.85])
      D.balok(
        [x + (X - x) * t, 1 + 3.9 * t, z + (Z - z) * t],
        [x + (X - x) * (t + 0.13), 1 + 3.9 * (t + 0.13), z + (Z - z) * (t + 0.13)],
        0.1,
        '#c23b36',
      );
  }
  return D.jadi();
}

async function pohon(K, tanam) {
  const { R, tebarAlon: tebar } = K,
    no = (x, z) => diJalan(x, z, 2.2) || (x > -613 && z > 240),
    S = JALAN.barat[0],
    hijau = (a, b) => {
      const k = R(a, b);
      return [k * R(0.92, 1.2), k, k * R(0.72, 0.95)];
    },
    W = (L, a, b, c, d) => L.map(([x, z]) => [x, z, R(a, b), R(0, 6.28), hijau(c, d), 0]);
  await K.jeda();
  const baris = [];
  for (let i = 1; i < S.length; i++) {
    const [a, b] = [S[i - 1], S[i]],
      L = Math.hypot(b[0] - a[0], b[1] - a[1]),
      n = [-(b[1] - a[1]) / L, (b[0] - a[0]) / L];
    for (let s = 5; s < L; s += 10.5)
      for (const e of [-6.2, 6.2]) {
        if (R(0, 1) < 0.22) continue;
        const p = [
          a[0] + ((b[0] - a[0]) * s) / L + n[0] * e + R(-0.4, 0.4),
          a[1] + ((b[1] - a[1]) * s) / L + n[1] * e + R(-1, 1),
        ];
        if (!diJalan(...p, 1.6) && p[1] < 425) baris.push(p);
      }
  }
  const rimba = [
    ...(await tebar(
      [
        [-652, 62],
        [-644, 62],
        [-645, 396],
        [-652, 396],
      ],
      7.5,
      no,
    )),
    ...(await tebar(
      [
        [-626, 86],
        [-508, 84],
        [-508, 156],
        [-602, 158],
        [-606, 236],
        [-624, 236],
      ],
      11,
      no,
    )),
    ...(await tebar(
      [
        [-624, 300],
        [-604, 300],
        [-604, 340],
        [-622, 340],
      ],
      9,
      no,
    )),
  ];
  await K.jeda();
  return [
    tanam('peneduhbarat', 'peneduhjauh', W(rimba, 0.8, 1.35, 0.22, 0.4)),
    tanam('pohonbarat', 'pohonhalaman', W(baris, 0.9, 1.3, 0.34, 0.52)),
  ];
}
