// Kampus tengah: lapangan bola, dua gedung beratap rumput (Bandung Techno Park), gedung bundar bertugu dengan taman bertangga,
// kebun, kandang rusa, dan kolam. Letak dari foto satelit, bentuk dan warna dari rekaman drone.
// Yang masih perkiraan: letak tiap pohon, isi muka gedung yang tertutup pohon, dan tinggi tepat tugu.
import { GEDUNG } from './asrama/index.js';
import { NOMOR, KANAL, PI, PB, LUAR, LANTAI, lingkar, PT, TG, keTangga } from './tengah-denah.js';
import { techno, bundar } from './tengah-gedung.js';
import { benda } from './tengah-benda.js';
import { JALAN } from './kampus.js';
import { jalanDaerah, luarJalan, diJalan, geserGaris } from '../perkakas/simpang.js';
import { pelengkap } from './pelengkap.js';
const KOLAM = [
  [-191.5, 146],
  [-170, 144],
  [-163.4, 153.4],
  [-154, 160.4],
  [-138.8, 167],
  [-139.6, 174],
  [-154, 171.5],
  [-154, 184],
  [-150.2, 208.5],
  [-158, 213],
  [-170, 214],
  [-174, 224],
  [-191.5, 224],
];
const PEMATANG = [
  [
    [-191.5, 146],
    [-170, 144],
    [-163.4, 153.4],
    [-154, 160.4],
    [-138.8, 167],
    [-139.6, 174],
  ],
  [
    [-163.8, 154],
    [-169.4, 180],
    [-172, 199],
    [-174, 206],
  ],
  [
    [-191.5, 177.6],
    [-169.4, 178.8],
  ],
  [
    [-191.5, 198.4],
    [-172.4, 200.2],
  ],
  [
    [-169, 184],
    [-154, 183.4],
  ],
  [
    [-154, 171.5],
    [-154, 184],
    [-150.2, 208.5],
  ],
];

export async function bangun({ T, K, lantai, tanam, hp, jeda }) {
  const G = await lantai(tanah);
  await jeda();
  G.add(K.air([KOLAM], -0.02, '#26352a'), K.air([KANAL], -0.02, '#1f3038'));
  G.add(...(await techno(K)).children);
  await jeda();
  G.add(...(await benda(T, K)).children);
  await jeda();
  G.add(...(await bundar(K)).children);
  await jeda();
  G.add(...(await kebun(K)).children);
  await jeda();
  G.add(K.tulisan('BANDUNG TECHNO PARK', { w: 14.5, h: 1.25, ...hurufBundar(), warna: '#f1f1ec', jari: 13.4 }));
  GEDUNG.forEach(([x, z, r], i) => {
    const X = x + Math.sin(r) * 24.12,
      Z = z + Math.cos(r) * 24.12;
    G.add(K.tulisan(String(NOMOR[i]), { w: 2, h: 1.9, x: X, y: 14, z: Z, arah: r, warna: '#e8e4e2' }));
  });
  G.add(...(await pohon(K, tanam, hp)));
  return G;
}
const hurufBundar = () => {
  const p = LUAR(PI * 0.62),
    a = Math.atan2(p[0] - PB[0], p[1] - PB[1]);
  return { x: p[0] + Math.sin(a) * 0.55, y: LANTAI + 4.72, z: p[1] + Math.cos(a) * 0.55, arah: a };
};

async function tanah({ datar, garis, kanstin, smooth, jeda }) {
  const S = smooth(JALAN.selatan[0], false),
    w = JALAN.selatan[1];
  // alas rumput seluruh daerah, dipotong di sekitar air
  await jeda();
  datar(
    5,
    6,
    [
      [-197, 21.9],
      [-143, 21.9],
      [-143, 140],
      [-168, 140],
      [-170, 143.4],
      [-191.6, 145.4],
      [-191.6, 101],
      [-181, 101.4],
      [-181, 99],
      [-184.6, 90],
      [-184, 72],
      [-181.5, 62],
      [-180.6, 47],
      [-191.6, 47],
      [-197, 46],
    ],
    0,
    { sd: 5 },
  );
  await jeda();
  datar(
    5,
    6,
    [
      [-197, 46],
      [-193.6, 47],
      [-193.6, 101],
      [-191.6, 145.4],
      [-191.6, 224.4],
      [-197, 232],
    ],
    0,
    { sd: 5 },
  );
  await jeda();
  datar(
    5,
    6,
    [
      [-143, 82],
      [-47, 82],
      [-47, 96],
      [-33, 98],
      [-6.4, 99.6],
      [3, 102],
      [9, 128],
      [-1, 131],
      [-8, 163],
      [-12.5, 194],
      [-14.5, 209],
      [-19, 221],
      [-32.5, 235.5],
      [-55.5, 247],
      [-79, 257.5],
      [-92, 274],
      [-103, 292],
      [-122, 290],
      [-128, 262],
      [-150, 240],
      [-197, 232],
      [-191.6, 224.4],
      [-174, 224.4],
      [-170, 214.4],
      [-158, 213.4],
      [-150, 209],
      [-153.6, 184],
      [-153.6, 172],
      [-139.4, 174.6],
      [-138.4, 166.8],
      [-154, 160],
      [-163, 153],
      [-169.8, 143.4],
      [-168, 140],
      [-143, 140],
    ],
    0,
    { sd: 5 },
  );
  await jeda();
  datar(
    5,
    6,
    [
      [-168, 101],
      [-137, 82.6],
      [-137, 100],
      [-134, 126],
      [-104, 128],
      [-104, 136],
      [-122, 146],
      [-137, 160],
      [-156, 152],
      [-166, 141],
      [-190, 141],
      [-190, 104],
    ],
    0.012,
    { sd: 4 },
  );
  datar(
    5,
    6,
    [
      [-48, 81],
      [0, 81],
      [0, 104],
      [-48, 104],
    ],
    -0.07,
    { sd: 5 },
  ); // celah di sela parkiran motor dan jalan
  // alas di sela daerah ini, GKU, dan Convention Hall, supaya tidak ada parit kosong di antaranya
  datar(
    5,
    6,
    [
      [-207, 20.9],
      [-196, 20.9],
      [-196, 229],
      [-150, 238],
      [-122, 256],
      [-128, 264],
      [-207, 240],
    ],
    -0.01,
    { sd: 5 },
  );
  // alas tipis di tepi kolam dan kanal serta di sela lapangan, tempat potongan rumput di atas tidak bertemu
  for (const g of [
    [
      [-138.2, 166.6],
      [-139, 174.8],
      [-153.4, 172.4],
      [-153.4, 184],
      [-149.6, 209],
      [-158, 213.7],
      [-169.6, 214.7],
      [-173.6, 224.6],
      [-192, 224.6],
    ],
    [
      [-192.6, 101],
      [-192.6, 146],
    ],
    [
      [-192, 101.9],
      [-180.4, 101.9],
    ],
    [
      [-145, 81.8],
      [-46, 81.8],
    ],
    [
      [-48, 78],
      [-31, 78],
    ],
    [
      [1.6, 71],
      [-0.2, 83],
    ],
  ])
    garis(5, 6, g, g[0][1] === 78 ? 11 : g[0][1] === 71 ? 2.8 : 1.1, -0.01, { sd: 5 });
  datar(
    5,
    6,
    [
      [-15, 101],
      [-9.6, 101],
      [-9.6, 116],
      [-15, 116],
    ],
    -0.01,
    { sd: 5 },
  );
  // lapangan bola
  await jeda();
  datar(
    5,
    6,
    [
      [-143, 33],
      [-48, 33],
      [-48, 81.6],
      [-143, 81.6],
    ],
    0.03,
    { sd: 3 },
  );
  // jalan
  await jeda();
  jalanDaerah('tengah', { datar, garis, kanstin, smooth });
  const tepi = d =>
    S.map((p, i) => {
      const a = S[Math.max(0, i - 1)],
        b = S[Math.min(S.length - 1, i + 1)],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      return [p[0] - ((b[1] - a[1]) / l) * d, p[1] + ((b[0] - a[0]) / l) * d];
    });
  await jeda();
  for (const g of luarJalan(tepi(w / 2 + 0.85), smooth, { sela: 1, kecuali: ['selatan'] }))
    garis(8, 2, g, 1.5, 0.11, { sd: 2 });
  for (const g of luarJalan(tepi(-w / 2 - 1.35), smooth, { sela: 1, kecuali: ['selatan'] }))
    garis(8, 3, g, 2.4, 0.11, { sd: 1 });
  await jeda();
  garis(
    8,
    3,
    geserGaris(S, -(w / 2 + 1.45)).filter(p => p[0] < -68 && p[0] > -93),
    2.6,
    0.108,
    { sd: 1 },
  );
  // tepi barat jalan keluar TULT (aspalnya di benda/tanah/), bersambung ke kanstin jalan selatan
  await jeda();
  kanstin(
    smooth(
      [
        [-4.12, 100.2],
        [-3.45, 97],
        [-2.5, 92.5],
        [-1.3, 86.5],
        [-0.3, 81.2],
        [0.35, 77.6],
        [1.15, 73.8],
        [2.3, 68.5],
      ],
      false,
    ),
    false,
    { sisi: 1, sd: 33 },
  );
  // trotoar ubin abu di sisi kolam, menempel di kanstin (foto 418-435); trotoar lebar dan pelataran di timur jalan asrama (foto 299-312)
  await jeda();
  for (const g of luarJalan(
    geserGaris(
      JALAN.kolam[0].filter(p => p[1] > 25 && p[1] < 229),
      -(JALAN.kolam[1] / 2 + 1.5),
    ),
    smooth,
    { sela: 0.6, kecuali: ['kolam'] },
  ))
    garis(8, 3, g, 2.5, 0.12, { sd: 1 });
  await jeda();
  datar(
    8,
    3,
    [
      [-190, 20.86],
      [-47, 20.86],
      [-47, 26.2],
      [-88, 31.6],
      [-93, 25.5],
      [-190, 25.5],
    ],
    0.13,
    { sd: 1 },
  );
  datar(
    5,
    6,
    [
      [-196, 25.4],
      [-93, 25.4],
      [-88, 31.5],
      [-47, 26.1],
      [-47, 34],
      [-196, 34],
    ],
    0.035,
    { sd: 5 },
  );
  // tanah hutan yang teduh di tikungan dan di sekitar parkiran Techno Park, lalu paving gelapnya sampai kaki tangga
  await jeda();
  datar(
    4,
    6,
    [
      [-14.5, 152],
      [-17.5, 172],
      [-22, 195],
      [-25, 208],
      [-29, 218],
      [-40, 226],
      [-60, 235.4],
      [-80, 244],
      [-79, 232],
      [-74, 222],
      [-76, 206],
      [-78, 172],
      [-36, 170],
      [-30, 152],
    ],
    0.014,
    { sd: 46 },
  );
  datar(
    4,
    6,
    [
      [-134, 206],
      [-136, 176],
      [-148, 200],
      [-150, 212],
      [-172, 226],
      [-184, 230],
      [-160, 247],
      [-150, 238],
      [-137, 220],
    ],
    0.013,
    { sd: 46 },
  );
  datar(
    4,
    6,
    [
      [-121, 231],
      [-131, 229],
      [-136, 236],
      [-141, 250],
      [-150, 258],
      [-140, 268],
      [-118, 280],
      [-106, 278],
      [-98, 262],
      [-96, 252],
    ],
    0.012,
    { sd: 46 },
  );
  datar(
    4,
    6,
    [
      [-137, 208],
      [-150, 212],
      [-172, 226],
      [-186, 231],
      [-165, 243],
      [-154, 247],
      [-146, 238],
      [-139, 228],
      [-134, 221],
    ],
    0.0145,
    { sd: 47 },
  );
  await jeda();
  datar(
    0,
    3,
    [
      keTangga(29.2, 11),
      keTangga(29.2, -11),
      [-114, 213.8],
      [-99, 213.4],
      [-90, 222],
      [-81, 231],
      [-81, 238],
      [-88, 247],
      [-93, 249],
      [-120, 229],
      [-130, 228],
      [-136, 218],
      [-137, 208],
    ],
    0.016,
    { sd: 1 },
  );
  datar(
    0,
    3,
    Array.from({ length: 16 }, (_, i) => [-126 + 6.4 * Math.cos((i * PI) / 8), 221 + 5 * Math.sin((i * PI) / 8)]),
    0.029,
    { sd: 1 },
  );
  garis(
    0,
    3,
    [
      [-134.6, 232],
      [-125, 239.5],
      [-113, 249],
    ],
    5.2,
    0.0175,
    { sd: 1 },
  );
  datar(
    2,
    3,
    [
      [-139.6, 237.4],
      [-130, 244.6],
      [-140.4, 257.6],
      [-149.4, 250.6],
    ],
    0.018,
    { sd: 4 },
  ); // lajur kedua dan parkiran grass-block (foto 407-409)
  await jeda();
  {
    const L = Array.from({ length: 17 }, (_, i) => {
      const e = -13 + (26 * i) / 16;
      return keTangga(32 - 3 * (e / 13) ** 2, e);
    }).filter(p => !diJalan(...p, 0.15));
    datar(8, 3, [keTangga(29.2, -11), ...L, keTangga(29.2, 11)], 0.13, { sd: 1 });
    kanstin(smooth(L, false), false, { sisi: 1, sd: 9 });
  }
  await jeda();
  {
    const q = (x, z, w, d, r) => {
        const c = Math.cos(r),
          s = Math.sin(r);
        return [
          [-w, -d],
          [w, -d],
          [w, d],
          [-w, d],
        ].map(([a, b]) => [x + (a * c - b * s) / 2, z + (a * s + b * c) / 2]);
      },
      t = (a, b, w = 0.1, k = 11) => garis(k, 0, [a, b], w, 0.036, { sd: 1 }),
      P = [
        [31.6, -9.8],
        [31.6, -5.4],
        [34.6, -5.4],
        [34.6, -9.8],
      ].map(a => keTangga(...a));
    P.forEach((a, i) => t(a, P[(i + 1) % 4])); // kotak DROP OFF
    const O = q(-106, 236.2, 13, 7.6, 0.63),
      M = q(-106, 236.2, 6.4, 7.6, 0.63);
    O.forEach((a, i) => t(a, O[(i + 1) % 4], 0.08));
    t(M[0], M[3], 0.08, 12);
    t(M[1], M[2], 0.08, 12);
  }
  // halaman gedung beratap rumput: pelat keliling, jalan masuk dari jalan selatan, dan taman bergaris di selatannya
  await jeda();
  datar(
    7,
    3,
    [
      [-80, 93.6],
      [-50, 93.6],
      [-50, 169],
      [-80, 169],
    ],
    0.03,
    { e: () => [3, 3], sd: 1 },
  );
  garis(
    5,
    6,
    [
      [-29.6, 143],
      [-14.4, 143],
    ],
    0.5,
    0.02,
    { sd: 5 },
  );
  await jeda();
  for (let i = 0; i < 11; i++)
    garis(
      7,
      2,
      [
        [-83, 125.4 + i * 3.6],
        [-92 - (i % 3) * 2.4, 123.4 + i * 3.6],
      ],
      0.75,
      0.05,
      { sd: 1 },
    );
  // pelataran di puncak bukit gedung bundar
  await jeda();
  datar(9, 1, lingkar(PT, 21.4, TG + 28, TG + 332, 60), LANTAI, { a: 0.3, o: PT });
}

// isi pondok: lantai semen, lisplang papan yang tidak rata, bubungan, dipan, papan dan bambu bersandar, lembar seng
// tambalan. Undian dari letaknya, bukan dari deret acak bersama
function isiPondok(D, x, z, w, d, h, t, r, b) {
  const h1 = (...q) => {
      const v = Math.sin(q.reduce((s, a, i) => s + a * (12.99 + 47.1 * i), x * 0.37 + z * 0.11)) * 43758.5;
      return v - Math.floor(v);
    },
    c = Math.cos(r),
    s = Math.sin(r),
    L = (u, v) => [x + u * c - v * s, z + u * s + v * c],
    P = (u, y, v) => {
      const q = L(u, v);
      return [q[0], y, q[1]];
    },
    W = w / 2 + 0.5,
    E = d / 2 + 0.5,
    kayu = (i, k = 1) => [0.165, 0.118, 0.078].map(v => v * k * (0.7 + 0.6 * h1(i, 3)));
  D.kotak(x, z, w + 0.3, d + 0.3, -0.05, 0.07, r, [0.27, 0.26, 0.235]);
  [
    [-W, -E, W, -E],
    [W, -E, W, E],
    [W, E, -W, E],
    [-W, E, -W, -E],
  ].forEach(([a, e, f, g], i) => {
    const l = Math.hypot(f - a, g - e),
      n = Math.max(1, Math.round(l / 2.1));
    for (let k = 0; k < n; k++) {
      const m = q => [a + (f - a) * q, e + (g - e) * q],
        A = m(k / n),
        B = m((k + 1) / n),
        y = j => h - 0.1 + (h1(i, k, j) - 0.5) * 0.07;
      D.balok(P(A[0], y(1), A[1]), P(B[0], y(2), B[1]), 0.035, kayu(i * 7 + k, 1.1), { h: 0.15 });
    }
  });
  // bubungan dan jurai: genteng penutup atau pelat seng yang sudah karatan
  {
    const pj = d >= w,
      k = Math.min(0.5, Math.min(W, E) / 2 / Math.max(W, E)) * 2,
      u = pj ? [0, E * (1 - k)] : [W * (1 - k), 0],
      y = h + t,
      g = i =>
        b === 'genteng'
          ? [0.15, 0.08, 0.055].map(v => v * (0.7 + 0.6 * h1(i, 8)))
          : [0.17, 0.115, 0.085].map(v => v * (0.7 + 0.7 * h1(i, 8))),
      ruas = (A, B, o) => {
        const n = Math.max(1, Math.round(Math.hypot(...A.map((v, i) => v - B[i])) / 0.5));
        for (let i = 0; i < n; i++) {
          const f = q => A.map((v, j) => v + (B[j] - v) * q + (j === 1 ? 0.045 : 0)),
            e = f(i / n),
            m = f((i + 1.08) / n);
          e[1] += 0.02 * h1(i, o);
          D.balok(e, m, 0.19, g(i + o), { h: 0.07 });
        }
      };
    ruas(P(-u[0], y, -u[1]), P(u[0], y, u[1]), 1);
    [
      [-W, -E],
      [W, -E],
      [W, E],
      [-W, E],
    ].forEach(([a, e], i) =>
      ruas(P(a, h + 0.02, e), P(pj ? 0 : Math.sign(a) * u[0], y, pj ? Math.sign(e) * u[1] : 0), 20 + i * 9),
    );
  }
  // dipan bambu, bangku, ember, dan yang bersandar
  {
    const q = L(w * 0.16, d * 0.18);
    D.kotak(...q, 1.5, 1.0, 0.42, 0.48, r + 0.05, kayu(1, 1.3), { bawah: true });
    for (const [a, e] of [
      [-0.65, -0.4],
      [0.65, -0.4],
      [0.65, 0.4],
      [-0.65, 0.4],
    ])
      D.kotak(q[0] + a * c - e * s, q[1] + a * s + e * c, 0.07, 0.07, 0.05, 0.42, r, kayu(2), { atap: false });
    D.kotak(...L(-w * 0.3, -d * 0.22), 0.32, 1.3, 0.36, 0.41, r - 0.1, kayu(3, 1.2), { bawah: true });
    D.kotak(...L(-w * 0.3, -d * 0.22), 0.06, 1.0, 0.05, 0.36, r - 0.1, kayu(4));
    D.tabung(...L(w * 0.3, -d * 0.32), 0.14, 0.07, 0.36, ['#2c5a86', '#a33a2c', '#c9c8c0'][Math.floor(h1(5) * 3)], {
      n: 9,
      r1: 0.17,
    });
  }
  for (let i = 0, n = 2 + Math.floor(5 * h1(6)); i < n; i++) {
    const e = h1(7) < 0.5 ? 1 : -1,
      v = -d / 2 + 0.3 + (d - 0.8) * h1(i, 9),
      y = h * (0.6 + 0.32 * h1(i, 10));
    D.balok(
      P(e * (w / 2 + 0.5 + 0.2 * h1(i, 11)), 0, v),
      P(e * (w / 2 - 0.02), y, v + (h1(i, 12) - 0.5) * 0.5),
      0.05 + 0.09 * h1(i, 13),
      kayu(i + 9, 1.3),
      { h: 0.035 },
    );
  }
}

// pagar kawat, pondok, gawang, pematang kolam
async function kebun(K) {
  const D = K.daerah('kebun'),
    { R } = K,
    AB = '#6f7476';
  await K.jeda();
  const kawat = (p, h = 2) => {
    for (let i = 0; i < p.length - 1; i++) {
      const [a, b] = p[i],
        [c, d] = p[i + 1],
        L = Math.hypot(c - a, d - b),
        n = Math.max(1, Math.round(L / 2.6));
      for (let k = 0; k <= n; k++)
        D.tabung(a + ((c - a) * k) / n, b + ((d - b) * k) / n, 0.035, -0.1, h + R(-0.06, 0.06), AB, {
          n: 4,
          tutup: false,
        });
      for (const y of [0.35, h * 0.6, h - 0.1]) D.balok([a, y, b], [c, y, d], 0.02, AB);
    }
  };
  await K.jeda();
  kawat([
    [-143, 34],
    [-143, 82],
    [-92, 82],
  ]);
  kawat(
    [
      [-129.5, 82],
      [-131, 114],
    ],
    1.6,
  );
  kawat(
    [
      [-122, 89],
      [-93, 92],
    ],
    1.6,
  );
  kawat(
    [
      [-92, 82],
      [-95.5, 128],
      [-126, 127],
    ],
    1.6,
  );
  // gawang besar menghadap sumbu lapangan, dan gawang kecil di tengah
  await K.jeda();
  const gawang = (x, z, arah, w, h) => {
    const c = '#dfe0dd';
    for (const e of [-w / 2, w / 2]) {
      D.tabung(x, z + e, 0.06, 0, h, c, { n: 6 });
      D.balok([x, h, z + e], [x + arah * 1.5, 0.1, z + e], 0.05, c);
    }
    D.balok([x, h, z - w / 2], [x, h, z + w / 2], 0.11, c);
  };
  await K.jeda();
  gawang(-137, 57, -1, 7.3, 2.44);
  gawang(-56, 57, 1, 7.3, 2.44);
  gawang(-101, 66, 1, 3.4, 1.9);
  // pondok: [x, z, lebar, panjang, tinggi, puncak, warna, bahan, putar]
  await K.jeda();
  for (const [x, z, w, d, h, t, c, b, r] of [
    [-125, 87, 4.4, 6.4, 2.6, 0.5, '#e3e4e2', 'seng', 0],
    [-126.4, 96, 6, 7.4, 2.7, 2, '#b5673f', 'genteng', 0],
    [-118.8, 115, 3.6, 4.4, 2, 1, '#a88672', 'genteng', 0],
    [-106.4, 141.6, 5.4, 9.4, 2.7, 1.7, '#7d3a34', 'genteng', -0.4],
    [-137.8, 157.6, 5, 5, 2.6, 2.2, '#b5673f', 'genteng', 0.5],
    [-151, 188, 5.6, 5, 2.8, 1.4, '#b9bab6', 'seng', 0],
    [-43, 53, 9.6, 5, 2.7, 0.7, '#8a4a40', 'seng', 0],
  ]) {
    await K.jeda();
    const p = D.sudut(x, z, w, d, r);
    D.limas(p, h, t, c, { b, lebih: 0.5 });
    for (const q of D.geser(p, -0.15)) D.kotak(...q, 0.16, 0.16, -0.3, h, r, '#8f7a62', { atap: false });
    if (h > 2.5 && b === 'genteng') D.dinding(D.geser(p, -0.2), 0, 0.9, '#a99c8a', { lewat: [0] });
    if (!K.ringkas) isiPondok(D, x, z, w, d, h, t, r, b);
  }
  // pematang kolam dari karung dan beton pucat
  await K.jeda();
  for (const p of PEMATANG)
    for (let i = 0; i < p.length - 1; i++) {
      await K.jeda();
      const [a, b] = p[i],
        [c, d] = p[i + 1],
        L = Math.hypot(c - a, d - b),
        n = Math.max(1, Math.round(L / 2.2)),
        r = Math.atan2(d - b, c - a);
      for (let k = 0; k < n; k++) {
        const t = (k + 0.5) / n;
        const lb = R(1, 1.35),
          tg = R(0.16, 0.3),
          pt = r + R(-0.05, 0.05),
          X = a + (c - a) * t,
          Z = b + (d - b) * t;
        if (K.hp) {
          D.kotak(X, Z, L / n + 0.06, lb, -0.5, tg, pt, ['#b9b5a9', '#a8a294', '#c6c3b8'][k % 3]);
          continue;
        }
        // pasangan batu kali: alas semen dan batu yang besar, tinggi, dan warnanya berbeda-beda
        D.kotak(X, Z, L / n + 0.5, 1.16, -0.5, 0.17, r, '#9a968b');
        for (let m = 0; m < 12; m++) {
          const h = j => {
              const v = Math.sin((k + 1) * 12.9 + m * 78.2 + i * 37.7 + j * 9.1 + a) * 43758.5;
              return v - Math.floor(v);
            },
            u = ((((m % 4) + 0.5 + (((m / 4) | 0) % 2 ? 0.25 : -0.1)) / 4) * L) / n - L / n / 2 + (h(1) - 0.5) * 0.1,
            v = (((m / 4) | 0) - 1) * 0.36 + (h(2) - 0.5) * 0.06,
            cs = Math.cos(r),
            sn = Math.sin(r),
            y = 0.2 + 0.05 * h(4),
            w = ['#89847a', '#96908a', '#7a766e', '#8c8376', '#9c988e'][Math.floor(h(5) * 5)],
            B = Array.from({ length: 7 }, (_, j) => {
              const g = (j / 7) * 2 * PI + (h(j + 20) - 0.5) * 0.5,
                q = 0.8 + 0.32 * h(j + 30),
                p = u + Math.cos(g) * 0.33 * q,
                o = v + Math.sin(g) * 0.185 * q;
              return [X + p * cs - o * sn, Z + p * sn + o * cs];
            });
          D.dinding(B, 0.08, y, w);
          D.plat(B, y, w);
        }
      }
    }
  // tempat minum air biru di pinggir lapangan (terlihat di rekaman 18 Agustus)
  await K.jeda();
  for (const z of [47, 66.6]) D.kotak(-49.6, z, 2.4, 1.2, 0, 1, 0.1, '#3d8fc0');
  await pelengkap(D, K, 'tengah');
  return D.jadi();
}

async function pohon(K, tanam, hp) {
  const { R, tebar, keGaris, dalam } = K,
    S = JALAN.selatan[0],
    jalan = (x, z) => keGaris(S, x, z) < 6.4 || Math.abs(x + 200) < 4.6 || diJalan(x, z, 1.8),
    kaki = [keTangga(8, 13), keTangga(35.4, 15), keTangga(35.4, -15), keTangga(8, -13)],
    seng = (x, z) =>
      (x > -116 && x < -98 && z > 211 && z < 222) ||
      dalam(
        [
          [-78, 233],
          [-94, 221],
          [-86, 212],
          [-71.6, 223],
        ],
        x,
        z,
      ),
    lapanganbtp = [
      [-133, 206],
      [-118, 216.5],
      [-98, 222],
      [-88, 228],
      [-84, 238],
      [-90, 247],
      [-120, 226],
      [-131, 224],
    ];
  const taman = (x, z) =>
      Math.hypot(x - PT[0], z - PT[1]) < 32 || dalam(kaki, x, z) || dalam(lapanganbtp, x, z) || seng(x, z),
    gedung = (x, z) => x > -82 && x < -27 && z > 91 && z < 170,
    air = (x, z) => dalam(KOLAM, x, z) || dalam(KANAL, x, z) || PEMATANG.some(p => keGaris(p, x, z) < 2),
    lot2 = (x, z) =>
      dalam(
        [
          [-139.6, 237.4],
          [-130, 244.6],
          [-140.4, 257.6],
          [-149.4, 250.6],
        ],
        x,
        z,
      ) ||
      keGaris(
        [
          [-134.6, 232],
          [-125, 239.5],
          [-113, 249],
        ],
        x,
        z,
      ) < 3.4,
    no = (x, z) => lot2(x, z) || jalan(x, z) || taman(x, z) || gedung(x, z) || air(x, z);
  await K.jeda();
  const hijau = (a = 0.3, b = 0.52) => {
      const k = R(a, b);
      return [k * R(0.84, 1.06), k, k * R(0.74, 0.94)];
    },
    W = (L, a, b, c, d) => L.map(([x, z]) => [x, z, R(a, b), R(0, 6.28), hijau(c, d), 0]),
    aman = (L, s = 1.4) => L.filter(p => !diJalan(p[0], p[1], s));
  // hutan rapat dan gelap di timur dan selatan bukit, sampai tikungan (foto 382-416)
  await K.jeda();
  const rimba = [
      [
        [-140, 176],
        [-148, 214],
        [-160, 236],
        [-196, 234],
        [-190, 226],
        [-172, 226],
        [-150, 212],
        [-132, 240],
        [-128, 262],
        [-120, 288],
        [-108, 262],
        [-94, 240],
        [-60, 228],
        [-38, 216],
        [-24, 196],
        [-16, 172],
        [-34, 170],
        [-82, 172],
        [-86, 160],
        [-96, 166],
        [-126, 162],
      ],
    ],
    btp = [
      [
        [-137, 208],
        [-150, 212],
        [-172, 226],
        [-186, 231],
        [-165, 243],
        [-154, 247],
        [-146, 238],
        [-139, 228],
        [-134, 221],
      ],
      [
        [-121, 231],
        [-131, 229],
        [-136, 236],
        [-141, 250],
        [-150, 258],
        [-140, 268],
        [-118, 280],
        [-106, 278],
        [-98, 262],
        [-96, 252],
      ],
    ],
    besar = [...rimba.flatMap(p => tebar(p, 6.6, no)), ...btp.flatMap(p => tebar(p, 6, no))],
    bawah = [...rimba, ...btp].flatMap(p => tebar(p, 6.8, no));
  // tepi jalan selatan: satu dua pohon renggang sampai z 148, lalu tepi hutan
  await K.jeda();
  const tepi = [
      [-16.8, 131.6],
      [-20.6, 124],
      [-23.4, 111],
      [-19.4, 139],
    ],
    tepihutan = tebar(
      [
        [-15.6, 150],
        [-19.6, 178],
        [-25, 206],
        [-32, 206],
        [-30, 150],
      ],
      5.2,
      no,
    ),
    utara = tebar(
      [
        [-80, 83.5],
        [-49, 83.5],
        [-49, 92],
        [-80, 92],
      ],
      4.6,
    ),
    pagar = [
      ...tebar(
        [
          [-97, 109],
          [-81, 109],
          [-81, 122],
          [-99, 126],
        ],
        7,
        no,
      ),
      ...tebar(
        [
          [-150, 118],
          [-104, 130],
          [-122, 148],
          [-138, 158],
          [-154, 156],
          [-158, 146],
          [-150, 138],
        ],
        8.4,
        no,
      ).filter(() => R(0, 1) < 0.55),
    ];
  // satu deret pohon bertajuk lebar di tepi belakang trotoar kolam (foto 418-435), dan deret lama di seberangnya
  await K.jeda();
  const D2 = geserGaris(JALAN.kolam[0], -(JALAN.kolam[1] / 2 + 2.3)),
    titik = z => {
      let i = 1;
      while (i < D2.length - 1 && D2[i][1] < z) i++;
      const [a, b] = [D2[i - 1], D2[i]],
        t = (z - a[1]) / (b[1] - a[1]);
      return [a[0] + (b[0] - a[0]) * t, z];
    },
    jalur = [],
    seberang = [];
  for (let z = 50; z < 222; z += 6.6) if (Math.abs(z - 187.4) > 3) jalur.push(titik(z + R(-0.8, 0.8)));
  for (let z = 28; z < 230; z += 6.2)
    if (R(0, 1) < 0.85) {
      const p = [-205.4 + R(-0.3, 0.3), z + R(-1.4, 1.4)];
      if (!diJalan(...p, 0.5)) seberang.push(p);
    }
  // di balik kanopi motor: semak dan pohon muda rapat; di pelatarannya pohon besar dan pinus (foto 299-312)
  await K.jeda();
  const belakang = [],
    semak = [];
  for (let x = -192; x < -96; x += 4.6) if (R(0, 1) < 0.88) belakang.push([x + R(-1.2, 1.2), 29.6 + R(-1.6, 2.4)]);
  for (let x = -192; x < -95; x += 3) semak.push([x + R(-0.8, 0.8), 27.6 + R(-0.6, 1.4)]);
  const teduh = [
      [-85, 28.6],
      [-79.4, 24.6],
      [-76, 30.4],
      [-69.6, 28.4],
      [-65, 24.4],
      [-60.6, 30.6],
      [-44.6, 24.4],
      [-41, 28.6],
    ],
    pinus = [
      [-96, 31],
      [-90.4, 35],
      [-82.4, 30.6],
      [-72.4, 24.4],
      [-67.4, 31.4],
      [-56, 24.6],
      [-51.6, 24.4],
      [-150, 32],
      [-112, 33.4],
    ];
  await K.jeda();
  const bibit = [];
  for (let x = -190; x < -134; x += 6.8)
    for (let z = 50; z < 140; z += 6.6) {
      const X = x + R(-0.7, 0.7),
        Z = z + R(-0.7, 0.7);
      if (
        !air(X, Z) &&
        X > -178 + (Z > 101 ? -20 : 0) &&
        !(X > -143 && Z < 84) &&
        Math.hypot(X + 146, Z - 95) > 7 &&
        Math.hypot(X + 126, Z - 92) > 8 &&
        R(0, 1) < (Z > 98 ? 0.2 : 0.7)
      )
        bibit.push([X, Z]);
    }
  // gulma tinggi di antara trotoar dan kolam, gelagah di tepi kanal
  await K.jeda();
  const gelagah = [
    [-182.4, 56],
    [-181, 60],
    [-183.4, 66],
    [-185, 73],
    [-186, 82],
    [-185.4, 92],
    [-190.6, 71],
    [-189.8, 100],
    [-183, 50.6],
  ];
  // pohon di trotoar jalan selatan dan rambatan di tembok kampung (foto 376-392)
  await K.jeda();
  const G2 = geserGaris(S, -3.9),
    trotoar = [];
  for (let i = 1; i < G2.length; i++) {
    const [a, b] = [G2[i - 1], G2[i]],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (a[1] > 176 && a[1] < 256)
      for (let k = 0; k < Math.max(1, Math.round(l / 8.4)); k++) {
        const t = (k + 0.5) / Math.max(1, Math.round(l / 8.4));
        trotoar.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
      }
  }
  const H2 = geserGaris(S, -6.1),
    rambat = [];
  for (let i = 1; i < H2.length; i++) {
    const [a, b] = [H2[i - 1], H2[i]],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      n = Math.round(l / 3);
    if (a[1] < 270)
      for (let k = 0; k < n; k++)
        if (R(0, 1) < 0.5) {
          const t = k / n;
          rambat.push([
            a[0] + (b[0] - a[0]) * t,
            a[1] + (b[1] - a[1]) * t,
            R(0.45, 0.8),
            R(0, 6.28),
            hijau(0.24, 0.4),
            R(0.9, 1.5),
          ]);
        }
  }
  // tepi hutan yang menjorok sampai dekat kanstin (foto 385-392)
  const G3 = geserGaris(S, 5.2),
    pinggir = [];
  for (let i = 1; i < G3.length; i++) {
    const [a, b] = [G3[i - 1], G3[i]],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      n = Math.round(l / 2.8);
    if (a[1] > 150 && a[1] < 262)
      for (let k = 0; k < n; k++) {
        const t = k / n,
          p = [a[0] + (b[0] - a[0]) * t - R(0, 1.8), a[1] + (b[1] - a[1]) * t - (a[1] > 215 ? R(0, 1.8) : 0)];
        if (R(0, 1) < 0.85 && !diJalan(...p, 1.1) && Math.hypot(p[0] + 50, p[1] - 231) > 2.4) pinggir.push(p);
      }
  }
  const gulma = [];
  for (let z = 46; z < 224; z += K.ringkas ? 3.4 : 1.35) {
    const [x] = titik(z),
      p = [x + 1.5 + R(0, 2.4), z + R(-0.8, 0.8)];
    if (!dalam(KANAL, ...p) || R(0, 1) < 0.3) gulma.push(p);
  }
  // semak tinggi dan pisang di antara rumah z 104-118: tampak dari jalan di atas tembok
  const kebunkampung = [
    [4.6, 114],
    [3.6, 116.4],
    [6, 112.8],
  ];
  await K.jeda();
  return [
    await tanam(
      'peneduhrimbatengah',
      'peneduhtinggi',
      W([...besar.filter((_, i) => i % 5 < 3), ...tepihutan], 0.8, 1.2, 0.15, 0.25),
    ),
    await tanam('peneduhtengah', 'peneduhjauh', [
      ...W(
        besar.filter((_, i) => i % 5 > 2),
        0.85,
        1.3,
        0.16,
        0.28,
      ),
      ...W(pagar, 0.6, 0.95, 0.22, 0.38),
      ...W(
        [
          [-146, 95],
          [-140, 129],
          [-129, 100],
        ],
        0.8,
        1,
        0.24,
        0.34,
      ),
      ...W([[-13.4, 112.6]], 1.05, 1.1, 0.16, 0.18),
    ]),
    await tanam('peneduhpelatarantengah', 'peneduhtinggi', [
      ...W(aman(teduh), 0.62, 0.84, 0.18, 0.28),
      ...W(aman(trotoar, 0.8), 0.5, 0.7, 0.2, 0.32),
    ]),
    await tanam('cemaratengah', 'cemara', W(aman(pinus), 1, 1.35, 0.22, 0.3)),
    await tanam(
      'peneduhketapangtengah',
      'ketapang1',
      jalur.map(([x, z]) => [x, z, R(0.92, 1.15), R(0, 6.28), hijau(0.62, 0.85), 0]),
    ),
    await tanam('pohontengah', 'pohonhalaman', [
      ...W(seberang, 0.9, 1.35, 0.34, 0.52),
      ...W(belakang, 0.95, 1.4, 0.24, 0.38),
      ...W(utara, 1, 1.35, 0.26, 0.36),
      ...W(tepi, 0.9, 1.3, 0.3, 0.42),
      ...W(bibit, 0.32, 0.52, 0.4, 0.6).map((q, i) => {
        if (!K.ringkas) q[2] *= 0.45 + 1.9 * (Math.abs(Math.sin(q[0] * 12.99 + q[1] * 78.23) * 43758.5) % 1) ** 2;
        return q;
      }),
      ...W(kebunkampung, 0.9, 1.2, 0.3, 0.42),
      ...W(
        [
          [-196, 23.6],
          [-193.6, 24.6],
          [-191.4, 23.4],
        ].filter(p => !diJalan(...p, 0.6)),
        0.42,
        0.55,
        0.6,
        0.8,
      ),
      // tepi parkiran motor dan jalan selatan: dulu gambar pohon pipih
      ...W(
        [
          [-14.3, 74.2],
          [-18.6, 75.4],
          [-25, 75.6],
          [-31, 76.6],
          [-20.9, 79],
          [-31.4, 230.5],
          [-43.9, 236.4],
          [-38.3, 239.4],
          [-46, 250],
          [-58.7, 248.6],
        ].filter(p => p[1] < 100 && !diJalan(...p, 2.8)),
        0.75,
        1.25,
        0.34,
        0.5,
      ),
      ...W(
        [
          [-33.4, 81],
          [-35.4, 90],
        ],
        0.3,
        0.46,
        0.4,
        0.58,
      ),
    ]),
    await tanam('perdubelukartengah', 'belukar', [
      ...W(bawah, 0.7, 1.25, 0.16, 0.28),
      ...W(pinggir, 0.75, 1.35, 0.18, 0.32),
      ...W(semak, 0.7, 1.1, 0.2, 0.32),
      ...W(gelagah, 1, 1.5, 0.4, 0.58),
    ]),
    await tanam('semakrambattengah', 'belukar', rambat),
    await tanam('semakgulmatengah', 'semakrendah', W(gulma, 1.1, 2.2, 0.55, 0.85)),
    await tanam(
      'perdutengah',
      'perdu',
      [140, 158, 176, 196].map(a => {
        const p = lingkar(PT, 17.6, a + 40, a + 40, 1)[0];
        return [...p, 1.1, 0, [0.5, 0.56, 0.4], LANTAI + 0.6];
      }),
    ),
  ];
}
