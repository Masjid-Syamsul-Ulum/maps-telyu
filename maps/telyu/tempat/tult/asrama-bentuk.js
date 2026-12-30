// Bentuk satu gedung asrama, dan daftar letak semua gedungnya (DORM).
// Cara pakai: bangunAsrama(bersama), dipanggil berurutan oleh ../buildings.js.
// Bentuknya satu, digandakan di pasang.js.
import { GEDUNG, PUTRI } from '../asrama/index.js';

export function bangunAsrama(bersama) {
  const { mk, W1, quad, uR, box, sR, face, C, cyl, R, norm, rnd } = bersama;

  const D = { p: mk(), r: mk() };
  {
    const q = D.p,
      w = 7.45,
      L = 24,
      M = 5.4,
      EV = 12.6,
      RG = 16.9,
      PP = 6.2,
      mj = 0.95,
      ov = 1.25,
      kS = (RG - EV) / w,
      yR = x => RG - kS * Math.abs(x);
    const pl = (P4, N, n, su = [0, 0, 1, 1], c = W1) =>
        quad(q, P4, N, [uR(n, su[0], su[1]), uR(n, su[2], su[1]), uR(n, su[2], su[3]), uR(n, su[0], su[3])], c),
      bx = (n, x, y, z, a, b, d, c = W1, sk = 'b', kb = 1) => box(q, x, y, z, a, b, d, 0, c, sk, kb, sR(n)),
      kk = v => [v, v, v];
    // dinding tegak dari A ke B (denah), baris terang: kaki gelap, bawah tritisan gelap
    const tg = (
      A,
      Bq,
      N,
      n,
      y0 = 0,
      y1 = EV,
      R0 = [
        [0, 0.6],
        [1.1, 1],
        [10.9, 1],
        [12.6, 0.52],
      ],
      u0 = 0,
      u1 = 1,
    ) => {
      for (let i = 0; i < R0.length - 1; i++) {
        const a = Math.max(y0, R0[i][0]),
          b = Math.min(y1, R0[i + 1][0]);
        if (b <= a) continue;
        pl(
          [
            [A[0], a, A[1]],
            [Bq[0], a, Bq[1]],
            [Bq[0], b, Bq[1]],
            [A[0], b, A[1]],
          ],
          N,
          n,
          [u0, a / 12.6, u1, b / 12.6],
          [kk(R0[i][1]), kk(R0[i][1]), kk(R0[i + 1][1]), kk(R0[i + 1][1])],
        );
      }
    };
    // sumbu memanjang z, puncak atap di x=0; blok tengah |z|<M; tiap 6,2 m: teluk menonjol, sirip kisi cokelat, lajur jendela, sirip merah
    for (const s of [-1, 1])
      for (const h of [-1, 1]) {
        const X = s * w,
          X2 = s * (w + mj);
        for (let i = 0; i < 3; i++) {
          const z = a => h * (M + PP * i + a);
          tg([X2, z(0.1)], [X2, z(2.5)], [s, 0, 0], 'teluk');
          for (const [a, n] of [
            [0.1, -h],
            [2.5, h],
          ])
            tg([X, z(a)], [X2, z(a)], [0, 0, n], 'samping', 0, EV, [
              [0, 0.5],
              [2, 0.82],
              [10.9, 0.86],
              [12.6, 0.5],
            ]);
          pl(
            [
              [X, EV, z(0.1)],
              [X2, EV, z(0.1)],
              [X2, EV, z(2.5)],
              [X, EV, z(2.5)],
            ],
            [0, 1, 0],
            'bersih',
          );
          tg(
            [X, z(2.5)],
            [X, z(6.2)],
            [s, 0, 0],
            'lajur',
            0,
            EV,
            [
              [0, 0.5],
              [1.4, 0.84],
              [10.6, 0.84],
              [12.4, 0.42],
            ],
            -0.18,
            1.19,
          );
          for (let k = 0; k < 4; k++)
            bx('kisi', s * (w + 0.56), k * 3.12 + (k ? 0.3 : 0.95), z(2.8), 1.12, k ? 2.42 : 1.77, 0.13, W1, 'b');
          bx('merah', s * (w + 0.16), 0.75, z(5.92), 0.34, yR(w + 0.3) - 0.85, 0.34, W1, 'b');
          for (let k = 0; k < 4; k++) {
            const y = k * 3.12 + 2.28;
            bx('bersih', s * (w + mj + 0.38), y, z(1.3), 0.78, 0.13, 1.18, kk(0.97), '');
            bx('bersih', s * (w + 0.42), y, z(4.35), 0.84, 0.13, 1.24, kk(0.95), '');
            if ((i * 3 + k * 5 + (h > 0)) % 4 === 1)
              bx('bersih', s * (w + 0.3), k * 3.12 + 0.35, z(5.05), 0.4, 0.62, 0.8, kk(0.8), 'b');
          }
        }
      }
    // blok tengah: mahkota merah marun, tudung lebar putih, sirip merah
    const bw = w + 0.55,
      tp = 15.1;
    for (const s of [-1, 1]) {
      tg([s * bw, -3.95], [s * bw, 3.95], [s, 0, 0], 'blok', 0, 12.5, [
        [0, 0.6],
        [1.1, 0.95],
        [11, 0.95],
        [12.6, 0.55],
      ]);
      for (const h of [-1, 1]) {
        tg([s * bw, h * 3.95], [s * bw, h * M], [s, 0, 0], 'samping', 0, 12.5);
        bx('merah', s * (bw + 0.22), 0.75, h * 4.05, 0.46, 11.7, 0.3);
        for (let k = 0; k < 4; k++)
          bx('bersih', s * (bw + 0.48), k * 3.12 + 2.42, h * 1.94, 0.96, 0.2, 3.6, kk(0.98), '');
      }
      pl(
        [
          [s * (bw + 0.06), 12.4, -M],
          [s * (bw + 0.06), 12.4, M],
          [s * (bw + 0.06), tp, M],
          [s * (bw + 0.06), tp, -M],
        ],
        [s, 0, 0],
        'merah',
        [0, 0.1, 1, 0.32],
      );
      face(
        q,
        [
          [s * (bw + 0.06), 12.4, -M],
          [s * (bw + 0.06), 12.4, M],
          [s * (bw - 0.3), 12.4, M],
          [s * (bw - 0.3), 12.4, -M],
        ],
        C('#5a1420'),
        [0, -1, 0],
        [0, 1, 2, 3].map(() => uR('bersih', 0.5, 0.5)),
      );
      pl(
        [
          [-bw, EV - 1.6, s * M],
          [bw, EV - 1.6, s * M],
          [bw, tp, s * M],
          [-bw, tp, s * M],
        ],
        [0, 0, s],
        'merah',
        [0, 0.5, 1, 0.8],
      );
      pl(
        [
          [-bw, 13.7, s * (M - 0.25)],
          [bw, 13.7, s * (M - 0.25)],
          [bw, tp, s * (M - 0.25)],
          [-bw, tp, s * (M - 0.25)],
        ],
        [0, 0, -s],
        'putih',
        [0, 0.1, 1, 0.3],
      );
      pl(
        [
          [s * (bw - 0.25), 13.7, -M],
          [s * (bw - 0.25), 13.7, M],
          [s * (bw - 0.25), tp, M],
          [s * (bw - 0.25), tp, -M],
        ],
        [-s, 0, 0],
        'putih',
        [0, 0.1, 1, 0.3],
      );
      bx('bersih', 0, tp, s * M, 2 * bw + 0.3, 0.2, 0.46);
      bx('bersih', s * bw, tp, 0, 0.46, 0.2, 2 * M);
    }
    pl(
      [
        [-bw, 13.7, -M],
        [bw, 13.7, -M],
        [bw, 13.7, M],
        [-bw, 13.7, M],
      ],
      [0, 1, 0],
      'seng',
    );
    bx('dak', 3.5, 13.7, 0, 7.2, 1.62, 4.9, W1, 'b');
    for (const [x, z] of [
      [-3, -0.9],
      [-5.4, -0.9],
      [-4.2, 1.2],
    ]) {
      const o0 = q.u.length / 2;
      cyl(q, x, 13.7, 15.2, z, 0.92, W1, 10, true, { r1: 0.8 });
      for (let i = o0; i < q.u.length / 2; i++) {
        const t = uR('gelap', 0.5, 0.5);
        q.u[i * 2] = t[0];
        q.u[i * 2 + 1] = t[1];
      }
    }
    // sisi pelana: putih di atas kaki abu, sudut merah, lajur merah dengan empat balkon, tangga besi merah berkelok
    for (const h of [-1, 1]) {
      const zg = h * L,
        N = [0, 0, h],
        F = (p, n, su, c, o = 0) =>
          pl(
            p.map(v => [v[0], v[1], zg + h * o]),
            N,
            n,
            su,
            c,
          );
      F(
        [
          [-w, 0],
          [w, 0],
          [w, 1],
          [-w, 1],
        ],
        'abu',
        [0, 0, 1, 0.33],
        [kk(0.6), kk(0.6), kk(1), kk(1)],
      );
      F(
        [
          [-w, 1],
          [w, 1],
          [w, 3],
          [-w, 3],
        ],
        'abu',
        [0, 0.33, 1, 1],
      );
      F(
        [
          [-w, 3],
          [w, 3],
          [w, EV],
          [-w, EV],
        ],
        'putih',
        [0, 0, 1, 0.72],
      );
      F(
        [
          [-w, EV],
          [w, EV],
          [0, RG],
          [0, RG],
        ],
        'putih',
        [0, 0.72, 1, 1],
      );
      for (const s of [-1, 1]) {
        F(
          [
            [s * (w + 0.02), 0],
            [s * (w - 0.72), 0],
            [s * (w - 0.72), yR(w - 0.72) - 0.1],
            [s * (w + 0.02), yR(w) - 0.1],
          ],
          'merah',
          [0, 0, 1, 1],
          W1,
          0.07,
        );
        pl(
          [
            [s * (w - 0.72), 0, zg],
            [s * (w - 0.72), 0, zg + h * 0.07],
            [s * (w - 0.72), 12.9, zg + h * 0.07],
            [s * (w - 0.72), 12.9, zg],
          ],
          [-s, 0, 0],
          'merah',
          [0, 0, 0.1, 1],
          kk(0.8),
        );
      }
      F(
        [
          [-1.4, 0],
          [1.4, 0],
          [1.4, RG - 0.85],
          [-1.4, RG - 0.85],
        ],
        'merah',
        [0, 0, 1, 1],
        W1,
        0.06,
      );
      F(
        [
          [-1.4, RG - 0.85],
          [1.4, RG - 0.85],
          [0, RG - 0.02],
          [0, RG - 0.02],
        ],
        'merah',
        [0, 0.9, 1, 1],
        W1,
        0.06,
      );
      for (let k = 0; k < 4; k++) {
        const y = k * 3.12;
        F(
          [
            [-1.36, y + 0.05],
            [1.36, y + 0.05],
            [1.36, y + 2.9],
            [-1.36, y + 2.9],
          ],
          'pintu',
          [0, 0, 1, 1],
          kk(0.8),
          0.08,
        );
        if (k) {
          const z = zg + h * 0.78;
          bx('terakota', -0.1, y - 0.16, z, 2.7, 0.16, 1.45, kk(0.72), '');
          bx('bersih', -0.1, y - 0.3, zg + h * 1.5, 2.8, 0.72, 0.09, W1, '');
          for (const s of [-1.42, 1.22]) bx('bersih', s, y - 0.3, z, 0.09, 0.72, 1.45, kk(0.96), '');
          bx('merah', -0.1, y + 0.86, zg + h * 1.5, 2.8, 0.05, 0.05, W1, 'b');
          for (const s of [-1.45, -0.1, 1.25]) bx('merah', s, y + 0.42, zg + h * 1.5, 0.05, 0.46, 0.05, W1, 'bt');
        }
      }
      bx('beton', -0.1, 11.75, zg + h * 0.75, 2.95, 0.32, 1.5, kk(0.72), '');
      for (let k = 0; k < 3; k++) {
        const y = k * 3.12,
          um = [0, 1, 2, 3].map(() => uR('merah', 0.5, 0.5)),
          T0 = (a, b, z, wd) => {
            const e = wd / 2,
              r4 = (d0, d1, zz) => [
                [a[0], a[1] + d0, zz],
                [b[0], b[1] + d0, zz],
                [b[0], b[1] + d1, zz],
                [a[0], a[1] + d1, zz],
              ];
            face(
              q,
              [
                [a[0], a[1] + 0.1, z - e],
                [b[0], b[1] + 0.1, z - e],
                [b[0], b[1] + 0.1, z + e],
                [a[0], a[1] + 0.1, z + e],
              ],
              kk(0.42),
              [0, 1, 0],
              um,
            );
            face(
              q,
              [
                [a[0], a[1] - 0.1, z - e],
                [b[0], b[1] - 0.1, z - e],
                [b[0], b[1] - 0.1, z + e],
                [a[0], a[1] - 0.1, z + e],
              ],
              kk(0.22),
              [0, -1, 0],
              um,
            );
            for (const o of [-e, e])
              for (const n of [N, N.map(v => -v)]) {
                face(q, r4(-0.14, 0.16, z + o), kk(0.46), n, um);
                face(q, r4(0.86, 0.94, z + o), kk(0.5), n, um);
                face(q, r4(0.48, 0.53, z + o), kk(0.5), n, um);
              }
          };
        T0([1.5, y], [4.1, y + 1.5], zg + h * 1.35, 0.75);
        T0([4.1, y + 1.55], [1.5, y + 3.05], zg + h * 0.5, 0.75);
        const m = kk(0.46);
        bx('merah', 4.65, y + 1.46, zg + h * 0.92, 1.1, 0.08, 1.7, m, '');
        bx('merah', 5.18, y + 2.36, zg + h * 0.92, 0.05, 0.07, 1.7, m, '');
        bx('merah', 5.18, y + 1.54, zg + h * 0.92, 0.03, 0.44, 1.7, m, '');
      }
      for (const [a, z] of [
        [1.42, 1.78],
        [5.15, 1.78],
        [5.15, 0.1],
      ])
        bx('merah', a, 0, zg + h * z, 0.09, z > 1 ? 10.2 : 8.8, 0.09, kk(0.7), 'b');
      for (let i = 0; i < 3; i++) bx('beton', (i - 1) * 6.2, 0, h * (L + 0.8), 6.2, 0.13, 1.7, kk(R(0.5, 0.56)), 'b');
      // atap: tepi bergerigi, pendek di atas teluk, panjang di atas lajur
      const zz = [M - 0.05];
      for (let i = 0; i < 3; i++) zz.push(M + PP * i + 2.62, i === 2 ? L + 0.7 : M + PP * (i + 1));
      const nR = s => norm([s * kS, 1, 0]),
        u0 = rnd(),
        le = x => Math.hypot(x, kS * x) / 10.04;
      for (const s of [-1, 1]) {
        const us = rnd();
        for (let i = 0; i < zz.length - 1; i++) {
          const a = h * zz[i],
            b = h * zz[i + 1],
            e = i % 2 ? w + ov : w + 0.18,
            E = s * e,
            y = yR(e) + 0.1,
            U = z => z / 12 + us + u0,
            kt = kk(R(0.95, 1.04)),
            kb = kt.map(v => v * 0.92);
          quad(
            D.r,
            [
              [0, RG + 0.1, a],
              [0, RG + 0.1, b],
              [E, y, b],
              [E, y, a],
            ],
            nR(s),
            [
              [U(a), 1],
              [U(b), 1],
              [U(b), 1 - le(e)],
              [U(a), 1 - le(e)],
            ],
            [kt, kt, kb, kb],
          );
          const T1 = [0, 1, 2, 3].map(() => uR('terakota', 0.5, 0.5));
          face(
            q,
            [
              [E, y, a],
              [E, y, b],
              [E, y - 0.2, b],
              [E, y - 0.2, a],
            ],
            kk(0.95),
            [s, 0, 0],
            T1,
          );
          if (i % 2) {
            face(
              q,
              [
                [s * (w - 0.1), yR(w - 0.1) - 0.1, a],
                [s * (w - 0.1), yR(w - 0.1) - 0.1, b],
                [E, y - 0.2, b],
                [E, y - 0.2, a],
              ],
              kk(0.5),
              [0, -1, 0],
              T1,
            );
            for (const c of [a, b])
              face(
                q,
                [
                  [s * w, yR(w) + 0.1, c],
                  [E, y, c],
                  [E, y - 0.2, c],
                  [s * w, yR(w) - 0.1, c],
                ],
                kk(0.8),
                [0, 0, c === a ? -h : h],
                T1,
              );
          }
        }
        const zu = h * (L + 0.7),
          T1 = [0, 1, 2, 3].map(() => uR('terakota', 0.5, 0.5)),
          e = w + ov;
        face(
          q,
          [
            [0, RG + 0.12, zu],
            [s * e, yR(e) + 0.12, zu],
            [s * e, yR(e) - 0.16, zu],
            [0, RG - 0.16, zu],
          ],
          kk(1.05),
          N,
          T1,
        );
        face(
          q,
          [
            [0, RG - 0.12, h * L],
            [0, RG - 0.12, zu],
            [s * e, yR(e) - 0.14, zu],
            [s * e, yR(e) - 0.14, h * L],
          ],
          kk(0.55),
          [0, -1, 0],
          T1,
        );
      }
      bx('bersih', 0, RG + 0.03, (h * (M + L + 0.7)) / 2, 0.34, 0.14, L + 0.7 - M, [0.56, 0.4, 0.37]);
    }
    for (const s of [-1, 1])
      for (let i = 0; i < 8; i++) bx('beton', s * (w + 1.25), 0, (i - 3.5) * 6, 2.5, 0.13, 6, kk(R(0.5, 0.57)), 'b');
    // teras masuk beratap di sisi x-
    bx('beton', -w - 3.4, 3.0, 0, 5, 0.36, 6.2, kk(0.8), '');
    for (const e of [-2.7, 2.7])
      for (const x of [-w - 5.5, -w - 2.6]) bx('merah', x, 0, e, 0.42, 3.0, 0.42, W1, 'bt', 0.7);
    bx('beton', -w - 3.5, 0, 0, 5.6, 0.3, 6.6, W1, 'b');
    bx('beton', -w - 6.5, 0, 0, 0.5, 0.15, 6.6, W1, 'b');
  }
  const DORM = [...GEDUNG, ...PUTRI];

  Object.assign(bersama, { DORM, D });
}
