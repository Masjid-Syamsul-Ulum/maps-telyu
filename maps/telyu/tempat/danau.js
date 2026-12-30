// Gedung Bangkit (rektorat), jalan utama dan bundarannya, dua danau dengan tenda di antaranya, pelataran mural, dan menara pemancar.
// Letak dan ukuran dari foto satelit, bentuk dan warna dari rekaman drone 17 Agustus 2026.
// Yang masih perkiraan: susunan bidang warna mural, letak tiap pohon, dan muka dua gedung bergenteng di barat (tertutup pohon).
import { rinci } from '../perkakas/rinci.js';
import { JALAN } from './kampus.js';
import { jalanDaerah, diJalan } from '../perkakas/simpang.js';
const PI = Math.PI,
  elips = (cx, cz, a, b, t0, t1, n) =>
    Array.from({ length: n + 1 }, (_, i) => {
      const t = ((t0 + ((t1 - t0) * i) / n) * PI) / 180;
      return [cx + a * Math.cos(t), cz + b * Math.sin(t)];
    }); // 0 = utara, 90 = timur
const kot = (a, b, c, d) => [
  [a, b],
  [c, b],
  [c, d],
  [a, d],
];
const UTARA = [
    [-398, 281],
    [-394, 273.5],
    [-387, 269],
    [-379, 267],
    [-370, 268],
    [-363.5, 273.5],
    [-361, 281],
    [-362, 289],
    [-365, 296.5],
    [-380.5, 296.5],
    [-390, 294.5],
    [-396, 289],
  ],
  SELATAN = [
    [-380.5, 314.5],
    [-364, 314.5],
    [-357, 321],
    [-350.8, 331],
    [-349, 342],
    [-350.6, 354],
    [-355, 364],
    [-362.4, 372],
    [-372, 376.4],
    [-382, 376.4],
    [-392, 372.4],
    [-400, 364.6],
    [-404.6, 354],
    [-405.4, 342],
    [-402.4, 331],
    [-396, 322],
    [-388, 316.4],
  ];
const GELADAK = kot(-380.5, 295.6, -363.6, 315.4),
  YG = 0.5,
  MURAL = [-396.6, 305.6],
  RM = 14.4,
  PUTAR = [-489, 343];
const BADAN = [
    [-513, 204],
    [-470, 204],
    ...elips(-470.5, 215, 5.6, 9.6, -80, 80, 10),
    [-470, 226],
    [-482, 226],
    ...elips(-493, 225.6, 10.8, 5.4, 10, 170, 14),
    [-504, 226],
    [-513, 226],
    ...elips(-513, 215, 7, 9.6, 100, 260, 10),
  ],
  H = 21;
const GENTENG = [
  kot(-611, 244, -572, 284),
  kot(-609, 293, -571, 332),
  kot(-557, 244, -518, 284),
  kot(-554, 292, -515, 328),
];

export async function bangun({ T, K, lantai, tanam, hp, jeda }) {
  const g = await lantai(tanah);
  await jeda();
  g.add(K.air([UTARA, SELATAN], -0.03, '#4a6a22'));
  g.add(...(await rektorat(K)).children);
  await jeda();
  g.add(...(await danau(K, T)).children);
  await jeda();
  g.add(...(await jalan(K)).children);
  g.add(
    K.tulisan('REKTORAT', { w: 9.4, h: 1.5, x: -493, y: H + 2.5, z: 231.6, warna: '#b3242b', tebal: 700 }),
    K.tulisan('BANGKIT', { w: 4.6, h: 0.55, x: -488, y: 0.5, z: 249.02, warna: '#e8e8e4' }),
  );
  for (const [z, a] of [
    [312.92, PI],
    [313.28, 0],
  ])
    g.add(
      K.tulisan('my', { w: 2.1, h: 1.7, x: -371 + (a ? 0.75 : -0.75), y: YG + 1.45, z, arah: a, warna: '#a3222c' }),
      K.tulisan('U', { w: 1.3, h: 1.7, x: -371 + (a ? -0.85 : 0.85), y: YG + 1.45, z, arah: a, warna: '#55595e' }),
    );
  g.add(...(await pohon(K, tanam)));
  return g;
}

async function tanah({ datar, garis, kanstin, smooth, jeda }) {
  // alas rumput, dibelah di sepanjang sumbu kedua danau supaya airnya tidak tertutup
  const alas = p => datar(5, 6, p, 0, { sd: 16 }),
    u = UTARA,
    s = SELATAN;
  await jeda();
  alas(kot(-600, 160, -500, 240));
  alas(kot(-600, 240, -406, 452));
  alas([
    [-406, 240],
    [-344, 242],
    [-344, 267],
    [-406, 267],
  ]);
  alas([
    [-406, 376.6],
    [-344, 376.6],
    [-344, 392],
    [-400, 392],
    [-406, 395],
  ]);
  await jeda();
  alas([
    [-406, 267],
    [-379, 267],
    u[2],
    u[1],
    u[0],
    u[11],
    u[10],
    u[9],
    [-380.5, 314.5],
    ...s.slice(10).reverse(),
    [-382, 376.6],
    [-406, 376.6],
  ]);
  alas([[-344, 267], [-379, 267], ...u.slice(4, 9), [-364, 314.5], ...s.slice(1, 9), [-372, 376.6], [-344, 376.6]]);
  // halaman, jalan utama dua arah, dan bundaran
  await jeda();
  datar(6, 4, [...elips(-493, 236, 22, 26, 0, 180, 20), [-516, 232], [-470, 232]], 0.02);
  kanstin(elips(-493, 236, 22.2, 26.2, 29, 76, 8), false, { sisi: 1, sd: 41 });
  // terbuka di kedua ujung jalan keliling rektorat, supaya jalannya tersambung ke halaman
  kanstin(elips(-493, 236, 22.2, 26.2, 104, 151, 8), false, { sisi: 1, sd: 42 });
  await jeda();
  jalanDaerah('danau', { datar, garis, kanstin, smooth });
  await jeda();
  datar(6, 3, elips(...PUTAR, 11.9, 11.9, 0, 360, 36), 0.025);
  kanstin(elips(...PUTAR, 4.6, 4.6, 0, 345, 23), true, { sd: 45 });
  datar(4, 1, kot(-490, 357, -487.6, 438), 0.13, { sd: 7 });
  kanstin(kot(-490, 357, -487.6, 438), true, { sd: 46 });
  await jeda();
  for (const [x, e] of [
    [-496.6, -1],
    [-481.4, 1],
  ]) {
    garis(
      8,
      2,
      [
        [x + e * 1.1, 354],
        [x + e * 1.1, 440],
      ],
      1.8,
      0.1,
      { sd: 2 },
    );
  }
  // jalan keliling rektorat dan sambungannya ke GKU
  await jeda();
  garis(6, 4, elips(-493, 214, 33, 24, -14, -166, 24), 5.4, 0.018);
  garis(
    6,
    4,
    [
      [-461, 206],
      [-458, 220],
      [-462, 236],
      [-474, 246],
    ],
    5.4,
    0.018,
  );
  garis(
    6,
    4,
    [
      [-525, 206],
      [-528, 220],
      [-524, 236],
      [-512, 246],
    ],
    5.4,
    0.018,
  );
  garis(
    6,
    4,
    [
      [-462, 204],
      [-452, 192],
      [-446, 180],
      [-434, 174],
      [-410, 172],
    ],
    5.4,
    0.016,
  );
  await jeda();
  datar(
    7,
    3,
    BADAN.map(([x, z]) => [-493 + (x + 493) * 1.05, 215 + (z - 215) * 1.12]),
    0.034,
    { e: () => [3, 3], sd: 1 },
  );
  // jalan setapak keliling danau dan ke bundaran
  await jeda();
  garis(8, 2, [...elips(-377, 345, 31, 33.6, -62, 236, 44)], 2.4, 0.05, { sd: 3 });
  garis(8, 2, elips(-380, 282, 21.6, 17.6, -238, 42, 36), 2.2, 0.05, { sd: 3 });
  garis(
    8,
    2,
    [
      [-411, 309],
      [-428, 318],
      [-452, 344],
      [-478, 345],
    ],
    2.4,
    0.05,
    { sd: 3 },
  );
  garis(
    8,
    2,
    [
      [-361, 305],
      [-352, 306],
      [-346, 300],
    ],
    3,
    0.05,
    { sd: 3 },
  );
  await jeda();
  datar(8, 2, elips(...MURAL, RM + 2.2, RM + 2.2, 0, 360, 30), 0.04, { sd: 3 });
  datar(0, 3, kot(-470, 336, -462, 352), 0.03, { sd: 3 });
}

async function rektorat(K) {
  const D = K.daerah('rektorat'),
    { C, R } = K,
    ABU = '#9ea3a7',
    PUTIH = '#d5d8d8',
    KACA = '#20282c',
    BIRU = '#2c5488',
    n = BADAN.length,
    TL = 4;
  await K.jeda();
  D.dinding(BADAN, 0, H, ABU);
  D.dinding(D.geser(BADAN, 0.04), 0, 1.2, '#24272a');
  // tiap potong muka: ruas lengkung penuh kaca berbingkai putih, ruas lurus berpanel dengan jendela tegak
  await K.jeda();
  for (let i = 0; i < n; i++) {
    await K.jeda();
    const f = D.mukaKe(BADAN, i),
      L = f.L,
      [ax, az] = BADAN[i],
      [bx, bz] = BADAN[(i + 1) % n],
      depan = az > 226.2 && bz > 226.2 && ax > -505 && ax < -481,
      ujung = (ax < -513.4 && bx < -513.4) || (ax > -469.6 && bx > -469.6);
    if (depan || ujung) {
      f(0, L, 1.2, H - 2, KACA, { b: 'kaca' });
      const m = Math.max(1, Math.round(L / 1.1));
      for (let k = 0; k <= m; k++)
        f(Math.max(0, (L * k) / m - 0.035), Math.min(L, (L * k) / m + 0.035), 1.2, H - 2, PUTIH, { maju: 0.06 });
      for (let y = 2.2; y < H - 2.2; y += 1) if ((y - 0.2) % TL > 0.5) f(0, L, y, y + 0.05, PUTIH, { maju: 0.06 });
      for (let j = 1; j < 5; j++) f.kotak(0, L, j * TL - 0.12, j * TL + 0.16, 0.3, '#e4e6e5');
      if (ujung) f.kotak(-0.02, L + 0.02, H - 2, H + 1, 0.45, '#a9aeb1');
    } else if (L > 8) {
      for (let u = 1.4; u < L - 1.2; u += 1.9) f.kotak(u - 0.03, u + 0.03, 0, H, 0.04, '#83898d');
      const m = Math.round(L / 3.4);
      for (let k = 0; k < m; k++) {
        const c = (L * (k + 0.5)) / m;
        for (let j = 0; j < 5; j++) {
          f(c - 0.95, c + 0.95, j * TL + 0.7, j * TL + 3.7, KACA, { b: 'kaca' });
          for (const e of [-0.3, 0.3]) f(c + e - 0.03, c + e + 0.03, j * TL + 0.7, j * TL + 3.7, PUTIH, { maju: 0.06 });
          f(c - 0.95, c + 0.95, j * TL + 2.1, j * TL + 2.16, PUTIH, { maju: 0.06 });
        }
      }
    }
  }
  await K.jeda();
  for (const [x, s] of [
    [-504, 1],
    [-482, -1],
  ])
    D.kotak(x + s * 0.1, 226.7, 1.5, 1.7, 0, H, 0, BIRU);
  // pita biru di atas muka lengkung
  await K.jeda();
  {
    const p = elips(-493, 225.8, 11.6, 6.4, 0, 180, 18);
    for (let i = 0; i < 18; i++) {
      const f = D.muka(p[i], p[i + 1], 0, 1),
        g = (p[i][0] + p[i + 1][0]) / 2 + 493,
        h = (p[i][1] + p[i + 1][1]) / 2 - 225.8,
        s = f.N[0] * g + f.N[2] * h > 0 ? f : D.muka(p[i], p[i + 1], 0, -1);
      s.kotak(-0.02, s.L + 0.02, H - 2, H + 1.4, 0.5, BIRU, { mulai: -0.3 });
    }
  }
  await K.jeda();
  D.plat(BADAN, H, '#7d848a');
  D.dinding(BADAN, H, H + 1, ABU);
  D.dinding(D.geser(BADAN, -0.3), H, H + 1, '#8d9295', { dalam: true, kaki: 1 });
  // empat kepala sudut berlis merah, bingkai besi, deret mesin AC
  await K.jeda();
  for (const [x, z] of [
    [-508, 206.6],
    [-477, 206.6],
    [-508, 224],
    [-477, 224],
  ]) {
    await K.jeda();
    D.kotak(x, z, 9, 4.6, H, H + 2.2, 0, '#b6b9ba');
    D.kotak(x, z, 10.4, 5.6, H + 2.2, H + 2.9, 0, '#b0333a', { bawah: true });
    D.plat(D.sudut(x, z, 10, 5.2), H + 2.93, '#a59f92');
  }
  await K.jeda();
  for (const x of [-481, -479.4, -477.8, -476.2, -474.6])
    for (const z of [209.8, 220.8]) D.kotak(x, z, 1.1, 0.5, H + 0.1, H + 1.1, 0, '#d8d9d6');
  // atap lengkung bergelombang dengan lembaran tembus cahaya
  await K.jeda();
  {
    const x0 = -506,
      x1 = -481,
      z0 = 211.4,
      z1 = 219.4;
    D.dinding(kot(x0, z0, x1, z1), H, H + 2.6, '#d6d6d0', { kaki: 1 });
    const m = 10,
      t = i => {
        const a = (PI * i) / m;
        return [(z0 + z1) / 2 - Math.cos(a) * 4.5, H + 2.5 + Math.sin(a) * 2.2];
      };
    for (let i = 0; i < m; i++) {
      const [a, ya] = t(i),
        [b, yb] = t(i + 1);
      for (let k = 0; k < 10; k++) {
        const u = x0 - 0.4 + 2.58 * k,
          v = u + 2.58;
        const N = j => {
          const q = (PI * j) / m,
            l = Math.hypot(Math.sin(q) / 2.2, Math.cos(q) / 4.5);
          return [0, Math.sin(q) / 2.2 / l, -Math.cos(q) / 4.5 / l];
        };
        D.bidang(
          'seng',
          [
            [u, ya, a],
            [v, ya, a],
            [v, yb, b],
            [u, yb, b],
          ],
          [0, 1, (a + b) / 2 - 215.4],
          C(k % 2 && i > 1 && i < 8 && k < 9 ? '#5d707c' : '#a3a194'),
          { arah: [N(i), N(i), N(i + 1), N(i + 1)] },
        );
      }
    }
    for (const x of [x0 - 0.3, x1 + 0.1])
      D.bidang(
        'tembok',
        Array.from({ length: m + 1 }, (_, i) => {
          const [z, y] = t(i);
          return [x, y, z];
        }),
        [x < -493 ? -1 : 1, 0, 0],
        C('#4c5458'),
      );
  }
  // sirip menara bertangga dan busur panel di atasnya
  await K.jeda();
  for (const [a, b, y] of [
    [-501, -485.6, 2.6],
    [-500, -487.6, 4.6],
    [-499, -490, 6.4],
  ]) {
    await K.jeda();
    const c = [-493, 226.6];
    for (let k = 0; k < 6; k++) {
      const u = a + ((b - a) * k) / 6,
        v = a + ((b - a) * (k + 1)) / 6,
        z = q => c[1] - 0.1 + 1.6 * (1 - ((q + 493) / 9) ** 2);
      const f = D.muka([u, z(u)], [v, z(v)], H, -1),
        g = f.N[2] > 0 ? f : D.muka([u, z(u)], [v, z(v)], H, 1);
      g.kotak(0, g.L, 0, y, 0.5, k % 2 ? '#a7adb1' : '#9ba1a5', { mulai: -0.5 });
    }
  }
  await K.jeda();
  D.kotak(-495.6, 226.2, 3.6, 3, H, H + 11, 0, '#a6acb0');
  D.kotak(-495.6, 226.2, 4.6, 4, H + 11, H + 12, 0, '#8f969b', { bawah: true });
  D.kotak(-495.6, 226.2, 3, 2.6, H + 12, H + 12.8, 0, '#8d979e');
  D.kotak(-495.6, 227.75, 1.6, 0.16, H + 7.4, H + 8.2, 0, '#a6232c');
  D.kotak(-495.6, 227.75, 1.6, 0.16, H + 4.4, H + 7, 0, '#c4c9cc');
  await K.jeda();
  {
    const m = 14,
      t = i => {
        const a = (PI * 0.5 * i) / m;
        return [-495.6 + 3 * Math.sin(a), H + 1 + 9 * Math.cos(a) ** 0.8, 225 - 18 * Math.sin(a)];
      };
    for (let i = 0; i < m; i++) D.balok(t(i), t(i + 1), 2.2, i % 2 ? '#a3a9ad' : '#9aa1a5', { h: 1.1 });
    for (const i of [5, 10]) {
      const [x, y, z] = t(i);
      for (const e of [-0.8, 0.8])
        for (const g of [-0.8, 0.8]) D.tabung(x + e, z + g, 0.06, H, y, '#8a8f92', { n: 4, tutup: false });
    }
  }
  // kanopi busur: cincin beton, kaca di antaranya, batang putih penahan
  await K.jeda();
  {
    const m = 22,
      r = (i, s) => {
        const t = (PI * i) / m;
        return [-493 + 26 * s * Math.cos(t), 226 + 13.6 * s * Math.sin(t)];
      },
      lebar = (s0, s1, y, w, b) => {
        for (let i = 0; i < m; i++) {
          const P = [r(i, s0), r(i + 1, s0), r(i + 1, s1), r(i, s1)];
          D.bidang(
            b,
            P.map(([x, z]) => [x, y, z]),
            [0, 1, 0],
            C(w),
          );
          D.bidang(
            'tembok',
            P.map(([x, z]) => [x, y - 0.3, z]),
            [0, -1, 0],
            C(b === 'kaca' ? '#4b565a' : '#b9bcba'),
          );
        }
      };
    lebar(0.44, 0.56, 5.3, '#c3c5c2', 'tembok');
    lebar(0.56, 0.84, 5.2, '#3b4b4e', 'kaca');
    lebar(0.84, 1, 5.3, '#c3c5c2', 'tembok');
    for (let i = 0; i < m; i++) {
      const a = r(i, 1),
        b = r(i + 1, 1);
      D.bidang(
        'tembok',
        [
          [a[0], 4.7, a[1]],
          [b[0], 4.7, b[1]],
          [b[0], 5.3, b[1]],
          [a[0], 5.3, a[1]],
        ],
        [a[0] + 493, 0, a[1] - 226],
        C('#b9bcbb'),
      );
      const c = r(i, 0.56),
        d = r(i, 0.84);
      D.balok([c[0], 5.28, c[1]], [d[0], 5.28, d[1]], 0.12, '#d5d7d5');
    }
    for (const i of [3, 6, 8.5, 11, 13.5, 16, 19]) {
      const a = r(i, 0.42),
        b = r(i, 0.8);
      D.balok([a[0], 9, a[1]], [b[0], 5.4, b[1]], 0.14, '#eceeec');
    }
    for (const i of [2.5, 7, 15, 19.5]) {
      const [x, z] = r(i, 0.9);
      D.tabung(x, z, 0.42, 0, 4.9, '#4a4d50', { n: 12, tutup: false });
    }
    D.dinding(kot(-500, 229, -486, 230.6), 0.1, 3.2, '#1c2124', { b: 'kaca' });
  }
  // bak tanaman bertulisan di halaman
  await K.jeda();
  {
    const p = [
      [-492.4, 247.4],
      [-483.6, 247.4],
      [-484.4, 249],
      [-491.6, 249],
    ];
    D.gedung(p, 0, 0.8, '#3a3b3c', { atap: '#6b7a33' });
    for (let k = 0; k < 14; k++) {
      const x = -491 + k * 0.55;
      D.tabung(x, 248.1 + R(-0.3, 0.3), 0.28, 0.7, 1.1 + R(0, 0.3), k % 4 ? '#7d8c34' : '#a83a34', { n: 6, r1: 0.1 });
    }
  }
  return D.jadi();
}

async function danau(K, T3) {
  const D = K.daerah('danau'),
    { C, R } = K,
    q3 = (p, y) => [p[0], y, p[1]],
    pagar = '#dfe2e3';
  // tepi danau: tembok batu miring dan bibir beton
  await K.jeda();
  for (const p of [UTARA, SELATAN]) {
    await K.jeda();
    const o = D.geser(p, 0.9),
      i2 = D.geser(p, -0.35),
      sisi = (i, j) => p[i][1] > 295 && p[i][1] < 316 && p[j][1] > 295 && p[j][1] < 316;
    p.forEach((_, i) => {
      const j = (i + 1) % p.length;
      if (sisi(i, j)) return;
      const n = [p[i][1] - p[j][1], 0, p[j][0] - p[i][0]],
        c = p.reduce((s, v) => [s[0] + v[0] / p.length, s[1] + v[1] / p.length], [0, 0]),
        arah = n[0] * (c[0] - p[i][0]) + n[2] * (c[1] - p[i][1]) > 0 ? n : n.map(v => -v);
      D.bidang(
        'rumput',
        [q3(i2[i], -0.3), q3(i2[j], -0.3), q3(p[j], 0.34), q3(p[i], 0.34)],
        [arah[0], 6, arah[2]],
        C('#a39c8b'),
      );
      D.bidang('tembok', [q3(p[i], 0.34), q3(p[j], 0.34), q3(o[j], 0.34), q3(o[i], 0.34)], [0, 1, 0], C('#b7b3a8'));
      D.bidang(
        'tembok',
        [q3(o[i], -0.05), q3(o[j], -0.05), q3(o[j], 0.34), q3(o[i], 0.34)],
        arah.map(v => -v),
        C('#a5a195'),
      );
    });
  }
  // geladak di antara kedua danau: lantai gelap berpetak warna, balok jingga, undakan ke pelataran
  await K.jeda();
  D.plat(GELADAK, YG, '#6a6869');
  for (const z of [295.6, 315.4]) {
    const s = z < 300 ? -1 : 1;
    D.kotak(-372, z + s * 0.3, 18.4, 0.7, YG - 0.75, YG, 0, '#b9683c', { bawah: true });
    D.kotak(-372, z + s * 0.9, 17, 0.5, YG - 0.5, YG - 0.1, 0, '#c78250');
    for (let i = 0; i <= 6; i++) {
      const x = -380.2 + i * 2.75;
      D.kotak(x, z, 0.28, 0.28, YG, YG + 1.15, 0, '#d2d5d5');
      if (i < 6) {
        D.balok([x, YG + 1, z], [x + 2.75, YG + 1, z], 0.08, pagar);
        D.balok([x, YG + 0.2, z], [x + 2.75, YG + 0.2, z], 0.06, pagar);
        for (let k = 1; k < 10; k++) D.tabung(x + k * 0.275, z, 0.018, YG + 0.2, YG + 1, pagar, { n: 4, tutup: false });
      }
    }
  }
  await K.jeda();
  for (const [x, e] of [
    [-380.5, -1],
    [-363.6, 1],
  ]) {
    await K.jeda();
    D.dinding(e < 0 ? kot(x - 0.02, 296, x, 315) : kot(x, 296, x + 0.02, 315), -0.05, YG, '#755559');
    for (let i = 1; i < 3; i++)
      D.kotak(x + e * (i * 0.42 - 0.21), 305.5, 0.42, 17, -0.05, YG - i * 0.17, 0, ['#6a484e', '#53575f'][i % 2]);
  }
  await K.jeda();
  const warna = [
      '#654c4c',
      '#4e5460',
      '#6f8074',
      '#857867',
      '#645f69',
      '#745a55',
      '#5a6268',
      '#757168',
      '#4e4b55',
      '#a29d95',
    ],
    bintang = (cx, cz, r0, r1, n, y, a0 = 0) => {
      for (let i = 0; i < n; i++) {
        const a = a0 + (i / n) * 2 * PI,
          b = a0 + ((i + 1) / n) * 2 * PI,
          f = (t, r) => [cx + Math.cos(t) * r, cz + Math.sin(t) * r];
        D.plat([f(a, r0), f(b, r0), f(b, r1), f(a, r1)], y, warna[(i * 7) % 10]);
      }
    };
  // pelataran mural: matahari berjari-jari, bidang acak, engklek
  await K.jeda();
  D.plat(elips(...MURAL, RM, RM, 0, 348, 29), 0.1, '#6b6a6c');
  bintang(-390.6, 305.4, 1.7, 6.6, 20, 0.118);
  D.plat(elips(-390.6, 305.4, 1.7, 1.7, 0, 330, 11), 0.124, '#694f4c');
  D.plat(elips(-390.6, 305.4, 1.05, 1.05, 0, 330, 11), 0.13, '#b3aca2');
  D.plat(elips(-390.6, 305.4, 0.4, 0.4, 0, 300, 5), 0.136, '#565d66');
  await K.jeda();
  for (let i = 0, k = 0; i < 400 && k < 46; i++) {
    await K.jeda();
    const a = R(0, 6.28),
      r = RM * Math.sqrt(R(0, 0.84)),
      x = MURAL[0] + Math.cos(a) * r,
      z = MURAL[1] + Math.sin(a) * r;
    if (Math.hypot(x + 390.6, z - 305.4) < 8 || Math.hypot(x - MURAL[0], z - MURAL[1]) > RM - 1.6) continue;
    k++;
    const m = [3, 4, 4, 5, 9][k % 5],
      s = R(0.5, 1.5),
      b = R(0, 6.28);
    D.plat(
      Array.from({ length: m }, (_, j) => {
        const t = b + (j / m) * 2 * PI,
          q = s * (m > 6 ? 1 : R(0.7, 1.15));
        return [x + Math.cos(t) * q, z + Math.sin(t) * q];
      }),
      0.112 + k * 0.0004,
      warna[k % 10],
    );
  }
  await K.jeda();
  for (let i = 0; i < 6; i++)
    for (const e of i % 2 ? [-0.5, 0.5] : [0]) {
      await K.jeda();
      const x = -399 + i * 1.04,
        z = 296.4 + e * 1.04;
      D.plat(kot(x - 0.5, z - 0.5, x + 0.5, z + 0.5), 0.14, '#cfccc4');
      D.plat(kot(x - 0.43, z - 0.43, x + 0.43, z + 0.43), 0.146, ['#694746', '#3d4859', '#7b6a4c', '#7b6054'][i % 4]);
    }
  // bak tanaman bertingkat dan tembok duduk melengkung
  await K.jeda();
  for (const [a, w] of [
    [118, ['#754a52', '#4c5057', '#987453']],
    [162, ['#754a52', '#4c5057', '#7e4b51']],
    [205, ['#754a52', '#4c5057', '#d9d6cf']],
    [248, ['#754a52', '#4c5057', '#987453']],
  ]) {
    await K.jeda();
    const [x, z] = elips(...MURAL, RM - 2, RM - 2, a, a, 1)[0];
    D.tabung(x, z, 1.75, 0.05, 0.42, w[0], { n: 20 });
    D.tabung(x, z, 1.6, 0.42, 0.56, w[1], { n: 20 });
    D.tabung(x, z, 1.3, 0.56, 0.95, w[2], { n: 20 });
    D.tabung(x, z, 1.12, 0.95, 0.96, '#534238', { n: 16 });
  }
  await K.jeda();
  for (const [a, b] of [
    [62, 104],
    [262, 300],
  ]) {
    await K.jeda();
    const p = elips(...MURAL, RM + 0.3, RM + 0.3, a, b, 12);
    for (let i = 0; i < 12; i++) {
      const [A, B] = [p[i], p[i + 1]],
        r = Math.atan2(B[1] - A[1], B[0] - A[0]);
      D.kotak(
        (A[0] + B[0]) / 2,
        (A[1] + B[1]) / 2,
        Math.hypot(B[0] - A[0], B[1] - A[1]) + 0.08,
        0.5,
        0,
        0.62,
        r,
        '#70747a',
      );
      D.kotak(
        (A[0] + B[0]) / 2,
        (A[1] + B[1]) / 2,
        Math.hypot(B[0] - A[0], B[1] - A[1]) + 0.1,
        0.6,
        0.62,
        0.72,
        r,
        '#734148',
      );
    }
  }
  // tenda: lengkung utama utara-selatan, dua sayap terangkat di sisi pelataran dan sisi timur laut
  await K.jeda();
  {
    const X = -372,
      RX = 8.2,
      zs = [295.4, 300.4, 305.5, 310.6, 315.6],
      hs = [7.4, 8.8, 9.2, 8.8, 7.4],
      m = 14,
      f = (z, i) => {
        const a = (PI * i) / m,
          t = Math.min(1, (z - 295.4) / 20.2),
          h = 7.4 + 1.9 * Math.sin(PI * t) ** 0.7 - 0.35 * Math.sin(PI * t * 4) ** 2;
        return [X - Math.cos(a) * RX, YG + 0.1 + Math.sin(a) ** 0.85 * h, z];
      };
    for (let k = 0; k < 12; k++)
      for (let i = 0; i < m; i++) {
        const z0 = 295.4 + k * 1.683,
          z1 = z0 + 1.683,
          P = [f(z0, i), f(z1, i), f(z1, i + 1), f(z0, i + 1)],
          n = [-Math.cos((PI * (i + 0.5)) / m), 1, 0];
        if ((i < 4 || i > 9) && k > 2 && k < 9) continue;
        D.bidang('tenda', P, n, C('#eceae4', 0.95 + 0.06 * (k % 2)));
      }
    for (const z of [zs[0], zs[4]])
      for (const e of [0, 0.45])
        for (let i = 0; i < m; i++) {
          const g = j => {
            const [x, y, q] = f(z, j);
            return [X + (x - X) * (1 + e * 0.07), y + e, q + (z < 300 ? -e : e) * 0.8];
          };
          D.balok(g(i), g(i + 1), 0.14, '#d3d7d9');
          if (e && i % 2) {
            const a = f(z, i);
            D.balok(a, g(i), 0.08, '#d3d7d9');
          }
        }
    for (const s of [-1, 1]) {
      const ujung = (i, r) => {
        const t = i / 8,
          z = 300.4 + 10.2 * t,
          a = f(z, s < 0 ? 4 : 10),
          b = [X + s * 13.6, YG + 7.2 + 1.7 * Math.sin(PI * t), 298.6 + 13.8 * t];
        return [a[0] + (b[0] - a[0]) * r, a[1] + (b[1] - a[1]) * r - 1.1 * Math.sin(PI * r), a[2] + (b[2] - a[2]) * r];
      };
      for (let i = 0; i < 8; i++)
        for (let j = 0; j < 4; j++)
          D.bidang(
            'tenda',
            [ujung(i, j / 4), ujung(i + 1, j / 4), ujung(i + 1, (j + 1) / 4), ujung(i, (j + 1) / 4)],
            [0, 1, 0],
            C('#eceae4', 0.97 + 0.04 * (i % 2)),
          );
      for (let i = 0; i < 8; i++) D.balok(ujung(i, 1), ujung(i + 1, 1), 0.16, '#d3d7d9');
      for (const i of [0, 8]) {
        const a = ujung(i, 1);
        D.balok(a, [X + s * 8.4, YG, i ? 311.4 : 299.8], 0.18, '#d3d7d9');
        D.kotak(X + s * 8.2, i ? 311.4 : 299.8, 1.4, 1, YG - 0.1, YG + 0.6, 0, '#c79a3e');
      }
    }
  }
  // alas tulisan myU, tempat sampah biru, papan
  await K.jeda();
  D.kotak(-371, 313.1, 4.2, 0.5, YG, YG + 0.62, 0, '#e4e3df');
  D.kotak(-372.1, 313.1, 0.5, 0.2, YG + 0.6, YG + 3.1, 0, '#a3222c');
  for (const [x, z] of [
    [-363.9, 298],
    [-380.2, 314],
    [-409, 298],
    [-398, 319],
  ])
    D.tabung(x, z, 0.25, 0, z > 296 && x > -381 ? YG + 0.8 : 0.8, '#2f6da3', { n: 8 });
  for (const e of [-0.9, 0.9]) D.tabung(-410.4, 303 + e, 0.05, 0, 2.3, '#c9ccce', { n: 5 });
  D.kotak(-410.4, 303, 0.1, 1.8, 1, 2.2, 0, '#5b87a5');
  // air mancur: rangka silang terapung dan semburan
  let sd = 4417;
  const Ra = (a, b) => {
    sd = (sd * 16807) % 2147483647;
    return a + ((b - a) * sd) / 2147483647;
  }; // undian sendiri, supaya letak pohon sesudahnya tidak bergeser
  let semprot = null;
  if (!K.ringkas) {
    await K.jeda();
    semprot = airMancur(D, T3);
  } else
    for (const [x, z, h, s] of [
      [-378, 344, 5.6, 1],
      [-379, 279, 5.2, 1],
      [-367, 359, 1.8, 0],
      [-383, 288, 1.4, 0],
    ]) {
      await K.jeda();
      if (s)
        for (const a of [0.4, 0.4 + PI / 2]) {
          const c = Math.cos(a) * 4,
            d = Math.sin(a) * 4;
          D.balok([x - c, 0.14, z - d], [x + c, 0.14, z + d], 0.1, '#c9ccc9');
          for (const e of [-1, 1]) {
            D.kotak(x + c * e, z + d * e, 0.9, 0.9, 0, 0.3, a, '#b5b8b4');
            if (!K.hp) {
              for (let j = 0; j < 4; j++) {
                const p = 5 + j * 1.4,
                  u = (j - 1.5) * 0.16;
                for (let i = 0; i < 22; i++) {
                  const t = i / 22 + Ra(-0.012, 0.012),
                    f = t => [
                      x + c * e * (1 - t * 0.55) - d * e * u * t,
                      0.3 + p * 1.5 * t * (1 - t),
                      z + d * e * (1 - t * 0.55) + c * e * u * t,
                    ];
                  D.balok(f(t), f(t + Ra(0.012, 0.034)), Ra(0.022, 0.04), '#dfe6e4');
                }
              }
            } else
              for (let i = 0; i < 5; i++) {
                const f = t => [x + c * e * (1 - t * 0.75), 0.3 + 9 * t * (1 - t), z + d * e * (1 - t * 0.75)];
                D.balok(f(i / 5), f((i + 1) / 5), 0.055 - i * 0.005, '#c2cbc9');
              }
          }
        }
      if (!K.hp) {
        const n = s ? 190 : 110;
        for (let i = 0; i < n; i++) {
          const t = Math.sqrt(Ra(0, 1)),
            y = h * t,
            a = Ra(0, 6.28),
            l = s ? 0.05 + 0.2 * (1 - t) * Ra(0.2, 1) + 0.1 * Ra(0, 1) ** 3 : 0.2 + 1.1 * t * (1.25 - t) * Ra(0.6, 1.2),
            X = x + Math.cos(a) * l,
            Z = z + Math.sin(a) * l;
          D.balok(
            [X, y, Z],
            [X + Math.cos(a) * 0.03, y - Ra(0.07, 0.3), Z + Math.sin(a) * 0.03],
            Ra(0.022, 0.055),
            '#e2e8e6',
          );
        }
        for (let i = 0; i < 46; i++) {
          const a = Ra(0, 6.28),
            l = 0.9 * Math.sqrt(Ra(0, 1));
          D.balok(
            [x + Math.cos(a) * l, 0.02, z + Math.sin(a) * l],
            [x + Math.cos(a) * l + 0.12, Ra(0.03, 0.16), z + Math.sin(a) * l],
            Ra(0.03, 0.08),
            '#e6ebe9',
          );
        }
      } else
        for (let i = 0; i < 9; i++) {
          const a = i * 2.4,
            r = s ? 0.3 : 1.5,
            c = Math.cos(a) * r * 0.5,
            d = Math.sin(a) * r * 0.5,
            H = h * (1 - (i % 4) * 0.17);
          D.balok([x + c * 0.3, 0, z + d * 0.3], [x + c, H * 0.72, z + d], s ? 0.1 : 0.13, '#c6cfcd');
          D.balok([x + c, H * 0.72, z + d], [x + c * 1.5, H, z + d * 1.5], s ? 0.06 : 0.08, '#d5dcda');
          D.balok([x + c * 1.5, H, z + d * 1.5], [x + c * 2.6, H * 0.55, z + d * 2.6], 0.04, '#cdd5d3');
        }
    }
  // lampu taman di tepi danau
  await K.jeda();
  for (const [x, z] of [...elips(-377, 345, 29.6, 32.2, -50, 220, 9), ...elips(-380, 282, 20.4, 16.4, -220, 20, 6)]) {
    await K.jeda();
    D.tabung(x, z, 0.06, 0, 4, '#d6d8d8', { n: 6, tutup: false });
    if (K.ringkas) D.kotak(x, z, 0.4, 0.4, 4, 4.4, 0, '#eceae0');
    else {
      D.tabung(x, z, 0.07, 3.96, 4.08, '#4a4d4f', { n: 8 });
      D.tabung(x, z, 0.11, 4.08, 4.22, '#d9d8d0', { n: 10, r1: 0.17, tutup: false });
      D.tabung(x, z, 0.17, 4.22, 4.36, '#d9d8d0', { n: 10, r1: 0.08 });
    }
  }
  // untaian pelampung bola merah dan hijau pucat, dan rakit kecil merah di kolong geladak (rekaman 17 Agustus)
  if (!K.ringkas) {
    const T8 = (i, k) => Math.abs(Math.sin(i * 12.99 + k * 78.2) * 437.58) % 1;
    [
      [-391, 331.5, -382, 327.5, 7],
      [-377, 333.5, -366.5, 329, 8],
      [-369, 326, -361.5, 333, 6],
    ].forEach(([a, b, c, d, n], k) => {
      for (let i = 0; i < n; i++) {
        const t = i / (n - 1),
          x = a + (c - a) * t + 0.9 * (T8(i, k) - 0.5),
          z = b + (d - b) * t + 1.5 * Math.sin(t * 3.1) + 1.1 * (T8(i, k + 5) - 0.5),
          w = i % 3 === 1 ? [0.42, 0.6, 0.44] : [0.62, 0.055, 0.035];
        D.tabung(x, z, 0.1, -0.1, 0.03, w, { n: 9, r1: 0.16, tutup: false });
        D.tabung(x, z, 0.16, 0.03, 0.15, w, { n: 9, r1: 0.07 });
      }
    });
    D.kotak(-381.6, 318.4, 1.5, 0.9, -0.08, 0.2, 0.35, [0.6, 0.03, 0.055]);
    D.kotak(-380.5, 318.9, 0.9, 0.8, -0.08, 0.16, 0.5, [0.52, 0.028, 0.05]);
  }
  const GD = await D.jadi();
  if (semprot) GD.add(semprot);
  return GD;
}

// menara pemancar, bundaran, saung, gedung bergenteng di barat
async function jalan(K) {
  const D = K.daerah('jalan'),
    { R } = K,
    M = [-445, 335],
    T = 62,
    w = y => 4.6 * (1 - y / T) ** 1.05 + 0.7,
    sd = (y, i) => [M[0] + [-1, 1, 1, -1][i] * w(y), y, M[1] + [-1, -1, 1, 1][i] * w(y)],
    lv = [0];
  while (lv.at(-1) < T - 2) lv.push(Math.min(T, lv.at(-1) + Math.max(2.2, w(lv.at(-1)) * 1.5)));
  await K.jeda();
  for (let k = 0; k < lv.length - 1; k++) {
    await K.jeda();
    const a = lv[k],
      b = lv[k + 1],
      c = Math.floor(a / 9) % 2 ? '#d9d9d5' : '#b0453c';
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      D.balok(sd(a, i), sd(b, i), 0.26, c);
      D.balok(sd(a, i), sd(b, j), 0.13, c);
      D.balok(sd(a, j), sd(b, i), 0.13, c);
      D.balok(sd(b, i), sd(b, j), 0.13, c);
    }
  }
  D.tabung(...M, 0.08, T, T + 5, '#c9c9c6', { n: 5 });
  for (const [y, i] of [
    [44, 0],
    [47, 1],
    [50, 2],
    [38, 1],
  ]) {
    const p = sd(y, i);
    D.kotak(p[0], p[2], 0.5, 0.3, y, y + 2.2, i * 0.8, '#d8d9d6', { bawah: true });
  }
  await K.jeda();
  D.kotak(-452, 327, 5, 4, 0, 2.8, 0.2, '#cfcdc6');
  D.limas(D.sudut(-452, 327, 5, 4, 0.2), 2.8, 0.8, '#b9b6ae', { b: 'seng' });
  // bundaran: bak berbentuk bunga
  await K.jeda();
  for (let i = 0; i < 4; i++) {
    await K.jeda();
    const a = PI / 4 + (i * PI) / 2;
    D.tabung(PUTAR[0] + Math.cos(a) * 2, PUTAR[1] + Math.sin(a) * 2, 1.7, 0, 0.5, '#b9a98a', { n: 16 });
    D.tabung(PUTAR[0] + Math.cos(a) * 2, PUTAR[1] + Math.sin(a) * 2, 1.4, 0.5, 0.52, '#5f6d32', { n: 16 });
  }
  D.tabung(...PUTAR, 0.9, 0, 1.1, '#8d8378', { n: 14 });
  D.tabung(...PUTAR, 0.14, 1.1, 5.5, '#c9ccce', { n: 8 });
  await K.jeda();
  {
    const p = kot(-468, 354, -456.6, 364);
    D.limas(p, 3.6, 1.3, '#dedcd4', { b: 'seng' });
    for (const q of D.geser(p, -0.5)) D.tabung(...q, 0.14, 0, 3.6, '#b9bab6', { n: 6, tutup: false });
    D.kotak(-462.3, 356.4, 9, 1.8, 0, 1.1, 0, '#c4bfb2');
  }
  await K.jeda();
  for (const p of GENTENG) {
    await K.jeda();
    const H = 7.6,
      d = D.geser(p, -11),
      at = '#a14f3b';
    D.dinding(p, 0, H, '#c4603f');
    D.dinding(d, 0, H, '#d8cfbd', { dalam: true, kaki: 1 });
    for (let i = 0; i < 4; i++) {
      const f = D.mukaKe(p, i),
        n = Math.round(f.L / 4);
      f(0, f.L, 0, 0.8, '#8a4532');
      for (const y of [1, 4.8]) D.deret(f, n, 2.2, y, 1.7, { kaca: '#262b2d', kusen: '#d8d2c4', bagi: 2 });
      f.kotak(0, f.L, 3.8, 4.2, 0.4, '#e0d9ca');
    }
    const o = D.geser(p, 1.3),
      r = D.geser(p, -5.5),
      e = D.geser(p, -11.8),
      C = K.C;
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4,
        m = [
          (o[i][0] + o[j][0]) / 2 - (r[i][0] + r[(i + 2) % 4][0]) / 2,
          (o[i][1] + o[j][1]) / 2 - (r[i][1] + r[(i + 2) % 4][1]) / 2,
        ],
        b = (A, a, B, c, s) =>
          D.bidang(
            'genteng',
            [
              [A[i][0], a, A[i][1]],
              [A[j][0], a, A[j][1]],
              [B[j][0], c, B[j][1]],
              [B[i][0], c, B[i][1]],
            ],
            [m[0] * s, 20, m[1] * s],
            C(at, s > 0 ? 1 : 0.93),
          );
      b(o, H - 0.1, r, H + 3.6, 1);
      b(e, H - 0.1, r, H + 3.6, -1);
    }
    D.plat(o, H - 0.12, '#6b5a50', { turun: true });
  }
  // halaman rektorat dan jalan utama
  {
    const A = rinci(D, K);
    A.sepanjang(...JALAN.utama, { mulai: 40 });
    if (!K.hp) {
      for (let i = 0; i < 9; i++)
        for (const e of [-1, 1]) {
          const z = 356 + i * 10;
          if (i % 3 === 0) A.lampu(-489 + e * 9, z, e > 0 ? PI : 0);
          else if (i % 3 === 1) A.pot(-489 + e * 8.6, z);
          else {
            A.bangku(-489 + e * 10, z, (e * PI) / 2 + PI);
            A.tong(-489 + e * 10, z + 2.2, PI / 2);
          }
        }
      for (const [x, z] of [
        [-499.4, 247.6],
        [-479.6, 247.6],
        [-502, 240],
        [-475, 240],
      ])
        A.pot(x, z);
      for (let i = 0; i < 7; i++) {
        const a = ((24 + i * 22) * PI) / 180,
          x = -493 + 23.4 * Math.cos(a),
          z = 236 + 27.4 * Math.sin(a);
        if (Math.abs(x + 493) < 8) continue;
        i % 2 ? A.lampu(x, z, a + PI) : A.bangku(x, z, a + PI / 2 + PI);
      }
      A.tong(-515, 254, 1);
      A.rambu(-486.6, 266, PI / 2);
    }
  }
  return D.jadi();
}

async function pohon(K, tanam) {
  const { R, keGaris, dalam } = K,
    dekat = (p, x, z, d) => dalam(p, x, z) || keGaris([...p, p[0]], x, z) < d;
  await K.jeda();
  const no = (x, z) =>
    diJalan(x, z, 1.8) ||
    Math.hypot((x + 493) / 36, (z - 216) / 27) < 1 ||
    Math.hypot((x + 493) / 25, (z - 236) / 29) < 1 ||
    dekat(UTARA, x, z, 4.6) ||
    dekat(SELATAN, x, z, 4.8) ||
    dekat(GELADAK, x, z, 5) ||
    Math.hypot(x - MURAL[0], z - MURAL[1]) < RM + 3 ||
    keGaris(JALAN.utama[0], x, z) < 7 ||
    Math.hypot(x - PUTAR[0], z - PUTAR[1]) < 14 ||
    (x > -500 && x < -478 && z > 343) ||
    GENTENG.some(p => dekat(p, x, z, 3)) ||
    Math.hypot(x + 445, z - 335) < 8 ||
    dekat(kot(-468, 354, -456.6, 364), x, z, 3) ||
    keGaris(
      [
        [-462, 204],
        [-452, 192],
        [-446, 180],
        [-434, 174],
        [-410, 172],
      ],
      x,
      z,
    ) < 4.5 ||
    keGaris(
      [
        [-411, 309],
        [-428, 318],
        [-452, 344],
        [-478, 345],
      ],
      x,
      z,
    ) < 2.4 ||
    (x > -368 && x < -346 && Math.abs(z - 305) < 3.5) ||
    (x > -500 && z < 242);
  await K.jeda();
  const gerbang = ([x, z]) => !(x > -510 && x < -474 && z > 430); // tajuknya menembus tiang gerbang
  const hijau = (a, b) => {
      const k = R(a, b);
      return [k * R(0.92, 1.15), k, k * R(0.7, 0.92)];
    },
    W = (L, a, b, c, d) => L.map(([x, z]) => [x, z, R(a, b), R(0, 6.28), hijau(c, d), 0]);
  await K.jeda();
  const hutan = await K.tebarAlon(
      [
        [-560, 170],
        [-500, 170],
        [-500, 240],
        [-344, 244],
        [-344, 390],
        [-400, 390],
        [-438, 410],
        [-448, 446],
        [-505, 446],
        [-508, 380],
        [-560, 378],
      ],
      8,
      no,
    ),
    tepi = [...elips(-377, 345, 34.6, 37.2, -40, 210, 22), ...elips(-380, 282, 25, 21, -210, 10, 14)].filter(
      ([x, z]) => !(x > -382 && x < -346 && z > 293 && z < 318) && Math.hypot(x - MURAL[0], z - MURAL[1]) > RM + 4,
    ),
    median = [];
  for (let z = 360; z < 437; z += 6.4) median.push([-488.8, z]);
  await K.jeda();
  const pot = [118, 162, 205, 248].map(a => elips(...MURAL, RM - 2, RM - 2, a, a, 1)[0]);
  await K.jeda();
  return [
    tanam('peneduhdanau', 'peneduhjauh', W(hutan, 0.85, 1.4, 0.2, 0.36).filter(gerbang)),
    tanam('pohondanau', 'pohonhalaman', [...W(tepi, 0.9, 1.4, 0.34, 0.52), ...W(median, 0.7, 0.95, 0.32, 0.46)]),
    tanam(
      'ketapangdanau',
      'ketapang3',
      pot.map(([x, z], i) => [x, z, 0.62 + 0.06 * i, i * 1.7, [0.62, 0.66, 0.36], 0.9]),
    ),
  ];
}

// air mancur menurut rekaman: empat dudukan pipa, tiap dudukan lima semburan tipis yang melebar dan pecah sesudah puncaknya; di tengah tiang air
// dari belasan untai yang jatuh kembali sebagai kabut, dan buih putih di permukaan. Airnya pita tembus pandang yang
// selalu menghadap kamera, satu jaring
function airMancur(D, T) {
  let sd = 4417;
  const Ra = (a = 0, b = 1) => {
      sd = (sd * 16807) % 2147483647;
      return a + ((b - a) * sd) / 2147483647;
    },
    G = 9.8,
    PIPA = '#a9aca6',
    p = [],
    ps = [],
    ar = [],
    uv = [],
    ap = [],
    ix = [];
  // pita dari n ruas: f(t) letak, lebar(t), pekat(t); pecah = seberapa terurai jadi butir di ujungnya
  const pita = (f, t0, t1, n, lebar, pekat, pecah) => {
    const o = p.length / 3,
      bn = Ra(0, 90);
    let jr = 0,
      q0 = f(t0);
    for (let i = 0; i <= n; i++) {
      const t = t0 + ((t1 - t0) * i) / n,
        q = f(t),
        a = f(t - 0.004),
        b = f(t + 0.004),
        l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) || 1,
        d = [0, 1, 2].map(k => (b[k] - a[k]) / l),
        w = lebar(t),
        h = Math.hypot(d[0], d[2]),
        s = h > 0.05 ? [-d[2] / h, 0, d[0] / h] : [1, 0, 0];
      jr += Math.hypot(q[0] - q0[0], q[1] - q0[1], q[2] - q0[2]);
      q0 = q;
      for (const e of [-1, 1]) {
        p.push(q[0] + s[0] * w * e, q[1], q[2] + s[2] * w * e);
        ps.push(...q);
        ar.push(...d.map(v => v * w));
        uv.push(e, jr + bn);
        ap.push(pekat(t), pecah(t));
      }
      if (i) ix.push(o + i * 2 - 2, o + i * 2 - 1, o + i * 2, o + i * 2, o + i * 2 - 1, o + i * 2 + 1);
    }
  };
  // gumpal: kabut (tegak, menghadap kamera) atau buih (rebah di air)
  const gumpal = (x, y, z, w, h, a, c, rebah) => {
    const o = p.length / 3,
      bn = Ra(0, 90);
    for (const [i, j] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ]) {
      p.push(x + i * w, y + (rebah ? 0 : j * h), z + (rebah ? j * h : 0));
      if (rebah) ps.push(x + i * w, y, z + j * h);
      else ps.push(x, y + j * h, z);
      ar.push(0, rebah ? 0 : rebah === 0 ? 0 : w, 0);
      uv.push(i, j + (bn | 0) * 8 + 4);
      ap.push(a, c + (rebah ? 4 : 2));
    }
    ix.push(o, o + 1, o + 2, o, o + 2, o + 3);
  };
  const semburan = (P, V, l0, l1, a0, n, tu) => {
    const W = (V[1] + Math.sqrt(V[1] ** 2 + 2 * G * P[1])) / G,
      f = t => [P[0] + V[0] * t, P[1] + V[1] * t - (G * t * t) / 2, P[2] + V[2] * t];
    pita(
      f,
      0,
      W,
      n,
      t => l0 + (l1 - l0) * (t / W) ** 1.4,
      t => a0 * (1 - (0.55 * t) / W),
      t => Math.max(0, (t / W - tu) / (1 - tu)),
    );
    return f(W);
  };
  for (const [x, z, h, s] of [
    [-378, 344, 5.6, 1],
    [-379, 279, 5.2, 1],
    [-367, 359, 1.8, 0],
    [-383, 288, 1.4, 0],
  ]) {
    if (s)
      for (const [k4, a] of [0.4, 0.4 + PI / 2, 0.4 + PI, 0.4 + 1.5 * PI].entries()) {
        const mati = k4 === (z > 300 ? 1 : 2),
          tk = [1.06, 1, 0.74, 0.92][k4];
        /* di rekaman satu dudukan tidak menyembur dan tekanannya tidak sama */ const c = Math.cos(a),
          d = Math.sin(a),
          X = x + c * 4,
          Z = z + d * 4;
        for (const e of [-0.34, 0.34])
          D.balok([x + c * 0.3 - d * e, 0.3, z + d * 0.3 + c * e], [X - d * e, 0.3, Z + c * e], 0.06, PIPA);
        for (const y of [0.42, 0.72])
          D.balok([X - d * 0.95, y, Z + c * 0.95], [X + d * 0.95, y, Z - c * 0.95], y > 0.6 ? 0.085 : 0.05, PIPA);
        for (const e of [-0.62, 0.62])
          for (const m of [-0.16, 0.16]) {
            const A = [X - d * e + c * m, Z + c * e + d * m];
            D.balok(
              [A[0] + c * m * 0.5, -0.05, A[1] + d * m * 0.5],
              [A[0] - c * m, 0.72, A[1] - d * m],
              0.05,
              [0.27, 0.25, 0.21],
            );
          }
        if (!mati)
          for (let j = 0; j < 5; j++) {
            const u = (j - 2) * 0.36,
              vy = (7.2 + 0.3 * j + Ra(-0.4, 0.4)) * tk,
              W = (2 * vy) / G,
              vr = Ra(2.2, 3.2) / W,
              E = semburan(
                [X - d * u, 0.76, Z + c * u],
                [-c * vr - d * u * 0.12, vy, -d * vr + c * u * 0.12],
                0.013,
                0.075 + 0.012 * j,
                0.4,
                9,
                Ra(0.1, 0.24),
              );
            gumpal(E[0], 0.03, E[2], Ra(0.34, 0.62), Ra(0.28, 0.5), 0.8, 0.35, true);
            gumpal(E[0], 0.16, E[2], Ra(0.2, 0.34), Ra(0.12, 0.24), 0.34, 0.35);
          }
      }
    // butir yang lepas dari busurnya, jatuh berserak di sekitar
    if (s)
      for (let i = 0; i < 26; i++) {
        const a = Ra(0, 6.28),
          l = Ra(0.6, 3.4),
          y = Ra(0.2, 2.2) * (1 - l / 5);
        gumpal(x + Math.cos(a) * l, y, z + Math.sin(a) * l, Ra(0.05, 0.13), Ra(0.14, 0.4), 0.26, 0.3);
        if (i % 2)
          gumpal(x + Math.cos(a) * l, 0.024, z + Math.sin(a) * l, Ra(0.1, 0.26), Ra(0.08, 0.2), 0.4, 0.3, true);
      }
    // tiang tengah: untai rapat di pangkal, terurai di puncak, lalu jatuh sebagai kabut
    const vy = Math.sqrt(2 * G * h),
      nU = s ? 11 : 10;
    D.tabung(x, z, s ? 0.3 : 0.22, -0.05, 0.16, '#4a5052', { n: 9 });
    for (let i = 0; i < nU; i++) {
      const a = i * 2.4 + Ra(0, 0.5),
        k = s ? Ra(0.03, 0.24) : Ra(0.45, 1.05),
        q = s ? 1 - 0.5 * (i / nU) ** 1.6 : Ra(0.7, 1.02);
      semburan(
        [x + Math.cos(a) * 0.05, 0.16, z + Math.sin(a) * 0.05],
        [Math.cos(a) * k, vy * q, Math.sin(a) * k],
        s ? 0.032 : 0.014,
        s ? 0.12 : 0.06,
        s ? 0.42 : 0.55,
        s ? 9 : 5,
        s ? Ra(0.18, 0.34) : 0.35,
      );
    }
    if (s) {
      for (let i = 0; i < 12; i++)
        gumpal(
          x + Ra(-0.2, 0.2),
          h * (1 - 0.075 * i) - 0.1,
          z + Ra(-0.2, 0.2),
          0.22 + 0.05 * i,
          0.6,
          0.34 - 0.016 * i,
          0.35,
        );
      for (let i = 0; i < 6; i++)
        gumpal(
          x + Ra(-0.9, 0.9) + 0.5,
          0.35 + 0.32 * i,
          z + Ra(-0.9, 0.9) - 0.3,
          1.0 + 0.1 * i,
          0.55,
          0.1 - 0.01 * i,
          0.35,
        );
    } // tirai air jatuh, lalu kabut tipis yang hanyut
    // percik rendah dan buih yang menyebar tidak rata
    for (let i = 0; i < (s ? 12 : 7); i++) {
      const a = Ra(0, 6.28),
        l = (s ? 1.0 : 0.55) * Math.sqrt(Ra());
      gumpal(x + Math.cos(a) * l, 0.13, z + Math.sin(a) * l, Ra(0.16, 0.34), Ra(0.12, 0.22), 0.45, 0.4);
    }
    for (let i = 0; i < (s ? 12 : 6); i++) {
      const a = Ra(0, 6.28),
        l = (s ? 1.25 : 0.6) * Math.sqrt(Ra()),
        w = Ra(0.35, 0.85) * (s ? 1 : 0.6);
      gumpal(
        x + Math.cos(a) * l,
        0.022 + i * 0.001,
        z + Math.sin(a) * l,
        w,
        w * Ra(0.6, 1),
        Ra(0.45, 0.8) * (1 - 0.3 * l),
        0.3,
        true,
      );
    }
  }
  const g = new T.BufferGeometry(),
    F = T.Float32BufferAttribute;
  g.setAttribute('position', new F(p, 3));
  g.setAttribute(
    'normal',
    new F(
      p.map((_, i) => (i % 3 === 1 ? 1 : 0)),
      3,
    ),
  );
  g.setAttribute('uv', new F(uv, 2));
  g.setAttribute('pusat', new F(ps, 3));
  g.setAttribute('arah', new F(ar, 3));
  g.setAttribute('pekat', new F(ap, 2));
  g.setIndex(ix);
  const m = new T.MeshStandardMaterial({
    color: new T.Color(0.8, 0.84, 0.85),
    roughness: 0.9,
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
  });
  m.name = 'semburan';
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader
      .replace(
        '#include <common>',
        '#include <common>\nattribute vec3 pusat; attribute vec3 arah; attribute vec2 pekat; varying vec2 vPu; varying vec2 vPk;',
      )
      .replace(
        '#include <begin_vertex>',
        `vec3 transformed = pusat;
          vPu = uv;
          vPk = pekat;
          {
            float w = length( arah ), w0 = w;
            vec3 k = ( inverse( modelMatrix ) * vec4( cameraPosition, 1.0 ) ).xyz - pusat;
            if ( uv.y < 2000.0 && pekat.y < 1.5 ) {
              w = max( w, length( k ) * .00125 );
              vPk.x *= pow( w0 / w, .85 );
            }
            /* lebih tipis dari satu piksel: dilebarkan lalu dipudarkan,
              bukan putus-putus */ if ( w > 1e-4 ) transformed += normalize( cross( arah / w0,
              normalize( k ) ) + 1e-5 ) * w * uv.x;
          }`,
      );
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
          varying vec2 vPu;
          varying vec2 vPk;
          float amA( vec2 p ) {
            return fract( sin( dot( p, vec2( 12.99, 78.23 ) ) ) * 43758.5 );
          }
          float amD( vec2 p ) {
            vec2 i = floor( p ), f = p - i;
            f = f * f * ( 3.0 - 2.0 * f );
            return mix( mix( amA( i ), amA( i + vec2( 1, 0 ) ), f.x ), mix( amA( i + vec2( 0, 1 ) ), amA( i + vec2( 1,
              1 ) ), f.x ), f.y );
          }`,
      )
      .replace(
        '#include <map_fragment>',
        `float aA, aU;
          if ( vPk.y > 1.5 ) {
            bool rb = vPk.y > 3.5;
            vec2 q = vec2( vPu.x, mod( vPu.y, 8.0 ) - 4.0 );
            float bn = floor( vPu.y / 8.0 ), r = length( q ),
              n = amD( q * ( rb ? 2.6 : 2.2 ) + bn ) * .55 + amD( q * ( rb ? 8.0 : 6.0 ) + bn * 3.1 ) * .45;
            aA = vPk.x * smoothstep( 1.0, .15, r + ( n - .5 ) * .7 ) * mix( .35, 1.0, smoothstep( .30, .68, n ) );
          }
          else {
            aU = 1.0 - vPu.x * vPu.x;
            float pc = vPk.y, n = amD( vec2( vPu.x * mix( 1.2, 3.0, pc ) + vPu.y * .7, vPu.y * mix( 2.2, 6.0,
              pc ) ) ) * .6 + amD( vec2( vPu.x * 5.0, vPu.y * 23.0 ) ) * .4;
            aA = vPk.x * aU * mix( 1.0, smoothstep( .28 + .16 * pc, .62 + .10 * pc, n ), min( 1.0, .30 + pc * 1.1 ) );
          }
          diffuseColor.a *= clamp( aA, 0.0, 1.0 );`,
      )
      .replace(
        '#include <normal_fragment_begin>',
        'vec3 normal = normalize( ( viewMatrix * vec4( .25, .9, .35, 0.0 ) ).xyz );\n\tvec3 nonPerturbedNormal = normal;',
      );
  };
  m.customProgramCacheKey = () => 'semburan5';
  const o = new T.Mesh(g, m);
  o.name = 'semburan';
  o.castShadow = false;
  o.receiveShadow = true;
  o.renderOrder = 2;
  return o;
}
