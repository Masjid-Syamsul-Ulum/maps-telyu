// Benda di sekitar tiap gedung asrama: kabel, tiang jemuran, pot, drum, tumpukan barang, dan gulma di kaki dinding.
// Dipakai halaman.js: halamanGedung(alat)

export function halamanGedung({ bakAtap, DORM, HIJAU, KAIN, kotak, piring, R, rumpun, sg, tabung, tali }) {
  DORM.forEach(([x, z, r, sisi], i) => {
    const e = sisi ? 1 : -1,
      a = Math.cos(r),
      b = Math.sin(r),
      L = (u, v) => [x + u * a + v * b, z - u * b + v * a]; // u = arah teras, v = memanjang gedung
    // kabel: dari ujung bubungan ke gedung terdekat yang searah, bergelantungan tidak sama
    for (const [X, Z, r2] of DORM) {
      const dx = X - x,
        dz = Z - z,
        d = Math.hypot(dx, dz);
      if (dx < 5 || Math.abs(dz) > 14 || d > 50) continue;
      const m = 2 + Math.floor(R(0, 3));
      for (let k = 0; k < m; k++) {
        const v = (R() < 0.5 ? -1 : 1) * R(4, 22),
          y0 = R(10.2, 11.6),
          y1 = y0 + R(-1.4, 0.6),
          A = L(8.1, v),
          B = [X - 8.1, Z + v + R(-3, 3)];
        tali([A[0], y0, A[1]], [B[0], y1, B[1]], R(0.4, 1.5), R(0.015, 0.026), [0.03, 0.03, 0.032]);
      }
    }
    bakAtap(i, L, r);
    // parabola di mahkota dan di genteng
    for (let k = 0, m = Math.floor(R(0, 2.3)); k < m; k++) {
      const s = R() < 0.5 ? -1 : 1,
        q = R(),
        [X, Z] = q < 0.6 ? L(s * 7.95, R(-4.6, 4.6)) : L(R(-1, 1), (R() < 0.5 ? -1 : 1) * R(8, 20));
      piring(
        X,
        q < 0.6 ? 15.92 : 16.7,
        Z,
        R(0.32, 0.62),
        R(2.2, 3.9),
        [
          [0.46, 0.46, 0.44],
          [0.27, 0.28, 0.29],
          [0.5, 0.47, 0.41],
          [0.33, 0.22, 0.16],
        ][Math.floor(R(0, 4))],
        R(0.3, 0.7),
      );
    }
    // gulma dan pot di kaki dinding, bergerombol
    for (const s of [-1, 1])
      for (let v = -23, k = 0; v < 23; v += R(0.5, 2.6), k++) {
        if (Math.abs(v) < 2.6) continue;
        const q = R(),
          [X, Z] = L(s * (8.36 + R(0, 0.45)), v);
        if (q < 0.52) rumpun(X, Z, 0.02, R(0.18, 0.55), 7, HIJAU[Math.floor(R(0, 3))]);
        else if (q < 0.64) {
          const w = [
              [0.24, 0.1, 0.06],
              [0.32, 0.31, 0.28],
              [0.05, 0.05, 0.05],
              [0.42, 0.42, 0.4],
            ][Math.floor(R(0, 4))],
            h = R(0.24, 0.42),
            t = R(0.13, 0.22);
          tabung(X, Z, t * 0.8, 0, h, w, t);
          rumpun(X, Z, h * 0.9, R(0.35, 0.95), 11, HIJAU[Math.floor(R(0, 3))]);
        }
      }
    // barang di samping gedung: drum, ember, papan, bata
    for (let k = 0; k < 5; k++) {
      const s = R() < 0.5 ? -1 : 1,
        v = (R() < 0.5 ? -1 : 1) * R(5, 23),
        [X, Z] = L(s * R(8.6, 9.3), v),
        q = R();
      if (q < 0.3)
        tabung(
          X,
          Z,
          0.29,
          0,
          0.86,
          [
            [0.045, 0.09, 0.17],
            [0.23, 0.075, 0.035],
            [0.1, 0.1, 0.1],
          ][Math.floor(R(0, 3))],
        );
      else if (q < 0.55)
        for (let j = 0; j < 3; j++)
          kotak(
            X + R(-0.3, 0.3),
            Z + R(-0.3, 0.3),
            R(0.3, 0.6),
            R(0.25, 0.5),
            0,
            R(0.15, 0.5),
            R(0, 3),
            [
              [0.3, 0.21, 0.12],
              [0.26, 0.11, 0.07],
              [0.33, 0.32, 0.29],
            ][j],
          );
      else if (q < 0.75) kotak(X, Z, 0.12, R(0.9, 1.5), 0, R(1.1, 1.9), r + R(-0.2, 0.2), [0.24, 0.18, 0.12]);
      else tabung(X, Z, 0.17, 0, 0.3, [0.12, 0.2, 0.27], 0.2);
    }
    // tiang jemuran di halaman sebelah teras
    for (let k = 0; k < 4; k++) {
      const v = (k % 2 ? -1 : 1) * R(6, 19),
        u = (k < 2 ? e : -e) * R(10, 11.6),
        P = R(3.2, 5),
        A = L(u, v - P / 2),
        B = L(u + R(-0.3, 0.3), v + P / 2);
      if (R() < 0.4) continue;
      for (const q of [A, B]) {
        kotak(...q, 0.045, 0.045, 0, 1.75, R(0, 1), [0.2, 0.17, 0.145]);
        kotak(...q, 0.7, 0.035, 1.68, 1.72, r, [0.2, 0.17, 0.145]);
      }
      for (const g of [-0.28, 0.28]) {
        const X = g * a,
          Z = -g * b,
          A1 = [A[0] + X, 1.72, A[1] + Z],
          B1 = [B[0] + X, 1.72, B[1] + Z];
        tali(A1, B1, 0.07, 0.005, [0.25, 0.25, 0.25], 5);
        for (let t = R(0.05, 0.2); t < 0.93;) {
          const w = R(0.28, 0.95),
            h = R(0.4, 1.1),
            f = w / P;
          if (t + f > 0.97) break;
          if (R() < 0.72) {
            const K = KAIN[Math.floor(R(0, 8))].map(q => q * R(0.75, 1.15)),
              m = 3,
              j = R(0, 6),
              y = q => 1.7 - 0.28 * q * (1 - q),
              T0 = q => {
                const d = 0.035 * Math.sin(q * 9 + j);
                return [A1[0] + (B1[0] - A1[0]) * (t + f * q), A1[2] + (B1[2] - A1[2]) * (t + f * q), d];
              };
            for (let q = 0; q < m; q++) {
              const [xa, za, da] = T0(q / m),
                [xb, zb, db] = T0((q + 1) / m),
                N = [a, 0, -b];
              for (const g2 of [1, -1])
                sg(
                  [
                    [xa + da, y(t) - h, za],
                    [xb + db, y(t) - h + R(-0.02, 0.02), zb],
                    [xb, y(t), zb],
                    [xa, y(t), za],
                  ],
                  N.map(v => v * g2),
                  K.map(v => v * (0.88 + 0.14 * (q % 2))),
                  [0.9, 0.9, 1, 1],
                );
            }
          }
          t += f + R(0.01, 0.12);
        }
      }
    }
  });
}
