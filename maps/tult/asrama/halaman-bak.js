// Bak di tengah atap gedung asrama: parabola, ruang tangga, tandon, kanopi seng, dan pelat dak penutupnya.
// Dipakai halaman.js: alatBak(alat) memberi bakAtap() dan piring(); pelatDak(alat) sesudah semua bak terisi

export function alatBak({ kotak, R, sg, tabung, tali }) {
  const piring = (x, y, z, r, a, w, t) => {
    const d = [Math.cos(a) * 0.77, 0.64, Math.sin(a) * 0.77],
      k = [-Math.sin(a), 0, Math.cos(a)],
      m = [d[1] * k[2] - d[2] * k[1], d[2] * k[0] - d[0] * k[2], d[0] * k[1] - d[1] * k[0]],
      o = [x, y + t, z],
      P = (i, q, e) => {
        const b = (i / 10) * 6.2832;
        return [0, 1, 2].map(j => o[j] + d[j] * r * e + (k[j] * Math.cos(b) + m[j] * Math.sin(b)) * r * q);
      };
    for (let i = 0; i < 10; i++)
      for (const [q0, e0, q1, e1] of [
        [0, 0, 0.6, 0.09],
        [0.6, 0.09, 1, 0.28],
      ])
        for (const n of [1, -1])
          sg(
            [P(i, q1, e1), P(i + 1, q1, e1), P(i + 1, q0, e0), P(i, q0, e0)],
            d.map(v => v * n),
            w.map(v => v * (n > 0 ? 0.9 : 0.5)),
          );
    kotak(x, z, 0.05, 0.05, y - 0.3, y + t, 0, [0.2, 0.2, 0.19]);
    const f = [0, 1, 2].map(j => o[j] + d[j] * r * 0.9);
    tali(P(7, 1, 0.28), f, 0, 0.01, [0.18, 0.18, 0.18], 1);
    kotak(f[0], f[2], 0.07, 0.07, f[1] - 0.05, f[1] + 0.05, 0, [0.12, 0.12, 0.12]);
  };
  // bak di tengah atap: ruang tangga, tandon, kanopi seng, pipa, AC, dan barang simpanan. Susunannya lain di tiap gedung
  const isiBak = []; // [gedung, u0, u1, v0, v1] benda di bak atap yang lebih tinggi daripada pelat dak
  const bakAtap = (i, L, r) => {
    const Y = 13.7,
      K = (u, v, w, d, h, c, y = Y) => kotak(...L(u, v), w, d, y, y + h, -r, c),
      g0 = R(0.32, 0.56),
      balik = R() < 0.5 ? -1 : 1;
    {
      const m = 4 + Math.floor(R(0, 3));
      for (let k = 0; k < m; k++) {
        const u0 = -7.6 + (15.2 * k) / m,
          u1 = -7.6 + (15.2 * (k + 1)) / m,
          q = (i % 3 === 0 ? 0.045 : i % 3 === 1 ? 0.065 : 0.1) * R(0.75, 1.2);
        sg(
          [
            [u0, -5.1],
            [u1, -5.1],
            [u1, 5.1],
            [u0, 5.1],
          ].map(([u, v]) => {
            const [X, Z] = L(u, v);
            return [X, Y + 0.02, Z];
          }),
          [0, 1, 0],
          [q, q * 0.97, q * 0.92],
          [R(0.7, 1), R(0.8, 1.1), R(0.8, 1.1), R(0.7, 1)],
        );
      }
    }
    const rw = R(2.4, 6.4),
      rd = R(2.8, 6.2),
      rh = R(1.1, 2.3),
      ru = balik * R(1.6, 4.2),
      rv = R(-1.6, 1.6),
      rc = [g0, g0 * 0.985, g0 * 0.95];
    if (i % 5 !== 2) {
      isiBak.push([i, ru - rw / 2 - 0.3, ru + rw / 2 + 0.3, rv - rd / 2 - 0.3, rv + rd / 2 + 0.3]);
      K(ru, rv, rw, rd, rh, rc);
      K(
        ru,
        rv,
        rw + 0.5,
        rd + 0.5,
        0.12,
        rc.map(v => v * 0.8),
        Y + rh,
      );
      K(ru - balik * (rw / 2 + 0.01), rv + R(-0.6, 0.6), 0.05, 0.85, Math.min(1.9, rh - 0.1), [0.13, 0.08, 0.06]);
      if (R() < 0.5)
        K(
          ru + R(-0.8, 0.8),
          rv + R(-0.8, 0.8),
          R(0.7, 1.6),
          R(0.7, 1.4),
          R(0.3, 0.8),
          [0.3, 0.29, 0.27],
          Y + rh + 0.12,
        );
    }
    const tk = [
        [0.028, 0.029, 0.032],
        [0.3, 0.095, 0.035],
        [0.045, 0.1, 0.2],
        [0.42, 0.42, 0.41],
        [0.2, 0.17, 0.1],
      ][Math.floor(R(0, 5))],
      nt = 1 + Math.floor(R(0, 4)),
      tr = R(0.5, 0.78),
      tu = -balik * R(3, 5.4),
      tv = R(-2.6, 1.6),
      tb = R() < 0.5 ? R(0.4, 1.3) : 0;
    for (let k = 0; k < nt; k++) {
      const u = tu + (k % 2) * (tr * 2.2),
        v = tv + Math.floor(k / 2) * tr * 2.3,
        [X, Z] = L(u, v),
        w = k && R() < 0.25 ? [0.3, 0.095, 0.035] : tk;
      isiBak.push([i, u - tr, u + tr, v - tr, v + tr]);
      if (tb) K(u, v, tr * 2, tr * 2, tb, [0.25, 0.24, 0.22]);
      tabung(X, Z, tr, Y + tb, Y + tb + tr * R(1.7, 2.3), w, tr * 0.94, 12);
      tabung(X, Z, tr * 0.32, Y + tb + tr * 2, Y + tb + tr * 2.35, w, tr * 0.3, 8);
    }
    if (R() < 0.55) {
      const u0 = -balik * R(5.6, 7.2),
        u1 = u0 + balik * R(2.6, 4.6),
        v0 = R(-4.8, -1),
        n = 3 + Math.floor(R(0, 4)),
        y0 = Y + R(1.9, 2.5),
        y1 = y0 - R(0.2, 0.5);
      isiBak.push([i, Math.min(u0, u1) - 0.3, Math.max(u0, u1) + 0.3, v0, v0 + n * 0.82 + 0.1]);
      for (let k = 0; k < n; k++) {
        const h = R(),
          w = h < 0.4 ? [0.17, 0.085, 0.055] : h < 0.7 ? [0.27, 0.16, 0.11] : [0.33, 0.33, 0.32],
          v = v0 + k * 0.82,
          q = R(-0.03, 0.03),
          P = [
            [u0, v, y0 + q],
            [u1 + R(-0.2, 0.3), v, y1 + q],
            [u1 + R(-0.2, 0.3), v + 0.88, y1 + q],
            [u0, v + 0.88, y0 + q],
          ].map(([u, v, y]) => {
            const [X, Z] = L(u, v);
            return [X, y, Z];
          });
        sg(P, [0, 1, 0], w, [1, 0.8, 0.85, 1.05]);
        sg(
          P,
          [0, -1, 0],
          w.map(v => v * 0.4),
        );
      }
      for (const u of [u0, u1])
        for (const v of [v0 + 0.1, v0 + n * 0.82 - 0.1]) K(u, v, 0.08, 0.08, 1.8, [0.2, 0.2, 0.19]);
    }
    for (let k = 0, m = Math.floor(R(0, 4)); k < m; k++)
      K(
        balik * R(-1, 6.6),
        4.55,
        0.8,
        0.34,
        0.58,
        [0.42, 0.42, 0.39].map(v => v * R(0.8, 1.1)),
        Y + 0.1,
      );
    for (let k = 0, m = Math.floor(R(1, 6)); k < m; k++)
      K(
        R(-6.6, 6.6),
        R(-4.4, 4.4),
        R(0.3, 1.8),
        R(0.2, 0.7),
        R(0.08, 0.5),
        [
          [0.22, 0.15, 0.09],
          [0.3, 0.29, 0.27],
          [0.09, 0.13, 0.19],
          [0.24, 0.1, 0.07],
        ][Math.floor(R(0, 4))],
      );
    {
      const v = R(3.4, 4.5) * balik,
        [X, Z] = L(-6.8, v),
        [X2, Z2] = L(6.8, v + R(-0.4, 0.4));
      tali([X, Y + 0.22, Z], [X2, Y + 0.22, Z2], 0, 0.045, [0.36, 0.36, 0.34], 3);
    }
  };
  return { bakAtap, piring, isiBak };
}

export function pelatDak({ DORM, isiBak, kotak, sg, sgw }) {
  // pelat dak yang menutup separuh bak (foto drone): semen lapuk, seng putih, atau kelabu; letak dan luasnya beda tiap gedung. Undian sendiri
  {
    let q = 31337;
    const Q = (a = 0, b = 1) => {
        q = (q * 16807) % 2147483647;
        return a + ((b - a) * q) / 2147483647;
      },
      D8 = [1, -1, 1, 0, 1, -1, 0, 1, -1, 1, -1, 0, 1, 1, -1, 0, 1],
      WD = [
        [0.36, 0.35, 0.325],
        [0.24, 0.23, 0.21],
        [0.31, 0.3, 0.275],
        [0.17, 0.165, 0.155],
        [0.42, 0.42, 0.405],
      ];
    // pelat hanya di bentang yang kosong: tandon, ruang tangga, dan kanopi di bak yang sama tidak boleh tertelan
    const kosong = (i, e, v0) => {
      const S = isiBak
        .filter(q => q[0] === i && (e > 0 ? q[4] > v0 : q[3] < -v0))
        .map(q => [q[1] - 0.25, q[2] + 0.25])
        .sort((a, b) => a[0] - b[0]);
      let u = -7.55,
        B = [0, 0];
      for (const [a, b] of [...S, [7.55, 9]]) {
        if (a - u > B[1] - B[0]) B = [u, a];
        u = Math.max(u, b);
      }
      return B;
    };
    DORM.forEach(([x, z, r], i) => {
      if (!D8[i]) return;
      const a = Math.cos(r),
        b = Math.sin(r),
        w = WD[(i * 3 + 1) % 5],
        v0 = Q(0.6, 1.9),
        y = Q(15.25, 15.5),
        B = [D8[i], -D8[i]].map(e => [e, ...kosong(i, e, v0)]).sort((p, q) => q[2] - q[1] - p[2] + p[1])[0],
        [e, u0] = B,
        u1 = Math.min(B[2], u0 + (i % 4 === 2 ? 5 : 9.5));
      if (u1 - u0 < 3) return;
      const T3 = (u, h, v) => [x + u * a + v * b, h, z - u * b + v * a],
        nu = Math.round((u1 - u0) / 0.9),
        nv = 4,
        H = [];
      for (let j = 0; j <= nu; j++) for (let k = 0; k <= nv; k++) H.push(Q(0.82, 1.06) * (j % nu && k % nv ? 1 : 0.86));
      const at = (j, k) => T3(u0 + ((u1 - u0) * j) / nu, y, e * (v0 + ((5.12 - v0) * k) / nv)),
        sisi = w.map(v => v * 0.8);
      for (let j = 0; j < nu; j++)
        for (let k = 0; k < nv; k++) {
          const W = [
            [j, k],
            [j + 1, k],
            [j + 1, k + 1],
            [j, k + 1],
          ].map(([m, n2]) => w.map((c0, n3) => c0 * H[m * (nv + 1) + n2] * (1 - 0.03 * n3)));
          sgw([at(j, k), at(j + 1, k), at(j + 1, k + 1), at(j, k + 1)], [0, 1, 0], W);
        }
      sg(
        [T3(u0, y - 0.16, e * v0), T3(u1, y - 0.16, e * v0), T3(u1, y, e * v0), T3(u0, y, e * v0)],
        [-e * b, 0, -e * a],
        sisi,
      );
      sg(
        [T3(u0, y - 0.16, e * v0), T3(u1, y - 0.16, e * v0), T3(u1, y - 0.16, e * 5.12), T3(u0, y - 0.16, e * 5.12)],
        [0, -1, 0],
        w.map(v => v * 0.3),
      );
      for (const [u, m] of [
        [u0, -1],
        [u1, 1],
      ])
        sg(
          [T3(u, y - 0.16, e * v0), T3(u, y - 0.16, e * 5.12), T3(u, y, e * 5.12), T3(u, y, e * v0)],
          [m * a, 0, -m * b],
          sisi,
        );
      for (const u of [u0 + 0.2, u1 - 0.2]) {
        const p = T3(u, 0, e * (v0 + 0.2));
        kotak(p[0], p[2], 0.2, 0.2, 13.7, y - 0.1, -r, [0.3, 0.29, 0.27]);
      }
    });
  }
}
