// Menara TULT: dinding lengkung, sirip, mahkota, atap, dan alat pendingin.
// Cara pakai: bangunMenara(bersama), dipanggil berurutan oleh ../buildings.js.
// Letak dan ukurannya dari hitungan kamera, jangan digeser. Fungsi busurnya (arc, muka, birai) dipakai juga oleh podium.js.

export function bangunMenara(bersama) {
  const {
    PI,
    C,
    P,
    quad,
    GR,
    B,
    wall,
    W1,
    teduh,
    RB,
    klem,
    camp,
    box,
    ringkas,
    cyl,
    cMerah,
    poly,
    sA,
    R,
    norm,
    face,
    beam,
  } = bersama;

  // ================= MENARA (letak dan ukuran dari hitungan kamera, jangan digeser) =================
  const O = [53.9, -67.4],
    ax = [0.9965, -0.083],
    az = [0.083, 0.9965],
    W = (x, z) => [O[0] + x * ax[0] + z * az[0], O[1] + x * ax[1] + z * az[1]],
    RY = Math.atan2(0.083, 0.9965);
  const KEY = [
    [0, 28.9],
    [40, 32.8],
    [68, 35.5],
    [80, 36],
    [90, 36.2],
    [100, 35.8],
    [110, 34.9],
    [123, 33.4],
    [133, 32.5],
    [143, 32],
    [152, 31.6],
    [165, 31],
    [180, 30.7],
  ];
  const r0 = t => {
    t = Math.abs(((((t + 180) % 360) + 360) % 360) - 180);
    let i = 1;
    while (KEY[i][0] < t) i++;
    const a = KEY[i - 1],
      b = KEY[i],
      s = (t - a[0]) / (b[0] - a[0]),
      h = s * s * (3 - 2 * s);
    return a[1] + (b[1] - a[1]) * (s * 0.6 + h * 0.4);
  };
  const jr = (o, t) => (typeof o === 'function' ? o(t) : o),
    geser = (o, d) => (typeof o === 'function' ? t => o(t) + d : o + d);
  const pol = (t, o = 0) => {
    const r = r0(t) + jr(o, t),
      a = (t * PI) / 180;
    return W(r * Math.cos(a), r * Math.sin(a));
  };
  const arc = (a, b, o = 0, st = 3) => {
    const n = Math.max(1, Math.round(Math.abs(b - a) / st));
    return Array.from({ length: n + 1 }, (_, i) => pol(a + ((b - a) * i) / n, o));
  };
  const FL = 4.225,
    Y0 = 16.5,
    YK = Y0 + 16 * FL,
    YA = 86.7,
    Y2 = 69.3,
    A1 = 127.2;
  const s1 = [-20, 26.4],
    s3 = [-10, 31],
    si = [-1.8, 19.8],
    t5 = [3.6, 22.1],
    t6 = [10, 32],
    wt = { tu: 10.4, tv: 2 * FL, ref: Y0 },
    KA = A1,
    KB = 360 - A1;
  const cBawah = C('#a9a9a7'),
    cTeras = C('#a3947c'),
    abu = (k, h = '#d6d7d8') => C(h, k);
  // cincin mendatar antara dua offset
  const ringFlat = (a, b, o0, o1, y, c, up = 1, st = 3, c2 = c, q0 = P) => {
    const A = arc(a, b, o0, st),
      D = arc(a, b, o1, st);
    for (let i = 0; i < A.length - 1; i++) {
      const q = [
        [A[i][0], y, A[i][1]],
        [A[i + 1][0], y, A[i + 1][1]],
        [D[i + 1][0], y, D[i + 1][1]],
        [D[i][0], y, D[i][1]],
      ];
      quad(
        q0,
        q,
        [0, up, 0],
        q.map(v => [v[0] / GR, v[2] / GR]),
        [c, c, c2, c2],
      );
    }
  };
  // seperti ringFlat, tetapi berubin (sambungan melintang tiap panel) memakai baris bersih tekstur gelang
  const ringUbin = (a, b, o0, o1, y, c, { st = 2, tu = 9.1, up = 1, c2 = c } = {}) => {
    const A = arc(a, b, o0, st),
      D = arc(a, b, o1, st);
    let s = 0;
    for (let i = 0; i < A.length - 1; i++) {
      const L = Math.hypot(D[i + 1][0] - D[i][0], D[i + 1][1] - D[i][1]),
        u = s / tu,
        v = (s + L) / tu;
      quad(
        B.gelang,
        [
          [A[i][0], y, A[i][1]],
          [A[i + 1][0], y, A[i + 1][1]],
          [D[i + 1][0], y, D[i + 1][1]],
          [D[i][0], y, D[i][1]],
        ],
        [0, up, 0],
        [
          [u, 0.6],
          [v, 0.6],
          [v, 0.72],
          [u, 0.72],
        ],
        [c, c, c2, c2],
      );
      s += L;
    }
  };
  // birai: ubin menonjol di kaki gelang, muka tegak tipis, bawahnya gelap
  const birai = (a, b, o0, o1, y0, y1, st = 2, tu = 9.1) => {
    ringUbin(a, b, o0, o1, y1, abu(1.0), { st, tu, c2: abu(1.08) });
    wall(P, arc(a, b, o1, st), y0, y1, { tv: GR, c: abu(0.98) });
  };
  const muka = (a, b, o, y0, y1, baris, { tu = 9.1, st = 2, kb = 0.86, c = W1 } = {}) =>
    wall(B.gelang, arc(a, b, o, st), y0, y1, { tu, ...baris, c, ...teduh(y0, y1, kb, 0.3) });
  const wg = { tu: 9.1, ...RB };
  // kaca utama
  wall(B.kaca, arc(KA, KB, 0, 2), Y0, YK, {
    tu: 16 * 0.96,
    tv: 2 * FL,
    ref: Y0,
    ...teduh(Y0, YK, 0.85, 0.5, 0.35, 0.8),
  });
  // mahkota kaca: gelang ganda di puncak
  ringFlat(KA, KB, -0.05, 0.22, YK - 0.05, cBawah, -1);
  wall(B.gelang, arc(KA, KB, 0.22, 2.5), YK - 0.05, YK + 1.55, wg);
  ringFlat(KA, KB, -0.9, 0.22, YK + 1.55, C('#b3b0a8'));
  wall(B.gelang, arc(KA, KB, -0.9, 2.5), YK + 1.5, YA, { ...wg, ...teduh(YK + 1.5, YA, 0.6, 0.4) });
  ringFlat(KA, KB, -1.3, -0.9, YA, abu(0.95));
  wall(P, arc(KA, KB, -1.3, 4), YK + 1.2, YA, { inv: -1, tv: GR, c: abu(0.8), ...teduh(YK + 1.2, YA, 0.5, 0.6) });
  // gelang putih di kaki kaca + birai berubin, lalu pita jendela gelap (tinggi dan jarak: hitungan bersama tiga rekaman)
  muka(KA, KB, 0.43, 14.64, Y0 + 0.02, RB, { tu: 7.84 });
  ringUbin(KA, KB, -0.02, 0.43, Y0 + 0.02, abu(0.86), { tu: 7.84 });
  birai(KA, KB, 0.43, 0.82, 14.48, 14.64, 2, 7.84);
  ringFlat(
    KA,
    KB,
    -0.02,
    0.82,
    14.48,
    cBawah.map(v => v * 0.32),
    -1,
    2,
    cBawah.map(v => v * 0.75),
  );
  wall(B.pita, arc(KA, KB, 0, 2), 11.68, 14.48, { tu: 6, ...teduh(11.68, 14.48, 0.85, 0.4, 0.4, 0.6) });
  wall(P, arc(KA, KB, 0.07, 2), 11.55, 11.7, { tv: GR, c: abu(1.06) });
  ringFlat(KA, KB, 0, 0.07, 11.7, abu(1.08), 1, 2);
  // tembok samping beserta mahkota: kedua sisi dicerminkan
  // lingkar sisi timur dan barat: tembok teras mundur, pagar atap melengkung lebih ke dalam (hasil ukur)
  const lk = K => t => {
      t = Math.abs(((((t + 180) % 360) + 360) % 360) - 180);
      let i = 1;
      while (i < K.length - 1 && K[i][0] < t) i++;
      const a = K[i - 1],
        b = K[i],
        f = klem((t - a[0]) / (b[0] - a[0]));
      return camp(a[1], b[1], f * f * (3 - 2 * f) * 0.5 + f * 0.5);
    },
    oU = lk([
      [0, -1.1],
      [70, -1.2],
      [90, -1.3],
      [98, -1.2],
      [112, -0.62],
      [127, -0.1],
    ]),
    oW = lk([
      [0, -1.8],
      [70, -1.8],
      [96, -1.9],
      [105, -1.8],
      [113, -1.35],
      [122, -1.0],
      [127, -0.9],
    ]);
  const lp = (a, m) => W(a[0], a[1] * m),
    back = [si, [-4.6, 15.8], [-7.6, 11.4], [-9.4, 6]],
    CR = [0, -1.2],
    cr = 10.4;
  for (const m of [1, -1]) {
    const F = (p, y0, y1, o = {}) =>
      wall(
        B.putih,
        p.map(q => lp(q, m)),
        y0,
        y1,
        { ...wt, smooth: false, inv: -m, ...o },
      );
    F([s1, s3, si], 11.5, YA, { u0: 1.1, ...teduh(15.7, YA, 0.72, 1.6) });
    F(back, Y2, YA, { smooth: true, ...teduh(Y2, YA, 0.6, 2) });
    wall(
      B.pita,
      back.map(q => lp(q, m)),
      15.6,
      Y2,
      { tu: 6.6, tv: FL, ref: Y0 - 1, inv: -m, c: [0.62, 0.62, 0.62] },
    );
    // sirip tegak di tepi kaca: tumpukan panel putih selebar 1 m
    {
      const c = pol(m * (KA + 0.1), 0.25),
        r = -m * 0.35 + RY,
        cs = Math.cos(r),
        sn = Math.sin(r),
        f = (a, e) => [c[0] + a * cs + e * sn, c[1] - a * sn + e * cs];
      wall(B.putih, [f(-0.5, -0.4), f(-0.5, 0.4), f(0.5, 0.4), f(0.5, -0.4), f(-0.5, -0.4)], 11.5, YA - 0.4, {
        ...wt,
        tu: 7.6,
        smooth: false,
        inv: -1,
        u0: 0.1,
      });
      const t = [f(-0.5, -0.4), f(-0.5, 0.4), f(0.5, 0.4), f(0.5, -0.4)];
      quad(
        P,
        t.map(p => [p[0], YA - 0.4, p[1]]),
        [0, 1, 0],
        t.map(p => [p[0] / GR, p[1] / GR]),
        abu(0.9),
      );
    }
    // jendela kecil: tiga pasang kaca, pelipit merah tipis di atas dan kanan, lubang angin kecil di atasnya
    const A = lp(s1, m),
      Bq = lp(s3, m),
      L = Math.hypot(Bq[0] - A[0], Bq[1] - A[1]),
      t = [(Bq[0] - A[0]) / L, (Bq[1] - A[1]) / L],
      n = [t[1] * -m, -t[0] * -m];
    const gugus = (y, s0, base = A, tt = t, nn = n, w = 1.45, lubang = 1) => {
      const at = (s, o) => [base[0] + tt[0] * s + nn[0] * o, base[1] + tt[1] * s + nn[1] * o],
        ry = Math.atan2(-tt[1], tt[0]),
        kt = (s, o, y, w, h, d, c, sk = '') => {
          const p = at(s, o);
          box(P, p[0], y, p[1], w, h, d, ry, c, sk);
        };
      for (let k = 0; k < 3; k++) {
        const c = s0 + k * (w + 0.32) + w / 2;
        kt(c, 0.015, y - 0.72, w + 0.1, 0.72, 0.05, abu(1.02), 'bt');
        kt(c, 0.03, y - 0.66, w, 0.6, 0.05, C('#262b2e'), 'bt');
        kt(c, 0.05, y - 0.66, 0.07, 0.6, 0.05, C('#d6d7d6'), 'bt');
        kt(c, 0.07, y - 0.76, w + 0.16, 0.07, 0.15, abu(1.02));
        if (k) kt(s0 + k * (w + 0.32) - 0.16, 0.05, y - 0.7, 0.24, 0.68, 0.1, abu(1), 'bt');
      }
      const l = 3 * w + 0.95,
        cm = ringkas ? C('#7d1a30') : [0.34, 0.02, 0.036];
      kt(s0 + l / 2 - 0.1, 0.15, y - 0.02, l + 0.24, 0.3, 0.3, cm);
      kt(s0 + l / 2 - 0.1, 0.11, y - 0.07, l + 0.1, 0.05, 0.2, C('#3c0c15'));
      kt(s0 + l, 0.15, y - 0.8, 0.28, 0.82, 0.3, cm);
      if (lubang) kt(s0 + l * 0.55, 0.03, y + 0.62, 0.26, 0.26, 0.05, C('#54585c'), 'b');
    };
    for (let k = 0; k < 16; k++) gugus(20.4 + k * FL, 0.75);
    {
      const a = pol(m * 126.2, oW),
        b = pol(m * 116, oW),
        l = Math.hypot(b[0] - a[0], b[1] - a[1]),
        u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
      gugus(14.62, 0.25, a, u, [u[1] * -m, u[0] * m], 1.36, 1);
    }
    {
      const a = pol(m * 125.6, -0.05),
        b = pol(m * 116, -0.05),
        l = Math.hypot(b[0] - a[0], b[1] - a[1]),
        u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
      if (m > 0) gugus(3.85, 0.35, a, u, [-u[1], u[0]], 1.36, 1);
    }
    // menara kedua
    F([t5, t6], 15.6, Y2, teduh(15.6, Y2, 0.7, 1.6));
    const ar2 = [t6, [14.5, 29.2], [18.5, 25], [22, 20], [24.6, 14.5], [26.2, 8.5], [26.8, 3], [26.9, 0]];
    F(ar2, 11.5, Y2 - 0.5, { smooth: true });
    F([t5, [6.4, 17], [9.4, 12], [10.4, 7]], Y2 - 1.2, Y2, { inv: m });
    wall(
      B.pita,
      [t5, [6.4, 17], [9.4, 12], [10.4, 7]].map(q => lp(q, m)),
      15.6,
      Y2 - 1.2,
      { tu: 6.6, tv: FL, ref: Y0 - 1, inv: m, c: [0.5, 0.5, 0.5] },
    );
    // celah tengah: lantai mundur, pagar putih, tiang merah
    const c0 = lp([-4.4, 16.4], m),
      c1 = lp([7, 16.4], m);
    wall(B.pita, [c0, c1].slice()[m > 0 ? 'reverse' : 'slice'](), 15.6, Y2 - 0.6, {
      tu: 6.6,
      tv: FL,
      ref: Y0 - 1,
      smooth: false,
      c: [0.42, 0.42, 0.42],
    });
    const a = lp([-2.4, 20], m),
      b = lp([3.7, 21.8], m),
      mid = lp([0.6, 20.2], m),
      l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      ry = Math.atan2(-(b[1] - a[1]), b[0] - a[0]),
      cx = (a[0] + b[0]) / 2,
      cz = (a[1] + b[1]) / 2,
      dk = lp([1, 18.6], m);
    for (let k = 1; k < 13; k++) {
      const y = Y0 - 1 + k * FL;
      if (y > Y2 - 1) break;
      box(P, dk[0], y - 0.3, dk[1], 6.6, 0.3, 4.4, RY, C('#8b8b88'));
      box(P, cx, y, cz, l, 0.32, 0.16, ry, abu(0.96));
      box(P, cx, y + 0.92, cz, l, 0.2, 0.18, ry, abu(1));
      box(P, cx, y + 0.56, cz, l, 0.1, 0.1, ry, abu(1), 'b');
      for (let j = 0; j < 5; j++) {
        const s = (j + 0.5) / 5;
        box(P, a[0] + (b[0] - a[0]) * s, y + 0.3, a[1] + (b[1] - a[1]) * s, 0.14, 0.65, 0.14, ry, abu(0.96), 'bt');
      }
    }
    if (m < 0) cyl(P, mid[0], 15.6, Y2 - 0.5, mid[1], 0.8, cMerah, 14, false);
    box(P, cx, Y2 - 1.2, cz, l + 1, 1.7, 0.5, ry, abu(1));
  }
  // atap utama, atap kedua, teras
  poly(
    P,
    [
      ...arc(KA, KB, -1, 5),
      lp(s3, -1),
      lp(si, -1),
      ...back.slice(1).map(p => lp(p, -1)),
      ...back
        .slice(1)
        .reverse()
        .map(p => lp(p, 1)),
      lp(si, 1),
      lp(s3, 1),
    ],
    YA - 1.15,
    C('#83766a'),
  );
  {
    const h = [
      t6,
      [20, 26.5],
      ...[48, 40, 32, 24, 16, 8].map(t => {
        const r = r0(t) - 0.9,
          a = (t * PI) / 180;
        return [r * Math.cos(a), r * Math.sin(a)];
      }),
    ];
    poly(
      P,
      [[5, 19.6], t5, ...h, ...h.map(p => [p[0], -p[1]]).reverse(), [t5[0], -t5[1]], [5, -19.6], [5, -7], [5, 7]].map(
        p => W(...p),
      ),
      Y2 - 1.1,
      C('#857a6e'),
    );
    const pr = [t5, ...h, [28, 0], ...h.map(p => [p[0], -p[1]]).reverse(), [t5[0], -t5[1]]];
    for (let i = 0; i < pr.length - 1; i++) {
      const a = W(...pr[i]),
        b = W(...pr[i + 1]),
        l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      box(
        P,
        (a[0] + b[0]) / 2,
        Y2 - 1,
        (a[1] + b[1]) / 2,
        l,
        1.08,
        0.3,
        Math.atan2(a[1] - b[1], b[0] - a[0]),
        abu(0.92),
        'b',
      );
    }
    const pq = [s1, s3, si, ...back.slice(1)];
    for (const m of [1, -1])
      for (let i = 0; i < pq.length - 1; i++) {
        const a = lp(pq[i], m),
          b = lp(pq[i + 1], m),
          l = Math.hypot(b[0] - a[0], b[1] - a[1]);
        box(
          P,
          (a[0] + b[0]) / 2,
          YA - 1,
          (a[1] + b[1]) / 2,
          l,
          1.05,
          0.3,
          Math.atan2(a[1] - b[1], b[0] - a[0]),
          abu(0.92),
          'b',
        );
      }
  }
  {
    // lantai atap podium: dak semen kecokelatan bernoda, lembar aneka 5 dipasang per petak
    const tp = t => {
        t = Math.abs(((((t + 180) % 360) + 360) % 360) - 180);
        return t < KA ? oU(t) - 0.3 : -0.9;
      },
      u = sA(5),
      n = 40,
      rr = [0, 0.42, 0.72, 1],
      lt = (t, f) => {
        const p = pol(t, tp);
        return [O[0] + (p[0] - O[0]) * f, 15.65, O[1] + (p[1] - O[1]) * f];
      };
    for (let i = 0; i < n; i++)
      for (let j = 1; j < rr.length; j++) {
        const a = i * 9,
          b = a + 9,
          k = R(0.92, 1.06),
          c = C('#ffffff', 1).map((v, q) => v * k * [1.1, 0.98, 0.8][q]),
          e = j === 3 ? c.map(v => v * 0.72) : c,
          m = i & 1;
        quad(
          B.aneka,
          [lt(a, rr[j - 1]), lt(b, rr[j - 1]), lt(b, rr[j]), lt(a, rr[j])],
          [0, 1, 0],
          m ? [u(0, 0), u(1, 0), u(1, 1), u(0, 1)] : [u(1, 1), u(0, 1), u(0, 0), u(1, 0)],
          [c, c, e, e],
        );
      }
  }
  // mahkota silinder miring: panel putih di luar, papan berkarat di dalam
  {
    const c = W(...CR),
      n = 44,
      rim = x => 97.1 + 0.47 * (x - c[0]),
      pt = r =>
        Array.from({ length: n + 1 }, (_, i) => [
          c[0] + r * Math.cos((i / n) * 2 * PI),
          c[1] + r * Math.sin((i / n) * 2 * PI),
        ]),
      o = pt(cr),
      q = pt(cr - 0.55);
    wall(B.putih, o, Y2 - 2, x => rim(x), { ...wt, ref: 70, ys: [YA - 1, YA + 1], k: y => (y < YA - 0.5 ? 0.7 : 1) });
    for (let i = 0; i < n; i++) {
      const k = [0.62, 0.5, 0.74, 0.56, 0.42][(i * 7) % 5],
        cw = i % 3 ? C('#7d6550', k * 1.5) : C('#6a3a28', k * 1.5),
        A = q[i],
        D = q[i + 1];
      const top = x => rim(c[0] + ((x - c[0]) * cr) / (cr - 0.55));
      quad(
        P,
        [
          [A[0], YA - 1, A[1]],
          [D[0], YA - 1, D[1]],
          [D[0], top(D[0]), D[1]],
          [A[0], top(A[0]), A[1]],
        ],
        norm([c[0] - (A[0] + D[0]) / 2, 0, c[1] - (A[1] + D[1]) / 2]),
        [
          [i, 0],
          [i + 0.3, 0],
          [i + 0.3, 2],
          [i, 2],
        ],
        [cw.map(v => v * 0.5), cw.map(v => v * 0.5), cw, cw],
      );
    }
    for (let i = 0; i < n; i++) {
      const A = o[i],
        D = o[i + 1],
        E = q[i + 1],
        F = q[i];
      face(
        P,
        [
          [A[0], rim(A[0]), A[1]],
          [D[0], rim(D[0]), D[1]],
          [E[0], rim(D[0]), E[1]],
          [F[0], rim(A[0]), F[1]],
        ],
        abu(0.95),
        [0, 1, 0],
      );
      const a0 = ((i + 0.5) / n) * 2 * PI;
      if (Math.cos(a0) > -0.9)
        box(
          P,
          c[0] + Math.cos(a0) * (cr + 0.3),
          90.6,
          c[1] + Math.sin(a0) * (cr + 0.3),
          0.5,
          0.12,
          1.52,
          -a0,
          C('#55534e'),
        );
    }
    cyl(P, c[0], YA - 2, YA - 0.8, c[1], cr - 0.5, C('#5a4b3e'), 24);
  }
  // peralatan atap
  {
    const ac = (x, z, y, r, n) => {
      for (let i = 0; i < n; i++) {
        const p = W(x + Math.sin(r) * i * 1.75, z + Math.cos(r) * i * 1.75);
        box(P, p[0], y, p[1], 1.0, 1.75, 1.55, r + RY, C('#cfcfca', R(0.85, 1.05)), 'b', 0.6);
        box(P, p[0], y + 0.25, p[1], 1.04, 1.1, 1.0, r + RY, C('#3a3c3d'), 'b');
      }
    };
    ac(-15, 15, YA - 1.1, 0.15, 8);
    ac(-13, 15, YA - 1.1, 0.15, 8);
    for (let i = 0; i < 3; i++) ac(-25 + i * 2.2, -3, YA - 1.1, 0, 4);
    ac(-21, -20, YA - 1.1, -0.3, 5);
    for (let i = 0; i < 4; i++) ac(12 + i * 2.6, 6, Y2 - 1, 0, 7);
    const tk = (x, z, y) => {
      const p = W(x, z);
      box(P, p[0], y, p[1], 2.3, 2.3, 2.3, RY, C('#3f87a4'), 'b');
    };
    tk(-9, 23, YA - 1.1);
    tk(-22, -9, YA - 1.1);
    tk(12, 21, Y2 - 1);
    const r1 = W(-24, -11),
      r2 = W(14, 22);
    box(P, r1[0], YA - 1.1, r1[1], 4, 4, 4, RY, C('#b9b6ae'));
    box(P, r2[0], Y2 - 1, r2[1], 4.2, 3.6, 3.6, RY, C('#cbc9c2'));
    const cn = W(-24, 6);
    box(P, cn[0], YA - 1, cn[1], 1.6, 1.8, 1.6, 0.4, C('#4d4b48'));
    beam(P, [cn[0] - 1.6, YA + 0.7, cn[1] + 0.9], [cn[0] + 2.6, YA + 2.3, cn[1] - 1.4], 0.34, C('#4d4b48'));
    beam(P, [cn[0] + 2.6, YA + 2.3, cn[1] - 1.4], [cn[0] + 4.2, YA + 1.7, cn[1] - 2.2], 0.2, C('#4d4b48'));
    const an = W(-3, 6);
    cyl(P, an[0], YA - 1, YA + 13, an[1], 0.06, C('#777777'), 5, false);
  }

  Object.assign(bersama, {
    Y0,
    FL,
    arc,
    ringFlat,
    cBawah,
    wg,
    ringUbin,
    abu,
    muka,
    birai,
    t6,
    lp,
    wt,
    Y2,
    pol,
    RY,
    W,
    CR,
    cr,
    O,
    KA,
    oW,
    geser,
    oU,
    KB,
    YA,
  });
}
