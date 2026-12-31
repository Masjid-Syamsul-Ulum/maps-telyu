// Sumbu dan garis denah Convention Hall dan dua fakultas di sebelahnya, dipakai bersama aula.js dan aula-fakultas.js.
import { JALAN } from './kampus.js';
import { geserGaris } from '../perkakas/simpang.js';
// Kedua fakultas sejajar, jadi memakai satu sumbu: s = meter ke timur laut dari sudut barat laut gedung kreatif, m = meter ke tenggara (ke parkirannya)
const L0 = [-303.4, 262.3],
  ds = [0.81, 0.5864],
  dm = [-0.5864, 0.81],
  pt = (s, m) => [L0[0] + ds[0] * s + dm[0] * m, L0[1] + ds[1] * s + dm[1] * m],
  petak = (s0, s1, m0, m1) => [pt(s0, m0), pt(s1, m0), pt(s1, m1), pt(s0, m1)];
export const FIK = [
    petak(0, 44, 0, 20.6),
    petak(44, 54, 1.5, 19.4),
    petak(54, 88, 0, 20.6),
    petak(88, 97.2, 0.6, 19.8),
  ],
  EKONOMI = petak(124.6, 166, -1.2, 21.4),
  BLOKC = [
    [141.5, 21.4],
    [166, 21.4],
    [166, 30.8],
    [174.3, 30.8],
    [174.3, 64],
    [141.5, 64],
  ].map(q => pt(...q)),
  ALAT = [pt(114.8, -4.4), pt(123.2, -4.4), pt(121.6, 9.2), pt(113.9, 9.2)];
export const STUDIO = [
    [-329, 251],
    [-309, 259],
    [-323, 285],
    [-342, 280],
  ],
  TEDUH = petak(15.6, 19.6, 26, 51);
// bak tanaman bertembok putih di taman tengah parkiran, sudut-sudutnya tumpul
const tumpul = (s0, s1, m0, m1, r = 1.4) =>
  [
    [s0 + r, m0],
    [s1 - r, m0],
    [s1, m0 + r],
    [s1, m1 - r],
    [s1 - r, m1],
    [s0 + r, m1],
    [s0, m1 - r],
    [s0, m0 + r],
  ].map(q => pt(...q));
export const BAK = [
    tumpul(32.6, 41.8, 37, 43.4),
    tumpul(33.4, 45.6, 45, 50.2),
    tumpul(56, 65.7, 37, 43, 1.8),
    tumpul(67.2, 75.2, 37, 43),
    tumpul(55.6, 73.2, 45.2, 49.4),
  ],
  KOLAM = tumpul(47.2, 54, 44, 50.2, 0.8),
  TAMAN_FIK = tumpul(31.4, 76.2, 36.1, 50.2);
export const segi = geserGaris(JALAN.timur[0], 4.3),
  utara = geserGaris(JALAN.aula[1][0], 4.3),
  SEGITIGA = [
    [-157, 262],
    [-133, 279],
    [-116.6, 291.5],
    ...geserGaris(JALAN.timur[0], 6.2).slice(1, 4),
    [-151, 345.5],
    ...geserGaris(JALAN.aula[1][0], 6.2).slice(2, 5),
    [-196.5, 316.5],
    [-187, 304],
    [-166, 270],
  ];
export { ds, dm, pt, petak };
