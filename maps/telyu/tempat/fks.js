// Fakultas Komunikasi dan Ilmu Sosial: satu kompleks yang menyambung, dari muka berkanopi di utara (menempel ke gedung ekonomi blok C) sampai
// sayap "Creating the Future" di tepi parkiran. Tapaknya dari OpenStreetMap (© kontributor OpenStreetMap, ODbL), bentuk dan warnanya dari foto 360
// dari atap mobil (30 Desember 2026) dan rekaman drone. Dipanggil selatan.js. Yang masih perkiraan: sisi belakang dan bentuk atap di tengah.
import { fasad, undi } from '../perkakas/fasad.js';
import { atapLengkung } from '../perkakas/gedung.js';
import { motorParkir } from '../benda/motor.js';
const PI = Math.PI,
  TL = 3.8,
  H = 4 * TL,
  KREM = [0.82, 0.78, 0.68],
  SIRIP = '#96483f',
  ABU = '#7f8489',
  BATU = '#5b5753',
  BIRU = '#2a5c96';
// koordinat muka utara: u sepanjang muka (0 = ujung utara, 37,2 = ujung selatan), d = jarak keluar dari muka ke arah jalan
const Q = (u, d) => [-241.3 - 0.586 * u - 0.81 * d, 399.5 + 0.81 * u - 0.586 * d],
  UM = 37.2;
// badan: muka utara, penghubung, sayap B, sayap selatan (sisi 0 = ujung barat, 1 = muka halaman, 4 = ujung timur laut, 5 = muka parkiran)
const S4 = [-260.4, 443.6],
  SB = [-284.5, 477],
  SELATAN = [
    [-312.5, 484.6],
    [-299.3, 466.2],
    [-258.3, 496.2],
    [-260.8, 499.6],
    [-250.9, 506.9],
    [-261.7, 521.8],
  ];
const HUBUNG = [
  [-232.6, 405.9],
  [-229.5, 401.7],
  [-226.6, 403.9],
  [-223.2, 399.3],
  [-199.8, 416.4],
  [-206.9, 426.3],
  [-229.1, 456.9],
  [-232.5, 461.7],
  [-235, 459.9],
  [-256.9, 446.2],
  [-254.4, 442.8],
  [-257.6, 440.4],
  [-254.5, 436.1],
];
const SAYAPB = [S4, SB, [-268.3, 488.7], [-244.2, 455.3]],
  BELAKANGB = [
    [-268.3, 488.7],
    [-250.5, 499.5],
    [-229.9, 471],
    [-238.5, 464.7],
    [-235, 459.9],
    [-244.2, 455.3],
  ],
  UKM = [
    [-222.6, 461.7],
    [-229.1, 456.9],
    [-206.9, 426.3],
    [-200.5, 431],
  ];
export const BADAN = [[Q(0, 0), Q(UM, 0), Q(UM, -10.7), Q(0, -10.7)], HUBUNG, SAYAPB, BELAKANGB, SELATAN, UKM];
// tepi barat halaman: kerb di kaki kebun, lidah pohon di utara petak parkir, teluk parkir, lalu pulau pohon dekat mulut jalan
const TEPI = [
  [0, 11],
  [5, 12.6],
  [10, 15.2],
  [16, 17.4],
  [24, 17.6],
  [31, 15.5],
  [38, 12.5],
  [44, 11],
  [48.8, 9.2],
  [50.6, 7.6],
  [50.8, 3.6],
  [51.4, 2],
  [52.4, 1.6],
  [53.4, 2.3],
  [54, 7.2],
  [56, 8],
  [62, 8],
  [67.5, 7.6],
  [69.2, 6],
  [69.8, 2.8],
  [71.8, 1.2],
  [75.6, 1.3],
  [78.2, 3.2],
  [78.9, 8],
  [80.4, 13],
].map(q => Q(...q));
export const HALAMAN = [
  ...TEPI,
  ...[
    [81.5, 16],
    [90, 16],
    [88, 8],
    [88, -10.4],
    [46.7, -10.4],
    [46.7, -14.6],
    [37, -14.6],
    [36, -1],
    [1, -1],
    [0, -14.4],
    [-8, -13],
    [-8, 8.5],
  ].map(q => Q(...q)),
];
const muka = F => ({ depan: F.depan(Q(0, 0), Q(UM, 0)), b: F.depan(S4, SB) });
const PULAU = [
    [69.3, 7.8],
    [69.5, 5],
    [70.1, 3],
    [71.9, 1.5],
    [75.4, 1.6],
    [77.9, 3.4],
    [78.6, 7.8],
  ].map(q => Q(...q)),
  LIDAH = [
    [50.8, 8.4],
    [51.1, 3.7],
    [51.6, 2.3],
    [52.4, 1.9],
    [53.1, 2.5],
    [53.7, 8],
  ].map(q => Q(...q));
// bak batu dan bak rendah di muka utara, dibuat di sisi selatan lalu dicerminkan ke utara
const cermin = L => L.map(([u, d]) => [UM - u, d]),
  BAKBATU = [
    [
      [23.4, 2.4],
      [23.2, 4.3],
      [25.6, 4.4],
      [28, 3.9],
      [29.4, 3],
      [29.4, 0.4],
      [26, 1.3],
    ],
    [
      [31.6, 2],
      [31.6, 3.4],
      [35, 3.4],
      [39, 2.7],
      [39.3, 1.6],
    ],
  ],
  BAKPUTIH = [
    [30.8, 0.1],
    [30.8, 1.1],
    [36.6, 1.1],
    [36.6, 0.1],
  ];
// taman berkerb di kaki sayap B dan sayap selatan: [sisi, dari, sampai, lebar]
const B = (u, d) => [S4[0] - 0.585 * u - 0.811 * d, S4[1] + 0.811 * u - 0.585 * d],
  S = (u, d) => [-299.3 + 0.807 * u + 0.591 * d, 466.2 + 0.591 * u - 0.807 * d],
  W = (u, d) => [-299.3 - 0.583 * u - 0.812 * d, 466.2 + 0.812 * u - 0.583 * d];
const TAMAN = [
  [
    [0.3, 0.1],
    [0.3, 2],
    [1, 2.4],
    [23.6, 2.4],
    [24, 1.8],
    [24, 0.1],
  ].map(q => B(...q)),
  [
    [36.2, 0.1],
    [36.2, 1.9],
    [38.6, 2.2],
    [40, 4.6],
    [41, 4.6],
    [41, 0.1],
  ].map(q => B(...q)),
  [S(15, 0.1), S(15, 2.4), S(0.5, 2.4), W(-2.2, 1.4), W(-1.4, 2.6), W(3, 2.8), W(3.2, 0.1), S(0, 0.1)],
  [
    W(13.6, 0.1),
    W(13.6, 2.3),
    W(14.4, 2.9),
    W(21.6, 3.2),
    [-316, 483.5],
    [-316.7, 484.8],
    [-316.7, 485.9],
    [-315.9, 487],
    W(22.6, -0.1),
  ],
];

export function tanahFKS({ datar, garis, kanstin }) {
  datar(0, 2, HALAMAN, 0.033);
  datar(
    0,
    4,
    [
      [-299.3, 466.2],
      [-299, 461],
      [-306, 466.6],
      [-311.5, 472],
      [-316.8, 478.6],
      [-319.5, 484.1],
      [-312.5, 484.6],
    ],
    0.0184,
  );
  kanstin(TEPI, false, { sisi: luas(TEPI), sd: 21 });
  for (const p of [PULAU, LIDAH]) datar(4, 2, p, 0.05, { sd: 41 });
  for (const p of TAMAN) {
    datar(5, 2, p, 0.07, { sd: 16 });
    if (p !== TAMAN[3]) kanstin(p, true, { sd: 22 });
  }
  {
    const p = TAMAN[3];
    kanstin(p.slice(0, -1), false, {
      sisi:
        p.reduce((n, a, i) => {
          const b = p[(i + 1) % p.length];
          return n + a[0] * b[1] - b[0] * a[1];
        }, 0) > 0
          ? -1
          : 1,
      sd: 22,
    });
  } // sudut barat daya: kerbnya membulat lalu menyambung ke parkiran (foto 567)
  datar(
    4,
    3,
    [
      [-312.5, 484.6],
      [-261.7, 521.8],
      [-264, 526],
      [-270.7, 523.3],
      [-315.9, 487],
    ],
    0.03,
    { sd: 40 },
  );
  {
    const p = [
      [-324.4, 480.7],
      [-324.9, 482.5],
      [-324.6, 484.7],
      [-323.6, 486.3],
      [-322.2, 487.3],
    ];
    datar(0, 4, [[-318, 482], ...p, [-318.5, 485]], 0.0186);
    kanstin(p, false, { sisi: 1, sd: 23 });
  } // mulut jalan samping ke parkiran melebar tanpa sela (foto 547)
  datar(
    0,
    1,
    [
      [-316.6, 472],
      [-320.4, 477.3],
      [-322.5, 475.8],
      [-318.7, 470.6],
    ],
    0.055,
  ); // alas conblock di bawah naungan motor (foto 570)
  datar(
    0,
    4,
    [
      [-272.2, 525.2],
      [-265.4, 521],
      [-257.6, 523.6],
      [-262, 531],
    ],
    0.0188,
  ); // bukaan ke jalan belakang, ditutup pembatas jingga (foto 556 dan 559)
}
const luas = p => {
  const [a, b] = [p[4], p[5]],
    n = [-(b[1] - a[1]), b[0] - a[0]];
  return n[0] * 0.81 + n[1] * 0.586 > 0 ? 1 : -1;
}; // sisi kerb yang menghadap halaman

// dinding krem: lantai dasar berkolom abu dengan jendela lebar bertritis, lantai atas jendela empat daun di belakang pagar kisi merah cokelat (tempat AC)
function krem(D, F, f, L, { a = 0, z = f.L, dasar = true, w = 5.4, sampaiDasar = z } = {}) {
  const hp = F.hp,
    n = Math.max(1, Math.round((z - a) / w)),
    l = (z - a) / n;
  for (let i = 0; i < n; i++) {
    const u = a + l * i,
      c = u + l / 2,
      m = Math.min(1.75, l / 2 - 0.5);
    if (dasar && u < sampaiDasar - 1) {
      f.kotak(u + 0.02, u + 0.5, 0, TL - 0.1, 0.28, ABU);
      F.jendela(f, c - m, c + m, 1, 2.5, { bagi: 3, sela: 0.14, kusen: '#dcd8cc', kaca: '#1b2124', tirai: 0.1 });
      f.kotak(c - m - 0.3, c + m + 0.3, 2.62, 2.76, 0.55, '#8c9095');
    }
    for (let j = dasar ? 1 : 0; j < L; j++) {
      const y = j * TL;
      F.jendela(f, c - m, c + m, y + 1, y + 2.75, {
        bagi: 4,
        sela: 0.1,
        kusen: '#d5d2c8',
        kaca: '#1d2427',
        tirai: 0.2,
      });
      f.kotak(c - m - 0.2, c + m + 0.2, y + 0.02, y + 0.26, 0.85, '#8c9095');
      f.kotak(c - m - 0.25, c + m + 0.25, y + 2.85, y + 2.98, 0.6, '#8c9095');
      if (hp) f.kotak(c - m - 0.15, c + m + 0.15, y + 0.26, y + 0.95, 0.78, SIRIP);
      else {
        for (let v = 0.36; v < 1; v += 0.2)
          f.kotak(c - m - 0.15, c + m + 0.15, y + v, y + v + 0.07, 0.05, SIRIP, { mulai: 0.74 });
        for (let k = 0; k <= 4; k++) {
          const q = c - m - 0.1 + ((2 * m + 0.2) * k) / 4;
          f.kotak(q - 0.035, q + 0.035, y + 0.26, y + 1.02, 0.06, SIRIP, { mulai: 0.74 });
        }
        if (undi(u, y, f.L) < 0.6) F.ac(f, c - m * 0.4, y + 0.3, { maju: 0.2 });
      }
    }
  }
  if (dasar) f.kotak(a, sampaiDasar, TL - 0.2, TL + 0.12, 0.5, ABU);
}
// jendela pita di lantai teratas, di atas lis merah
function pita(f, F, a, z, y) {
  for (let u = a; u < z - 1; u += 1.25)
    f(u, u + 1.08, y + 0.7, y + 3, '#20262a', { b: 'kaca', k: 0.8 + 0.4 * undi(u, y) });
}

export async function bangunFKS(K, T) {
  const D = K.daerah('gedungfks'),
    F = fasad(T, D, K),
    { C, ringkas: hp } = K,
    MERAH = F.cat('#b5281f'),
    LIS = F.cat('#b03a36'),
    MP = F.cat('#c3261f');
  F.hp = hp;
  const { depan: f, b: g } = muka(F);
  const balik = m => {
    const L = m.L,
      o = (a, b, ...r) => m(L - b, L - a, ...r);
    o.kotak = (a, b, ...r) => m.kotak(L - b, L - a, ...r);
    o.L = L;
    o.N = m.N;
    o.titik = (u, d) => m.titik(L - u, d);
    return o;
  };

  // ---------- muka utara: dua menara krem mengapit gentong merah, simetris terhadap pintu
  const TM = 19.4,
    HT = 13.4,
    bodi = [
      [6.2, -2],
      [31, -2],
      [31, -10.7],
      [6.2, -10.7],
    ].map(q => Q(...q));
  D.dinding(bodi, 4.1, HT, KREM, { kaki: 1 });
  D.plat(bodi, HT, '#b9ad9c');
  D.plat(bodi, 4.1, '#d8d6cf', { turun: true });
  for (const s of [0, 1]) {
    await K.jeda();
    const X = s ? L => L.map(q => Q(...q)) : L => cermin(L).map(q => Q(...q)),
      X1 = (u, d) => X([[u, d]])[0],
      kiriKanan = (a, b) => (s ? F.depan(X1(...a), X1(...b)) : balik(F.depan(X1(...b), X1(...a))));
    // menara krem: jendela tinggi berbingkai merah, sudut dalamnya membulat
    const M = X([
      [UM, 0],
      [32.3, 0],
      [31.5, -0.25],
      [31, -0.8],
      [30.8, -1.6],
      [30.8, -10.7],
      [UM, -10.7],
    ]);
    D.dinding(M, 0, TM, KREM);
    D.plat(M, TM, '#b9ad9c');
    D.bibir(M, TM, TM + 0.5, 0.25, KREM);
    const m = kiriKanan([30.8, 0], [UM, 0]),
      a = 1.9,
      z = 3.7;
    m.kotak(a - 0.3, z + 0.3, 0, 1.5, 0.3, MERAH);
    F.jendela(m, a, z, 1.6, TM - 0.5, {
      bagi: 1,
      baris: Array(14).fill(1),
      kusen: '#33383a',
      sela: 0.07,
      lebar: 0,
      kaca: '#2b3235',
      tirai: 0,
    });
    for (const u of [a - 0.3, z]) m.kotak(u, u + 0.3, 1.5, TM, 0.36, MERAH);
    m.kotak(a - 0.3, z + 0.3, TM - 0.4, TM + 0.5, 0.4, MERAH);
    // sisi samping: jendela gelap, sirip merah, lalu menara jalusi abu
    const t = kiriKanan([UM, 0], [UM, -10.7]);
    F.jendela(t, 2.5, 3.9, 3.1, 5.7, { bagi: 1, kusen: '#24292b', kaca: '#1b2124', tirai: 0 });
    t.kotak(6.7, 7.3, 4.2, TM + 0.3, 1, MERAH);
    t.kotak(7.3, 10.7, 4.2, TM - 0.7, 0.75, '#858a92');
    if (!hp) for (const y of [7.4, 10.6, 13.8, 17]) t(7.35, 10.65, y, y + 0.05, '#5a5f66', { maju: 0.77 });
    for (let k = 0; k < 10; k++) {
      const y = 5.4 + k * 1.24;
      t(7.9, 10.1, y, y + 0.55, k % 3 ? '#3a3f43' : '#4c5359', { maju: 0.78 });
      if (!hp) t.kotak(7.8, 10.2, y - 0.1, y, 0.1, '#9a9fa6', { mulai: 0.75 });
    }
    // penghubung berlis merah: celah mendatar, celah tegak, lalu dinding berjendela tiga
    const A1 = kiriKanan([UM, -10.7], [42.5, -10.7]),
      A2 = kiriKanan([42.5, -10.7], [42.5, -14.6]),
      A3 = kiriKanan([42.5, -14.6], [46.7, -14.6]);
    for (let j = 1; j < 5; j++) {
      const y = j * TL + 0.5;
      for (const q of [A1, A2]) q.kotak(-0.05, q.L + 0.05, y - 0.15, y + 0.12, 0.35, LIS);
      A1(2.6, 4.4, y + 1.7, y + 2.15, '#22282b', { b: 'kaca', maju: 0.05 });
      for (const u of [0.9, 1.7]) A1(u, u + 0.4, y + 1.7, y + 2.15, '#22282b', { b: 'kaca', maju: 0.05 });
      F.jendela(A2, 1.5, 2.1, y + 0.9, y + 2.7, { bagi: 1, kusen: '#2b2f31', tirai: 0 });
    }
    for (let j = 0; j < 5; j++) {
      const y = j * TL;
      for (const [u, w] of [
        [0.25, 0.8],
        [1.4, 1.35],
        [3.1, 0.8],
      ]) {
        F.jendela(A3, u, u + w, y + 1.1, y + 2.7, {
          bagi: w > 1 ? 2 : 1,
          baris: [1, 1, 1],
          kusen: '#262a2c',
          tirai: 0.1,
        });
        if (!hp) A3.kotak(u - 0.12, u + w + 0.12, y + 2.78, y + 2.9, 0.4, '#8c9095');
      }
      if (!hp && j) F.ac(A3, 2.7, y + 0.3);
    }
    // serambi abu di lantai dasar, tiangnya krem, dengan undakan dan bak
    await K.jeda();
    const P = X([
      [UM, -6.6],
      [38.8, -6.6],
      [38.8, -9.2],
      [44, -9.2],
      [44, -13],
      [46.6, -13],
      [46.6, -14.5],
      [42.6, -14.5],
      [42.6, -10.6],
      [UM, -10.6],
    ]);
    D.dinding(P, 3.5, 4.1, '#7d8289', { kaki: 1 });
    D.plat(P, 3.5, '#aaa79d', { turun: true });
    D.plat(P, 4.1, '#8b8f94');
    D.dinding(D.geser(P, 0.12), 4.1, 4.28, LIS, { kaki: 1 });
    D.plat(D.geser(P, 0.12), 4.28, LIS);
    D.gedung(P, 0, 0.6, '#c8c0ae', { atap: '#c8c0ae' });
    for (const [u, d] of [
      [38.4, -7],
      [38.4, -8.8],
      [41.2, -9.5],
      [43.6, -9.5],
      [43.6, -12.6],
    ]) {
      const p = X([
        [u - 0.4, d - 0.3],
        [u + 0.4, d - 0.3],
        [u + 0.4, d + 0.3],
        [u - 0.4, d + 0.3],
      ]);
      D.dinding(p, 0.6, 3.5, '#80858b', { kaki: 1 });
    }
    for (let k = 0; k < 3; k++)
      D.gedung(
        X([
          [41.6, -9.2],
          [43.2, -9.2],
          [43.2, -8.8 + (2 - k) * 0.35],
          [41.6, -8.8 + (2 - k) * 0.35],
        ]),
        0,
        0.2 + k * 0.18,
        '#d9d2c1',
        { atap: '#d9d2c1' },
      );
    A2(0.6, 3, 0.6, 3, '#15191b', { b: 'kaca', maju: 0.06 });
    for (const p of [
      [
        [38.9, -9],
        [38.9, -8],
        [41.3, -8],
        [41.3, -9],
      ],
      [
        [37.4, -6.4],
        [37.4, -2.6],
        [38.6, -2.6],
        [38.6, -6.4],
      ],
    ]) {
      const q = X(p);
      D.dinding(q, 0, 0.8, '#7d8289');
      D.plat(q, 0.7, '#4a4336');
    }
    // teras krem, bak batu, tangga, ramp hijau berpegangan nirkarat
    D.gedung(
      X([
        [29.6, -1.8],
        [29.6, 1.9],
        [39.4, 1.8],
        [39.4, 1.1],
        [UM, 0.1],
        [30.8, 0.1],
      ]),
      0,
      0.55,
      '#cfc7b4',
      { atap: '#cfc7b4' },
    );
    for (let k = 0; k < 3; k++)
      D.gedung(
        X([
          [29.5, 1.8],
          [29.5, 2.9 - k * 0.35],
          [31.5, 2.9 - k * 0.35],
          [31.5, 1.8],
        ]),
        0,
        0.14 + k * 0.14,
        k % 2 ? '#bdb5a3' : '#cfc7b4',
        { atap: '#cfc7b4' },
      );
    for (const p of BAKBATU) {
      const q = X(p);
      D.dinding(q, 0, 0.82, BATU);
      D.plat(D.geser(q, -0.02), 0.82, BATU);
      D.plat(D.geser(q, -0.22), 0.84, '#3d3a2b');
      if (!hp)
        for (const h of F.sisi(q))
          for (let u = 0.1, k = 0; u < h.L - 0.5; u += 0.52, k++)
            for (const v of [0.06, 0.43])
              h(
                u + (v > 0.4 ? 0.16 : 0),
                u + 0.44 + (v > 0.4 ? 0.1 : 0),
                v,
                v + 0.32,
                ['#66615b', '#4f4b47', '#716b64'][(k * 7 + (v > 0.4 ? 1 : 0)) % 3],
                { maju: 0.015 },
              );
    }
    {
      const q = X(BAKPUTIH);
      D.dinding(q, 0.5, 1, '#dcd8cc', { kaki: 1 });
      D.plat(q, 0.95, '#4a4336');
    }
    {
      const p = X([
          [39.4, 1.2],
          [39.4, 2.6],
          [42.6, 2.4],
          [42.6, 1.2],
        ]),
        r = X([
          [39.4, 1.2],
          [39.4, 2.6],
          [42.6, 2.4],
          [42.6, 1.2],
        ]),
        y = [0.55, 0.55, 0.03, 0.03];
      D.bidang(
        'tembok',
        r.map((q, i) => [q[0], y[i], q[1]]),
        [0, 1, 0],
        C('#3f6b50'),
      );
      for (const [i, j] of [
        [1, 2],
        [3, 0],
      ])
        D.bidang(
          'tembok',
          [
            [p[i][0], 0, p[i][1]],
            [p[j][0], 0, p[j][1]],
            [p[j][0], y[j], p[j][1]],
            [p[i][0], y[i], p[i][1]],
          ],
          [p[i][0] - p[i === 1 ? 0 : 2][0], 0, p[i][1] - p[i === 1 ? 0 : 2][1]],
          C('#35583f'),
        );
      for (const [i, j] of [
        [1, 2],
        [0, 3],
      ])
        for (const v of hp ? [0.9] : [0.5, 0.9])
          D.balok([p[i][0], y[i] + v, p[i][1]], [p[j][0], y[j] + v, p[j][1]], 0.05, '#b9bdbf', { b: 'logam' });
      for (const i of [0, 1, 2, 3])
        D.balok([p[i][0], y[i], p[i][1]], [p[i][0], y[i] + 0.9, p[i][1]], 0.05, '#b9bdbf', { b: 'logam' });
    }
    // ceruk berjendela gelap di antara menara dan gentong
    const c = kiriKanan([28.2, -2], [30.8, -2]);
    D.dinding([Q(...(s ? [28, -2] : [9.2, -2])), Q(...(s ? [30.8, -2] : [6.4, -2]))], 0, 4.1, '#3a3d3f', {
      tutup: false,
      sisi: s ? -1 : 1,
    });
    for (const y of [4.9, 8.9]) {
      F.jendela(c, 0.1, 2.5, y + 0.4, y + 2.6, { bagi: 2, kusen: '#2b2f31', kaca: '#1d2326', tirai: 0 });
      if (!hp) F.ac(c, 1.8, y - 0.2, { maju: 0.3 });
    }
    for (const y of [4.1, 8, 12.6]) c.kotak(-0.2, 2.6, y, y + 0.35, 0.9, LIS);
  }
  // gentong merah: lengkung menonjol, puncaknya merendah ke tengah, bukaan pintu di bawah kanopi
  await K.jeda();
  {
    const n = 20,
      tU = i => 8.4 + i * 1.02,
      dU = u => 0.3 + 2 * (1 - ((u - 18.6) / 10.2) ** 2),
      hU = u => 9.4 + 3.4 * ((u - 18.6) / 10.2) ** 2,
      pt = (u, y, k = 0) => {
        const [x, z] = Q(u, dU(u) + k);
        return [x, y, z];
      },
      cM = '#a8261e';
    for (let i = 0; i < n; i++) {
      const a = tU(i),
        b = tU(i + 1),
        c = (a + b) / 2,
        N = [f.N[0] * 4 + (c - 18.6) * -0.1, 0, f.N[2] * 4],
        buka = c > 14.4 && c < 22.8,
        y0 = buka ? 4.1 : 0,
        warna = F.cat(cM);
      D.bidang('tembok', [pt(a, y0), pt(b, y0), pt(b, hU(b)), pt(a, hU(a))], N, warna);
      D.bidang(
        'tembok',
        [pt(a, hU(a)), pt(b, hU(b)), [...Q(b, -2)].toSpliced(1, 0, hU(b)), [...Q(a, -2)].toSpliced(1, 0, hU(a))],
        [0, 1, 0],
        C('#8d5148'),
      );
      if (!hp) {
        for (let y = 1.6; y < 12; y += 1.6)
          if (y > y0 && y < hU(c))
            D.bidang(
              'hias',
              [pt(a, y, 0.015), pt(b, y, 0.015), pt(b, y + 0.035, 0.015), pt(a, y + 0.035, 0.015)],
              N,
              C('#4c1a16'),
            );
        if (i % 2)
          D.bidang(
            'hias',
            [pt(a, y0, 0.015), pt(a + 0.035, y0, 0.015), pt(a + 0.035, hU(a), 0.015), pt(a, hU(a), 0.015)],
            N,
            C('#4c1a16'),
          );
      }
      if (i === 4 || i === 6 || i === 8 || i === 15 || i === 13 || i === 11)
        D.bidang(
          'hias',
          [
            pt(a + 0.25, 6.6, 0.03),
            pt(b - 0.25, 6.6, 0.03),
            pt(b - 0.25, hU(c) - 0.7, 0.03),
            pt(a + 0.25, hU(c) - 0.7, 0.03),
          ],
          N,
          C('#2b2f33'),
        );
    }
    for (const [u, s] of [
      [tU(0), -1],
      [tU(n), 1],
    ]) {
      const [a, b] = [pt(u, 0), Q(u, -2)];
      D.bidang(
        'tembok',
        [a, [b[0], 0, b[1]], [b[0], hU(u), b[1]], [a[0], hU(u), a[2]]],
        [-0.586 * s, 0, 0.81 * s],
        F.cat(cM),
      );
    }
    for (const c of [11.4, 25.8]) {
      const h = F.depan(Q(c - 1, dU(c - 1) + 0.02), Q(c + 1, dU(c + 1) + 0.02)),
        l = h.L;
      h.kotak(0.05, l - 0.05, 1.5, 3.7, 0.16, '#c9cbc9');
      h(0.2, l - 0.2, 1.65, 3.55, '#22282b', { b: 'kaca', maju: 0.175 });
    }
    // ruang pintu: lantai putih, dinding putih, pintu kaca gelap, undakan lebar
    D.gedung(
      [
        [14.4, 2],
        [22.8, 2],
        [22.8, -5],
        [14.4, -5],
      ].map(q => Q(...q)),
      0,
      0.75,
      '#cfd3cd',
      { atap: '#c6cac4' },
    );
    const r = F.depan(Q(14.4, -5), Q(22.8, -5));
    r(0, r.L, 0.75, 4.1, '#c9c8c2', { maju: 0, b: 'tembok' });
    r.kotak(2.1, 6.3, 0.75, 3.3, 0.1, '#2b2f31');
    F.jendela(r, 2.4, 6, 0.8, 3, {
      bagi: 2,
      kusen: '#8d9396',
      kaca: '#1a1f21',
      lebar: 0,
      sela: 0.3,
      tirai: 0,
      maju: 0.12,
    });
    for (const [u, e] of [
      [14.4, 1],
      [22.8, -1],
    ]) {
      const [a, b] = [Q(u, 1.7), Q(u, -5)];
      D.bidang(
        'tembok',
        [
          [a[0], 0.7, a[1]],
          [b[0], 0.7, b[1]],
          [b[0], 4.1, b[1]],
          [a[0], 4.1, a[1]],
        ],
        [-0.586 * e, 0, 0.81 * e],
        C('#cfcec8'),
      );
    }
    f.kotak(13.9, 14.45, 0, 4.6, 0.7, MERAH, { mulai: 1.6 });
    f.kotak(22.75, 23.3, 0, 4.6, 0.7, MERAH, { mulai: 1.6 });
    for (let k = 0; k < 4; k++) {
      f.kotak(14.45, 22.75, 0, 0.75 - k * 0.18, 0.55 + k * 0.55, '#d3d8d2', { mulai: 1.95 });
      f.kotak(14.45, 22.75, 0.75 - k * 0.18 - 0.05, 0.75 - k * 0.18 + 0.003, 0.02, '#3a3d3c', {
        mulai: 2.49 + k * 0.55,
      });
    }
  }
  // kanopi di atas jalan: bingkai pelat abu, balok merah, kaca hijau; berdiri di dua tiang tebal di pulau baratnya
  await K.jeda();
  {
    const a = 12.8,
      z = 24.4,
      d1 = 14.2,
      G = '#8b9195',
      q = (u, d, y) => {
        const [x, zz] = Q(u, d);
        return [x, y, zz];
      };
    f.kotak(a, z, 4.55, 5.75, 1.3, G, { mulai: d1 - 1.3 });
    for (const [u, w] of [
      [a, a + 1.2],
      [z - 1.2, z],
    ])
      f.kotak(u, w, 4.55, 5.75, d1 - 3.2, G, { mulai: 1.9 });
    f.kotak(a - 0.7, z + 0.7, 5.75, 6, 1.8, '#9aa0a4', { mulai: d1 - 1 });
    for (const u of [a - 0.7, z - 0.7]) f.kotak(u, u + 1.4, 5.75, 6, d1 - 2.6, '#9aa0a4', { mulai: 1.6 });
    for (const s of [1, -1])
      D.bidang(
        'tembok',
        [
          q(a + 1, 1.8, 5.7 + s * 0.02),
          q(z - 1, 1.8, 5.7 + s * 0.02),
          q(z - 1, d1 - 1.2, 5.7 + s * 0.02),
          q(a + 1, d1 - 1.2, 5.7 + s * 0.02),
        ],
        [0, s, 0],
        F.cat(s > 0 ? '#7fae9c' : '#9fd0bd'),
      );
    for (const d of [4.4, 7.4, 10.4])
      D.balok(q(a + 1.2, d, 5.3), q(z - 1.2, d, 5.3), 0.35, F.cat('#8f3a33'), { h: 0.4 });
    if (!hp) for (let u = a + 2.2; u < z - 1.4; u += 0.9) D.balok(q(u, 2, 5.62), q(u, d1 - 1.3, 5.62), 0.06, '#4f6f65');
    const P = [
      [a + 0.2, 11.3],
      [a, 12],
      [a, 13.8],
      [a + 0.7, 14.6],
      [z - 0.7, 14.6],
      [z, 13.8],
      [z, 12],
      [z - 0.2, 11.3],
    ].map(p => Q(...p));
    D.gedung(P, 0, 0.2, '#8f8b84', { atap: '#a19d95' });
    for (const u of [a + 0.5, z - 2.6]) {
      f.kotak(u - 0.2, u + 2.3, 0.2, 0.62, 2, '#a3a7a9', { mulai: 11.8 });
      f.kotak(u, u + 2.1, 0.62, 4.6, 1.6, G, { mulai: 12 });
      if (!hp) for (const v of [1.9, 3.3]) f(u, u + 2.1, v, v + 0.03, '#5a5f62', { maju: 13.615 });
    }
    f.kotak(16.1, 21.1, 0.2, 0.55, 1.5, '#a3a7a9', { mulai: 12 });
    f.kotak(16.3, 20.9, 0.55, 0.57, 1.1, '#4a3d31', { mulai: 12.2 });
  }

  // lantai keramik di bawah kanopi: tengahnya pucat, tepinya cokelat muda
  for (const [u0, u1, d0, d1, y, w] of [
    [12.8, 24.4, 1.6, 11.25, 0.042, '#8a7a70'],
    [14.8, 22.4, 4.3, 9.4, 0.048, '#a4aea7'],
  ])
    D.plat(
      [
        [u0, d0],
        [u1, d0],
        [u1, d1],
        [u0, d1],
      ].map(q => Q(...q)),
      y,
      w,
      { b: 'granit' },
    );
  // garis petak parkir: potongan cat putih pendek; petak hijau untuk kursi roda di kiri undakan portal (foto 542)
  const strip = (a, b, w = 0.06) => {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
      n = [(-(b[1] - a[1]) / L) * w, ((b[0] - a[0]) / L) * w];
    D.plat(
      [
        [a[0] - n[0], a[1] - n[1]],
        [b[0] - n[0], b[1] - n[1]],
        [b[0] + n[0], b[1] + n[1]],
        [a[0] + n[0], a[1] + n[1]],
      ],
      0.045,
      '#c9c8c2',
    );
  };
  const putus = (a, b) => {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]),
      n = Math.round(L / 0.95),
      q = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    for (let i = 0; i <= n; i++) strip(q(Math.max(0, i / n - 0.13 / L)), q(Math.min(1, i / n + 0.13 / L)));
  };
  for (let u = 1.2; u < 24; u += 2.6) putus(B(u, 2.9), B(u, 7));
  for (let u = 57; u < 68; u += 2.6) putus(Q(u, 3), Q(u, 7.2));
  for (let u = 1.4; u < 15; u += 2.6) putus(S(u, 2.9), S(u, 6.8));
  for (let u = 27; u < 42; u += 2.7) putus(Q(u, 9 - (u - 27) * 0.28), Q(u, 13 - (u - 27) * 0.33));
  putus(Q(57, 3), Q(68.4, 3));
  D.plat(
    [
      [26, 4.4],
      [29.4, 4.4],
      [29.4, 7.2],
      [26, 7.2],
    ].map(q => B(...q)),
    0.04,
    '#41604d',
  );
  {
    const r = i => B(27.7 + Math.cos((i / 6) * PI) * 0.42, 5.9 + Math.sin((i / 6) * PI) * 0.42);
    for (let i = 1; i < 10; i++) strip(r(i), r(i + 1), 0.04);
    strip(B(27.7, 5.9), B(27.6, 5.1), 0.05);
    strip(B(27.7, 5.7), B(28.2, 5.7), 0.05);
  }
  // undakan beton kecil dari halaman ke kebun
  for (let k = 0; k < 3; k++) D.kotak(...Q(41, 12.2 + k * 0.4), 1.5, 0.42, 0, 0.15 + k * 0.15, 2.2, '#a5a39b');

  // ---------- penghubung dan bagian belakang
  await K.jeda();
  {
    const h = 17.2;
    D.gedung(HUBUNG, 0, h, KREM, { atap: '#a9a79f' });
    const M = F.sisi(HUBUNG);
    D.dinding(D.geser(HUBUNG, 0.35), h - 0.4, h + 0.35, LIS, { kaki: 1 });
    D.plat(D.geser(HUBUNG, 0.35), h + 0.35, '#a9a79f');
    for (const i of [4, 5, 6, 8])
      if (M[i].L > 8)
        for (let j = i === 5 ? 1 : 0; j < 4; j++)
          F.jajar(M[i], Math.round(M[i].L / 4.6), 2.4, j * TL + 1, j * TL + 2.7, { bagi: 3 });
    for (const [x, z] of [
      [-228, 412],
      [-225, 414],
      [-240, 440],
    ])
      D.tabung(x, z, 1.1, h, h + 2.2, F.cat('#c4572f'), { n: hp ? 6 : 10 });
    D.gedung(BELAKANGB, 0, H, KREM, { atap: '#a9a79f' });
    for (const m of F.sisi(BELAKANGB))
      if (m.L > 8)
        for (let j = 0; j < 4; j++) F.jajar(m, Math.round(m.L / 4.6), 2.4, j * TL + 1, j * TL + 2.7, { bagi: 3 });
    D.dinding(UKM, 0, 3.2, KREM);
    D.limas(UKM, 3.2, 1, '#8d8f8c', { b: 'seng', lebih: 0.5 });
    for (const m of F.sisi(UKM)) if (m.L > 10) F.jajar(m, 8, 1.7, 1, 2.2, { bagi: 2 });
  }

  // ---------- sayap B di timur halaman, dengan portal merah dan dinding kaca gelap di sudut dalamnya
  await K.jeda();
  {
    const p = SAYAPB,
      y1 = H + 3.5,
      L = g.L;
    D.dinding(p, 0, y1, KREM);
    krem(D, F, g, 4, { a: 0.4, z: 32.8, sampaiDasar: 24.4 });
    g.kotak(0, L, H - 0.25, H + 0.1, 0.4, LIS);
    pita(g, F, 7.4, 33, H);
    g(2.6, 2.95, H + 1.2, H + 2.8, F.cat('#96483f'), { maju: 0.06 });
    if (!hp) F.tulis(g, 2.2, 4.2, H + 1, H + 3, { teks: ['B'], warna: '#96483f' }, { maju: 0.08 });
    const e = F.depan([-244.2, 455.3], S4);
    e.kotak(0, e.L, H - 0.25, H + 0.1, 0.3, LIS);
    F.dindingkaca(g, 34.6, 40.4, 0.2, H - 1, {
      kolom: 4,
      baris: 8,
      rangka: '#4a5054',
      kaca: '#262c2f',
      tebal: 0.05,
      tonjol: 0.04,
    });
    g.kotak(40.4, 41, 0, y1, 0.4, ABU);
    atapLengkung(D, K, p, y1, 0.9, { tepi: BIRU, tebal: 0.95, lebih: 1.5, warna: '#9a958c' });
    // portal: bingkai abu miring bertepi merah yang membesar ke luar, kanopi datar bertulisan, dinding merah, undakan
    await K.jeda();
    const a = 24.6,
      z = 35.6,
      q = (u, d, v) => {
        const [x, zz] = g.titik(u, d);
        return [x, v, zz];
      },
      G = C('#8e9297'),
      yb = 6.5,
      yd = 7.7,
      db = 2.7,
      dd = 4.1;
    for (const [u, s] of [
      [a, 1],
      [z, -1],
    ]) {
      const T3 = [g.titik(1)[0] - g.titik(0)[0], 0, g.titik(1)[1] - g.titik(0)[1]].map(v => v * s),
        w = u + s * 0.16,
        m = u + s * 1.2;
      D.bidang(
        'tembok',
        [q(u, 0, 0), q(u, db, 0), q(u, dd, yd), q(u, 0, yd)],
        T3.map(v => -v),
        MP,
      );
      D.bidang('tembok', [q(m, 0.5, 0), q(w, db, 0), q(w, dd, yd - 0.16), q(m, 0.5, yb)], T3, G);
      D.bidang('tembok', [q(u, db, 0), q(w, db, 0), q(w, dd, yd - 0.16), q(u, dd, yd)], [g.N[0], -0.2, g.N[2]], MP);
      if (!hp)
        for (const v of [1.6, 3.2, 4.8, 6.4]) {
          const e = s * -0.012,
            x = db + ((dd - db) * v) / yd;
          D.bidang(
            'hias',
            [q(u + e, 0, v), q(u + e, x, v), q(u + e, x, v + 0.03), q(u + e, 0, v + 0.03)],
            T3.map(v => -v),
            C('#e0b0a8'),
          );
        }
    }
    D.bidang(
      'tembok',
      [q(a + 1.2, 0.5, yb), q(z - 1.2, 0.5, yb), q(z - 0.16, dd, yd - 0.16), q(a + 0.16, dd, yd - 0.16)],
      [0, -1, 0],
      C('#9da1a5'),
    );
    D.bidang('tembok', [q(a, 0, yd), q(z, 0, yd), q(z, dd, yd), q(a, dd, yd)], [0, 1, 0], G);
    D.bidang('tembok', [q(a, dd, yd), q(z, dd, yd), q(z - 0.16, dd, yd - 0.16), q(a + 0.16, dd, yd - 0.16)], g.N, MP);
    g(a + 1.2, z - 1.2, 0, yb, MP, { maju: 0.5, b: 'tembok' });
    if (!hp) {
      for (let u = a + 1.4; u < z - 1.3; u += 0.22) g(u, u + 0.06, 5.1, yb, '#7a1c17', { maju: 0.515 });
      for (const v of [1.4, 2.8]) g(a + 1.2, z - 1.2, v, v + 0.03, '#6b1b17', { maju: 0.515 });
    }
    g.kotak(a + 0.9, z - 0.9, 4.2, 5, 3.4, '#a4a8ad', { mulai: 0.5 });
    F.tulis(
      g,
      a + 1.1,
      z - 1.1,
      5.02,
      5.8,
      { teks: ['FAKULTAS KOMUNIKASI DAN ILMU SOSIAL'], warna: '#5a3f8f' },
      { maju: 3.86, titik: 70 },
    );
    F.dindingkaca(g, 28.4, 31.8, 0.6, 3.3, { kolom: 3, baris: 1, rangka: '#4a4f52', kaca: '#1c2123', maju: 0.53 });
    for (let k = 0; k < 4; k++)
      g.kotak(27.6, 32.6, 0, 0.6 - k * 0.15, 1 + k * 0.4, k % 2 ? '#cfc7b4' : '#d9d2c1', { mulai: 0.5 });
    for (const u of [27.2, 32.6]) {
      g.kotak(u, u + 0.3, 0, 1.15, 1.6, '#c3c6c7', { mulai: 0.5 });
      g.kotak(u, u + 0.3, 0, 0.75, 0.9, '#c3c6c7', { mulai: 2.1 });
      g.kotak(u + 0.05, u + 0.25, 1.15, 1.22, 1.6, MP, { mulai: 0.5 });
    }
    D.bidang('tembok', [q(33, 1.2, 0.6), q(34.3, 1.2, 0.6), q(34.3, 4, 0.03), q(33, 4, 0.03)], [0, 1, 0], C('#3f6b50'));
    for (const u of [33, 34.3]) D.balok(q(u, 1.2, 1.5), q(u, 4, 0.95), 0.05, '#8d9396');
    D.kotak(...g.titik(37.2, 2.6), 2, 0.12, 0.35, 1.1, 0.95 + PI / 2 + 0.02, '#e4e4e0');
    for (const [u, d] of [
      [25.4, 3],
      [26.2, 3.3],
      [34.9, 3.2],
    ])
      F.potpalem(...g.titik(u, d), { warna: '#c9c9c4', tinggi: 0.9, daun: 7 });
  }

  // ---------- sayap selatan "Creating the Future"
  await K.jeda();
  {
    const p = SELATAN,
      h = H,
      M = F.sisi(p),
      y1 = h + 3.4;
    D.dinding(p, 0, y1, KREM);
    krem(D, F, M[5], 3, { a: 13 });
    await K.jeda();
    krem(D, F, M[1], 4, { a: M[1].L - 18.6, z: M[1].L - 0.3, w: 4.6 });
    {
      const f3 = M[5];
      for (const u of [3.4, 7.6]) {
        F.bilah(f3, u, u + 1.6, 1.2, h - 1, { warna: F.cat('#a53a33'), dasar: '#6a2a26', maju: 0.3 });
        f3.kotak(u - 0.1, u + 1.7, 1, h - 0.9, 0.28, F.cat('#9b3630'));
      }
      F.tulis(f3, 17, 43, 11.7, 14.2, { teks: ['Creating the Future'], warna: '#96525a' }, { maju: 0.1, titik: 40 });
      f3(13.2, 15.6, 12.3, 14.1, '#8b8f93', { maju: 0.1 });
    }
    // ujung barat: pintu kaca di atas undakan lebar, kanopi abu, balkon abu bertumpuk
    {
      const e = M[0],
        a = 3.6,
        z = 12.6;
      F.dindingkaca(e, a + 0.3, z - 0.3, 0.6, 3.3, { kolom: 5, baris: 1, rangka: '#9ea3a4', kaca: '#26343a' });
      e.kotak(a + 2.4, a + 6.4, 0.6, 3, 0.06, '#a3a29c');
      F.dindingkaca(e, a + 2.7, a + 6.1, 0.6, 2.6, {
        kolom: 4,
        baris: 1,
        rangka: '#7f8587',
        kaca: '#1c2427',
        maju: 0.09,
      });
      for (const u of [a, z - 0.4]) e.kotak(u, u + 0.4, 0, 3.5, 0.5, ABU);
      e.kotak(a - 0.4, z + 0.3, 3.5, 4.15, 2.5, '#9296a0');
      D.bidang(
        'tembok',
        [
          [a - 0.3, 0.05],
          [z + 0.2, 0.05],
          [z + 0.2, 2.45],
          [a - 0.3, 2.45],
        ].map(([u, d]) => {
          const [x, zz] = e.titik(u, d);
          return [x, 3.48, zz];
        }),
        [0, -1, 0],
        C('#cfcac0'),
      );
      if (!hp)
        for (let k = 0; k < 4; k++) D.tabung(...e.titik(a + 1 + k * 2.3, 1.5), 0.11, 3.2, 3.5, '#26282a', { n: 6 });
      for (let k = 0; k < 4; k++)
        e.kotak(a + 0.3, z - 0.3, 0, 0.6 - k * 0.15, 1 + k * 0.42, k % 2 ? '#cfc7b4' : '#d9d2c1');
      for (const u of [a - 0.1, z - 0.3]) {
        e.kotak(u, u + 0.3, 0, 1.3, 1.2, '#8b8f94');
        e.kotak(u, u + 0.3, 0, 0.95, 0.6, '#8b8f94', { mulai: 1.2 });
        e.kotak(u, u + 0.3, 0, 0.6, 0.5, '#8b8f94', { mulai: 1.8 });
      }
      for (let k = 0; k < 4; k++) {
        const y = 5.1 + k * 3.7;
        e.kotak(8.4, 14.4, y, y + 1.55, 1.5, '#8b8f97');
        if (k) e.kotak(8.3, 14.5, y - 0.35, y, 1.55, SIRIP);
        F.jendela(e, 9.6, 12.4, y + 1.7, y + 2.7, { bagi: 2, kusen: '#d5d2c8', kaca: '#1d2427', tirai: 0 });
        if (!hp && k) F.ac(e, 13.4, y + 1.5);
      }
      for (const u of [0.35, e.L - 0.4]) D.tabung(...e.titik(u, 0.15), 0.09, 0, h, '#9fb0bb', { n: 6, tutup: false });
      for (const [k, w] of ['#2f6db0', '#c96a2b', '#5f9a4a'].entries()) F.tong(...e.titik(3 - k * 0.62, 2.2), F.cat(w));
      D.kotak(...e.titik(1.6, 1), 0.9, 0.4, 0, 1.2, 0.95, F.cat('#8f3a2c'));
    }
    // ujung timur laut: tiga lajur jendela kecil, sirip merah, celah mendatar
    {
      const e = M[4];
      for (let j = 0; j < 3; j++)
        for (let k = 0; k < 3; k++) {
          F.jendela(e, 6.4 + k * 2.2, 7.4 + k * 2.2, j * TL + 1.2, j * TL + 2.7, { bagi: 1 });
          if (!hp) e.kotak(6.3 + k * 2.2, 7.5 + k * 2.2, j * TL + 0.5, j * TL + 1.05, 0.5, SIRIP);
        }
      e.kotak(13.6, 14.6, 0, h - 1, 0.3, F.cat('#9b3630'));
      for (let j = 0; j < 4; j++) e(15.4, 17.4, j * TL + 1.9, j * TL + 2.4, '#22282b', { b: 'kaca', maju: 0.05 });
    }
    for (const i of [1, 5]) {
      M[i].kotak(0, M[i].L, h - 0.55, h - 0.2, 0.3, LIS);
      pita(M[i], F, i === 1 ? M[1].L - 17 : 1, M[i].L - 1, h - 0.1);
    }
    atapLengkung(D, K, [p[1], [-248.5, 503.4], p[5], p[0]], y1, 1.4, {
      tepi: BIRU,
      tebal: 1.1,
      lebih: 1.5,
      warna: '#9a958c',
    });
    // menara biru di atap dan kuda-kuda biru di pertemuan kedua atap
    D.kotak(-262, 489, 4.6, 4.6, H, H + 10.5, 0.95, BIRU);
    D.kotak(-262, 489, 4.7, 1.2, H + 7, H + 9.6, 0.95, '#244f82');
    const k0 = [-285.5, 475.5],
      y = y1 + 1.1;
    for (const [a, b] of [
      [
        [-3.5, 0],
        [0, 3.4],
      ],
      [
        [0, 3.4],
        [3.5, 0],
      ],
      [
        [-3.5, 0],
        [3.5, 0],
      ],
      [
        [0, 0],
        [0, 3.4],
      ],
    ])
      D.balok([k0[0] + a[0] * 0.1, y + a[1], k0[1] + a[0]], [k0[0] + b[0] * 0.1, y + b[1], k0[1] + b[0]], 0.35, BIRU);
  }
  // bangunan satu lantai berlisplang merah dan kafe berpagar bilah kayu di kaki muka tenggara
  await K.jeda();
  {
    const m = F.sisi(SELATAN)[5],
      q = (u, d) => m.titik(u, d),
      R1 = [q(m.L - 14, 0.5), q(m.L - 0.5, 0.5), q(m.L - 0.5, 3.8), q(m.L - 14, 3.8)];
    D.gedung(R1, 0, 3, KREM, { atap: '#8d8f8c' });
    D.plat(D.geser(R1, 0.5), 3.5, '#8a4a40');
    for (const s of F.sisi(R1)) {
      s.kotak(0, s.L, 0, 0.7, 0.05, F.MR);
      s.kotak(-0.4, s.L + 0.4, 2.7, 3.5, 0.5, F.LM);
      if (s.L > 10 && s.N[0] * m.N[0] + s.N[2] * m.N[2] > 0.9) {
        for (const u of [2.2, 7.4]) F.bilah(s, u, u + 1.7, 1, 2.2, { jarak: 0.24 });
        s(4.6, 5.6, 0.1, 2.3, F.LM, { maju: 0.06 });
        for (const u of [0.2, 6.4, 12.6]) s.kotak(u, u + 0.5, 0, 2.7, 0.12, F.LM);
      }
    }
    const u0 = 26,
      u1 = 35.5;
    for (let u = u0; u <= u1; u += hp ? 0.8 : 0.28)
      if (Math.abs(u - 30.6) > 1.1) m.kotak(u, u + 0.09, 0.7, 2.9, 0.07, '#b3a58c', { mulai: 3.2 });
    {
      const n = 5;
      for (let i = 0; i < n; i++) {
        const w = k => {
            const a = ((k / n) * PI) / 2;
            return [0.3 + 2.95 * Math.sin(a), 2.9 + 0.75 * Math.cos(a)];
          },
          [d0, v0] = w(i),
          [d1, v1] = w(i + 1),
          t = (u, d, v) => {
            const [x, zz] = q(u, d);
            return [x, v, zz];
          };
        for (const s of [1, -1])
          D.bidang(
            'seng',
            [
              t(u0 - 0.1, d0, v0 + s * 0.02),
              t(u1 + 0.1, d0, v0 + s * 0.02),
              t(u1 + 0.1, d1, v1 + s * 0.02),
              t(u0 - 0.1, d1, v1 + s * 0.02),
            ],
            [m.N[0] * 0.4 * s, s, m.N[2] * 0.4 * s],
            C('#a9a294'),
          );
      }
    }
    for (const [a, b] of [
      [u0, 29.4],
      [31.8, u1],
    ])
      m.kotak(a, b, 0, 0.75, 0.5, '#e4e3de', { mulai: 3.2 });
    for (const u of [27.4, 34]) {
      const c = Array.from({ length: hp ? 8 : 16 }, (_, i) => {
          const a = (i / (hp ? 7 : 15)) * PI,
            [x, z] = q(u + Math.cos(a) * 1.3, 1.6);
          return [x, 0.7 + Math.sin(a) * 1.9, z];
        }),
        o = Array.from({ length: 12 }, (_, i) => {
          const a = (i / 6) * PI,
            [x, z] = q(u + Math.cos(a) * 0.5, 1.64);
          return [x, 1.6 + Math.sin(a) * 0.5, z];
        });
      D.bidang('tembok', c, m.N, F.cat('#e07b1c'));
      D.bidang('hias', o, m.N, C('#e9e7df'));
    }
  }

  // tembok panel beton di ujung timur parkiran dan dua pembatas jingga di bukaannya
  D.pagar(
    [
      [-284.4, 543.4],
      [-271.6, 527.6],
    ],
    2.3,
    '#a7a59d',
    '#989589',
    { jarak: 2.5 },
  );
  for (const [x, z] of [
    [-268.2, 526.6],
    [-266, 525.2],
  ]) {
    D.kotak(x, z, 1.4, 0.45, 0, 0.4, -0.6, F.cat('#d8641f'));
    D.kotak(x, z, 1.4, 0.26, 0.4, 0.9, -0.6, F.cat('#d8641f'));
  }

  // ---------- perlengkapan halaman: lampu bola, kerucut, tong, papan, naungan motor, papan nama di tepi jalan utama
  await K.jeda();
  for (const q of [Q(52.4, 5.5), Q(74, 6.8), B(9, 1.6), W(-0.9, 1.3), Q(60, 9.2), Q(20, 18.6)]) F.bola(...q);
  for (const q of [Q(24.9, 11.25), Q(12.3, 11.25), S(9, 2.9), S(6.5, 2.9), S(4, 2.8)]) F.kerucut(...q);
  for (const q of [Q(26, 4.72), Q(30.6, 3.8), Q(11.2, 4.72), Q(6.6, 4.1)])
    D.tabung(...q, 0.22, 0, 0.42, F.cat('#b98a22'), { n: 9 });
  {
    const m = F.depan(B(8, 2), B(10.4, 2));
    for (const u of [0.05, 2.3]) m.kotak(u, u + 0.06, 0, 1.9, 0.06, '#c9cbc9');
    F.papan(m, 0, 2.4, 1.25, 1.95, { teks: ['AREA PARKIR', 'KHUSUS DOSEN'], latar: '#ecebe6', warna: '#26292b' });
  }
  {
    const A = [-316.9, 472.4],
      L = Math.hypot(3.5, 4.8),
      t = [-3.5 / L, 4.8 / L],
      n = [-0.81, -0.59],
      q = (u, d) => [A[0] + t[0] * u + n[0] * d, A[1] + t[1] * u + n[1] * d],
      P = [q(0, 0), q(L, 0), q(L, 2.2), q(0, 2.2)];
    D.limas(P, 2.3, 0.35, F.cat('#7e271e'), { b: 'seng', lebih: 0.35, pelana: true });
    for (const p of P) D.kotak(...p, 0.1, 0.1, 0, 2.3, 0.95, F.MR, { atap: false });
  }
  {
    const A = [-315.4, 467],
      E = [-311.8, 463],
      m0 = F.depan(E, A),
      m = m0.N[0] * -0.74 + m0.N[2] * -0.67 > 0 ? m0 : F.depan(A, E);
    m.kotak(0.1, m.L - 0.1, 0, 0.5, 0.5, '#8b8f92', { mulai: -0.35 });
    m.kotak(0, m.L, 0.5, 1.9, 0.2, '#e6e6e2', { mulai: -0.2 });
    m.kotak(0.3, m.L / 2 - 0.05, 1.9, 2.15, 0.12, '#5a4a80', { mulai: -0.16 });
    m.kotak(m.L / 2 + 0.05, m.L - 0.3, 1.9, 2.15, 0.12, '#5a4a80', { mulai: -0.16 });
    F.tulis(
      m,
      0.5,
      m.L - 0.2,
      0.75,
      1.75,
      {
        teks: [
          'Fakultas Komunikasi dan Ilmu Sosial',
          'School of Communication and Social Science',
          'Telkom University',
        ],
        warna: ['#5a4a80', '#4a4d50', '#a3322b'],
      },
      { maju: 0.02 },
    );
  }
  const G = F.pasang(await D.jadi());
  G.add(
    motorParkir(
      K,
      T,
      [0, 1, 2, 3].map(i => [-317.9 - i * 1, 471.9 + i * 1.33, 2.2]),
    ),
  );
  return G;
}
// mobil yang parkir di teluk barat (foto 538 sampai 542)
export const MOBILFKS = [[...Q(56, 5.2), 0.1, 'suv', 'abu']].map(([x, z, r, type, warna]) => ({
  x,
  z,
  y: 0,
  angle: r + 2.5,
  length: 4.3,
  width: 1.72,
  type,
  warna,
  debu: 0.4,
}));

export async function pohonFKS(K, tanam) {
  const lama = K.benih(532576),
    { R } = K,
    hijau = (a, b) => {
      const k = R(a, b);
      return [k * R(0.88, 1.06), k, k * R(0.72, 0.92)];
    },
    T = (L, a, b, c, d) => L.map(([x, z, y = 0]) => [x, z, R(a, b), R(0, 6.28), hijau(c, d), y]),
    o = [];
  o.push(
    await tanam(
      'palemfks',
      'palemraja',
      [
        Q(9.3, 3.2),
        Q(27.9, 3.2),
        ...[2.4, 7, 12, 17.2, 22.2, 37.6, 39.8].map(u => B(u, 1.5)),
        ...[11, 6.4, 1.2].map(u => S(u, 1.6)),
        W(20.6, 1.6),
        Q(-8, -8),
        Q(45.8, -7.6),
      ].map((q, i) => [
        ...q,
        i < 2 ? 0.66 : [0.68, R(0.44, 0.56), 0.68],
        R(0, 6.28),
        [0.72, 0.78, 0.62],
        i < 2 ? 0.5 : 0,
      ]),
    ),
  );
  o.push(
    await tanam(
      'palemkipasfks',
      'palemraja',
      [
        [-317.6, 465.4],
        [-323.4, 471.8],
        [-330.4, 479.6],
      ].map(([x, z]) => [x, z, [1.1, R(0.36, 0.44), 1.1], R(0, 6.28), [0.5, 0.58, 0.42], 0]),
    ),
  );
  o.push(
    await tanam(
      'peneduhfks',
      'peneduhtinggi',
      T(
        [
          ...[4, 12.5, 21, 44, 53].map(u => [-312.5 + 0.807 * u - 0.591 * 3.1, 484.6 + 0.591 * u + 0.807 * 3.1]),
          Q(52.4, 3.6),
          Q(72, 3.4),
          Q(76.4, 5),
          Q(74, 7.4),
          Q(52.2, 8.8),
        ],
        0.72,
        0.92,
        0.22,
        0.32,
      ),
    ),
  );
  const daun = [];
  for (const s of [0, 1]) {
    const X = (u, d) => Q(s ? u : UM - u, d);
    for (const [u, d] of [
      [24.4, 3.3],
      [25.8, 3.2],
      [27.2, 2.9],
      [28.5, 2.2],
      [25, 2.4],
    ])
      daun.push([...X(u, d), 0.75]);
  }
  daun.push(...[B(25.4, 2.2)]);
  o.push(await tanam('perdudaunfks', 'palempendek', T(daun, 0.55, 0.8, 0.34, 0.5)));
  const perdu = [Q(33.2, 2.7), Q(37.6, 2.2), Q(35.4, 2.7), Q(4, 2.7), Q(-0.4, 2.2), Q(1.8, 2.7)].map(q => [...q, 0.7]);
  o.push(
    await tanam(
      'perdufks',
      'belukar',
      T(
        [
          ...perdu,
          W(1.8, 1.7),
          W(18.6, 1.6),
          B(4.6, 1.2),
          B(14.6, 1.2),
          B(20, 1.2),
          S(8.8, 1.2),
          Q(17, 12.8),
          Q(19.6, 12.8),
        ],
        0.28,
        0.46,
        0.26,
        0.42,
      ),
    ),
  );
  const semak = [];
  for (let u = 1; u < 23.4; u += 1.5) semak.push(B(u, 1.2));
  for (let u = 1; u < 14.6; u += 1.6) semak.push(S(u, 1.2));
  for (let u = 15; u < 22; u += 1.7) semak.push(W(u, 1));
  for (const s of [0, 1]) for (let u = 32.2; u < 39; u += 1.1) semak.push([...Q(s ? u : UM - u, 2.4), 0.78]);
  for (const s of [0, 1]) for (let u = 31.4; u < 36.4; u += 1.1) semak.push([...Q(s ? u : UM - u, 0.6), 0.9]);
  for (const s of [0, 1])
    for (const [u, d] of [
      [39.4, -8.5],
      [40.6, -8.5],
      [38, -5.6],
      [38, -4.4],
      [38, -3.2],
    ])
      semak.push([...Q(s ? u : UM - u, d), 0.65]);
  o.push(
    await tanam(
      'semakfks',
      'semakrendah',
      T(K.ringkas ? semak.filter((_, i) => i % 2) : semak, 0.75, 1.15, 0.36, 0.62),
    ),
  );
  K.benih(lama);
  return o;
}
