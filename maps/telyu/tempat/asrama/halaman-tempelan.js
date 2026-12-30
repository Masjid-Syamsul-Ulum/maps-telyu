// Rincian yang menempel di gedung asrama: kabel, pipa buang AC, kotak sambung, dan isi balkon ujung.
// Dipakai halaman.js: tempelanGedung(alat), lalu isiBalkon(alat)

export function tempelanGedung({ bilah, DORM, HIJAU, KAIN, kotak, R, rumpun, sg, sgw, tabung, tali }) {
  // muka asrama: kabel tempel yang kendur, pipa buang AC, kotak sambung, ember di balkon tangga, stek besi kolom, dan pipa tandon
  DORM.forEach(([x, z, r], i) => {
    const a = Math.cos(r),
      b = Math.sin(r),
      L = (u, v) => [x + u * a + v * b, z - u * b + v * a],
      T3 = (u, y, v) => {
        const q = L(u, v);
        return [q[0], y, q[1]];
      },
      LB0 = 7.45,
      X2 = 8.17,
      KL = (23.72 - 1.75) / 3;
    for (const s2 of [-1, 1]) {
      const N = [s2 * a, 0, -s2 * b],
        noda = (u, v, y, w, t, k) => {
          const m = k.map(g => (y < 5 ? g * 0.42 : g)),
            q = (e, h) => T3(s2 * (u + 0.012), h, v + e * w * 0.22);
          sgw([q(-1, y), q(1, y), q(0.6, y - t * 0.5), q(-0.7, y - t * 0.45)], N, [m, m, m, m]);
          sgw([q(-0.7, y - t * 0.45), q(0.6, y - t * 0.5), q(0.2, y - t), q(-0.1, y - t * 0.93)], N, [m, m, m, m]);
        }; // tetesan sempit yang selalu lebih gelap dari temboknya; di bawah 5 m temboknya bisa kelabu tua
      for (let k = 0, m = 2 + Math.floor(R(0, 3)); k < m; k++) {
        const h = R() < 0.5 ? -1 : 1,
          y = 3.12 * Math.floor(R(1, 4)) + R(-0.35, -0.12),
          j0 = Math.floor(R(0, 2)),
          j1 = j0 + 1 + Math.floor(R(0, 3 - j0));
        for (let j = j0; j < j1; j++)
          for (const [f0, f1] of [
            [0.24, 0.44],
            [0.56, 0.76],
          ])
            tali(
              T3(s2 * (X2 + 0.02), y + R(-0.04, 0.04), h * (1.75 + KL * (j + f0))),
              T3(s2 * (X2 + 0.02), y + R(-0.04, 0.04), h * (1.75 + KL * (j + f1))),
              R(0.02, 0.16),
              0.011,
              [0.05, 0.05, 0.052],
              4,
            );
        if (R() < 0.7)
          kotak(
            ...L(s2 * (X2 + 0.05), h * (1.75 + KL * (j0 + 0.245))),
            0.1,
            0.22,
            y - 0.16,
            y + 0.16,
            -r,
            [0.34, 0.34, 0.32],
          );
        tali(
          T3(s2 * (X2 + 0.03), y, h * (1.75 + KL * (j0 + 0.245))),
          T3(s2 * (X2 + 0.03), R(0.3, y - 1), h * (1.75 + KL * (j0 + 0.245) + R(-0.1, 0.1))),
          0,
          0.012,
          [0.09, 0.09, 0.09],
          2,
        );
      }
      for (const h of [-1, 1])
        for (let j = 0; j < 3; j++)
          for (const [f, u] of [
            [0.13, LB0],
            [0.87, LB0],
            [0.345, X2],
            [0.655, X2],
          ])
            for (let k = 0; k < 4; k++)
              if (R() < 0.2) {
                const g = R(0.36, 0.5);
                noda(
                  u,
                  h * (1.75 + KL * (j + f)) + R(-0.28, 0.28),
                  k * 3.12 + 0.78,
                  R(0.05, 0.24),
                  R(0.4, k ? 1.3 : 0.7),
                  [g, g * 0.97, g * 0.9],
                );
              }
      for (const h of [-1, 1])
        for (let j = 0; j < 3; j++)
          if (R() < 0.42) {
            const v = h * (1.75 + KL * (j + (R() < 0.5 ? 0.94 : 0.06))),
              y = 3.12 * Math.floor(R(1, 4)) + 0.15;
            bilah(
              T3(s2 * (LB0 + 0.03), y, v),
              T3(s2 * (LB0 + 0.03), 0.25, v + R(-0.04, 0.04)),
              0.035,
              [0.5, 0.5, 0.47],
            );
            const g = 0.3;
            sg(
              [
                T3(s2 * (LB0 + 0.013), 0.02, v - 0.15),
                T3(s2 * (LB0 + 0.013), 0.02, v + 0.18),
                T3(s2 * (LB0 + 0.013), 0.55, v + 0.05),
                T3(s2 * (LB0 + 0.013), 0.55, v - 0.04),
              ],
              N,
              [g * 0.75, g * 0.85, g * 0.55],
            );
          } // pipa buang AC dan lumut di mulutnya
      if (R() < 0.75) {
        const v = (R() < 0.5 ? -1 : 1) * R(5.62, 5.9);
        bilah(T3(s2 * (X2 + 0.06), 12.1, v), T3(s2 * (X2 + 0.06), 0.2, v), 0.085, [0.4, 0.41, 0.41]);
        for (let y = 1.4; y < 12; y += R(1.8, 2.7))
          bilah(T3(s2 * (X2 + 0.06), y, v - 0.08), T3(s2 * (X2 + 0.06), y, v + 0.08), 0.05, [0.16, 0.12, 0.1]);
      }
    }
    for (const h of [-1, 1])
      for (let k = 1; k < 4; k++)
        for (let m = 0; m < 2; m++)
          if (R() < 0.5) {
            const q = R(),
              [X, Z] = L(R(-1.3, 0.9), h * (24 + R(0.35, 1.1))),
              y = k * 3.12 + 0.03;
            q < 0.5
              ? tabung(
                  X,
                  Z,
                  0.13,
                  y,
                  y + 0.27,
                  [
                    [0.05, 0.14, 0.26],
                    [0.32, 0.06, 0.05],
                    [0.4, 0.4, 0.38],
                    [0.05, 0.2, 0.12],
                  ][Math.floor(R(0, 4))],
                  0.165,
                  9,
                )
              : q < 0.75
                ? (tabung(X, Z, 0.11, y, y + 0.22, [0.24, 0.1, 0.06], 0.14, 8),
                  rumpun(X, Z, y + 0.2, 0.45, 9, HIJAU[Math.floor(R(0, 3))]))
                : kotak(
                    X,
                    Z,
                    0.42,
                    0.3,
                    y,
                    y + 0.34,
                    R(0, 3),
                    KAIN[Math.floor(R(0, 8))].map(v => v * 0.7),
                  );
          }
    // stek besi di pojok bak atap, pipa turun tandon, tangga besi ke atap ruang tangga
    for (const [u, v] of [
      [-6.7, -4.4],
      [6.7, -4.4],
      [6.7, 4.4],
      [-6.7, 4.4],
    ])
      if (R() < 0.6) {
        const t = R(0.25, 0.8),
          q = L(u, v);
        kotak(...q, 0.3, 0.3, 13.7, 13.7 + t, -r, [0.25, 0.245, 0.23]);
        for (const e of [-0.1, 0.1])
          for (const g of [-0.1, 0.1]) {
            const A = T3(u + e, 13.7 + t, v + g),
              B = T3(u + e + R(-0.12, 0.12), 13.7 + t + R(0.4, 0.95), v + g + R(-0.12, 0.12));
            bilah(A, B, 0.022, [0.125, 0.062, 0.04]);
          }
      }
    for (let k = 0; k < 3; k++) {
      const u = R(-6.4, 6.4),
        v = R(-4.6, 4.6);
      bilah(
        T3(u, 13.82, v),
        T3(k % 2 ? u : R(-6.8, 6.8), 13.82, k % 2 ? R(-4.8, 4.8) : v),
        0.05,
        R() < 0.5 ? [0.42, 0.42, 0.4] : [0.08, 0.1, 0.13],
      );
      if (R() < 0.6) bilah(T3(u, 13.8, v), T3(u, 13.8 + R(0.7, 2.2), v), 0.05, [0.42, 0.42, 0.4]);
    }
  });
}

export function isiBalkon({ DORM, sg }) {
  // selimut, handuk, dan sprei di pagar balkon ujung; kipas AC, kardus, dan ember di lantainya: isi dan jumlahnya beda tiap gedung
  {
    let q = 7717;
    const Q = (a = 0, b = 1) => {
        q = (q * 16807) % 2147483647;
        return a + ((b - a) * q) / 2147483647;
      },
      KN = [
        [0.36, 0.34, 0.3],
        [0.07, 0.11, 0.2],
        [0.28, 0.07, 0.07],
        [0.1, 0.17, 0.13],
        [0.33, 0.24, 0.11],
        [0.16, 0.1, 0.17],
        [0.44, 0.43, 0.42],
        [0.06, 0.06, 0.065],
      ];
    DORM.forEach(([x, z, r], i) => {
      const a = Math.cos(r),
        b = Math.sin(r),
        T3 = (u, h, v) => [x + u * a + v * b, h, z - u * b + v * a],
        ramai = Q(0.05, 0.65);
      for (const h of [-1, 1])
        for (let k = 1; k < 4; k++) {
          const v = h * (24 + 1.58),
            y = k * 3.12 + 0.46;
          let u = -1.45;
          while (u < 0.9) {
            const l = Q(0.35, 1.15);
            if (Q() < ramai && u + l < 1.3) {
              const t = Q(0.45, 0.95),
                c0 = KN[Math.floor(Q(0, 8))],
                n = 6;
              for (let j = 0; j < n; j++) {
                const f = j / n,
                  g = (j + 1) / n,
                  o = s => h * (0.035 + 0.03 * Math.sin(s * 9 + i)),
                  e = Q(-0.02, 0.02),
                  w = c0.map(v2 => v2 * (0.8 + 0.4 * (j % 2)));
                for (const m of [1, -1])
                  sg(
                    [
                      T3(u + l * f, y - t + e, v + o(f)),
                      T3(u + l * g, y - t + e, v + o(g)),
                      T3(u + l * g, y + 0.02, v + h * 0.02),
                      T3(u + l * f, y + 0.02, v + h * 0.02),
                    ],
                    [m * h * b, 0, m * h * a],
                    w,
                  );
              }
            }
            u += l + Q(0.05, 0.5);
          }
          if (Q() < 0.6) {
            const u0 = Q(-1.3, 0.8),
              p = T3(u0, 0, h * 24.7),
              w = KN[Math.floor(Q(0, 8))],
              s = Q(0.18, 0.36),
              H0 = k * 3.12;
            for (const [n, A] of [
              [
                [0, 1, 0],
                [
                  [-s, s, -s],
                  [s, s, -s],
                  [s, s, s],
                  [-s, s, s],
                ],
              ],
              [
                [1, 0, 0],
                [
                  [s, 0, -s],
                  [s, 0, s],
                  [s, s, s],
                  [s, s, -s],
                ],
              ],
              [
                [-1, 0, 0],
                [
                  [-s, 0, -s],
                  [-s, 0, s],
                  [-s, s, s],
                  [-s, s, -s],
                ],
              ],
              [
                [0, 0, 1],
                [
                  [-s, 0, s],
                  [s, 0, s],
                  [s, s, s],
                  [-s, s, s],
                ],
              ],
              [
                [0, 0, -1],
                [
                  [-s, 0, -s],
                  [s, 0, -s],
                  [s, s, -s],
                  [-s, s, -s],
                ],
              ],
            ])
              sg(
                A.map(v2 => [p[0] + v2[0], H0 + 0.02 + v2[1] * 1.6, p[2] + v2[2]]),
                n,
                w,
              );
          }
        }
    });
  }
}
