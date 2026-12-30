// Lahan jauh berbentuk cakram, jalannya, dan peta guna lahan (guna, diJalan).
// Cara pakai: bangunLahanJauh(bersama), dipanggil berurutan oleh ../buildings.js.
// guna(x, z) dipakai rumah.js, pohon-jauh.js, dan daerah lain lewat G.userData.

export function bangunLahanJauh(bersama) {
  const { selatan, ambil, aW, cv, nL, PI, aH, camp, halus, klem, L2S, ny, R, rnd, QT, T, mk, quad } = bersama;

  // ================= LAHAN JAUH: cakram kutub (sudut x log jarak) supaya tajam di dekat dan sampai kabut =================
  const JC = [-25, -30],
    J0 = 88,
    J1 = 3300,
    JL = Math.log(J1 / J0);
  const LAP = [
      [60, 268],
      [87, 446],
      [178, 437],
      [146, 241],
    ],
    JS = [
      [4.2, 73],
      [0.2, 95],
      [-3.2, 115],
      [-8.5, 144],
      [-20, 205],
      [-34, 290],
      [-52, 420],
    ],
    xJ = z => {
      let i = 0;
      while (i < JS.length - 2 && JS[i + 1][1] < z) i++;
      const a = JS[i],
        b = JS[i + 1];
      return a[0] + ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]);
    },
    JALAN = [
      selatan
        ? [5.8, JS]
        : [
            8,
            [
              [15.5, 75],
              [10, 100],
              [-4, 163],
              [-14, 240],
              [-20, 420],
            ],
          ],
      [
        6,
        [
          [22, 59],
          [31, 116],
          [39, 186],
          [55, 287],
          [88, 485],
          [130, 800],
        ],
      ],
      [
        7,
        [
          [-180, 18],
          [-300, 14],
          [-520, 40],
        ],
      ],
      [
        7,
        [
          [106.5, -160],
          [98, -300],
          [80, -430],
        ],
      ],
      [
        3.6,
        [
          [-104, -270],
          [-60, -277],
          [6, -279],
        ],
      ],
      [
        4,
        [
          [397, -262],
          [398, -164],
          [311, -152],
          [294, -66],
        ],
      ],
      [
        5,
        [
          [-52, -300],
          [30, -330],
          [150, -345],
          [330, -350],
        ],
      ],
      [
        6,
        [
          [40, -330],
          [70, -480],
          [60, -760],
        ],
      ],
      [
        14,
        [
          [700, -700],
          [955, 495],
          [1025, 1033],
          [1216, 2276],
        ],
      ],
      [
        16,
        [
          [-900, -600],
          [-300, -760],
          [300, -640],
          [900, -620],
        ],
      ],
    ];
  const dalam = (x, z, p) => {
    let k = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++)
      if (p[i][1] > z !== p[j][1] > z && x < ((p[j][0] - p[i][0]) * (z - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0])
        k = !k;
    return k;
  };
  const diJalan = (x, z, sela) =>
    JALAN.some(([wd, p]) =>
      p.some((a, i) => {
        if (!i) return false;
        const b = p[i - 1],
          X = a[0] - b[0],
          Z = a[1] - b[1],
          t = Math.max(0, Math.min(1, ((x - b[0]) * X + (z - b[1]) * Z) / (X * X + Z * Z || 1)));
        return Math.hypot(x - b[0] - X * t, z - b[1] - Z * t) < wd / 2 + sela;
      }),
    );
  // peta guna lahan: 0 ladang/semak, 1 sawah hijau, 2 kampung, 3 tegalan kering, 4 lapangan bola, 5 pohon, 6 puing
  const guna = (x, z) => {
    if (dalam(x, z, LAP)) return 4;
    if (x > 200 && x < 305 && z > -6 && z < 60) return 6;
    if (x > 96 && x < 420 && z < 34 && z > -330) return 1;
    if (x > 46 && x < 200 && z > 8 && z < 240) return z > 128 ? 0 : 5;
    if (x > 118 && x < 330 && z > 120 && z < 540) return 0;
    if (x < -36 && x > -150 && z > 24 && z < 150) return 3;
    if (x < -60 && z > 150 && z < 330 && x > -230) return 5;
    if (x > -104 && x < 24 && z < -108 && z > -284) return x < -50 && z > -205 ? 2 : 3;
    if (x >= 14 && x < 70 && z < -108 && z > -206) return 5;
    if (x > -150 && x <= -102 && z < -236 && z > -284) return 6;
    if (x > -190 && x < 46 && z <= -284 && z > -322) return 5;
    if (x > -360 && x < -48 && z <= -318) {
      if (z > -470) return 1;
      if (z > -780) return ambil(aW, x / 420, z / 420 + 0.3) < 0.5 ? 3 : 6;
    }
    if (x > -60 && x < 480 && z <= -290 && z > -1100) return ambil(aW, x / 380 + 0.1, z / 380) < 0.34 ? 5 : 2;
    if (x > 46 && x < 100 && z < -118 && z > -170) return 0;
    if (x < -150 && x > -210 && z < 150) return 5;
    if (Math.hypot(x, z) > 900 && ambil(aW, x / 5200, z / 5200) < 0.42) return 1;
    return ambil(aW, x / 1300 + 0.2, z / 1300 + 0.1) < 0.4 ? 0 : 2;
  };
  const tJauh = cv(
    2048,
    512,
    (g, w, h, c) => {
      const W0 = c.width,
        H0 = c.height,
        im = g.createImageData(W0, H0),
        d = im.data,
        WN = [
          [104, 106, 60],
          [98, 124, 58],
          [142, 126, 108],
          [132, 112, 74],
          [92, 132, 78],
          [74, 84, 50],
          [206, 192, 178],
        ].map(v => nL(...v)),
        Hk = nL(80, 90, 48),
        Cq = nL(150, 126, 92);
      for (let j = 0, p = 0; j < H0; j++) {
        const r = J0 * Math.exp(((j + 0.5) / H0) * JL);
        for (let i = 0; i < W0; i++, p += 4) {
          const a = ((i + 0.5) / W0) * 2 * PI,
            x = JC[0] + Math.cos(a) * r,
            z = JC[1] + Math.sin(a) * r,
            k = guna(x + (ambil(aW, x / 160, z / 160) - 0.5) * 26, z + (ambil(aW, z / 160, x / 160 + 0.5) - 0.5) * 26),
            n1 = ambil(aW, x / 240, z / 240),
            n2 = ambil(aH, x / 300, z / 300),
            v = WN[k];
          let t = [v[0], v[1], v[2]];
          if (k === 1) {
            const X = x * 0.996 + z * 0.087,
              Z = z * 0.996 - x * 0.087,
              cx = Math.floor(X / 58),
              cz = Math.floor(Z / 44),
              q = ambil(aH, cx * 0.173, cz * 0.291),
              e = Math.min(X / 58 - cx, 1 - X / 58 + cx) * 58,
              f = Math.min(Z / 44 - cz, 1 - Z / 44 + cz) * 44;
            t = t.map(s => s * (0.74 + 0.56 * q));
            if (q > 0.72) t = [0, 1, 2].map(s => camp(t[s], Cq[s], 0.5));
            if (Math.min(e, f) < Math.max(0.8, r * 0.0022)) t = [0, 1, 2].map(s => camp(t[s], Cq[s], 0.55) * 0.7);
          } else if (k === 3 && x > -108 && x < 26 && z < -106) {
            const a1 = ambil(aW, x / 74 + 0.3, z / 74),
              a2 = ambil(aW, x / 21, z / 27 + 0.4),
              a3 = ambil(aH, x / 90, z / 120),
              a4 = ambil(aH, x / 34 + 0.5, z / 34),
              q =
                a1 * 0.4 + a2 * 0.34 + a3 * 0.14 + a4 * 0.12 + 0.15 * halus(-205, -140, z) - 0.2 * halus(-246, -262, z),
              m = halus(0.4, 0.62, q),
              hj = nL(110, 114, 62),
              ck = nL(150, 131, 98),
              pc = nL(166, 150, 120);
            t = [0, 1, 2].map(s => camp(ck[s], hj[s], m));
            if (q < 0.34) t = [0, 1, 2].map(s => camp(t[s], pc[s], halus(0.34, 0.2, q)));
            const e = Math.abs(ambil(aH, z / 60, 0.37) - 0.5);
            if (e < 0.05) t = t.map(v => v * 0.9);
          } else if (k !== 4 && k !== 6) {
            const m = halus(0.22, 0.82, n1 * 0.5 + n2 * 0.22 + ambil(aH, x / 92, z / 92 + 0.3) * 0.28);
            t = [0, 1, 2].map(s => camp(camp(t[s], Hk[s], k === 2 ? 0.35 : 0.5), camp(t[s], Cq[s], 0.5), m));
          }
          const q = 0.72 + 0.56 * n2;
          d[p] = klem(L2S(klem(t[0] * q)), 0, 255);
          d[p + 1] = klem(L2S(klem(t[1] * q)), 0, 255);
          d[p + 2] = klem(L2S(klem(t[2] * q)), 0, 255);
          d[p + 3] = k === 1 ? 128 : k === 6 || (k === 2 && n1 > 0.52) ? 235 : 192;
        }
      }
      g.putImageData(im, 0, 0);
      const uv = (x, z) => {
          const a = Math.atan2(z - JC[1], x - JC[0]),
            r = Math.hypot(x - JC[0], z - JC[1]);
          return [((a / (2 * PI) + 1) % 1) * w, (Math.log(Math.max(J0, r) / J0) / JL) * h];
        },
        bg = (cl, p) => {
          const q = p.map(v => uv(...v)),
            lo = Math.min(...q.map(v => v[0])),
            hi = Math.max(...q.map(v => v[0]));
          if (hi - lo > w / 2) return;
          g.fillStyle = cl;
          g.beginPath();
          q.forEach((v, i) => g[i ? 'lineTo' : 'moveTo'](v[0], v[1]));
          g.fill();
        };
      for (const [wd, p] of JALAN)
        for (let i = 0; i < p.length - 1; i++) {
          const a = p[i],
            b = p[i + 1],
            L = Math.hypot(b[0] - a[0], b[1] - a[1]),
            n = Math.ceil(L / 12),
            N = [((-(b[1] - a[1]) / L) * wd) / 2, (((b[0] - a[0]) / L) * wd) / 2];
          for (let k = 0; k < n; k++) {
            const q = t => [camp(a[0], b[0], t), camp(a[1], b[1], t)],
              s = q(k / n),
              e = q((k + 1.1) / n);
            if (Math.hypot(s[0] - JC[0], s[1] - JC[1]) < J0) continue;
            bg(ny(158, 150, 142), [
              [s[0] + N[0], s[1] + N[1]],
              [e[0] + N[0], e[1] + N[1]],
              [e[0] - N[0], e[1] - N[1]],
              [s[0] - N[0], s[1] - N[1]],
            ]);
          }
        }
      // lajur roda dan galian di ladang barat
      {
        const gr = (p, wd, cl, a) => {
            g.globalAlpha = a;
            for (let i = 0; i < p.length - 1; i++) {
              const A = p[i],
                Bq = p[i + 1],
                L = Math.hypot(Bq[0] - A[0], Bq[1] - A[1]),
                N = [-(Bq[1] - A[1]) / L, (Bq[0] - A[0]) / L],
                n = Math.ceil(L / 2.5);
              for (let k = 0; k < n; k++) {
                const f = q => [camp(A[0], Bq[0], q) + (ambil(aW, (q * L) / 40, wd) - 0.5) * 3, camp(A[1], Bq[1], q)],
                  s = f(k / n),
                  e = f((k + 1.15) / n),
                  w2 = (wd * R(0.5, 1.15)) / 2;
                bg(cl, [
                  [s[0] + N[0] * w2, s[1] + N[1] * w2],
                  [e[0] + N[0] * w2, e[1] + N[1] * w2],
                  [e[0] - N[0] * w2, e[1] - N[1] * w2],
                  [s[0] - N[0] * w2, s[1] - N[1] * w2],
                ]);
              }
            }
            g.globalAlpha = 1;
          },
          tn = ny(172, 152, 122),
          gl2 = ny(92, 88, 54);
        gr(
          [
            [-10, -280],
            [-6.2, -256],
            [-1.4, -206],
            [1.2, -177],
            [3.4, -146],
            [4.6, -127],
          ],
          3.4,
          tn,
          0.55,
        );
        gr(
          [
            [-37, -278],
            [-37, -250],
            [-32, -211],
            [-29, -182],
            [-27, -150],
          ],
          2.2,
          tn,
          0.5,
        );
        gr(
          [
            [-68, -270],
            [-66, -220],
            [-62, -188],
          ],
          2,
          tn,
          0.45,
        );
        gr(
          [
            [-4, -278],
            [-2, -219],
            [5.4, -173],
            [12, -140],
          ],
          1.4,
          tn,
          0.35,
        );
        gr(
          [
            [-70, -178],
            [-20, -178.3],
            [6, -177],
          ],
          1.3,
          gl2,
          0.5,
        );
        gr(
          [
            [-60, -214],
            [4, -212],
          ],
          1.1,
          gl2,
          0.4,
        );
        gr(
          [
            [-80, -243],
            [0, -246],
          ],
          1.1,
          tn,
          0.4,
        );
        gr(
          [
            [17, -190],
            [20, -150],
            [22, -124],
          ],
          3,
          ny(118, 128, 62),
          0.5,
        );
        for (const [x, z, a] of [
          [3.6, -222, 5],
          [6, -204, 4],
          [9, -131, 4],
          [-22, -230, 3],
          [-41, -196, 4],
        ]) {
          g.globalAlpha = 0.5;
          bg(ny(96, 90, 62), [
            [x - a, z - a * 0.4],
            [x - a * 0.3, z - a * 0.8],
            [x + a * 0.8, z - a * 0.5],
            [x + a, z + a * 0.3],
            [x + a * 0.2, z + a * 0.7],
            [x - a * 0.8, z + a * 0.4],
          ]);
          g.globalAlpha = 1;
        }
      }
      // kolam dan atap plastik di barat daya
      for (const [x, z, a, d, r, c] of [
        [-119, -262, 34, 26, -0.15, [196, 176, 160]],
        [-211, -555, 50, 22, 0.3, [214, 214, 210]],
        [-190, -600, 60, 24, 0.3, [206, 204, 198]],
        [-150, -640, 60, 12, 0.3, [198, 192, 182]],
        [-260, -590, 44, 26, 0.3, [204, 200, 192]],
      ]) {
        const cs = Math.cos(r),
          sn = Math.sin(r),
          f = (u, v) => [x + u * cs - v * sn, z + u * sn + v * cs],
          n = 6;
        for (let i = 0; i < n; i++)
          bg(ny(...c, R(0.86, 1.05)), [
            f(camp(-a / 2, a / 2, i / n), -d / 2),
            f(camp(-a / 2, a / 2, (i + 1) / n), -d / 2),
            f(camp(-a / 2, a / 2, (i + 1) / n), d / 2),
            f(camp(-a / 2, a / 2, i / n), d / 2),
          ]);
      }
      // atap kampung dan tajuk pohon yang dilukis
      const at = [
        [176, 150, 140],
        [160, 122, 106],
        [196, 190, 184],
        [150, 146, 144],
        [214, 210, 204],
        [128, 96, 84],
        [120, 118, 120],
      ];
      for (let i = 0; i < 12000; i++) {
        const a = rnd() * 2 * PI,
          r = 260 * Math.exp(rnd() * 2.1),
          x = JC[0] + Math.cos(a) * r,
          z = JC[1] + Math.sin(a) * r,
          k = guna(x, z),
          dkt = r < 900;
        if (k !== 2) {
          if (k !== 1 && k !== 4 && rnd() < 0.5) {
            /* dekat kampus pohonnya sungguhan: yang dilukis cuma semak kecil sewarna rumput, bukan tajuk gelap tanpa pohon */ const s =
              R(3, 8) * (1 + r / 700) * (dkt ? 0.34 : 1);
            bg(dkt ? ny(96, 98, 58, R(0.88, 1.1)) : ny(66, 74, 40, R(0.8, 1.2)), [
              [x - s, z - s * 0.6],
              [x, z - s],
              [x + s, z - s * 0.4],
              [x + s * 0.8, z + s * 0.7],
              [x - s * 0.4, z + s],
            ]);
          }
          continue;
        }
        if (rnd() < 0.26) {
          const s = R(3, 7) * (1 + r / 600) * (dkt ? 0.5 : 1);
          bg(ny(...(dkt ? [92, 92, 58] : [70, 78, 44]), R(0.8, 1.2)), [
            [x - s, z - s * 0.6],
            [x, z - s],
            [x + s, z - s * 0.4],
            [x + s * 0.8, z + s * 0.7],
            [x - s * 0.4, z + s],
          ]);
          continue;
        }
        const t = ambil(aW, x / 700, z / 700) * 3,
          cs = Math.cos(t),
          sn = Math.sin(t),
          W2 = R(3, 6.5) * (1 + r / 900),
          D2 = R(3, 6) * (1 + r / 900),
          q = at[(rnd() * 7) | 0],
          f = (u, v) => [x + u * cs - v * sn, z + u * sn + v * cs],
          k2 = R(0.8, 1.12);
        if (dkt) {
          bg(ny(134, 116, 94, k2), [f(-W2, -D2), f(W2, -D2), f(W2, D2), f(-W2, D2)]);
          continue;
        }
        /* halaman tanah; atapnya rumah sungguhan */ bg(ny(...q, k2), [f(-W2, -D2), f(W2, -D2), f(W2, 0), f(-W2, 0)]);
        bg(ny(...q, k2 * 0.76), [f(-W2, 0), f(W2, 0), f(W2, D2), f(-W2, D2)]);
      }
      const gl = (p, wd, cl) => {
        for (let i = 0; i < p.length; i++) {
          const a = p[i],
            b = p[(i + 1) % p.length],
            L = Math.hypot(b[0] - a[0], b[1] - a[1]),
            N = [(-(b[1] - a[1]) / L) * wd, ((b[0] - a[0]) / L) * wd],
            n = Math.ceil(L / 20);
          for (let k = 0; k < n; k++) {
            const s = k / n,
              e = (k + 1) / n,
              q = t => [camp(a[0], b[0], t), camp(a[1], b[1], t)],
              S0 = q(s),
              E0 = q(e);
            bg(cl, [S0, E0, [E0[0] + N[0], E0[1] + N[1]], [S0[0] + N[0], S0[1] + N[1]]]);
          }
        }
      };
      gl(LAP, -3, ny(214, 206, 196));
    },
    { q: QT },
  );
  tJauh.wrapT = T.ClampToEdgeWrapping;
  const TJ = mk();
  {
    const n = 72,
      m = 16,
      pt = (i, j) => {
        const a = (i / n) * 2 * PI,
          r = J0 * Math.exp((j / m) * JL);
        return [
          [JC[0] + Math.cos(a) * r, -0.35, JC[1] + Math.sin(a) * r],
          [i / n, 1 - j / m],
        ];
      };
    for (let i = 0; i < n; i++)
      for (let j = 0; j < m; j++) {
        const q = [pt(i, j), pt(i + 1, j), pt(i + 1, j + 1), pt(i, j + 1)];
        quad(
          TJ,
          q.map(v => v[0]),
          [0, 1, 0],
          q.map(v => v[1]),
        );
      }
  }

  Object.assign(bersama, { guna, xJ, tJauh, TJ, dalam, JC, diJalan });
}
