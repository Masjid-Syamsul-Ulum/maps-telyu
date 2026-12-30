// Letak tiap permukaan basemen di peta cahayanya (data/panggang/basemen.webp, 1024 x 824): kiri atas lantai, kanan atas
// plafon (dilihat dari atas, meter setempat), di bawahnya tembok, tiang, dan balok yang dibentangkan.
// Dipakai alat/basemen.mjs yang menghitung cahayanya dan tempat/basemen/gambar.js yang memakainya.
import { PUSAT, INTI, TEPI, PI2, TIANG, BAGI, LUAR, MASUK, KELUAR, HIDUNG, tepiDi } from './denah.js';
// MAKS = terang paling tinggi yang disimpan, KUAT = kuat satu lampu TL (dua-duanya dalam satuan terang map)
export const LEBAR = 1024,
  TINGGI = 824,
  MAKS = 3,
  KUAT = 7.4,
  DATAR = { p: 28.4, q: 32.6, lp: 56.8, lq: 74, h: 667 };
const A0 = Math.asin(LUAR[1] / TEPI),
  A1 = PI2 + Math.asin(LUAR[0] / TEPI),
  AM = (A0 + A1) / 2;
export const RUPA = {
  luar0: { kotak: [0, 668, 1024, 26], a0: A0, a1: AM, r: TEPI, arah: -1 },
  luar1: { kotak: [0, 695, 1024, 26], a0: AM, a1: A1, r: TEPI, arah: -1 },
  inti: { kotak: [0, 722, 1024, 26], a0: 0, a1: PI2, r: INTI, arah: 1 },
  ramp: [
    [MASUK[0], 1, tepiDi(MASUK[0])],
    [MASUK[1], -1, HIDUNG],
    [KELUAR[0], 1, HIDUNG],
    [KELUAR[1], -1, tepiDi(KELUAR[1])],
  ].map(([p, n, q0], i) => ({ kotak: [i * 256, 749, 255, 26], p, n, q0, q1: 35.2 })),
  tiang: TIANG.map((_, i) => ({ kotak: [i * 18, 776, 17, 26] })),
  hidung: { kotak: [512, 776, 12, 26] },
  putih: { kotak: [530, 776, 8, 8] },
  balok: Array.from({ length: BAGI * 2 }, (_, i) => ({ kotak: [(i % 16) * 64, 803 + (i >> 4) * 9, 63, 8] })),
};
// u, v 0..1 di satu petak -> letaknya di gambar 0..1
export const diPeta = ({ kotak: [x, y, w, h] }, u, v) => [
  (x + 0.5 + (w - 1) * Math.min(1, Math.max(0, u))) / LEBAR,
  (y + 0.5 + (h - 1) * Math.min(1, Math.max(0, v))) / TINGGI,
];
export const datar = (p, q, atas) => [
  ((p + DATAR.p) / DATAR.lp + (atas ? 1 : 0)) * 0.5,
  (((q + DATAR.q) / DATAR.lq) * DATAR.h) / TINGGI,
];
