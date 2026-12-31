// Basemen parkir TULT, disusun menurut Tio yang tahu tempatnya: mulut masuk dan keluar bersebelahan di sisi timur
// menara, ruang bawahnya melingkar dengan lift di tengah,
// dan di jalan atas ada pembatas di antara keduanya, jadi semua mobil harus lewat basemen dulu. Ukurannya perkiraan; ramp, tiang,
// dan warnanya dicocokkan dengan foto dari Tio: dua lajur dipisah median rendah, dengan trotoar sempit di kedua sisinya.
// Bagian atas berkas ini denahnya saja, tanpa Three.js. Gambar, tabrakan (js/tabrak.js), kamera, dan jalan kaki (jelajah.js) membaca denah yang sama,
// jadi tidak ada tembok yang tidak kelihatan. Koordinat setempat: p = searah utara menara, q = ke timur, meter dari poros menara.
export const O = [53.9, -67.4],
  AX = [0.9965, -0.083],
  AZ = [0.083, 0.9965];
export const keDenah = (p, q) => [O[0] + p * AX[0] + q * AZ[0], O[1] + p * AX[1] + q * AZ[1]];
export const keSetempat = (x, z) => {
  const a = x - O[0],
    b = z - O[1];
  return [a * AX[0] + b * AX[1], a * AZ[0] + b * AZ[1]];
};
export const DALAM = 3,
  ATAS = 40.5,
  BAWAH = 22.5,
  MASUK = [2.3, 6.9],
  KELUAR = [7.5, 12.1],
  PLAFON = -0.3;
// di ramp: median beton rendah, trotoar sempit berkanstin di tepi luar tiap lajur, dan tiang di mulutnya
export const MEDIAN = 0.28,
  TROTOAR = 0.8,
  NAIK = 0.17,
  TIANGMULUT = [0.62, 34.8, 35.5];
// ruang melingkar: PUSAT = letak poros lingkarannya (q), INTI = tembok lift dan tangga, JALUR = tepi dalam dan luar jalur mobil, TEPI = tembok luar
export const PUSAT = -4.2,
  INTI = 10.5,
  JALUR = [16.9, 22.7],
  TEPI = 28;
// lobi tangga di sisi inti yang menghadap ramp: teras setinggi satu undakan, tiang persegi, dan tong sampah
export const TERAS = { p: 2.7, q: PUSAT + 11.7, naik: 0.16 },
  KOTAKPADAT = [
    [2.75, 3.4, 5.6, 7.5],
    [3.5, 4.1, 6.2, 6.8],
  ];
// barikade plastik di kaki median: geser dan q letaknya, l panjangnya, putar miringnya dari arah ramp
export const KAKIMEDIAN = { geser: 0.25, q: 20.85, l: 0.9, putar: 0.5 };
export const LUAR = [2, 12.4],
  HIDUNG = 21.6,
  PI2 = Math.PI * 2,
  BAGI = 16;
const T = 3,
  G = DALAM / (ATAS - BAWAH - T);
export const jari = (p, q) => Math.hypot(p, q - PUSAT),
  kutub = (r, a) => [r * Math.sin(a), PUSAT + r * Math.cos(a)],
  tepiDi = p => PUSAT + Math.sqrt(TEPI * TEPI - p * p); // sudut a: 0 = timur, naik ke utara
// kaki menara: [p, q] dari tempat/tult/. muka(p) = jarak dinding dari poros
const KAKI = [
  [-1.3, 36.11],
  [1.26, 36.14],
  [3.77, 35.87],
  [6.25, 35.45],
  [8.67, 34.78],
  [11.02, 33.9],
  [13.3, 32.91],
];
export const muka = p => {
  let i = 1;
  while (i < KAKI.length - 1 && KAKI[i][0] < p) i++;
  const [a, b] = [KAKI[i - 1], KAKI[i]];
  return a[1] + ((b[1] - a[1]) * (p - a[0])) / (b[0] - a[0]);
};
// lantai ramp: 20 persen, dengan lengkung 3 m di atas dan di bawah supaya kolong tidak menyangkut
// Aspal jalan lingkar di depan ramp naik lebih tinggi 5 cm dari paving parkiran, jadi ujung ramp naik ikut naik (p)
export const lantai = (q, p = 0) => {
  const s = ATAS - q,
    L = ATAS - BAWAH,
    y =
      s <= 0
        ? 0
        : s < T
          ? (-G * s * s) / 2 / T
          : s < L - T
            ? -G * (s - T / 2)
            : s < L
              ? -DALAM + (G * (L - s) ** 2) / 2 / T
              : -DALAM;
  return p > 8.2 && s < 4 ? y + 0.05 * Math.min(1, (p - 8.2) / 1.2) * Math.min(1, 1 - s / 4) : y;
};
export const plafon = q => (q > 32 ? 2.4 : Math.max(PLAFON, 2.4 - ((32 - q) * 2.7) / 7.5));
// tiang bundar di dua lingkaran. Yang menghalangi mulut ramp tidak ada
export const TIANG = Array.from({ length: BAGI }, (_, i) => ((i + 0.5) * PI2) / BAGI)
    .flatMap(a => [kutub(JALUR[0] - 0.45, a), kutub(JALUR[1] + 0.45, a)])
    .filter(([p, q]) => !(q > 15 && p > -0.6 && p < 15)),
  RT = 0.32;
// pembatas di jalan lingkar: dari ujung tembok tengah sampai kanstin luar, sedikit miring ke arah keluar
export const BATAS = [
    [7.2, ATAS + 0.1],
    [8.7, 47],
  ],
  TB = 0.27,
  keBatas = (p, q) => {
    const [[a, b], [c, d]] = BATAS,
      u = c - a,
      v = d - b,
      t = Math.min(1, Math.max(0, ((p - a) * u + (q - b) * v) / (u * u + v * v)));
    return Math.hypot(p - a - u * t, q - b - v * t);
  };
export const diRamp = (p, q) => p >= LUAR[0] && p < LUAR[1] && q >= tepiDi(p) - 1.6 && q < ATAS,
  diTembok = (p, q) =>
    p < MASUK[0] ||
    p >= KELUAR[1] ||
    (p >= MASUK[1] && p < KELUAR[0]) ||
    (q > TIANGMULUT[1] && q < TIANGMULUT[2] && (p < MASUK[0] + TIANGMULUT[0] || p > KELUAR[1] - TIANGMULUT[0])),
  // 0..1: di atas trotoar ramp
  diTrotoar = (p, q) =>
    Math.hypot(p, q - PUSAT) > TEPI && q < ATAS && (p < MASUK[0] + TROTOAR || p > KELUAR[1] - TROTOAR);
const diDalam = (p, q) => diRamp(p, q) || jari(p, q) < TEPI + 0.3;
const padat = (p, q) => {
  const r = jari(p, q);
  if (diRamp(p, q) && (r >= TEPI || q >= HIDUNG))
    return diTembok(p, q) && (r >= TEPI || (p >= MASUK[1] && p < KELUAR[0]));
  if (KOTAKPADAT.some(([a, b, c, d]) => p > a && p < b && q > c && q < d)) return true;
  return r >= TEPI || r < INTI || TIANG.some(([a, b]) => (p - a) ** 2 + (q - b) ** 2 < RT * RT);
};
// benda yang menonjol dari tembok atau berdiri sendiri: tiang separuh di tembok luar, kotak hidran, muka lobi lift, sandaran rendah
// di trotoar ramp, dan barikade di kaki median. Orang yang berjalan menembusnya sedikit, bodi mobil tidak boleh
const menonjol = (p, q) => {
  const r = jari(p, q);
  if (diRamp(p, q) && r >= TEPI) return q < TIANGMULUT[2] && (p < MASUK[0] + 0.13 || p >= KELUAR[1] - 0.13);
  if (r > TEPI - 0.4) {
    const a = Math.atan2(p, q - PUSAT),
      [u, v] = kutub(TEPI, ((Math.floor((a / PI2) * BAGI) + 0.5) * PI2) / BAGI);
    if (Math.hypot(p - u, q - v) < 0.36 && !(v > 14 && u > -0.8 && u < 15)) return true;
    return [1.77, 3.34, 4.91].some(h => {
      const [s, t] = kutub(1, h).map((w, i) => w - (i ? PUSAT : 0));
      return p * s + (q - PUSAT) * t > TEPI - 0.23 && Math.abs(p * t - (q - PUSAT) * s) < 0.38;
    });
  }
  if (r < INTI + 0.5) {
    const [u, v] = [p, q - PUSAT];
    return Math.max(Math.abs(u), -v) < INTI + 0.15 && Math.min(Math.abs(u), Math.abs(v)) < 2.5;
  }
  const { geser, q: q0, l, putar } = KAKIMEDIAN,
    [u, v] = [p - (MASUK[1] + KELUAR[0]) / 2 - geser, q - q0],
    [c, s] = [Math.cos(putar), Math.sin(putar)];
  if (p > 3.4 && p < 3.63 && q > 6.9 && q < 7.42) return true; // dua tabung pemadam di samping tiang lobi
  return Math.abs(v * c + u * s) < l / 2 && Math.abs(u * c - v * s) < 0.25;
};
// setinggi apa undakan (trotoar ramp dan teras lobi) dari jalan di sampingnya; 0 = jalan
export const naikDi = (p, q) =>
  diRamp(p, q) ? (diTrotoar(p, q) ? NAIK : 0) : Math.abs(p) < TERAS.p && q > 0 && q < TERAS.q ? TERAS.naik : 0;
// persis seperti yang digambar (untuk mobil): lantai ramp selebar lajurnya saja, sebelum trotoarnya mulai masih lantai rata; jalur dalam
// trotoar 3 cm lebih rendah dari kanstinnya, dan tidak ikut naik bersama aspal di mulut ramp. rata = jalannya saja, tanpa undakan
const dasarMobil = (p, q, rata = false) => {
  if (!diRamp(p, q)) return -DALAM + (rata ? 0 : naikDi(p, q));
  const tepi = Math.min(p - MASUK[0], KELUAR[1] - p);
  if (tepi < TROTOAR && !diTrotoar(p, q)) return -DALAM;
  return rata || !diTrotoar(p, q) ? lantai(q, p) : lantai(q) + (tepi < TROTOAR - 0.16 ? NAIK - 0.03 : NAIK);
};
export const dasar = (p, q) => (diRamp(p, q) ? lantai(q, p) : -DALAM) + naikDi(p, q);
// kotak denah yang memuat seluruh basemen: [x0, z0, x1, z1]
export const KOTAK = (() => {
  const R = TEPI + 0.3,
    s = [
      [-R, PUSAT - R],
      [R, PUSAT - R],
      [R, 47.4],
      [-R, 47.4],
    ].map(v => keDenah(...v));
  return [
    Math.min(...s.map(v => v[0])),
    Math.min(...s.map(v => v[1])),
    Math.max(...s.map(v => v[0])),
    Math.max(...s.map(v => v[1])),
  ];
})();
const luarKotak = (x, z) => x < KOTAK[0] || x > KOTAK[2] || z < KOTAK[1] || z > KOTAK[3];
// x, z di koordinat denah. undefined = bukan daerah basemen, null = tembok, tiang, atau pembatas, angka = tinggi lantainya.
// mobil = true: benda yang menonjol juga menghalangi (dipakai game)
export function bawah(x, z, mobil = false) {
  if (luarKotak(x, z)) return undefined;
  const [p, q] = keSetempat(x, z);
  if (!diDalam(p, q)) return keBatas(p, q) < TB ? null : undefined;
  return padat(p, q) || (mobil && menonjol(p, q)) ? null : mobil ? dasarMobil(p, q) : dasar(p, q);
}
// rata = tinggi jalannya saja, tanpa undakan: di game ban memanjat undakannya sendiri, seperti kanstin di jalan
export const tinggiLantai = (x, z, rata = false) => {
  if (luarKotak(x, z)) return undefined;
  const [p, q] = keSetempat(x, z);
  return diDalam(p, q) ? (rata ? dasarMobil(p, q, true) : dasar(p, q)) : undefined;
};
// setinggi apa kamera boleh naik; di luar mulut batasnya hilang pelan-pelan supaya kameranya tidak melompat
export const batasKamera = (x, z) => {
  if (luarKotak(x, z)) return Infinity;
  const [p, q] = keSetempat(x, z);
  if (jari(p, q) < TEPI + 0.3) return PLAFON - 0.42;
  if (!diRamp(p, q)) return Infinity;
  const m = muka(p) - 0.35;
  return q < m ? plafon(q) - 0.4 : 2 + (q - m) * 0.9;
};
// 0 = di luar, 1 = gelap di bawah
export const teduh = (x, z) => {
  if (luarKotak(x, z)) return 0;
  const [p, q] = keSetempat(x, z);
  if (!diDalam(p, q)) return 0;
  const s = Math.min(1, Math.max(0, (37 - q) / 11));
  return s * s * (3 - 2 * s);
};

// lampu TL: letak tengahnya, arah memanjangnya, dan tingginya
export const LAMPU = [
  ...Array.from({ length: BAGI }, (_, i) => {
    const a = (i * PI2) / BAGI,
      [p, q] = kutub((JALUR[0] + JALUR[1]) / 2, a);
    return { p, q, d: [Math.cos(a), -Math.sin(a)] };
  }),
  ...Array.from({ length: 8 }, (_, i) => {
    const a = (i * PI2) / 8,
      [p, q] = kutub(INTI + 1.3, a);
    return { p, q, d: [Math.cos(a), -Math.sin(a)] };
  }),
  ...[31, 27]
    .flatMap(q => [
      [5, q],
      [9.4, q],
    ])
    .map(([p, q]) => ({ p, q, d: [0, 1], ramp: true })),
].map(l => ({ ...l, y: (l.ramp ? plafon(l.q) : PLAFON) - 0.2 }));

// ---------- lubang di tanah dan di kaki menara, dipotong sesudah cahaya panggang dipasang (perkakas/lubang.js)
const persegi = (a, b, c, d) =>
  [
    [a, c],
    [b, c],
    [b, d],
    [a, d],
  ].map(v => keDenah(...v));
// dari titik (x, y, z) di dalam basemen, apakah dunia luar bisa kelihatan lewat ramp? Garis pandangnya harus lewat
// mulut dalam ramp (q = 21,5) lalu mulut luarnya (q = 34), dan tidak terhalang inti lift.
// Ragu berarti ya. Yang masuk ke kiri dan kanan mulut dalam itu juga diberikan (tepi), supaya bisa dicocokkan dengan arah kamera
const Q1 = 21.5,
  Q2 = 34,
  P1 = LUAR[0] - 0.5,
  P2 = LUAR[1] + 0.5;
export const tepiRamp = [
  [P1, Q1],
  [P2, Q1],
].flatMap(q => {
  const [x, z] = keDenah(...q);
  return [
    [x, -DALAM, z],
    [x, PLAFON + 0.4, z],
  ];
});
// kamera sudah di ramp: mulut dalamnya ada di belakang, jadi dunia luar selalu digambar
export const diMulut = (x, z) => keSetempat(x, z)[1] > Q1 - 1.5;
export function luarTampak(x, y, z) {
  const [p, q] = keSetempat(x, z);
  if (y > PLAFON || jari(p, q) > TEPI || q > Q1 - 1.5) return true;
  const s = (Q2 - q) / (Q1 - q);
  if (p + (P2 - p) * s < P1 || p + (P1 - p) * s > P2) return false;
  const halang = a => {
    const u = a - p,
      v = Q1 - q,
      t = Math.min(1, Math.max(0, (-p * u + (PUSAT - q) * v) / (u * u + v * v)));
    return jari(p + u * t, q + v * t) < INTI - 0.3;
  };
  return !(halang(P1) && halang(P2));
}
export const LUBANG = [
  {
    denah: persegi(LUAR[0] + 0.04, LUAR[1] - 0.04, 20.5, ATAS),
    y0: -1.5,
    y1: 4.72,
    nama: /^(lahan|lahandekat|lahanjauh|pita|polos|gelang|aneka|kanstin|perdu)/,
  },
  { denah: persegi(1, 12.9, 36, 42), y0: -1, y1: 3, nama: /^perdu/ },
  {
    denah: Array.from({ length: 32 }, (_, i) => keDenah(...kutub(TEPI + 0.3, (i * PI2) / 32))),
    y0: -1.5,
    y1: -0.2,
    nama: /^lahan(jauh|dekat)$/,
  },
];
