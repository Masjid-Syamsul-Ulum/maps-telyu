// Muka rinci empat menara apartemen di selatan. Dipakai: mukaApartemen(T, C) mengembalikan satu geometri

// ---------- muka empat menara apartemen di selatan, menumpang di depan bentuk jauh dan bentuk lengkapnya (tempat/selatan/).
// Tiap unit lain: jendela, tirai, lampu, balkon berpagar atau sudah ditutup kaca, AC, jemuran, dan luntur di bawah pelat
export function mukaApartemen(T, C) {
  const p = [],
    n = [],
    c = [],
    ix = [],
    u = [0.94, 0.34],
    v = [-0.34, 0.94],
    pusat = [-452, 588],
    K = 1 / Math.hypot(...u);
  const q = (P, N, w, g = 1) => {
    const o = p.length / 3,
      e = [0, 1, 2].map(k => P[1][k] - P[0][k]),
      f = [0, 1, 2].map(k => P[2][k] - P[0][k]),
      m = (e[1] * f[2] - e[2] * f[1]) * N[0] + (e[2] * f[0] - e[0] * f[2]) * N[1] + (e[0] * f[1] - e[1] * f[0]) * N[2];
    for (const t of P) {
      p.push(...t);
      n.push(...N);
      c.push(w[0] * g, w[1] * g, w[2] * g);
    }
    m > 0 ? ix.push(o, o + 1, o + 2, o, o + 2, o + 3) : ix.push(o, o + 2, o + 1, o, o + 3, o + 2);
  };
  [
    [-26, 15, '#e0ddd4', 1],
    [-8.6, 15, '#b9a688', 0],
    [9, 15, '#dcd3c2', 1],
    [26, 14, '#c4b498', 0],
  ].forEach(([a, lebar, warna, m], no) => {
    const X = pusat[0] + u[0] * a + v[0] * 3,
      Z = pusat[1] + u[1] * a + v[1] * 3,
      y0 = 18,
      hh = 56 + a * 0.06,
      W = C(warna),
      U = [u[0] * K, u[1] * K],
      V = [-U[1], U[0]],
      PH = 3.1;
    for (let i = 0; i < 4; i++) {
      const N = i === 0 ? V.map(k => -k) : i === 1 ? U : i === 2 ? V : U.map(k => -k),
        S = [-N[1], N[0]],
        L = i % 2 ? 19 : lebar,
        D = (i % 2 ? lebar : 19) / 2,
        N3 = [N[0], 0, N[1]],
        h = (...r) => {
          const t = Math.sin(r.reduce((s, x, j) => s + x * (12.99 + 31.7 * j), no * 5.7 + i * 7.1)) * 43758.5;
          return t - Math.floor(t);
        };
      const P = (s, y, d) => [X + N[0] * (D + d) + S[0] * (s - L / 2), y0 + y, Z + N[1] * (D + d) + S[1] * (s - L / 2)],
        muka = (a, b, y, z, w, d) => q([P(a, y, d), P(b, y, d), P(b, z, d), P(a, z, d)], N3, w),
        kotak = (a, b, y, z, d0, d1, w, r = 0) => {
          muka(a, b, y, z, w, d1);
          if (r > 1) return;
          q([P(a, z, d0), P(b, z, d0), P(b, z, d1), P(a, z, d1)], [0, 1, 0], w);
          if (r) return;
          q([P(a, y, d0), P(b, y, d0), P(b, y, d1), P(a, y, d1)], [0, -1, 0], w, 0.45);
          for (const [t, e] of [
            [a, -1],
            [b, 1],
          ])
            q([P(t, y, d0), P(t, y, d1), P(t, z, d1), P(t, z, d0)], [S[0] * e, 0, S[1] * e], w, 0.9);
        };
      const d = 0.32,
        k0 = Math.round(L / 3.1),
        w = L / k0,
        pita = W.map(t => t * 0.84),
        J = Math.floor(hh / PH);
      muka(-d, L + d, 0, hh, W, d);
      kotak(-d - 0.1, L + d + 0.1, hh - 0.2, hh + 1.2, d - 0.5, d + 0.2, i % 2 ? W : pita);
      for (let k = 0; k < k0; k++) {
        const s = k * w,
          balkon = (k + i + no) % 2 === 0;
        if (m && k % 2 === 1) kotak(s - 0.2, s + 0.55, 0, hh + 1.3, d, d + 0.45, [0.33, 0.045, 0.07]);
        for (let j = 0; j < J; j++) {
          const y = j * PH + 0.15,
            r = h(j, k),
            r2 = h(k, j, 5),
            g =
              r < 0.16
                ? [0.17, 0.16, 0.135]
                : r < 0.24
                  ? [0.1, 0.075, 0.055]
                  : r < 0.28
                    ? [0.36, 0.29, 0.17]
                    : [0.03 + 0.05 * r2, 0.036 + 0.055 * r2, 0.042 + 0.06 * r2];
          if (i === 2) {
            muka(s + 0.7, s + w - 0.5, y + 0.85, y + 2.3, g, d + 0.03);
            continue;
          } // sisi selatan membelakangi kampus
          if (balkon) {
            muka(s + 0.7, s + w - 0.2, y + 0.1, y + 2.4, g, d + 0.03);
            if (r2 < 0.4)
              muka(s + 0.7, s + 0.7 + (w - 0.9) * (0.25 + r2), y + 0.1, y + 2.35, [0.19, 0.17, 0.14], d + 0.06);
            kotak(
              s + 0.45,
              s + w - 0.05,
              y - 0.15,
              y,
              d,
              d + 1.05,
              W.map(t => t * 0.92),
              1,
            );
            kotak(
              s + 0.45,
              s + w - 0.05,
              y,
              y + 0.95,
              d + 0.97,
              d + 1.05,
              h(j, 9, k) < 0.14 ? [0.2, 0.19, 0.17] : pita,
              2,
            );
            if (r2 > 0.86) muka(s + 0.45, s + w - 0.05, y + 0.95, y + 2.8, [0.1, 0.12, 0.13], d + 1.0);
            if (h(k, 3, j) < 0.45) kotak(s + 0.8, s + 1.6, y + 0.02, y + 0.62, d, d + 0.35, [0.42, 0.42, 0.4], 2);
            if (h(3, k, j) < 0.22)
              muka(
                s + 0.8,
                s + 1.4 + r,
                y + 0.9,
                y + 1.8,
                [
                  [0.3, 0.06, 0.05],
                  [0.07, 0.1, 0.2],
                  [0.42, 0.41, 0.38],
                  [0.12, 0.2, 0.22],
                ][Math.floor(r2 * 4)],
                d + 0.8,
              );
          } else {
            const t = s + w / 2 + 0.1,
              l = i % 2 ? 0.8 : 1.0;
            muka(t - l, t + l, y + 0.85, y + 2.3, g, d + 0.03);
            muka(
              t - 0.04,
              t + 0.04,
              y + 0.85,
              y + 2.3,
              W.map(t => t * 0.7),
              d + 0.05,
            );
            kotak(
              t - l - 0.1,
              t + l + 0.1,
              y + 2.3,
              y + 2.42,
              d,
              d + 0.38,
              W.map(t => t * 0.92),
              1,
            );
            if (h(j, k, 7) < 0.42)
              kotak(t - l + 0.1, t - l + 0.95, y + 0.05, y + 0.62, d, d + 0.36, [0.44, 0.44, 0.42], 1);
            if (h(k, j, 8) < 0.12)
              muka(
                t + l - 0.3,
                t + l + 0.05,
                y + 0.74 - 0.4 - 1.6 * r2,
                y + 0.74,
                W.map(t => t * 0.8),
                d + 0.02,
              );
          }
        }
      }
      for (let j = 1; j <= J; j++)
        muka(
          -d,
          L + d,
          j * PH - 0.05,
          j * PH + 0.05,
          W.map(t => t * 0.72),
          d + 0.015,
        );
    }
  });
  const g = new T.BufferGeometry(),
    F = T.Float32BufferAttribute;
  g.setAttribute('position', new F(p, 3));
  g.setAttribute('normal', new F(n, 3));
  g.setAttribute('color', new F(c, 3));
  g.setIndex(ix);
  return g;
}
