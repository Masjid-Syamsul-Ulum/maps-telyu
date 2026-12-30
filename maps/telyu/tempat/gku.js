// Gedung Kuliah Umum, asrama putri, gelanggang olahraga, Gedung L, dan parkiran di bawah pohon.
// Letak dan ukuran dari foto satelit, bentuk dan warna dari rekaman drone 30 Juli dan 18 Agustus 2026.
// Gedung asramanya sendiri digambar tempat/tult/ bersama 12 gedung lain. Yang masih perkiraan: isi lantai dasar GKU
// (tertutup pohon di rekaman), letak tiap pohon dan motor, dan tinggi gelanggang.
import { rinci, asramaKecil } from '../perkakas/rinci.js';
import { JALAN } from './kampus.js';
import { jalanDaerah, diJalan } from '../perkakas/simpang.js';
import { PUTRI } from './asrama/index.js';
import { atapLengkung } from '../perkakas/gedung.js';
import { motorParkir, deretMotor } from '../benda/motor.js';
const kot = (a, b, c, d) => [
  [a, b],
  [c, b],
  [c, d],
  [a, d],
];
// GKU: badan luar, dan lubang halaman tengah
const G = { x0: -411.5, x1: -345, z0: 94, z1: 152.5, z2: 160, a: -401, b: -355, c: 104, d: 140 },
  TL = 3.65,
  NL = 9,
  H = NL * TL;
const GELANGGANG = kot(-257, -5, -215, 33),
  GELANGGANG2 = kot(-279, -5, -257, 32),
  GEDUNGL = [
    [-468, 104],
    [-460, 96],
    [-438, 96],
    [-438, 146],
    [-444, 152],
    [-470, 152],
    [-470, 142],
    [-468, 140],
  ];
const AIR = [
    [
      [-453, 170],
      [-425, 170],
      [-425, 187],
      [-453, 187],
    ],
    [
      [-418, 199],
      [-388, 198],
      [-387, 227],
      [-420, 227],
    ],
    [
      [-366, 199],
      [-338, 199],
      [-339, 225],
      [-364, 226],
    ],
    [
      [-327, 201],
      [-307, 202],
      [-308, 219],
      [-325, 221],
    ],
  ],
  EMPANG = [
    [-274, -44],
    [-214, -44],
    [-214, -8],
    [-279, -8],
    [-279, -24],
  ];
// lorong parkir motor: [x tengah, lebar, z awal, z akhir], dari foto satelit
const LORONG = [
    [-263, 6.5, 55, 84],
    [-248, 5.5, 57, 84],
    [-229.5, 5.5, 53, 84],
    [-213, 7.5, 52, 84],
    [-265, 6, 92, 146],
    [-246, 8, 92, 146],
    [-229, 7.5, 92, 200],
    [-213, 7.5, 92, 200],
    [-307, 7.5, 58, 171],
    [-326, 7.5, 72, 171],
  ],
  LINTAS = [
    [-272, -208, 88, 7],
    [-272, -208, 150, 6],
    [-330, -300, 74, 6],
    [-330, -262, 118, 5.5],
  ],
  BETON = [
    [-256, 181],
    [-241, 181],
    [-240, 205],
    [-248, 199],
    [-256, 193],
  ];
// atap jalur pejalan kaki: [titik, lebar]
const SELASAR = [
  [
    [-283, 47.6],
    [-345, 49.4],
    [-358, 52.6],
    [-374, 64.6],
    [-392, 74.6],
    [-420, 76.4],
    [-490, 78],
  ],
  [
    [-283, 189.4],
    [-338, 189.4],
    [-424, 191],
  ],
];

export async function bangun({ T, K, lantai, tanam, hp, jeda }) {
  const g = await lantai(tanah);
  await jeda();
  g.add(K.air(AIR, -0.02, '#243a33'), K.air([EMPANG], -0.02, '#6e6248'));
  g.add(...(await gku(K)).children);
  await jeda();
  g.add(...(await lain(K)).children);
  await jeda();
  const m = [];
  for (const [x, w, a, b] of LORONG.slice(0, 8))
    for (const e of [-1, 1]) m.push([a + 2, b - 2, x + e * (w / 2 - 1.1), 0.52]);
  g.add(motorParkir(K, T, deretMotor(K, m, { tegak: true })));
  g.add(...(await pohon(K, tanam)));
  return g;
}

// alas rumput dengan lubang untuk kolam: dibagi pita menurut z
async function tanah({ datar, garis, kanstin, smooth, jeda }) {
  const alas = p => datar(5, 6, p, 0, { sd: 16 }),
    alasBawah = p => datar(5, 6, p, -0.01, { sd: 16 });
  await jeda();
  alas([
    [-500, -20],
    [-320, -20],
    [-290, -44],
    [-280, -44],
    [-280, -7],
    [-206, -7],
    [-206, 160],
    [-206, 169],
    [-500, 169],
  ]);
  await jeda();
  for (const [a, b] of [
    [-500, -453.4],
    [-424.6, -206],
  ])
    alas(kot(a, 169, b, 187.4));
  alas(kot(-500, 187.4, -206, 198.6));
  await jeda();
  for (const [a, b] of [
    [-500, -420],
    [-387, -365.4],
    [-338, -326.4],
    [-307, -206],
  ])
    alas(kot(a, 198.6, b, 227));
  alas([
    [-500, 227],
    [-206, 227],
    [-206, 236],
    [-345, 240],
    [-500, 240],
  ]);
  // jalan
  await jeda();
  jalanDaerah('gku', { datar, garis, kanstin, smooth });
  // alas di sela daerah tetangga, dan bibir tanah di sekeliling kolam
  alasBawah(kot(-506, 226.5, -205, 246));
  alasBawah(kot(-456, 167.6, -422, 169.7));
  alasBawah(kot(-216, -62, -204, 22));
  for (const [q, p] of [
    [kot(-420, 198.6, -387, 227), AIR[1]],
    [kot(-365.4, 198.6, -338, 227), AIR[2]],
    [kot(-326.4, 198.6, -307, 227), AIR[3]],
  ])
    datar(
      5,
      6,
      q.map(([x, z]) => [x + (x < (q[0][0] + q[1][0]) / 2 ? -1 : 1), z + (z < 210 ? -1 : 1)]),
      -0.012,
      { sd: 16, lubang: [p] },
    );
  // parkiran di bawah pohon: aspal lorong, jalan lintas, dan pulau tanah
  await jeda();
  datar(4, 5, kot(-274, 52, -207, 206), 0.008, { sd: 8 });
  datar(4, 5, kot(-333, 60, -299, 166), 0.008, { sd: 8 });
  await jeda();
  for (const [x, w, a, b] of LORONG)
    garis(
      6,
      4,
      [
        [x, a - 3],
        [x, b],
      ],
      w,
      0.014,
    );
  for (const [a, b, z, w] of LINTAS)
    garis(
      6,
      4,
      [
        [a, z],
        [b, z],
      ],
      w,
      0.013,
    );
  datar(7, 3, BETON, 0.024, { e: () => [3, 3], sd: 1 });
  garis(
    6,
    4,
    [
      [-213, 198],
      [-213, 214],
    ],
    7.5,
    0.013,
  );
  // pelat keliling GKU, halaman depan, dan tempat parkir kecil
  await jeda();
  datar(7, 3, kot(G.x0 - 3, G.z0 - 7, G.x1 + 3, G.z1 + 2), 0.03, { e: () => [3, 3], sd: 1 });
  datar(6, 4, kot(-411, 150, -346, 169), 0.014);
  datar(7, 3, kot(-351, 160, -336, 180), 0.026, { e: () => [3, 3], sd: 1 });
  datar(
    5,
    2,
    [
      [-396, 161.5],
      [-362, 161.5],
      [-367, 165],
      [-391, 165],
    ],
    0.05,
    { sd: 16 },
  );
  kanstin(
    [
      [-396, 161.4],
      [-362, 161.4],
      [-367, 165.1],
      [-391, 165.1],
    ],
    true,
    { sd: 33 },
  );
  await jeda();
  for (const q of SELASAR) garis(8, 2, q, 2.6, 0.1, { sd: 2 });
  // halaman asrama putri: setapak ke teras dan di belakang gedung
  await jeda();
  garis(
    8,
    2,
    [
      [-490, -13],
      [-320, -14],
    ],
    1.6,
    0.05,
    { sd: 4 },
  );
  for (const [x, z, , t] of PUTRI) {
    const s = x + (t ? 1 : -1) * 11.6;
    garis(
      8,
      2,
      [
        [s, z],
        [s, 50 + (x < -350 ? 14 : 0) + (x < -390 ? 12 : 0)],
      ],
      2,
      0.05,
      { sd: 4 },
    );
  }
  await jeda();
  datar(7, 3, kot(-282, -8, -211, 40), 0.02, { e: () => [3, 3], sd: 1 });
  datar(7, 3, kot(-473, 93, -434, 156), 0.02, { e: () => [3, 3], sd: 1 });
}

async function gku(K) {
  const D = K.daerah('gku'),
    { C } = K,
    PUTIH = '#e4e3dd',
    MERAH = '#b5333b',
    KREM = '#b8a48f',
    ATAP = '#4a3835',
    ABU = '#7f8286',
    { x0, x1, z0, z1, z2, a, b, c, d } = G;
  await K.jeda();
  const LUAR = [
      [x0, z0],
      [x1, z0],
      [x1, z2],
      [-356, z2],
      [-356, z1],
      [-397.5, z1],
      [-397.5, z2],
      [x0, z2],
    ],
    HAL = kot(a, c, b, d);
  await K.jeda();
  D.dinding(LUAR, 0, H, PUTIH);
  D.dinding(D.geser(LUAR, 0.04), 0, 0.8, '#6f706e');
  // muka berkisi: lantai menonjol, tembok putih berjendela pita, tiang merah
  await K.jeda();
  const kisiHp = (f, u0, u1, n, { dasar = 1, tepi = true } = {}) => {
    const w = (u1 - u0) / n;
    for (let j = dasar; j < NL; j++) {
      const y = j * TL;
      f.kotak(u0, u1, y - 0.3, y + 0.12, 1, '#c9bfb0');
      f.kotak(u0, u1, y + 0.12, y + 0.98, 0.08, KREM, { mulai: 0.88 });
      f(u0, u1, y + 2.75, y + TL - 0.3, '#a9a59b');
      for (let k = 0; k < n; k++)
        f(u0 + k * w + 0.9, u0 + (k + 1) * w - 0.9, y + 1.75, y + 2.55, '#1f2529', { b: 'kaca' });
    }
    for (let k = 0; k < n; k++) f(u0 + k * w + 0.8, u0 + (k + 1) * w - 0.8, 0.9, 3, '#1f2529', { b: 'kaca' });
    for (let k = 0; k <= n; k++) f.kotak(u0 + k * w - 0.17, u0 + k * w + 0.17, 0, H - 1, 1.12, MERAH);
    if (tepi) f.kotak(u0 - 0.3, u1 + 0.3, H - 1.3, H + 0.5, 1.24, MERAH);
  };
  // rekaman 18 Agustus: tiap lantai lorong terbuka. Lantainya merah bata di atas balok abu-abu, pagar besi merah
  // tipis, tiga bilah putih di depan jendela,
  // AC luar berdiri di lorong. Jendela, AC, jemuran, dan tirai tiap petak diundi sendiri (bukan dari deret acak bersama)
  const MR = [0.335, 0.042, 0.058],
    undi = (...q) => {
      const v = Math.sin(q.reduce((t, a, i) => t + a * (12.9898 + 31.7 * i), 4.1)) * 43758.5453;
      return v - Math.floor(v);
    };
  let muke = 0;
  const kisi = K.ringkas
    ? kisiHp
    : (f, u0, u1, n, { dasar = 1, tepi = true } = {}) => {
        const w = (u1 - u0) / n,
          no = ++muke;
        for (let j = dasar; j < NL; j++) {
          const y = j * TL,
            D1 = 1.45;
          f.kotak(u0, u1, y - 0.42, y - 0.02, D1, [0.33, 0.33, 0.335]);
          f.kotak(u0, u1, y - 0.02, y + 0.02, D1 + 0.01, [0.215, 0.085, 0.068]);
          f(u0, u1, y + TL - 0.55, y + TL - 0.42, '#8f8c84', { maju: 0.02 });
          for (const [v, t] of [
            [0.32, 0.035],
            [0.62, 0.035],
            [0.95, 0.055],
          ])
            f.kotak(u0, u1, y + v, y + v + t, 0.04, MR, { mulai: D1 - 0.08 });
          for (let q = 0; q < 3; q++)
            for (let k = 0; k < n; k++) {
              const h = undi(no, j, k, q + 31),
                t = 0.015 * (undi(k, q, no, j) - 0.5),
                g = 0.7 + 0.13 * h;
              f.kotak(
                u0 + k * w,
                u0 + (k + 1) * w,
                y + 2.0 + q * 0.255 + t,
                y + 2.24 + q * 0.255 + t,
                0.05,
                h < 0.05 ? [0.46, 0.45, 0.42] : [g, g * (0.965 + 0.02 * h), g * (0.9 + 0.04 * h)],
                { mulai: D1 - 0.08 },
              );
            }
          for (let k = 0; k < n; k++) {
            const a = u0 + k * w,
              z = undi(no, j, k),
              z2 = undi(k, no, j + 9),
              balik = (k + no) % 2,
              m = p => (balik ? a + w - p : a + p),
              r = (p, q, v0, v1, c, o) => {
                const [A, B] = [m(p), m(q)].sort((e, g) => e - g);
                f(A, B, v0, v1, c, o);
              },
              rk = (p, q, v0, v1, d, c, o) => {
                const [A, B] = [m(p), m(q)].sort((e, g) => e - g);
                f.kotak(A, B, v0, v1, d, c, o);
              };
            for (const e of [1 / 3, 2 / 3])
              f.kotak(a + w * e - 0.02, a + w * e + 0.02, y, y + 0.95, 0.04, MR, { mulai: D1 - 0.08 });
            // dua baris jendela kecil: ventilasi di atas, kaca di bawah, dan satu pintu
            for (let q = 0; q < 5; q++) {
              const p = 1.75 + q * 0.68;
              r(p, p + 0.56, y + 0.98, y + 1.62, undi(j, k, q, no) < 0.1 ? '#6e6a60' : '#14171a', {
                b: 'kacafilm',
                maju: 0.03,
              });
              if (undi(q, j, no, k) > 0.07) r(p, p + 0.56, y + 2.5, y + 2.98, '#101315', { b: 'kacafilm', maju: 0.03 });
            }
            rk(1.66, 5.12, y + 0.89, y + 0.96, 0.07, '#d6d3ca');
            r(0.55, 1.42, y, y + 2.12, z < 0.18 ? '#141210' : '#5d4335', { maju: 0.035 });
            r(0.5, 0.55, y, y + 2.17, '#b9b5aa', { maju: 0.04 });
            r(1.42, 1.47, y, y + 2.17, '#b9b5aa', { maju: 0.04 });
            if (z2 < 0.93) {
              const p = 1.7 + 2.6 * undi(no, k, j, 5),
                q = z2 < 0.08 ? 2 : 1;
              for (let e = 0; e < q; e++) {
                const y1 = y + 0.1 + e * 0.62,
                  c = [0.6, 0.59, 0.55].map(v => v * (0.8 + 0.3 * z));
                rk(p, p + 0.8, y1, y1 + 0.56, 0.3, c, { mulai: 0.28 });
                r(p + 0.08, p + 0.56, y1 + 0.06, y1 + 0.5, '#3a3d3f', { maju: 0.585 });
                r(p + 0.16, p + 0.48, y1 + 0.14, y1 + 0.42, '#787a78', { maju: 0.59 });
              }
              rk(p + 0.7, p + 0.74, y + 0.7, y + 2.8, 0.05, '#c2beb2');
            }
            if (undi(j, no, k, 3) < 0.07) {
              const nk = 2 + Math.floor(z * 4);
              for (let q = 0; q < nk; q++) {
                const p = 0.5 + z2 * 1.4 + q * 0.56,
                  t = 0.45 + 0.35 * undi(q, j, k),
                  c = [
                    [0.55, 0.54, 0.52],
                    [0.05, 0.07, 0.12],
                    [0.32, 0.06, 0.055],
                    [0.15, 0.22, 0.26],
                    [0.3, 0.26, 0.17],
                    [0.045, 0.045, 0.05],
                  ][Math.floor(undi(k, q, j, no) * 6)];
                rk(p, p + 0.4, y + 1.02 - t, y + 1.02, 0.02, c, { mulai: D1 - 0.03 });
              }
            }
            // yang membuat tiap petak lain: dinding dicat ulang, tirai, pintu terbuka, kursi, ember, rak jemur, papan
            // penutup, bilah copot, dan luntur di bawah lantai
            const u2 = q => undi(no + 3, k * 3 + j, q),
              KN = [
                [0.52, 0.51, 0.47],
                [0.05, 0.07, 0.13],
                [0.3, 0.055, 0.05],
                [0.14, 0.2, 0.25],
                [0.31, 0.26, 0.16],
                [0.045, 0.045, 0.05],
                [0.36, 0.26, 0.28],
                [0.1, 0.16, 0.11],
              ],
              g = 0.68 + 0.14 * u2(20),
              W2 =
                u2(21) < 0.16
                  ? [g * 0.92, g * 0.84, g * 0.66]
                  : u2(21) < 0.28
                    ? [g * 0.74, g * 0.8, g * 0.8]
                    : [g, g * 0.985, g * 0.94];
            r(0.17, 0.5, y + 0.02, y + TL - 0.56, W2, { maju: 0.012 });
            r(
              1.47,
              w - 0.17,
              y + 0.02,
              y + 0.88,
              W2.map(v => v * (0.86 + 0.14 * u2(22))),
              { maju: 0.012 },
            );
            r(1.47, w - 0.17, y + 1.63, y + 2.49, W2, { maju: 0.012 });
            r(1.47, w - 0.17, y + 2.99, y + TL - 0.56, W2, { maju: 0.012 });
            r(0.17, w - 0.17, y + 0.02, y + 0.1 + 0.22 * u2(23), [0.2, 0.19, 0.165], { maju: 0.018 });
            for (let q = 0; q < 5; q++) {
              const h = undi(k, q + 7, j, no);
              if (h < 0.2) {
                const p = 1.77 + q * 0.68,
                  l = 0.52 * (h < 0.2 ? 1 : 0.35 + h),
                  c = [
                    [0.2, 0.19, 0.165],
                    [0.13, 0.055, 0.045],
                    [0.08, 0.11, 0.15],
                    [0.24, 0.2, 0.12],
                  ][Math.floor(h * 83) % 4];
                r(p, p + l, y + 1.0, y + 1.6, c, { maju: 0.036 });
                r(
                  p + l * 0.4,
                  p + l * 0.6,
                  y + 1.0,
                  y + 1.6,
                  c.map(v => v * 0.7),
                  { maju: 0.04 },
                );
              }
            }
            if (u2(1) < 0.14) {
              r(0.55, 1.42, y, y + 2.12, [0.018, 0.016, 0.014], { maju: 0.037 });
              rk(0.52, 0.57, y, y + 2.1, 0.78, [0.15, 0.095, 0.065], { mulai: 0.04 });
              if (u2(2) < 0.5)
                r(
                  0.6,
                  1.2,
                  y + 0.3,
                  y + 2.0,
                  KN[Math.floor(u2(3) * 8)].map(v => v * 0.55),
                  { maju: 0.042 },
                );
            }
            if (u2(4) < 0.14) {
              const p = 1.9 + 2.4 * u2(5),
                c = [
                  [0.34, 0.05, 0.045],
                  [0.06, 0.13, 0.26],
                  [0.4, 0.39, 0.36],
                  [0.05, 0.2, 0.12],
                ][Math.floor(u2(6) * 4)];
              rk(p, p + 0.42, y + 0.4, y + 0.45, 0.4, c, { mulai: 0.62 });
              rk(p, p + 0.42, y + 0.45, y + 0.84, 0.04, c, { mulai: 0.6 });
              for (const e of [0.02, 0.36])
                for (const d of [0.64, 0.97]) rk(p + e, p + e + 0.04, y + 0.02, y + 0.4, 0.04, c, { mulai: d });
            }
            for (let q = 0; q < 3; q++)
              if (undi(q, k, no, j) < 0.13) {
                const p = 0.7 + 3.9 * undi(j, q, k, no),
                  h = 0.16 + 0.34 * undi(q, j, no, k),
                  c = [
                    [0.05, 0.12, 0.24],
                    [0.32, 0.06, 0.04],
                    [0.3, 0.22, 0.13],
                    [0.38, 0.37, 0.34],
                    [0.06, 0.06, 0.065],
                  ][Math.floor(undi(k, no, q, j) * 5)];
                rk(p, p + 0.2 + h * 0.5, y + 0.02, y + 0.02 + h, 0.26, c, { mulai: 0.9 + 0.2 * z });
              }
            if (u2(7) < 0.08) {
              const p = 1.7 + 1.6 * u2(8);
              rk(p, p + 1.5, y + 1.12, y + 1.14, 0.02, [0.42, 0.42, 0.41], { mulai: 0.8 });
              for (const e of [0, 1.48])
                rk(p + e, p + e + 0.02, y + 0.02, y + 1.12, 0.02, [0.42, 0.42, 0.41], { mulai: 0.8 });
              for (let q = 0; q < 4; q++)
                if (undi(q, no, j, k) < 0.8) {
                  const t = 0.4 + 0.4 * undi(k, j, q, no);
                  rk(
                    p + 0.06 + q * 0.36,
                    p + 0.06 + q * 0.36 + 0.22 + 0.12 * undi(q, 5, k, j),
                    y + 1.13 - t,
                    y + 1.13,
                    0.03,
                    KN[Math.floor(undi(no, q, j, k) * 8)],
                    { mulai: 0.795 },
                  );
                }
            }
            if (u2(9) < 0.06) {
              const p = 1.7 + 1.9 * u2(10),
                l = 0.55 + 0.9 * u2(11),
                t = 0.5 + 0.45 * u2(12),
                c = KN[Math.floor(u2(13) * 8)];
              for (let q = 0; q < 3; q++)
                rk(
                  p + (l * q) / 3,
                  p + (l * (q + 1)) / 3,
                  y + 0.99 - t * (1 - 0.06 * q),
                  y + 1.02,
                  0.03,
                  c.map(v => v * (q % 2 ? 0.8 : 1)),
                  { mulai: D1 - 0.03 },
                );
            } // sprei di pagar
            if (u2(14) < 0.025)
              rk(
                1.6,
                w - 0.2,
                y + 0.06,
                y + 0.94,
                0.02,
                [
                  [0.24, 0.2, 0.14],
                  [0.1, 0.15, 0.2],
                  [0.33, 0.32, 0.29],
                ][Math.floor(u2(15) * 3)],
                { mulai: D1 - 0.12 },
              ); // pagar ditutup papan atau terpal
            for (let q = 0; q < 3; q++) {
              const h = undi(q + 11, no, k, j);
              if (h < 0.5) {
                const p = h * 2 * (w - 0.5),
                  l = 0.08 + 0.34 * undi(j, k, q + 2, no);
                f(
                  a + p,
                  a + p + 0.06 + 0.22 * undi(q, k, j, 4),
                  y - 0.42,
                  y - 0.42 + 0.1 + l * 0.8,
                  [0.21, 0.205, 0.19],
                  { maju: D1 + 0.006 },
                );
              }
            }
          }
        }
        for (let k = 0; k < n; k++) f(u0 + k * w + 0.8, u0 + (k + 1) * w - 0.8, 0.9, 3, '#1f2529', { b: 'kaca' });
        for (let k = 0; k <= n; k++) {
          f.kotak(u0 + k * w - 0.15, u0 + k * w + 0.15, 0, H - 1, 0.28, MR, { mulai: 1.32 });
          if (k % 2 === 0) f.kotak(u0 + k * w - 0.08, u0 + k * w + 0.08, 0, H - 1, 1.32, [0.5, 0.49, 0.455]);
        }
        if (tepi) {
          f.kotak(u0 - 0.3, u1 + 0.3, H - 1.15, H + 0.5, 1.66, MR);
          for (let k = 0; k < n; k++)
            for (const e of [-0.34, 0.34]) {
              const u = u0 + (k + 0.5) * w + e;
              f.kotak(u - 0.22, u + 0.22, H - 0.62, H - 0.18, 0.05, [0.42, 0.4, 0.36], { mulai: 1.66 });
              f(u - 0.14, u + 0.14, H - 0.54, H - 0.26, '#5a5650', { maju: 1.72 });
            }
        }
      };
  // sudut berpelat putih dengan garis merah tiap lantai
  await K.jeda();
  /* l0, l1: lebihnya ke arah sudut luar, supaya pita dua muka bertemu; ke arah lorong lewat 35 cm. Pelat muka barat dan timur mengisi sudutnya */ const pelat =
    (f, u0, u1, l0 = 0.35, l1 = 0.35) => {
      const R0 = K.ringkas ? 0 : l0 > 1.3 ? 1.3 : 0,
        R1 = K.ringkas ? 0 : l1 > 1.3 ? 1.3 : 0;
      f.kotak(u0 - R0, u1 + R1, 0, H + 0.3, 1.3, '#e6e8e9');
      for (let j = 1; j < NL; j++)
        K.ringkas
          ? f.kotak(u0 - 0.02, u1 + 0.02, j * TL - 0.18, j * TL + 0.06, 0.06, '#8e2f36', { mulai: 1.3 })
          : f.kotak(u0 - l0, u1 + l1, j * TL - 0.16, j * TL, 0.3, MR, { mulai: 1.3 });
      for (let j = 0; j < NL; j++)
        f(
          u0 - (K.ringkas || l0 < 1.3 ? 0 : 1.3),
          u1 + (K.ringkas || l1 < 1.3 ? 0 : 1.3),
          j * TL + 1.9,
          j * TL + 1.94,
          '#b9bdc0',
          { maju: 1.31 },
        );
      for (let u = u0 + 1.3; u < u1 - 0.3; u += 1.3) f(u, u + 0.04, 0, H, '#b9bdc0', { maju: 1.31 });
      if (!K.ringkas)
        for (let i = 0, u = u0 - R0; u < u1 + R1 - 0.05; i++) {
          const v = Math.min(u1 + R1, u < u0 - 0.05 ? u0 : u + 1.3);
          for (let j = 0; j < NL; j++)
            for (const [p, q] of [
              [0.02, 1.9],
              [1.94, TL - 0.17],
            ]) {
              const h = undi(u * 7 + f.L, j, p, 3),
                h2 = undi(j, u * 3, p, f.L),
                g = 0.86 + 0.045 * h,
                k = h2 < 0.025 ? 0.9 : 1;
              f(
                u + 0.02,
                v - 0.02,
                j * TL + p,
                j * TL + q,
                [g * k * (0.96 + 0.04 * h2), g * k * 0.99, g * k * (1.03 - 0.05 * h2)],
                { b: 'tembok', maju: 1.34 },
              );
            }
          u = v;
        }
    };
  await K.jeda();
  {
    const f = D.muka([x1, z0], [x1, z2], 0, 1),
      g = D.muka([x0, z0], [x0, z2], 0, -1);
    for (const q of [f, g]) {
      kisi(q, 5, 59.5, 10);
      pelat(q, 0, 4.7, 1.3);
      pelat(q, 59.8, 66, 0.35, 1.3);
    }
  }
  // muka barat: teluk lengkung putih di tengah
  await K.jeda();
  {
    const f = D.muka([x0, z0], [x1, z0], 0, 1),
      L = f.L;
    pelat(f, 0, 4.7, 1.6);
    pelat(f, L - 4.7, L, 0.35, 1.6);
    kisi(f, 5, 24, 3);
    kisi(f, 40, L - 5, 3);
    const m = 16,
      q = i => {
        const t = (Math.PI * i) / m;
        return f.titik(32 - 8 * Math.cos(t), 5.2 * Math.sin(t) ** 0.8);
      },
      P = Array.from({ length: m + 1 }, (_, i) => q(i));
    D.plat(P, H + 1, '#8d8b86');
    for (let i = 0; i < m; i++) {
      const [A, B] = [P[i], P[i + 1]],
        n = [B[1] - A[1], 0, A[0] - B[0]],
        o = n[0] * (A[0] - (x0 + 32)) + n[2] * (A[1] - z0) > 0 ? n : n.map(v => -v),
        s = (y, z, w, bh = 'tembok', e = 1) => {
          const k = v => [x0 + 32 + (v[0] - x0 - 32) * e, z0 + (v[1] - z0) * e],
            [U, V] = [k(A), k(B)];
          D.bidang(
            bh,
            [
              [U[0], y, U[1]],
              [V[0], y, V[1]],
              [V[0], z, V[1]],
              [U[0], z, U[1]],
            ],
            o,
            C(w),
          );
        };
      s(-0.3, H + 1, '#e6e8e9');
      for (let j = 1; j < NL; j++) {
        s(j * TL - 0.2, j * TL + 0.1, K.ringkas ? '#8e2f36' : MR, 'tembok', 1.012);
        if (i % 4 !== 3) s(j * TL + 1.5, j * TL + 2.3, '#2a3136', 'kaca', 1.008);
      }
    }
  }
  // muka timur (depan): dua sayap bertopi merah, kanopi kaca di tengah
  await K.jeda();
  {
    const f = D.muka([x0, z2], [x1, z2], 0, -1),
      g = D.muka([x0, z1], [x1, z1], 0, -1);
    pelat(f, 0, 14, 1.6);
    pelat(f, 55.5, 66.5, 0.35, 1.6);
    for (const [u, v] of [
      [0, 14],
      [55.5, 66.5],
    ]) {
      f.kotak(u - 0.3, v + 0.3, H - 0.4, H + 1.6, 1.7, MERAH);
      for (let j = 1; j < NL; j++)
        f((u + v) / 2 - 2.4, (u + v) / 2 + 2.4, j * TL + 1.1, j * TL + 2.7, '#232a2f', { b: 'kaca', maju: 1.34 });
    }
    kisi(g, 14.4, 55, 5, { tepi: true });
    D.plat(kot(-387, 151, -371.5, 160.5), 4.6, '#a9c0c8', { b: 'kaca' });
    D.plat(kot(-387, 151, -371.5, 160.5), 4.5, '#c3c8ca', { turun: true });
    for (let i = 0; i <= 5; i++) D.balok([-387 + i * 3.1, 4.7, 151], [-387 + i * 3.1, 4.7, 160.5], 0.16, '#e3e4e2');
    for (const z of [151.2, 155.8, 160.4]) D.balok([-387, 4.7, z], [-371.5, 4.7, z], 0.16, '#e3e4e2');
    for (const x of [-386.4, -372.1])
      for (const z of [156, 160]) D.tabung(x, z, 0.2, 0, 4.6, '#d9dad7', { n: 8, tutup: false });
    g(26, 41, 0.1, 3.4, '#1d2327', { b: 'kaca', maju: 1.2 });
  }
  // halaman tengah: koridor bertingkat, panel merah di dua sisi, lantai beratap dak
  await K.jeda();
  D.dinding(HAL, 0, H + 4.2, '#dcdbd5', { dalam: true, kaki: 1 });
  D.plat(HAL, 1.2, '#8b8076');
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 2; j++) D.kotak(-397 + i * 10, 114 + j * 9.4, 1.4, 1.8, 1.2, 1.9, 0, '#54504b');
  await K.jeda();
  for (let i = 0; i < 4; i++) {
    await K.jeda();
    const A = HAL[i],
      B = HAL[(i + 1) % 4],
      f = D.muka(A, B, 0, -1),
      L = f.L,
      n = Math.round(L / 5.2),
      w = L / n;
    for (let j = 1; j <= NL; j++) {
      const y = j * TL;
      f.kotak(0, L, y - 0.3, y + 0.1, 1.1, '#cfccc3');
      if (j < NL) {
        f.kotak(0, L, y + 0.1, y + 1, 0.08, '#9b9c98', { mulai: 1 });
        f(0, L, y + 1.6, y + TL - 0.3, '#3b4043', { maju: 0.04 });
      } else for (let k = 0; k < n; k++) f(k * w + 0.8, (k + 1) * w - 0.8, y + 1.7, y + 3, '#22282c', { b: 'kaca' });
    }
    for (let k = 1; k < n; k++) f.kotak(k * w - 0.1, k * w + 0.1, 1.2, H + 4, 1.2, MERAH);
    if (i % 2)
      for (let j = 1; j <= NL; j++)
        f.kotak(L / 2 - 3, L / 2 + 3, j * TL + (j === NL ? -0.4 : 0.1), j * TL + (j === NL ? 4 : 1.6), 0.2, MERAH, {
          mulai: 1.1,
        });
  }
  // dak atap dan lantai teratas yang mundur, dengan rangka beton di terasnya
  await K.jeda();
  const dak = (p, y, w) => D.plat(p, y, w),
    I = kot(x0 + 4.5, z0 + 4, x1 - 4.5, z1 - 4.5);
  for (const q of [
    kot(x0, z0, x1, c),
    kot(x0, d, x1, z1),
    kot(x0, c, a, d),
    kot(b, c, x1, d),
    kot(x0, z1, -397.5, z2),
    kot(-356, z1, x1, z2),
  ])
    dak(q, H, K.ringkas ? '#a29f95' : [0.215, 0.21, 0.185]);
  if (!K.ringkas) {
    await K.jeda(); // lumut dan bekas genangan di dak, kerak hitam yang turun dari bibir
    const h = (a, b) => undi(a + 7, b * 3 + 1, 77),
      Z = [
        [x0 + 1.2, z0 + 1.4, x1 - 1.2, z0 + 3.6],
        [x0 + 1.2, z0 + 4, x0 + 4.1, z1 - 2],
        [x1 - 4.1, z0 + 4, x1 - 1.2, z1 - 2],
      ];
    for (let i = 0; i < 110; i++) {
      const [a0, b0, a1, b1] = Z[i % 3],
        x = a0 + (a1 - a0) * h(i, 1),
        z = b0 + (b1 - b0) * h(i, 2),
        s = 0.25 + 1.1 * h(i, 3) ** 2,
        k = 0.55 + 0.7 * h(i, 4),
        pj = i % 3 ? [0.6, 1.7] : [1.7, 0.6],
        w =
          h(i, 5) < 0.6
            ? [0.085 * k, 0.088 * k, 0.066 * k]
            : h(i, 5) < 0.8
              ? [0.34 * k, 0.33 * k, 0.3 * k]
              : [0.12 * k, 0.125 * k, 0.07 * k];
      D.plat(
        Array.from({ length: 11 }, (_, j) => {
          const t = (j / 11) * 6.2832,
            q = s * (0.55 + 0.65 * h(i, 10 + j));
          return [Math.max(a0 - 1, Math.min(a1 + 1, x + Math.cos(t) * q * pj[0])), z + Math.sin(t) * q * pj[1]];
        }),
        H + 0.006 + i * 0.0002,
        w,
        { b: 'hias' },
      );
    }
    for (const [A, B, s] of [
      [[x0, z0], [x1, z0], 1],
      [[x1, z0], [x1, z2], 1],
      [[x0, z0], [x0, z2], -1],
    ]) {
      const f = D.muka(A, B, 0, s);
      for (let u = 0.2, k = 0; u < f.L - 0.4; u += 0.1 + 2.6 * h(k, 20 + s) ** 2, k++) {
        const sudut = u < 4.5 || u > f.L - (f.L > 65.8 ? 6 : 4.5),
          m = sudut ? 1.312 : 1.672,
          t = 0.15 + 1.1 * h(k, 23) ** 2,
          g = sudut ? 0.36 + 0.1 * h(k, 24) : 0;
        f(
          u,
          u + 0.04 + 0.22 * h(k, 25),
          H + (sudut ? 0.3 : 0.5) - t,
          H + (sudut ? 0.3 : 0.5),
          sudut ? [g, g * 0.99, g * 0.95] : [0.25 + 0.05 * h(k, 24), 0.038, 0.046],
          { maju: m },
        );
      }
    }
  }
  await K.jeda();
  D.dinding(I, H, H + 4.2, K.ringkas ? '#d5d4cc' : '#e2dccd', { kaki: 1 });
  for (let i = 0; i < 4; i++) {
    const f = D.mukaKe(I, i, H);
    if (!K.ringkas) {
      // rekaman: tembok krem yang hampir polos, jendela kecil hitam jarang-jarang, kerak air di kakinya
      const n = Math.round(f.L / 7);
      for (let k = 0; k < n; k++) {
        K.R(0.75, 1.25);
        /* undian bersama tetap sebanyak semula */ const z = undi(i, k, 41),
          u = (f.L * (k + 0.5)) / n + 1.4 * (z - 0.5);
        if (z < 0.45)
          for (let q = 0; q < 2 + (z < 0.2); q++) {
            f(u + q * 0.62, u + q * 0.62 + 0.52, 1.55, 2.75, '#101315', { b: 'kacafilm', maju: 0.03 });
            f.kotak(u + q * 0.62 - 0.03, u + q * 0.62 + 0.55, 1.48, 1.54, 0.06, '#cfcabd');
          }
        f(u - 2.6 + z, u - 1.2 + 2.6 * z, 0.02, 0.16 + 0.3 * undi(k, i, 43), [0.23, 0.22, 0.19], { maju: 0.012 });
      }
      continue;
    }
    D.deret(f, Math.round(f.L / 7), 3.2, 1.6, 1.3, { kaca: '#252b2f', bagi: 3 });
  }
  await K.jeda();
  for (const s of [0, 1]) {
    await K.jeda();
    const x = s ? x1 : x0,
      e = s ? -1 : 1;
    for (let k = 0; k < 7; k++) {
      const z = 101 + k * 8.2;
      D.kotak(x + e * 0.7, z, 0.7, 0.8, H, H + 3, 0, '#d8d8d2');
      D.balok([x + e * 0.4, H + 2.7, z], [x + e * 4.6, H + 2.7, z], 0.7, '#d8d8d2');
      if (!K.ringkas) {
        for (const y of [0.75, 1.5, 2.25]) D.kotak(x + e * 0.7, z, 0.74, 0.84, H + y, H + y + 0.06, 0, '#4a4b4c');
        for (const q of [1.4, 2.6, 3.8]) D.kotak(x + e * q, z, 0.06, 0.74, H + 2.32, H + 3.08, 0, '#4a4b4c');
      }
    }
    D.balok([x + e * 2.6, H + 2.4, 99], [x + e * 2.6, H + 2.4, 151], 0.22, '#8e4b46');
  }
  if (!K.ringkas)
    for (let i = 0; i < 4; i++) {
      await K.jeda();
      const f = D.mukaKe(I, i, H);
      for (let u = 2.4, k = 0; u < f.L - 2; u += 3.9 + 2.2 * undi(i, k, 7), k++) {
        const y = 0.35 + 0.5 * undi(k, i),
          c = [0.46, 0.46, 0.43].map(v => v * (0.8 + 0.3 * undi(i, k)));
        f.kotak(u, u + 0.8, y, y + 0.56, 0.3, c, { mulai: 0.12 });
        f(u + 0.08, u + 0.56, y + 0.06, y + 0.5, '#34373a', { maju: 0.425 });
        f.kotak(u + 0.7, u + 0.75, y + 0.56, 3.1, 0.05, '#8b8478');
      }
      f.kotak(0.3, f.L - 0.3, 3.05, 3.13, 0.1, '#6d4a40');
    }
  // atap keliling cokelat tua, bubungan di tengah lebarnya
  await K.jeda();
  {
    const o = D.geser(I, 1),
      i = kot(a + 0.9, c + 0.9, b - 0.9, d - 0.9),
      y = H + 4.1,
      r = o.map((q, k) => [(q[0] + i[k][0]) / 2, (q[1] + i[k][1]) / 2]);
    for (let k = 0; k < 4; k++) {
      const m = (k + 1) % 4,
        w = k === 1 ? '#7b3f3a' : ATAP,
        N = [
          [0, 2, -1],
          [1, 2, 0],
          [0, 2, 1],
          [-1, 2, 0],
        ][k];
      D.bidang(
        'genteng',
        [
          [o[k][0], y, o[k][1]],
          [o[m][0], y, o[m][1]],
          [r[m][0], y + 1.7, r[m][1]],
          [r[k][0], y + 1.7, r[k][1]],
        ],
        N,
        C(w),
      );
      D.bidang(
        'genteng',
        [
          [i[k][0], y, i[k][1]],
          [i[m][0], y, i[m][1]],
          [r[m][0], y + 1.7, r[m][1]],
          [r[k][0], y + 1.7, r[k][1]],
        ],
        [-N[0], 2, -N[2]],
        C(ATAP, 0.92),
      );
      D.bidang(
        'tembok',
        [
          [o[k][0], y - 0.3, o[k][1]],
          [o[m][0], y - 0.3, o[m][1]],
          [o[m][0], y, o[m][1]],
          [o[k][0], y, o[k][1]],
        ],
        [N[0], 0, N[2]],
        C('#cfcdc5'),
      );
    }
  }
  // menara lift abu-abu, tandon oranye
  await K.jeda();
  for (const [x, z, u, v] of [
    [-379, 104.5, 6.4, 10],
    [-377, 140, 6.4, 8],
  ]) {
    await K.jeda();
    D.kotak(x, z, u, v, 1.2, H + 8.4, 0, ABU);
    D.plat(D.sudut(x, z, u + 0.8, v + 0.8), H + 8.6, '#5a4f49', { tepi: 0.3 });
    if (!K.ringkas) {
      const q = D.sudut(x, z, u, v),
        y = H + 4.4;
      for (let i = 0; i < 4; i++) {
        await K.jeda();
        const f = D.mukaKe(q, i, 0),
          L = f.L,
          h = k => undi(i, x, k); // rumah mesin lift: kisi angin, pintu besi, pipa turun, sambungan cor, luntur dari bibir atap
        f(0.02, L - 0.02, y + 1.95, y + 1.99, [0.13, 0.135, 0.14], { maju: 0.012 });
        for (let k = 1; k < L / 2.4; k++) f(k * 2.4, k * 2.4 + 0.025, y, H + 8.4, [0.15, 0.155, 0.16], { maju: 0.012 });
        const a = L * (0.25 + 0.3 * h(1));
        f.kotak(a - 0.06, a + 1.36, y + 2.1, y + 2.95, 0.06, [0.3, 0.3, 0.29]);
        f(a, a + 1.3, y + 2.16, y + 2.89, '#16181a', { maju: 0.065 });
        for (let k = 0; k < 6; k++)
          f.kotak(a, a + 1.3, y + 2.2 + k * 0.12, y + 2.24 + k * 0.12, 0.05, [0.34, 0.34, 0.33], { mulai: 0.06 });
        if (i % 2) f.kotak(L - 1.7, L - 0.8, y - 0.1, y + 1.85, 0.05, [0.17, 0.085, 0.065]);
        f.kotak(0.35, 0.45, 1.3, H + 8.4, 0.1, [0.42, 0.41, 0.38]);
        for (let k = 0; k < L * 2.2; k++) {
          const w = h(k + 9) * (L - 0.3),
            t = 0.25 + 1.6 * h(k + 50) ** 2;
          f(w, w + 0.05 + 0.2 * h(k + 90), H + 8.38 - t, H + 8.38, [0.12, 0.12, 0.115], { maju: 0.014 });
        }
      }
      D.kotak(x + 1.2, z - 1.4, 1.1, 0.8, H + 8.6, H + 9.5, 0, '#b9b8b2');
      D.balok([x - 2, H + 8.6, z + 2], [x - 2, H + 12.4, z + 2], 0.07, '#8d8f90');
      for (const [k, l] of [
        [11.3, 0.7],
        [11.8, 0.55],
        [12.3, 0.4],
      ])
        D.balok([x - 2 - l, H + k, z + 2], [x - 2 + l, H + k, z + 2], 0.035, '#8d8f90');
    }
  }
  await K.jeda();
  for (const [x, z] of [
    [-349, 97],
    [-349, 99.4],
    [-351.6, 97],
  ])
    D.tabung(x, z, 0.9, H, H + 2.2, '#c2512f', { n: 10 });
  return D.jadi();
}

async function lain(K) {
  const D = K.daerah('sekitargku'),
    { C, R } = K;
  // gelanggang olahraga: dua atap seng pelana putih dan satu merah pudar
  await K.jeda();
  D.dinding(GELANGGANG, 0, 6.6, '#ddd6c3');
  D.dinding(GELANGGANG2, 0, 6.6, '#ddd6c3');
  for (const [q, w] of [
    [kot(-257, -5, -236, 33), '#cfcac1'],
    [kot(-236, -5, -215, 33), '#d8d4cb'],
    [GELANGGANG2, '#94605a'],
  ]) {
    D.limas(q, 6.6, 3.2, w, { b: 'seng', lebih: 0.8, pelana: true, sejajar: 1, ujung: '#a23a35' });
    for (const i of [0, 2]) {
      const f = D.mukaKe(q, i);
      for (let u = 2; u < f.L - 2; u += 4) f(u, u + 2.6, 4.4, 5.8, '#3d4447');
      f.kotak(0, f.L, 6.2, 6.6, 0.3, '#a23a35');
    }
  }
  await K.jeda();
  {
    const f = D.mukaKe(GELANGGANG, 2);
    for (const u of [8, 29]) f(u, u + 5, 0, 3.4, '#2a2f31');
    D.limas(kot(-252, 34, -216, 39.5), 3.2, 0.5, '#c9c5bd', { b: 'seng', lebih: 0.2 });
    for (let x = -251; x < -216; x += 5) D.kotak(x, 39, 0.16, 0.16, 0, 3.2, 0, '#8e8f8c', { atap: false });
  }
  {
    const A = rinci(D, K),
      arah = f => Math.atan2(f.N[0], f.N[2]);
    for (const q of [GELANGGANG, GELANGGANG2]) {
      const f = A.fasad(q, 6.2, {
        pola: ['--', 'JVJP', 'J-', 'PJVJ'],
        sel: 4.6,
        ac: 1,
        tiang: '#cbbfa8',
        talang: [1, 3],
      });
      for (const i of [1, 3]) {
        A.kecil(f[i], 6.2);
        A.barang(...f[i].titik(f[i].L * 0.7, 0.7), -arah(f[i]), 4);
        A.tong(...f[i].titik(f[i].L * 0.3, 0.8), -arah(f[i]));
      }
    }
  }
  // Gedung L: genteng merah, atap lengkung hitam di atas ruang besarnya, halaman kecil
  await K.jeda();
  {
    const p = GEDUNGL;
    D.dinding(p, 0, 7.4, '#c9bba6');
    for (let i = 0; i < p.length; i++) {
      const f = D.mukaKe(p, i);
      if (f.L < 7) continue;
      const n = Math.round(f.L / 4);
      for (let k = 0; k <= n; k++)
        f.kotak(Math.max(0, (f.L * k) / n - 0.25), Math.min(f.L, (f.L * k) / n + 0.25), 0, 7.2, 0.3, '#9b4a3f');
      for (const y of [1, 4.6]) D.deret(f, n, 2.3, y, 1.5, { kaca: '#262c2f' });
      f.kotak(0, f.L, 3.6, 4, 0.5, '#b7a794');
    }
    const o = D.geser(p, 1.2),
      pusat = [-453.5, 124],
      r = p.map(q => [pusat[0] + (q[0] - pusat[0]) * 0.52, pusat[1] + (q[1] - pusat[1]) * 0.72]);
    for (let i = 0; i < p.length; i++) {
      const j = (i + 1) % p.length,
        m = [(o[i][0] + o[j][0]) / 2 - pusat[0], (o[i][1] + o[j][1]) / 2 - pusat[1]];
      D.bidang(
        'genteng',
        [
          [o[i][0], 7.2, o[i][1]],
          [o[j][0], 7.2, o[j][1]],
          [r[j][0], 10.4, r[j][1]],
          [r[i][0], 10.4, r[i][1]],
        ],
        [m[0], 14, m[1]],
        C(K.ringkas ? '#9c4a3c' : '#7d483a'),
      );
      if (!K.ringkas) {
        D.balok([o[i][0], 7.32, o[i][1]], [r[i][0], 10.5, r[i][1]], 0.26, '#6b4035');
        D.balok([o[i][0], 7.12, o[i][1]], [o[j][0], 7.12, o[j][1]], 0.2, '#5b4a42');
        D.balok([r[i][0], 10.46, r[i][1]], [r[j][0], 10.46, r[j][1]], 0.24, '#6b4035');
      }
    }
    D.plat(o, 7.15, '#6b5a50', { turun: true });
    D.plat(r, 10.4, K.ringkas ? '#8f4438' : '#74443a', { b: 'genteng' });
    atapLengkung(D, K, kot(-461, 104, -444, 123), 10.4, 2.2, {
      warna: '#3a3836',
      tepi: '#54504c',
      lebih: 0.3,
      tebal: 0.3,
    });
    D.bibir(kot(-459, 129, -447, 139), 10.3, 10.9, 0.5, '#8a4b40');
    D.plat(kot(-458.5, 129.5, -447.5, 138.5), 10.45, '#23211f');
  }
  if (!K.ringkas) {
    const undi = v => Math.abs(Math.sin(v * 12.99 + 4.1) * 437.58) % 1; // cekungan atap: AC, tandon, pipa, dan talang
    for (let k = 0, x = -457.6; k < 6; k++) {
      const q = undi(k + 8),
        w = [0.8, 0.8, 0.95, 0.7, 0.8, 1.05][k],
        t = w > 0.9 ? 1.05 : 0.6,
        z = 130.7 + 0.7 * undi(k + 3),
        v = 0.62 + 0.5 * q,
        c = [0.44 * v, 0.435 * v, (0.41 - 0.05 * q) * v],
        r = 0.22 * (undi(k + 5) - 0.5);
      D.kotak(x, z, w, 0.36, 10.45 + 0.16 * q, 10.61 + 0.16 * q + t, r, c);
      D.kotak(x - 0.1, z + 0.19, w * 0.56, 0.03, 10.66 + 0.16 * q, 10.52 + 0.16 * q + t, r, '#2f3335', { atap: false });
      if (k % 3 === 1)
        D.balok([x + 0.3, 10.56, z + 0.1], [x + 0.5 + q, 10.5, 133.5], 0.05, q > 0.5 ? '#d2d0c8' : '#3a3a38');
      x += 1.15 + 1.1 * undi(k + 14);
    }
    for (const [x, z, r, h, w] of [
      [-449.3, 136.7, 0.66, 1.45, '#a8552f'],
      [-451.1, 137.1, 0.56, 1.15, '#3c4247'],
    ]) {
      D.tabung(x, z, r, 10.45, 10.62 + h, w, { n: 12, tutup: false });
      D.tabung(x, z, r * 1.05, 10.62 + h * 0.45, 10.7 + h * 0.45, w, { n: 12, tutup: false });
      D.tabung(x, z, r, 10.62 + h, 10.74 + h, w, { n: 12, r1: r * 0.72 });
      D.tabung(x, z, r * 0.3, 10.74 + h, 10.8 + h, w, { n: 8 });
    } // tandon berusuk dan bertutup
    for (const [x, z, w, d, h, c] of [
      [-453.2, 137.2, 1.5, 0.5, 0.22, '#7a6248'],
      [-457.4, 134.6, 0.9, 0.7, 0.28, '#8a867c'],
    ])
      D.kotak(x, z, w, d, 10.45, 10.45 + h, undi(x), c); // sisa bahan di dak
    D.balok([-458, 10.62, 133.6], [-448, 10.62, 133.4], 0.1, '#8d918f');
    D.balok([-454.2, 10.62, 130.8], [-454.4, 10.62, 138], 0.08, '#8d918f');
    D.balok([-449.3, 10.7, 136], [-449.3, 10.7, 133.4], 0.08, '#8d918f');
    D.kotak(-456.3, 136.4, 2.2, 1.9, 10.45, 12.2, 0, '#a59f92');
    D.kotak(-456.3, 135.4, 0.8, 0.06, 10.5, 12.05, 0, '#4a3a33');
  }
  // teras penghubung dan gudang kecil di belakang asrama putri
  await K.jeda();
  for (const [x, z] of PUTRI) {
    await K.jeda();
    D.dinding(D.sudut(x, z - 29.5, 11, 6), 0, 2.8, '#6b6862');
    D.limas(D.sudut(x, z - 29.5, 11, 6), 2.8, 0.9, '#4a4644', { b: 'seng', lebih: 0.4 });
  }
  // selasar: atap seng putih di tiang besi, melebar di dua tempat tunggu
  await K.jeda();
  for (const q of SELASAR)
    for (let i = 0; i < q.length - 1; i++) {
      await K.jeda();
      const [A, B] = [q[i], q[i + 1]],
        L = Math.hypot(B[0] - A[0], B[1] - A[1]),
        r = Math.atan2(B[1] - A[1], B[0] - A[0]),
        n = Math.max(1, Math.round(L / 6));
      D.kotak((A[0] + B[0]) / 2, (A[1] + B[1]) / 2, L + 0.6, 3, 2.75, 2.92, r, '#cfcdc6', { b: 'seng', bawah: true });
      for (let k = 0; k <= n; k++)
        for (const e of [-1.1, 1.1])
          D.kotak(
            A[0] + ((B[0] - A[0]) * k) / n - Math.sin(r) * e,
            A[1] + ((B[1] - A[1]) * k) / n + Math.cos(r) * e,
            0.1,
            0.1,
            0,
            2.75,
            r,
            '#8d9092',
            { atap: false },
          );
      const c = Math.cos(r),
        s = Math.sin(r),
        t = (k, e) => [A[0] + ((B[0] - A[0]) * k) / n - s * e, A[1] + ((B[1] - A[1]) * k) / n + c * e];
      for (const e of [-1.1, 1.1])
        D.balok([t(0, e)[0], 2.69, t(0, e)[1]], [t(n, e)[0], 2.69, t(n, e)[1]], 0.07, '#7d8183', { h: 0.13 });
      for (const e of [-1.53, 1.53])
        D.balok([t(0, e)[0], 2.83, t(0, e)[1]], [t(n, e)[0], 2.83, t(n, e)[1]], 0.06, '#9aa0a2', { h: 0.2 });
      for (let k = 0; k <= n; k++) {
        D.balok([t(k, -1.4)[0], 2.7, t(k, -1.4)[1]], [t(k, 1.4)[0], 2.7, t(k, 1.4)[1]], 0.07, '#7d8183', { h: 0.11 });
        for (const e of [-1.1, 1.1]) D.kotak(...t(k, e), 0.26, 0.26, 0, 0.22, r, '#a9a69d');
        if (k < n && k % 2 && !K.hp) D.kotak(...t(k + 0.5, 0), 1.1, 0.12, 2.66, 2.72, r, '#e9e7dc', { bawah: true });
      }
    }
  await K.jeda();
  for (const [x, z, w, r] of [
    [-393.4, 70.4, 17, -0.42],
    [-461, 74.4, 22, 0],
  ]) {
    await K.jeda();
    const p = D.sudut(x, z, w, 7.6, r);
    D.limas(p, 3.1, 0.9, '#dcdbd6', { b: 'seng', lebih: 0.3 });
    for (const s of D.geser(p, -0.4)) D.tabung(...s, 0.09, 0, 3.1, '#8d9092', { n: 6, tutup: false });
  }
  // jembatan kecil dan saung di kolam, tepi kolam dari batu
  await K.jeda();
  D.kotak(-317.5, 206, 1.6, 12, 0.1, 0.3, 0, '#b8b4a8');
  D.limas(D.sudut(-317.5, 211.6, 4, 4), 2.4, 1.2, '#8a5a40', { lebih: 0.4 });
  D.kotak(-317.5, 211.6, 4, 4, 0.05, 0.32, 0, '#8c6a4c');
  for (const s of D.sudut(-317.5, 211.6, 3.4, 3.4)) D.kotak(...s, 0.14, 0.14, 0, 2.4, 0, '#6b4a34', { atap: false });
  // kolam pertama dibelah jalan ke rektorat: bibirnya berhenti di jalan, dan jalannya diberi tepi beton di atas air
  await K.jeda();
  if (!K.hp) {
    const S = [
        [-462, 204],
        [-452, 192],
        [-446, 180],
        [-434, 174],
        [-410, 172],
      ],
      P = AIR[0],
      ruas = (A, B, boleh) => {
        const L = Math.hypot(B[0] - A[0], B[1] - A[1]),
          n = Math.ceil(L / 0.25),
          f = i => [A[0] + ((B[0] - A[0]) * i) / n, A[1] + ((B[1] - A[1]) * i) / n],
          r = Math.atan2(B[1] - A[1], B[0] - A[0]);
        let m = -1;
        for (let i = 0; i <= n + 1; i++) {
          const ya = i <= n && boleh(...f(i));
          if (ya && m < 0) m = i;
          if (!ya && m >= 0) {
            if (i - 1 > m) {
              const a = f(m),
                b = f(i - 1),
                l = Math.hypot(b[0] - a[0], b[1] - a[1]);
              D.kotak((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, l + 0.3, 0.5, -0.5, 0.2, r, '#8f8b80');
              D.kotak((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, l + 0.34, 0.6, 0.2, 0.27, r, '#a39f94');
            }
            m = -1;
          }
        }
      };
    P.forEach((a, i) => ruas(a, P[(i + 1) % P.length], (x, z) => K.keGaris(S, x, z) > 2.75));
    for (const e of [-1, 1]) {
      const Q = S.map((c, i) => {
        const a = S[Math.max(0, i - 1)],
          b = S[Math.min(S.length - 1, i + 1)],
          l = Math.hypot(b[0] - a[0], b[1] - a[1]);
        return [c[0] - ((b[1] - a[1]) / l) * 2.85 * e, c[1] + ((b[0] - a[0]) / l) * 2.85 * e];
      });
      for (let i = 0; i < Q.length - 1; i++) ruas(Q[i], Q[i + 1], (x, z) => K.dalam(P, x, z));
    }
  }
  if (!K.hp)
    for (const p of [...AIR.slice(1), EMPANG]) {
      const q = D.geser(p, 0.42);
      D.bibir(q, -0.5, 0.2, 0.72, '#8f8b80');
      D.bibir(D.geser(p, 0.46), 0.2, 0.27, 0.8, '#a39f94');
    }
  else
    for (const p of [...AIR, EMPANG])
      p.forEach((A, i) => {
        const B = p[(i + 1) % p.length],
          L = Math.hypot(B[0] - A[0], B[1] - A[1]);
        D.kotak(
          (A[0] + B[0]) / 2,
          (A[1] + B[1]) / 2,
          L + 0.5,
          0.6,
          -0.5,
          0.22,
          Math.atan2(B[1] - A[1], B[0] - A[0]),
          '#a5a196',
        );
      });
  {
    const A = rinci(D, K),
      hindar = (x, z) => [...AIR, EMPANG, GELANGGANG, GELANGGANG2, GEDUNGL].some(q => K.dalam(q, x, z));
    A.sepanjang(...JALAN.putri, { hindar });
    A.sepanjang(...JALAN.gku, { hindar });
  }
  return asramaKecil(D, K, 'aula');
}

async function pohon(K, tanam) {
  const { R, tebar, keGaris, dalam } = K,
    gd = [
      kot(-415, 86, -341, 164),
      kot(-284, -10, -210, 41),
      kot(-474, 92, -433, 157),
      kot(-352, 158, -335, 181),
      BETON,
    ],
    jl = [JALAN.putri, JALAN.gku, JALAN.kolam];
  await K.jeda();
  const no = (x, z) =>
    diJalan(x, z, 1.4) ||
    (x < -440 &&
      z > 160 &&
      (Math.hypot((x + 493) / 37, (z - 216) / 28) < 1 ||
        Math.hypot((x + 493) / 26, (z - 236) / 30) < 1 ||
        keGaris(
          [
            [-462, 204],
            [-452, 192],
            [-446, 180],
            [-434, 174],
          ],
          x,
          z,
        ) < 4.5)) ||
    gd.some(q => dalam(q, x, z)) ||
    jl.some(([q, w]) => keGaris(q, x, z) < w / 2 + 1.6) ||
    SELASAR.some(q => keGaris(q, x, z) < 2.8) ||
    LORONG.some(([X, w, a, b]) => Math.abs(x - X) < w / 2 + 0.1 && z > a - 4 && z < b + 2) ||
    LINTAS.some(([a, b, Z, w]) => Math.abs(z - Z) < w / 2 + 0.1 && x > a - 2 && x < b + 2) ||
    [...AIR, EMPANG].some(q => dalam(q, x, z) || keGaris([...q, q[0]], x, z) < 2) ||
    (Math.abs(x + 420) < 4 && z > 84 && z < 174) ||
    PUTRI.some(([X, Z]) => Math.abs(x - X) < 14.5 && Math.abs(z - Z) < 27) ||
    Math.abs(z + 13.5) < 2.4 ||
    (Math.abs(x + 391) < 14 && Math.abs(z - 71) < 7) ||
    (Math.abs(x + 461) < 14 && Math.abs(z - 74) < 7);
  await K.jeda();
  const hijau = (a, b, m = 1) => {
      const k = R(a, b);
      return [k * R(0.92, 1.18) * m, k, k * R(0.72, 0.95)];
    },
    W = (L, a, b, c, d) => L.map(([x, z]) => [x, z, R(a, b), R(0, 6.28), hijau(c, d, R(0, 1) < 0.1 ? 1.35 : 1), 0]);
  await K.jeda();
  const parkir = await K.tebarAlon(kot(-334, 60, -207, 222), 6.2, no);
  await K.jeda();
  const barat = await K.tebarAlon(kot(-498, 158, -334, 238), 7.4, no);
  await K.jeda();
  barat.push(...(await K.tebarAlon(kot(-498, 92, -414, 158), 7.4, no)));
  await K.jeda();
  const halaman = [
      [-319, 0],
      [-363, 0],
      [-407, 0],
      [-449.5, 0],
    ]
      .flatMap(([x]) => {
        const L = [];
        for (let z = -6; z < 44; z += 7.4)
          for (const e of [-4.4, 4.4]) L.push([x + e + R(-0.6, 0.6), z + R(-0.8, 0.8)]);
        return L;
      })
      .filter(([x, z]) => !no(x, z)),
    taman = tebar(kot(-498, 58, -404, 72), 7, no);
  await K.jeda();
  return [
    tanam('peneduhgku', 'peneduhjauh', [...W(parkir, 0.8, 1.25, 0.2, 0.38), ...W(barat, 0.8, 1.3, 0.2, 0.36)]),
    tanam('pohongku', 'pohonhalaman', [...W(halaman, 0.7, 1.05, 0.32, 0.48), ...W(taman, 0.8, 1.2, 0.32, 0.48)]),
  ];
}
