// Atap gedung asrama: genteng bubungan dan tepi miring, antena televisi, dan pipa buang.
// Dipakai muka.js: bubunganAtap(alat) lebih dulu, bendaAtap(alat) paling akhir
import { TGH, UJ, BUB, LB, atapY, PJG } from './muka-ukuran.js';

export function bubunganAtap({ lendut, M, NOLU, nomor, pilihan, quad }) {
  // bubungan: genteng penutup satu-satu, saling tindih, tidak persis segaris; adukan semennya terlihat di beberapa
  // sela. Tepi miring di kedua ujung bergenteng juga
  {
    const no0 = nomor.n;
    nomor.n = 5001;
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
    nomor.n = no0;
  }
}

export function bendaAtap({ pilihan }) {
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
}
