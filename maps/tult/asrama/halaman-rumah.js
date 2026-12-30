// Rumah limas kecil di balik tembok dan saung papan di kebun timur asrama.
// Dipakai halaman.js: rumahLimas(alat), lalu saungKebun(alat)

export function rumahLimas({ bilah, R, sg }) {
  // rumah limas kecil di balik tembok (buildings.js): genteng tanah liat satu-satu barisnya, jingga dan cokelat
  // berlumut, sebagian sudah ditambal semen
  {
    const cs = Math.cos(0.22),
      sn = Math.sin(0.22),
      f = (a, y, e) => [30.4 + a * cs + e * sn, y, 17.2 - a * sn + e * cs],
      q = [f(-4.1, 2.7, -2.7), f(4.1, 2.7, -2.7), f(4.1, 2.7, 2.7), f(-4.1, 2.7, 2.7)],
      A = f(-1.4, 4.1, 0),
      B = f(1.4, 4.1, 0),
      cm = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t),
      GT = [
        [0.2, 0.088, 0.05],
        [0.15, 0.072, 0.046],
        [0.105, 0.06, 0.044],
        [0.225, 0.11, 0.062],
        [0.085, 0.062, 0.048],
      ];
    for (const [a, b, c1, d1, M] of [
      [q[0], q[1], B, A, 24],
      [q[2], q[3], A, B, 24],
      [q[1], q[2], B, B, 16],
      [q[3], q[0], A, A, 16],
    ])
      for (let j = 0; j < 10; j++) {
        const t0 = j / 10,
          t1 = (j + 1.12) / 10,
          l0 = cm(a, d1, t0),
          r0 = cm(b, c1, t0),
          l1 = cm(a, d1, Math.min(1, t1)),
          r1 = cm(b, c1, Math.min(1, t1)),
          ex = b.map((v, i) => v - a[i]),
          le = Math.hypot(...ex),
          up = l1.map((v, i) => v - l0[i]),
          N0 = [ex[1] * up[2] - ex[2] * up[1], ex[2] * up[0] - ex[0] * up[2], ex[0] * up[1] - ex[1] * up[0]],
          nl = Math.hypot(...N0) * Math.sign(N0[1]),
          N = N0.map(v => v / nl),
          m = Math.max(1, Math.round(M * (1 - t0)));
        for (let i = 0; i < m; i++) {
          const k = R(0.72, 1.2),
            g = R() < 0.04 ? [0.24, 0.23, 0.21] : GT[Math.floor(R(0, 5) * R(0.55, 1))],
            y = R(0, 0.018),
            P = (l, r2, u, e) => cm(l, r2, u).map((v, z) => v + N[z] * e),
            u0 = i / m,
            u1 = (i + 1) / m,
            w = g.map(v => v * k);
          sg(
            [P(l0, r0, u0, 0.075 + y), P(l0, r0, u1, 0.062 + y), P(l1, r1, u1, 0.03), P(l1, r1, u0, 0.03)],
            N,
            w,
            [1.1, 0.95, 0.62, 0.62],
          );
          sg(
            [P(l0, r0, u0, 0.0), P(l0, r0, u1, 0.0), P(l0, r0, u1, 0.062 + y), P(l0, r0, u0, 0.075 + y)],
            [N[0] * 2, 0.1, N[2] * 2].map(v => v / (Math.hypot(N[0] * 2, 0.1, N[2] * 2) || 1)),
            w.map(v => v * 0.35),
          );
        }
      }
    for (const [a, b] of [
      [A, B],
      [q[0], A],
      [q[3], A],
      [q[1], B],
      [q[2], B],
    ])
      for (let i = 0, n = Math.round(Math.hypot(...a.map((v, z) => v - b[z])) / 0.38); i < n; i++) {
        const g = GT[Math.floor(R(0, 5))].map(v => v * R(0.8, 1.1));
        bilah(
          cm(a, b, i / n).map((v, z) => v + (z === 1 ? 0.1 + R(0, 0.015) : 0)),
          cm(a, b, (i + 1.1) / n).map((v, z) => v + (z === 1 ? 0.1 : 0)),
          0.2,
          g,
          0.1,
        );
      }
  }
}

export function saungKebun({ lembaran }) {
  // saung papan di kebun timur: kedua sisi atap pelananya berlapis lembar lapuk
  for (const e of [-1, 1]) {
    const X = 51.4,
      Z = 13.7,
      a = -0.06,
      cs = Math.cos(a),
      sn = Math.sin(a),
      pj = 3.4,
      L = 14.8,
      N = Math.hypot(pj, 2.9);
    lembaran(
      (u, v, t) => {
        const q = e * (u / N) * pj,
          l = v - L / 2;
        return [X + l * cs - q * sn, 5.45 - (2.9 * u) / N + t, Z + l * sn + q * cs];
      },
      N + 0.1,
      L,
      [0.135, 0.118, 0.098],
      0.2,
    );
  }
}
