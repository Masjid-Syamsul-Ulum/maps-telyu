// Letak dan ukuran tapak kompleks asrama: gedung, asrama putri, bangunan lain, lapangan, gang, dan batas kompleks.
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

export { GANG, LORONG, LAPANGAN };
