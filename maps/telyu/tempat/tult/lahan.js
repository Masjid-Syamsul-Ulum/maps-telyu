// Bidang lahan dekat, kanstin, dan halaman asrama.
// Cara pakai: bangunLahan(bersama), dipanggil berurutan oleh ../buildings.js.
// Warnanya dari lahan-tekstur.js.
import { bangunanLingkar } from '../lingkar.js';
import { bangunanAsrama } from '../asrama/index.js';

export function bangunLahan(bersama) {
  const { LX, LW, LZ, LD, mk, camp, quad, selatan, T, C, R, face, P, cyl, box, tembok, shed, RM } = bersama;

  const uvL = (x, z) => [(x - LX) / LW, 1 - (z - LZ) / LD],
    TL = mk(),
    KIRI = [
      [-17.2, -75],
      [-17.6, -60],
      [-17.8, -52.1],
      [-18.4, -30.4],
      [-18.7, -20],
      [-18.9, -13.7],
      [-19.2, -4],
      [-19.4, 6],
      [-19.5, 14.75],
    ].map(p => [p[0] - 5.36, p[1]]);
  {
    const kisi = (x0, x1, z0, z1, y) => {
      const nx = Math.ceil((x1 - x0) / 40),
        nz = Math.ceil((z1 - z0) / 40);
      for (let i = 0; i < nx; i++)
        for (let j = 0; j < nz; j++) {
          const a = camp(x0, x1, i / nx),
            b = camp(x0, x1, (i + 1) / nx),
            c = camp(z0, z1, j / nz),
            d = camp(z0, z1, (j + 1) / nz),
            p = [
              [a, c],
              [b, c],
              [b, d],
              [a, d],
            ];
          quad(
            TL,
            p.map(v => [v[0], y, v[1]]),
            [0, 1, 0],
            p.map(v => uvL(...v)),
          );
        }
    };
    {
      // alas dasar 14 cm di bawah lahan parkir, dilubangi tepat di bawahnya (garis luar mesh 'lahan' dikurangi 0,9 m)
      // supaya tidak berebut kedalaman dari jauh
      const LB = selatan
        ? [
            [-119.13, -95.88],
            [-23.63, -95.88],
            [-23.38, -75.38],
            [-22.13, -74.13],
            [-19.63, -74.13],
            [-18.38, -75.38],
            [-18.63, -95.88],
            [45.63, -95.88],
            [74.13, -39.88],
            [74.13, -22.13],
            [70.88, -21.88],
            [62.13, -19.63],
            [56.63, -19.63],
            [29.63, -13.88],
            [28.88, -13.88],
            [28.88, -15.63],
            [27.63, -16.88],
            [26.38, -15.63],
            [26.38, -11.63],
            [25.13, -2.88],
            [22.13, 12.13],
            [19.88, 20.63],
            [18.13, 30.38],
            [15.88, 33.13],
            [14.38, 43.38],
            [13.38, 46.63],
            [12.13, 50.88],
            [11.63, 62.13],
            [8.88, 71.38],
            [8.4, 73.6],
            [2.5, 73.6],
            [3.13, 70.38],
            [7.88, 42.63],
            [7.38, 31.63],
            [5.38, 29.13],
            [-18.38, 29.13],
            [-18.38, 25.38],
            [-19.63, 24.13],
            [-28.63, 24.38],
            [-28.63, 22.63],
            [-29.88, 21.38],
            [-77.13, 21.13],
            [-77.13, 17.13],
            [-71.38, 16.88],
            [-70.13, 15.63],
            [-70.63, 14.88],
            [-70.13, 14.38],
            [-70.13, 11.63],
            [-71.38, 10.38],
            [-119.13, 10.63],
          ]
        : [
            [-18.63, -95.6],
            [45.5, -95.6],
            [74.0, -39.9],
            [74.0, -22.2],
            [67.9, -21.4],
            [60.9, -19.4],
            [28.9, -13.9],
            [27.4, -13.4],
            [25.9, -11.9],
            [21.1, 21.9],
            [18.9, 31.4],
            [20.6, 46.6],
            [24.5, 73.8],
            [16.4, 73.8],
            [12.4, 46.9],
            [9.1, 34.4],
            [7.9, 31.1],
            [6.6, 29.9],
            [5.6, 30.9],
            [-19.1, 30.9],
            [-19.1, 24.4],
            [-20.4, 23.1],
            [-40.4, 23.4],
            [-41.1, 22.4],
            [-41.1, 15.9],
            [-42.4, 14.6],
            [-45.1, 14.6],
            [-45.1, 11.6],
            [-24.4, 11.2],
            [-24.0, -4],
            [-23.5, -20],
            [-22.7, -52],
            [-22.3, -74.0],
            [-19.9, -74.1],
            [-18.63, -75.4],
          ];
      const LR = [
          [LX, LZ],
          [LX + LW, LZ],
          [LX + LW, LZ + LD],
          [LX, LZ + LD],
        ],
        V2 = q => q.map(p => new T.Vector2(p[0], p[1])),
        tr = T.ShapeUtils.triangulateShape(V2(LR), [V2(LB)]),
        A = [...LR, ...LB],
        o = TL.p.length / 3;
      for (const [x, z] of A) {
        TL.p.push(x, -0.14, z);
        TL.n.push(0, 1, 0);
        TL.u.push(...uvL(x, z));
        TL.c.push(1, 1, 1);
      }
      for (const [a, b, d] of tr) {
        const w = (A[b][0] - A[a][0]) * (A[d][1] - A[a][1]) - (A[b][1] - A[a][1]) * (A[d][0] - A[a][0]);
        w < 0 ? TL.i.push(o + a, o + b, o + d) : TL.i.push(o + a, o + d, o + b);
      }
    }
    if (selatan) kisi(LX, -119.6, LZ, 11.05, -0.06);
    else {
      kisi(LX, -24.9, LZ, -75, 0.07);
      for (let i = 0; i < KIRI.length - 1; i++) {
        const [a, b] = [KIRI[i], KIRI[i + 1]],
          z1 = Math.min(b[1], 11.05),
          x1 = b[1] > 11.05 ? camp(a[0], b[0], (11.05 - a[1]) / (b[1] - a[1])) : b[0],
          p = [
            [-24.9, a[1]],
            [a[0], a[1]],
            [x1, z1],
            [-24.9, z1],
          ];
        quad(
          TL,
          p.map(v => [v[0], 0.07, v[1]]),
          [0, 1, 0],
          p.map(v => uvL(...v)),
        );
      }
      {
        const p = [
          [-24.9, -97.3],
          [-22.7, -97.3],
          [KIRI[0][0], -75],
          [-24.9, -75],
        ];
        quad(
          TL,
          p.map(v => [v[0], 0.07, v[1]]),
          [0, 1, 0],
          p.map(v => uvL(...v)),
        );
      }
      kisi(LX, -24.9, -75, 11.05, 0.07);
    }
  }
  // kanstin halaman asrama: hitam putih di jalan tengah, pucat di jalan silang
  {
    const kst = (a, b, hp = 1, h = 0.2, w = 0.15) => {
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]),
        n = hp ? Math.round(L / 1.1) : Math.round(L / 9),
        ry = Math.atan2(a[1] - b[1], b[0] - a[0]),
        t = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
      for (let i = 0; i < n; i++) {
        const s = ((i + 0.5) / n) * L,
          c = hp ? (i & 1 ? C('#d3d1cb', R(0.85, 1.05)) : C('#2c2c2e')) : C('#c6c0b4', R(0.9, 1.05));
        const x = a[0] + t[0] * s,
          z = a[1] + t[1] * s,
          H = L / n / 2,
          N = [(-t[1] * w) / 2, (t[0] * w) / 2],
          e = (u, v, y) => [x + t[0] * H * u + N[0] * v, y, z + t[1] * H * u + N[1] * v],
          cg = c.map(v => v * 0.55);
        face(P, [e(-1, -1, h), e(1, -1, h), e(1, 1, h), e(-1, 1, h)], c, [0, 1, 0]);
        for (const v of [-1, 1])
          face(P, [e(-1, v, 0), e(1, v, 0), e(1, v, h), e(-1, v, h)], [cg, cg, c, c], [N[0] * v, 0, N[1] * v]);
      }
    };
    const cr0 = [
      [-104, -88.4],
      [-78.1, -48.8],
      [-46.4, -24.8],
      [-14.5, 11],
    ];
    for (const [a, b] of cr0) for (const x of [-59.2, -56.6]) kst([x, a], [x, b]);
    for (const x of [-93.3, -90.7]) kst([x, -104], [x, 11], 0);
    for (const z of [-48.8, -46.4])
      for (const [a, b] of [
        [-56.5, -24.6],
        [-90.6, -59.3],
      ])
        kst([a, z], [b, z], 0);
    for (const z of [-19.6, -85])
      for (const [x, e] of [
        [-62.6, 5],
        [-52.2, 5],
      ])
        for (const s of [-1, 1]) kst([x + (x < -58 ? 0 : 0), z + s * e], [x < -58 ? -59.3 : -56.5, z + s * e], 0);
    // lampu taman bola putih
    for (const [x, z] of [
      [-34, 9.6],
      [-48.2, 9.1],
      [-28.6, -6],
      [-28.8, -25.5],
      [-28.2, -44.6],
      [-27.8, -58],
      [-27.4, -76],
      [-27, -95],
      [-54.8, -5.8],
      [-49.1, -14],
      [-63.6, -31.5],
      [-51.6, -34],
      [-69.5, -65.2],
      [-51.4, -70],
      [-59.9, -72.9 - 22],
      [-64.2, -100],
      [-87.4, -10],
      [-87.4, -38],
      [-87.4, -70],
    ]) {
      cyl(P, x, 0.05, 0.25, z, 0.11, C('#2d2f30'), 6);
      cyl(P, x, 0.25, 2.45, z, 0.035, C('#2d2f30'), 5, false);
      for (const [y0, y1, a, b] of [
        [2.44, 2.54, 0.07, 0.16],
        [2.54, 2.68, 0.16, 0.16],
        [2.68, 2.78, 0.16, 0.06],
      ])
        cyl(P, x, y0, y1, z, a, C('#f1f0ec'), 8, y1 > 2.7, { r1: b });
    }
    // gazebo beratap terakota, bangku merah, carport abu
    {
      const x = -61.6,
        z = 2.1,
        f = (r, y) =>
          [
            [-r, -r],
            [r, -r],
            [r, r],
            [-r, r],
          ].map(p => [x + p[0], y, z + p[1]]),
        a = f(1.9, 2.3);
      for (let i = 0; i < 4; i++)
        face(P, [a[i], a[(i + 1) % 4], [x, 3.5, z], [x, 3.5, z]], C('#a35a42', [1, 0.85, 0.8, 0.95][i]), [0, 1, 0]);
      face(P, a, C('#5a3a30'), [0, -1, 0]);
      for (const p of f(1.45, 0)) box(P, p[0], 0, p[2], 0.16, 2.35, 0.16, 0, C('#8e1626'), 'bt');
      box(P, x, 0, z, 3.4, 0.18, 3.4, 0, C('#b4aca0'), 'b');
    }
    for (const [x, z] of [
      [-29.6, 1.4],
      [-31.2, 0.8],
      [-30.4, -52.6],
      [-31.6, -53.4],
      [-47.6, 7.6],
      [-46.4, 8.4],
      [-65.6, -41],
      [-64.6, -42],
    ])
      box(P, x, 0, z, 1.1, 0.42, 0.5, R(-0.4, 0.4), C('#a3282c'), 'b');
    bangunanLingkar({ tembok, C });
    bangunanAsrama({ shed, box, polos: P, C, RM });
  }

  Object.assign(bersama, { TL });
}
