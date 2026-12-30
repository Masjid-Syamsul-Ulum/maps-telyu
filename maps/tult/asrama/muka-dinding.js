// Dinding panjang gedung asrama: jendela, teluk, tangga kisi, sirip merah, balkon, dan lisnya.
// Dipakai muka.js: dindingMuka(alat dari alatMuka)
import { LB, MAJU, atapY, SIRIP0, LT, KALA, TGH, UJ, MRG, BUB, PJG } from './muka-ukuran.js';

export function dindingMuka({
  A,
  ac,
  GELAP,
  kain,
  KISI,
  kotak,
  lajur,
  LANTAI,
  lendut,
  M,
  MERAH,
  PIPA,
  PUTIH,
  quad,
  TB,
  tegak,
}) {
  for (const s of [-1, 1]) {
    const buka = [0, 1, 2, 3].map(LANTAI),
      X2 = LB + MAJU,
      at = 12.5,
      tb = atapY(X2) - 0.02;
    // tengah: satu jendela besar tiap lantai, pintu masuk di lantai dasar
    lajur(s, LB, -SIRIP0, SIRIP0, 0, 2.3, at, [[0.12, 2.35], ...[1, 2, 3].map(k => [k * LT + 0.42, 2.02])]);
    for (const h of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const z = f => h * (SIRIP0 + KALA * (i + f)),
          L = (x, a, b, c, t) => {
            const [p, q] = [z(a), z(b)].sort((m, n) => m - n);
            lajur(s, x, p, q, z(c), 0.68, t, buka);
          };
        L(LB, 0, 0.23, 0.13, at);
        L(LB, 0.77, 1, 0.87, at);
        L(X2, 0.23, 0.455, 0.345, tb);
        L(X2, 0.545, 0.77, 0.655, tb);
        for (const [f, n] of [
          [0.23, -h],
          [0.77, h],
        ])
          quad(
            M,
            [
              [s * LB, 0, z(f)],
              [s * X2, 0, z(f)],
              [s * X2, tb, z(f)],
              [s * LB, at, z(f)],
            ],
            [0, 0, n],
            PUTIH,
            TB,
          );
        // celah gelap di belakang tangga kisi, dan kisinya sendiri
        {
          const [a, b] = [z(0.455), z(0.545)].sort((m, n) => m - n);
          tegak(s, X2 - 0.5, a, b, 0, tb + 0.2, GELAP);
          for (const [e, n] of [
            [a, 1],
            [b, -1],
          ])
            quad(
              M,
              [
                [s * (X2 - 0.5), 0, e],
                [s * X2, 0, e],
                [s * X2, tb, e],
                [s * (X2 - 0.5), tb, e],
              ],
              [0, 0, n],
              PUTIH.map(v => v * 0.45),
              TB,
            );
          const c = (a + b) / 2,
            l = 0.37;
          for (const e of [-1, 1])
            for (const x of [X2 - 0.02, X2 + 0.34])
              kotak(s, x, x + 0.05, 0.35, tb - 0.12, c + e * l - 0.025, c + e * l + 0.025, KISI, {
                bawah: false,
                atas: false,
              });
          for (let y = 0.45; y < tb - 0.15; y += 0.165) {
            tegak(s, X2 + 0.36, c - l, c + l, y, y + 0.062, KISI);
            quad(
              M,
              [
                [s * (X2 - 0.02), y + 0.062, c - l],
                [s * (X2 + 0.36), y + 0.062, c - l],
                [s * (X2 + 0.36), y + 0.062, c + l],
                [s * (X2 - 0.02), y + 0.062, c + l],
              ],
              [0, 1, 0],
              KISI,
            );
          }
        }
        // sirip merah, talang, AC, jemuran
        const zs = z(1);
        if (i < 2) kotak(s, LB, LB + 0.34, 0.3, atapY(LB + 0.34) - 0.02, zs - 0.23, zs + 0.23, MERAH, { atas: false });
        else
          kotak(s, LB, LB + 0.34, 0, atapY(LB + 0.34) - 0.02, h > 0 ? 23.45 : -24.02, h > 0 ? 24.02 : -23.45, MERAH, {
            atas: false,
          });
        kotak(s, LB, LB + 0.1, 0.15, 12, z(0.055) - 0.05, z(0.055) + 0.05, PIPA, { bawah: false, atas: false });
        for (let k = 0; k < 4; k++) {
          ac(s, LB, k * LT + (k ? 0.12 : 0.18), z(0.87), k ? 0.2 : 0.4);
          ac(s, X2, k * LT + 0.14, z(0.31), k ? 0.11 : 0.2);
          if (k)
            for (const [f, x] of [
              [0.345, X2],
              [0.655, X2],
              [0.13, LB],
            ])
              for (const e of [-1, 1]) {
                const y = k * LT + 0.82,
                  c = z(f) + e * 0.17,
                  w = 0.14,
                  x1 = s * (x + 0.05);
                kain(
                  [
                    [x1 + s * 0.03, y - 0.58, c - w],
                    [x1 + s * 0.03, y - 0.58, c + w],
                    [x1, y, c + w],
                    [x1, y, c - w],
                  ],
                  [s, 0, 0],
                  0.075,
                  [x1, y, c],
                );
              }
        }
      }
      kotak(s, LB, LB + 0.34, 0.3, 15.95, h * SIRIP0 - 0.23, h * SIRIP0 + 0.23, MERAH, {});
    }
    // mahkota merah: lebih tinggi dari badan lamanya, ambang bawahnya di atas jendela lantai empat
    {
      const x0 = 7.6,
        x1 = X2 + 0.1,
        y0 = 12.02,
        y1 = 15.85;
      kotak(
        s,
        x0,
        x1,
        y0,
        y1,
        -TGH - 0.04,
        TGH + 0.04,
        MERAH.map(v => v * 0.8),
      );
      tegak(
        -s,
        -x0,
        -TGH,
        TGH,
        13.7,
        y1,
        PUTIH.map(v => v * 0.8),
      );
      for (const e of [-1, 1]) {
        kotak(s, x1, x1 + 0.16, y0, y1 + 0.08, e * SIRIP0 - 0.24, e * SIRIP0 + 0.24, MERAH);
        kotak(s, x1, x1 + 0.16, y0, y1 + 0.08, e * (TGH - 0.78) - 0.66, e * (TGH - 0.78) + 0.66, MERAH);
      }
      kotak(s, x0 - 0.04, x1 + 0.06, y1, y1 + 0.07, -TGH - 0.08, TGH + 0.08, [0.4, 0.3, 0.28]);
    }
    // atap: tepi panjang menaungi teluk, tepi pendek di atas sirip
    for (const h of [-1, 1]) {
      const Z = [[TGH - 0.05, SIRIP0 + KALA * 0.88, 1]];
      for (let i = 0; i < 3; i++) {
        if (i) Z.push([SIRIP0 + KALA * (i + 0.12), SIRIP0 + KALA * (i + 0.88), 1]);
        Z.push([SIRIP0 + KALA * (i + 0.88), i < 2 ? SIRIP0 + KALA * (i + 1.12) : UJ, 0]);
      }
      const N = (v => {
          const l = Math.hypot(...v);
          return v.map(q => q / l);
        })([s * MRG, 1, 0]),
        LIS = [0.2, 0.035, 0.038];
      for (const [z0, z1, p] of Z) {
        const e = LB + (p ? 1.22 : 0.52),
          a = h * z0,
          b = h * z1,
          y = atapY(e) + 0.1,
          nz = Math.max(1, Math.round((z1 - z0) / 1.5));
        for (let k = 0; k < nz; k++) {
          const c = a + ((b - a) * k) / nz,
            d = a + ((b - a) * (k + 1)) / nz,
            X = [0, 2.6, 5.4, e];
          for (let i = 0; i < 3; i++) {
            const g0 = 1.02 - 0.03 * i,
              P = (x, z) => [s * x, atapY(x) + 0.1 + lendut(x, z), z];
            quad(A, [P(X[i], c), P(X[i], d), P(X[i + 1], d), P(X[i + 1], c)], N, [1, 1, 1], {
              g: [g0, g0, g0 - 0.03, g0 - 0.03],
            });
          }
          const yc = y + lendut(e, c),
            yd = y + lendut(e, d);
          quad(
            M,
            [
              [s * e, yc - 0.2, c],
              [s * e, yd - 0.2, d],
              [s * e, yd, d],
              [s * e, yc, c],
            ],
            [s, 0, 0],
            LIS,
          );
        }
        quad(
          M,
          [
            [s * (LB - 0.1), atapY(LB - 0.1) - 0.1, a],
            [s * (LB - 0.1), atapY(LB - 0.1) - 0.1, b],
            [s * e, y - 0.2, b],
            [s * e, y - 0.2, a],
          ],
          [0, -1, 0],
          [0.2, 0.17, 0.15],
        );
        if (p)
          for (const c of [a, b])
            for (const n of [-1, 1])
              quad(
                M,
                [
                  [s * LB, atapY(LB) + 0.1, c],
                  [s * e, y, c],
                  [s * e, y - 0.2, c],
                  [s * LB, atapY(LB) - 0.1, c],
                ],
                [0, 0, n],
                LIS,
              );
      }
      const zu = h * UJ,
        e = LB + 0.52;
      quad(
        M,
        [
          [0, BUB + 0.12, zu],
          [s * e, atapY(e) + 0.12, zu],
          [s * e, atapY(e) - 0.22, zu],
          [0, BUB - 0.22, zu],
        ],
        [0, 0, h],
        LIS,
      );
      quad(
        M,
        [
          [0, BUB - 0.12, h * PJG],
          [0, BUB - 0.12, zu],
          [s * e, atapY(e) - 0.14, zu],
          [s * e, atapY(e) - 0.14, h * PJG],
        ],
        [0, -1, 0],
        [0.62, 0.61, 0.58],
      ); /* plafon putih di bawah juluran */
      {
        const zd = h * (TGH - 0.06),
          xb = (BUB - 14.6) / MRG;
        quad(
          M,
          [
            [0, 14.6, zd],
            [s * xb, 14.6, zd],
            [0, BUB + 0.02, zd],
            [0, BUB + 0.02, zd],
          ],
          [0, 0, -h],
          [0.66, 0.655, 0.63],
        );
        quad(
          M,
          [
            [0, BUB + 0.13, zd - h * 0.02],
            [s * xb, 14.73, zd - h * 0.02],
            [s * xb, 14.5, zd - h * 0.02],
            [0, BUB - 0.1, zd - h * 0.02],
          ],
          [0, 0, -h],
          LIS,
        );
      } /* segitiga penutup di atas bak: dulu bolong tembus ke halaman */
    }
  }
}
