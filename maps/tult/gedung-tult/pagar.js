// Pagar jaring di tepi parkiran dan tembok panel di sekelilingnya.
// Cara pakai: bangunPagar(bersama), dipanggil berurutan oleh ../buildings.js.
// selatan = true memakai garis hasil ukur ulang di sisi selatan.

export function bangunPagar(bersama) {
  const { camp, selatan, PI, ambil, aW, norm, cross, vsub, quad, B, W1, box, P, R, C, boxA, cBeton } = bersama;

  // ================= PAGAR JARING, PEKARANGAN, BANGUNAN SEKITAR =================
  const jalur = (pts, st) => {
    const o = [pts[0]];
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i],
        b = pts[i + 1],
        n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / st));
      for (let k = 1; k <= n; k++) o.push([camp(a[0], b[0], k / n), camp(a[1], b[1], k / n)]);
    }
    return o;
  };
  const arahK = (p, i) => {
    const a = p[Math.max(0, i - 1)],
      b = p[Math.min(p.length - 1, i + 1)],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  };
  const X1 = (...p) => {
    const o = [];
    for (let i = 0; i < p.length; i += 2) o.push([p[i] / 32 - 22, p[i + 1] / 32 - 24]);
    return o;
  };
  const wr = (
      selatan
        ? [
            ...X1(1590, 325, 1530, 650),
            [24.45, 3.2],
            [23.35, 8.6],
            [22.7, 12.1],
            [21.9, 15.2],
            [21.35, 17.8],
            [20.65, 20.4],
            [19.9, 24],
            [19.3, 26.8],
            [18.62, 30.4],
            [17.9, 32.2],
            [16.7, 32.5],
            [16.16, 36.2],
            [15.59, 39.15],
            [15, 42.9],
            [14.5, 45.7],
            [13.4, 48.2],
          ]
        : [...X1(1590, 325, 1530, 650, 1480, 960, 1440, 1250, 1400, 1500, 1365, 1680, 1335, 1790), [21.4, 45]]
    ).map(p => [p[0] + 0.15, p[1]]),
    wb = [wr[0], [36.9, -14.5], [59.5, -19.3], [69.5, -21.8]];
  // jaring: lembar bergelombang, tepi atas melendut di antara tiang
  const jaring = (pts, h) => {
    const p = jalur(pts, 0.62),
      Z = [0, 0.5, 1],
      K = [];
    let s = 0;
    p.forEach((q, i) => {
      if (i) s += Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]);
      const t = arahK(p, i),
        n = [t[1], -t[0]],
        f = (s / 2.5) % 1,
        H = h - 0.07 * Math.sin(f * PI) + (ambil(aW, s / 41, 0.3) - 0.5) * 0.16,
        d = k => (ambil(aW, s / 9, 0.1 + k * 0.2) - 0.5) * 0.2 * (k === 1 ? 1.5 : 0.6) - 0.04;
      K.push({ s, v: Z.map((z, k) => [q[0] + n[0] * d(k), 0.03 + z * H, q[1] + n[1] * d(k)]), n });
    });
    for (let i = 0; i < K.length - 1; i++)
      for (let j = 0; j < 2; j++) {
        const a = K[i],
          b = K[i + 1],
          P4 = [a.v[j], b.v[j], b.v[j + 1], a.v[j + 1]],
          n = norm(cross(vsub(P4[1], P4[0]), vsub(P4[3], P4[0]))),
          sg = n[0] * a.n[0] + n[2] * a.n[1] < 0 ? -1 : 1,
          kk = j ? 1 : 0.75;
        quad(
          B.jaring,
          P4,
          n.map(v => v * sg),
          [
            [a.s / 6, Z[j]],
            [b.s / 6, Z[j]],
            [b.s / 6, Z[j + 1]],
            [a.s / 6, Z[j + 1]],
          ],
          [[kk, kk, kk], [kk, kk, kk], W1, W1],
        );
      }
    for (let q = 0, i = 0; i < p.length; i++)
      if (K[i].s >= q) {
        q += 2.5;
        const n = K[i].n;
        box(P, p[i][0] - n[0] * 0.1, 0, p[i][1] - n[1] * 0.1, 0.07, h + R(-0.02, 0.1), 0.07, 0, C('#4c4038'), 'b');
      }
  };
  jaring(wr, 2.25);
  jaring(wb, 2.25);
  // tembok panel beton: satu petak lembar aneka per bentang
  const tembok = (pts, h, bent, c = W1, cp = C('#d2ccbe'), sel = 3, hp = 0.16) => {
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i],
        b = pts[i + 1],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]),
        n = Math.max(1, Math.round(l / bent)),
        ry = Math.atan2(a[1] - b[1], b[0] - a[0]);
      for (let k = 0; k < n; k++) {
        const t = (k + 0.5) / n,
          q = R(0.9, 1.08),
          x = camp(a[0], b[0], t),
          z = camp(a[1], b[1], t);
        boxA(
          sel,
          x,
          0,
          z,
          l / n,
          h,
          0.09,
          ry,
          c.map(v => v * q),
          'b',
          0.6,
        );
        box(P, camp(a[0], b[0], k / n), 0, camp(a[1], b[1], k / n), 0.2, h + hp, 0.2, ry, cp, 'b', 0.7);
      }
    }
  };
  tembok(
    [
      [86, -1.6],
      [54.2, 6.4],
      [30.4, 12.4],
      [25.2, 14],
    ],
    2.35,
    4.2,
    C('#d4cdc6'),
    C('#c4c0b6'),
  );
  tembok(
    selatan
      ? [
          [13.4, 48.4],
          [12.9, 50.4],
          [12.5, 61.1],
          [11.28, 65.9],
          [8.92, 74.2],
          [6.11, 86.3],
          [3.4, 102.4],
          [0.4, 118],
          [-4, 140],
          [-10, 165],
        ]
      : [
          [21.4, 45],
          [25.5, 75],
          [30, 105],
          [34, 135],
          [38, 165],
        ],
    2.3,
    4,
    C('#d9cfc4'),
  );
  tembok(
    [
      [84, -127],
      [24.3, -115],
      [-10.9, -108.5],
      [-24, -106],
    ],
    1.95,
    3.6,
    C('#c9c2b8'),
    C('#b5b0a6'),
  );
  tembok(
    [
      [24.3, -115],
      [22.1, -147],
      [19.5, -190],
      [14.6, -224],
      [7, -286],
    ],
    1.95,
    4.2,
    C('#c4beb4'),
    C('#b0aba2'),
  );
  tembok(
    [
      [8, -284],
      [-60, -282],
      [-104, -276],
    ],
    1.1,
    6,
    C('#a8a296'),
    C('#9a958a'),
  );
  {
    const p = wb.map(q => [q[0] + 0.1, q[1] + 0.42]);
    tembok(p, 1.75, 3.1, C('#c0a89c'), C('#dcdad4'), 2, 0.55);
  } // sisi pekarangan: seng cokelat bertiang putih
  box(P, -14.4, 0, 31.2, 17, 0.5, 0.2, -0.01, cBeton, 'b');

  Object.assign(bersama, { tembok });
}
