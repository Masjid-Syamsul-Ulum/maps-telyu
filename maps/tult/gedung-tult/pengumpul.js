// Pengumpul segitiga: bidang, kotak, tabung, dinding, dan balok, digabung per bahan di B.
// Cara pakai: siapkanPengumpul(bersama), dipanggil berurutan oleh ../buildings.js.
// Bagian lain menambah bentuk lewat fungsi ini; mesh-nya baru dibuat di pasang.js.

export function siapkanPengumpul(bersama) {
  const { W1, T, PI, camp, C, ringkas } = bersama;

  // ---------- pengumpul geometri
  const mk = () => ({ p: [], n: [], u: [], c: [], i: [] });
  const GR = 6; // meter per petak kusam
  const vsub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
    norm = v => {
      const l = Math.hypot(...v) || 1;
      return v.map(x => x / l);
    },
    cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  // P 4 titik keliling; N satu atau 4 normal; c satu atau 4 warna
  const quad = (q, P, N, U, c = W1) => {
    const o = q.p.length / 3,
      x = cross(vsub(P[1], P[0]), vsub(P[2], P[0])),
      y = cross(vsub(P[2], P[0]), vsub(P[3], P[0])),
      four = Array.isArray(N[0]),
      c4 = Array.isArray(c[0]),
      n0 = four ? N[0] : N;
    for (let k = 0; k < 4; k++) {
      const v = P[k],
        n = four ? N[k] : N,
        w = c4 ? c[k] : c;
      q.p.push(v[0], v[1], v[2]);
      q.n.push(n[0], n[1], n[2]);
      q.u.push(U[k][0], U[k][1]);
      q.c.push(w[0], w[1], w[2]);
    }
    (x[0] + y[0]) * n0[0] + (x[1] + y[1]) * n0[1] + (x[2] + y[2]) * n0[2] > 0
      ? q.i.push(o, o + 1, o + 2, o, o + 2, o + 3)
      : q.i.push(o, o + 2, o + 1, o, o + 3, o + 2);
  };
  const uvG = (P, n) => {
    const h = Math.abs(n[1]) > 0.7;
    return P.map(v => (h ? [v[0] / GR, v[2] / GR] : [(Math.abs(n[0]) > 0.7 ? v[2] : v[0]) / GR, v[1] / GR]));
  };
  const face = (q, P, c, out, U) => {
    let n = norm(cross(vsub(P[1], P[0]), vsub(P[2], P[0])));
    if (out && n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0) n = n.map(v => -v);
    quad(q, P, n, U || uvG(P, n), c);
  };
  // kotak berputar, x y z = pusat alas. skip: b tanpa alas, t tanpa atap; kb = gelap di kaki; sel = fungsi uv [u,v] 0..1 -> uv atlas
  const TNM = 0.2; // benda yang berdiri di tanah ditanam 20 cm supaya tidak melayang di lahan yang sedikit lebih rendah
  const box = (q, x, y, z, w, h, d, r = 0, c = W1, skip = '', kb = 1, sel = null) => {
    if (y === 0) {
      y = -TNM;
      h += TNM;
    }
    const cs = Math.cos(r),
      sn = Math.sin(r),
      f = (a, b, e) => [x + a * cs + e * sn, y + b, z - a * sn + e * cs],
      W = w / 2,
      D = d / 2,
      dir = (a, e) => [a * cs + e * sn, 0, -a * sn + e * cs],
      uv = l =>
        sel
          ? [sel(0, 0), sel(1, 0), sel(1, 1), sel(0, 1)]
          : [
              [0, y / GR],
              [l / GR, y / GR],
              [l / GR, (y + h) / GR],
              [0, (y + h) / GR],
            ],
      b = kb === 1 ? c : c.map(v => v * kb),
      cc4 = kb === 1 ? c : [b, b, c, c];
    quad(q, [f(-W, 0, D), f(W, 0, D), f(W, h, D), f(-W, h, D)], dir(0, 1), uv(w), cc4);
    quad(q, [f(W, 0, -D), f(-W, 0, -D), f(-W, h, -D), f(W, h, -D)], dir(0, -1), uv(w), cc4);
    quad(q, [f(W, 0, D), f(W, 0, -D), f(W, h, -D), f(W, h, D)], dir(1, 0), uv(d), cc4);
    quad(q, [f(-W, 0, -D), f(-W, 0, D), f(-W, h, D), f(-W, h, -D)], dir(-1, 0), uv(d), cc4);
    const U = P => (sel ? [sel(0, 0), sel(1, 0), sel(1, 1), sel(0, 1)] : P.map(v => [v[0] / GR, v[2] / GR]));
    if (!skip.includes('t')) {
      const t = [f(-W, h, -D), f(W, h, -D), f(W, h, D), f(-W, h, D)];
      quad(q, t, [0, 1, 0], U(t), c);
    }
    if (!skip.includes('b')) {
      const t = [f(-W, 0, -D), f(W, 0, -D), f(W, 0, D), f(-W, 0, D)];
      quad(q, t, [0, -1, 0], U(t), kb === 1 ? c.map(v => v * 0.8) : b);
    }
  };
  const poly = (q, pts, y, c, up = 1, uvf) => {
    const s = pts.map(p => new T.Vector2(p[0], p[1])),
      tr = T.ShapeUtils.triangulateShape(s, []),
      o = q.p.length / 3;
    for (const [x, z] of pts) {
      q.p.push(x, y, z);
      q.n.push(0, up, 0);
      q.u.push(...(uvf ? uvf(x, z) : [x / GR, z / GR]));
      q.c.push(...c);
    }
    for (const [a, b, d] of tr) {
      const A = pts[a],
        B = pts[b],
        D = pts[d],
        w = (B[0] - A[0]) * (D[1] - A[1]) - (B[1] - A[1]) * (D[0] - A[0]);
      w < 0 === up > 0 ? q.i.push(o + a, o + b, o + d) : q.i.push(o + a, o + d, o + b);
    }
  };
  const cyl = (q, x, y0, y1, z, r, c, seg = 18, cap = true, { ys = [], k = () => 1, r1 = r } = {}) => {
    if (y0 === 0) y0 = -TNM;
    const Y = [y0, ...ys, y1];
    for (let i = 0; i < seg; i++) {
      const a = (i / seg) * 2 * PI,
        b = ((i + 1) / seg) * 2 * PI,
        A = [Math.cos(a), 0, Math.sin(a)],
        B = [Math.cos(b), 0, Math.sin(b)];
      for (let j = 0; j < Y.length - 1; j++) {
        const u = Y[j],
          v = Y[j + 1],
          ru = camp(r, r1, (u - y0) / (y1 - y0)),
          rv = camp(r, r1, (v - y0) / (y1 - y0)),
          cu = c.map(t => t * k(u)),
          cw = c.map(t => t * k(v));
        quad(
          q,
          [
            [x + A[0] * ru, u, z + A[2] * ru],
            [x + B[0] * ru, u, z + B[2] * ru],
            [x + B[0] * rv, v, z + B[2] * rv],
            [x + A[0] * rv, v, z + A[2] * rv],
          ],
          [A, B, B, A],
          [
            [(a * r) / GR, u / GR],
            [(b * r) / GR, u / GR],
            [(b * r) / GR, v / GR],
            [(a * r) / GR, v / GR],
          ],
          [cu, cu, cw, cw],
        );
      }
    }
    if (cap)
      poly(
        q,
        Array.from({ length: seg }, (_, i) => [
          x + Math.cos((i / seg) * 2 * PI) * r1,
          z + Math.sin((i / seg) * 2 * PI) * r1,
        ]),
        y1,
        c,
      );
  };
  // gelap di pertemuan: kb = terang di kaki (jarak db), ka = terang di atas/bawah tritisan (jarak da)
  const teduh = (lo, hi, kb = 0.62, db = 1.1, ka = 1, da = 0.8) => ({
    k: y => (1 - (1 - kb) * Math.exp(-Math.max(0, y - lo) / db)) * (1 - (1 - ka) * Math.exp(-Math.max(0, hi - y) / da)),
    ys: [
      ...(kb < 1 ? [lo + db * 0.5, lo + db * 1.3, lo + db * 2.6] : []),
      ...(ka < 1 ? [hi - da * 2.6, hi - da * 1.3, hi - da * 0.5] : []),
    ]
      .filter(y => y > lo + 0.02 && y < hi - 0.02)
      .sort((a, b) => a - b),
  });
  // dinding menyusuri garis; normal keluar = (tz,-tx) untuk urutan sudut naik. ys = potongan mendatar, k(y) = terang
  const wall = (
    q,
    pts,
    y0,
    y1,
    { tu = GR, tv = 0, ref = 0, smooth = true, inv = 1, c = W1, u0 = 0, v0 = 0, v1 = 1, ys = [], k = null } = {},
  ) => {
    if (y0 === 0) y0 = -TNM;
    const n = pts.length,
      N = [],
      f0 = typeof y0 === 'function' ? y0 : () => y0,
      f1 = typeof y1 === 'function' ? y1 : () => y1;
    let s = u0;
    const seg = pts.slice(1).map((p, i) => norm([(p[1] - pts[i][1]) * inv, 0, -(p[0] - pts[i][0]) * inv]));
    for (let i = 0; i < n; i++) {
      const a = seg[Math.max(0, i - 1)],
        b = seg[Math.min(n - 2, i)];
      N.push(norm([a[0] + b[0], 0, a[2] + b[2]]));
    }
    const F = [f0, ...ys.map(y => () => y), f1];
    for (let i = 0; i < n - 1; i++) {
      const A = pts[i],
        B = pts[i + 1],
        L = Math.hypot(B[0] - A[0], B[1] - A[1]),
        nn = smooth ? [N[i], N[i + 1], N[i + 1], N[i]] : seg[i],
        H = f1(...A) - f0(...A);
      for (let j = 0; j < F.length - 1; j++) {
        const a0 = F[j](...A),
          b0 = F[j](...B),
          a1 = F[j + 1](...A),
          b1 = F[j + 1](...B),
          V = y => (tv ? (y - ref) / tv : v0 + (v1 - v0) * (H ? (y - f0(...A)) / H : 0)),
          w0 = k ? c.map(v => v * k(a0)) : c,
          w1 = k ? c.map(v => v * k(a1)) : c;
        quad(
          q,
          [
            [A[0], a0, A[1]],
            [B[0], b0, B[1]],
            [B[0], b1, B[1]],
            [A[0], a1, A[1]],
          ],
          nn,
          [
            [s / tu, V(a0)],
            [(s + L) / tu, V(b0)],
            [(s + L) / tu, V(b1)],
            [s / tu, V(a1)],
          ],
          k ? [w0, w0, w1, w1] : c,
        );
      }
      s += L;
    }
  };
  // batang miring antara dua titik 3D
  const beam = (q, a, b, t, c, h = t, sel) => {
    const d = norm(vsub(b, a)),
      s = norm(cross(d, Math.abs(d[1]) > 0.97 ? [1, 0, 0] : [0, 1, 0])),
      u = cross(s, d),
      k = (p, i, j) => [0, 1, 2].map(n => p[n] + (s[n] * i * t) / 2 + (u[n] * j * h) / 2);
    for (const [i, j, e, f, n] of [
      [-1, 1, 1, 1, u],
      [-1, -1, 1, -1, u.map(v => -v)],
      [1, -1, 1, 1, s],
      [-1, -1, -1, 1, s.map(v => -v)],
    ])
      face(
        q,
        [k(a, i, j), k(a, e, f), k(b, e, f), k(b, i, j)],
        c,
        n,
        sel ? [sel(0, 0), sel(1, 0), sel(1, 1), sel(0, 1)] : undefined,
      );
  };
  const B = { putih: mk(), gelang: mk(), kaca: mk(), pita: mk(), kisi: mk(), polos: mk(), aneka: mk(), jaring: mk() },
    P = B.polos;
  const cPutih = C('#dfe0e2'),
    cBeton = C('#a8a49b'),
    cMerah = ringkas ? C('#8e1626') : [0.46, 0.014, 0.02] /* merah menyala, seperti cat tiang di rekaman */,
    cGelap = C('#1b1d1f');

  Object.assign(bersama, {
    box,
    B,
    P,
    quad,
    GR,
    wall,
    teduh,
    cyl,
    cMerah,
    poly,
    norm,
    face,
    beam,
    mk,
    cross,
    vsub,
    cBeton,
  });
}
