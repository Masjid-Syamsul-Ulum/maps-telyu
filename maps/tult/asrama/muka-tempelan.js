// Benda yang menempel di muka gedung asrama: jemuran dan AC di balkon tangga, pipa air, rak jemur, dan pemanas air.
// Dipakai muka.js: tempelanMuka(alat dari alatMuka)
import { LT, PJG, SIRIP0, KALA, LB, MAJU, atapY } from './muka-ukuran.js';

export function tempelanMuka({ kain, NOLU, pilihan }) {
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
}
