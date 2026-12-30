// Alat menyusun benda halaman asrama: segi empat, kotak, tali, tabung, rumpun daun, bilah, dan lembar atap bergelombang.
// Dipakai halaman.js: alatHalaman() membuat jaring dan deret acak R, alatLembaran(alat) menambah alat rincian

export function alatHalaman() {
  const p = [],
    n = [],
    c = [],
    ix = [];
  let s = 90210;
  const R = (a = 0, b = 1) => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return a + (b - a) * (((t ^ (t >>> 14)) >>> 0) / 4294967296);
  };
  const sg = (P, N, w, g = [1, 1, 1, 1]) => {
    const o = p.length / 3,
      e = [0, 1, 2].map(k => P[1][k] - P[0][k]),
      f = [0, 1, 2].map(k => P[2][k] - P[0][k]),
      m = (e[1] * f[2] - e[2] * f[1]) * N[0] + (e[2] * f[0] - e[0] * f[2]) * N[1] + (e[0] * f[1] - e[1] * f[0]) * N[2];
    P.forEach((v, k) => {
      p.push(...v);
      n.push(...N);
      c.push(w[0] * g[k], w[1] * g[k], w[2] * g[k]);
    });
    const runcing = P[2].every((v, k) => Math.abs(v - P[3][k]) < 1e-6);
    m > 0 ? ix.push(o, o + 1, o + 2) : ix.push(o, o + 2, o + 1);
    if (!runcing) m > 0 ? ix.push(o, o + 2, o + 3) : ix.push(o, o + 3, o + 2);
  };
  const kotak = (x, z, w, d, y0, y1, r, k) => {
    const a = Math.cos(r),
      b = Math.sin(r),
      f = (u, v, y) => [x + u * a - v * b, y, z + u * b + v * a],
      W = w / 2,
      D = d / 2;
    for (const [u0, v0, u1, v1, N] of [
      [-W, D, W, D, [-b, 0, a]],
      [W, -D, -W, -D, [b, 0, -a]],
      [W, D, W, -D, [a, 0, b]],
      [-W, -D, -W, D, [-a, 0, -b]],
    ])
      sg([f(u0, v0, y0), f(u1, v1, y0), f(u1, v1, y1), f(u0, v0, y1)], N, k, [0.7, 0.7, 1, 1]);
    sg([f(-W, -D, y1), f(W, -D, y1), f(W, D, y1), f(-W, D, y1)], [0, 1, 0], k);
  };
  const tali = (A, B, turun, t, k, m = 9) => {
    const f = i => {
        const u = i / m;
        return [A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u - turun * 4 * u * (1 - u), A[2] + (B[2] - A[2]) * u];
      },
      L = Math.hypot(B[0] - A[0], B[2] - A[2]) || 1,
      N = [-(B[2] - A[2]) / L, 0, (B[0] - A[0]) / L];
    for (let i = 0; i < m; i++) {
      const a = f(i),
        b = f(i + 1),
        u = (q, d) => [q[0], q[1] + d, q[2]],
        v = (q, d) => [q[0] + N[0] * d, q[1], q[2] + N[2] * d];
      for (const e of [1, -1])
        sg(
          [u(a, -t), u(b, -t), u(b, t), u(a, t)],
          N.map(q => q * e),
          k,
        );
      sg([v(a, -t), v(b, -t), v(b, t), v(a, t)], [0, 1, 0], k);
    }
  };
  const tabung = (x, z, r, y0, y1, k, r1 = r, m = 9) => {
    for (let i = 0; i < m; i++) {
      const a = (i / m) * 6.2832,
        b = ((i + 1) / m) * 6.2832,
        q = (a + b) / 2;
      sg(
        [
          [x + Math.cos(a) * r, y0, z + Math.sin(a) * r],
          [x + Math.cos(b) * r, y0, z + Math.sin(b) * r],
          [x + Math.cos(b) * r1, y1, z + Math.sin(b) * r1],
          [x + Math.cos(a) * r1, y1, z + Math.sin(a) * r1],
        ],
        [Math.cos(q), 0, Math.sin(q)],
        k,
        [0.7, 0.7, 1, 1],
      );
      sg(
        [
          [x, y1, z],
          [x + Math.cos(a) * r1, y1, z + Math.sin(a) * r1],
          [x + Math.cos(b) * r1, y1, z + Math.sin(b) * r1],
          [x + Math.cos(b) * r1, y1, z + Math.sin(b) * r1],
        ],
        [0, 1, 0],
        k.map(v => v * 0.5),
      );
    }
  };
  // rumpun daun tipis: helai melengkung dua ruas
  const rumpun = (x, z, y, t, m, W) => {
    for (let i = 0; i < m; i++) {
      const a = R(0, 6.28),
        h = t * R(0.55, 1.1),
        l = t * R(0.25, 0.75),
        w = t * R(0.035, 0.075),
        C = Math.cos(a),
        S = Math.sin(a),
        k = W.map(v => v * R(0.65, 1.25)),
        A = [x + C * 0.04, y, z + S * 0.04],
        B = [x + C * l * 0.45, y + h * 0.72, z + S * l * 0.45],
        E = [x + C * l, y + h * R(0.75, 1), z + S * l],
        o = (q, d) => [q[0] - S * d, q[1], q[2] + C * d],
        N = [C * 0.4, 0.85, S * 0.4];
      for (const e of [1, -1]) {
        const M = N.map(v => v * e);
        sg([o(A, -w), o(A, w), o(B, w), o(B, -w)], M, k, [0.45, 0.45, 1, 1]);
        sg([o(B, -w), o(B, w), E, E], M, k);
      }
    }
  };
  const KAIN = [
      [0.55, 0.54, 0.51],
      [0.05, 0.07, 0.13],
      [0.045, 0.045, 0.05],
      [0.32, 0.06, 0.05],
      [0.14, 0.21, 0.26],
      [0.3, 0.27, 0.19],
      [0.42, 0.3, 0.32],
      [0.11, 0.17, 0.1],
    ],
    HIJAU = [
      [0.055, 0.085, 0.022],
      [0.075, 0.1, 0.03],
      [0.1, 0.105, 0.035],
    ];
  return { sg, kotak, tali, R, tabung, rumpun, HIJAU, KAIN, p, ix, n, c };
}

export function alatLembaran({ c, ix, n, p, R, sg }) {
  const sgw = (P, N, W) => {
    const o = p.length / 3,
      e = [0, 1, 2].map(k => P[1][k] - P[0][k]),
      f = [0, 1, 2].map(k => P[2][k] - P[0][k]),
      m = (e[1] * f[2] - e[2] * f[1]) * N[0] + (e[2] * f[0] - e[0] * f[2]) * N[1] + (e[0] * f[1] - e[1] * f[0]) * N[2];
    P.forEach((v, k) => {
      p.push(...v);
      n.push(...N);
      c.push(...W[k]);
    });
    m > 0 ? ix.push(o, o + 1, o + 2, o, o + 2, o + 3) : ix.push(o, o + 2, o + 1, o, o + 3, o + 2);
  };
  const bilah = (A, B, t, k, h = t) => {
    const d = [0, 1, 2].map(i => B[i] - A[i]),
      l = Math.hypot(...d) || 1,
      D = d.map(v => v / l),
      S0 = Math.abs(D[1]) > 0.97 ? [1, 0, 0] : [-D[2], 0, D[0]],
      q = Math.hypot(...S0),
      S = S0.map(v => v / q),
      U = [S[1] * D[2] - S[2] * D[1], S[2] * D[0] - S[0] * D[2], S[0] * D[1] - S[1] * D[0]],
      f = (o, i, j) => [0, 1, 2].map(v => o[v] + (S[v] * i * t) / 2 + (U[v] * j * h) / 2);
    for (const [a, b, x, y, N] of [
      [-1, 1, 1, 1, U],
      [-1, -1, 1, -1, U.map(v => -v)],
      [1, -1, 1, 1, S],
      [-1, -1, -1, 1, S.map(v => -v)],
    ])
      sg([f(A, a, b), f(A, x, y), f(B, x, y), f(B, a, b)], N, k);
  };
  // atap lembar bergelombang: tiap lembar punya umur, karat, dan duduk sendiri; lembar atas menindih yang bawah. F(u,
  // v, d) = titik di u meter dari puncak, v meter memanjang, d di atas atap
  const TUA = [
      [0.15, 0.146, 0.136],
      [0.092, 0.088, 0.08],
      [0.205, 0.202, 0.192],
      [0.12, 0.098, 0.08],
    ],
    KARAT = [
      [0.15, 0.072, 0.042],
      [0.105, 0.055, 0.036],
      [0.19, 0.098, 0.058],
    ];
  const lembaran = (F, pj, lb, dasar, kr, kb = 1, rata = 0) => {
    const nb = Math.max(1, Math.round(pj / 1.75)),
      nk = Math.max(1, Math.round(lb / 0.8)),
      h = pj / nb,
      w = lb / nk;
    for (let i = 0; i < nk; i++)
      for (let j = 0; j < nb; j++) {
        if (R() < 0.018) continue;
        const q = R(),
          kc = 1 + (R(0.78, 1.18) - 1) * (rata ? 0.4 : 1),
          k = (
            q < kr ? KARAT[Math.floor(R(0, 3))] : q < kr + (rata ? 0.015 : 0.12) ? TUA[Math.floor(R(0, 4))] : dasar
          ).map((v, _, A) => v * kc),
          t = R(-0.03, 0.03),
          g = R(0, 0.02) + (R() < 0.05 ? 0.05 : 0),
          u0 = j * h - (j ? 0.02 : 0),
          u1 = (j + 1) * h + 0.13 + R(-0.04, 0.06),
          v0 = i * w - 0.035,
          m = 3,
          y = nb - j,
          bk = R(0.15, 0.8) * kb,
          rl = KARAT[Math.floor(R(0, 3))],
          W1 = k.map((v, z) => v * (1 - bk) + rl[z] * bk * 0.85);
        for (let a = 0; a < m; a++) {
          const x0 = v0 + ((w + 0.06) * a) / m,
            x1 = v0 + ((w + 0.06) * (a + 0.5)) / m,
            x2 = v0 + ((w + 0.06) * (a + 1)) / m,
            d = 0.012 * y + g;
          for (const [xa, xb, da, db, s2] of [
            [x0, x1, 0, 0.04, -1],
            [x1, x2, 0.04, 0, 1],
          ]) {
            const A = F(u0, xa, d + da + 0.035 * 0),
              B = F(u0, xb, d + db),
              C1 = F(u1, xb + t, d + db + 0.012),
              E = F(u1, xa + t, d + da + 0.012),
              e = [0, 1, 2].map(z => B[z] - A[z]),
              f = [0, 1, 2].map(z => E[z] - A[z]);
            let N = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]];
            const l = Math.hypot(...N) * Math.sign(N[1] || 1);
            N = N.map(v => v / l);
            const sh = da ? 0.82 : 1.06;
            sgw([A, B, C1, E], N, [
              k.map(v => v * sh * 0.92),
              k.map(v => v * sh),
              W1.map(v => v * sh),
              W1.map(v => v * sh * 0.9),
            ]);
          }
        }
      }
  };
  return { TUA, lembaran, bilah, KARAT, sgw };
}
