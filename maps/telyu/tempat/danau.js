// Gedung Bangkit (rektorat), jalan utama dan bundarannya, dua danau dengan tenda di antaranya, pelataran mural, dan menara pemancar.
// Letak dan ukuran dari foto satelit, bentuk dan warna dari rekaman drone 17 Agustus 2026 dan foto 360 dari atap mobil (30 Desember 2026,
// yang menang kalau berbeda).
// Tapak Grha Wiyata A dan B serta selasar di barat rektorat dari OpenStreetMap (© kontributor OpenStreetMap, ODbL).
// Yang masih perkiraan: susunan bidang warna mural, letak tiap pohon, dan muka barat dan selatan Grha Wiyata (tidak kelihatan dari jalan).
import {
  PI,
  UTARA,
  SELATAN,
  YG,
  H,
  elips,
  kot,
  MURAL,
  RM,
  PUTAR,
  BADAN,
  TEPIB,
  SELASAR,
  sumbu,
  TEPIJALAN,
  JALUR,
  GELADAK,
} from './danau-denah.js';
import { rektorat, wiyata } from './danau-gedung.js';
import { tepian } from './danau-tepian.js';
import { pohon, airMancur } from './danau-pohon.js';
import { jalanDaerah } from '../perkakas/simpang.js';
import { pelengkap } from './pelengkap.js';

export async function bangun({ T, K, lantai, tanam, hp, jeda }) {
  const g = await lantai(tanah);
  await jeda();
  g.add(K.air([UTARA, SELATAN], -0.03, '#4a6a22'));
  await jeda();
  g.add(...(await rektorat(T, K)).children);
  await jeda();
  g.add(...(await danau(K, T)).children);
  await jeda();
  g.add(...(await jalan(K)).children);
  await jeda();
  g.add(...(await wiyata(T, K)).children);
  await jeda();
  g.add(...(await tepian(T, K)).children);
  g.add(
    K.tulisan('REKTORAT', { w: 9.4, h: 1.5, x: -493, y: H + 2.5, z: 231.6, warna: '#b3242b', tebal: 700 }),
    K.tulisan('Telkom University', { w: 10.4, h: 1.35, x: -493, y: H - 0.35, z: 232.52, warna: '#ddd5bd', jari: 19 }),
  );
  if (K.ringkas)
    for (const [t, w, h, x, y, z, arah, warna] of [
      ['GEDUNG', 5.4, 1, -496.2, 1.1, 246.3, 0, '#c23c2c'],
      ['BANGKIT', 5.4, 1, -489.6, 1.1, 246.3, 0, '#e8e8e4'],
      ['ATM CENTER', 5.6, 0.85, -474.7, 4.18, 345, -PI / 2, '#a9adad'],
      ['Telkom University', 7.6, 0.95, -533.1, 4.65, 334.3, 0, '#dcdcd6'],
    ])
      g.add(K.tulisan(t, { w, h, x, y, z, arah, warna, tebal: 800 })); // di HP tulisan timbul fasad.js tidak digambar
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
  datar(0, 3, [...elips(-493, 236, 22, 26, 0, 180, 20), [-516, 232], [-470, 232]], 0.02);
  kanstin(elips(-493, 236, 22.2, 26.2, 29, 80, 8), false, { sisi: 1, sd: 41 });
  // terbuka di kedua ujung jalan keliling rektorat, supaya jalannya tersambung ke halaman
  kanstin(elips(-493, 236, 22.2, 26.2, 100, 151, 8), false, { sisi: 1, sd: 42 });
  await jeda();
  jalanDaerah('danau', { datar, garis, kanstin, smooth });
  await jeda();
  datar(0, 3, elips(...PUTAR, 11.9, 11.9, 0, 360, 36), 0.025);
  datar(
    5,
    2,
    [...TEPIB.map(([z, , b]) => [b + 0.1, z]), ...TEPIB.map(([z, , , c]) => [c - 0.1, z]).reverse()].filter(
      ([, z]) => z > 357,
    ),
    0.13,
    { sd: 16 },
  );
  await jeda();
  for (const [i, e] of [
    [1, -1],
    [4, 1],
  ])
    garis(
      8,
      2,
      TEPIB.map(q => [q[i] + e * 1.1, q[0]]),
      1.8,
      0.1,
      { sd: 2 },
    );
  // jalan keliling rektorat dan sambungannya ke GKU
  await jeda();
  garis(0, 3, elips(-493, 214, 33, 24, -14, -166, 24), 5.4, 0.018);
  garis(
    0,
    3,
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
    0,
    3,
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
      [-455, 195],
      [-444, 189.6],
      [-430, 187.6],
      [-415.6, 187.3],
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
      [-450, 334],
      [-476.4, 336],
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
  // lantai turun penumpang di bawah kanopi, teras lobi berubin krem
  await jeda();
  datar(8, 2, elips(-493, 226, 22.6, 17.2, 0, 180, 26), 0.036, { sd: 3 });
  // trotoar batu 4,8 m di kedua sisi jalan utama, melebar di depan toko dan di utara bundaran
  await jeda();
  for (const e of [-1, 1]) {
    const q = [262, 276, 290, 304, 318, 331];
    datar(0, 3, [...q.map(z => [sumbu(z) + e * 3.95, z]), ...q.map(z => [sumbu(z) + e * 8.8, z]).reverse()], 0.052, {
      sd: 2,
    });
  }
  datar(
    0,
    3,
    [
      [-481.6, 312],
      [-481.6, 331],
      ...elips(...PUTAR, 12.2, 12.2, -48, 28, 10),
      [-476, 356],
      [-462, 356],
      [-462, 330],
      [-474.6, 330],
      [-474.6, 312],
    ],
    0.05,
    { sd: 2 },
  );
  datar(
    0,
    3,
    [
      [-498.6, 330],
      [-501.8, 340],
      [-506, 341.4],
      [-505.6, 338.6],
      [-498.8, 326],
    ],
    0.05,
    { sd: 2 },
  );
  // pelataran di sisi barat jalan lapangan: trotoar beton dengan petak tanah, taman bata di mulut halaman Grha Wiyata A
  await jeda();
  garis(8, 2, TEPIJALAN, 3.1, 0.055, { sd: 3 });
  for (const [x, z] of JALUR) datar(4, 1, kot(x - 0.9, z - 0.9, x + 0.9, z + 0.9), 0.07, { sd: 43 });
  datar(
    3,
    2,
    [
      [-530.4, 334],
      [-530.2, 338.9],
      [-537, 339.3],
      [-537.2, 334.4],
    ],
    0.05,
  );
  kanstin(
    [
      [-530.4, 334],
      [-530.2, 338.9],
      [-537, 339.3],
      [-537.2, 334.4],
    ],
    true,
    { jenis: 1, h: 0.16, w: 0.2, bl: 1.2, sd: 3 },
  );
  garis(
    8,
    2,
    [
      [-534, 309],
      [-533.6, 334],
    ],
    8,
    0.04,
    { sd: 3 },
  );
  for (const x of [-528.6, -539])
    garis(
      8,
      2,
      [
        [x, 333.6],
        [x + 0.3, 339.8],
      ],
      1.7,
      0.045,
      { sd: 3 },
    );
  garis(
    8,
    2,
    [
      [-562.5, 250],
      [-561, 342],
    ],
    2.2,
    0.045,
    { sd: 3 },
  );
  garis(
    8,
    2,
    [
      [-567, 292],
      [-566, 342],
    ],
    1.6,
    0.045,
    { sd: 3 },
  );
  garis(
    8,
    2,
    [
      [-501.4, 287.2],
      [-526, 288],
    ],
    2,
    0.045,
    { sd: 3 },
  );
  garis(
    8,
    2,
    [
      [-481.6, 310.2],
      [-466, 310],
    ],
    2,
    0.045,
    { sd: 3 },
  );
  // jalur beratap seng dan pulau rumput di barat rektorat
  await jeda();
  garis(0, 3, SELASAR, 3, 0.03, { sd: 1 });
  kanstin(
    SELASAR.slice(2, 11).map(([x, z]) => [x + (-493 - x) * 0.05, z + (214 - z) * 0.05]),
    false,
    { sisi: 1, sd: 44 },
  );
  // tanah kebun yang gelap di bawah pohon rapat
  await jeda();
  datar(
    4,
    5,
    [
      [-475.4, 358],
      [-474, 446],
      [-450, 442],
      [-440, 410],
      [-444, 372],
      [-457, 366],
      [-470, 366],
    ],
    0.008,
    { sd: 42 },
  );
  datar(
    4,
    5,
    [
      [-497.6, 360],
      [-496, 380],
      [-494.4, 428],
      [-507, 428],
      [-509, 362],
    ],
    0.008,
    { sd: 42 },
  );
  for (const [x, z, a, b] of [
    [-466, 276, 9, 16],
    [-466, 298, 8, 9],
    [-440, 290, 16, 30],
    [-508, 268, 5, 15],
    [-508, 306, 5, 14],
    [-428, 350, 14, 22],
  ])
    datar(
      4,
      5,
      Array.from({ length: 20 }, (_, i) => {
        const t = (i / 10) * PI,
          k = 1 + 0.15 * Math.sin(t * 3 + x) + 0.07 * Math.sin(t * 5 + z);
        return [x + Math.cos(t) * a * k, z + Math.sin(t) * b * k];
      }),
      0.007,
      { sd: 40 },
    );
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
    { ringkas: hp } = K,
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
      c = a < 24 || Math.floor(a / 9) % 2 ? '#d9d9d5' : '#b0453c';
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
  // bundaran: rata, di tengahnya mosaik bunga: cakram batu gelap, enam kelopak busur kuning dan merah yang saling menindih
  await K.jeda();
  D.plat(elips(...PUTAR, 6.2, 6.2, 0, 354, 60), 0.034, '#4a4846');
  const busur = (x, z, r0, r1, a, l, y, w) =>
    D.plat(
      [...elips(x, z, r1, r1, a - l, a + l, hp ? 8 : 16), ...elips(x, z, r0, r0, a - l, a + l, hp ? 8 : 16).reverse()],
      y,
      w,
    );
  for (let i = 0; i < 6; i++) {
    const a = i * 60,
      t = (a * PI) / 180,
      x = PUTAR[0] + Math.cos(t) * 3,
      z = PUTAR[1] + Math.sin(t) * 3,
      y = 0.037 + i * 0.0012;
    busur(x, z, 2.3, 2.95, a, 118, y, '#b9973f');
    busur(x, z, 1.75, 2.3, a, 105, y, '#94443c');
  }
  D.plat(elips(...PUTAR, 1.1, 1.1, 0, 340, 18), 0.046, '#4a4846');
  await K.jeda();
  {
    const p = kot(-468, 354, -456.6, 364);
    D.limas(p, 3.6, 1.3, '#dedcd4', { b: 'seng' });
    for (const q of D.geser(p, -0.5)) D.tabung(...q, 0.14, 0, 3.6, '#b9bab6', { n: 6, tutup: false });
    D.kotak(-462.3, 356.4, 9, 1.8, 0, 1.1, 0, '#c4bfb2');
  }
  await pelengkap(D, K, 'danau');
  return D.jadi();
}
