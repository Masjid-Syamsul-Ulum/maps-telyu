// Sisi utara menara TULT: jalan lingkar, pintu ke Jl. Sukapura, dan tembok batas kampus.
// Bentuknya diukur dari foto satelit (lengkung jalan, tembok, pelataran) dan OpenStreetMap (Jl. Sukapura,
// © kontributor OpenStreetMap, ODbL). Letak semak dan pohon masih perkiraan. Koordinat denah: x utara, z timur, meter.
const P0 = [53.9, -67.4],
  D = Math.PI / 180; // poros menara
// titik di lengkung; sudut 0 = utara, 90 = timur. Jalan menempel di utara dan renggang di timur dan barat
const titik = (s, rn, re) => [P0[0] + rn * Math.cos(s * D), P0[1] + re * Math.sin(s * D)];
const lengkung = (a, b, rn, re, n = 36) =>
  Array.from({ length: n + 1 }, (_, i) => titik(a + ((b - a) * i) / n, rn, re));
const DALAM = [34, 41.5],
  LUAR = [40.4, 48.6],
  PINTU = [-69.9, -62.9]; // PINTU: z kiri dan kanan jalan keluar
const X_SUKAPURA = 109;

export const SUKAPURA = [
  [104.5, -200],
  [106.5, -160],
  [108, -128],
  [109.2, -90],
  [111.2, -48],
  [113, -20],
  [117.2, -4],
  [121.3, 13],
  [119.5, 23],
  [98, 34.5],
  [66, 46.5],
  [38, 56.5],
  [22, 72],
  [19.5, 84],
];
export const petaLingkar = {
  jalan: [...lengkung(-142, 70, ...LUAR), ...lengkung(70, -142, ...DALAM)],
  pintu: [
    [92, PINTU[0]],
    [X_SUKAPURA, PINTU[0]],
    [X_SUKAPURA, PINTU[1]],
    [92, PINTU[1]],
  ],
  pelataran: [
    [
      [71.5, -114.6],
      [84.8, -103.2],
      [79.6, -97.5],
      [66.5, -110.2],
    ],
    [
      [89.9, -40.4],
      [92.9, -36.8],
      [81.8, -23.3],
      [77.6, -28.2],
    ],
  ],
};

export function tanahLingkar({ datar, kanstin }) {
  const { jalan, pintu, pelataran } = petaLingkar;
  // nomor lapisan kecil = di atas: dari jauh urutan ini yang menentukan, bukan beda tinggi beberapa sentimeter
  datar(
    5,
    6,
    [
      [46, -97.2],
      [18, -97.2],
      [18, -112.8],
      [24.3, -114.2],
      [84, -126.2],
      [101, -128],
      [104, -62],
      [104, -29],
      [75, -22.4],
      [75, -40],
    ],
    0.03,
    { sd: 16 },
  );
  datar(0, 4, jalan, 0.05);
  datar(0, 4, pintu, 0.048);
  datar(7, 0, pelataran[0], 0.056, { e: () => [2.4, 2.4], sd: 1 });
  datar(6, 0, pelataran[1], 0.056, { sd: 1 });
  // jalur pejalan kaki batako di luar kanstin, dengan bibir beton pucat
  for (const [a, b] of [
    [-118, -76],
    [-36, -5.4],
    [5.4, 66],
  ]) {
    const g = d => lengkung(a, b, LUAR[0] + d, LUAR[1] + d);
    datar(8, 3, [...g(0.1), ...g(1.35).reverse()], 0.1, { sd: 1 });
    kanstin(g(1.42), false, { jenis: 1, h: 0.13, w: 0.16, bl: 1.2, sisi: -1, sd: 15, y: 0.03 });
  }
  // kanstin di kedua tepi, terputus di pintu, pelataran, dan pertemuan dengan parkiran
  for (const [a, b] of [
    [-118, -76],
    [-36, -5.4],
    [5.4, 66],
  ])
    kanstin(lengkung(a, b, ...LUAR), false, { sisi: 1, sd: 11, y: 0.03 });
  kanstin(lengkung(-112, 62, ...DALAM, 48), false, { sisi: -1, sd: 12, y: 0.03 });
  kanstin([titik(-5.4, ...LUAR), [104, PINTU[0]]], false, { sisi: 1, sd: 13, y: 0.03 });
  kanstin([titik(5.4, ...LUAR), [104, PINTU[1]]], false, { sisi: -1, sd: 14, y: 0.03 });
}

export function bangunanLingkar({ tembok, C }) {
  const c = C('#cdc6bb'),
    cp = C('#b8b2a7');
  tembok(
    [
      [84, -127],
      [101.5, -128.4],
      [104, PINTU[0] - 0.6],
    ],
    1.95,
    3.6,
    c,
    cp,
  );
  tembok(
    [
      [104, PINTU[1] + 0.6],
      [105, -28.5],
      [69.5, -21.8],
    ],
    1.95,
    3.6,
    c,
    cp,
  );
}

// [x, z, lebar, tinggi]: semak pangkas di antara jalan dan menara
export const SEMAK_LINGKAR = [22, 34, 46, 58, 70, 80, -30, -48, -64, -80].map((s, i) => [
  ...titik(s, 32.6, 39.6),
  1.7 + (i % 3) * 0.25,
  1.5 + (i % 2) * 0.25,
]);
// [x, z, skala]: pohon di tepi luar
export const POHON_LINGKAR = [
  [-8, 47.6, 56],
  [-20, 45.4, 52.6],
  [-33, 49.5, 58],
  [10, 48, 56],
  [22, 48.4, 55.5],
  [36, 45, 52.6],
  [44, 47, 54.5],
  [54, 45, 53],
  [-82, 45.4, 55.2],
  [-14, 46, 53],
  [-26, 47, 54],
  [-40, 47, 55],
  [16, 45.5, 52.5],
  [28, 46, 53],
  [66, 44, 53],
  [-92, 44, 54],
  [-104, 44, 54],
].map(([s, a, b], i) => [...titik(s, a, b), 0.8 + (i % 3) * 0.15]);
