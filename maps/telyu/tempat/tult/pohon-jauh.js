// Pohon jauh, semak, dan pisang: daftar letaknya dan papan gambarnya.
// Cara pakai: tanamPohonJauh(bersama), dipanggil berurutan oleh ../buildings.js.
// Menjadi mesh di pasang.js.

export function tanamPohonJauh(bersama) {
  const { mk, HP, quad, norm, W1, PI, cross, camp, halus, R, rnd, guna, ringkas } = bersama;

  // ---------- pohon jauh: papan bersilang + tajuk datar; empat gambar dalam satu lembar
  // gambarnya di data/gambar/pohon.webp (4 x 2 petak): empat pohon dari samping, dua tajuk dari atas, semak, dan pisang
  const POHON = [],
    SEMAK = [],
    PISANG = [],
    GP = mk(),
    GP2 = mk(),
    GP3 = mk(),
    GP4 = mk(),
    GS = mk(),
    GB = mk(),
    GD = HP ? [] : [mk(), mk(), mk(), mk()];
  {
    const s2 = (i, j) => (u, v) => [(i * 256 + 3 + 250 * u) / 1024, 1 - (j * 256 + 253 - 250 * v) / 512],
      pap = (Q, a, uv, mir) => {
        const c = Math.cos(a),
          s = Math.sin(a);
        quad(
          Q,
          [
            [-c, 0, -s],
            [c, 0, s],
            [c, 2, s],
            [-c, 2, -s],
          ],
          [
            [-c * 0.45, 0.6, -s * 0.45],
            [c * 0.45, 0.6, s * 0.45],
            [c * 0.35, 0.95, s * 0.35],
            [-c * 0.35, 0.95, -s * 0.35],
          ].map(norm),
          (mir
            ? [
                [1, 0],
                [0, 0],
                [0, 1],
                [1, 1],
              ]
            : [
                [0, 0],
                [1, 0],
                [1, 1],
                [0, 1],
              ]
          ).map(v => uv(...v)),
          [[0.62, 0.62, 0.62], [0.62, 0.62, 0.62], W1, W1],
        );
      };
    // empat macam: rimbun, tinggi, kekuningan, dan bertajuk payung
    for (const [Q, sm, at, ty, r] of [
      [GP, s2(0, 0), s2(0, 1), 1.22, 0.86],
      [GP2, s2(1, 0), s2(0, 1), 1.25, 0.52],
      [GP3, s2(2, 0), s2(1, 1), 1.3, 0.84],
      [GP4, s2(2, 1), s2(1, 1), 1.42, 0.92],
    ]) {
      pap(Q, 0.2, sm);
      pap(Q, 1.25, sm, 1);
      pap(Q, 2.3, sm);
      for (const [y, k] of [
        [ty, 1],
        [ty + 0.36, 0.68],
      ])
        quad(
          Q,
          [
            [-r * k, y, -r * k],
            [r * k, y - 0.08, -r * k],
            [r * k, y + 0.06, r * k],
            [-r * k, y, r * k],
          ],
          [0, 1, 0],
          [at(0, 0), at(1, 0), at(1, 1), at(0, 1)],
          kkP(y),
        );
    }
    // Tinggi: tajuk dari gumpalan daun yang menghadap ke segala arah, jadi berisi dan bersisi teduh, bukan papan bersilang
    if (!HP)
      for (const [Q, at, sm, cy, rx, ry, n, i0] of [
        [GD[0], s2(0, 1), s2(0, 0), 1.28, 0.8, 0.66, 24, 0],
        [GD[1], s2(0, 1), s2(0, 0), 1.3, 0.6, 0.7, 20, 3],
        [GD[2], s2(1, 1), s2(2, 0), 1.3, 0.86, 0.58, 24, 7],
        [GD[3], s2(1, 1), s2(2, 1), 1.46, 0.98, 0.44, 25, 11],
      ]) {
        const h = (i, j) => {
          const v = Math.sin((i + i0) * 12.9898 + j * 78.233) * 43758.5453;
          return v - Math.floor(v);
        };
        for (let k = 0; k < 2; k++) {
          const a = (k * PI) / 2 + 0.3,
            c = Math.cos(a) * 0.62,
            s = Math.sin(a) * 0.62,
            U = (u, v) => sm(0.5 + (u - 0.5) * 0.4, v * 0.4);
          quad(
            Q,
            [
              [-c, 0, -s],
              [c, 0, s],
              [c, 0.95, s],
              [-c, 0.95, -s],
            ],
            [0, 0.6, 0.8],
            [U(0, 0), U(1, 0), U(1, 1), U(0, 1)],
            [0.85, 0.85, 0.85],
          );
        }
        for (let i = 0; i < n; i++) {
          const y = 1 - (1.72 * (i + 0.5)) / n,
            a = i * 2.39996 + h(i, 1) * 0.7,
            q = Math.sqrt(Math.max(0, 1 - y * y)),
            N = norm([
              Math.cos(a) * q * 0.7 + (h(i, 2) - 0.5) * 1.9,
              y * 0.7 + 0.35 + (h(i, 8) - 0.5) * 0.7,
              Math.sin(a) * q * 0.7 + (h(i, 3) - 0.5) * 1.9,
            ]),
            g = 0.66 + 0.42 * h(i, 4),
            O = [Math.cos(a) * q * rx * g * 0.82, cy + y * ry * g, Math.sin(a) * q * rx * g * 0.82],
            t = norm(cross(Math.abs(N[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], N)),
            b = cross(N, t),
            w = 0.28 + 0.26 * h(i, 5),
            R0 = h(i, 6) * 6.28,
            cs = Math.cos(R0),
            sn = Math.sin(R0);
          const V = [
            [-1, -1],
            [1, -1],
            [1, 1],
            [-1, 1],
          ].map(([u, v]) => {
            const U = (u * cs - v * sn) * w,
              W = (u * sn + v * cs) * w;
            return [O[0] + t[0] * U + b[0] * W, O[1] + t[1] * U + b[1] * W, O[2] + t[2] * U + b[2] * W];
          });
          quad(
            Q,
            V,
            V.map(p => norm([p[0] / rx, (p[1] - cy) / ry + 0.25, p[2] / rx])),
            [at(0, 0), at(1, 0), at(1, 1), at(0, 1)],
            V.map(p => {
              const k = camp(0.84, 1.42, halus(cy - ry, cy + ry * 0.9, p[1])) * (0.8 + 0.36 * h(i, 7));
              return [k * 1.05, k * 0.96, k * 0.86];
            }),
          );
        }
      }
    {
      const pp = (Q, a, j, mir, r = 1, dx = 0, h = 1.5) => {
        const c = Math.cos(a) * r,
          s = Math.sin(a) * r,
          uv = s2(3, j);
        quad(
          Q,
          [
            [-c + dx, 0, -s],
            [c + dx, 0, s],
            [c + dx, h, s],
            [-c + dx, h, -s],
          ],
          [
            [-c * 0.5, 0.6, -s * 0.5],
            [c * 0.5, 0.6, s * 0.5],
            [c * 0.3, 0.95, s * 0.3],
            [-c * 0.3, 0.95, -s * 0.3],
          ].map(norm),
          (mir
            ? [
                [1, 0],
                [0, 0],
                [0, 1],
                [1, 1],
              ]
            : [
                [0, 0],
                [1, 0],
                [1, 1],
                [0, 1],
              ]
          ).map(v => uv(...v)),
          [[0.55, 0.55, 0.55], [0.55, 0.55, 0.55], W1, W1],
        );
      };
      pp(GS, 0.1, 0, 0);
      pp(GS, 1.15, 0, 1);
      pp(GS, 2.2, 0, 0);
      quad(
        GS,
        [
          [-0.95, 0.82, -0.95],
          [0.95, 0.76, -0.95],
          [0.95, 0.86, 0.95],
          [-0.95, 0.8, 0.95],
        ],
        [0, 1, 0],
        [
          [0, 0],
          [1, 0],
          [1, 1],
          [0, 1],
        ].map(v => s2(1, 1)(...v)),
        kkP(1),
      );
      pp(GB, 0.2, 1, 0, 1, 0, 2);
      pp(GB, 1.7, 1, 1, 1, 0.2, 2);
      pp(GB, 2.7, 1, 0, 1, -0.2, 2);
    }
    {
      const sm = (x, z, s, h = 1) => {
          const k = R(0.8, 1.3),
            t = rnd();
          s *= 0.5 + 0.7 * ((t * 7.3) % 1);
          /* ada yang kecil, ada yang besar */ SEMAK.push([
            x,
            z,
            R(0, 6),
            [s * R(0.9, 1.3), s * h * R(0.8, 1.2), s * R(0.9, 1.3)],
            [k * camp(0.95, 1.2, t), k * 1.06, k * camp(1.02, 0.74, t)],
            -0.16,
          ]);
        },
        bs = (n, x0, x1, z0, z1, a, b) => {
          for (let i = 0; i < n; i++) sm(R(x0, x1), R(z0, z1), R(a, b));
        };
      bs(120, 24, 58, -198, -158, 1.7, 3.2);
      bs(26, 26, 60, -156, -122, 1.0, 1.8);
      for (let i = 0; i < 40; i++) sm(camp(22, 8, i / 40) - R(1, 5), camp(-150, -274, i / 40), R(0.7, 1.3), 0.7);
      bs(36, 34, 62, 18, 54, 0.8, 1.7);
      bs(16, 66, 96, 10, 22, 1, 2);
      bs(22, 60, 100, 46, 54, 1.2, 2.2);
      bs(14, 24, 32, 32, 58, 0.8, 1.6);
      bs(20, 108, 126, -30, 40, 1.2, 2.6);
      bs(24, 45, 100, -124, -117, 0.8, 1.6);
      bs(16, -40, 4, 76, 90, 0.9, 1.8);
      bs(26, -134, -122, -100, 8, 1.2, 2.4);
      for (const [x, z, n] of [
        [111, 29, 5],
        [95, 19, 6],
        [92, 25, 5],
        [72, 23, 4],
        [71, 29.5, 5],
        [68, 28, 3],
        [40, 24, 2],
        [105, 36, 4],
        [26, 66, 4],
        [23.5, 128, 6],
        [24.5, 140, 6],
        [18, 134, 4],
      ])
        for (let i = 0; i < n; i++)
          PISANG.push([
            x + R(-2.4, 2.4),
            z + R(-2.4, 2.4),
            R(0, 6),
            [R(1.4, 2.1), R(1.5, 2.3), R(1.4, 2.1)],
            [1, 1, 1].map(v => v * R(0.85, 1.2)),
            -0.16,
          ]);
    }
    const put = (x, z, s) => {
        const k = R(0.62, 1.12),
          t = rnd();
        POHON.push([
          x,
          z,
          R(0, 6),
          [s * R(0.9, 1.35), s * R(0.85, 1.25), s * R(0.9, 1.35)],
          [k * camp(0.9, 1.16, t), k, k * camp(1.06, 0.8, t)],
          -0.1 * s,
        ]);
      },
      baris = (n, p, lb, a, b) => {
        for (let i = 0; i < n; i++) {
          const t = rnd() * (p.length - 1),
            j = Math.min(p.length - 2, t | 0),
            f = t - j;
          put(camp(p[j][0], p[j + 1][0], f) + R(-lb, lb), camp(p[j][1], p[j + 1][1], f) + R(-lb, lb), R(a, b));
        }
      };
    baris(
      110,
      [
        [-170, -300],
        [-60, -300],
        [10, -286],
        [44, -262],
      ],
      9,
      3.6,
      7,
    );
    baris(
      110,
      [
        [-166, -190],
        [-170, 0],
        [-160, 150],
      ],
      14,
      3.6,
      7,
    );
    baris(
      90,
      [
        [-150, 172],
        [-70, 190],
        [-50, 230],
      ],
      26,
      3.6,
      7,
    );
    baris(
      46,
      [
        [48, 66],
        [90, 60],
        [120, 70],
      ],
      9,
      2.6,
      5,
    );
    baris(
      9,
      [
        [76, 14],
        [100, 10],
      ],
      4,
      2,
      3.4,
    );
    baris(
      20,
      [
        [64, 50],
        [100, 46],
        [112, 40],
      ],
      5,
      3,
      5.2,
    );
    baris(
      24,
      [
        [96, -8],
        [112, 40],
      ],
      5,
      2.2,
      4.2,
    );
    baris(
      16,
      [
        [-130, 26],
        [-120, 60],
      ],
      9,
      2.6,
      5,
    );
    baris(
      12,
      [
        [-34, 78],
        [-10, 76],
      ],
      3,
      1.6,
      3.2,
    );
    put(-7.8, 105.7, 3.6);
    put(-20.5, 74, 2.8);
    put(-25, 74.6, 2.2);
    put(-16.2, 51.9, 1.5);
    put(-20.9, 50.7, 1.7);
    baris(
      40,
      [
        [110, -128],
        [140, -30],
        [150, 60],
      ],
      8,
      1.8,
      3.4,
    );
    baris(
      8,
      [
        [-22, -110],
        [8, -113],
      ],
      2,
      1.4,
      2.4,
    );
    baris(
      26,
      [
        [56, -124],
        [64, -200],
      ],
      5,
      2.4,
      4.4,
    );
    baris(
      30,
      [
        [118, 130],
        [150, 360],
      ],
      24,
      2,
      4,
    );
    for (let i = 0, n = 0; n < (HP ? 90 : 170) && i < 2000; i++) {
      const x = R(-60, 360),
        z = -292 - 420 * Math.pow(rnd(), 1.3),
        k = guna(x, z);
      if (k === 2 && rnd() < 0.55) continue;
      put(x, z, R(3, 6.5));
      n++;
    }
    baris(
      40,
      [
        [-350, -462],
        [-190, -470],
        [-50, -462],
      ],
      8,
      3,
      5.5,
    );
    // jalur pohon gelap di antara tembok kampus dan perumahan barat laut (ada di rekaman drone); undiannya sendiri
    if (!ringkas && !HP)
      for (let i = 0; i < 46; i++) {
        const h = j => {
            const v = Math.sin(i * 12.9898 + j * 78.233 + 4.1) * 43758.5453;
            return v - Math.floor(v);
          },
          a = i < 26,
          x = a ? 23 + 47 * h(1) : -46 + 62 * h(1),
          z = a ? -131 - 7 * h(2) : -196 - 14 * h(2),
          s = (a ? 1.7 : 2.6) + 1.5 * h(3),
          k = 0.62 + 0.34 * h(4);
        POHON.push([
          x,
          z,
          6 * h(5),
          [s * (0.95 + 0.5 * h(6)), s * (0.8 + 0.4 * h(7)), s * (0.95 + 0.5 * h(8))],
          [k, k, k * 0.92],
          -0.1 * s,
        ]);
      }
    for (let i = 0, n = 0; n < (HP ? 300 : 520) && i < 6000; i++) {
      const a = rnd() * 2 * PI,
        r = R(185, 620),
        x = Math.cos(a) * r,
        z = Math.sin(a) * r,
        k = guna(x, z);
      if (k === 1 || k === 4 || k === 6 || (k === 3 && rnd() < 0.85) || (k === 0 && rnd() < 0.5)) continue;
      put(x, z, R(3, 7) * (r > 420 ? 1.3 : 1));
      n++;
    }
  }
  function kkP(y) {
    const v = y > 1.4 ? 1.12 : 0.85;
    return [v, v, v];
  }

  Object.assign(bersama, { GP, GP2, GP3, GP4, GD, POHON, GS, SEMAK, GB, PISANG });
}
