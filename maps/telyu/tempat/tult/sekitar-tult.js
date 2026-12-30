// Bangunan kecil di sekitar TULT: gudang, atap seng, pekarangan, dan pos jaga.
// Cara pakai: bangunSekitar(bersama), dipanggil berurutan oleh ../buildings.js.
// shed (gudang beratap satu arah) dipakai lagi oleh lahan.js.
import { KENDARAAN } from '../../benda/kendaraan.js';

export function bangunSekitar(bersama) {
  const {
    sA,
    camp,
    R,
    quad,
    B,
    norm,
    C,
    face,
    P,
    box,
    W1,
    boxA,
    acak,
    PI,
    ambil,
    aW,
    klem,
    rnd,
    beam,
    tembok,
    wall,
    GR,
    poly,
    teduh,
    abu,
  } = bersama;

  // gudang papan tinggi di balik pagar (hasil triangulasi dua rekaman): 2,7 x 8,5 m, atap miring 6,0 -> 5,2 m
  {
    const c = [27.65, -3.3],
      r = -0.15,
      cs = Math.cos(r),
      sn = Math.sin(r),
      f = (a, y, e) => [c[0] + a * cs + e * sn, y, c[1] - a * sn + e * cs],
      w = 1.35,
      d = 4.25,
      H = e => 5.6 - (e / d) * 0.4,
      s0 = sA(0),
      dr = (a, e) => [a * cs + e * sn, 0, -a * sn + e * cs];
    const sisi = (A, E, N, n) => {
      for (let i = 0; i < n; i++) {
        const p = i / n,
          q = (i + 1) / n,
          a0 = camp(A[0], E[0], p),
          e0 = camp(A[1], E[1], p),
          a1 = camp(A[0], E[0], q),
          e1 = camp(A[1], E[1], q),
          t = R(0.94, 1.04),
          k = [0.93, 0.87, 0.82].map(v => v * t),
          b = k.map(v => v * 0.62);
        quad(
          B.aneka,
          [f(a0, 0, e0), f(a1, 0, e1), f(a1, H(e1), e1), f(a0, H(e0), e0)],
          N,
          [s0(0, 0), s0(1, 0), s0(1, 1), s0(0, 1)],
          [b, b, k, k],
        );
      }
    };
    sisi([-w, -d], [-w, d], dr(-1, 0), 3);
    sisi([w, d], [w, -d], dr(1, 0), 3);
    sisi([w, -d], [-w, -d], dr(0, -1), 1);
    sisi([-w, d], [w, d], dr(0, 1), 1);
    const o = 0.42,
      t = [
        f(-w - o, H(-d - o) + 0.06, -d - o),
        f(w + o, H(-d - o) + 0.06, -d - o),
        f(w + o, H(d + o) + 0.06, d + o),
        f(-w - o, H(d + o) + 0.06, d + o),
      ],
      s1a = sA(1);
    quad(B.aneka, t, norm([0, 1, 0.09]), [s1a(0, 0), s1a(1, 0), s1a(1, 1), s1a(0, 1)], C('#ffffff', 1.12));
    face(
      P,
      t.map(v => [v[0], v[1] - 0.06, v[2]]),
      C('#5b5650'),
      [0, -1, 0],
    );
    for (let i = 0; i < 4; i++) {
      const a = t[i],
        b = t[(i + 1) % 4];
      face(P, [a, b, [b[0], b[1] - 0.07, b[2]], [a[0], a[1] - 0.07, a[2]]], C('#8d8a84'), [
        (a[0] + b[0]) / 2 - c[0],
        0,
        (a[2] + b[2]) / 2 - c[1],
      ]);
    }
    for (const [e, y] of [
      [-2.2, 3.55],
      [0.6, 3.3],
    ]) {
      const p = f(-w - 0.012, y, e);
      box(P, p[0], y, p[2], 0.03, 0.26, 0.26, r, C('#0c0c0c'), 'b');
    }
  }
  // gudang atap satu arah: hd = tinggi tepi x-, hb = tinggi tepi x+
  const GUDANG = [],
    shed = (x, z, w, d, hd, hb, r, cw, sel, ca = W1, buka = 0) => {
      GUDANG.push([x, z, w, d, hd, hb, r, buka, sel]);
      const cs = Math.cos(r),
        sn = Math.sin(r),
        f = (a, y, e) => [x + a * cs + e * sn, y, z - a * sn + e * cs],
        o = 0.32,
        A = w / 2 + o,
        D = d / 2 + o,
        hh = Math.min(hd, hb) - 0.06,
        u = sA(sel),
        n = Math.max(1, Math.round(d / 4.2));
      if (buka) {
        box(P, x, 0.02, z, w - 0.3, hh - 0.1, d - 0.3, r, C('#2a2724'), 'bt');
        for (const a of [-1, 1])
          for (let i = 0; i <= n; i++) {
            const p = f(a * (w / 2 - 0.1), 0, -d / 2 + (d * i) / n);
            box(P, p[0], 0, p[2], 0.1, a < 0 ? hd : hb, 0.1, r, C('#8a8278'), 'bt');
          }
      } else
        for (let i = 0; i < n; i++) {
          const p = f(0, 0, -d / 2 + (d * (i + 0.5)) / n);
          boxA(sel === 2 ? 0 : 4, p[0], 0, p[2], w, hh, d / n, r, cw, 'bt', 0.6);
        }
      for (let i = 0; i < n; i++) {
        const e0 = -D + (2 * D * i) / n,
          e1 = -D + (2 * D * (i + 1)) / n,
          q = [f(-A, hd, e0), f(A, hb, e0), f(A, hb, e1), f(-A, hd, e1)],
          k = R(0.9, 1.08);
        quad(
          B.aneka,
          q,
          norm([((hd - hb) / (2 * A)) * cs, 1, (-(hd - hb) / (2 * A)) * sn]),
          [u(0, 1), u(0, 0), u(1, 0), u(1, 1)],
          ca.map(v => v * k),
        );
        face(
          P,
          q.map(v => [v[0], v[1] - 0.05, v[2]]),
          C('#4a4844'),
          [0, -1, 0],
        );
      }
    };
  shed(26.0, 6.7, 3.1, 9, 2.75, 4.0, -0.236, C('#a39b90'), 1, C('#a7a7a4'), 1);
  shed(26.3, 1.15, 2.8, 1.5, 2.7, 2.9, -0.2, C('#c9c4ba'), 1, C('#ffffff'));
  shed(31, -9.2, 3.6, 2.2, 1.95, 1.75, -0.15, C('#9a9186'), 1, C('#f4f4f0'));
  // gudang di balik tembok timur pekarangan
  shed(24.2, 18.8, 5.4, 4.4, 2.6, 2.9, -0.05, C('#a89f92'), 1, C('#a8a5a0'));
  shed(23.3, 22.2, 5.2, 2.6, 2.6, 2.8, -0.08, C('#8f877b'), 2, C('#c9b8ae'));
  shed(21.9, 27.4, 5.2, 6, 2.6, 3, -0.12, C('#8f877b'), 2, C('#b98f7c'));
  acak.seed = -178657990;
  shed(83.6, 30.2, 8.6, 15, 2.9, 2.5, 0.6, C('#9a9288'), 1, C('#d8d8d4'));
  shed(67.4, 32.6, 8, 15.6, 2.6, 3.0, 0.5, C('#8f877c'), 1, C('#b9b4ae'));
  shed(74.6, 37, 7.6, 15.6, 2.5, 2.9, 0.5, C('#8f877c'), 1, C('#ecebe6'));
  shed(96.4, 22, 9, 11, 3.4, 2.7, 0.3, C('#8a8076'), 2, C('#b08c88'));
  shed(19.5, 37.2, 4.8, 6.6, 2.5, 2.8, -0.12, C('#8f877b'), 2, C('#c4a090'));
  {
    // lembar seng dan terpal di sepanjang tembok: satu baris atap rendah aneka warna
    const wn = ['#9fc0a4', '#c9c8c2', '#d9dad6', '#b7b9b4', '#e2ddd0', '#c3cc9a', '#a7b9a8'];
    for (let i = 0; i < 7; i++) {
      const t = i / 7,
        x = camp(28.4, 37.4, t) + 0.6,
        z = camp(11.2, 9.6, t);
      boxA(1, x, 1.7 + R(-0.15, 0.2), z, 1.42, 0.05, 2.7, 0.18 + R(-0.05, 0.05), C(wn[i], R(0.85, 1.05)), '', 1);
      if (i % 2 === 0) box(P, x, 0, z + 0.9, 1.2, 1.6, 0.1, 0.2, C('#4a4038'), 'b');
    }
    box(P, 40, 1.5, 9.1, 3.3, 0.06, 2.1, 0.3, C('#2f4fa8'));
    box(P, 40, 0, 9.1, 2.6, 1.45, 1.4, 0.3, C('#3a352f'), 'b');
    box(P, 45.5, 0.1, 7.7, 3.2, 1.9, 0.08, 0.2, C('#4aa06a'), 'b');
  }
  {
    // atap genteng limas kecil di balik tembok
    const x = 30.4,
      z = 17.2,
      w = 4.1,
      d = 2.7,
      h = 2.7;
    boxA(4, x, 0, z, w * 2 - 0.8, h, d * 2 - 0.8, 0.22, C('#b9ad9c'), 'bt', 0.6);
    const cs = Math.cos(0.22),
      sn = Math.sin(0.22),
      f = (a, y, e) => [x + a * cs + e * sn, y, z - a * sn + e * cs],
      q = [f(-w, h, -d), f(w, h, -d), f(w, h, d), f(-w, h, d)],
      a = f(-1.4, h + 1.4, 0),
      b = f(1.4, h + 1.4, 0),
      cg = C('#a55e40'),
      cg2 = C('#8a4a34');
    face(P, [q[0], q[1], b, a], cg, [0, 1, 0]);
    face(P, [q[2], q[3], a, b], cg2, [0, 1, 0]);
    face(P, [q[1], q[2], b, b], cg, [0, 1, 0]);
    face(P, [q[3], q[0], a, a], cg2, [0, 1, 0]);
  }
  // papan putih polos di atas pagar
  {
    const r = -0.14;
    for (const e of [-0.7, 0.7])
      box(P, 22.9 + e * Math.sin(r), 0, 12.5 + e * Math.cos(r), 0.07, 4.6, 0.07, r, C('#8d9092'), 'b');
    box(P, 22.9, 2.05, 12.5, 0.06, 2.65, 1.75, r, C('#eceeee'));
  }
  // puing: gundukan landai + pecahan
  {
    const gk = (x, z, r, h, c) => {
      const n = 11,
        rg = t =>
          Array.from({ length: n + 1 }, (_, i) => {
            const a = (i / n) * 2 * PI,
              k = 0.8 + 0.45 * ambil(aW, (i % n) / n, x * 0.13 + t);
            return [
              x + Math.cos(a) * r * t * k,
              t > 0.9 ? 0 : h * (1 - t * t) * (0.7 + 0.6 * ambil(aW, ((i % n) / n) * 0.5, z * 0.1 + t)),
              z + Math.sin(a) * r * t * k,
            ];
          }),
        A = [rg(1), rg(0.62), rg(0.28)],
        u = v => sA(7)(klem((v[0] - x) / r / 2.6 + 0.5), klem((v[2] - z) / r / 2.6 + 0.5));
      for (let j = 0; j < 2; j++)
        for (let i = 0; i < n; i++) {
          const p = [A[j][i], A[j][i + 1], A[j + 1][i + 1], A[j + 1][i]];
          face(B.aneka, p, c, [0, 1, 0], p.map(u));
        }
      for (let i = 0; i < n; i++) {
        const p = [A[2][i], A[2][i + 1], [x, h * 1.05, z], [x, h * 1.05, z]];
        face(B.aneka, p, c, [0, 1, 0], p.map(u));
      }
    };
    for (const [x, z, r, h, c] of [
      [34.2, -8.8, 2.8, 0.9, '#f0e2d6'],
      [36.6, -6, 2, 0.9, '#ffffff'],
      [33.4, -5, 2.6, 0.7, '#ecdccf'],
      [35.4, -2.2, 2.4, 0.6, '#f4e8de'],
      [33, 0.4, 2.6, 0.8, '#eadacc'],
      [36.6, 0.8, 2.4, 0.7, '#f0e4da'],
      [39.6, 2.8, 2.6, 0.8, '#ecdfd4'],
      [35.6, 4, 2.4, 0.6, '#e4cdbd'],
      [41.6, 4.4, 2, 0.5, '#e8dcd2'],
    ])
      gk(x, z, r, h, C(c));
    for (let i = 0; i < 95; i++) {
      const t = rnd(),
        x = camp(32.6, 41, t * rnd()) + R(-1, 1),
        z = camp(-9.5, 5, rnd());
      boxA(
        rnd() < 0.5 ? 7 : 4,
        x,
        R(0, 0.35),
        z,
        R(0.2, 1.1),
        R(0.08, 0.35),
        R(0.2, 0.8),
        R(0, 3),
        C(rnd() < 0.5 ? '#f4efe8' : '#dcbfae', R(0.8, 1.05)),
        'b',
        0.8,
      );
    }
    for (let i = 0; i < 12; i++) {
      const z = R(-3, 3);
      beam(P, [R(33, 37), R(0.3, 0.9), z], [R(35, 42), R(0.1, 0.6), z + R(-3, 3)], 0.09, C('#cfc6ba'));
    }
  }
  // mobil parkir sederhana di pekarangan: badan + kabin + kaca + roda
  {
    const mobil = (x, z, r, c, l = 4.3, w = 1.72) => {
        const cs = Math.cos(r),
          sn = Math.sin(r),
          f = (a, y, e) => [x + a * cs + e * sn, y, z - a * sn + e * cs],
          ck = C('#1c2226'),
          W = w / 2,
          S = l / 2,
          prof = [
            [-S, 0.32],
            [-S, 0.82],
            [-S + 0.15, 0.95],
            [-S * 0.55, 1.02],
            [-S * 0.16, 1.5],
            [S * 0.52, 1.52],
            [S * 0.88, 1.02],
            [S, 0.9],
            [S, 0.32],
          ],
          kc = [0, 0, 0, 1, 0, 1, 0, 0];
        for (let i = 0; i < prof.length - 1; i++) {
          const [e0, y0] = prof[i],
            [e1, y1] = prof[i + 1],
            t0 = y0 > 1.1 ? 0.8 : 1,
            t1 = y1 > 1.1 ? 0.8 : 1;
          face(P, [f(-W * t0, y0, e0), f(W * t0, y0, e0), f(W * t1, y1, e1), f(-W * t1, y1, e1)], kc[i] ? ck : c, [
            ((e0 + e1) / 2) * sn,
            (y0 + y1) / 2 - 0.5,
            ((e0 + e1) / 2) * cs,
          ]);
        }
        for (const s of [-1, 1]) {
          face(P, [f(s * W, 0.3, -S), f(s * W, 0.3, S), f(s * W, 0.95, S), f(s * W, 0.95, -S)], c, [
            s * cs,
            0,
            -s * sn,
          ]);
          face(
            P,
            [
              f(s * W, 0.95, -S * 0.6),
              f(s * W, 0.95, S * 0.9),
              f(s * W * 0.8, 1.5, S * 0.5),
              f(s * W * 0.8, 1.5, -S * 0.18),
            ],
            ck,
            [s * cs, 0.3, -s * sn],
          );
          for (const e of [-S * 0.62, S * 0.6]) {
            const p = f(s * W, 0, e);
            cylX(p, r, 0.31, s);
          }
        }
      },
      cylX = (p, r, rr, s) => {
        const cs = Math.cos(r),
          sn = Math.sin(r),
          pt = Array.from({ length: 9 }, (_, i) => {
            const a = (i / 8) * 2 * PI,
              y = 0.31 + Math.sin(a) * rr,
              e = Math.cos(a) * rr;
            return [p[0] + e * sn + s * 0.02 * cs, y, p[2] + e * cs - s * 0.02 * sn];
          });
        for (let i = 0; i < 8; i += 2)
          face(
            P,
            [[p[0] + s * 0.02 * cs, 0.31, p[2] - s * 0.02 * sn], pt[i], pt[i + 1], pt[i + 2] || pt[0]],
            C('#15151a'),
            [s * cs, 0, -s * sn],
          );
      };
    const n0 = P.p?.length;
    mobil(51.4, -2.6, 0.3, C('#b9c0c4'));
    for (const s of [0]) {
      const c = C('#b4bcc0');
      box(P, 51.4, 0.95, -2.5, 1.5, 0.55, 2.6, 0.3, c, 'b');
    }
    if (!KENDARAAN) for (let i = n0; i < P.p.length; i++) P.p[i] = P.p[n0 + (i % 3)];
    // tumpukan bambu, papan pembatas, tembok rendah
    for (const [x, z, w, h, d, r] of [
      [54.6, -11.6, 3, 1.1, 6, 0.5],
      [56.4, -13.4, 2.4, 0.7, 4.6, 0.4],
    ])
      boxA(6, x, 0, z, w, h, d, r, W1, 'b', 0.7);
    tembok(
      [
        [50.4, -16.6],
        [52.1, -7.6],
        [53.5, -0.6],
      ],
      1.15,
      2.6,
      C('#c8c2b8'),
      C('#a8a298'),
      4,
      0,
    );
    for (const [a, b] of [
      [
        [37.9, -12.6],
        [39.9, -6],
      ],
      [
        [39.9, -6],
        [41.8, 0],
      ],
    ])
      beam(P, [a[0], 0.5, a[1]], [b[0], 0.5, b[1]], 0.08, C('#a48a6c'), 0.7);
  }

  // tiga gedung di timur laut dan motor di parkiran motor: lihat tempat/timur.js
  acak.seed = -559889081;

  // pos jaga segi enam: alas marun, dinding krem, tiang marun, kaca gelap berkusen putih, lisplang tinggi, atap putih kusam
  {
    const x = 1.2,
      z = 27.9,
      hex = (r, a0 = PI / 6) =>
        Array.from({ length: 7 }, (_, i) => [x + r * Math.cos(a0 + (i * PI) / 3), z + r * Math.sin(a0 + (i * PI) / 3)]),
      W6 = (r, a, b, c, o = {}) => wall(P, hex(r), a, b, { smooth: false, tv: GR, c, ...o }),
      cap = (r, y, c, up = 1) => poly(P, hex(r).slice(0, 6), y, c, up),
      kr = C('#b7a07c'),
      kr2 = C('#c3ae8b');
    W6(3.05, 0, 0.22, C('#7c1a26'));
    cap(3.05, 0.22, C('#93504c'));
    W6(1.92, 0.22, 1.22, kr, teduh(0.22, 1.22, 0.6, 0.25));
    W6(1.98, 1.18, 1.25, abu(1));
    cap(1.98, 1.25, abu(0.95));
    wall(B.pita, hex(1.82), 1.24, 2.42, { tu: 5.46, smooth: false, ...teduh(1.24, 2.42, 0.9, 0.2, 0.5, 0.4) });
    W6(1.92, 2.42, 3.14, kr2, teduh(2.42, 3.14, 1, 1, 0.55, 0.3));
    for (const p of hex(1.93).slice(0, 6)) box(P, p[0], 0.22, p[1], 0.19, 2.92, 0.19, 0, C('#8a1a28'), 'bt', 0.8);
    W6(2.32, 2.44, 2.5, abu(1.02));
    cap(2.32, 2.5, abu(1.0));
    cap(2.32, 2.44, C('#8d8a82', 0.7), -1); // tudung putih tipis di atas jendela
    W6(2.72, 3.14, 3.27, C('#c4baa2'));
    cap(2.72, 3.14, C('#8d897c', 0.7), -1);
    const a = hex(2.72),
      b = hex(1.0);
    for (let i = 0; i < 6; i++)
      face(
        P,
        [
          [a[i][0], 3.27, a[i][1]],
          [a[i + 1][0], 3.27, a[i + 1][1]],
          [b[i + 1][0], 3.52, b[i + 1][1]],
          [b[i][0], 3.52, b[i][1]],
        ],
        C('#c9c0aa', [1, 0.97, 1.02, 0.98, 1.01, 0.96][i]),
        [0, 1, 0],
      );
    W6(1.0, 3.5, 3.66, C('#b5ac96'));
    cap(1.0, 3.66, C('#cdc5b0'));
    {
      const h = hex(1.96),
        o = hex(2.34);
      for (const i of [2, 3, 4]) {
        const m = (p, q, t) => [camp(p[0], q[0], t), camp(p[1], q[1], t)],
          p0 = m(h[i], h[i + 1], 0.14),
          p1 = m(h[i], h[i + 1], 0.86),
          q0 = m(o[i], o[i + 1], 0.14),
          q1 = m(o[i], o[i + 1], 0.86);
        face(
          P,
          [
            [p0[0], 1.27, p0[1]],
            [p1[0], 1.27, p1[1]],
            [q1[0], 1.08, q1[1]],
            [q0[0], 1.08, q0[1]],
          ],
          abu(1.05),
          [0, 1, 0],
        );
        face(
          P,
          [
            [p0[0], 1.24, p0[1]],
            [p1[0], 1.24, p1[1]],
            [q1[0], 1.05, q1[1]],
            [q0[0], 1.05, q0[1]],
          ],
          abu(0.5),
          [0, -1, 0],
        );
      }
    } // papan lipat putih di bawah jendela
    {
      const p = hex(2.35),
        q = [(p[3][0] + p[4][0]) / 2, (p[3][1] + p[4][1]) / 2],
        r = PI / 3;
      box(P, q[0], 0.6, q[1], 1.3, 0.06, 0.34, r - (PI / 6) * 3, C('#6b4a34'));
      for (const e of [-0.5, 0.5])
        box(
          P,
          q[0] + e * Math.cos(r - PI / 2),
          0.22,
          q[1] - e * Math.sin(r - PI / 2),
          0.07,
          0.4,
          0.3,
          r - PI / 2,
          C('#5a3e2c'),
          'b',
        );
    }
  }
  // gedung rendah panjang: dinding krem bersekat tiang, sedikit jendela kisi, lisplang merah muda pudar, atap dak lapuk
  {
    const r = 0.04,
      x = -19.3,
      z = 35.6,
      cs = Math.cos(r),
      sn = Math.sin(r),
      f = (a, e) => [x + a * cs + e * sn, z - a * sn + e * cs],
      kr = C('#c6c0b0'),
      td = teduh(0, 3.75, 0.66, 0.6, 0.52, 0.45),
      k4 = (h, w) => [f(-w, -h), f(-w, h), f(w, h), f(w, -h), f(-w, -h)];
    wall(P, k4(3.7, 11.8), 0, 3.75, { smooth: false, inv: -1, tv: GR, c: kr, ...td });
    wall(P, k4(3.72, 11.82), 0, 0.34, { smooth: false, inv: -1, tv: GR, c: C('#80735c'), ...teduh(0, 0.34, 0.7, 0.2) });
    wall(P, k4(4.15, 12.25), 3.75, 4.02, { smooth: false, inv: -1, tv: GR, c: C('#a89f90') });
    {
      const o = k4(4.15, 12.25),
        i4 = k4(3.7, 11.8);
      for (let i = 0; i < 4; i++)
        face(
          P,
          [
            [o[i][0], 3.75, o[i][1]],
            [o[i + 1][0], 3.75, o[i + 1][1]],
            [i4[i + 1][0], 3.75, i4[i + 1][1]],
            [i4[i][0], 3.75, i4[i][1]],
          ],
          C('#6d5a50', 0.7),
          [0, -1, 0],
        );
    }
    for (let i = 0; i < 3; i++) {
      const p = f(-8.17 + i * 8.17, 0);
      boxA(5, p[0], 3.96, p[1], 8.17, 0.07, 8.3, r, C('#e9e8e2', R(0.96, 1.05)), 'b', 1);
    }
    for (let i = 0; i <= 9; i++)
      for (const e of [-1, 1]) {
        const p = f(-11.65 + i * 2.59, e * 3.76);
        box(
          P,
          p[0],
          0,
          p[1],
          0.26,
          3.75,
          0.12,
          r,
          kr.map(v => v * 1.06),
          'b',
          0.7,
        );
      }
    for (const [a, e] of [
      [-5.6, -1],
      [7.3, -1],
      [1.5, 1],
    ]) {
      const p = f(a, e * 3.84);
      box(P, p[0], 0, p[1], 0.09, 3.75, 0.09, r, C('#c9bb9d'), 'b', 0.8);
    }
    const jk = (a, e, w = 1.75, y = 2.1, h = 0.92) => {
      const p = f(a, e * 3.72);
      box(P, p[0], y - 0.07, p[1], w + 0.16, h + 0.14, 0.1, r, C('#c2b291'), 'b');
      box(P, p[0], y, p[1], w, h, 0.13, r, C('#3b3a36'), 'b');
      for (let j = 0; j < 7; j++) {
        const q = f(a, e * 3.8);
        box(P, q[0], y + 0.03 + (j * h) / 7, q[1], w - 0.06, 0.05, 0.06, r, C('#8d877a'), 'b');
      }
    };
    for (const [a, e] of [
      [3.3, -1],
      [-9.0, -1],
    ])
      jk(a, e);
    for (const [a, e] of [
      [6.2, 1],
      [-1.6, 1],
      [-6.8, 1],
    ])
      jk(a, e, 2.1, 2.86, 0.5);
    for (const [a, e] of [
      [-3.9, 1],
      [-11, 1],
    ]) {
      const p = f(a, e * 3.75);
      box(P, p[0], 0.06, p[1], 1.0, 2.1, 0.08, r, C('#5b4636'), 'b');
    }
    const w = f(-15.4, 0.4);
    shed(w[0], w[1], 6, 6, 2.9, 3.2, r, C('#b8a78a'), 2, C('#c4a496'));
    const e = f(14.7, 2.2);
    for (const a of [-2.2, 2.2])
      for (const b of [-2.4, 2.4]) box(P, e[0] + a, 0, e[1] + b, 0.1, 2.9, 0.1, 0, C('#c4c4c0'), 'bt');
    box(P, e[0], 2.9, e[1], 5.2, 0.14, 5.6, r, C('#eceded'));
  }
  shed(-35.4, 43.6, 18, 5.6, 2.7, 3, 0.04, C('#a08c78'), 2, C('#c08c7a'));
  {
    for (let i = 0; i < 5; i++) box(P, -59.6 + i * 1.95, 0.02, 26.4, 0.32, 0.42, 5.2, 0.05, C('#d8d5cd'), 'b');
    box(P, -55.8, 0.02, 23.9, 8.4, 0.5, 0.3, 0.05, C('#d8d5cd'), 'b');
    box(P, -55.8, 0.02, 28.9, 8.4, 0.5, 0.3, 0.05, C('#d8d5cd'), 'b');
    box(P, -55.8, 0.02, 26.4, 7.8, 0.05, 4.8, 0.05, C('#2c2b26'), 'b');
  }
  acak.seed = -2022960312;
  // gedung utilitas barat: lihat tempat/plaza.js
  acak.seed = -958688863;

  Object.assign(bersama, { shed, GUDANG });
}
