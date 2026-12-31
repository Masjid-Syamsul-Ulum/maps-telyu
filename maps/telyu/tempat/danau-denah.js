// Garis denah danau dan rektorat yang dipakai bersama danau.js, danau-gedung.js, dan danau-tepian.js.
import { JALAN } from './kampus.js';
import { undi } from '../perkakas/fasad.js';
export const PI = Math.PI,
  elips = (cx, cz, a, b, t0, t1, n) =>
    Array.from({ length: n + 1 }, (_, i) => {
      const t = ((t0 + ((t1 - t0) * i) / n) * PI) / 180;
      return [cx + a * Math.cos(t), cz + b * Math.sin(t)];
    }); // 0 = utara, 90 = timur
export const kot = (a, b, c, d) => [
  [a, b],
  [c, b],
  [c, d],
  [a, d],
];
export const UTARA = [
    [-398, 281],
    [-394, 273.5],
    [-387, 269],
    [-379, 267],
    [-370, 268],
    [-363.5, 273.5],
    [-361, 281],
    [-362, 289],
    [-365, 296.5],
    [-380.5, 296.5],
    [-390, 294.5],
    [-396, 289],
  ],
  SELATAN = [
    [-380.5, 314.5],
    [-364, 314.5],
    [-357, 321],
    [-350.8, 331],
    [-349, 342],
    [-350.6, 354],
    [-355, 364],
    [-362.4, 372],
    [-372, 376.4],
    [-382, 376.4],
    [-392, 372.4],
    [-400, 364.6],
    [-404.6, 354],
    [-405.4, 342],
    [-402.4, 331],
    [-396, 322],
    [-388, 316.4],
  ];
export const GELADAK = kot(-380.5, 295.6, -363.6, 315.4),
  YG = 0.5,
  MURAL = [-396.6, 305.6],
  RM = 14.4,
  PUTAR = [-489, 343];
export const BADAN = [
    [-513, 204],
    [-470, 204],
    ...elips(-470.5, 215, 5.6, 9.6, -80, 80, 10),
    [-470, 226],
    [-482, 226],
    ...elips(-493, 225.6, 10.8, 5.4, 10, 170, 14),
    [-504, 226],
    [-513, 226],
    ...elips(-513, 215, 7, 9.6, 100, 260, 10),
  ],
  H = 21;
// tepi boulevard di tiap z: [z, sisi selatan jalur masuk, median di jalur masuk, median di jalur keluar, sisi utara jalur keluar]
export const TEPIB = [
  [354, -493.2, -486.5, -485.5, -481.2],
  [358, -493.1, -486.4, -485.2, -480.8],
  [380, -492.2, -485.5, -483.6, -479.2],
  [410, -491, -484.3, -482.2, -477.8],
  [427, -490.5, -483.8, -481.6, -477.2],
  [440, -490.1, -483.4, -481.3, -476.9],
];
export const tepiB = (z, i) => {
  let k = 1;
  while (k < TEPIB.length - 1 && TEPIB[k][0] < z) k++;
  const [a, b] = [TEPIB[k - 1], TEPIB[k]],
    t = (z - a[0]) / (b[0] - a[0]);
  return a[i] + (b[i] - a[i]) * t;
};
// Grha Wiyata A dan B: dua gedung berbentuk H dengan halaman di dalamnya. Sisi: 0 dan 4 ujung barat, 10 dan 14 ujung timur, 11 sampai 13 halaman timur
export const WIYATA = [
  [
    [-518.9, 245.1],
    [-534, 245.8],
    [-532.6, 272.7],
    [-541.1, 273.1],
    [-542.7, 246.5],
    [-557.8, 247.3],
    [-555.8, 286.6],
    [-546.2, 286.1],
    [-545.7, 295],
    [-555, 295.4],
    [-553, 334.2],
    [-537.5, 333.3],
    [-538.8, 307.8],
    [-530.1, 307.3],
    [-528.8, 332.9],
    [-514.7, 332.1],
    [-516.8, 291.5],
    [-525.3, 292.2],
    [-525.7, 284.3],
    [-517, 284],
  ],
  [
    [-574.4, 248.9],
    [-589.5, 249.7],
    [-588.1, 276.6],
    [-596.6, 277],
    [-598.2, 250.4],
    [-613.3, 251.2],
    [-611.3, 290.4],
    [-601.7, 290],
    [-601.2, 298.8],
    [-610.5, 299.3],
    [-608.5, 338],
    [-593, 337.1],
    [-594.3, 311.6],
    [-585.6, 311.2],
    [-584.3, 336.7],
    [-570.1, 335.9],
    [-572.2, 295.3],
    [-580.8, 296.1],
    [-581.2, 288.2],
    [-572.5, 287.8],
  ],
];
export const SELASAR = [
  [-515, 244],
  [-520, 242],
  [-526, 237],
  [-532, 230],
  [-536, 223.6],
  [-539, 216],
  [-540.2, 208],
  [-539.6, 199],
  [-538, 190],
  [-534, 182],
  [-529, 175],
  [-522, 169.8],
  [-514, 165],
]; // jalur beratap seng di barat rektorat
export const sumbu = z => {
  const S = JALAN.utama[0];
  let k = 1;
  while (k < S.length - 1 && S[k][1] < z) k++;
  const [a, b] = S[k - 1],
    [c, d] = S[k];
  return a + ((c - a) * (z - b)) / (d - b);
}; // tengah jalan utama di tiap z
// sawit di kedua trotoar jalan utama: [z, sisi]; sisi 1 = utara
// pohon di petak tanah sepanjang trotoar barat jalan lapangan
export const TEPIJALAN = [
  [-506, 340.2],
  [-527, 340.9],
  [-549, 341.9],
  [-571, 343.3],
  [-592, 345.2],
  [-613, 347.2],
]; // tengah trotoar
export const JALUR = Array.from({ length: 14 }, (_, i) => {
  const x = -510.5 - i * 7.3,
    k = Math.min(5, 1 + Math.floor((-506 - x) / 21.5)),
    [a, b] = TEPIJALAN[k - 1],
    [c, d] = TEPIJALAN[k];
  return [x, b + ((d - b) * (x - a)) / (c - a) + 0.35];
});
export const SAWIT = [];
for (let z = 269; z < 316; z += 7.5)
  for (const e of [-1, 1]) if (e < 0 || z < 308) SAWIT.push([z + (e > 0 ? 1.8 : 0), e]);
export const tinggiSawit = (z, e) => 6.2 + 2 * undi(z, e + 6);
export const BONSAI = [
  [-501.6, 263.4],
  [-484.6, 263.4],
];
