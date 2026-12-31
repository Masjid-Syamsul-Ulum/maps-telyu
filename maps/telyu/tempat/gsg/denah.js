// Sumbu, garis parkir, dan halaman Gedung H yang dipakai bersama berkas di folder ini.
import { undi } from '../../perkakas/fasad.js';
export const TENGAH = 219; // z sumbu pintu masuk
// halaman: a = utara (0) ke selatan (1), b = barat (0) ke timur (1), menurut tepi parkirannya
const titik = (a, b) => {
  const x = -659.6 + a * -73.4,
    z0 = 195.6 + a * 2.6,
    z1 = 229.8 + a * 6;
  return [x + b * (1 - a) * 1.2, z0 + (z1 - z0) * b];
};

// garis parkir putih: dua garis panjang di tengah menuju pintu masuk, petak pendek di kedua sisinya dan di sepanjang kedua tepi (foto 152 sampai 158)
export function garisParkir(garis) {
  const cat = (p, w = 0.11) => garis(11, 1, p, w, 0.016),
    A = [0.05, 0.985],
    n = 26,
    tepi = (b0, d, ya = () => true) => {
      for (let i = 0; i <= n; i++) {
        const a = 0.05 + (0.92 * i) / n,
          [x, z] = titik(a, b0);
        if (ya(x))
          cat(
            [
              [x, z],
              [x, z + d],
            ],
            0.09,
          );
      }
    };
  for (const b of [0.425, 0.47]) cat(A.map(a => titik(a, b)));
  for (let i = 1; i < n; i++) {
    const a = A[0] + ((A[1] - A[0]) * i) / n,
      p = titik(a, 0.425),
      q = titik(a, 0.47);
    cat([p, [p[0], p[1] - 1.9]], 0.09);
    cat([q, [q[0], q[1] + 1.9]], 0.09);
  }
  tepi(0.018, 1.1);
  tepi(0.982, -1.3, x => Math.abs(x + 701.6) > 3);
  garis(
    7,
    1,
    [0.02, 0.5, 0.93].map(a => titik(a, 0.992)),
    0.3,
    0.02,
    { sd: 1 },
  );
}

// tanaman khas di depan gedung H dan gedung D, dan barisan peneduh rapat di sisi barat halaman
export const LARANG = [
  [
    [-744, 189],
    [-733, 189],
    [-733, 249],
    [-744, 249],
  ],
  [
    [-723.5, 229],
    [-674, 227],
    [-674, 240.5],
    [-723.5, 243.5],
  ],
];
export const JALANMASUK = [
  [-742, 215.4],
  [-732, 215.4],
  [-732, 222.6],
  [-742, 222.6],
]; // tidak ditumbuhi semak

// ---------- Student Affairs, muka belakang gedung H: dicocokkan dengan foto 72 sampai 82 ----------
// POT = pohon berpot batu; tiga yang pertama berdiri di dekat payung dan batangnya dililit gelang putih (foto 79)
const DEPAN = -826,
  POT = [
    [-831.2, 207.6],
    [-831.6, 211.9],
    [-830.4, 214.6],
    [-831.8, 231.2],
    [-831.8, 235.3],
    [-834, 239.2],
    [-829.2, 238.6],
  ],
  TAMAN = [
    [-838.4, 221],
    [-832.8, 221],
    [-832.8, 229.6],
    [-838.4, 229.6],
  ];
export const HALAMAN = [
  [-839.2, 201.6],
  [-826, 201.6],
  [-826, 242],
  [-839.2, 242],
];
export const tanahBelakang = datar => {
  datar(
    7,
    3,
    [
      [-838.4, 202.6],
      [-825.6, 202.6],
      [-825.6, 241.4],
      [-838.4, 241.4],
    ],
    0.03,
    { e: () => [3, 3], sd: 1 },
  );
  datar(4, 2, TAMAN, 0.045, { sd: 9 });
};
export const ukuranPohon = i => [0.8 + 0.14 * undi(i, 51), 0.86 + 0.16 * undi(i, 52), 6.28 * undi(i, 54)];
export { DEPAN, POT };
