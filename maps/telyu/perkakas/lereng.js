// Tanah miring: tanjakan dan turunan. Tanpa three.js, jadi dipakai fisika (jelajah.js), gambar (lereng-gambar.js), dan alat di Node.
//
//   tinggiLereng(x, z) -> meter di atas tanah datar lama, koordinat denah (+x utara, +z timur)
//   Semua data lain (peta tabrakan .bin, tinggi kanstin, bentuk gedung) tetap dihitung dari tanah datar: tinggi akhir = nilai lama + tinggiLereng
//
// Datanya dua tabel kecil:
//   JALUR     garis sepanjang jalan, [[x, z, tinggi], ...]. Di antaranya diratakan sendiri: makin dekat ke satu garis makin ikut garis itu
//   BANTALAN  tapak yang harus datar: { nama, denah: [[x, z], ...], tinggi, tepi }. tinggi kosong = rata-rata tanah di bawahnya; tepi = lebar tanah yang
//             menyesuaikan di sekelilingnya (kosong = dihitung dari besar undakannya); tapak yang bersentuhan atau grupnya sama disamakan
// tingginya. Kawasan TULT, basemen, dan lapangan latihan dipaku di 0
import { TAPAK } from '../data/lereng/bantalan.js';

const kotak = (x0, z0, x1, z1) => [
  [x0, z0],
  [x1, z0],
  [x1, z1],
  [x0, z1],
];

// Tinggi jalan hasil membaca foto 360 dari atap mobil: kemiringan mobil terhadap garis tegak gedung dan tiang, disatukan supaya tempat yang
// dilewati dua kali tingginya sama.
// Beda dekat (tanjakan) bisa dipercaya sekitar 0,2 m; beda antar kawasan yang berjauhan bisa meleset sampai 1 m lebih,
// dan sebagian kecilnya ditahan model ketinggian Copernicus DEM GLO-30 (© DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018
// provided under COPERNICUS by the European Union and ESA; all rights reserved)
export const JALUR = [
  [
    [-603, 394, -2.58],
    [-607, 398, -2.58],
    [-601, 408, -2.58],
    [-598, 408, -2.54],
    [-596, 406, -2.49],
    [-594, 397, -2.33],
    [-598, 372, -1.89],
    [-599, 366, -1.96],
    [-604, 355, -1.98],
    [-624, 356, -2.07],
    [-631, 359, -2.09],
    [-639, 355, -2.11],
    [-650, 355, -2.13],
    [-731, 361, -2.41],
    [-794, 360, -2.64],
    [-804, 359, -2.6],
    [-810, 355, -2.58],
    [-831, 334, -2.6],
    [-835, 325, -2.61],
    [-840, 250, -2.72],
    [-844, 208, -3.09],
  ],
  [
    [-844, 208, -3.09],
    [-844, 191, -3.24],
    [-848, 122, -3.3],
    [-846, 112, -3.3],
    [-826, 86, -3.43],
    [-818, 81, -3.46],
    [-795, 78, -3.55],
    [-658, 71, -2.2],
    [-650, 73, -2.22],
    [-644, 79, -2.25],
    [-642, 88, -2.25],
    [-637, 199, -2.25],
    [-634, 203, -2.25],
    [-558, 195, -1.83],
    [-549, 197, -1.82],
    [-545, 202, -1.82],
    [-548, 209, -1.82],
    [-557, 213, -1.82],
    [-569, 214, -1.89],
    [-598, 216, -2.06],
    [-621, 213, -2.21],
    [-647, 211, -2.2],
  ],
  [
    [-647, 211, -2.2],
    [-652, 212, -2.2],
    [-657, 213, -2.01],
    [-661, 214, -2.01],
    [-675, 218, -2.28],
    [-707, 223, -2.29],
    [-714, 222, -2.29],
    [-718, 218, -2.3],
    [-715, 212, -2.3],
    [-690, 211, -2.32],
    [-684, 214, -2.33],
    [-678, 221, -2.27],
    [-673, 223, -2.24],
    [-661, 218, -2.06],
    [-656, 215, -2.06],
    [-642, 202, -2.25],
    [-648, 87, -2.26],
    [-646, 79, -2.26],
    [-639, 75, -2.26],
    [-636, 74, -2.19],
    [-615, 71, -2.14],
    [-529, 67, -2.03],
    [-516, 69, -2.01],
    [-499, 81, -2.04],
    [-492, 82, -2.04],
    [-428, 79, -1.66],
    [-423, 83, -1.64],
    [-421, 106, -1.57],
  ],
  [
    [-421, 106, -1.57],
    [-422, 149, -1.41],
    [-419, 151, -1.39],
    [-417, 170, -1.28],
    [-413, 174, -1.24],
    [-398, 174, -1.44],
    [-401, 175, -1.48],
    [-399, 172, -1.53],
    [-394, 162, -1.67],
    [-388, 159, -1.76],
    [-372, 157, -1.76],
    [-366, 163, -1.76],
    [-363, 178, -1.72],
    [-360, 183, -1.7],
    [-344, 185, -1.67],
    [-327, 180, -1.65],
    [-325, 168, -1.64],
    [-332, 74, -1.48],
    [-334, 66, -1.59],
    [-340, 62, -1.68],
    [-357, 65, -1.72],
    [-374, 77, -1.75],
    [-384, 81, -1.76],
    [-390, 86, -1.66],
    [-396, 88, -1.6],
    [-403, 88, -1.54],
    [-418, 89, -1.62],
    [-423, 85, -1.65],
    [-420, 81, -1.87],
    [-392, 78, -1.79],
  ],
  [
    [-392, 78, -1.79],
    [-379, 77, -1.76],
    [-368, 74, -1.74],
    [-350, 59, -1.71],
    [-307, 55, -1.76],
    [-271, 49, -1.37],
    [-254, 44, -1.37],
    [-212, 45, -1.41],
    [-207, 43, -1.24],
    [-204, 39, -1.05],
    [-204, 33, -0.96],
    [-203, 23, -0.92],
    [-197, 19, -0.9],
    [-190, 18, -0.92],
    [-174, 18, -1.58],
    [-90, 17, -1.62],
    [-81, 17, -0.94],
    [-28.4, 16.0, -1.05],
    [-19.8, 16.0, 0.0],
    [9, 12, 0.0],
    [14, 6, 0.0],
    [19, -22, 0],
    [23, -28, 0],
    [29, -31, 0.0],
    [46, -27, 0],
    [34, -31, 0],
    [25, -30, 0],
    [25, -36, 0],
    [16, -43, 0],
  ],
  [
    [16, -43, 0],
    [6, -95, 0],
    [-1, -97, 0],
    [-15.7, -94.2, 0.0],
    [-19.8, -89.8, 0.0],
    [-20.7, -82.3, 0],
    [-19.1, 10.7, 0.0],
    [-16.3, 15.4, 0.0],
    [-2, 17, 0.0],
    [4, 20, 0.0],
    [8, 32, 0.0],
    [7, 48, -1.04],
    [-12.3, 148.4, -1.01],
    [-17.2, 173.9, -1.53],
    [-23.7, 211.0, -1.46],
    [-27.8, 220.4, -1.45],
    [-38, 229, -1.42],
    [-77, 248, -1.34],
    [-81, 250, -1.27],
    [-87, 250, -1.15],
    [-93, 246, -1.03],
    [-126, 221, -0.97],
    [-132, 222, -0.97],
  ],
  [
    [-132, 222, -0.97],
    [-147, 244, -0.88],
    [-154, 250, -1.14],
    [-160, 250, -1.13],
    [-173, 242, -1.13],
    [-191, 228, -1.13],
    [-196, 220, -1.19],
    [-198, 199, -1.27],
    [-201, 114, -0.9],
    [-202, 55, -0.98],
    [-205, 50, -1.09],
    [-221.2, 48.5, -1.39],
    [-274, 50, -1.37],
    [-281, 52, -1.49],
    [-287, 56, -1.63],
    [-290, 66, -1.83],
    [-286, 173, -1.91],
    [-283, 180, -1.89],
    [-270, 185, -1.66],
    [-261, 193, -1.48],
    [-241, 210, -1.42],
    [-218.6, 215.4, -1.36],
    [-199, 228, -1.19],
  ],
  [
    [-199, 228, -1.19],
    [-191, 235, -1.12],
    [-156, 261, -1.12],
    [-121, 289, -0.65],
    [-120, 298, -0.57],
    [-123, 306, -0.49],
    [-136, 330, -0.21],
    [-147, 348, -0.36],
    [-151, 352, -0.4],
    [-154, 351, -0.36],
    [-168, 343, -0.19],
    [-197, 323, -0.38],
    [-210, 318, -0.33],
    [-219.8, 328.4, -0.28],
    [-246, 362, -1.04],
    [-252, 365, -1.16],
    [-258, 364, -1.27],
    [-275, 348, -1.24],
    [-310, 324, -1.21],
    [-312, 318, -1.2],
    [-305, 306, -1.2],
    [-300, 305, -1.2],
    [-292, 308, -1.2],
    [-261, 336, -1.2],
    [-246, 346, -1.2],
    [-227.7, 352.8, -0.42],
    [-225.1, 356.7, -0.67],
  ],
  [
    [-225.1, 356.7, -0.67],
    [-218.6, 362.7, -1.14],
    [-216.7, 368.3, -1.46],
    [-219.6, 375.8, -1.46],
    [-232.7, 390.8, -1.46],
    [-250, 399, -1.46],
    [-265, 414, -1.47],
    [-271, 430, -1.47],
    [-270, 443, -1.47],
    [-280, 461, -1.48],
    [-288, 466, -1.48],
    [-305, 469, -1.5],
    [-317, 485, -1.44],
    [-327, 501, -1.49],
    [-323, 509, -1.5],
    [-296, 528, -1.59],
    [-282, 535, -1.61],
    [-276, 534, -1.62],
    [-274, 531, -1.62],
    [-277, 524, -1.61],
    [-311, 496, -1.4],
    [-315, 490, -1.43],
    [-314, 485, -1.44],
    [-302, 466, -1.51],
    [-305, 461, -1.54],
    [-313, 458, -2.11],
    [-336, 476, -2.29],
    [-342, 475, -2.32],
    [-352, 466, -2.23],
    [-364, 464, -2.14],
    [-368, 468, -2.13],
    [-364, 481, -2.07],
  ],
  [
    [-364, 481, -2.07],
    [-365, 487, -2.03],
    [-371, 495, -2.06],
    [-392, 517, -2.15],
    [-398, 518, -2.18],
    [-402, 514, -2.18],
    [-401, 506, -2.17],
    [-380, 483, -2.14],
    [-366, 458, -2.14],
    [-364, 453, -1.89],
    [-362, 446, -1.85],
    [-357, 445, -2.21],
    [-346, 463, -2.16],
    [-337, 470, -2.27],
    [-336, 476, -2.3],
    [-362, 509, -2.38],
    [-377, 528, -2.16],
    [-382, 535, -2.04],
    [-393, 543, -2.36],
    [-399, 542, -2.41],
    [-454, 487, -2.95],
    [-476, 472, -3.02],
    [-484, 462, -2.76],
    [-486, 443, -2.13],
    [-488, 386, -1.48],
  ],
  [
    [-488, 386, -1.48],
    [-490, 362, -1.16],
    [-490, 285, -0.57],
    [-493, 260, -0.61],
    [-502, 244, -0.71],
    [-500, 239, -0.73],
    [-495, 237, -0.76],
    [-488, 239, -0.72],
    [-486, 245, -0.69],
    [-493, 259, -0.6],
    [-493, 282, -0.59],
    [-492, 320, -0.86],
    [-492, 331, -0.98],
    [-494, 339, -1.01],
    [-499, 344, -1.04],
    [-508, 346, -1.06],
    [-537, 345, -1.69],
    [-570, 347, -1.78],
    [-577, 350, -1.8],
    [-579, 356, -1.81],
    [-581, 371, -1.85],
  ],
  // ditaksir, tidak terlihat dari foto: jalan samping asrama dan tanah di balik pagar TULT
  [
    [16, 32, 0.0],
    [13, 48, -1.04],
  ],
  [
    [-55, 14, -0.98],
    [-56, -125, -0.98],
  ],
  [
    [-91, 15, -1.62],
    [-91, -125, -1.62],
  ],
  [
    [116, -125, 0.0],
    [116, 24, 0.0],
  ],
  [
    [30, 32, 0.0],
    [110, 32, 0.0],
  ],
];

export const NOL = [
  // pelataran TULT 1 m di atas jalan asrama dan jalan pinggir tembok. Tanjakannya di gerbang batu, x -28 sampai -20 (di foto dari
  // dalam mobil naiknya sekitar 1 m dalam 6 sampai 7 m), dan di jalan pinggir tembok (z 32 sampai 48), di luar tapak ini
  {
    nama: 'TULT',
    denah: [
      [-24, -125],
      [110, -125],
      [110, 26],
      [20, 31.5],
      [1, 31.5],
      [1, 20.5],
      [-18, 20.5],
      [-18, 9],
      [-24, 6],
    ],
    tinggi: 0,
    tepi: 5,
  },
  { nama: 'puncak tanjakan gerbang batu', denah: kotak(-19.8, 9, -17, 21.5), tinggi: 0, tepi: 9 },
  {
    nama: 'halaman GSG (latihan drift, manuver, dan slalom motor)',
    denah: [
      [-659.6, 195],
      [-651.8, 208],
      [-651.5, 217.6],
      [-657, 230.6],
      [-733.5, 236.6],
      [-733.9, 197.4],
    ],
    tinggi: -2.28,
    tepi: 6,
  },
];

const AIR = [
  {
    nama: 'danau',
    tepi: 25,
    denah: [
      [-400, 281],
      [-396, 272],
      [-388, 267],
      [-379, 265],
      [-369, 266],
      [-362, 272.5],
      [-359, 281],
      [-361.6, 295],
      [-361.6, 316],
      [-355, 320],
      [-348.6, 331],
      [-347, 342],
      [-348.6, 355],
      [-354, 366],
      [-362, 374],
      [-372, 378.4],
      [-382, 378.4],
      [-393, 374],
      [-402, 366],
      [-406.6, 354],
      [-407.4, 342],
      [-404.4, 330],
      [-398, 320],
      [-389, 314],
      [-382.4, 313],
      [-382.4, 298],
      [-391, 296.5],
      [-398, 290],
    ],
  },
];

const G = 4,
  N = 1024,
  X0 = -2448,
  Z0 = -1848,
  SISI = 4096,
  SEL = 16,
  NS = SISI / SEL; // kotak hitungannya; di luar itu mengikuti tepinya
export const KOTAK = { x: X0, z: Z0, sisi: SISI };

const pipih = P => Float64Array.from(P.flat()),
  jarakPipih = (P, x, z) => {
    let d = 1e18,
      dalam = false,
      ax = P[P.length - 2],
      az = P[P.length - 1];
    for (let i = 0; i < P.length; i += 2) {
      const bx = P[i],
        bz = P[i + 1],
        ux = bx - ax,
        uz = bz - az,
        px = x - ax,
        pz = z - az;
      let t = (px * ux + pz * uz) / (ux * ux + uz * uz || 1);
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = px - ux * t,
        ez = pz - uz * t,
        e = ex * ex + ez * ez;
      if (e < d) d = e;
      if (az > z !== bz > z && px < (pz / uz) * ux) dalam = !dalam;
      ax = bx;
      az = bz;
    }
    return dalam ? 0 : Math.sqrt(d);
  };
const jarakKe = (P, x, z) => jarakPipih(pipih(P), x, z);

// satu bidang tanah dari satu set data. Halaman dan fisika memakai yang di bawah (tinggiLereng); tes boleh membuat yang lain
export function buatLereng({ jalur = [], bantalan = [] } = {}) {
  const aktif = jalur.some(P => P.some(p => p[2])) || bantalan.some(b => b.tinggi),
    R = [];
  for (const P of jalur)
    for (let i = 1; i < P.length; i++) {
      const [ax, az, ah] = P[i - 1],
        [bx, bz, bh] = P[i],
        ux = bx - ax,
        uz = bz - az;
      R.push([ax, az, ah, ux, uz, bh - ah, 1 / (ux * ux + uz * uz || 1)]);
    }
  // tanah dasar: rata-rata berbobot jarak ke tiap ruas di kisi 4 m, lalu dilicinkan (B-spline kuadrat), jadi kemiringannya tidak pernah patah
  const kisi = aktif && R.length ? new Float32Array(N * N).fill(NaN) : null;
  const RR = Float64Array.from(R.flat()),
    simpul = (i, j) => {
      i = i < 0 ? 0 : i >= N ? N - 1 : i;
      j = j < 0 ? 0 : j >= N ? N - 1 : j;
      const c = j * N + i,
        v = kisi[c];
      if (v === v) return v;
      const x = X0 + i * G,
        z = Z0 + j * G;
      let a = 0,
        b = 0;
      for (let k = 0; k < RR.length; k += 7) {
        const px = x - RR[k],
          pz = z - RR[k + 1],
          ux = RR[k + 3],
          uz = RR[k + 4];
        let t = (px * ux + pz * uz) * RR[k + 6];
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = px - ux * t,
          ez = pz - uz * t,
          d = ex * ex + ez * ez + 9,
          w = 1 / (d * d);
        a += w * (RR[k + 2] + RR[k + 5] * t);
        b += w;
      }
      return (kisi[c] = a / b);
    };
  const dasar = (x, z) => {
    if (!kisi) return 0;
    const u = Math.min(N - 1, Math.max(0, (x - X0) / G)),
      v = Math.min(N - 1, Math.max(0, (z - Z0) / G)),
      i = Math.round(u),
      j = Math.round(v),
      p = u - i,
      q = v - j,
      a = (0.5 - p) ** 2 / 2,
      c = (0.5 + p) ** 2 / 2,
      b = 1 - a - c,
      d = (0.5 - q) ** 2 / 2,
      f = (0.5 + q) ** 2 / 2,
      e = 1 - d - f;
    return (
      d * (a * simpul(i - 1, j - 1) + b * simpul(i, j - 1) + c * simpul(i + 1, j - 1)) +
      e * (a * simpul(i - 1, j) + b * simpul(i, j) + c * simpul(i + 1, j)) +
      f * (a * simpul(i - 1, j + 1) + b * simpul(i, j + 1) + c * simpul(i + 1, j + 1))
    );
  };
  // bantalan: di dalamnya persis datar, di sekelilingnya melandai kembali ke tanah dasar
  // tinggi tapak ikut jalan yang paling dekat, karena di situlah pintunya: rata-rata pinggirnya berbobot jarak ke garis jalan.
  const petak = new Map(),
    keJalan = (x, z) => {
      let d = 1e9;
      for (let k = 0; k < RR.length; k += 7) {
        const px = x - RR[k],
          pz = z - RR[k + 1],
          ux = RR[k + 3],
          uz = RR[k + 4],
          t = Math.min(1, Math.max(0, (px * ux + pz * uz) * RR[k + 6]));
        d = Math.min(d, Math.hypot(px - ux * t, pz - uz * t));
      }
      return d;
    };
  const rapat = P =>
    P.flatMap(([x, z], i) => {
      const [u, v] = P[(i + 1) % P.length],
        n = Math.max(1, Math.ceil(Math.hypot(u - x, v - z) / 8));
      return Array.from({ length: n }, (_, k) => {
        const a = x + ((u - x) * k) / n,
          b = z + ((v - z) * k) / n,
          d = keJalan(a, b);
        return [dasar(a, b), 1 / (d * d + 25) ** 2, d];
      });
    });
  // tapak yang bersentuhan (atau bergrup sama) disamakan tingginya, ikut yang tingginya pasti: dua tinggi berbeda yang bersentuhan akan jadi undakan
  const temu = (a, b) => a.denah.some(p => jarakKe(b.denah, ...p) < 4) || b.denah.some(p => jarakKe(a.denah, ...p) < 4),
    regu = bantalan.map((_, i) => i),
    batas = bantalan.map(({ denah: P }) =>
      [0, 1].flatMap(k => [Math.min(...P.map(p => p[k])) - 4, Math.max(...P.map(p => p[k])) + 4]),
    );
  if (aktif)
    bantalan.forEach((a, i) => {
      for (let j = 0; j < i; j++) {
        const b = bantalan[j],
          p = batas[i],
          q = batas[j];
        if (regu[i] === regu[j] || (a.tinggi != null && b.tinggi != null)) continue;
        if (
          (a.grup != null && a.grup === b.grup) ||
          (p[0] < q[1] && q[0] < p[1] && p[2] < q[3] && q[2] < p[3] && temu(a, b))
        ) {
          const u = regu[i],
            v = regu[j];
          regu.forEach((r, k) => {
            if (r === u) regu[k] = v;
          });
        }
      }
    });
  const pinggir = aktif ? bantalan.map(b => rapat(b.denah)) : [],
    rata = L => L.reduce((s, v) => s + v[0] * v[1], 0) / L.reduce((s, v) => s + v[1], 0),
    B = !aktif
      ? []
      : bantalan.map((b, i) => {
          const P = b.denah,
            kawan = bantalan.map((_, j) => j).filter(j => regu[j] === regu[i]),
            h =
              b.tinggi ??
              kawan.map(j => bantalan[j].tinggi).find(v => v != null) ??
              rata(kawan.flatMap(j => pinggir[j]));
          const tepi = b.tepi ?? Math.min(20, Math.max(3, 14 * Math.max(...pinggir[i].map(v => Math.abs(v[0] - h))))),
            X = P.map(p => p[0]),
            Z = P.map(p => p[1]);
          return {
            nama: b.nama,
            denah: P,
            pipih: pipih(P),
            h,
            tepi,
            alah: b.tepi == null,
            beda: Math.max(...pinggir[i].map(v => Math.abs(v[0] - h))),
            x0: Math.min(...X) - tepi,
            x1: Math.max(...X) + tepi,
            z0: Math.min(...Z) - tepi,
            z1: Math.max(...Z) + tepi,
          };
        });
  const ke = (v, o) => Math.min(NS - 1, Math.max(0, Math.floor((v - o) / SEL)));
  for (const b of B)
    for (let j = ke(b.z0, Z0); j <= ke(b.z1, Z0); j++)
      for (let i = ke(b.x0, X0); i <= ke(b.x1, X0); i++) {
        const c = j * NS + i;
        petak.has(c) ? petak.get(c).push(b) : petak.set(c, [b]);
      }
  const dekat = (x, z) => petak.get(ke(z, Z0) * NS + ke(x, X0));
  // jarak ke jalan (kisi 4 m): pinggir tapak gedung mengalah pada jalan, supaya jalannya tetap setinggi hasil bacaan
  const kisiJ = kisi ? new Float32Array(N * N).fill(NaN) : null,
    jj = (i, j) => {
      const c = j * N + i,
        v = kisiJ[c];
      return v === v ? v : (kisiJ[c] = keJalan(X0 + i * G, Z0 + j * G));
    };
  const jauhJalan = (x, z) => {
    const u = Math.min(N - 1.001, Math.max(0, (x - X0) / G)),
      v = Math.min(N - 1.001, Math.max(0, (z - Z0) / G)),
      i = Math.floor(u),
      j = Math.floor(v),
      p = u - i,
      q = v - j;
    return kisi
      ? (1 - q) * ((1 - p) * jj(i, j) + p * jj(i + 1, j)) + q * ((1 - p) * jj(i, j + 1) + p * jj(i + 1, j + 1))
      : 1e9;
  };
  function tinggi(x, z) {
    if (!aktif) return 0;
    const L = dekat(x, z);
    let a = 0,
      s = 0;
    if (L)
      for (const b of L) {
        if (x < b.x0 || x > b.x1 || z < b.z0 || z > b.z1) continue;
        const d = jarakPipih(b.pipih, x, z);
        if (d === 0) return b.h;
        if (d < b.tepi) {
          const q = b.alah ? Math.max(d / b.tepi, d / (d + Math.max(0.8, jauhJalan(x, z) - 4))) : d / b.tepi,
            t = q * q * (3 - 2 * q),
            u = (1 - t) / Math.max(1e-9, t);
          a += u * b.h;
          s += u;
        }
      }
    return s ? (dasar(x, z) + a) / (1 + s) : dasar(x, z);
  }
  // kemiringan: [naik per meter ke +x, naik per meter ke +z]
  const landai = (x, z, e = 0.5) =>
    aktif ? [(tinggi(x + e, z) - tinggi(x - e, z)) / (2 * e), (tinggi(x, z + e) - tinggi(x, z - e)) / (2 * e)] : [0, 0];
  return { aktif, tinggi, landai, dasar, bantalan: B, dekat };
}

// gedung yang jalannya masuk sampai bawah kanopi: lantainya setinggi jalan di foto
const LOBI = {
  'Fakultas Ilmu Terapan': b => ({
    ...b,
    tinggi: -1.85,
    denah: b.denah.map(([x, z]) => [z > 436 && z < 455 ? Math.min(x, -361.5) : x, z]),
  }),
  'Gedung Bangkit (Rektorat)': b => ({ ...b, tinggi: -0.76 }),
  'osm 1293369801': b => ({ ...b, tinggi: -0.76 }),
  'Gedung Serba Guna IT Telkom': b => ({ ...b, tinggi: -2.4 }),
}; // Gedung H: pintu mukanya sejajar halaman GSG
// tikungan di depan FEB dilewati lebih ke dalam daripada garis fotonya: tanah gedungnya mengalah juga di situ, supaya jalannya tidak menekuk
const DALAM = [
  [
    [-200, 326, -0.4],
    [-208, 328, -0.37],
    [-216, 330.5, -0.31],
  ],
];
export let LERENG = buatLereng({
  jalur: [...JALUR, ...DALAM],
  bantalan: [...NOL, ...AIR, ...TAPAK.map(b => LOBI[b.nama]?.(b) ?? b)],
});
export const gantiLereng = d => {
  LERENG = d?.tinggi ? d : buatLereng(d ?? {});
}; // untuk alat dan tes, sebelum map dimuat. Kosong = rata seperti dulu
export const tinggiLereng = (x, z) => (LERENG.aktif ? LERENG.tinggi(x, z) : 0);
export const landaiLereng = (x, z, e) => LERENG.landai(x, z, e);
