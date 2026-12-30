import { GLSL_SEBERANG } from './grafis/kaca.js';
// Kompleks asrama di selatan parkiran TULT: 12 gedung, Asrama Park, kantin, dan Dormitory Hall.
// Letak dan ukuran tapak dari OpenStreetMap (© kontributor OpenStreetMap, ODbL), diputar 2,5 derajat ke arah denah
// parkiran dan dicocokkan dengan gedung yang sudah terukur dari rekaman. Arah teras dilihat di foto satelit.
// Pohon di x < -88 dan bentuk bangunan selain asrama masih perkiraan, menunggu rekaman.
// Koordinat denah: x utara, z timur, meter.

// [x, z, putar, teras]: teras 0 = di sisi selatan, 1 = di sisi utara
export const GEDUNG = [
  [-39.8, -18.2, 0.037, 0], // 12 (putri)
  [-39.3, -85, 0.008, 0], // 10
  [-74.1, -20.2, 0.008, 1], // 11
  [-73.7, -85, 0, 1], // 9
  [-109, -18.5, 0, 1], // 3
  [-108.8, -151, 0, 1], // 8
  [-143, -18.5, 0, 0], // 2
  [-143, -85, 0, 0], // 5
  [-143, -151, 0, 0], // 7
  [-177.5, -18.5, 0, 1], // 1
  [-177.5, -85, 0, 1], // 4
  [-177.5, -151, 0, 1], // 6
];

// asrama putri di selatan kompleks: bentuk gedungnya sama, letak dari foto satelit
export const PUTRI = [
  [-297, 15, 0, 0],
  [-341.6, 15, 0, 1],
  [-385.6, 24.5, 0, 0],
  [-428.6, 29.6, 0, 0],
  [-470.6, 30, 0, 1],
];

const TEPI = [
  [-22, 24],
  [-46, 30],
  [-46, 82],
  [-143, 82],
  [-143, 30],
  [-213, 30],
  [-213, -207],
  [-91, -208],
  [-24.5, -127],
  [-20, -97],
];
export const diKompleks = (x, z) => {
  let c = false;
  for (let i = 0, j = TEPI.length - 1; i < TEPI.length; j = i++)
    if (
      TEPI[i][1] > z !== TEPI[j][1] > z &&
      x < ((TEPI[j][0] - TEPI[i][0]) * (z - TEPI[i][1])) / (TEPI[j][1] - TEPI[i][1]) + TEPI[i][0]
    )
      c = !c;
  return c;
};

// Lapangan bola di timur jalan asrama
const LAPANGAN = [-143, 32.4, -47.6, 81.8];

// bangunan selain asrama: [x, z, lebar, panjang, putar]; panjang searah z sebelum diputar
const Q = Math.PI / 4,
  KANTIN = [-58, -147.7, 23.8, 33.7, Q],
  MART = [-83.5, -185, 11.3, 39.8, Q],
  AULA = [-204.2, -22.5, 12.6, 58.9, 0],
  KOMPOS = [-190, -196.5, 13.8, 7.5, 0];
export { KANTIN, MART, AULA, KOMPOS, TAMAN, KIOS };
const TAMAN = [
    [-106.4, -65, 30, 9, 0],
    [-96, -73.3, 10, 7.4, 0],
    [-117, -75, 8, 11, 0],
  ],
  KIOS = [
    [-124.5, 26.8, 5.6, 59, Math.PI / 2],
    [-169.5, 26.8, 5.6, 29, Math.PI / 2],
  ];
export const BANGUNAN = [KANTIN, MART, AULA, KOMPOS, ...TAMAN, ...KIOS]; // dipakai juga oleh alat/terang.mjs

const GANG = [-92, -126, -160, -194],
  LORONG = [-50, -118, -184.5]; // jalan setapak: x tetap (timur-barat), z tetap (utara-selatan)

// dipanggil dari ground.js; datar, garis, dan kanstin sama dengan yang dipakai parkiran
export function tanahAsrama({ datar, garis, kanstin }) {
  datar(
    5,
    1,
    [
      [-120, 11.6],
      [-205, 11.6],
      [-205, -205],
      [-91, -206],
      [-24.5, -125],
      [-22.6, -97],
      [-120, -97],
    ],
    0.04,
    { sd: 16 },
  );
  for (const x of GANG) {
    garis(
      8,
      0,
      [
        [x, 11.6],
        [x, -75],
        [x, x === -92 ? -168 : -184.5],
      ],
      3.4,
      0.055,
      { sd: 4 },
    );
    datar(
      8,
      0,
      [
        [x - 1.7, 11.6],
        [x + 1.7, 11.6],
        [x + 2.4, 15],
        [x - 2.4, 15],
      ],
      0.1,
      { sd: 4 },
    );
  }
  for (const z of LORONG)
    garis(
      8,
      0,
      [
        [z === -118 ? -89 : -93.2, z],
        [-140, z],
        [-194, z],
      ],
      3.4,
      0.058,
      { sd: 5 },
    );
  // jalan utama di timur asrama diteruskan ke selatan
  datar(
    6,
    6,
    [
      [-78, 14.9],
      [-78, 20.9],
      [-140, 20.9],
      [-205, 20.9],
      [-205, 14.9],
      [-140, 14.9],
    ],
    0,
  );
  // kanstinnya terbuka di mulut gang asrama dan di mulut jalan kolam
  {
    const G = [...GANG].sort((a, b) => a - b);
    for (let i = 0; i <= G.length; i++)
      kanstin(
        [
          [i ? G[i - 1] + 2.4 : -205, 14.6],
          [G[i] === undefined ? -78 : G[i] - 2.4, 14.6],
        ],
        false,
        { sisi: 1, sd: 9 },
      );
  }
  kanstin(
    [
      [-194.5, 20.75],
      [-140, 20.75],
      [-78, 20.75],
    ],
    false,
    { sisi: -1, sd: 9 },
  );
  datar(
    6,
    5,
    [
      [-207, 20.7],
      [-194.6, 20.7],
      [-196.8, 23],
      [-203.2, 23],
      [-207, 21.4],
    ],
    0.002,
  );
  datar(
    8,
    0,
    [
      [-194.4, 20.8],
      [-78, 20.8],
      [-78, 22.1],
      [-195.4, 22.1],
    ],
    0.11,
    { sd: 2 },
  );
  datar(
    5,
    1,
    [
      [-205, 11.5],
      [-78, 11.5],
      [-78, 14.5],
      [-205, 14.5],
    ],
    0.09,
    { sd: 16 },
  );
  datar(
    7,
    1,
    [
      [-187, 22.1],
      [-94, 22.1],
      [-94, 30.6],
      [-187, 30.6],
    ],
    0.02,
    { sd: 1 },
  );
  // parkir di depan kantin
  datar(
    6,
    0,
    [
      [-87, -172],
      [-76, -160],
      [-43, -139.4],
      [-32, -125.7],
      [-42, -121.8],
      [-87, -121.8],
    ],
    0.06,
    { sd: 1 },
  );
  {
    const [x0, z0, x1, z1] = LAPANGAN;
    datar(
      5,
      1,
      [
        [x0, z0],
        [x1, z0],
        [x1, z1],
        [x0, z1],
      ],
      0.03,
      { sd: 13 },
    );
  }
  // pelat di sekitar bangunan Asrama Park, Dormitory Hall
  datar(
    7,
    0,
    [
      [-90, -80],
      [-90, -59],
      [-123, -59],
      [-123, -82],
      [-111, -82],
      [-111, -70],
      [-103, -70],
      [-103, -80],
    ],
    0.062,
    { e: () => [2.4, 2.4] },
  );
  datar(
    7,
    0,
    [
      [-196.8, 8],
      [-196.8, -53],
      [-205, -53],
      [-205, 8],
    ],
    0.062,
    { e: () => [2.4, 2.4] },
  );
}

// dipanggil dari buildings.js; shed = bangunan beratap miring satu arah
export function bangunanAsrama({ shed, box, polos, C, RM }) {
  // dinding plester kusam tanpa jendela: bentuk mukanya belum terekam, jadi tidak dikarang
  const f = ([x, z, , , r], a, y, e) => [
      x + a * Math.cos(r) + e * Math.sin(r),
      y,
      z - a * Math.sin(r) + e * Math.cos(r),
    ],
    n = ([, , , , r], a, h, e) => {
      const l = Math.hypot(a, h, e);
      return [(a * Math.cos(r) + e * Math.sin(r)) / l, h / l, (-a * Math.sin(r) + e * Math.cos(r)) / l];
    };
  const tembok = (B, tinggi, c) => {
    const [, , w, d] = B,
      W = w / 2,
      D = d / 2,
      k = c.map(v => v * 1.5),
      b = k.map(v => v * 0.72),
      pt = (L, N) => {
        const [p, q] = L,
          m = Math.max(1, Math.round(Math.hypot(p[0] - q[0], p[1] - q[1]) / 7));
        RM.ubin(
          [f(B, p[0], -0.2, p[1]), f(B, q[0], -0.2, q[1]), f(B, q[0], tinggi, q[1]), f(B, p[0], tinggi, p[1])],
          N,
          12,
          k,
          m,
          1,
          b,
        );
      };
    for (const s of [-1, 1]) {
      pt(
        [
          [-W * s, s * D],
          [W * s, s * D],
        ],
        n(B, 0, 0, s),
      );
      pt(
        [
          [s * W, s * D],
          [s * W, -s * D],
        ],
        n(B, s, 0, 0),
      );
    }
  };
  // atap pelana memanjang searah d: dua atap miring yang bertemu di tengah
  const pelana = (B, rendah, puncak, c, sel, atap) => {
    const [x, z, w, d, r] = B,
      a = (Math.cos(r) * w) / 4,
      b = (-Math.sin(r) * w) / 4;
    tembok(B, rendah, c);
    shed(x - a, z - b, w / 2, d, rendah, puncak, r, c, sel, atap, 1);
    shed(x + a, z + b, w / 2, d, puncak, rendah, r, c, sel, atap, 1);
    for (const e of [-1, 1]) {
      const q = e * (d / 2 - 0.02);
      RM.bidang(
        [f(B, -w / 2, rendah, q), f(B, w / 2, rendah, q), f(B, 0, puncak, q)],
        n(B, 0, 0, e),
        12,
        c.map(v => v * 1.5),
        [0, 1, 0.4, 0.9],
      );
    }
  };
  const miring = (B, hd, hb, c, sel, atap) => {
    tembok(B, Math.min(hd, hb), c);
    shed(B[0], B[1], B[2], B[3], hd, hb, B[4], c, sel, atap, 1);
  };
  const terbuka = (B, hd, hb, sel, atap) => shed(B[0], B[1], B[2], B[3], hd, hb, B[4], putih, sel, atap, 1);
  const krem = C('#c6bba8'),
    putih = C('#d9d8d3');
  pelana(KANTIN, 4.2, 6.4, krem, 1, C('#b9a893'));
  pelana(MART, 3.6, 5, putih, 1, C('#a9a49b'));
  pelana(AULA, 4.2, 6, krem, 1, C('#cfc4b2'));
  miring(KOMPOS, 3.2, 3.8, putih, 1, C('#d8d5cd')); // Dormitory Hall dan TJ Mart; pengelolaan kompos
  pelana(TAMAN[0], 3.6, 3.6, putih, 1, C('#b3b3b0'));
  miring(TAMAN[1], 3.2, 3.6, putih, 1, C('#a9a9a6'));
  miring(TAMAN[2], 3.2, 3.6, putih, 1, C('#bdbcb8'));
  terbuka(KIOS[0], 2.8, 3.2, 1, C('#cdc2b0'));
  terbuka(KIOS[1], 2.8, 3.2, 2, C('#a9817c'));
  // gawang dan pagar lapangan bola: lihat tengah.js
  // bangku di sepanjang lorong
  for (const [x, z, r] of [
    [-101, -53, 0],
    [-116, -53, 0],
    [-134, -115, 0],
    [-151, -121, 0],
    [-168, -53, 0],
    [-103, -115, 0],
  ])
    box(polos, x, 0, z, 1.1, 0.42, 0.5, r, C('#a3282c'), 'b');
}

// [x, z, skala, warna, putar]; letaknya diacak tetap supaya sama di setiap perangkat
export function pohonAsrama() {
  let s = 77;
  const R = (a, b) => {
    s = Math.imul(s ^ (s >>> 15), 1 | s);
    s ^= s + Math.imul(s ^ (s >>> 7), 61 | s);
    return a + (b - a) * (((s ^ (s >>> 14)) >>> 0) / 4294967296);
  };
  const kecil = [],
    besar = [],
    hijau = () => {
      const k = R(0.34, 0.56);
      return [k * R(0.95, 1.1), k * 0.95, k * R(0.9, 1.15)];
    };
  const dekatBangunan = (x, z) =>
    GEDUNG.some(g => Math.abs(x - g[0]) < 11.6 && Math.abs(z - g[1]) < 27.4) ||
    GEDUNG.some(g => {
      const e = g[3] ? 1 : -1;
      return Math.abs(x - g[0] - e * 13) < 5 && Math.abs(z - g[1]) < 6;
    });
  const bersih = (x, z) =>
    !dekatBangunan(x, z) &&
    GANG.every(g => Math.abs(x - g) > 1.9) &&
    LORONG.every(l => Math.abs(z - l) > 1.9) &&
    !(x > -124 && x < -89 && z > -83 && z < -57);
  // rapat di gang antar punggung gedung, jarang di halaman yang berhadapan teras
  for (const [x, jarak] of [
    [-92, 13],
    [-126, 9.5],
    [-160, 17],
    [-194, 11],
  ])
    for (const e of [-1, 1])
      for (let z = 7 + e * 2; z > -182; z -= jarak * R(0.8, 1.25)) {
        const X = x + e * R(2.6, 4),
          Z = z + R(-1, 1);
        if (x === -92 && Z < -112) continue;
        if (x === -194 && e < 0 && Z > -54) continue;
        if (bersih(X, Z)) kecil.push([X, Z, R(1.1, 1.75), hijau(), R(0, 6.28)]);
      }
  for (const z of [-118, -184.5])
    for (const e of [-1, 1])
      for (let x = -98; x > -192; x -= 11 * R(0.8, 1.3)) {
        const X = x,
          Z = z + e * R(2.6, 4.4);
        if (bersih(X, Z)) kecil.push([X, Z, R(1.1, 1.8), hijau(), R(0, 6.28)]);
      }
  // Asrama Park: pohon besar yang rimbun
  for (const [x, z] of [
    [-98, -88],
    [-99, -99],
    [-110, -90],
    [-108, -104],
    [-119, -95],
    [-118, -107],
    [-104, -112],
  ])
    besar.push([x, z, R(0.55, 0.8), hijau().map(v => v * 0.7), R(0, 6.28)]);
  for (let i = 0; i < 9; i++)
    besar.push([R(-203, -198), -62 - i * 14 + R(-3, 3), R(0.55, 0.8), hijau().map(v => v * 0.7), R(0, 6.28)]);
  return { kecil, besar };
}

// pohon yang di foto drone menutup sela gedung dan Asrama Park, ditambahkan di antara pohon lama (Tinggi dan Ultra, ditanam timur.js)
export function rimbunAsrama() {
  let s = 4099;
  const R = (a = 0, b = 1) => {
      s = (s * 16807) % 2147483647;
      return a + ((b - a) * s) / 2147483647;
    },
    P = pohonAsrama(),
    ada = [...P.kecil, ...P.besar].map(([x, z]) => [x, z]),
    besar = [],
    kecil = [];
  const boleh = (x, z, j) =>
    GEDUNG.every(g => Math.abs(x - g[0]) > 10.6 || Math.abs(z - g[1]) > 27) &&
    GEDUNG.every(g => {
      const e = g[3] ? 1 : -1;
      return Math.abs(x - g[0] - e * 13) > 6 || Math.abs(z - g[1]) > 6;
    }) &&
    GANG.every(g => Math.abs(x - g) > 2) &&
    LORONG.every(l => Math.abs(z - l) > 2) &&
    !(x > -124 && x < -89 && z > -84 && z < -56) &&
    ada.every(q => Math.hypot(q[0] - x, q[1] - z) > j);
  const warna = () => {
    const k = R(0.2, 0.34),
      t = R();
    return [k * (t < 0.2 ? 1.25 : 1), k * (t < 0.2 ? 1.12 : 1), k * R(0.75, 1)];
  };
  for (let i = 0; i < 900 && besar.length < 34; i++) {
    const [x0, x1, z0, z1] = i % 3 ? [-124, -90, -126, -84] : [-196, -90, -181, -50],
      x = R(x0, x1),
      z = R(z0, z1);
    if (!boleh(x, z, 4.4)) continue;
    ada.push([x, z]);
    besar.push([x, z, R(0.52, 0.92), R(0, 6.28), warna(), 0]);
  }
  for (let i = 0; i < 2600 && kecil.length < 96; i++) {
    const x = R(-199, -52),
      z = R(-184, 9);
    if (!boleh(x, z, 3.1) || (x > -88 && z < -112)) continue;
    ada.push([x, z]);
    kecil.push([x, z, R(0.8, 1.75), R(0, 6.28), warna().map(v => v * 1.45), 0.02]);
  }
  return { besar, kecil };
}
// tanah gundul, bekas injakan, dan rumput yang lebih lebat di halaman asrama: [x, z, jari-jari, lonjong, arah, jenis]
export function gundulAsrama() {
  let s = 90217;
  const R = (a = 0, b = 1) => {
      s = (s * 16807) % 2147483647;
      return a + ((b - a) * s) / 2147483647;
    },
    S = [];
  const kosong = (x, z, e = 0) =>
    GEDUNG.every(g => Math.abs(x - g[0]) > 10.9 + e || Math.abs(z - g[1]) > 26.4 + e) &&
    GEDUNG.every(g => {
      const k = g[3] ? 1 : -1;
      return Math.abs(x - g[0] - k * 11) > 5.5 || Math.abs(z - g[1]) > 4.5;
    }) &&
    GANG.every(g => Math.abs(x - g) > 1.9 + e) &&
    LORONG.every(l => Math.abs(z - l) > 1.9 + e) &&
    !(x > -29 && Math.abs(z + 18.7) < 4);
  for (let i = 0; i < 400 && S.length < 60; i++) {
    const x = R(-90, -26.6),
      z = R(-88, 9);
    if (kosong(x, z, 0.8)) S.push([x, z, R(0.4, 1.9), R(0.3, 0.8), R(0, 3.1), R()]);
  }
  return S;
}

// ---------- muka gedung asrama (Tinggi dan Ultra). Susunannya dari rekaman 16 dan 23 Juli 2026: di antara dua sirip merah ada
// jendela - teluk berisi dua jendela dan tangga kisi cokelat - jendela; tiap jendela sempit dan tegak, berambang tipis di atasnya.
// Bentuk ini menumpang di atas badan yang cahayanya sudah dipanggang; mukaLama() memilih segi empat lama yang digantikan.
// Tiap gedung beda isinya: tirai, daun jendela yang terbuka, AC, dan jemuran diundi di shader dari letak gedung dan nomor jendelanya.
const LB = 7.45,
  PJG = 24,
  TGH = 5.4,
  BUB = 16.9,
  MRG = 4.3 / LB,
  SIRIP0 = 1.75,
  KALA = (23.72 - SIRIP0) / 3,
  MAJU = 0.72,
  UJ = PJG + 1.12,
  LT = 3.12,
  atapY = x => BUB - MRG * Math.abs(x);
export const mukaLama = P => {
  // P = empat titik [x, y, z]
  const X = P.map(v => v[0]),
    Y = P.map(v => v[1]),
    Z = P.map(v => Math.abs(v[2])),
    dekat = Math.min(...X.map(Math.abs)),
    atas = Math.max(...Y);
  if (Math.max(...Z) > PJG + 0.65 && atas > BUB - 0.3) return true; // lis tepi atap di kedua ujung
  if (
    dekat < 7.2 &&
    Math.max(...X.map(Math.abs)) < 7.2 &&
    Math.max(...Z) < 2.6 &&
    atas < 15.4 &&
    Math.min(...Y) > 13.69
  )
    return true; // tandon dan ruang di bak atap: tiap gedung dapat susunannya sendiri di halamanAsrama()
  if (dekat < 7.34 || !(X.every(v => v > 0) || X.every(v => v < 0)) || atas < 0.25 || Math.min(...Z) > PJG + 0.01)
    return false;
  return !(X[0] < -8.3 && dekat > 8.3 && atas < 3.5 && Math.max(...Z) < 3.45); // teras masuk tetap
};
export function mukaAsrama(T, uv) {
  const buat = () => ({ p: [], n: [], u: [], c: [], j: [], a: [], i: [] }),
    M = buat(),
    A = buat(),
    U0 = uv('bersih', 0.5, 0.5),
    nol = [0, 0, 0, 0];
  const quad = (q, P, N, c, { j = nol, uj, a = nol, g } = {}) => {
    const o = q.p.length / 3,
      e = [0, 1, 2].map(k => P[1][k] - P[0][k]),
      f = [0, 1, 2].map(k => P[2][k] - P[0][k]),
      s = (e[1] * f[2] - e[2] * f[1]) * N[0] + (e[2] * f[0] - e[0] * f[2]) * N[1] + (e[0] * f[1] - e[1] * f[0]) * N[2];
    P.forEach((v, k) => {
      const t = g ? g[k] : 1;
      q.p.push(...v);
      q.n.push(...N);
      q.u.push(...U0);
      q.c.push(c[0] * t, c[1] * t, c[2] * t);
      q.j.push(j[0], j[1], uj ? uj[k][0] : j[2], uj ? uj[k][1] : j[3]);
      q.a.push(...(Array.isArray(a[0]) ? a[k] : a));
    });
    s > 0 ? q.i.push(o, o + 1, o + 2, o, o + 2, o + 3) : q.i.push(o, o + 2, o + 1, o, o + 3, o + 2);
  };
  const PUTIH = [0.8, 0.8, 0.79],
    AMBANG = [0.62, 0.61, 0.58],
    MERAH = [0.36, 0.04, 0.055],
    KISI = [0.15, 0.058, 0.046],
    GELAP = [0.03, 0.026, 0.024],
    PIPA = [0.6, 0.6, 0.57];
  // muka tegak menghadap s di x tetap; TB = dinding bercat pita (jenis 8 di shader)
  const TB = { j: [8, 0, 0, 0] },
    tegak = (s, x, z0, z1, y0, y1, c, o) =>
      y1 - y0 > 0.01 &&
      quad(
        M,
        [
          [s * x, y0, z0],
          [s * x, y0, z1],
          [s * x, y1, z1],
          [s * x, y1, z0],
        ],
        [s, 0, 0],
        c,
        o,
      );
  const kotak = (s, x0, x1, y0, y1, z0, z1, c, { bawah = true, atas = true, o } = {}) => {
    if (c === MERAH && y1 - y0 > 3) {
      const r = 0.045,
        q = 0.72,
        L = (a, b, na, nb) => {
          quad(
            M,
            [
              [s * x1, y0, a],
              [s * x1, y0, b],
              [s * x1, y1, b],
              [s * x1, y1, a],
            ],
            [s, 0, 0],
            c,
            { ...o, g: [1.06, 1.06, 1.06, 1.06] },
          );
          [na, nb, nb, na].forEach((v, k) => {
            const i = M.n.length - 12 + k * 3;
            M.n[i] = s * Math.sqrt(1 - v * v);
            M.n[i + 2] = v;
          });
        };
      L(z0, z0 + r, -q, 0);
      L(z1 - r, z1, 0, q);
      tegak(s, x1, z0 + r, z1 - r, y0, y1, c, o);
    } else tegak(s, x1, z0, z1, y0, y1, c, o);
    for (const [z, n] of [
      [z0, -1],
      [z1, 1],
    ])
      quad(
        M,
        [
          [s * x0, y0, z],
          [s * x1, y0, z],
          [s * x1, y1, z],
          [s * x0, y1, z],
        ],
        [0, 0, n],
        c,
        o,
      );
    if (atas)
      quad(
        M,
        [
          [s * x0, y1, z0],
          [s * x1, y1, z0],
          [s * x1, y1, z1],
          [s * x0, y1, z1],
        ],
        [0, 1, 0],
        c,
        o,
      );
    if (bawah)
      quad(
        M,
        [
          [s * x0, y0, z0],
          [s * x1, y0, z0],
          [s * x1, y0, z1],
          [s * x0, y0, z1],
        ],
        [0, -1, 0],
        c.map(v => v * 0.6),
        o,
      );
  };
  let no = 1;
  // satu lubang jendela selebar w setinggi h, kaca mundur 16 cm; daun jendelanya digantung di atas
  const jendela = (s, x, z, y, w, h) => {
    const d = 0.16,
      a = z - w / 2,
      b = z + w / 2,
      X = x - d,
      id = no++,
      k = [0.62, 0.61, 0.6];
    quad(
      M,
      [
        [s * X, y, a],
        [s * X, y, b],
        [s * X, y + h, b],
        [s * X, y + h, a],
      ],
      [s, 0, 0],
      [1, 1, 1],
      {
        j: [1, id, 0, 0],
        uj: [
          [-w / 2, -h / 2],
          [w / 2, -h / 2],
          [w / 2, h / 2],
          [-w / 2, h / 2],
        ],
        a: [w, h, 0, 0],
      },
    );
    for (const [e, n] of [
      [a, 1],
      [b, -1],
    ])
      quad(
        M,
        [
          [s * X, y, e],
          [s * x, y, e],
          [s * x, y + h, e],
          [s * X, y + h, e],
        ],
        [0, 0, n],
        k,
      );
    quad(
      M,
      [
        [s * X, y + h, a],
        [s * x, y + h, a],
        [s * x, y + h, b],
        [s * X, y + h, b],
      ],
      [0, -1, 0],
      k.map(v => v * 0.6),
    );
    quad(
      M,
      [
        [s * X, y, a],
        [s * x, y, a],
        [s * x, y, b],
        [s * X, y, b],
      ],
      [0, 1, 0],
      k,
    );
    if (w < 1) {
      const W = w - 0.05,
        H = h * 0.6,
        t = y + h - 0.02,
        x1 = x - 0.045;
      quad(
        M,
        [
          [s * x1, t - H, z - W / 2],
          [s * x1, t - H, z + W / 2],
          [s * x1, t, z + W / 2],
          [s * x1, t, z - W / 2],
        ],
        [s, 0, 0],
        [1, 1, 1],
        {
          j: [2, id, 0, 0],
          uj: [
            [-W / 2, -H / 2],
            [W / 2, -H / 2],
            [W / 2, H / 2],
            [-W / 2, H / 2],
          ],
          a: [s * x1, t, z, 0],
        },
      );
    }
    kotak(s, x, x + 0.52, y + h + 0.07, y + h + 0.16, z - w / 2 - 0.22, z + w / 2 + 0.22, AMBANG);
  };
  // lajur dinding dari z0 ke z1 dengan satu kolom jendela
  const lajur = (s, x, z0, z1, zc, w, tinggi, buka) => {
    const a = zc - w / 2,
      b = zc + w / 2,
      g = { ...TB };
    tegak(s, x, z0, a, 0, tinggi, PUTIH, g);
    tegak(s, x, b, z1, 0, tinggi, PUTIH, g);
    let y = 0;
    for (const [v, h] of buka) {
      tegak(s, x, a, b, y, v, PUTIH, g);
      jendela(s, x, zc, v, w, h);
      y = v + h;
    }
    tegak(s, x, a, b, y, tinggi, PUTIH, g);
  };
  // benda pilihan: di letak aslinya menciut jadi satu titik, dibesarkan shader kalau undiannya kena (peluang p)
  const pilihan = (jenis, p, c0, isi) => {
    const id = no++;
    isi((P, N, c, uj) => {
      const o = P.map(v => [v[0] - c0[0], v[1] - c0[1], v[2] - c0[2], p]);
      const q = M,
        k = q.p.length;
      quad(q, P, N, c, { j: [jenis, id, 0, 0], uj, a: o });
      for (let i = k; i < q.p.length; i += 3) {
        q.p[i] = c0[0];
        q.p[i + 1] = c0[1];
        q.p[i + 2] = c0[2];
      }
    });
  };
  const ac = (s, x, y, z, p) =>
    pilihan(4, p, [s * x, y, z], f => {
      const a = z - 0.4,
        b = z + 0.4,
        X0 = s * (x + 0.08),
        X1 = s * (x + 0.38),
        t = y + 0.56,
        c = [0.62, 0.62, 0.59];
      f(
        [
          [X1, y, a],
          [X1, y, b],
          [X1, t, b],
          [X1, t, a],
        ],
        [s, 0, 0],
        c,
        [
          [-0.4, -0.28],
          [0.4, -0.28],
          [0.4, 0.28],
          [-0.4, 0.28],
        ],
      );
      f(
        [
          [X0, t, a],
          [X1, t, a],
          [X1, t, b],
          [X0, t, b],
        ],
        [0, 1, 0],
        c,
        [9, 9, 9, 9].map(v => [v, v]),
      );
      f(
        [
          [X0, y, a],
          [X1, y, a],
          [X1, y, b],
          [X0, y, b],
        ],
        [0, -1, 0],
        c.map(v => v * 0.4),
        [9, 9, 9, 9].map(v => [v, v]),
      );
      for (const [e, n] of [
        [a, -1],
        [b, 1],
      ])
        f(
          [
            [X0, y, e],
            [X1, y, e],
            [X1, t, e],
            [X0, t, e],
          ],
          [0, 0, n],
          c.map(v => v * 0.9),
          [9, 9, 9, 9].map(v => [v, v]),
        );
    });
  const NOLU = [0, 1, 2, 3].map(() => [0, 0]);
  // rangka atap melendut di antara tumpuannya, paling dalam di tengah bentang; tepi yang bertemu tembok dan lis ujung tetap
  const lendut = (x, z) => {
    const t = Math.min(1, Math.max(0, (Math.abs(z) - TGH) / (PJG - 0.2 - TGH))),
      k = Math.sin(t * Math.PI);
    return (
      -k *
      (0.045 + 0.04 * Math.sin(t * 7.3 + (z > 0 ? 1.2 : 3.9)) + 0.018 * Math.sin(t * 19 + z)) *
      (1 - (0.45 * Math.abs(x)) / LB)
    );
  };
  const kain = (P, N, p, c0) =>
    pilihan(5, p, c0, f => {
      f(
        P,
        N,
        [1, 1, 1],
        [
          [0, 0],
          [1, 0],
          [1, 1],
          [0, 1],
        ],
      );
      f(
        P,
        N.map(v => -v),
        [0.8, 0.8, 0.8],
        [
          [0, 0],
          [1, 0],
          [1, 1],
          [0, 1],
        ],
      );
    });

  const LANTAI = k => [k * LT + 0.8, 1.34];
  for (const s of [-1, 1]) {
    const buka = [0, 1, 2, 3].map(LANTAI),
      X2 = LB + MAJU,
      at = 12.5,
      tb = atapY(X2) - 0.02;
    // tengah: satu jendela besar tiap lantai, pintu masuk di lantai dasar
    lajur(s, LB, -SIRIP0, SIRIP0, 0, 2.3, at, [[0.12, 2.35], ...[1, 2, 3].map(k => [k * LT + 0.42, 2.02])]);
    for (const h of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const z = f => h * (SIRIP0 + KALA * (i + f)),
          L = (x, a, b, c, t) => {
            const [p, q] = [z(a), z(b)].sort((m, n) => m - n);
            lajur(s, x, p, q, z(c), 0.68, t, buka);
          };
        L(LB, 0, 0.23, 0.13, at);
        L(LB, 0.77, 1, 0.87, at);
        L(X2, 0.23, 0.455, 0.345, tb);
        L(X2, 0.545, 0.77, 0.655, tb);
        for (const [f, n] of [
          [0.23, -h],
          [0.77, h],
        ])
          quad(
            M,
            [
              [s * LB, 0, z(f)],
              [s * X2, 0, z(f)],
              [s * X2, tb, z(f)],
              [s * LB, at, z(f)],
            ],
            [0, 0, n],
            PUTIH,
            TB,
          );
        // celah gelap di belakang tangga kisi, dan kisinya sendiri
        {
          const [a, b] = [z(0.455), z(0.545)].sort((m, n) => m - n);
          tegak(s, X2 - 0.5, a, b, 0, tb + 0.2, GELAP);
          for (const [e, n] of [
            [a, 1],
            [b, -1],
          ])
            quad(
              M,
              [
                [s * (X2 - 0.5), 0, e],
                [s * X2, 0, e],
                [s * X2, tb, e],
                [s * (X2 - 0.5), tb, e],
              ],
              [0, 0, n],
              PUTIH.map(v => v * 0.45),
              TB,
            );
          const c = (a + b) / 2,
            l = 0.37;
          for (const e of [-1, 1])
            for (const x of [X2 - 0.02, X2 + 0.34])
              kotak(s, x, x + 0.05, 0.35, tb - 0.12, c + e * l - 0.025, c + e * l + 0.025, KISI, {
                bawah: false,
                atas: false,
              });
          for (let y = 0.45; y < tb - 0.15; y += 0.165) {
            tegak(s, X2 + 0.36, c - l, c + l, y, y + 0.062, KISI);
            quad(
              M,
              [
                [s * (X2 - 0.02), y + 0.062, c - l],
                [s * (X2 + 0.36), y + 0.062, c - l],
                [s * (X2 + 0.36), y + 0.062, c + l],
                [s * (X2 - 0.02), y + 0.062, c + l],
              ],
              [0, 1, 0],
              KISI,
            );
          }
        }
        // sirip merah, talang, AC, jemuran
        const zs = z(1);
        if (i < 2) kotak(s, LB, LB + 0.34, 0.3, atapY(LB + 0.34) - 0.02, zs - 0.23, zs + 0.23, MERAH, { atas: false });
        else
          kotak(s, LB, LB + 0.34, 0, atapY(LB + 0.34) - 0.02, h > 0 ? 23.45 : -24.02, h > 0 ? 24.02 : -23.45, MERAH, {
            atas: false,
          });
        kotak(s, LB, LB + 0.1, 0.15, 12, z(0.055) - 0.05, z(0.055) + 0.05, PIPA, { bawah: false, atas: false });
        for (let k = 0; k < 4; k++) {
          ac(s, LB, k * LT + (k ? 0.12 : 0.18), z(0.87), k ? 0.2 : 0.4);
          ac(s, X2, k * LT + 0.14, z(0.31), k ? 0.11 : 0.2);
          if (k)
            for (const [f, x] of [
              [0.345, X2],
              [0.655, X2],
              [0.13, LB],
            ])
              for (const e of [-1, 1]) {
                const y = k * LT + 0.82,
                  c = z(f) + e * 0.17,
                  w = 0.14,
                  x1 = s * (x + 0.05);
                kain(
                  [
                    [x1 + s * 0.03, y - 0.58, c - w],
                    [x1 + s * 0.03, y - 0.58, c + w],
                    [x1, y, c + w],
                    [x1, y, c - w],
                  ],
                  [s, 0, 0],
                  0.075,
                  [x1, y, c],
                );
              }
        }
      }
      kotak(s, LB, LB + 0.34, 0.3, 15.95, h * SIRIP0 - 0.23, h * SIRIP0 + 0.23, MERAH, {});
    }
    // mahkota merah: lebih tinggi dari badan lamanya, ambang bawahnya di atas jendela lantai empat
    {
      const x0 = 7.6,
        x1 = X2 + 0.1,
        y0 = 12.02,
        y1 = 15.85;
      kotak(
        s,
        x0,
        x1,
        y0,
        y1,
        -TGH - 0.04,
        TGH + 0.04,
        MERAH.map(v => v * 0.8),
      );
      tegak(
        -s,
        -x0,
        -TGH,
        TGH,
        13.7,
        y1,
        PUTIH.map(v => v * 0.8),
      );
      for (const e of [-1, 1]) {
        kotak(s, x1, x1 + 0.16, y0, y1 + 0.08, e * SIRIP0 - 0.24, e * SIRIP0 + 0.24, MERAH);
        kotak(s, x1, x1 + 0.16, y0, y1 + 0.08, e * (TGH - 0.78) - 0.66, e * (TGH - 0.78) + 0.66, MERAH);
      }
      kotak(s, x0 - 0.04, x1 + 0.06, y1, y1 + 0.07, -TGH - 0.08, TGH + 0.08, [0.4, 0.3, 0.28]);
    }
    // atap: tepi panjang menaungi teluk, tepi pendek di atas sirip
    for (const h of [-1, 1]) {
      const Z = [[TGH - 0.05, SIRIP0 + KALA * 0.88, 1]];
      for (let i = 0; i < 3; i++) {
        if (i) Z.push([SIRIP0 + KALA * (i + 0.12), SIRIP0 + KALA * (i + 0.88), 1]);
        Z.push([SIRIP0 + KALA * (i + 0.88), i < 2 ? SIRIP0 + KALA * (i + 1.12) : UJ, 0]);
      }
      const N = (v => {
          const l = Math.hypot(...v);
          return v.map(q => q / l);
        })([s * MRG, 1, 0]),
        LIS = [0.2, 0.035, 0.038];
      for (const [z0, z1, p] of Z) {
        const e = LB + (p ? 1.22 : 0.52),
          a = h * z0,
          b = h * z1,
          y = atapY(e) + 0.1,
          nz = Math.max(1, Math.round((z1 - z0) / 1.5));
        for (let k = 0; k < nz; k++) {
          const c = a + ((b - a) * k) / nz,
            d = a + ((b - a) * (k + 1)) / nz,
            X = [0, 2.6, 5.4, e];
          for (let i = 0; i < 3; i++) {
            const g0 = 1.02 - 0.03 * i,
              P = (x, z) => [s * x, atapY(x) + 0.1 + lendut(x, z), z];
            quad(A, [P(X[i], c), P(X[i], d), P(X[i + 1], d), P(X[i + 1], c)], N, [1, 1, 1], {
              g: [g0, g0, g0 - 0.03, g0 - 0.03],
            });
          }
          const yc = y + lendut(e, c),
            yd = y + lendut(e, d);
          quad(
            M,
            [
              [s * e, yc - 0.2, c],
              [s * e, yd - 0.2, d],
              [s * e, yd, d],
              [s * e, yc, c],
            ],
            [s, 0, 0],
            LIS,
          );
        }
        quad(
          M,
          [
            [s * (LB - 0.1), atapY(LB - 0.1) - 0.1, a],
            [s * (LB - 0.1), atapY(LB - 0.1) - 0.1, b],
            [s * e, y - 0.2, b],
            [s * e, y - 0.2, a],
          ],
          [0, -1, 0],
          [0.2, 0.17, 0.15],
        );
        if (p)
          for (const c of [a, b])
            for (const n of [-1, 1])
              quad(
                M,
                [
                  [s * LB, atapY(LB) + 0.1, c],
                  [s * e, y, c],
                  [s * e, y - 0.2, c],
                  [s * LB, atapY(LB) - 0.1, c],
                ],
                [0, 0, n],
                LIS,
              );
      }
      const zu = h * UJ,
        e = LB + 0.52;
      quad(
        M,
        [
          [0, BUB + 0.12, zu],
          [s * e, atapY(e) + 0.12, zu],
          [s * e, atapY(e) - 0.22, zu],
          [0, BUB - 0.22, zu],
        ],
        [0, 0, h],
        LIS,
      );
      quad(
        M,
        [
          [0, BUB - 0.12, h * PJG],
          [0, BUB - 0.12, zu],
          [s * e, atapY(e) - 0.14, zu],
          [s * e, atapY(e) - 0.14, h * PJG],
        ],
        [0, -1, 0],
        [0.62, 0.61, 0.58],
      ); /* plafon putih di bawah juluran */
      {
        const zd = h * (TGH - 0.06),
          xb = (BUB - 14.6) / MRG;
        quad(
          M,
          [
            [0, 14.6, zd],
            [s * xb, 14.6, zd],
            [0, BUB + 0.02, zd],
            [0, BUB + 0.02, zd],
          ],
          [0, 0, -h],
          [0.66, 0.655, 0.63],
        );
        quad(
          M,
          [
            [0, BUB + 0.13, zd - h * 0.02],
            [s * xb, 14.73, zd - h * 0.02],
            [s * xb, 14.5, zd - h * 0.02],
            [0, BUB - 0.1, zd - h * 0.02],
          ],
          [0, 0, -h],
          LIS,
        );
      } /* segitiga penutup di atas bak: dulu bolong tembus ke halaman */
    }
  }
  // bubungan: genteng penutup satu-satu, saling tindih, tidak persis segaris; adukan semennya terlihat di beberapa
  // sela. Tepi miring di kedua ujung bergenteng juga
  {
    const no0 = no;
    no = 5001;
    /* nomor sendiri: undian antena, pemanas air, AC, dan jemuran sesudahnya tidak bergeser */ let r = 20926;
    const Ra = (a = 0, b = 1) => {
        r = (r * 16807) % 2147483647;
        return a + ((b - a) * r) / 2147483647;
      },
      GT = [
        [0.15, 0.072, 0.054],
        [0.115, 0.056, 0.044],
        [0.18, 0.092, 0.07],
        [0.135, 0.078, 0.062],
        [0.092, 0.05, 0.042],
      ],
      warna = () => {
        const c = GT[Math.floor(Ra(0, 5))],
          k = Ra(0.85, 1.15);
        return c.map(v => v * k);
      };
    for (const h of [-1, 1]) {
      for (let z = TGH + 0.02, k = 0; z < UJ - 0.08; z += 0.43, k++) {
        const c = warna(),
          x = Ra(-0.016, 0.016),
          y = BUB + 0.1 + lendut(0, h * z),
          t = Ra(-0.007, 0.01),
          g = Ra(-0.012, 0.012),
          w0 = 0.175,
          w1 = 0.15,
          z0 = h * z,
          z1 = h * (z + 0.47),
          a = y + 0.075 + t + (Ra() < 0.05 ? 0.03 : 0),
          b = y + 0.045 + t;
        for (const s of [-1, 1]) {
          quad(
            M,
            [
              [x, a, z0],
              [x + g, b, z1],
              [x + g + s * w1, b - 0.105, z1],
              [x + s * w0, a - 0.118, z0],
            ],
            [s * 0.55, 0.83, 0],
            c,
          );
          quad(
            M,
            [
              [x, a, z0],
              [x + s * w0, a - 0.118, z0],
              [x + s * w0, a - 0.15, z0],
              [x, a - 0.04, z0],
            ],
            [0, 0, -h],
            c.map(v => v * 0.45),
          );
          if (Ra() < 0.3) {
            const m = Ra(0.2, 0.34);
            quad(
              M,
              [
                [s * w1 * 0.9, y - 0.07, z0],
                [s * w1 * 0.9, y - 0.07, z1],
                [s * (w0 + Ra(0.02, 0.06)), y - 0.1, z1],
                [s * (w0 + Ra(0.02, 0.06)), y - 0.1, z0],
              ],
              [s * 0.5, 0.86, 0],
              [m, m * 0.97, m * 0.92],
            );
          }
        }
      }
      for (const s of [-1, 1]) {
        for (let x = 0.2, k = 0; x < LB + 0.45; x += 0.4) {
          const c = warna(),
            x1 = x + 0.45,
            z0 = h * (UJ + 0.04 + Ra(-0.008, 0.008)),
            z1 = h * (UJ - 0.17),
            q = Ra(0.03, 0.045),
            y = v => atapY(v) + 0.1;
          quad(
            M,
            [
              [s * x, y(x) + q - 0.012, z0],
              [s * x1, y(x1) + q + 0.018, z0],
              [s * x1, y(x1) + q + 0.018, z1],
              [s * x, y(x) + q - 0.012, z1],
            ],
            [s * 0.5, 0.86, 0],
            c,
          );
          quad(
            M,
            [
              [s * x, y(x) - 0.07, z0],
              [s * x1, y(x1) - 0.05, z0],
              [s * x1, y(x1) + q + 0.018, z0],
              [s * x, y(x) + q - 0.012, z0],
            ],
            [0, 0, h],
            c.map(v => v * 0.8),
          );
        }
        // talang lembah seng di pertemuan atap dengan bak merah
        {
          const z0 = h * (TGH + 0.05),
            z1 = h * (TGH + 0.27),
            P = (x, z, d) => [s * x, atapY(x) + 0.1 + d, z];
          for (let i = 0; i < 4; i++) {
            const a = 0.1 + (i * (LB + 0.9)) / 4,
              b = 0.1 + ((i + 1) * (LB + 0.9)) / 4,
              g = 0.16 + (0.05 * ((i * 7 + (s > 0) * 3) % 4)) / 3;
            quad(
              M,
              [P(a, z0, 0.025), P(b, z0, 0.025), P(b, z1, 0.03), P(a, z1, 0.03)],
              [s * 0.5, 0.86, 0],
              i % 3 === 2 ? [0.17, 0.095, 0.065] : [g, g, g * 0.97],
            );
          }
        }
        // keping melorot, terangkat, atau pernah diganti: tiap gedung kena di tempat lain
        for (let i = 0; i < 12; i++) {
          const z = h * Ra(TGH + 1, PJG - 0.4),
            x = Ra(0.6, LB - 0.3),
            mi = Ra(-0.1, 0.1),
            pj = Ra(0.26, 0.5),
            c =
              Ra() < 0.35
                ? [0.19, 0.096, 0.069].map(v => v * Ra(0.8, 1.1))
                : Ra() < 0.5
                  ? [0.082, 0.05, 0.041]
                  : warna(),
            y = atapY(x) + 0.1 + lendut(x, z);
          pilihan(7, 0.34, [s * x, y, z], f => {
            const P = (u, v) => {
              const X = x + u * 0.4 * 0.88 - v * mi,
                Z = z + v * pj + u * mi;
              return [s * X, atapY(X) + 0.1 + lendut(X, Z) + 0.018 + 0.028 * (u > 0), Z];
            };
            f([P(0, 0), P(0, 1), P(1, 1), P(1, 0)], [s * 0.5, 0.86, 0], c, NOLU);
            const a = P(1, 0),
              b = P(1, 1);
            f([a, b, [b[0], b[1] - 0.05, b[2]], [a[0], a[1] - 0.05, a[2]]], [s, 0, 0], [0.045, 0.032, 0.028], NOLU);
          });
        }
      }
    }
    no = no0;
  }
  // balkon tangga di kedua ujung: jemuran dan AC
  for (const h of [-1, 1])
    for (let k = 1; k < 4; k++)
      for (let i = 0; i < 5; i++) {
        const x = -1.2 + i * 0.46,
          y = k * LT + 1.0,
          z = h * (PJG + 1.42),
          w = 0.17 + (0.05 * ((i * 5 + k) % 3)) / 2,
          t = 0.55 + 0.1 * ((i * 7 + k * 3) % 5);
        kain(
          [
            [x - w, y - t, z],
            [x + w, y - t, z],
            [x + w, y, z],
            [x - w, y, z],
          ],
          [0, 0, h],
          0.44,
          [x, y, z],
        );
      }
  // pipa air tempel, rak jemur besi di luar jendela, dan pemanas air di genteng
  const balokP = (f, x0, x1, y0, y1, z0, z1, c, bawah) => {
    f(
      [
        [x0, y0, z1],
        [x1, y0, z1],
        [x1, y1, z1],
        [x0, y1, z1],
      ],
      [0, 0, 1],
      c,
      NOLU,
    );
    f(
      [
        [x0, y0, z0],
        [x1, y0, z0],
        [x1, y1, z0],
        [x0, y1, z0],
      ],
      [0, 0, -1],
      c,
      NOLU,
    );
    f(
      [
        [x1, y0, z0],
        [x1, y0, z1],
        [x1, y1, z1],
        [x1, y1, z0],
      ],
      [1, 0, 0],
      c,
      NOLU,
    );
    f(
      [
        [x0, y0, z0],
        [x0, y0, z1],
        [x0, y1, z1],
        [x0, y1, z0],
      ],
      [-1, 0, 0],
      c,
      NOLU,
    );
    f(
      [
        [x0, y1, z0],
        [x1, y1, z0],
        [x1, y1, z1],
        [x0, y1, z1],
      ],
      [0, 1, 0],
      c.map(v => v * 1.05),
      NOLU,
    );
    if (bawah)
      f(
        [
          [x0, y0, z0],
          [x1, y0, z0],
          [x1, y0, z1],
          [x0, y0, z1],
        ],
        [0, -1, 0],
        c.map(v => v * 0.5),
        NOLU,
      );
  };
  for (const s of [-1, 1])
    for (const h of [-1, 1])
      for (let i = 0; i < 3; i++) {
        const z0 = h * (SIRIP0 + KALA * (i + 0.905)),
          z1 = h * (SIRIP0 + KALA * (i + 0.5)); // pipa air bersih tambahan dan kotak panel
        pilihan(7, 0.4, [s * (LB + 0.05), 0, z0], f => {
          const a = s * (LB + 0.02),
            b = s * (LB + 0.075),
            c = [
              [0.42, 0.42, 0.4],
              [0.1, 0.16, 0.24],
              [0.3, 0.29, 0.26],
            ][(i + (h > 0)) % 3];
          balokP(f, Math.min(a, b), Math.max(a, b), 0.2, 11.6 - i * 3.1, z0 - 0.028, z0 + 0.028, c);
        });
        pilihan(7, 0.22, [s * (LB + MAJU + 0.25), (1 + i) * LT + 0.7, z1 + 1.5], f => {
          const y = (1 + i) * LT + 0.62,
            z = z1 + 1.5,
            x0 = s * (LB + MAJU + 0.02),
            x1 = s * (LB + MAJU + 0.62),
            c = [0.21, 0.2, 0.19];
          for (const e of [-0.55, 0.55])
            balokP(f, Math.min(x0, x1), Math.max(x0, x1), y, y + 0.03, z + e - 0.015, z + e + 0.015, c);
          for (const q of [0.2, 0.4, 0.6]) {
            const X = s * (LB + MAJU + q);
            balokP(f, X - 0.012, X + 0.012, y + 0.01, y + 0.035, z - 0.56, z + 0.56, c);
          }
        });
        if (i)
          for (let q = 0; q < 3; q++) {
            const y = (1 + i) * LT + 0.63,
              X = s * (LB + MAJU + 0.2 + 0.2 * q),
              z = z1 + 1.15 + q * 0.3;
            kain(
              [
                [X, y - 0.62, z - 0.17],
                [X, y - 0.62, z + 0.17],
                [X, y, z + 0.17],
                [X, y, z - 0.17],
              ],
              [s, 0, 0],
              0.13,
              [X, y, z],
            );
          }
      }
  for (const [s, z] of [
    [1, 9.5],
    [-1, -13],
  ])
    pilihan(6, 0.28, [s * 3, atapY(3) + 0.2, z], f => {
      const P = (x, z, d) => [s * x, atapY(x) + d, z],
        k = [0.07, 0.085, 0.11];
      f(
        [P(1.9, z - 1, 0.24), P(1.9, z + 1, 0.24), P(3.7, z + 1, 0.24), P(3.7, z - 1, 0.24)],
        [s * 0.5, 0.86, 0],
        k,
        NOLU,
      );
      f(
        [P(3.7, z - 1, 0.1), P(3.7, z + 1, 0.1), P(3.7, z + 1, 0.24), P(3.7, z - 1, 0.24)],
        [s, 0, 0],
        [0.3, 0.3, 0.3],
        NOLU,
      );
      balokP(
        f,
        Math.min(s * 1.4, s * 1.85),
        Math.max(s * 1.4, s * 1.85),
        atapY(1.6) + 0.2,
        atapY(1.6) + 0.62,
        z - 1.05,
        z + 1.05,
        [0.42, 0.42, 0.41],
      );
    });
  // antena televisi dan pipa buang di atap
  for (const [x, z, t] of [
    [0.2, -11, 2.6],
    [-0.3, 15.5, 2.1],
    [3.2, 2.2, 3.4],
  ]) {
    const y = x > 2 ? 15.3 : BUB;
    pilihan(6, 0.42, [x, y, z], f => {
      const c = [0.3, 0.3, 0.3],
        b = (x0, x1, y0, y1, z0, z1) => {
          f(
            [
              [x0, y0, z1],
              [x1, y0, z1],
              [x1, y1, z1],
              [x0, y1, z1],
            ],
            [0, 0, 1],
            c,
          );
          f(
            [
              [x0, y0, z0],
              [x1, y0, z0],
              [x1, y1, z0],
              [x0, y1, z0],
            ],
            [0, 0, -1],
            c,
          );
          f(
            [
              [x1, y0, z0],
              [x1, y0, z1],
              [x1, y1, z1],
              [x1, y1, z0],
            ],
            [1, 0, 0],
            c,
          );
          f(
            [
              [x0, y0, z0],
              [x0, y0, z1],
              [x0, y1, z1],
              [x0, y1, z0],
            ],
            [-1, 0, 0],
            c,
          );
        };
      b(x - 0.03, x + 0.03, y, y + t, z - 0.03, z + 0.03);
      b(x - 0.02, x + 0.02, y + t - 0.1, y + t - 0.05, z - 0.1, z + 1.3);
      for (let i = 0; i < 6; i++)
        b(x - 0.42 + i * 0.03, x + 0.42 - i * 0.03, y + t - 0.09, y + t - 0.06, z + i * 0.22, z + 0.025 + i * 0.22);
    });
  }

  const geo = q => {
    const g = new T.BufferGeometry(),
      F = T.Float32BufferAttribute;
    g.setAttribute('position', new F(q.p, 3));
    g.setAttribute('normal', new F(q.n, 3));
    g.setAttribute('uv', new F(q.u, 2));
    g.setAttribute('color', new F(q.c, 3));
    if (q === M) {
      g.setAttribute('jm', new F(q.j, 4));
      g.setAttribute('gs', new F(q.a, 4));
    }
    g.setIndex(q.i);
    return g;
  };
  return { muka: geo(M), atap: geo(A) };
}
// jm = jenis, nomor, letak di bidang (m); gs = ukuran kaca | engsel | geseran dan peluang
export function shaderMuka(s) {
  s.vertexShader = s.vertexShader
    .replace(
      '#include <common>',
      `#include <common>
attribute vec4 jm; attribute vec4 gs; varying vec2 vJu; varying vec3 vJp; flat varying vec4 vJk; flat varying vec2 vJs;`,
    )
    .replace(
      '#include <beginnormal_vertex>',
      `#include <beginnormal_vertex>
        vec2 jO = vec2( 0.0 );
#ifdef USE_INSTANCING
        jO = floor( instanceMatrix[3].xz * 3.0 );
#endif
        float jH = fract( sin( dot( vec3( jO, jm.y ), vec3( 12.9898, 78.233, 37.719 ) ) ) * 43758.5453 ),
          jU = fract( sin( dot( jO, vec2( 41.37, 17.93 ) ) ) * 9271.31 ),
          jA = jm.x == 2.0 && jH < .14 + .26 * jU ? .16 + .75 * fract( jH * 311.7 ) : 0.0;
        if ( jA > 0.0 ) objectNormal = vec3( objectNormal.x * cos( jA ), - sin( jA ), 0.0 );
        vJk = vec4( jm.x, jH, jU, jA );
        vJu = jm.zw;
        vJs = gs.xy;`,
    )
    .replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
        if ( jA > 0.0 ) {
          vec2 d = transformed.xy - gs.xy;
          float e = sign( gs.x );
          transformed.xy = gs.xy + vec2( d.x * cos( jA ) - e * d.y * sin( jA ), d.y * cos( jA ) + e * d.x * sin( jA ) );
        }
        else if ( jm.x > 3.5 && jm.x < 7.5 ) transformed += gs.xyz * step( jH, gs.w * ( .45 + 1.1 * jU ) );
        vJp = transformed;`,
    );
  s.fragmentShader = s.fragmentShader
    .replace(
      '#include <common>',
      '#include <common>\nvarying vec2 vJu; varying vec3 vJp; flat varying vec4 vJk; flat varying vec2 vJs;',
    )
    .replace(
      '#include <color_fragment>',
      `#include <color_fragment>
        float jKaca = 0.0;
        {
          float j1 = fract( vJk.y * 57.31 ), j2 = fract( vJk.y * 193.7 ), j3 = fract( vJk.y * 711.1 ),
            jw = fwidth( vJu.x ) + fwidth( vJu.y );
          if ( vJk.x > .5 && vJk.x < 2.5 ) {
            bool bs = vJk.x > 1.5;
            vec2 z = bs ? vec2( .63, .804 ) : vJs, q = z * .5 - abs( vJu );
            float lk = min( q.x, q.y ), bk = 1.0 - smoothstep( .038, .038 + jw, lk );
            if ( ! bs ) {
              if ( z.x > 1.5 ) {
                bk = max( bk, 1.0 - smoothstep( .028, .028 + jw, abs( abs( vJu.x ) - .385 ) ) );
                bk = max( bk, 1.0 - smoothstep( .028, .028 + jw, abs( vJu.y - z.y * .20 ) ) );
              }
              else bk = max( bk, 1.0 - smoothstep( .022, .022 + jw, abs( vJu.y + z.y * .10 ) ) );
            }
            // kamar gelap; sebagian bertirai, dari balik kaca warnanya redup
            vec3 r = vec3( .0105, .0100, .0098 ) * ( .7 + .9 * smoothstep( - .5, .5, - vJu.y / z.y ) );
            float ty = vJk.z * .38 + .34,
              lp = .5 + .5 * sin( vJu.x * 78.0 + j2 * 9.0 + 2.2 * sin( vJu.x * 21.0 + j3 * 6.0 ) );
            // lampu kamar menyala
            if ( j1 > .955 ) r = vec3( .30, .255, .17 ) * ( .55 + .6 * smoothstep( - .5, .5,
              vJu.y / z.y ) ) * ( .7 + .3 * step( - .1, vJu.x * ( j2 - .5 ) * 9.0 ) );
            if ( j1 < ty ) {
              vec3 t = j2 < .34 ? vec3( .17, .150, .115 ) : j2 < .52 ? vec3( .13, .135, .135 ) : j2 < .66 ? vec3( .125,
                .078, .062 ) : j2 < .80 ? vec3( .062, .085, .098 ) : j2 < .9 ? vec3( .085, .095, .062 ) : vec3( .22,
                .215, .20 );
              float tp = j3 < .45 ? 1.0 : j3 < .75 ? step( ( j2 - .5 ) * z.x * .5,
                vJu.x * ( j2 > .5 ? 1.0 : - 1.0 ) + z.x * .02 ) : step( z.y * ( j2 - .55 ), vJu.y );
              t *= .70 + 1.25 * j3 * j3;
              float mb = j2 < .30 ? 1.0 - .55 * smoothstep( .30, .5,
                abs( fract( vJu.y * 15.0 ) - .5 ) ) * ( 1.0 - smoothstep( .10, .35, jw * 15.0 ) ) : .42 + .62 * lp;
              r = mix( r, t * mb * ( .62 + .5 * smoothstep( - .5, .5, vJu.y / z.y ) ), tp * .9 );
            }
            if ( bs ) r += .010 + .030 * j2 * j2; // daun yang terbuka lebih berdebu
            // debu di kaca, tebal di bibir bawah
            r += vec3( .020, .021, .021 ) * j3 * j3 + .035 * smoothstep( .10, .0, q.y ) * j2;
            // barang di ambang
            if ( ! bs && j3 > .90 && vJu.y < - z.y * .24 ) r = mix( r, vec3( .10, .09, .08 ) * ( .4 + j2 ),
              step( abs( vJu.x - ( j1 - .5 ) * .3 ), .10 + .09 * j2 ) * .8 );
            {
              vec3 ks = mix( vec3( .034, .029, .026 ), vec3( .085, .080, .074 ), smoothstep( .0, .035,
                bk > .5 ? .038 - lk : 0.0 ) * .7 );
              r *= 1.0 - .55 * smoothstep( .16, .038, ( z.y * .5 - vJu.y ) ) * float( ! bs );
              diffuseColor.rgb = mix( r, ks, bk );
            }
            /* bibir kusen kena cahaya, ambang atas menaungi kaca */ jKaca = 1.0 - bk * .8;
          }
          else if ( vJk.x == 4.0 ) {
            diffuseColor.rgb *= .72 + .34 * j1;
            if ( abs( vJu.x ) < 1.0 ) {
              float d = length( vJu - vec2( - .08, 0.0 ) ), kp = 1.0 - smoothstep( .215, .215 + jw, d ),
                rg = smoothstep( .3, .7, abs( fract( d * 26.0 ) - .5 ) * 2.0 );
              rg = mix( rg, .5, smoothstep( .012, .03, jw ) );
              diffuseColor.rgb = mix( diffuseColor.rgb, vec3( .045, .047, .05 ) * ( .6 + 1.5 * rg ), kp );
              diffuseColor.rgb = mix( diffuseColor.rgb, vec3( .20, .13, .08 ), .28 * j2 * smoothstep( .1, - .28,
                vJu.y ) );
            }
          }
          else if ( vJk.x == 5.0 ) {
            vec3 k = j1 < .2 ? vec3( .58, .57, .54 ) : j1 < .36 ? vec3( .045, .060, .11 ) : j1 < .50 ? vec3( .035,
              .035, .038 ) : j1 < .62 ? vec3( .30, .055, .05 ) : j1 < .74 ? vec3( .13, .20,
              .24 ) : j1 < .86 ? vec3( .27, .24, .17 ) : vec3( .10, .15, .09 );
            diffuseColor.rgb *= k * ( .78 + .30 * sin( vJu.x * 14.0 + j2 * 6.0 ) * sin( vJu.x * 5.0 + j3 * 6.0 ) );
            if ( vJu.y < ( j2 - .35 ) * .5 || abs( vJu.x - .5 ) > .5 - .10 * step( vJu.y, .62 ) ) discard;
          }
          // cat dinding berpita: putih, abu muda, putih kusam, abu di kaki; tiap gedung umurnya beda
          else if ( vJk.x > 7.5 ) {
            float y = vJp.y, w = fwidth( y ), a = smoothstep( 9.02 - w, 9.02 + w, y ), b = smoothstep( 5.92 - w,
              5.92 + w, y ), c = smoothstep( 2.98 - w, 2.98 + w, y ), d = smoothstep( .34 - w, .34 + w, y );
            vec3 k = mix( mix( mix( vec3( .33, .345, .36 ), vec3( .90, .895, .875 ), c ), vec3( .715, .735, .745 ),
              b ), vec3( .98, .975, .955 ), a );
            k = mix( vec3( .14, .14, .14 ), k, d );
            diffuseColor.rgb *= k * mix( vec3( .99, 1.0, 1.02 ), vec3( .83, .82, .80 ), vJk.z );
            float g = min( min( abs( y - 9.02 ), abs( y - 5.92 ) ), abs( y - 2.98 ) );
            diffuseColor.rgb *= 1.0 - .12 * ( 1.0 - smoothstep( .008, .018 + w, g ) ) * ( 1.0 - smoothstep( .06, .2,
              w ) );
            // petak yang pernah dicat ulang, sapuan cat lama, dan kabel hitam tempel: tiap gedung dan tiap lajur beda
            float bz = floor( vJp.z / 1.17 + 40.0 ), lt = floor( y / 3.12 ), r1 = fract( sin( dot( vec3( bz, lt,
              vJk.z * 91.0 + sign( vJp.x ) ), vec3( 12.99, 78.23, 37.7 ) ) ) * 43758.5 ), r2 = fract( r1 * 57.31 ),
              r3 = fract( sin( bz * 7.13 + vJk.z * 311.0 + sign( vJp.x ) * 3.7 ) * 4375.5 ),
              wz = fwidth( vJp.z ) + .002;
            float ptk = step( r1, .05 + .20 * vJk.z ) * smoothstep( 0.0, .03 + w,
              y - lt * 3.12 - .35 * r2 ) * smoothstep( 0.0, .03 + w, lt * 3.12 + 1.2 + 1.8 * r2 - y );
            diffuseColor.rgb = mix( diffuseColor.rgb, dot( diffuseColor.rgb, vec3( .333 ) ) * mix( vec3( .80, .82,
              .83 ), vec3( 1.16, 1.14, 1.08 ), r2 ), ptk * .60 );
            diffuseColor.rgb *= 1.0 + .035 * ( r3 - .5 );
            float kb = step( r3, .12 ),
              zk = ( fract( vJp.z / 1.17 + 40.0 ) - .12 - .5 * r2 * 0.0 ) * 1.17 + .012 * sin( y * 1.9 + r3 * 40.0 );
            diffuseColor.rgb = mix( diffuseColor.rgb, vec3( .03 ), kb * step( y,
              4.0 + 8.0 * fract( r3 * 31.0 ) ) * ( 1.0 - smoothstep( .009, .009 + wz, abs( zk ) ) ) * min( 1.0,
              .03 / wz ) * .85 );
            diffuseColor.rgb *= 1.0 - .05 * smoothstep( .5, .0, 12.4 - y );
          }
        }`,
    );
  // kaca kamar memantulkan langit, pohon, atau gedung di seberangnya; tiap lembar duduknya sedikit lain, jadi yang satu terang dan yang lain gelap
  s.fragmentShader = s.fragmentShader
    .replace('void main() {', `#ifdef USE_FOG${GLSL_SEBERANG}\n#endif\nvoid main() {`)
    .replace(
      '#include <lights_physical_fragment>',
      `#include <lights_physical_fragment>
	if ( jKaca > .5 ) material.specularColor = max( material.specularColor, vec3( .070, .074, .078 ) );`,
    )
    .replace(
      '#include <lights_fragment_maps>',
      `#include <lights_fragment_maps>
#if defined( USE_FOG ) && defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
        if ( jKaca > .5 ) {
          float j2 = fract( vJk.y * 91.7 ), j3 = fract( vJk.y * 377.3 );
          vec3 kN = normalize( inverseTransformDirection( geometryNormal,
            viewMatrix ) + vec3( ( j2 - .5 ) * .10 + vJu.x * ( j3 - .4 ) * .10,
            ( j3 - .42 ) * .16 + vJu.y * ( j2 - .4 ) * .06, ( j2 - .5 ) * .10 + vJu.x * ( j3 - .4 ) * .10 ) ),
            kR = reflect( normalize( vFogArah ), kN );
          radiance = gfSeberang( cameraPosition + vFogArah, kR, gfAmbilLangit( normalize( vec3( kR.x, max( kR.y, .02 ),
            kR.z ) ), 3.0 ), 24.0, 1.0 );
        }
#endif`,
    );
}

// ---------- isi halaman asrama yang tidak berulang: kabel antar gedung, tiang jemuran, pot, drum, tumpukan barang, dan gulma di kaki dinding.
// Satu jaring di koordinat denah; undiannya sendiri, jadi letak pohon dan benda lain tidak bergeser
export function halamanAsrama(T, DORM, GUDANG = []) {
  const p = [],
    n = [],
    c = [],
    ix = [];
  let s = 90210;
  const R = (a = 0, b = 1) => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return a + (b - a) * (((t ^ (t >>> 14)) >>> 0) / 4294967296);
  };
  const sg = (P, N, w, g = [1, 1, 1, 1]) => {
    const o = p.length / 3,
      e = [0, 1, 2].map(k => P[1][k] - P[0][k]),
      f = [0, 1, 2].map(k => P[2][k] - P[0][k]),
      m = (e[1] * f[2] - e[2] * f[1]) * N[0] + (e[2] * f[0] - e[0] * f[2]) * N[1] + (e[0] * f[1] - e[1] * f[0]) * N[2];
    P.forEach((v, k) => {
      p.push(...v);
      n.push(...N);
      c.push(w[0] * g[k], w[1] * g[k], w[2] * g[k]);
    });
    const runcing = P[2].every((v, k) => Math.abs(v - P[3][k]) < 1e-6);
    m > 0 ? ix.push(o, o + 1, o + 2) : ix.push(o, o + 2, o + 1);
    if (!runcing) m > 0 ? ix.push(o, o + 2, o + 3) : ix.push(o, o + 3, o + 2);
  };
  const kotak = (x, z, w, d, y0, y1, r, k) => {
    const a = Math.cos(r),
      b = Math.sin(r),
      f = (u, v, y) => [x + u * a - v * b, y, z + u * b + v * a],
      W = w / 2,
      D = d / 2;
    for (const [u0, v0, u1, v1, N] of [
      [-W, D, W, D, [-b, 0, a]],
      [W, -D, -W, -D, [b, 0, -a]],
      [W, D, W, -D, [a, 0, b]],
      [-W, -D, -W, D, [-a, 0, -b]],
    ])
      sg([f(u0, v0, y0), f(u1, v1, y0), f(u1, v1, y1), f(u0, v0, y1)], N, k, [0.7, 0.7, 1, 1]);
    sg([f(-W, -D, y1), f(W, -D, y1), f(W, D, y1), f(-W, D, y1)], [0, 1, 0], k);
  };
  const tali = (A, B, turun, t, k, m = 9) => {
    const f = i => {
        const u = i / m;
        return [A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u - turun * 4 * u * (1 - u), A[2] + (B[2] - A[2]) * u];
      },
      L = Math.hypot(B[0] - A[0], B[2] - A[2]) || 1,
      N = [-(B[2] - A[2]) / L, 0, (B[0] - A[0]) / L];
    for (let i = 0; i < m; i++) {
      const a = f(i),
        b = f(i + 1),
        u = (q, d) => [q[0], q[1] + d, q[2]],
        v = (q, d) => [q[0] + N[0] * d, q[1], q[2] + N[2] * d];
      for (const e of [1, -1])
        sg(
          [u(a, -t), u(b, -t), u(b, t), u(a, t)],
          N.map(q => q * e),
          k,
        );
      sg([v(a, -t), v(b, -t), v(b, t), v(a, t)], [0, 1, 0], k);
    }
  };
  const tabung = (x, z, r, y0, y1, k, r1 = r, m = 9) => {
    for (let i = 0; i < m; i++) {
      const a = (i / m) * 6.2832,
        b = ((i + 1) / m) * 6.2832,
        q = (a + b) / 2;
      sg(
        [
          [x + Math.cos(a) * r, y0, z + Math.sin(a) * r],
          [x + Math.cos(b) * r, y0, z + Math.sin(b) * r],
          [x + Math.cos(b) * r1, y1, z + Math.sin(b) * r1],
          [x + Math.cos(a) * r1, y1, z + Math.sin(a) * r1],
        ],
        [Math.cos(q), 0, Math.sin(q)],
        k,
        [0.7, 0.7, 1, 1],
      );
      sg(
        [
          [x, y1, z],
          [x + Math.cos(a) * r1, y1, z + Math.sin(a) * r1],
          [x + Math.cos(b) * r1, y1, z + Math.sin(b) * r1],
          [x + Math.cos(b) * r1, y1, z + Math.sin(b) * r1],
        ],
        [0, 1, 0],
        k.map(v => v * 0.5),
      );
    }
  };
  // rumpun daun tipis: helai melengkung dua ruas
  const rumpun = (x, z, y, t, m, W) => {
    for (let i = 0; i < m; i++) {
      const a = R(0, 6.28),
        h = t * R(0.55, 1.1),
        l = t * R(0.25, 0.75),
        w = t * R(0.035, 0.075),
        C = Math.cos(a),
        S = Math.sin(a),
        k = W.map(v => v * R(0.65, 1.25)),
        A = [x + C * 0.04, y, z + S * 0.04],
        B = [x + C * l * 0.45, y + h * 0.72, z + S * l * 0.45],
        E = [x + C * l, y + h * R(0.75, 1), z + S * l],
        o = (q, d) => [q[0] - S * d, q[1], q[2] + C * d],
        N = [C * 0.4, 0.85, S * 0.4];
      for (const e of [1, -1]) {
        const M = N.map(v => v * e);
        sg([o(A, -w), o(A, w), o(B, w), o(B, -w)], M, k, [0.45, 0.45, 1, 1]);
        sg([o(B, -w), o(B, w), E, E], M, k);
      }
    }
  };
  const KAIN = [
      [0.55, 0.54, 0.51],
      [0.05, 0.07, 0.13],
      [0.045, 0.045, 0.05],
      [0.32, 0.06, 0.05],
      [0.14, 0.21, 0.26],
      [0.3, 0.27, 0.19],
      [0.42, 0.3, 0.32],
      [0.11, 0.17, 0.1],
    ],
    HIJAU = [
      [0.055, 0.085, 0.022],
      [0.075, 0.1, 0.03],
      [0.1, 0.105, 0.035],
    ];
  const piring = (x, y, z, r, a, w, t) => {
    const d = [Math.cos(a) * 0.77, 0.64, Math.sin(a) * 0.77],
      k = [-Math.sin(a), 0, Math.cos(a)],
      m = [d[1] * k[2] - d[2] * k[1], d[2] * k[0] - d[0] * k[2], d[0] * k[1] - d[1] * k[0]],
      o = [x, y + t, z],
      P = (i, q, e) => {
        const b = (i / 10) * 6.2832;
        return [0, 1, 2].map(j => o[j] + d[j] * r * e + (k[j] * Math.cos(b) + m[j] * Math.sin(b)) * r * q);
      };
    for (let i = 0; i < 10; i++)
      for (const [q0, e0, q1, e1] of [
        [0, 0, 0.6, 0.09],
        [0.6, 0.09, 1, 0.28],
      ])
        for (const n of [1, -1])
          sg(
            [P(i, q1, e1), P(i + 1, q1, e1), P(i + 1, q0, e0), P(i, q0, e0)],
            d.map(v => v * n),
            w.map(v => v * (n > 0 ? 0.9 : 0.5)),
          );
    kotak(x, z, 0.05, 0.05, y - 0.3, y + t, 0, [0.2, 0.2, 0.19]);
    const f = [0, 1, 2].map(j => o[j] + d[j] * r * 0.9);
    tali(P(7, 1, 0.28), f, 0, 0.01, [0.18, 0.18, 0.18], 1);
    kotak(f[0], f[2], 0.07, 0.07, f[1] - 0.05, f[1] + 0.05, 0, [0.12, 0.12, 0.12]);
  };
  // bak di tengah atap: ruang tangga, tandon, kanopi seng, pipa, AC, dan barang simpanan. Susunannya lain di tiap gedung
  const isiBak = []; // [gedung, u0, u1, v0, v1] benda di bak atap yang lebih tinggi daripada pelat dak
  const bakAtap = (i, L, r) => {
    const Y = 13.7,
      K = (u, v, w, d, h, c, y = Y) => kotak(...L(u, v), w, d, y, y + h, -r, c),
      g0 = R(0.32, 0.56),
      balik = R() < 0.5 ? -1 : 1;
    {
      const m = 4 + Math.floor(R(0, 3));
      for (let k = 0; k < m; k++) {
        const u0 = -7.6 + (15.2 * k) / m,
          u1 = -7.6 + (15.2 * (k + 1)) / m,
          q = (i % 3 === 0 ? 0.045 : i % 3 === 1 ? 0.065 : 0.1) * R(0.75, 1.2);
        sg(
          [
            [u0, -5.1],
            [u1, -5.1],
            [u1, 5.1],
            [u0, 5.1],
          ].map(([u, v]) => {
            const [X, Z] = L(u, v);
            return [X, Y + 0.02, Z];
          }),
          [0, 1, 0],
          [q, q * 0.97, q * 0.92],
          [R(0.7, 1), R(0.8, 1.1), R(0.8, 1.1), R(0.7, 1)],
        );
      }
    }
    const rw = R(2.4, 6.4),
      rd = R(2.8, 6.2),
      rh = R(1.1, 2.3),
      ru = balik * R(1.6, 4.2),
      rv = R(-1.6, 1.6),
      rc = [g0, g0 * 0.985, g0 * 0.95];
    if (i % 5 !== 2) {
      isiBak.push([i, ru - rw / 2 - 0.3, ru + rw / 2 + 0.3, rv - rd / 2 - 0.3, rv + rd / 2 + 0.3]);
      K(ru, rv, rw, rd, rh, rc);
      K(
        ru,
        rv,
        rw + 0.5,
        rd + 0.5,
        0.12,
        rc.map(v => v * 0.8),
        Y + rh,
      );
      K(ru - balik * (rw / 2 + 0.01), rv + R(-0.6, 0.6), 0.05, 0.85, Math.min(1.9, rh - 0.1), [0.13, 0.08, 0.06]);
      if (R() < 0.5)
        K(
          ru + R(-0.8, 0.8),
          rv + R(-0.8, 0.8),
          R(0.7, 1.6),
          R(0.7, 1.4),
          R(0.3, 0.8),
          [0.3, 0.29, 0.27],
          Y + rh + 0.12,
        );
    }
    const tk = [
        [0.028, 0.029, 0.032],
        [0.3, 0.095, 0.035],
        [0.045, 0.1, 0.2],
        [0.42, 0.42, 0.41],
        [0.2, 0.17, 0.1],
      ][Math.floor(R(0, 5))],
      nt = 1 + Math.floor(R(0, 4)),
      tr = R(0.5, 0.78),
      tu = -balik * R(3, 5.4),
      tv = R(-2.6, 1.6),
      tb = R() < 0.5 ? R(0.4, 1.3) : 0;
    for (let k = 0; k < nt; k++) {
      const u = tu + (k % 2) * (tr * 2.2),
        v = tv + Math.floor(k / 2) * tr * 2.3,
        [X, Z] = L(u, v),
        w = k && R() < 0.25 ? [0.3, 0.095, 0.035] : tk;
      isiBak.push([i, u - tr, u + tr, v - tr, v + tr]);
      if (tb) K(u, v, tr * 2, tr * 2, tb, [0.25, 0.24, 0.22]);
      tabung(X, Z, tr, Y + tb, Y + tb + tr * R(1.7, 2.3), w, tr * 0.94, 12);
      tabung(X, Z, tr * 0.32, Y + tb + tr * 2, Y + tb + tr * 2.35, w, tr * 0.3, 8);
    }
    if (R() < 0.55) {
      const u0 = -balik * R(5.6, 7.2),
        u1 = u0 + balik * R(2.6, 4.6),
        v0 = R(-4.8, -1),
        n = 3 + Math.floor(R(0, 4)),
        y0 = Y + R(1.9, 2.5),
        y1 = y0 - R(0.2, 0.5);
      isiBak.push([i, Math.min(u0, u1) - 0.3, Math.max(u0, u1) + 0.3, v0, v0 + n * 0.82 + 0.1]);
      for (let k = 0; k < n; k++) {
        const h = R(),
          w = h < 0.4 ? [0.17, 0.085, 0.055] : h < 0.7 ? [0.27, 0.16, 0.11] : [0.33, 0.33, 0.32],
          v = v0 + k * 0.82,
          q = R(-0.03, 0.03),
          P = [
            [u0, v, y0 + q],
            [u1 + R(-0.2, 0.3), v, y1 + q],
            [u1 + R(-0.2, 0.3), v + 0.88, y1 + q],
            [u0, v + 0.88, y0 + q],
          ].map(([u, v, y]) => {
            const [X, Z] = L(u, v);
            return [X, y, Z];
          });
        sg(P, [0, 1, 0], w, [1, 0.8, 0.85, 1.05]);
        sg(
          P,
          [0, -1, 0],
          w.map(v => v * 0.4),
        );
      }
      for (const u of [u0, u1])
        for (const v of [v0 + 0.1, v0 + n * 0.82 - 0.1]) K(u, v, 0.08, 0.08, 1.8, [0.2, 0.2, 0.19]);
    }
    for (let k = 0, m = Math.floor(R(0, 4)); k < m; k++)
      K(
        balik * R(-1, 6.6),
        4.55,
        0.8,
        0.34,
        0.58,
        [0.42, 0.42, 0.39].map(v => v * R(0.8, 1.1)),
        Y + 0.1,
      );
    for (let k = 0, m = Math.floor(R(1, 6)); k < m; k++)
      K(
        R(-6.6, 6.6),
        R(-4.4, 4.4),
        R(0.3, 1.8),
        R(0.2, 0.7),
        R(0.08, 0.5),
        [
          [0.22, 0.15, 0.09],
          [0.3, 0.29, 0.27],
          [0.09, 0.13, 0.19],
          [0.24, 0.1, 0.07],
        ][Math.floor(R(0, 4))],
      );
    {
      const v = R(3.4, 4.5) * balik,
        [X, Z] = L(-6.8, v),
        [X2, Z2] = L(6.8, v + R(-0.4, 0.4));
      tali([X, Y + 0.22, Z], [X2, Y + 0.22, Z2], 0, 0.045, [0.36, 0.36, 0.34], 3);
    }
  };
  DORM.forEach(([x, z, r, sisi], i) => {
    const e = sisi ? 1 : -1,
      a = Math.cos(r),
      b = Math.sin(r),
      L = (u, v) => [x + u * a + v * b, z - u * b + v * a]; // u = arah teras, v = memanjang gedung
    // kabel: dari ujung bubungan ke gedung terdekat yang searah, bergelantungan tidak sama
    for (const [X, Z, r2] of DORM) {
      const dx = X - x,
        dz = Z - z,
        d = Math.hypot(dx, dz);
      if (dx < 5 || Math.abs(dz) > 14 || d > 50) continue;
      const m = 2 + Math.floor(R(0, 3));
      for (let k = 0; k < m; k++) {
        const v = (R() < 0.5 ? -1 : 1) * R(4, 22),
          y0 = R(10.2, 11.6),
          y1 = y0 + R(-1.4, 0.6),
          A = L(8.1, v),
          B = [X - 8.1, Z + v + R(-3, 3)];
        tali([A[0], y0, A[1]], [B[0], y1, B[1]], R(0.4, 1.5), R(0.015, 0.026), [0.03, 0.03, 0.032]);
      }
    }
    bakAtap(i, L, r);
    // parabola di mahkota dan di genteng
    for (let k = 0, m = Math.floor(R(0, 2.3)); k < m; k++) {
      const s = R() < 0.5 ? -1 : 1,
        q = R(),
        [X, Z] = q < 0.6 ? L(s * 7.95, R(-4.6, 4.6)) : L(R(-1, 1), (R() < 0.5 ? -1 : 1) * R(8, 20));
      piring(
        X,
        q < 0.6 ? 15.92 : 16.7,
        Z,
        R(0.32, 0.62),
        R(2.2, 3.9),
        [
          [0.46, 0.46, 0.44],
          [0.27, 0.28, 0.29],
          [0.5, 0.47, 0.41],
          [0.33, 0.22, 0.16],
        ][Math.floor(R(0, 4))],
        R(0.3, 0.7),
      );
    }
    // gulma dan pot di kaki dinding, bergerombol
    for (const s of [-1, 1])
      for (let v = -23, k = 0; v < 23; v += R(0.5, 2.6), k++) {
        if (Math.abs(v) < 2.6) continue;
        const q = R(),
          [X, Z] = L(s * (8.36 + R(0, 0.45)), v);
        if (q < 0.52) rumpun(X, Z, 0.02, R(0.18, 0.55), 7, HIJAU[Math.floor(R(0, 3))]);
        else if (q < 0.64) {
          const w = [
              [0.24, 0.1, 0.06],
              [0.32, 0.31, 0.28],
              [0.05, 0.05, 0.05],
              [0.42, 0.42, 0.4],
            ][Math.floor(R(0, 4))],
            h = R(0.24, 0.42),
            t = R(0.13, 0.22);
          tabung(X, Z, t * 0.8, 0, h, w, t);
          rumpun(X, Z, h * 0.9, R(0.35, 0.95), 11, HIJAU[Math.floor(R(0, 3))]);
        }
      }
    // barang di samping gedung: drum, ember, papan, bata
    for (let k = 0; k < 5; k++) {
      const s = R() < 0.5 ? -1 : 1,
        v = (R() < 0.5 ? -1 : 1) * R(5, 23),
        [X, Z] = L(s * R(8.6, 9.3), v),
        q = R();
      if (q < 0.3)
        tabung(
          X,
          Z,
          0.29,
          0,
          0.86,
          [
            [0.045, 0.09, 0.17],
            [0.23, 0.075, 0.035],
            [0.1, 0.1, 0.1],
          ][Math.floor(R(0, 3))],
        );
      else if (q < 0.55)
        for (let j = 0; j < 3; j++)
          kotak(
            X + R(-0.3, 0.3),
            Z + R(-0.3, 0.3),
            R(0.3, 0.6),
            R(0.25, 0.5),
            0,
            R(0.15, 0.5),
            R(0, 3),
            [
              [0.3, 0.21, 0.12],
              [0.26, 0.11, 0.07],
              [0.33, 0.32, 0.29],
            ][j],
          );
      else if (q < 0.75) kotak(X, Z, 0.12, R(0.9, 1.5), 0, R(1.1, 1.9), r + R(-0.2, 0.2), [0.24, 0.18, 0.12]);
      else tabung(X, Z, 0.17, 0, 0.3, [0.12, 0.2, 0.27], 0.2);
    }
    // tiang jemuran di halaman sebelah teras
    for (let k = 0; k < 4; k++) {
      const v = (k % 2 ? -1 : 1) * R(6, 19),
        u = (k < 2 ? e : -e) * R(10, 11.6),
        P = R(3.2, 5),
        A = L(u, v - P / 2),
        B = L(u + R(-0.3, 0.3), v + P / 2);
      if (R() < 0.4) continue;
      for (const q of [A, B]) {
        kotak(...q, 0.045, 0.045, 0, 1.75, R(0, 1), [0.2, 0.17, 0.145]);
        kotak(...q, 0.7, 0.035, 1.68, 1.72, r, [0.2, 0.17, 0.145]);
      }
      for (const g of [-0.28, 0.28]) {
        const X = g * a,
          Z = -g * b,
          A1 = [A[0] + X, 1.72, A[1] + Z],
          B1 = [B[0] + X, 1.72, B[1] + Z];
        tali(A1, B1, 0.07, 0.005, [0.25, 0.25, 0.25], 5);
        for (let t = R(0.05, 0.2); t < 0.93;) {
          const w = R(0.28, 0.95),
            h = R(0.4, 1.1),
            f = w / P;
          if (t + f > 0.97) break;
          if (R() < 0.72) {
            const K = KAIN[Math.floor(R(0, 8))].map(q => q * R(0.75, 1.15)),
              m = 3,
              j = R(0, 6),
              y = q => 1.7 - 0.28 * q * (1 - q),
              T0 = q => {
                const d = 0.035 * Math.sin(q * 9 + j);
                return [A1[0] + (B1[0] - A1[0]) * (t + f * q), A1[2] + (B1[2] - A1[2]) * (t + f * q), d];
              };
            for (let q = 0; q < m; q++) {
              const [xa, za, da] = T0(q / m),
                [xb, zb, db] = T0((q + 1) / m),
                N = [a, 0, -b];
              for (const g2 of [1, -1])
                sg(
                  [
                    [xa + da, y(t) - h, za],
                    [xb + db, y(t) - h + R(-0.02, 0.02), zb],
                    [xb, y(t), zb],
                    [xa, y(t), za],
                  ],
                  N.map(v => v * g2),
                  K.map(v => v * (0.88 + 0.14 * (q % 2))),
                  [0.9, 0.9, 1, 1],
                );
            }
          }
          t += f + R(0.01, 0.12);
        }
      }
    }
  });
  // gudang dan bedeng di sekitar menara: jendela berkusen, pintu, tritisan, talang, tambalan seng, ban dan bata penindih, barang di kaki dinding
  for (const [x, z, w, d, hd, hb, r, buka] of GUDANG) {
    if (w * d < 8) continue;
    const cs = Math.cos(r),
      sn = Math.sin(r),
      P = (u, y, v) => [x + u * cs + v * sn, y, z - u * sn + v * cs],
      hh = Math.min(hd, hb) - 0.06,
      KY = [
        [0.17, 0.11, 0.07],
        [0.21, 0.2, 0.175],
        [0.1, 0.14, 0.17],
        [0.24, 0.075, 0.05],
      ];
    if (!buka)
      for (const [ax, s, L, o] of [
        [0, 1, d, w / 2],
        [0, -1, d, w / 2],
        [1, 1, w, d / 2],
        [1, -1, w, d / 2],
      ]) {
        const Q = (q, y, e) => (ax ? P(q, y, s * (o + e)) : P(s * (o + e), y, q)),
          N = ax ? [s * sn, 0, s * cs] : [s * cs, 0, -s * sn],
          M = ax ? [cs, 0, -sn] : [sn, 0, cs],
          muka = (a, b, y0, y1, e, k, g) => sg([Q(a, y0, e), Q(b, y0, e), Q(b, y1, e), Q(a, y1, e)], N, k, g),
          kot = (a, b, y0, y1, e0, e1, k) => {
            muka(a, b, y0, y1, e1, k);
            sg([Q(a, y1, e0), Q(b, y1, e0), Q(b, y1, e1), Q(a, y1, e1)], [0, 1, 0], k);
            sg(
              [Q(a, y0, e0), Q(b, y0, e0), Q(b, y0, e1), Q(a, y0, e1)],
              [0, -1, 0],
              k.map(v => v * 0.5),
            );
            for (const [q, t] of [
              [a, -1],
              [b, 1],
            ])
              sg(
                [Q(q, y0, e0), Q(q, y0, e1), Q(q, y1, e1), Q(q, y1, e0)],
                M.map(v => v * t),
                k.map(v => v * 0.85),
              );
          };
        muka(-L / 2, L / 2, 0, 0.28 + R(0, 0.2), 0.012, [0.13, 0.12, 0.1]);
        for (let q = -L / 2 + R(0.5, 1.2); q < L / 2 - 1.3;) {
          const h = R(),
            K = KY[Math.floor(R(0, 4))];
          if (h < 0.42) {
            const b = q + R(0.75, 1.3),
              y0 = R(0.85, 1.1),
              y1 = Math.min(hh - 0.25, y0 + R(0.8, 1.05));
            muka(q, b, y0, y1, 0.015, [0.018, 0.021, 0.024]);
            if (R() < 0.5)
              muka(
                q + 0.04,
                q + (b - q) * R(0.3, 0.8),
                y0,
                y1,
                0.02,
                KAIN[Math.floor(R(0, 8))].map(v => v * 0.5),
              );
            for (const [a0, a1, c0, c1] of [
              [q - 0.07, b + 0.07, y1, y1 + 0.07],
              [q - 0.07, b + 0.07, y0 - 0.07, y0],
              [q - 0.07, q, y0, y1],
              [b, b + 0.07, y0, y1],
              [(q + b) / 2 - 0.025, (q + b) / 2 + 0.025, y0, y1],
            ])
              kot(a0, a1, c0, c1, 0, 0.09, K);
            if (R() < 0.55) {
              const e = R(0.35, 0.6);
              sg(
                [
                  Q(q - 0.2, y1 + 0.26, 0),
                  Q(b + 0.2, y1 + 0.26, 0),
                  Q(b + 0.2, y1 + 0.12, e),
                  Q(q - 0.2, y1 + 0.12, e),
                ],
                [0, 1, 0],
                [0.26, 0.2, 0.17],
              );
              sg(
                [
                  Q(q - 0.2, y1 + 0.26, 0),
                  Q(b + 0.2, y1 + 0.26, 0),
                  Q(b + 0.2, y1 + 0.12, e),
                  Q(q - 0.2, y1 + 0.12, e),
                ],
                [0, -1, 0],
                [0.09, 0.08, 0.07],
              );
            }
            muka(q + 0.03, q + 0.12, y0 - R(0.3, 0.75), y0 - 0.07, 0.013, [0.17, 0.155, 0.13]);
            q = b + R(0.6, 2);
          } else if (h < 0.6) {
            muka(
              q,
              q + 0.85,
              0.02,
              2.02,
              0.02,
              K.map(v => v * 0.8),
            );
            muka(
              q + 0.1,
              q + 0.75,
              1.1,
              1.85,
              0.028,
              K.map(v => v * 0.6),
            );
            for (const [a0, a1, c0, c1] of [
              [q - 0.07, q, 0, 2.02],
              [q + 0.85, q + 0.92, 0, 2.02],
              [q - 0.07, q + 0.92, 2.02, 2.1],
            ])
              kot(a0, a1, c0, c1, 0, 0.08, [0.3, 0.27, 0.22]);
            q += R(1.5, 2.6);
          } else if (h < 0.74) {
            kot(q, q + 0.08, 0, hh, 0.01, 0.09, [0.36, 0.36, 0.34]);
            q += R(0.4, 1.2);
          } else if (h < 0.88) {
            const g = R(0.16, 0.4);
            muka(q, q + R(0.4, 1.1), R(0.1, 0.9), R(1.3, hh - 0.1), 0.01, [g, g * 0.96, g * 0.86]);
            q += R(0.8, 1.6);
          } else {
            const [X, , Z] = Q(q, 0, R(0.4, 0.8));
            R() < 0.5
              ? tabung(
                  X,
                  Z,
                  0.28,
                  0,
                  0.85,
                  [
                    [0.045, 0.09, 0.17],
                    [0.23, 0.075, 0.035],
                    [0.1, 0.1, 0.1],
                  ][Math.floor(R(0, 3))],
                )
              : kotak(X, Z, R(0.4, 1.1), R(0.3, 0.6), 0, R(0.2, 0.9), r + R(-0.3, 0.3), KY[Math.floor(R(0, 4))]);
            q += R(0.8, 2);
          }
        }
        for (let q = -L / 2; q < L / 2; q += R(0.5, 1.9)) {
          const [X, , Z] = Q(q, 0, R(0.12, 0.35));
          rumpun(X, Z, 0, R(0.15, 0.5), 6, HIJAU[Math.floor(R(0, 3))]);
        }
      }
    // atap miring dari hd ke hb: lembar tambalan, penindih, talang
    const Y = u => hd + ((hb - hd) * (u + w / 2 + 0.32)) / (w + 0.64);
    for (let i = 0, m = 2 + Math.floor((w * d) / 16); i < m; i++) {
      const lb = R(0.75, 0.9),
        pj = R(1.1, 2.4),
        u = R(-w / 2 + pj / 2, w / 2 - pj / 2),
        v = R(-d / 2 + 0.5, d / 2 - 0.5),
        q = R(-0.05, 0.05),
        K = [
          [0.2, 0.095, 0.06],
          [0.36, 0.36, 0.35],
          [0.27, 0.19, 0.15],
          [0.15, 0.13, 0.12],
          [0.42, 0.43, 0.43],
        ][Math.floor(R(0, 5))],
        e = (a, b) => {
          const U = u + (a * pj) / 2,
            V = v + (b * lb) / 2 + q * a;
          const p = P(U, Y(U) + 0.045 + i * 0.002, V);
          return p;
        };
      sg([e(-1, -1), e(1, -1), e(1, 1), e(-1, 1)], [0, 1, 0], K, [1, 0.8, 0.9, 1.1]);
      const h2 = R();
      if (h2 < 0.45) {
        const [X, y, Z] = P(
          u + (h2 - 0.22) * pj * 0.7,
          Y(u + (h2 - 0.22) * pj * 0.7) + 0.04,
          v + (R() - 0.5) * lb * 0.6,
        );
        R() < 0.5
          ? kotak(X, Z, 0.2, 0.1, y, y + 0.12, R(0, 3), [0.28, 0.11, 0.07])
          : kotak(X, Z, R(0.7, 1.6), 0.07, y, y + 0.1, r + 1.57 + R(-0.2, 0.2), [0.22, 0.16, 0.1]);
      }
    }
  }
  // ---- rincian tambahan: memakai sisa deret acak sendiri, jadi yang di atas tidak bergeser. Dikirim sebagai bentuk kedua tanpa bayangan
  const v0 = p.length / 3,
    i0 = ix.length;
  const sgw = (P, N, W) => {
    const o = p.length / 3,
      e = [0, 1, 2].map(k => P[1][k] - P[0][k]),
      f = [0, 1, 2].map(k => P[2][k] - P[0][k]),
      m = (e[1] * f[2] - e[2] * f[1]) * N[0] + (e[2] * f[0] - e[0] * f[2]) * N[1] + (e[0] * f[1] - e[1] * f[0]) * N[2];
    P.forEach((v, k) => {
      p.push(...v);
      n.push(...N);
      c.push(...W[k]);
    });
    m > 0 ? ix.push(o, o + 1, o + 2, o, o + 2, o + 3) : ix.push(o, o + 2, o + 1, o, o + 3, o + 2);
  };
  const bilah = (A, B, t, k, h = t) => {
    const d = [0, 1, 2].map(i => B[i] - A[i]),
      l = Math.hypot(...d) || 1,
      D = d.map(v => v / l),
      S0 = Math.abs(D[1]) > 0.97 ? [1, 0, 0] : [-D[2], 0, D[0]],
      q = Math.hypot(...S0),
      S = S0.map(v => v / q),
      U = [S[1] * D[2] - S[2] * D[1], S[2] * D[0] - S[0] * D[2], S[0] * D[1] - S[1] * D[0]],
      f = (o, i, j) => [0, 1, 2].map(v => o[v] + (S[v] * i * t) / 2 + (U[v] * j * h) / 2);
    for (const [a, b, x, y, N] of [
      [-1, 1, 1, 1, U],
      [-1, -1, 1, -1, U.map(v => -v)],
      [1, -1, 1, 1, S],
      [-1, -1, -1, 1, S.map(v => -v)],
    ])
      sg([f(A, a, b), f(A, x, y), f(B, x, y), f(B, a, b)], N, k);
  };
  // atap lembar bergelombang: tiap lembar punya umur, karat, dan duduk sendiri; lembar atas menindih yang bawah. F(u,
  // v, d) = titik di u meter dari puncak, v meter memanjang, d di atas atap
  const TUA = [
      [0.15, 0.146, 0.136],
      [0.092, 0.088, 0.08],
      [0.205, 0.202, 0.192],
      [0.12, 0.098, 0.08],
    ],
    KARAT = [
      [0.15, 0.072, 0.042],
      [0.105, 0.055, 0.036],
      [0.19, 0.098, 0.058],
    ];
  const lembaran = (F, pj, lb, dasar, kr, kb = 1, rata = 0) => {
    const nb = Math.max(1, Math.round(pj / 1.75)),
      nk = Math.max(1, Math.round(lb / 0.8)),
      h = pj / nb,
      w = lb / nk;
    for (let i = 0; i < nk; i++)
      for (let j = 0; j < nb; j++) {
        if (R() < 0.018) continue;
        const q = R(),
          kc = 1 + (R(0.78, 1.18) - 1) * (rata ? 0.4 : 1),
          k = (
            q < kr ? KARAT[Math.floor(R(0, 3))] : q < kr + (rata ? 0.015 : 0.12) ? TUA[Math.floor(R(0, 4))] : dasar
          ).map((v, _, A) => v * kc),
          t = R(-0.03, 0.03),
          g = R(0, 0.02) + (R() < 0.05 ? 0.05 : 0),
          u0 = j * h - (j ? 0.02 : 0),
          u1 = (j + 1) * h + 0.13 + R(-0.04, 0.06),
          v0 = i * w - 0.035,
          m = 3,
          y = nb - j,
          bk = R(0.15, 0.8) * kb,
          rl = KARAT[Math.floor(R(0, 3))],
          W1 = k.map((v, z) => v * (1 - bk) + rl[z] * bk * 0.85);
        for (let a = 0; a < m; a++) {
          const x0 = v0 + ((w + 0.06) * a) / m,
            x1 = v0 + ((w + 0.06) * (a + 0.5)) / m,
            x2 = v0 + ((w + 0.06) * (a + 1)) / m,
            d = 0.012 * y + g;
          for (const [xa, xb, da, db, s2] of [
            [x0, x1, 0, 0.04, -1],
            [x1, x2, 0.04, 0, 1],
          ]) {
            const A = F(u0, xa, d + da + 0.035 * 0),
              B = F(u0, xb, d + db),
              C1 = F(u1, xb + t, d + db + 0.012),
              E = F(u1, xa + t, d + da + 0.012),
              e = [0, 1, 2].map(z => B[z] - A[z]),
              f = [0, 1, 2].map(z => E[z] - A[z]);
            let N = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]];
            const l = Math.hypot(...N) * Math.sign(N[1] || 1);
            N = N.map(v => v / l);
            const sh = da ? 0.82 : 1.06;
            sgw([A, B, C1, E], N, [
              k.map(v => v * sh * 0.92),
              k.map(v => v * sh),
              W1.map(v => v * sh),
              W1.map(v => v * sh * 0.9),
            ]);
          }
        }
      }
  };
  GUDANG.forEach(([x, z, w, d, hd, hb, r, buka, sel], no) => {
    if (w * d < 8) return;
    const pucat = buka && sel === 1 && x < 0; // atap seng di antara asrama masih kelabu, karatnya sedikit (foto drone)
    const cs = Math.cos(r),
      sn = Math.sin(r),
      P = (u, y, v) => [x + u * cs + v * sn, y, z - u * sn + v * cs],
      o = 0.34,
      tg = hd > hb ? 1 : -1,
      L = w + 2 * o,
      turun = Math.abs(hd - hb) / L,
      dasar = TUA[(no * 3 + 1) % 4],
      hh = Math.min(hd, hb) - 0.06;
    lembaran(
      (u, v, t) => P(tg * (u - w / 2 - o), Math.max(hd, hb) + 0.075 - turun * u + t, v - d / 2 - o),
      L,
      d + 2 * o,
      pucat ? [0.3, 0.3, 0.285] : dasar,
      pucat ? 0.03 : [0.1, 0.42, 0.22, 0.62][no % 4],
      pucat ? 0.3 : 1,
      pucat,
    );
    // kasau kayu menjulur di bawah tepi rendah
    for (let v = -d / 2; v <= d / 2 + 0.1; v += d / Math.max(2, Math.round(d / 1.3)))
      bilah(
        P(tg * (w / 2 - 0.1), Math.min(hd, hb) - 0.05 + turun * 0.4, v),
        P(tg * (w / 2 + o + 0.05), Math.min(hd, hb) - 0.06, v),
        0.06,
        [0.13, 0.095, 0.065],
      );
    if (buka) return;
    for (const [ax, s2] of [
      [0, 1],
      [0, -1],
      [1, 1],
      [1, -1],
    ]) {
      const Ls = ax ? w : d,
        o2 = ax ? d / 2 : w / 2,
        Q = (q, y, e) => (ax ? P(q, y, s2 * (o2 + e)) : P(s2 * (o2 + e), y, q)),
        N = ax ? [s2 * sn, 0, s2 * cs] : [s2 * cs, 0, -s2 * sn],
        M = ax ? [cs, 0, -sn] : [sn, 0, cs],
        bid = (a, b, y0, y1, e, k, g) => sg([Q(a, y0, e), Q(b, y0, e), Q(b, y1, e), Q(a, y1, e)], N, k, g);
      if (no % 3 === 1) {
        // bata telanjang berangka beton: baris bata belang, siar tebal, kolom dan ring balok semen
        for (let y = 0; y < hh; y += 0.16)
          for (let q = -Ls / 2; q < Ls / 2 - 0.01;) {
            const b = Math.min(Ls / 2, q + R(0.4, 1.9)),
              k = R(0.72, 1.2);
            bid(q, b, y, Math.min(hh, y + 0.148), 0.0135, [0.108 * k, 0.064 * k, 0.049 * k]);
            q = b;
          }
        bid(-Ls / 2, Ls / 2, 0, hh, 0.0115, [0.115, 0.092, 0.076]);
        for (let q = -Ls / 2, m = Math.max(1, Math.round(Ls / 2.7)), i = 0; i <= m; i++) {
          const u = q + (Ls * i) / m,
            k = R(0.17, 0.23);
          bid(
            Math.max(-Ls / 2, u - 0.11),
            Math.min(Ls / 2, u + 0.11),
            0,
            hh,
            0.02,
            [k, k * 0.98, k * 0.93],
            [0.7, 0.7, 1, 1],
          );
        }
        bid(-Ls / 2, Ls / 2, hh - 0.22, hh, 0.022, [0.2, 0.197, 0.187]);
      }
      if (R() < 0.62) {
        // ambang pintu terbuka: ruang gelap, kusen, daun pintu yang berhenti di sudut sembarang
        const a = R(-Ls / 2 + 0.4, Ls / 2 - 1.5),
          b = a + R(0.82, 1.05),
          t = Math.min(2.02, hh - 0.12),
          k = [
            [0.15, 0.1, 0.065],
            [0.1, 0.15, 0.18],
            [0.21, 0.19, 0.16],
            [0.075, 0.11, 0.085],
          ][Math.floor(R(0, 4))];
        bid(a, b, 0.02, t, 0.055, [0.012, 0.011, 0.01], [2.6, 2.2, 0.6, 0.6]);
        for (const u of [a - 0.035, b + 0.035]) bilah(Q(u, 0, 0.06), Q(u, t, 0.06), 0.07, k);
        bilah(Q(a - 0.07, t, 0.06), Q(b + 0.07, t, 0.06), 0.07, k);
        const th = R(0.7, 2.3),
          l = b - a - 0.03,
          E = (f, y) => {
            const g = Q(a + Math.cos(th) * l * f, y, 0.07 + Math.sin(th) * l * f);
            return g;
          },
          Nd = [0, 1, 2].map(i => N[i] * Math.cos(th) - M[i] * Math.sin(th));
        for (const e of [1, -1]) {
          sg(
            [E(0, 0.04), E(1, 0.02), E(1, t - 0.03), E(0, t - 0.02)],
            Nd.map(v => v * e),
            k,
            [0.65, 0.65, 1, 1],
          );
        }
      }
      for (let m = 0, nm = Math.floor(R(0, 3.4)); m < nm; m++) {
        const u = R(-Ls / 2 + 0.4, Ls / 2 - 0.6),
          h = R(),
          e = R(0.35, 0.75),
          t = Math.min(hh - 0.1, R(1.5, 2.5));
        if (h < 0.42)
          for (let i = 0, ni = 2 + Math.floor(R(0, 4)); i < ni; i++) {
            const g = u + i * R(0.07, 0.22),
              y = t * R(0.72, 1.1),
              k = R(0.7, 1.2);
            bilah(
              Q(g, 0, e + R(-0.1, 0.1)),
              Q(g + R(-0.25, 0.25), y, 0.06),
              R(0.05, 0.14),
              [0.2 * k, 0.15 * k, 0.095 * k],
              0.03,
            );
          } // papan dan bambu
        else if (h < 0.66) {
          const w2 = R(0.7, 0.9),
            k = R() < 0.5 ? KARAT[0] : TUA[2];
          for (let i = 0; i < 8; i++) {
            const a = u + (w2 * i) / 8,
              b = u + (w2 * (i + 1)) / 8,
              up = i % 2;
            sg(
              [
                Q(a, 0, e + (up ? 0.04 : 0)),
                Q(b, 0, e + (up ? 0 : 0.04)),
                Q(b, t, 0.05 + (up ? 0 : 0.04)),
                Q(a, t, 0.05 + (up ? 0.04 : 0)),
              ],
              N.map((v, z) => v * 0.8 + M[z] * (up ? -0.5 : 0.5)),
              k,
              [0.7, 0.7, 1.1, 1.1],
            );
          }
        } // lembar seng
        else if (h < 0.84) {
          for (const g of [0, 0.42]) bilah(Q(u + g, 0, e), Q(u + g, t + 0.3, 0.05), 0.05, [0.24, 0.185, 0.11]);
          for (let y = 0.3; y < t; y += 0.33)
            bilah(
              Q(u, y, e - ((e - 0.05) * y) / (t + 0.3)),
              Q(u + 0.42, y, e - ((e - 0.05) * y) / (t + 0.3)),
              0.035,
              [0.22, 0.17, 0.1],
            );
        } // tangga bambu
        else {
          const [X, , Z] = Q(u, 0, 0.4);
          for (let i = 0; i < 4; i++)
            tabung(
              X,
              Z,
              0.3,
              i * 0.17,
              i * 0.17 + 0.15,
              [0.028, 0.028, 0.029].map(v => v * R(0.8, 1.7)),
              0.3,
              10,
            );
        }
      }
    }
  });
  // rumah limas kecil di balik tembok (buildings.js): genteng tanah liat satu-satu barisnya, jingga dan cokelat
  // berlumut, sebagian sudah ditambal semen
  {
    const cs = Math.cos(0.22),
      sn = Math.sin(0.22),
      f = (a, y, e) => [30.4 + a * cs + e * sn, y, 17.2 - a * sn + e * cs],
      q = [f(-4.1, 2.7, -2.7), f(4.1, 2.7, -2.7), f(4.1, 2.7, 2.7), f(-4.1, 2.7, 2.7)],
      A = f(-1.4, 4.1, 0),
      B = f(1.4, 4.1, 0),
      cm = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t),
      GT = [
        [0.2, 0.088, 0.05],
        [0.15, 0.072, 0.046],
        [0.105, 0.06, 0.044],
        [0.225, 0.11, 0.062],
        [0.085, 0.062, 0.048],
      ];
    for (const [a, b, c1, d1, M] of [
      [q[0], q[1], B, A, 24],
      [q[2], q[3], A, B, 24],
      [q[1], q[2], B, B, 16],
      [q[3], q[0], A, A, 16],
    ])
      for (let j = 0; j < 10; j++) {
        const t0 = j / 10,
          t1 = (j + 1.12) / 10,
          l0 = cm(a, d1, t0),
          r0 = cm(b, c1, t0),
          l1 = cm(a, d1, Math.min(1, t1)),
          r1 = cm(b, c1, Math.min(1, t1)),
          ex = b.map((v, i) => v - a[i]),
          le = Math.hypot(...ex),
          up = l1.map((v, i) => v - l0[i]),
          N0 = [ex[1] * up[2] - ex[2] * up[1], ex[2] * up[0] - ex[0] * up[2], ex[0] * up[1] - ex[1] * up[0]],
          nl = Math.hypot(...N0) * Math.sign(N0[1]),
          N = N0.map(v => v / nl),
          m = Math.max(1, Math.round(M * (1 - t0)));
        for (let i = 0; i < m; i++) {
          const k = R(0.72, 1.2),
            g = R() < 0.04 ? [0.24, 0.23, 0.21] : GT[Math.floor(R(0, 5) * R(0.55, 1))],
            y = R(0, 0.018),
            P = (l, r2, u, e) => cm(l, r2, u).map((v, z) => v + N[z] * e),
            u0 = i / m,
            u1 = (i + 1) / m,
            w = g.map(v => v * k);
          sg(
            [P(l0, r0, u0, 0.075 + y), P(l0, r0, u1, 0.062 + y), P(l1, r1, u1, 0.03), P(l1, r1, u0, 0.03)],
            N,
            w,
            [1.1, 0.95, 0.62, 0.62],
          );
          sg(
            [P(l0, r0, u0, 0.0), P(l0, r0, u1, 0.0), P(l0, r0, u1, 0.062 + y), P(l0, r0, u0, 0.075 + y)],
            [N[0] * 2, 0.1, N[2] * 2].map(v => v / (Math.hypot(N[0] * 2, 0.1, N[2] * 2) || 1)),
            w.map(v => v * 0.35),
          );
        }
      }
    for (const [a, b] of [
      [A, B],
      [q[0], A],
      [q[3], A],
      [q[1], B],
      [q[2], B],
    ])
      for (let i = 0, n = Math.round(Math.hypot(...a.map((v, z) => v - b[z])) / 0.38); i < n; i++) {
        const g = GT[Math.floor(R(0, 5))].map(v => v * R(0.8, 1.1));
        bilah(
          cm(a, b, i / n).map((v, z) => v + (z === 1 ? 0.1 + R(0, 0.015) : 0)),
          cm(a, b, (i + 1.1) / n).map((v, z) => v + (z === 1 ? 0.1 : 0)),
          0.2,
          g,
          0.1,
        );
      }
  }
  // saung papan di kebun timur: kedua sisi atap pelananya berlapis lembar lapuk
  for (const e of [-1, 1]) {
    const X = 51.4,
      Z = 13.7,
      a = -0.06,
      cs = Math.cos(a),
      sn = Math.sin(a),
      pj = 3.4,
      L = 14.8,
      N = Math.hypot(pj, 2.9);
    lembaran(
      (u, v, t) => {
        const q = e * (u / N) * pj,
          l = v - L / 2;
        return [X + l * cs - q * sn, 5.45 - (2.9 * u) / N + t, Z + l * sn + q * cs];
      },
      N + 0.1,
      L,
      [0.135, 0.118, 0.098],
      0.2,
    );
  }

  // muka asrama: kabel tempel yang kendur, pipa buang AC, kotak sambung, ember di balkon tangga, stek besi kolom, dan pipa tandon
  DORM.forEach(([x, z, r], i) => {
    const a = Math.cos(r),
      b = Math.sin(r),
      L = (u, v) => [x + u * a + v * b, z - u * b + v * a],
      T3 = (u, y, v) => {
        const q = L(u, v);
        return [q[0], y, q[1]];
      },
      LB0 = 7.45,
      X2 = 8.17,
      KL = (23.72 - 1.75) / 3;
    for (const s2 of [-1, 1]) {
      const N = [s2 * a, 0, -s2 * b],
        noda = (u, v, y, w, t, k) => {
          const m = k.map(g => (y < 5 ? g * 0.42 : g)),
            q = (e, h) => T3(s2 * (u + 0.012), h, v + e * w * 0.22);
          sgw([q(-1, y), q(1, y), q(0.6, y - t * 0.5), q(-0.7, y - t * 0.45)], N, [m, m, m, m]);
          sgw([q(-0.7, y - t * 0.45), q(0.6, y - t * 0.5), q(0.2, y - t), q(-0.1, y - t * 0.93)], N, [m, m, m, m]);
        }; // tetesan sempit yang selalu lebih gelap dari temboknya; di bawah 5 m temboknya bisa kelabu tua
      for (let k = 0, m = 2 + Math.floor(R(0, 3)); k < m; k++) {
        const h = R() < 0.5 ? -1 : 1,
          y = 3.12 * Math.floor(R(1, 4)) + R(-0.35, -0.12),
          j0 = Math.floor(R(0, 2)),
          j1 = j0 + 1 + Math.floor(R(0, 3 - j0));
        for (let j = j0; j < j1; j++)
          for (const [f0, f1] of [
            [0.24, 0.44],
            [0.56, 0.76],
          ])
            tali(
              T3(s2 * (X2 + 0.02), y + R(-0.04, 0.04), h * (1.75 + KL * (j + f0))),
              T3(s2 * (X2 + 0.02), y + R(-0.04, 0.04), h * (1.75 + KL * (j + f1))),
              R(0.02, 0.16),
              0.011,
              [0.05, 0.05, 0.052],
              4,
            );
        if (R() < 0.7)
          kotak(
            ...L(s2 * (X2 + 0.05), h * (1.75 + KL * (j0 + 0.245))),
            0.1,
            0.22,
            y - 0.16,
            y + 0.16,
            -r,
            [0.34, 0.34, 0.32],
          );
        tali(
          T3(s2 * (X2 + 0.03), y, h * (1.75 + KL * (j0 + 0.245))),
          T3(s2 * (X2 + 0.03), R(0.3, y - 1), h * (1.75 + KL * (j0 + 0.245) + R(-0.1, 0.1))),
          0,
          0.012,
          [0.09, 0.09, 0.09],
          2,
        );
      }
      for (const h of [-1, 1])
        for (let j = 0; j < 3; j++)
          for (const [f, u] of [
            [0.13, LB0],
            [0.87, LB0],
            [0.345, X2],
            [0.655, X2],
          ])
            for (let k = 0; k < 4; k++)
              if (R() < 0.2) {
                const g = R(0.36, 0.5);
                noda(
                  u,
                  h * (1.75 + KL * (j + f)) + R(-0.28, 0.28),
                  k * 3.12 + 0.78,
                  R(0.05, 0.24),
                  R(0.4, k ? 1.3 : 0.7),
                  [g, g * 0.97, g * 0.9],
                );
              }
      for (const h of [-1, 1])
        for (let j = 0; j < 3; j++)
          if (R() < 0.42) {
            const v = h * (1.75 + KL * (j + (R() < 0.5 ? 0.94 : 0.06))),
              y = 3.12 * Math.floor(R(1, 4)) + 0.15;
            bilah(
              T3(s2 * (LB0 + 0.03), y, v),
              T3(s2 * (LB0 + 0.03), 0.25, v + R(-0.04, 0.04)),
              0.035,
              [0.5, 0.5, 0.47],
            );
            const g = 0.3;
            sg(
              [
                T3(s2 * (LB0 + 0.013), 0.02, v - 0.15),
                T3(s2 * (LB0 + 0.013), 0.02, v + 0.18),
                T3(s2 * (LB0 + 0.013), 0.55, v + 0.05),
                T3(s2 * (LB0 + 0.013), 0.55, v - 0.04),
              ],
              N,
              [g * 0.75, g * 0.85, g * 0.55],
            );
          } // pipa buang AC dan lumut di mulutnya
      if (R() < 0.75) {
        const v = (R() < 0.5 ? -1 : 1) * R(5.62, 5.9);
        bilah(T3(s2 * (X2 + 0.06), 12.1, v), T3(s2 * (X2 + 0.06), 0.2, v), 0.085, [0.4, 0.41, 0.41]);
        for (let y = 1.4; y < 12; y += R(1.8, 2.7))
          bilah(T3(s2 * (X2 + 0.06), y, v - 0.08), T3(s2 * (X2 + 0.06), y, v + 0.08), 0.05, [0.16, 0.12, 0.1]);
      }
    }
    for (const h of [-1, 1])
      for (let k = 1; k < 4; k++)
        for (let m = 0; m < 2; m++)
          if (R() < 0.5) {
            const q = R(),
              [X, Z] = L(R(-1.3, 0.9), h * (24 + R(0.35, 1.1))),
              y = k * 3.12 + 0.03;
            q < 0.5
              ? tabung(
                  X,
                  Z,
                  0.13,
                  y,
                  y + 0.27,
                  [
                    [0.05, 0.14, 0.26],
                    [0.32, 0.06, 0.05],
                    [0.4, 0.4, 0.38],
                    [0.05, 0.2, 0.12],
                  ][Math.floor(R(0, 4))],
                  0.165,
                  9,
                )
              : q < 0.75
                ? (tabung(X, Z, 0.11, y, y + 0.22, [0.24, 0.1, 0.06], 0.14, 8),
                  rumpun(X, Z, y + 0.2, 0.45, 9, HIJAU[Math.floor(R(0, 3))]))
                : kotak(
                    X,
                    Z,
                    0.42,
                    0.3,
                    y,
                    y + 0.34,
                    R(0, 3),
                    KAIN[Math.floor(R(0, 8))].map(v => v * 0.7),
                  );
          }
    // stek besi di pojok bak atap, pipa turun tandon, tangga besi ke atap ruang tangga
    for (const [u, v] of [
      [-6.7, -4.4],
      [6.7, -4.4],
      [6.7, 4.4],
      [-6.7, 4.4],
    ])
      if (R() < 0.6) {
        const t = R(0.25, 0.8),
          q = L(u, v);
        kotak(...q, 0.3, 0.3, 13.7, 13.7 + t, -r, [0.25, 0.245, 0.23]);
        for (const e of [-0.1, 0.1])
          for (const g of [-0.1, 0.1]) {
            const A = T3(u + e, 13.7 + t, v + g),
              B = T3(u + e + R(-0.12, 0.12), 13.7 + t + R(0.4, 0.95), v + g + R(-0.12, 0.12));
            bilah(A, B, 0.022, [0.125, 0.062, 0.04]);
          }
      }
    for (let k = 0; k < 3; k++) {
      const u = R(-6.4, 6.4),
        v = R(-4.6, 4.6);
      bilah(
        T3(u, 13.82, v),
        T3(k % 2 ? u : R(-6.8, 6.8), 13.82, k % 2 ? R(-4.8, 4.8) : v),
        0.05,
        R() < 0.5 ? [0.42, 0.42, 0.4] : [0.08, 0.1, 0.13],
      );
      if (R() < 0.6) bilah(T3(u, 13.8, v), T3(u, 13.8 + R(0.7, 2.2), v), 0.05, [0.42, 0.42, 0.4]);
    }
  });
  // pelat dak yang menutup separuh bak (foto drone): semen lapuk, seng putih, atau kelabu; letak dan luasnya beda tiap gedung. Undian sendiri
  {
    let q = 31337;
    const Q = (a = 0, b = 1) => {
        q = (q * 16807) % 2147483647;
        return a + ((b - a) * q) / 2147483647;
      },
      D8 = [1, -1, 1, 0, 1, -1, 0, 1, -1, 1, -1, 0, 1, 1, -1, 0, 1],
      WD = [
        [0.36, 0.35, 0.325],
        [0.24, 0.23, 0.21],
        [0.31, 0.3, 0.275],
        [0.17, 0.165, 0.155],
        [0.42, 0.42, 0.405],
      ];
    // pelat hanya di bentang yang kosong: tandon, ruang tangga, dan kanopi di bak yang sama tidak boleh tertelan
    const kosong = (i, e, v0) => {
      const S = isiBak
        .filter(q => q[0] === i && (e > 0 ? q[4] > v0 : q[3] < -v0))
        .map(q => [q[1] - 0.25, q[2] + 0.25])
        .sort((a, b) => a[0] - b[0]);
      let u = -7.55,
        B = [0, 0];
      for (const [a, b] of [...S, [7.55, 9]]) {
        if (a - u > B[1] - B[0]) B = [u, a];
        u = Math.max(u, b);
      }
      return B;
    };
    DORM.forEach(([x, z, r], i) => {
      if (!D8[i]) return;
      const a = Math.cos(r),
        b = Math.sin(r),
        w = WD[(i * 3 + 1) % 5],
        v0 = Q(0.6, 1.9),
        y = Q(15.25, 15.5),
        B = [D8[i], -D8[i]].map(e => [e, ...kosong(i, e, v0)]).sort((p, q) => q[2] - q[1] - p[2] + p[1])[0],
        [e, u0] = B,
        u1 = Math.min(B[2], u0 + (i % 4 === 2 ? 5 : 9.5));
      if (u1 - u0 < 3) return;
      const T3 = (u, h, v) => [x + u * a + v * b, h, z - u * b + v * a],
        nu = Math.round((u1 - u0) / 0.9),
        nv = 4,
        H = [];
      for (let j = 0; j <= nu; j++) for (let k = 0; k <= nv; k++) H.push(Q(0.82, 1.06) * (j % nu && k % nv ? 1 : 0.86));
      const at = (j, k) => T3(u0 + ((u1 - u0) * j) / nu, y, e * (v0 + ((5.12 - v0) * k) / nv)),
        sisi = w.map(v => v * 0.8);
      for (let j = 0; j < nu; j++)
        for (let k = 0; k < nv; k++) {
          const W = [
            [j, k],
            [j + 1, k],
            [j + 1, k + 1],
            [j, k + 1],
          ].map(([m, n2]) => w.map((c0, n3) => c0 * H[m * (nv + 1) + n2] * (1 - 0.03 * n3)));
          sgw([at(j, k), at(j + 1, k), at(j + 1, k + 1), at(j, k + 1)], [0, 1, 0], W);
        }
      sg(
        [T3(u0, y - 0.16, e * v0), T3(u1, y - 0.16, e * v0), T3(u1, y, e * v0), T3(u0, y, e * v0)],
        [-e * b, 0, -e * a],
        sisi,
      );
      sg(
        [T3(u0, y - 0.16, e * v0), T3(u1, y - 0.16, e * v0), T3(u1, y - 0.16, e * 5.12), T3(u0, y - 0.16, e * 5.12)],
        [0, -1, 0],
        w.map(v => v * 0.3),
      );
      for (const [u, m] of [
        [u0, -1],
        [u1, 1],
      ])
        sg(
          [T3(u, y - 0.16, e * v0), T3(u, y - 0.16, e * 5.12), T3(u, y, e * 5.12), T3(u, y, e * v0)],
          [m * a, 0, -m * b],
          sisi,
        );
      for (const u of [u0 + 0.2, u1 - 0.2]) {
        const p = T3(u, 0, e * (v0 + 0.2));
        kotak(p[0], p[2], 0.2, 0.2, 13.7, y - 0.1, -r, [0.3, 0.29, 0.27]);
      }
    });
  }
  // selimut, handuk, dan sprei di pagar balkon ujung; kipas AC, kardus, dan ember di lantainya: isi dan jumlahnya beda tiap gedung
  {
    let q = 7717;
    const Q = (a = 0, b = 1) => {
        q = (q * 16807) % 2147483647;
        return a + ((b - a) * q) / 2147483647;
      },
      KN = [
        [0.36, 0.34, 0.3],
        [0.07, 0.11, 0.2],
        [0.28, 0.07, 0.07],
        [0.1, 0.17, 0.13],
        [0.33, 0.24, 0.11],
        [0.16, 0.1, 0.17],
        [0.44, 0.43, 0.42],
        [0.06, 0.06, 0.065],
      ];
    DORM.forEach(([x, z, r], i) => {
      const a = Math.cos(r),
        b = Math.sin(r),
        T3 = (u, h, v) => [x + u * a + v * b, h, z - u * b + v * a],
        ramai = Q(0.05, 0.65);
      for (const h of [-1, 1])
        for (let k = 1; k < 4; k++) {
          const v = h * (24 + 1.58),
            y = k * 3.12 + 0.46;
          let u = -1.45;
          while (u < 0.9) {
            const l = Q(0.35, 1.15);
            if (Q() < ramai && u + l < 1.3) {
              const t = Q(0.45, 0.95),
                c0 = KN[Math.floor(Q(0, 8))],
                n = 6;
              for (let j = 0; j < n; j++) {
                const f = j / n,
                  g = (j + 1) / n,
                  o = s => h * (0.035 + 0.03 * Math.sin(s * 9 + i)),
                  e = Q(-0.02, 0.02),
                  w = c0.map(v2 => v2 * (0.8 + 0.4 * (j % 2)));
                for (const m of [1, -1])
                  sg(
                    [
                      T3(u + l * f, y - t + e, v + o(f)),
                      T3(u + l * g, y - t + e, v + o(g)),
                      T3(u + l * g, y + 0.02, v + h * 0.02),
                      T3(u + l * f, y + 0.02, v + h * 0.02),
                    ],
                    [m * h * b, 0, m * h * a],
                    w,
                  );
              }
            }
            u += l + Q(0.05, 0.5);
          }
          if (Q() < 0.6) {
            const u0 = Q(-1.3, 0.8),
              p = T3(u0, 0, h * 24.7),
              w = KN[Math.floor(Q(0, 8))],
              s = Q(0.18, 0.36),
              H0 = k * 3.12;
            for (const [n, A] of [
              [
                [0, 1, 0],
                [
                  [-s, s, -s],
                  [s, s, -s],
                  [s, s, s],
                  [-s, s, s],
                ],
              ],
              [
                [1, 0, 0],
                [
                  [s, 0, -s],
                  [s, 0, s],
                  [s, s, s],
                  [s, s, -s],
                ],
              ],
              [
                [-1, 0, 0],
                [
                  [-s, 0, -s],
                  [-s, 0, s],
                  [-s, s, s],
                  [-s, s, -s],
                ],
              ],
              [
                [0, 0, 1],
                [
                  [-s, 0, s],
                  [s, 0, s],
                  [s, s, s],
                  [-s, s, s],
                ],
              ],
              [
                [0, 0, -1],
                [
                  [-s, 0, -s],
                  [s, 0, -s],
                  [s, s, -s],
                  [-s, s, -s],
                ],
              ],
            ])
              sg(
                A.map(v2 => [p[0] + v2[0], H0 + 0.02 + v2[1] * 1.6, p[2] + v2[2]]),
                n,
                w,
              );
          }
        }
    });
  }
  const jadi = (a, b, i, j) => {
    const g = new T.BufferGeometry(),
      F = T.Float32BufferAttribute;
    g.setAttribute('position', new F(p.slice(a * 3, b * 3), 3));
    g.setAttribute('normal', new F(n.slice(a * 3, b * 3), 3));
    g.setAttribute('color', new F(c.slice(a * 3, b * 3), 3));
    g.setIndex(ix.slice(i, j).map(v => v - a));
    return g;
  };
  return [jadi(0, v0, 0, i0), jadi(v0, p.length / 3, i0, ix.length)];
}

// ---------- muka empat menara apartemen di selatan, menumpang di depan bentuk jauh dan bentuk lengkapnya (selatan.js).
// Tiap unit lain: jendela, tirai, lampu, balkon berpagar atau sudah ditutup kaca, AC, jemuran, dan luntur di bawah pelat
export function mukaApartemen(T, C) {
  const p = [],
    n = [],
    c = [],
    ix = [],
    u = [0.94, 0.34],
    v = [-0.34, 0.94],
    pusat = [-452, 588],
    K = 1 / Math.hypot(...u);
  const q = (P, N, w, g = 1) => {
    const o = p.length / 3,
      e = [0, 1, 2].map(k => P[1][k] - P[0][k]),
      f = [0, 1, 2].map(k => P[2][k] - P[0][k]),
      m = (e[1] * f[2] - e[2] * f[1]) * N[0] + (e[2] * f[0] - e[0] * f[2]) * N[1] + (e[0] * f[1] - e[1] * f[0]) * N[2];
    for (const t of P) {
      p.push(...t);
      n.push(...N);
      c.push(w[0] * g, w[1] * g, w[2] * g);
    }
    m > 0 ? ix.push(o, o + 1, o + 2, o, o + 2, o + 3) : ix.push(o, o + 2, o + 1, o, o + 3, o + 2);
  };
  [
    [-26, 15, '#e0ddd4', 1],
    [-8.6, 15, '#b9a688', 0],
    [9, 15, '#dcd3c2', 1],
    [26, 14, '#c4b498', 0],
  ].forEach(([a, lebar, warna, m], no) => {
    const X = pusat[0] + u[0] * a + v[0] * 3,
      Z = pusat[1] + u[1] * a + v[1] * 3,
      y0 = 18,
      hh = 56 + a * 0.06,
      W = C(warna),
      U = [u[0] * K, u[1] * K],
      V = [-U[1], U[0]],
      PH = 3.1;
    for (let i = 0; i < 4; i++) {
      const N = i === 0 ? V.map(k => -k) : i === 1 ? U : i === 2 ? V : U.map(k => -k),
        S = [-N[1], N[0]],
        L = i % 2 ? 19 : lebar,
        D = (i % 2 ? lebar : 19) / 2,
        N3 = [N[0], 0, N[1]],
        h = (...r) => {
          const t = Math.sin(r.reduce((s, x, j) => s + x * (12.99 + 31.7 * j), no * 5.7 + i * 7.1)) * 43758.5;
          return t - Math.floor(t);
        };
      const P = (s, y, d) => [X + N[0] * (D + d) + S[0] * (s - L / 2), y0 + y, Z + N[1] * (D + d) + S[1] * (s - L / 2)],
        muka = (a, b, y, z, w, d) => q([P(a, y, d), P(b, y, d), P(b, z, d), P(a, z, d)], N3, w),
        kotak = (a, b, y, z, d0, d1, w, r = 0) => {
          muka(a, b, y, z, w, d1);
          if (r > 1) return;
          q([P(a, z, d0), P(b, z, d0), P(b, z, d1), P(a, z, d1)], [0, 1, 0], w);
          if (r) return;
          q([P(a, y, d0), P(b, y, d0), P(b, y, d1), P(a, y, d1)], [0, -1, 0], w, 0.45);
          for (const [t, e] of [
            [a, -1],
            [b, 1],
          ])
            q([P(t, y, d0), P(t, y, d1), P(t, z, d1), P(t, z, d0)], [S[0] * e, 0, S[1] * e], w, 0.9);
        };
      const d = 0.32,
        k0 = Math.round(L / 3.1),
        w = L / k0,
        pita = W.map(t => t * 0.84),
        J = Math.floor(hh / PH);
      muka(-d, L + d, 0, hh, W, d);
      kotak(-d - 0.1, L + d + 0.1, hh - 0.2, hh + 1.2, d - 0.5, d + 0.2, i % 2 ? W : pita);
      for (let k = 0; k < k0; k++) {
        const s = k * w,
          balkon = (k + i + no) % 2 === 0;
        if (m && k % 2 === 1) kotak(s - 0.2, s + 0.55, 0, hh + 1.3, d, d + 0.45, [0.33, 0.045, 0.07]);
        for (let j = 0; j < J; j++) {
          const y = j * PH + 0.15,
            r = h(j, k),
            r2 = h(k, j, 5),
            g =
              r < 0.16
                ? [0.17, 0.16, 0.135]
                : r < 0.24
                  ? [0.1, 0.075, 0.055]
                  : r < 0.28
                    ? [0.36, 0.29, 0.17]
                    : [0.03 + 0.05 * r2, 0.036 + 0.055 * r2, 0.042 + 0.06 * r2];
          if (i === 2) {
            muka(s + 0.7, s + w - 0.5, y + 0.85, y + 2.3, g, d + 0.03);
            continue;
          } // sisi selatan membelakangi kampus
          if (balkon) {
            muka(s + 0.7, s + w - 0.2, y + 0.1, y + 2.4, g, d + 0.03);
            if (r2 < 0.4)
              muka(s + 0.7, s + 0.7 + (w - 0.9) * (0.25 + r2), y + 0.1, y + 2.35, [0.19, 0.17, 0.14], d + 0.06);
            kotak(
              s + 0.45,
              s + w - 0.05,
              y - 0.15,
              y,
              d,
              d + 1.05,
              W.map(t => t * 0.92),
              1,
            );
            kotak(
              s + 0.45,
              s + w - 0.05,
              y,
              y + 0.95,
              d + 0.97,
              d + 1.05,
              h(j, 9, k) < 0.14 ? [0.2, 0.19, 0.17] : pita,
              2,
            );
            if (r2 > 0.86) muka(s + 0.45, s + w - 0.05, y + 0.95, y + 2.8, [0.1, 0.12, 0.13], d + 1.0);
            if (h(k, 3, j) < 0.45) kotak(s + 0.8, s + 1.6, y + 0.02, y + 0.62, d, d + 0.35, [0.42, 0.42, 0.4], 2);
            if (h(3, k, j) < 0.22)
              muka(
                s + 0.8,
                s + 1.4 + r,
                y + 0.9,
                y + 1.8,
                [
                  [0.3, 0.06, 0.05],
                  [0.07, 0.1, 0.2],
                  [0.42, 0.41, 0.38],
                  [0.12, 0.2, 0.22],
                ][Math.floor(r2 * 4)],
                d + 0.8,
              );
          } else {
            const t = s + w / 2 + 0.1,
              l = i % 2 ? 0.8 : 1.0;
            muka(t - l, t + l, y + 0.85, y + 2.3, g, d + 0.03);
            muka(
              t - 0.04,
              t + 0.04,
              y + 0.85,
              y + 2.3,
              W.map(t => t * 0.7),
              d + 0.05,
            );
            kotak(
              t - l - 0.1,
              t + l + 0.1,
              y + 2.3,
              y + 2.42,
              d,
              d + 0.38,
              W.map(t => t * 0.92),
              1,
            );
            if (h(j, k, 7) < 0.42)
              kotak(t - l + 0.1, t - l + 0.95, y + 0.05, y + 0.62, d, d + 0.36, [0.44, 0.44, 0.42], 1);
            if (h(k, j, 8) < 0.12)
              muka(
                t + l - 0.3,
                t + l + 0.05,
                y + 0.74 - 0.4 - 1.6 * r2,
                y + 0.74,
                W.map(t => t * 0.8),
                d + 0.02,
              );
          }
        }
      }
      for (let j = 1; j <= J; j++)
        muka(
          -d,
          L + d,
          j * PH - 0.05,
          j * PH + 0.05,
          W.map(t => t * 0.72),
          d + 0.015,
        );
    }
  });
  const g = new T.BufferGeometry(),
    F = T.Float32BufferAttribute;
  g.setAttribute('position', new F(p, 3));
  g.setAttribute('normal', new F(n, 3));
  g.setAttribute('color', new F(c, 3));
  g.setIndex(ix);
  return g;
}
