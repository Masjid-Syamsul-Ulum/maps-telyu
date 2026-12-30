// Kampus tengah: lapangan bola, dua gedung beratap rumput (Bandung Techno Park), gedung bundar bertugu dengan taman bertangga,
// kebun, kandang rusa, dan kolam. Letak dari foto satelit, bentuk dan warna dari rekaman drone.
// Yang masih perkiraan: letak tiap pohon, isi muka gedung yang tertutup pohon, dan tinggi tepat tugu.
import { rinci, asramaKecil } from '../perkakas/rinci.js';
import { GEDUNG } from './asrama/index.js';
import { JALAN } from './kampus.js';
import { jalanDaerah, luarJalan, diJalan } from '../perkakas/simpang.js';
const NOMOR = [12, 10, 11, 9, 3, 8, 2, 5, 7, 1, 4, 6],
  PI = Math.PI;
const BTP1 = [
    [-77.6, 96.2],
    [-49.4, 96],
    [-49.4, 136.2],
    [-77.6, 136.4],
  ],
  BTP2 = [
    [-77.6, 145.3],
    [-49.4, 145.3],
    [-49.4, 165.8],
    [-77.6, 165.8],
  ];
// gedung bundar: bulat telur; t = 0 ke utara, seperempat putaran ke timur
const PB = [-104.2, 182.4],
  bulat =
    (a, b, m, c = PB) =>
    t => {
      const x = a * Math.cos(t),
        z = b * Math.sin(t),
        k = Math.cos(m),
        s = Math.sin(m);
      return [c[0] + x * k - z * s, c[1] + x * s + z * k];
    };
const LUAR = bulat(12.3, 13.6, 0.3),
  DALAM = bulat(5.2, 8, 0.3, [-108.6, 183.4]),
  LANTAI = 1.2;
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
const KANAL = [
  [-193.6, 47],
  [-180.6, 47],
  [-181.5, 62],
  [-184, 72],
  [-184.6, 90],
  [-181, 99],
  [-184, 101.4],
  [-193.6, 101],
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
const lingkar = (c, r, a, b, n = 24) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const t = ((a + ((b - a) * i) / n) * PI) / 180;
    return [c[0] + r * Math.cos(t), c[1] + r * Math.sin(t)];
  });
const PT = [-108, 186.4]; // pusat taman bertangga; sudut 90 = timur

export async function bangun({ T, K, lantai, tanam, hp, jeda }) {
  const G = await lantai(tanah);
  await jeda();
  G.add(K.air([KOLAM], -0.02, '#26352a'), K.air([KANAL], -0.02, '#1f3038'));
  G.add(...(await techno(K)).children);
  await jeda();
  G.add(...(await bundar(K)).children);
  await jeda();
  G.add(...(await kebun(K)).children);
  await jeda();
  G.add(K.tulisan('BANDUNG TECHNO PARK', { w: 13, h: 1, ...hurufBundar(), warna: '#5f6468', jari: 13.4 }));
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
  return { x: p[0] + Math.sin(a) * 0.55, y: LANTAI + 5.1, z: p[1] + Math.cos(a) * 0.55, arah: a };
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
    { sd: 16 },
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
    { sd: 16 },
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
      [-14, 96],
      [-8, 140],
      [-14, 175],
      [-23, 204],
      [-36, 224],
      [-60, 236],
      [-84, 244],
      [-96, 256],
      [-104, 286],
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
    { sd: 16 },
  );
  await jeda();
  datar(
    4,
    5,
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
    { sd: 9 },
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
    { sd: 16 },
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
    { sd: 16 },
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
    garis(5, 6, g, g[0][1] === 78 ? 11 : g[0][1] === 71 ? 2.8 : 1.1, -0.01, { sd: 16 });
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
    { sd: 16 },
  );
  // lapangan bola
  await jeda();
  datar(
    5,
    4,
    [
      [-143, 33],
      [-48, 33],
      [-48, 81.6],
      [-143, 81.6],
    ],
    0.03,
    { sd: 13 },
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
  // tepi barat jalan keluar TULT (aspalnya di benda/tanah/), bersambung ke kanstin jalan selatan
  await jeda();
  kanstin(
    smooth(
      [
        [-7.77, 100.2],
        [-7.05, 97],
        [-5.5, 92.5],
        [-3, 86.5],
        [-0.9, 81.2],
        [0.5, 77.6],
        [1.4, 73.8],
        [2.5, 68.5],
      ],
      false,
    ),
    false,
    { sisi: 1, sd: 33 },
  );
  await jeda();
  garis(
    8,
    2,
    [
      [-196.1, 22],
      [-196.1, 229],
    ],
    1.4,
    0.11,
    { sd: 2 },
  );
  // halaman gedung beratap rumput: pelat keliling, jalan masuk dari jalan selatan, dan taman bergaris di selatannya
  await jeda();
  datar(
    7,
    3,
    [
      [-80, 93.6],
      [-36.6, 93.6],
      [-36.6, 169],
      [-80, 169],
    ],
    0.03,
    { e: () => [3, 3], sd: 1 },
  );
  datar(
    6,
    3,
    [
      [-36.6, 139],
      [-9.6, 139],
      [-10.6, 147],
      [-36.6, 147],
    ],
    0.032,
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
  // taman bertangga: pelataran atas, anak tangga ke timur, halaman bawah
  await jeda();
  datar(9, 1, [...lingkar(PT, 21.4, 40, 215, 40), ...lingkar(PT, 21.4, 215, 400, 30)], LANTAI, { a: 0.3, o: PT });
  await jeda();
  for (let i = 0; i < 8; i++) {
    await jeda();
    const r = 21.4 + i * 1.32;
    datar(
      7,
      1,
      [...lingkar(PT, r + 1.34, 57, 122, 16), ...lingkar(PT, r, 57, 122, 16).reverse()],
      LANTAI - 0.15 * (i + 1),
      { e: () => [2.4, 2.4], sd: 1 },
    );
  }
  await jeda();
  datar(8, 2, [...lingkar(PT, 44, 60, 118, 14), ...lingkar(PT, 31.8, 57, 122, 16).reverse()], 0.03, { sd: 3 });
  garis(
    8,
    2,
    [
      [-96, 226],
      [-88, 238],
      [-87, 243],
    ],
    5,
    0.032,
    { sd: 3 },
  );
}

// Bandung Techno Park: lantai atas berbilah mendatar menggantung di atas lantai bawah berkaca, atap rumput kering
async function techno(K) {
  const D = K.daerah('techno'),
    { R, C } = K,
    AB = '#aeb2b2',
    H = 8.2;
  await K.jeda();
  for (const [p, n] of [
    [BTP1, 9],
    [BTP2, 5],
  ]) {
    await K.jeda();
    const dalam = D.geser(p, -1.7);
    D.dinding(dalam, 0, 3.3, '#8e8f8c');
    D.plat(p, 3.3, '#7c7d7a', { turun: true });
    D.dinding(D.geser(p, -0.25), 3.3, 7.1, '#5d6164', { kaki: 1 });
    for (let i = 0; i < 4; i++) {
      const f = D.mukaKe(p, i),
        L = f.L,
        m = Math.round(L / 4.4);
      f.kotak(0, L, 3.3, 4.2, 0.02, AB, { b: 'bilah', mulai: -0.3 });
      f.kotak(0, L, 6.7, H, 0.1, '#b9bcbb', { mulai: -0.3 });
      for (let k = 0; k < m; k++) {
        const a = (L * k) / m,
          b = (L * (k + 1)) / m;
        f(a + 0.3, b - 0.3, 4.2, 6.7, '#232b30', { b: 'kaca', maju: -0.2 });
        for (let j = 0; j < 5; j++)
          if ((k * 3 + j * 2) % 7 !== 1)
            f.kotak(
              a + (b - a) * [0, 0, 0.22, 0, 0.09][(j * 3 + k) % 5],
              b - (b - a) * [0.17, 0, 0, 0, 0.06][(j + k * 2) % 5],
              4.24 + j * 0.49,
              4.65 + j * 0.49,
              0.14,
              (j * 5 + k * 3) % 4 ? '#eceeed' : '#dcdfde',
              { mulai: -0.1 },
            );
        f.kotak(a - 0.06, a + 0.06, 4.2, 6.7, 0.12, AB, { mulai: -0.2 });
      }
      const g = D.mukaKe(dalam, i),
        q = Math.round(g.L / 3.6);
      for (let k = 0; k < q; k++) {
        const a = (g.L * (k + 0.1)) / q,
          b = (g.L * (k + 0.9)) / q;
        g(a, b, k % 3 ? 0.9 : 0.05, 2.7, '#20262a', { b: 'kaca' });
        g(a, b, 1.75, 1.8, '#c9cac8', { maju: 0.06 });
      }
      for (let k = 0; k <= m; k += 2) {
        const [x, z] = f.titik(Math.min(L - 0.4, Math.max(0.4, (L * k) / m)), -0.45);
        D.tabung(x, z, 0.17, -0.2, 3.3, '#8a3a34', { n: 8, tutup: false });
      }
    }
    // rumput: petak bergelombang dengan warna yang berubah-ubah
    const [a, , c] = p,
      x0 = a[0] + 0.5,
      x1 = c[0] - 0.5,
      z0 = Math.min(a[1], p[1][1]) + 0.5,
      z1 = c[1] - 0.5,
      nx = 7,
      nz = n + 2,
      t = (i, j) => (i && j && i < nx && j < nz ? 0.35 + 0.28 * Math.sin(i * 2.1 + j * 1.3) : 0.1),
      W = (i, j) => {
        const k = 0.5 + 0.5 * Math.sin(i * 1.7 + Math.cos(j * 0.9 + p[0][1]) * 2.2),
          q = C('#9c8358'),
          e = C('#a1865c'),
          h = C('#958157');
        return q.map((v, m) => v * (1 - k) + (j % 3 ? e : h)[m] * k);
      };
    for (let i = 0; i < nx; i++)
      for (let j = 0; j < nz; j++) {
        const P = [
          [i, j],
          [i + 1, j],
          [i + 1, j + 1],
          [i, j + 1],
        ].map(([u, v]) => [x0 + ((x1 - x0) * u) / nx, H - 0.35 + t(u, v), z0 + ((z1 - z0) * v) / nz]);
        D.bidang('atapkebun', P, [0, 1, 0], W(i, j), { uv: P.map(q => [q[0] / 9, q[2] / 9]) });
      }
    D.bibir(D.geser(p, -0.02), H - 0.4, H, 0.3, '#c4c6c4');
    // sayap utara yang lebih rendah: dak beton, kotak mesin, dan tandon
    const s = [
      [-49.4, p[0][1] + 1],
      [-39.4, p[0][1] + 1],
      [-39.4, p[2][1] - 1],
      [-49.4, p[2][1] - 1],
    ];
    D.gedung(s, 0, 4.6, '#b7b8b4', { atap: '#77736a' });
    D.bibir(s, 4.4, 5, 0.25, '#c4c5c2');
    const u = D.mukaKe(s, 1);
    D.deret(u, n, 1.8, 1, 1.9, { kaca: '#232b30' });
    u(u.L * 0.46, u.L * 0.54, 0, 2.7, '#1f2528', { b: 'kaca' });
    u.kotak(u.L * 0.42, u.L * 0.58, 3, 3.2, 2.4, '#c9cac7');
    for (const k of [0.3, 0.75]) {
      const z = p[0][1] + (p[2][1] - p[0][1]) * k;
      D.kotak(-44, z, 4.4, 4.6, 4.5, 7.4, 0, '#c1c2be');
      for (const e of [-1, 1])
        D.tabung(-46.6 + (e + 1) * 0.1, z + e * 3.4, 0.62, 4.5, 6.2, n > 6 ? '#c9ccce' : '#a6372f', { n: 10 });
    }
  }
  await K.jeda();
  {
    const p = D.sudut(-46, 153.5, 6.4, 10, 0);
    D.limas(p, 8.8, 0.5, '#d6d8d8', { b: 'seng', lebih: 0.1 });
    for (const q of D.geser(p, -0.4)) D.tabung(...q, 0.1, 4.5, 8.8, '#6d7173', { n: 6, tutup: false });
  }
  {
    const A = rinci(D, K);
    A.sepanjang(...JALAN.selatan);
    A.sepanjang(...JALAN.kolam, { hindar: (x, z) => K.dalam(KOLAM, x, z) });
  }
  return asramaKecil(D, K, 'kios');
}

// gedung bundar: cincin beratap panel putih miring keluar, kaca di bawahnya, tugu lonjong dari tengah
async function bundar(K) {
  const D = K.daerah('bundar'),
    { C, R } = K,
    n = 48,
    y0 = LANTAI,
    P3 = (f, t, y, k = 0) => {
      const p = f(t),
        a = Math.atan2(p[1] - PB[1], p[0] - PB[0]);
      return [p[0] + Math.cos(a) * k, y, p[1] + Math.sin(a) * k];
    },
    ub = i => (i / n) * 2 * PI,
    tepi = t => y0 + 6.6 + 0.55 * Math.cos(t);
  await K.jeda();
  for (let i = 0; i < n; i++) {
    await K.jeda();
    const a = ub(i),
      b = ub(i + 1),
      m = (a + b) / 2,
      N = [Math.cos(m + 0.3), 0, Math.sin(m + 0.3)],
      k = R(0.93, 1.05);
    D.bidang(
      'kaca',
      [P3(LUAR, a, y0, -1.5), P3(LUAR, b, y0, -1.5), P3(LUAR, b, y0 + 3.9, -1.5), P3(LUAR, a, y0 + 3.9, -1.5)],
      N,
      C('#1d2326'),
    );
    if (i % 2 === 0) {
      const q = P3(LUAR, a, 0, -0.7);
      D.tabung(q[0], q[2], 0.12, y0 - 0.1, y0 + 3.9, '#c6c8c8', { n: 6, tutup: false });
      const w = P3(LUAR, a, 0, -1.45);
      D.kotak(w[0], w[2], 0.12, 0.12, y0, y0 + 3.9, a, '#d2d3d2', { atap: false });
    }
    D.bidang(
      'tembok',
      [P3(LUAR, a, y0 + 3.9, -2), P3(LUAR, b, y0 + 3.9, -2), P3(LUAR, b, y0 + 3.9, 0), P3(LUAR, a, y0 + 3.9, 0)],
      [0, -1, 0],
      C('#8f918f'),
    );
    const A = P3(LUAR, a, y0 + 3.9, 0),
      B = P3(LUAR, b, y0 + 3.9, 0),
      E = P3(LUAR, b, tepi(b), 0.5),
      F = P3(LUAR, a, tepi(a), 0.5);
    D.bidang('bilah', [A, B, E, F], N, C('#c9ccca', k), {
      uv: [
        [i, 0],
        [i + 1, 0],
        [i + 1, 1.7],
        [i, 1.7],
      ],
    });
    // atap dari tepi luar ke bukaan tengah, berpanel
    for (let j = 0; j < 4; j++) {
      const f = (t, u) => {
        const p = P3(LUAR, t, 0, 0.5),
          q = P3(DALAM, t, 0, 0);
        return [p[0] + (q[0] - p[0]) * u, tepi(t) - 0.9 * u, p[2] + (q[2] - p[2]) * u];
      };
      D.bidang(
        'granit',
        [f(a, j / 4), f(b, j / 4), f(b, (j + 1) / 4), f(a, (j + 1) / 4)],
        [0, 1, 0],
        C('#e9ebe9', R(0.94, 1.03)),
        {
          uv: [
            [i / 2, j / 2],
            [(i + 1) / 2, j / 2],
            [(i + 1) / 2, (j + 1) / 2],
            [i / 2, (j + 1) / 2],
          ],
        },
      );
    }
    const q = (t, y) => {
      const p = DALAM(t);
      return [p[0], y, p[1]];
    };
    D.bidang('kaca', [q(a, y0), q(b, y0), q(b, tepi(b) - 0.9), q(a, tepi(a) - 0.9)], [-N[0], 0, -N[2]], C('#2a3236'));
  }
  // tugu: penampang lonjong, mengecil ke atas; sirip setengah tinggi di sisi utara
  await K.jeda();
  const tugu = (c, a, b, y1, k, m) => {
    const s = 20,
      e = (t, y) => {
        const f = 1 - ((1 - k) * (y - y0)) / (y1 - y0);
        return [c[0] + Math.cos(t) * a * f, y, c[1] + Math.sin(t) * b * f];
      },
      lap = Math.round((y1 - y0) / 1.9);
    for (let j = 0; j < lap; j++) {
      const u = y0 + ((y1 - y0) * j) / lap,
        v = y0 + ((y1 - y0) * (j + 1)) / lap,
        w = R(0.94, 1.03);
      for (let i = 0; i < s; i++) {
        const A = (i / s) * 2 * PI,
          B = ((i + 1) / s) * 2 * PI,
          N = [Math.cos((A + B) / 2) / a, 0, Math.sin((A + B) / 2) / b],
          l = Math.hypot(N[0], N[2]);
        D.bidang(
          'tembok',
          [e(A, u), e(B, u), e(B, v - 0.07), e(A, v - 0.07)],
          N.map(q => q / l),
          C('#dde0e0', w),
        );
        D.bidang(
          'tembok',
          [e(A, v - 0.07), e(B, v - 0.07), e(B, v), e(A, v)],
          N.map(q => q / l),
          C('#7f8585'),
        );
      }
    }
    D.plat(
      Array.from({ length: s }, (_, i) => {
        const p = e((i / s) * 2 * PI, y1);
        return [p[0], p[2]];
      }),
      y1,
      '#9da1a1',
    );
  };
  await K.jeda();
  tugu([-108.8, 184.8], 1.75, 3.1, y0 + 35, 0.52);
  tugu([-107.6, 187.4], 1.5, 2.3, y0 + 17.5, 0.8);
  D.tabung(-108.8, 184.8, 0.05, y0 + 35, y0 + 38.5, '#8a8d8e', { n: 5 });
  // tepi pelataran, dinding penahan, dan lereng rumput
  await K.jeda();
  const ring = (r0, y, r1, yy, a, b, bh, w) => {
    const A = lingkar(PT, r0, a, b, 30),
      B = lingkar(PT, r1, a, b, 30);
    for (let i = 0; i < 30; i++)
      D.bidang(
        bh,
        [
          [A[i][0], y, A[i][1]],
          [A[i + 1][0], y, A[i + 1][1]],
          [B[i + 1][0], yy, B[i + 1][1]],
          [B[i][0], yy, B[i][1]],
        ],
        [B[i][0] - A[i][0], 6, B[i][1] - A[i][1]],
        C(w),
      );
  };
  await K.jeda();
  ring(21.9, LANTAI + 0.02, 31.5, -0.05, 122, 417, 'rumput', '#6d7b3c');
  await K.jeda();
  const bibir = (r, a, b, h, w, wr) => {
    const A = lingkar(PT, r, a, b, 26),
      B = lingkar(PT, r + w, a, b, 26);
    for (let i = 0; i < 26; i++) {
      const y1 = LANTAI + h,
        q = (p, y) => [p[0], y, p[1]],
        o = [A[i][0] - PT[0], 0, A[i][1] - PT[1]];
      D.bidang('tembok', [q(A[i], y1), q(A[i + 1], y1), q(B[i + 1], y1), q(B[i], y1)], [0, 1, 0], C(wr));
      D.bidang(
        'tembok',
        [q(A[i], LANTAI), q(A[i + 1], LANTAI), q(A[i + 1], y1), q(A[i], y1)],
        o.map(v => -v),
        C(wr, 0.86),
      );
      D.bidang(
        'tembok',
        [q(B[i], LANTAI - 0.4), q(B[i + 1], LANTAI - 0.4), q(B[i + 1], y1), q(B[i], y1)],
        o,
        C(wr, 0.8),
      );
    }
  };
  await K.jeda();
  bibir(21.2, 126, 214, 0.45, 0.9, '#c9cbc8');
  bibir(21.2, -8, 52, 0.45, 0.9, '#c9cbc8');
  await K.jeda();
  for (let i = 0; i < 8; i++) {
    await K.jeda();
    const r = 21.4 + i * 1.32,
      y = LANTAI - 0.15 * i,
      A = lingkar(PT, r, 57, 122, 16);
    for (let k = 0; k < 16; k++)
      D.bidang(
        'tembok',
        [
          [A[k][0], y - 0.15, A[k][1]],
          [A[k + 1][0], y - 0.15, A[k + 1][1]],
          [A[k + 1][0], y, A[k + 1][1]],
          [A[k][0], y, A[k][1]],
        ],
        [A[k][0] - PT[0], 0, A[k][1] - PT[1]],
        C('#8c8e8b'),
      );
  }
  await K.jeda();
  for (const a of [56, 123])
    for (let i = 0; i < 4; i++) {
      await K.jeda();
      const p = lingkar(PT, 23 + i * 2.6, a, a, 1)[0];
      D.kotak(...p, 2.6, 0.5, -0.2, LANTAI - 0.3 * i + 0.35, (a * PI) / 180, '#bfc1be');
    }
  // pot tanaman besar dan papan merah kecil di pelataran
  await K.jeda();
  for (const a of [140, 158, 176, 196]) {
    await K.jeda();
    const p = lingkar(PT, 17.6, a, a, 1)[0];
    D.tabung(...p, 0.75, LANTAI, LANTAI + 0.7, '#8b8d8a', { n: 12, r1: 1 });
  }
  D.kotak(-116, 202.4, 2.6, 0.12, LANTAI + 0.3, LANTAI + 1.5, 0.5, '#a3282c');
  return D.jadi();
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
  // pagar putih di antara jalan dan kolam
  await K.jeda();
  for (let z = 26; z < 230; z += 3.4) {
    await K.jeda();
    D.kotak(-195.2, z, 0.14, 0.14, -0.1, 1, 0, '#d9dad7');
    if (z < 226) for (const y of [0.5, 0.9]) D.balok([-195.2, y, z], [-195.2, y, z + 3.4], 0.06, '#d9dad7');
  }
  // tempat minum air biru di pinggir lapangan (terlihat di rekaman 18 Agustus)
  await K.jeda();
  for (const z of [47, 66.6]) D.kotak(-49.6, z, 2.4, 1.2, 0, 1, 0.1, '#3d8fc0');
  return D.jadi();
}

async function pohon(K, tanam, hp) {
  const { R, tebar, keGaris, dalam } = K,
    S = JALAN.selatan[0],
    jalan = (x, z) => keGaris(S, x, z) < 6.4 || Math.abs(x + 200) < 4.6 || diJalan(x, z, 1.8),
    taman = (x, z) => Math.hypot(x - PT[0], z - PT[1]) < 25 || dalam(lingkar(PT, 46, 56, 122, 10).concat([PT]), x, z),
    gedung = (x, z) => x > -82 && x < -35 && z > 91 && z < 170,
    air = (x, z) => dalam(KOLAM, x, z) || dalam(KANAL, x, z) || PEMATANG.some(p => keGaris(p, x, z) < 2),
    no = (x, z) => jalan(x, z) || taman(x, z) || gedung(x, z) || air(x, z) || (x > -37 && z > 137 && z < 149);
  await K.jeda();
  const hijau = (a = 0.3, b = 0.52) => {
      const k = R(a, b);
      return [k * R(0.92, 1.12), k, k * R(0.8, 1)];
    },
    W = (L, a, b, c, d) => L.map(([x, z]) => [x, z, R(a, b), R(0, 6.28), hijau(c, d), 0]);
  // hutan kampus: rapat di timur dan selatan gedung bundar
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
    besar = rimba.flatMap(p => tebar(p, 7.6, no));
  await K.jeda();
  const tepi = tebar(
      [
        [-37, 92],
        [-15, 98],
        [-9, 137],
        [-13, 170],
        [-35, 170],
        [-35, 136],
      ],
      8.6,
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
          [-168, 118],
          [-104, 130],
          [-122, 148],
          [-138, 158],
          [-154, 156],
          [-166, 140],
          [-178, 138],
        ],
        8.4,
        no,
      ).filter(() => R(0, 1) < 0.55),
    ];
  await K.jeda();
  const jalur = [];
  for (let z = 28; z < 230; z += 6.2)
    for (const x of [-205.4, -196.2])
      if (R(0, 1) < 0.85) {
        const p = [x + R(-0.3, 0.3), z + R(-1.4, 1.4)];
        if (!diJalan(...p, 0.5)) jalur.push(p);
      }
  await K.jeda();
  const lapangan = [];
  for (let x = -141; x < -52; x += 6.4) if (R(0, 1) < 0.8) lapangan.push([x + R(-1, 1), 31 + R(-0.8, 0.8)]);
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
        Math.hypot(X + 126, Z - 92) > 8
      )
        bibit.push([X, Z]);
    }
  await K.jeda();
  return [
    tanam('peneduhtengah', 'peneduhjauh', [
      ...W(besar, 0.78, 1.25, 0.2, 0.36),
      ...W(tepi, 0.7, 1.05, 0.22, 0.38),
      ...W(pagar, 0.6, 0.95, 0.22, 0.38),
      ...W(
        [
          [-146, 95],
          [-162, 68],
          [-140, 129],
          [-129, 100],
        ],
        0.8,
        1,
        0.24,
        0.34,
      ),
    ]),
    tanam('pohontengah', 'pohonhalaman', [
      ...W(jalur, 0.9, 1.35, 0.34, 0.52),
      ...W(lapangan, 0.95, 1.5, 0.32, 0.48),
      ...W(utara, 1, 1.35, 0.26, 0.36),
      ...W(bibit, 0.32, 0.52, 0.4, 0.6).map((q, i) => {
        if (!K.ringkas) q[2] *= 0.45 + 1.9 * (Math.abs(Math.sin(q[0] * 12.99 + q[1] * 78.23) * 43758.5) % 1) ** 2;
        return q;
      }),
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
        ],
        0.75,
        1.25,
        0.34,
        0.5,
      ),
      ...W(
        [
          [-20.9, 50.7],
          [-16.2, 51.9],
          [-33.4, 81],
          [-29.6, 88.4],
          [-14.3, 85.4],
          [-4.6, 82.6],
          [-7.6, 86.2],
          [-35.4, 90],
          [-9.6, 88.8],
        ],
        0.3,
        0.46,
        0.4,
        0.58,
      ),
      ...(hp
        ? []
        : W(
            [
              [-72, 250],
              [-64, 262],
              [-78, 264],
              [-88, 274],
              [-70, 280],
              [-92, 288],
              [-80, 296],
              [-58, 274],
            ],
            1.0,
            1.7,
            0.3,
            0.46,
          )),
    ]),
    tanam(
      'perdutengah',
      'perdu',
      [140, 158, 176, 196].map(a => {
        const p = lingkar(PT, 17.6, a, a, 1)[0];
        return [...p, 1.1, 0, [0.5, 0.56, 0.4], LANTAI + 0.6];
      }),
    ),
  ];
}
