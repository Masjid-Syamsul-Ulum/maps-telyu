// Papan berdiri bertiang hitam dengan dua pelat pudar, batu pemberatnya, dan pita kuning hitam di antaranya.
export function papanBerdiri(bekal) {
  const { dalam, letak, R, titik, balok, CAT, lempeng, badan, pipa, pita, sin, cos } = bekal;
  // ---------- papan berdiri: tiang hitam, dua pelat abu putih, kaki H dengan pemberat beton, pita kuning di antaranya
  const batu = (x, y, z, w, h, d, r, c = [0.5, 0.485, 0.45]) =>
    dalam(letak(x, y, z, r, R(-0.06, 0.06), R(-0.06, 0.06)), () => {
      const J = () => R(-0.1, 0.1),
        P = [-1, 1].flatMap(a =>
          [0, 1].flatMap(b =>
            [-1, 1].map(e => [((a + J()) * w) / 2, (b + (b ? J() * 0.7 : 0)) * h, ((e + J()) * d) / 2]),
          ),
        ),
        q = { uv: 'beton', g: 0.95, c: c.map(v => v * R(0.9, 1.08)) };
      for (const f of [
        [0, 1, 3, 2],
        [4, 6, 7, 5],
        [2, 3, 7, 6],
        [1, 5, 7, 3],
        [0, 2, 6, 4],
      ]) {
        const [A, B, C] = f.map(k => P[k]),
          e1 = B.map((v, k) => v - A[k]),
          e2 = C.map((v, k) => v - A[k]);
        let n = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
        const l = Math.hypot(...n) || 1,
          m = f.reduce((t, k) => t.map((v, i) => v + P[k][i] / 4), [0, -h / 2, 0]),
          t = n[0] * m[0] + n[1] * m[1] + n[2] * m[2] < 0 ? -1 : 1;
        n = n.map(v => (v / l) * t);
        const e = f.map((k, i) =>
          titik(
            P[k],
            n,
            [
              [0.02, 0.02],
              [0.6, 0.02],
              [0.6, 0.5],
              [0.02, 0.5],
            ][i],
            q.c,
            q,
          ),
        );
        t > 0 ? bekal.o.i.push(e[0], e[1], e[2], e[0], e[2], e[3]) : bekal.o.i.push(e[0], e[2], e[1], e[0], e[3], e[2]);
      }
    });
  const papan = (x, z, ry, lilit) =>
    dalam(letak(x, 0, z, ry), () => {
      balok(0, 0.98, 0, 0.045, 1.82, 0.045, CAT);
      for (const s of [-1, 1]) {
        balok(s * 0.17, 0.085, 0, 0.05, 0.045, 0.52, CAT);
        for (const e of [-1, 1]) balok(s * 0.17, 0.034, e * 0.235, 0.055, 0.068, 0.05, CAT);
        dalam(letak(s * 0.147, 1.36, 0), () => {
          lempeng(0.244, 0.94, { uv: 'pelat', g: 0.7 }, 0.008);
          lempeng(0.244, 0.94, { uv: 'pelat', g: 0.7 }, -0.008, -1);
        });
        balok(s * 0.281, 1.36, 0, 0.026, 0.98, 0.03, CAT);
      }
      for (const y of [0.875, 1.845]) balok(0, y, 0, 0.588, 0.026, 0.03, CAT);
      balok(0, 0.085, 0, 0.36, 0.045, 0.05, CAT);
      if (lilit) {
        batu(0.0, 0.105, 0.0, 0.42, 0.19, 0.31, 0.06, [0.44, 0.46, 0.41]);
        dalam(letak(0.03, 0.36, 0.01, 0.3, 0.05), () =>
          badan(
            [
              [-0.15, 0, 0.12, 0.07],
              [-0.125, 0.004, 0.19, 0.125],
              [-0.03, 0.008, 0.225, 0.15],
              [0.08, 0.004, 0.215, 0.14],
              [0.135, -0.002, 0.15, 0.095],
              [0.155, -0.004, 0.08, 0.05],
            ],
            9,
            { c: [0.62, 0.57, 0.47], g: 0.95, uv: 'beton', e: 2.5 },
          ),
        );
      } else {
        batu(-0.11, 0.105, 0.05, 0.21, 0.145, 0.24, 0.25, [0.36, 0.32, 0.28]);
        batu(0.12, 0.105, -0.03, 0.22, 0.125, 0.24, -0.3);
        batu(0.02, 0.24, 0.04, 0.25, 0.135, 0.2, 0.5, [0.58, 0.56, 0.51]);
      }
      // tali pita yang diikat di tiang: gulungan, simpul, dan ujung yang menjuntai
      const K = { uv: 'pita', c: [1, 1, 1], g: 0.5 },
        tali = (p, r = 0.0075) =>
          pipa(p, r, 4, { c: [0.6, 0.44, 0.035], g: 0.55, pipih: 0.45, w2: i => (i % 2 ? [0.05, 0.046, 0.03] : null) });
      for (let i = 0; i < 3; i++) {
        const y = 0.775 + i * 0.022,
          e = R(-0.01, 0.01);
        pipa(
          [
            [0.03, y, 0.03],
            [-0.03, y + e, 0.031],
            [-0.031, y - e, -0.03],
            [0.031, y + e, -0.031],
          ],
          0.0125,
          4,
          { ulang: true, c: [0.66, 0.5, 0.04], g: 0.55 },
        );
      }
      tali(
        [
          [0.0, 0.8, 0.036],
          [0.045, 0.815, 0.06],
          [0.085, 0.835, 0.055],
          [0.06, 0.8, 0.052],
          [0.01, 0.79, 0.04],
        ],
        0.01,
      );
      tali([
        [0.01, 0.79, 0.036],
        [0.045, 0.74, 0.05],
        [0.052, 0.66, 0.046],
        [0.04, 0.59, 0.045],
        [0.048, 0.55, 0.044],
      ]);
      tali([
        [-0.01, 0.79, 0.036],
        [-0.045, 0.755, 0.05],
        [-0.04, 0.7, 0.047],
        [-0.055, 0.665, 0.045],
      ]);
      if (lilit) {
        tali(
          [
            [-0.028, 1.71, 0.03],
            [-0.075, 1.74, 0.03],
            [-0.085, 1.7, 0.03],
            [-0.05, 1.665, 0.032],
            [-0.03, 1.69, 0.034],
          ],
          0.012,
        );
        tali([
          [-0.075, 1.68, 0.024],
          [-0.085, 1.62, 0.022],
          [-0.055, 1.55, 0.024],
          [-0.045, 1.45, 0.024],
          [-0.04, 1.36, 0.026],
        ]);
        tali([
          [0.03, 1.66, 0.03],
          [0.052, 1.6, 0.026],
          [0.07, 1.5, 0.022],
          [0.066, 1.38, 0.022],
          [0.075, 1.26, 0.022],
        ]);
      }
    });
  const DIRI = [
    [7.85, 12.75, 2.45, 1],
    [2.25, 13.3, 2.9],
    [12.8, -52.5, -0.25],
  ];
  DIRI.forEach(q => papan(...q));
  // pita kuning hitam terentang hampir lurus di antara dua papan, terpuntir pelan
  if (pita) {
    const A = DIRI[0],
      B = DIRI[1],
      P = [],
      n = 30;
    for (let i = 0; i <= n; i++) {
      const t = i / n,
        x = A[0] + (B[0] - A[0]) * t,
        z = A[1] + (B[1] - A[1]) * t,
        y = 0.8 - 0.11 * 4 * t * (1 - t),
        w = t * 15 + 0.6 * sin(t * 9);
      P.push([
        [x, y + cos(w) * 0.017, z + sin(w) * 0.017],
        [x, y - cos(w) * 0.017, z - sin(w) * 0.017],
      ]);
    }
    for (let i = 0; i < n; i++) {
      const e = [P[i][0], P[i][1], P[i + 1][1], P[i + 1][0]].map((p, k) =>
        titik(p, [0, 0.6, -0.8], [k < 2 ? 0 : 0.92, k === 0 || k === 3 ? 0 : 1], [1, 1, 1], { uv: 'pita', g: 0.5 }),
      );
      bekal.o.i.push(e[0], e[1], e[2], e[0], e[2], e[3]);
    }
  }

  return { DIRI };
}
