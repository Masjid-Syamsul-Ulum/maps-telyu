// Gerbang depan: atap pelat putih, pos jaga, dan pagar merah putih di tepi jalan raya.
// Dipakai depan.js berurutan: atapGerbang(), posJaga(), pagarRaya()
import { rinci } from '../../perkakas/rinci.js';
import { geserGaris } from './denah.js';
import { JALAN } from '../kampus.js';
import { diJalan } from '../../perkakas/simpang.js';

export async function atapGerbang({ C, D, K, PUTIH }) {
  // atap gerbang depan: pelat putih lebar di atas tiang, tepinya terangkat
  await K.jeda();
  {
    const A = [
      [-495, 440, 7.4],
      [-479, 440.6, 6.2],
      [-479, 449, 6.2],
      [-495, 449.6, 7.4],
    ];
    D.bidang(
      'tembok',
      A.map(([x, z, y]) => [x, y, z]),
      [0, 1, 0],
      C(PUTIH),
    );
    D.bidang(
      'tembok',
      A.map(([x, z, y]) => [x, y - 0.6, z]),
      [0, -1, 0],
      C('#c3c4c1'),
    );
    for (let i = 0; i < 4; i++) {
      const a = A[i],
        b = A[(i + 1) % 4];
      D.bidang(
        'tembok',
        [
          [a[0], a[2] - 0.6, a[1]],
          [b[0], b[2] - 0.6, b[1]],
          [b[0], b[2], b[1]],
          [a[0], a[2], a[1]],
        ],
        [(a[0] + b[0]) / 2 + 487, 0, (a[1] + b[1]) / 2 - 445],
        C('#b23a42'),
      );
    }
    for (const x of [-494, -488.8, -480])
      for (const z of [442, 448])
        D.tabung(x, z, 0.24, 0, x < -490 ? 6.8 : x < -485 ? 6.3 : 5.7, '#d4d6d5', { n: 10, tutup: false });
    D.kotak(-488.8, 445, 1.8, 3.4, 0, 2.6, 0, '#cfcfca');
    for (const x of [-489.8, -487.8]) D.balok([x, 1, 447], [x + (x < -489 ? -1.25 : 1.25), 5.4, 447], 0.1, '#c23b36');
  }
}

export function posJaga({ D, K }) {
  // pos jaga di tengah gerbang: kaca di empat sisi, pintu, lis merah, talang, AC; palang belang dan lampu di plafon
  {
    const p = D.sudut(-488.8, 445, 1.8, 3.4),
      A = rinci(D, K);
    for (let i = 0; i < 4; i++) {
      const f = D.mukaKe(p, i),
        L = f.L;
      f.kotak(-0.03, L + 0.03, 0, 0.3, 0.04, '#6e6f70');
      f.kotak(-0.02, L + 0.02, 0.86, 1, 0.035, '#a8363c');
      if (i === 3) {
        f(0.35, 1.2, 0.3, 2.2, '#7b8184', { maju: 0.04 });
        f(0.45, 1.1, 1.15, 2.05, '#263036', { b: 'kaca', maju: 0.05 });
        f(1.45, L - 0.15, 1.1, 2.1, '#263036', { b: 'kaca', maju: 0.045 });
      } else {
        f(0.12, L - 0.12, 1.1, 2.1, '#263036', { b: 'kaca', maju: 0.045 });
        for (let u = 0.12, n = Math.round(L / 0.85), k = 0; k <= n; k++)
          f.kotak(u + ((L - 0.24) * k) / n - 0.03, u + ((L - 0.24) * k) / n + 0.03, 1.05, 2.15, 0.06, '#d9dbda');
      }
      f.kotak(-0.12, L + 0.12, 2.42, 2.66, 0.14, '#dfe0dc');
      f.kotak(0.05, L - 0.05, 1, 1.07, 0.16, '#c3c4c1');
    }
    A.ac(D.mukaKe(p, 1), 2.8, 0.25);
    for (const x of [-494, -488.8, -480])
      for (const z of [442, 448]) {
        for (let j = 0; j < 4; j++)
          D.tabung(x, z, 0.262, 0.1 + j * 0.25, 0.35 + j * 0.25, j % 2 ? '#c9a63a' : '#2c2c2c', {
            n: 12,
            tutup: false,
          });
        D.tabung(x, z, 0.42, -0.1, 0.1, '#a5a39c', { n: 12 });
        D.tabung(
          x,
          z,
          0.32,
          x < -490 ? 6.4 : x < -485 ? 5.9 : 5.3,
          x < -490 ? 6.75 : x < -485 ? 6.25 : 5.65,
          '#c2c4c2',
          { n: 12, tutup: false },
        );
      }
    for (const x of [-489.8, -487.8]) {
      const e = x < -489 ? -1 : 1;
      for (let k = 0; k < 5; k++)
        D.balok(
          [x + e * (0.45 + k) * 0.273, 1 + (0.45 + k) * 0.962, 447],
          [x + e * (0.95 + k) * 0.273, 1 + (0.95 + k) * 0.962, 447],
          0.115,
          '#e6e4de',
        );
      /* palang terbuka */ D.kotak(x, 447, 0.36, 0.42, 0, 1.12, 0, '#b8902f');
      D.kotak(x, 447, 0.4, 0.46, 1.12, 1.2, 0, '#55585a');
      D.kotak(x + e * 5.1, 447, 0.1, 0.1, 0, 0.92, 0, '#55585a');
      D.kotak(x + e * 0.5, 444, 0.34, 0.3, 0, 1.25, 0, '#d3d5d4');
      D.kotak(x + e * 0.5, 443.84, 0.24, 0.02, 0.85, 1.15, 0, '#22282c');
    }
    for (const x of [-492, -486, -482])
      for (const z of [443.5, 446.8])
        D.kotak(x, z, 1.2, 0.3, 7.4 - (x + 495) * 0.075 - 0.72, 7.4 - (x + 495) * 0.075 - 0.55, 0, '#f0eee4', {
          bawah: true,
        });
    for (const [x, z] of [
      [-486.4, 451],
      [-491.2, 451.4],
      [-486.6, 439.6],
    ]) {
      D.kotak(x, z, 0.4, 0.4, 0, 0.05, 0.2, '#2d2d2d');
      D.tabung(x, z, 0.15, 0.05, 0.72, '#c65a2e', { n: 9, r1: 0.035 });
      D.tabung(x, z, 0.118, 0.3, 0.44, '#e8e6e0', { n: 9, r1: 0.092, tutup: false });
    }
    A.tong(-477.6, 450.6, 0.1);
    A.bangku(-478.2, 442, 1.57);
  }
}

export async function pagarRaya({ D, K }) {
  // pagar merah putih di tepi jalan raya
  await K.jeda();
  if (!K.ringkas) {
    // tiang miring, cat pudar dan berkarat, pipa melendut atau hilang, tembok retak yang bergeser, rumput liar di kakinya
    const hh = (a, b) => {
        const v = Math.sin(a * 12.99 + b * 78.23 + 8) * 43758.5;
        return v - Math.floor(v);
      },
      helai = (x, z, t, m, q) => {
        for (let i = 0; i < m; i++) {
          const a = hh(q, i) * 6.28,
            h = t * (0.5 + 0.7 * hh(i, q)),
            l = h * (0.2 + 0.5 * hh(q + i, 3)),
            w = 0.012 + 0.014 * hh(i, 4),
            c = Math.cos(a),
            s = Math.sin(a),
            ox = (hh(q, i + 40) - 0.5) * 0.5,
            oz = (hh(q, i + 80) - 0.5) * 0.4,
            k = 0.7 + 0.6 * hh(i, q + 5),
            W = hh(q, 9) < 0.4 ? [0.14 * k, 0.12 * k, 0.05 * k] : [0.06 * k, 0.085 * k, 0.024 * k];
          for (const e of [1, -1])
            D.bidang(
              'hias',
              [
                [x + ox - s * w, 0, z + oz + c * w],
                [x + ox + s * w, 0, z + oz - c * w],
                [x + ox + c * l, h, z + oz + s * l],
              ],
              [c * e * 0.3 - s * e * 0, 0.5 * e, s * e * 0.3],
              W,
            );
        }
      };
    const S = geserGaris(JALAN.raya[0], -8.6).filter(([x]) => x < -497 || (x > -478 && x < -402));
    let no = 0;
    for (let i = 0; i < S.length - 1; i++) {
      const [A, B] = [S[i], S[i + 1]];
      if ((A[0] < -497 && B[0] > -478) || A[0] < -620) continue;
      const L = Math.hypot(B[0] - A[0], B[1] - A[1]),
        n = Math.round(L / 3),
        r = Math.atan2(B[1] - A[1], B[0] - A[0]),
        c = Math.cos(r),
        s = Math.sin(r),
        puncak = q => [0.09 * (hh(q, 1) - 0.5), 0.12 * (hh(q, 2) - 0.5)],
        geser = (k, q) => (k > 0 && k < n ? (hh(q, 70) - 0.5) * 0.34 : 0);
      for (let k = 0; k < n; k++) {
        no++;
        const t = (k + geser(k, no)) / n,
          bt = (k + 1 + geser(k + 1, no + 1)) / n - t,
          x = A[0] + (B[0] - A[0]) * t,
          z = A[1] + (B[1] - A[1]) * t,
          dx = (B[0] - A[0]) * bt,
          dz = (B[1] - A[1]) * bt;
        if (diJalan(x + dx / 2, z + dz / 2, 2.4)) continue;
        const h = hh(no, 3),
          p = puncak(no),
          p2 = puncak(no + 1),
          H = 1.84 + 0.12 * hh(no, 4),
          q = D.sudut(x, z, 0.45, 0.45, r + 0.06 * (h - 0.5)),
          w = [0.15 + 0.085 * h, 0.034 + 0.034 * hh(no, 5), 0.034 + 0.028 * hh(no, 5)],
          at = q.map(v => [v[0] + p[0], H, v[1] + p[1]]);
        for (let e = 0; e < 4; e++) {
          const a = q[e],
            b = q[(e + 1) % 4],
            N = [(a[0] + b[0]) / 2 - x, 0, (a[1] + b[1]) / 2 - z],
            m = 0.34 + 0.3 * hh(no, e + 11),
            g = (o, y) => {
              const u = y / H;
              return [o[0] + p[0] * u, y, o[1] + p[1] * u];
            };
          D.bidang(
            'tembok',
            [g(a, 0), g(b, 0), g(b, m), g(a, m * (0.7 + 0.5 * hh(e, no)))],
            N,
            w.map((v, i) => v * 0.55 + [0.1, 0.085, 0.07][i]),
          );
          D.bidang('tembok', [g(a, m * (0.7 + 0.5 * hh(e, no))), g(b, m), at[(e + 1) % 4], at[e]], N, w);
        }
        D.bidang(
          'tembok',
          at,
          [0, 1, 0],
          w.map(v => v * 0.8 + 0.05),
        );
        if (h < 0.7)
          D.kotak(
            x + p[0],
            z + p[1],
            0.54,
            0.54,
            H,
            H + 0.07,
            r,
            [0.33, 0.32, 0.29].map(v => v * (0.8 + 0.4 * h)),
            { bawah: true },
          );
        // tembok rendah dua potong, puncaknya tidak rata dan catnya mengelupas di bawah
        for (const e of [0, 1]) {
          const u = (e + 0.5) / 2,
            d = 0.035 * (hh(no, e + 20) - 0.5),
            g = 0.4 + 0.14 * hh(no, e + 22),
            y1 = 0.67 + 0.06 * hh(no, e + 24),
            X = x + dx * u - s * d,
            Z = z + dz * u + c * d,
            l = (L * bt) / 2;
          D.kotak(X, Z, l + 0.01, 0.14, 0, y1, r + 0.012 * (hh(e, no) - 0.5), [g, g * 0.975, g * 0.9]);
          const f = D.muka([X - (c * l) / 2, Z - (s * l) / 2], [X + (c * l) / 2, Z + (s * l) / 2], 0, 1),
            f2 = D.muka([X - (c * l) / 2, Z - (s * l) / 2], [X + (c * l) / 2, Z + (s * l) / 2], 0, -1);
          for (const F of [f, f2]) {
            F(0, l, 0, 0.07 + 0.05 * hh(no, e + 30), [g * 0.62, g * 0.59, g * 0.5], { maju: 0.073 });
            if (hh(no, e + 33) < 0.3) {
              const a = l * (0.1 + 0.5 * hh(no, 34));
              F(a, a + 0.22 + 0.4 * hh(no, 35), y1 - 0.1 - 0.22 * hh(no, 36), y1, [g * 0.82, g * 0.79, g * 0.72], {
                maju: 0.075,
              });
            }
          }
        }
        for (const y of [1.1, 1.6]) {
          const v = hh(no, y * 10);
          if (v < 0.02) continue;
          const a = [x + p[0] * 0.6, y, z + p[1] * 0.6],
            b = [x + dx + p2[0] * 0.6, y - (v < 0.06 ? 0.2 : 0), z + dz + p2[1] * 0.6],
            lt = v < 0.06 ? 0.02 : 0.055 * hh(no, y * 7),
            M = [(a[0] + b[0]) / 2 + 0.03 * (v - 0.5), (a[1] + b[1]) / 2 - lt, (a[2] + b[2]) / 2],
            g = 0.42 + 0.14 * v,
            W = [g, g * 0.985, g * 0.95],
            kr = [0.17, 0.075, 0.04];
          D.balok(a, M, 0.066, W);
          D.balok(
            M,
            b,
            0.066,
            W.map(q => q * 0.94),
          );
          for (const [P, Q] of [
            [a, M],
            [b, M],
          ])
            if (hh(no, P[0]) < 0.7) {
              const j = 0.11 + 0.16 * hh(no, P[2]);
              D.balok(
                P,
                P.map((o, i) => o + (Q[i] - o) * j),
                0.071,
                kr,
              );
            }
          if (hh(no, 41 + y) < 0.4) {
            const j = 0.3 + 0.5 * hh(no, 42 + y);
            D.balok(
              a.map((o, i) => o + (M[i] - o) * j),
              a.map((o, i) => o + (M[i] - o) * (j + 0.13)),
              0.07,
              kr,
            );
          }
        }
        // cat tiang mengelupas sampai ke semen, pelat las di sambungan pipa, dan sisa kawat pengikat
        {
          const F = [
            D.muka(q[0], q[1], 0, 1),
            D.muka(q[0], q[1], 0, -1),
            D.muka(q[2], q[3], 0, 1),
            D.muka(q[2], q[3], 0, -1),
          ];
          for (let e = 0; e < 4; e++)
            for (let m = 0; m < 3; m++)
              if (hh(no * 3 + m, e + 90) < 0.5) {
                const y = 0.3 + 1.3 * hh(no + m, e + 94),
                  u = 0.3 * hh(no + m, e + 97),
                  v = y / H,
                  g = 0.2 + 0.1 * hh(m, no),
                  o = [p[0] * v, p[1] * v],
                  a = F[e].titik(u, 0.006),
                  b = F[e].titik(u + 0.05 + 0.1 * hh(e, no + m), 0.006),
                  t2 = 0.06 + 0.3 * hh(no + m, e + 99);
                D.bidang(
                  'hias',
                  [
                    [a[0] + o[0], y, a[1] + o[1]],
                    [b[0] + o[0], y + 0.03, b[1] + o[1]],
                    [b[0] + o[0], y + t2 * 0.8, b[1] + o[1]],
                    [a[0] + o[0] + c * 0.03, y + t2, a[1] + o[1] + s * 0.03],
                  ],
                  F[e].N,
                  m ? [g, g * 0.97, g * 0.9] : w.map((v, i) => v * 0.6 + 0.012 * (2 - i)),
                );
              }
        }
        for (const y of [1.1, 1.6])
          if (hh(no, y * 30) < 0.75) {
            D.kotak(
              x + p[0] * 0.6 + c * 0.245,
              z + p[1] * 0.6 + s * 0.245,
              0.03,
              0.15,
              y - 0.08,
              y + 0.08,
              r,
              [0.13, 0.062, 0.042],
            );
            if (hh(no, y * 31) < 0.35)
              D.balok(
                [x + p[0] * 0.6 + c * 0.32, y + 0.05, z + p[1] * 0.6 + s * 0.32],
                [
                  x + p[0] * 0.6 + c * 0.36 - s * 0.06,
                  y - 0.16 - 0.2 * hh(no, 77),
                  z + p[1] * 0.6 + s * 0.36 + c * 0.06,
                ],
                0.01,
                [0.1, 0.07, 0.055],
              );
          }
        for (let e = 0; e < 4; e++)
          if (hh(no, e + 50) < 0.62) {
            const u = hh(no, e + 54),
              d = e % 2 ? 0.22 : -0.22;
            helai(x + dx * u - s * d, z + dz * u + c * d, 0.18 + 0.42 * hh(no, e + 58), 7, no * 7 + e);
          }
      }
    }
  } else {
    const S = geserGaris(JALAN.raya[0], -8.6).filter(([x]) => x < -497 || (x > -478 && x < -402));
    for (let i = 0; i < S.length - 1; i++) {
      const [A, B] = [S[i], S[i + 1]];
      if ((A[0] < -497 && B[0] > -478) || A[0] < -620) continue;
      const L = Math.hypot(B[0] - A[0], B[1] - A[1]),
        n = Math.round(L / 3),
        r = Math.atan2(B[1] - A[1], B[0] - A[0]);
      for (let k = 0; k < n; k++) {
        const t = k / n,
          x = A[0] + (B[0] - A[0]) * t,
          z = A[1] + (B[1] - A[1]) * t;
        if (diJalan(x + (B[0] - A[0]) / n / 2, z + (B[1] - A[1]) / n / 2, 2.4)) continue;
        D.kotak(x, z, 0.45, 0.45, 0, 1.9, r, '#a8363c');
        D.kotak(x + (B[0] - A[0]) / n / 2, z + (B[1] - A[1]) / n / 2, L / n, 0.14, 0, 0.7, r, '#dcdad3');
        for (const y of [1.1, 1.6])
          D.balok([x, y, z], [x + (B[0] - A[0]) / n, y, z + (B[1] - A[1]) / n], 0.07, '#d9dad8');
      }
    }
  }
}
