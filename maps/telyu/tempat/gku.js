// Gedung Kuliah Umum, asrama putri, gelanggang olahraga, Gedung L, dan parkiran di bawah pohon.
// Letak dan ukuran dari foto satelit, bentuk dan warna dari rekaman drone 30 Juli dan 18 Agustus 2026.
// Gedung asramanya sendiri digambar tempat/tult/ bersama 12 gedung lain. Yang masih perkiraan: isi lantai dasar GKU
// (tertutup pohon di rekaman), letak tiap pohon dan motor, dan tinggi gelanggang.
import { pelengkap } from './pelengkap.js';
import { rinci, asramaKecil } from '../perkakas/rinci.js';
import { JALAN, JARINGAN } from './kampus.js';
import { jalanDaerah, diJalan, luarJalan, geserGaris } from '../perkakas/simpang.js';
import { PUTRI } from './asrama/index.js';
import { fasad } from '../perkakas/fasad.js';
import { susurPagar } from '../benda/tanaman/index.js';
import { G, gku } from './gku-badan.js';
import { luar, SELASAR, GELANGGANG, GELANGGANG2, GEDUNGL } from './gku-luar.js';
import { motorParkir, deretMotor } from '../benda/motor.js';
const kot = (a, b, c, d) => [
  [a, b],
  [c, b],
  [c, d],
  [a, d],
];
const AIR = [
    [
      [-453, 170],
      [-425, 170],
      [-425, 182],
      [-453, 182],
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
    [-308, 7.5, 58, 186],
    [-327.5, 7.5, 60, 186],
    [-286, 5.6, 57, 185],
  ],
  LINTAS = [
    [-272, -208, 88, 7],
    [-272, -208, 150, 6],
    [-330, -286, 74, 6],
    [-330, -262, 118, 5.5],
  ],
  BETON = [
    [-256, 181],
    [-241, 181],
    [-240, 205],
    [-248, 199],
    [-256, 193],
  ];

export async function bangun({ T, K, lantai, tanam, hp, jeda }) {
  const g = await lantai(tanah);
  await jeda();
  g.add(K.air(AIR, -0.02, '#243a33'), K.air([EMPANG], -0.02, '#6e6248'));
  g.add(...(await gku(T, K)).children);
  await jeda();
  g.add(...(await lain(T, K)).children);
  await jeda();
  K.benih(-2006352154); // undian motor dan pohon tidak ikut bergeser kalau isi gedung di atasnya berubah
  const m = [];
  for (const [x, w, a, b] of LORONG.slice(0, 8))
    for (const e of [-1, 1]) m.push([a + (x === -213 ? 18 : 6), b - 3, x + e * (w / 2 - 1.1), 0.52]);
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
  alas(kot(-453.4, 182.4, -424.6, 187.4));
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
  datar(4, 5, kot(-278, 52, -207, 230), 0.008, { sd: 42 });
  datar(4, 5, kot(-340, 58, -293, 183), 0.008, { sd: 42 });
  datar(0, 3, kot(-294, 58, -278, 180), 0.009);
  await jeda();
  for (const [x, w, a, b] of LORONG)
    garis(
      6,
      4,
      [
        [x, a - 3.5],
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
      [-213, 218],
    ],
    7.5,
    0.013,
  );
  // trotoar keliling GKU, halaman beton di kedua ujungnya, parkiran kecil di tengah putaran lobi; selebihnya rumput seperti di foto
  await jeda();
  datar(6, 4, kot(-420.4, G.z0 + 1, G.x0 - 3, 152.6), 0.012, { sd: 1 });
  datar(7, 3, kot(G.x0 - 3, G.z0 - 4.6, G.x1 + 3, G.z1 + 1.4), 0.016, { e: () => [3, 3], sd: 1 });
  for (const [a, b] of [
    [-414.5, -396],
    [-360, -342],
  ])
    datar(7, 3, kot(a, G.z1 + 1.4, b, 163.4), 0.015, { e: () => [3, 3], sd: 1 });
  for (const q of [kot(-414.8, 168, -399.6, 183.4), kot(-358.4, 166, -341.6, 180.4)]) datar(6, 4, q, 0.017, { sd: 1 });
  datar(0, 3, kot(-414, 82.6, -371.6, 91.6), 0.011);
  datar(0, 3, kot(-393, 169.8, -365.2, 187), 0.016);
  datar(4, 2, kot(-256, 45.6, -209, 48.6), 0.05, { sd: 52 });
  await jeda();
  for (const q of SELASAR) garis(8, 2, q, 2.6, 0.1, { sd: 2 });
  // median boulevard, trotoar batu di depan deretan toko
  await jeda();
  for (const q of luarJalan(kot(-256, 45.5, -209, 48.7), smooth, { tutup: true, sela: -0.4 }))
    kanstin(q, false, { sd: 33 });
  datar(
    8,
    2,
    [
      [-389, 82],
      [-391, 84.6],
      [-396, 85.6],
      [-418, 85.8],
      [-418.4, 82.6],
    ],
    0.05,
    { sd: 3 },
  );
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
        [s, x > -350 ? 47 : x > -390 ? 69 : 71],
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

async function lain(T, K) {
  const D = K.daerah('sekitargku');
  const A = rinci(D, K),
    F = fasad(T, D, K);
  await luar(T, K, D, F, A);
  // teras penghubung dan gudang kecil di belakang asrama putri
  await K.jeda();
  for (const [x, z] of PUTRI) {
    await K.jeda();
    D.dinding(D.sudut(x, z - 29.5, 11, 6), 0, 2.8, '#6b6862');
    D.limas(D.sudut(x, z - 29.5, 11, 6), 2.8, 0.9, '#4a4644', { b: 'seng', lebih: 0.4 });
  }
  // jembatan kecil dan saung di kolam, tepi kolam dari batu
  await K.jeda();
  D.kotak(-317.5, 206.6, 1.6, 10.8, 0.1, 0.3, 0, '#b8b4a8');
  D.limas(D.sudut(-317.5, 211.6, 4, 4), 2.4, 1.2, '#8a5a40', { lebih: 0.4 });
  D.kotak(-317.5, 211.6, 4, 4, 0.05, 0.32, 0, '#8c6a4c');
  for (const s of D.sudut(-317.5, 211.6, 3.4, 3.4)) D.kotak(...s, 0.14, 0.14, 0, 2.4, 0, '#6b4a34', { atap: false });
  // kolam pertama dibelah jalan ke rektorat: bibirnya berhenti di jalan, dan jalannya diberi tepi beton di atas air
  await K.jeda();
  if (!K.hp) {
    const S = [
        [-462, 204],
        [-455, 195],
        [-444, 189.6],
        [-430, 187.6],
        [-415.6, 187.3],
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
    const hindar = (x, z) =>
      [...AIR, EMPANG, GELANGGANG, GELANGGANG2, GEDUNGL, kot(-258, 44, -207, 50)].some(q => K.dalam(q, x, z));
    for (const n of ['putri', 'putribarat', 'samping']) A.sepanjang(...JALAN[n], { hindar });
    A.sepanjang(...JALAN.gku, { hindar });
  }
  await pelengkap(D, K, 'gku');
  const g = await asramaKecil(D, K, 'aula');
  return F.pasang(g) || g;
}

async function pohon(K, tanam) {
  const { R, tebar, keGaris, dalam } = K,
    gd = [
      kot(-415, 86, -341, 164),
      kot(-284, -10, -210, 41),
      kot(-474, 92, -433, 157),
      kot(-352, 158, -335, 181),
      kot(-412, 150, -345, 184),
      BETON,
    ],
    jl = [JALAN.putri, JALAN.gku, JALAN.kolam, JALAN.putribarat, JALAN.putritimur, JALAN.samping];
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
            [-455, 195],
            [-444, 189.6],
            [-430, 187.6],
            [-415.6, 187.3],
          ],
          x,
          z,
        ) < 4.5)) ||
    gd.some(q => dalam(q, x, z)) ||
    jl.some(([q, w]) => keGaris(q, x, z) < w / 2 + 1.6) ||
    SELASAR.slice(0, 5).some(q => keGaris(q, x, z) < 2.8) ||
    LORONG.some(([X, w, a, b]) => Math.abs(x - X) < w / 2 + 0.1 && z > a - 4 && z < b + 2) ||
    LINTAS.some(([a, b, Z, w]) => Math.abs(z - Z) < w / 2 + 0.1 && x > a - 2 && x < b + 2) ||
    [...AIR, EMPANG].some(q => dalam(q, x, z) || keGaris([...q, q[0]], x, z) < 2) ||
    (x > -274 && x < -204 && z > 36 && z < 55) ||
    dalam(kot(-419, 81, -389, 86.5), x, z) ||
    PUTRI.some(([X, Z]) => Math.abs(x - X) < 14.5 && Math.abs(z - Z) < 27) ||
    Math.abs(z + 13.5) < 2.4 ||
    (Math.abs(x + 396) < 14 && Math.abs(z - 69) < 7) ||
    (Math.abs(x + 461) < 14 && Math.abs(z - 72.5) < 7);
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
  // parkir hutan (foto 440 sampai 460): trembesi berbaris di jalur tanam di antara deret parkir, tajuknya bertaut di atas mobil; di mulut
  // selatannya pohon tinggi yang gelap
  await K.jeda();
  const lamaParkir = W(parkir, 0.75, 1.05, 0.18, 0.3),
    benihLama = K.benih(550417),
    baris = (x, a, b, j, g = 0.5) => {
      const L = [];
      for (let z = a; z < b; z += j) {
        const p = [x + R(-g, g), z + R(-1, 1)];
        if (
          !diJalan(...p, 1.4) &&
          !LINTAS.some(([u, v, Z, w]) => Math.abs(p[1] - Z) < w / 2 + 0.5 && p[0] > u - 2 && p[0] < v + 2) &&
          !gd.some(q => dalam(q, ...p)) &&
          ![...AIR, EMPANG].some(q => dalam(q, ...p) || keGaris([...q, q[0]], ...p) < 1.5)
        )
          L.push(p);
      }
      return L;
    };
  const trembesi = [
      ...baris(-294.8, 62, 182, 10.6),
      ...baris(-317.8, 66, 184, 10.8),
      ...baris(-338, 62, 156, 11),
      ...baris(-278.7, 60, 180, 10.8, 0.15),
      ...baris(-255.6, 60, 178, 11),
      ...baris(-238, 58, 206, 11),
      ...baris(-221, 60, 206, 11),
    ],
    selip = [...baris(-295.2, 67.3, 182, 10.6), ...baris(-278.8, 65.5, 178, 10.8, 0.1)];
  const mulut = [],
    as = JALAN.gku[0];
  for (const [e, j] of [
    [-4.8, 5.6],
    [5, 5.6],
    [-9.5, 6.5],
    [10, 6.5],
  ]) {
    let sisa = 3;
    for (let i = 0; i < 8; i++) {
      const [a, b] = [as[i], as[i + 1]],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]),
        n = [(-(b[1] - a[1]) / l) * e, ((b[0] - a[0]) / l) * e];
      for (; sisa < l; sisa += j) {
        const x = a[0] + ((b[0] - a[0]) * sisa) / l + n[0] + R(-0.4, 0.4),
          z = a[1] + ((b[1] - a[1]) * sisa) / l + n[1] + R(-0.4, 0.4);
        if (!no(x, z) && x < -207) mulut.push([x, z]);
      }
      sisa -= l;
    }
  }
  const belukar = [...mulut, ...lamaParkir.filter(p => p[1] > 184)]
    .map(([x, z]) => [x + R(-3, 3), z + R(-3, 3)])
    .filter(([x, z]) => !no(x, z) && !diJalan(x, z, 3));
  const hutan = [
    await tanam('perdubelukargku', 'belukar', W(belukar, 0.7, 1.15, 0.22, 0.34)),
    await tanam('trembesigku', 'trembesi', [
      ...W(trembesi, 0.95, 1.2, 0.24, 0.36),
      ...W(
        [
          [-236, 47.1],
          [-219, 47.1],
        ],
        0.95,
        1.05,
        0.18,
        0.24,
      ),
    ]),
    await tanam('peneduhtinggigku', 'peneduhtinggi', [
      ...lamaParkir.filter(p => p[1] > 184),
      ...W(mulut, 0.75, 1.05, 0.15, 0.24),
      ...W(selip, 0.5, 0.72, 0.26, 0.4),
    ]),
  ];
  // halaman GKU: pagar tanaman rendah di belakang kanstin putaran lobi, dua deret palem, dadap kuning di pulau rumput, dan pohon halaman kecil di sudutnya
  await K.jeda();
  {
    const lobi = JARINGAN.find(r => r.nama === 'lobi').titik,
      ruko = JARINGAN.find(r => r.nama === 'ruko').titik,
      X = [
        kot(-415, 95, -341, 156.8),
        kot(-386.8, 150, -371.2, 161.2),
        kot(-415.5, 167.5, -399, 184),
        kot(-359, 165.5, -341, 181),
        kot(-393.5, 169, -364.5, 188),
      ],
      hindar = (x, z) => diJalan(x, z, 0.35) || X.some(q => dalam(q, x, z)) || z > 186,
      pagar = [];
    for (const e of [-3.75, 3.75])
      pagar.push(...susurPagar(geserGaris(lobi, e), { tinggi: 0.6, tebal: 0.7, warna: [0.3, 0.33, 0.26], hindar }));
    for (const q of [
      [
        [-372.6, 92.2],
        [-376.4, 92.2],
      ],
      [
        [-380, 92.2],
        [-385.6, 92.2],
      ],
      [
        [-400.6, 91.6],
        [-412, 91.6],
      ],
      [
        [-341.4, 98],
        [-341.4, 163],
      ],
      [
        [-414.6, 165.4],
        [-400, 165.4],
      ],
    ])
      pagar.push(
        ...susurPagar(q, { tinggi: q[0][0] === -341.4 ? 1.3 : 0.7, tebal: 0.7, hindar: (x, z) => diJalan(x, z, 0.35) }),
      );
    hutan.push(await tanam('perdupagargku', 'pagartanaman', pagar));
    // kebun rapat di antara jalan samping dan Gedung L, dan dinding daun gelap di batas parkiran
    const rapat = [],
      semak = [],
      boleh = (x, z, j) =>
        !diJalan(x, z, j) && !SELASAR.some(q => keGaris(q, x, z) < 1.9) && !dalam(kot(-446, 90, -437, 96), x, z);
    for (let z = 87; z < 168; z += 6.2)
      for (const x of [-428.6, -433.8]) {
        const p = [x + R(-0.7, 0.7), z + R(-1, 1)];
        if (boleh(...p, 1.4)) rapat.push(p);
      }
    for (let z = 101; z < 156; z += 11) rapat.push([-338.4 + R(-0.4, 0.4), z]);
    for (let z = 160; z < 186; z += 5.6) rapat.push([-339 + R(-0.5, 0.5), z]);
    // pohon tinggi di sela asrama putri di belakang selasar, di taman pancuran, dan di depan gelanggang
    for (const q of [
      [-289.5, 38],
      [-296, 41],
      [-337.5, 41.5],
      [-344.5, 38],
      [-341, 30],
      [-381.5, 58],
      [-388.5, 52],
      [-385, 43],
      [-434, 89.5],
      [-440, 91.6],
      [-447, 90.4],
      [-453, 91.8],
      [-425, 60],
      [-431.5, 55],
      [-428, 45],
      [-469, 62],
      [-474, 54],
      [-369.4, 58.4],
      [-359.6, 56.2],
      [-372, 64.4],
      [-211.6, 35.9],
      [-223.4, 36.4],
      [-246.6, 36.2],
      [-270.4, 36],
      [-210.8, 27],
      [-211, 19.4],
      [-210.6, 12],
      [-364.4, 84.4],
      [-358, 80.6],
      [-350.6, 83.4],
      [-352, 92.4],
      [-344.6, 80.4],
    ])
      if (boleh(...q, 0.7)) rapat.push(q);
    for (const [x, a, b] of [
      [-431.4, 88, 168],
      [-338.6, 96, 186],
      [-211, 9, 30],
    ])
      for (let z = a; z < b; z += 3.8) {
        const p = [x + R(-0.5, 0.5), z + R(-0.6, 0.6)];
        if (boleh(...p, 2.4)) semak.push(p);
      }
    hutan.push(
      await tanam('peneduhrapatgku', 'peneduhtinggi', W(rapat, 0.8, 1.05, 0.14, 0.24)),
      await tanam('perdurapatgku', 'belukar', W(semak, 0.7, 1.05, 0.15, 0.25)),
    );
    const batang = L => L.filter(([x, z]) => !diJalan(x, z, 0.9));
    hutan.push(
      await tanam(
        'palemgku',
        'palemraja',
        batang([
          [-372.4, 91.4],
          [-376.6, 91.4],
          [-380.4, 91.4],
          [-385.2, 91.4],
          [-402.2, 91.3],
          [-409.8, 91.3],
          [-414.6, 91.6],
          [-401.2, 165.8],
          [-397.8, 158.6],
          [-363.6, 158.2],
          [-356.4, 164.8],
          [-386.4, 166.8],
          [-371.8, 166.8],
        ]).map(([x, z]) => [x, z, R(0.85, 1.1), R(0, 6.28), [0.6, 0.68, 0.5], 0]),
      ),
    );
    hutan.push(
      await tanam(
        'pohondadapgku',
        'dadapkuning',
        batang([
          [-382.6, 164.6],
          [-376, 165],
          [-340.6, 183.6],
        ]).map(([x, z]) => [x, z, R(0.75, 0.95), R(0, 6.28), [0.62, 0.6, 0.55], 0]),
      ),
      await tanam(
        'pohonhiasgku',
        'pohonhalaman',
        W(
          batang([
            [-404.4, 165.6],
            [-408.6, 164.8],
            [-413, 166.4],
            [-398.8, 168.2],
            [-353.6, 163.8],
            [-347.4, 164],
            [-343.4, 90],
            [-347.6, 87.6],
            [-366.6, 87.6],
            [-370.4, 84.6],
          ]),
          0.55,
          0.85,
          0.3,
          0.44,
        ),
      ),
    );
  }
  // semak rendah paling akhir: di HP jumlahnya lebih sedikit, dan letak yang di atasnya harus sama di semua mutu
  const tutup = [];
  for (let x = -254.5; x < -210; x += K.ringkas ? 2.6 : 1.5)
    for (const e of K.ringkas ? [0] : [-0.7, 0.7]) tutup.push([x + R(-0.3, 0.3), 47.1 + e + R(-0.2, 0.2)]);
  for (const [x, a, b] of [
    [-295.6, 60, 180],
    [-279.2, 60, 178],
  ])
    for (let z = a; z < b; z += K.ringkas ? 6 : 3)
      if (!diJalan(x, z, 1) && !LINTAS.some(([, , Z, w]) => Math.abs(z - Z) < w / 2 + 1))
        tutup.push([x + R(-0.5, 0.5), z + R(-1, 1)]);
  hutan.push(
    await tanam(
      'semakgku',
      'semakrendah',
      tutup.map(([x, z]) => {
        const k = R(0.45, 0.75);
        return [x, z, R(1, 1.6), R(0, 6.28), [k * R(0.7, 0.9), k * 1.05, k * 0.75], 0];
      }),
    ),
  );
  K.benih(benihLama);
  await K.jeda();
  return [
    ...hutan,
    await tanam(
      'trembesihalamangku',
      'trembesi',
      W(
        [
          [-341, 36],
          [-385, 48],
          [-428, 50],
          [-371.6, 61.6],
          [-293, 34],
          [-354.6, 53.4],
        ],
        0.8,
        1,
        0.2,
        0.3,
      ),
    ),
    await tanam('peneduhgku', 'peneduhjauh', [
      ...W(
        barat.filter(([x, z]) => !(x > -421 && z > 90 && z < 157) && keGaris(SELASAR[5], x, z) > 2),
        0.8,
        1.3,
        0.2,
        0.36,
      ),
      [-255, 47.1, 1.12, 1.3, [0.15, 0.16, 0.12], 0],
    ]),
    await tanam('pohongku', 'pohonhalaman', [
      ...W(
        [-393, -401, -409, -416].map(x => [x, 83.9]),
        0.6,
        0.8,
        0.32,
        0.46,
      ),
      ...W(halaman, 0.7, 1.05, 0.32, 0.48),
      ...W(taman, 0.8, 1.2, 0.32, 0.48),
    ]),
  ];
}
