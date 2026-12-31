// Gedung di sisi tengah kampus: Techno Park di tepi kolam dan gedung bundar di bukitnya. Dipanggil tengah.js.
import { undi } from '../perkakas/fasad.js';
import { PI, PB, LUAR, DALAM, LANTAI, lingkar, PT, TG, TGr, TGa, TGw, keTangga } from './tengah-denah.js';
const BTP1 = [
    [-77.6, 96.2],
    [-49.4, 96],
    [-49.4, 136.2],
    [-77.6, 136.4],
  ],
  BTP2 = [
    [-77.6, 145.3],
    [-49.4, 145.3],
    [-49.4, 165.8],
    [-77.6, 165.8],
  ];

// Bandung Techno Park: lantai atas berbilah mendatar menggantung di atas lantai bawah berkaca, atap rumput kering
export async function techno(K) {
  const D = K.daerah('techno'),
    { R, C } = K,
    AB = '#aeb2b2',
    H = 8.2;
  await K.jeda();
  for (const [p, n] of [
    [BTP1, 9],
    [BTP2, 5],
  ]) {
    await K.jeda();
    const dalam = D.geser(p, -1.7);
    D.dinding(dalam, 0, 3.3, '#8e8f8c');
    D.plat(p, 3.3, '#7c7d7a', { turun: true });
    D.dinding(D.geser(p, -0.25), 3.3, 7.1, '#5d6164', { kaki: 1 });
    for (const i of [0, 2, 3]) {
      const f = D.mukaKe(p, i),
        L = f.L,
        m = Math.round(L / 4.4);
      f.kotak(0, L, 3.3, 4.2, 0.02, AB, { b: 'bilah', mulai: -0.3 });
      f.kotak(0, L, 6.7, H, 0.1, '#b9bcbb', { mulai: -0.3 });
      for (let k = 0; k < m; k++) {
        const a = (L * k) / m,
          b = (L * (k + 1)) / m;
        f(a + 0.3, b - 0.3, 4.2, 6.7, '#232b30', { b: 'kaca', maju: -0.2 });
        for (let j = 0; j < 5; j++)
          if ((k * 3 + j * 2) % 7 !== 1)
            f.kotak(
              a + (b - a) * [0, 0, 0.22, 0, 0.09][(j * 3 + k) % 5],
              b - (b - a) * [0.17, 0, 0, 0, 0.06][(j + k * 2) % 5],
              4.24 + j * 0.49,
              4.65 + j * 0.49,
              0.14,
              (j * 5 + k * 3) % 4 ? '#eceeed' : '#dcdfde',
              { mulai: -0.1 },
            );
        f.kotak(a - 0.06, a + 0.06, 4.2, 6.7, 0.12, AB, { mulai: -0.2 });
      }
      const g = D.mukaKe(dalam, i),
        q = Math.round(g.L / 3.6);
      for (let k = 0; k < q; k++) {
        const a = (g.L * (k + 0.1)) / q,
          b = (g.L * (k + 0.9)) / q;
        g(a, b, k % 3 ? 0.9 : 0.05, 2.7, '#20262a', { b: 'kaca' });
        g(a, b, 1.75, 1.8, '#c9cac8', { maju: 0.06 });
      }
      for (let k = 0; k <= m; k += 2) {
        const [x, z] = f.titik(Math.min(L - 0.4, Math.max(0.4, (L * k) / m)), -0.45);
        D.tabung(x, z, 0.17, -0.2, 3.3, '#8a3a34', { n: 8, tutup: false });
      }
    }
    // rumput: petak bergelombang dengan warna yang berubah-ubah
    const [a, , c] = p,
      x0 = a[0] + 0.5,
      x1 = c[0] - 0.5,
      z0 = Math.min(a[1], p[1][1]) + 0.5,
      z1 = c[1] - 0.5,
      nx = 7,
      nz = n + 2,
      t = (i, j) => (i && j && i < nx && j < nz ? 0.35 + 0.28 * Math.sin(i * 2.1 + j * 1.3) : 0.1),
      W = (i, j) => {
        const k = 0.5 + 0.5 * Math.sin(i * 1.7 + Math.cos(j * 0.9 + p[0][1]) * 2.2),
          q = C('#9c8358'),
          e = C('#a1865c'),
          h = C('#958157');
        return q.map((v, m) => v * (1 - k) + (j % 3 ? e : h)[m] * k);
      };
    for (let i = 0; i < nx; i++)
      for (let j = 0; j < nz; j++) {
        const P = [
          [i, j],
          [i + 1, j],
          [i + 1, j + 1],
          [i, j + 1],
        ].map(([u, v]) => [
          x0 + ((x1 - x0) * u) / nx,
          H - 0.35 + t(u, v) + 1.3 * Math.sin(PI * Math.min(1, (u / nx) * 0.95)),
          z0 + ((z1 - z0) * v) / nz,
        ]);
        D.bidang('atapkebun', P, [0, 1, 0], W(i, j), { uv: P.map(q => [q[0] / 9, q[2] / 9]) });
      }
    D.bibir(D.geser(p, -0.02), H - 0.4, H, 0.3, '#c4c6c4');
    // sisi utara (foto 373-382): lereng rumput dari tanah, lis beton bertepi merah dengan talang gelap, lereng lagi sampai atap; ujungnya tembok beton miring
    const za = p[0][1] + 0.4,
      zb = p[2][1] - 0.4,
      nl = Math.round((zb - za) / 3.4),
      lereng = (xa, ya, xb, yb, k0) => {
        for (let i = 0; i < 3; i++)
          for (let j = 0; j < nl; j++) {
            const Y = (u, v) => ya + ((yb - ya) * u) / 3 + (u % 3 ? 0.22 * (undi(u, v, za) - 0.5) : 0),
              P = [
                [i, j],
                [i + 1, j],
                [i + 1, j + 1],
                [i, j + 1],
              ].map(([u, v]) => [xa + ((xb - xa) * u) / 3, Y(u, v), za + ((zb - za) * v) / nl]),
              w = C('#5d8034', k0 * (0.86 + 0.3 * undi(i, j, zb)));
            D.bidang('atapkebun', P, [0.5, 1, 0], w, { uv: P.map(q => [q[0] / 9, q[2] / 9]) });
          }
      };
    lereng(-30.6, -0.1, -40.8, 4.4, 1);
    lereng(-42.2, 5.7, -50.2, H + 0.15, 1.08);
    const l = D.muka([-40.8, za], [-40.8, zb], 0, 1);
    D.dinding(
      [
        [-40.8, za],
        [-40.8, zb],
      ],
      4.2,
      4.75,
      '#d2d3cd',
      { tutup: false, sisi: 1 },
    );
    D.plat(
      [
        [-40.7, za],
        [-40.7, zb],
        [-42.3, zb],
        [-42.3, za],
      ],
      4.75,
      '#4a4a45',
    );
    const [s0, s1] = l.titik(0)[1] < l.titik(l.L)[1] ? [0, l.L] : [l.L, 0],
      mk = D.muka([-42.2, za], [-42.2, zb], 0, 1);
    if (mk.N[0] > 0) {
      mk(0, mk.L, 4.75, 5.35, '#2c2d2b');
      mk.kotak(0, mk.L, 5.3, 5.75, 0.5, '#d6d6d0');
    }
    D.kotak(-40.75, (za + zb) / 2, 0.34, zb - za, 4.7, 4.92, 0, '#b8402e');
    for (const [z, e] of [
      [za, -1],
      [zb, 1],
    ]) {
      const t0 = z + e * 0.55,
        U = [
          [-49.4, 9.2],
          [-41, 5.7],
          [-29.6, 0.7],
        ],
        N = [0, 0, e];
      for (let i = 0; i < 2; i++) {
        const [a, ha] = U[i],
          [b, hb] = U[i + 1];
        for (const [zz, m] of [
          [t0, N],
          [z, N.map(v => -v)],
        ])
          D.bidang(
            'tembok',
            [
              [a, -0.3, zz],
              [b, -0.3, zz],
              [b, hb, zz],
              [a, ha, zz],
            ],
            m,
            C('#c9c8c0'),
            { gelap: [0.78, 0.78, 1, 1] },
          );
        D.bidang(
          'tembok',
          [
            [a, ha, z],
            [b, hb, z],
            [b, hb, t0],
            [a, ha, t0],
          ],
          [0, 1, 0],
          C('#dcdbd4'),
        );
      }
      D.dinding(D.sudut(-29.6, z + e * 0.27, 0.1, 0.55), -0.3, 0.7, '#c9c8c0');
    }
    const pintu = D.muka([-46.6, za - 0.57], [-44.8, za - 0.57], 0, 1),
      arahPintu = pintu.N[2] < 0 ? pintu : D.muka([-46.6, za - 0.57], [-44.8, za - 0.57], 0, -1);
    arahPintu(0, 1.8, 0, 2.3, '#33363a');
    // kotak putih kembar dengan tandon di atas rumput
    for (const k of n > 6 ? [0.22, 0.5, 0.78] : [0.35, 0.7]) {
      const z = p[0][1] + (p[2][1] - p[0][1]) * k;
      D.kotak(-52.6, z, 3.4, 4.2, H, H + 2.3, 0, '#d8d8d2');
      D.kotak(-52.6, z, 3.9, 4.7, H + 2.3, H + 2.45, 0, '#bcbcb6', { bawah: true });
      for (const e of [-1, 1]) D.tabung(-53, z + e * 0.95, 0.62, H + 2.4, H + 3.9, '#d5d3c8', { n: 10 });
    }
  }
  // gudang seng pucat, selokan batu, dan patok kawat di tepi jalan (foto 378-383)
  await K.jeda();
  D.kotak(-26.5, 130, 3, 6.5, 0, 2.5, 0, '#c3c8c6', { b: 'seng' });
  D.kotak(-26.5, 130, 3.3, 6.8, 2.5, 2.62, 0, '#9ea4a3');
  for (const e of [-1, 1]) D.kotak(-22.2, 143 + e * 0.75, 15, 0.4, -0.2, 0.22, 0, '#8d8a80');
  D.plat(
    [
      [-29.7, 142.4],
      [-14.7, 142.4],
      [-14.7, 143.6],
      [-29.7, 143.6],
    ],
    0.035,
    '#3b3d36',
  );
  {
    let q = null;
    for (let z = 110; z < 149; z += 3.2) {
      const x = -1.7 - (z - 100) * 0.2 - 4.6;
      if (Math.abs(z - 143) < 1.4) {
        q = null;
        continue;
      }
      D.kotak(x, z, 0.12, 0.12, -0.1, 0.85, 0, '#26282a');
      if (q) for (const y of [0.4, 0.75]) D.balok([q[0], y, q[1]], [x, y, z], 0.02, '#5b5e5c');
      q = [x, z];
    }
  }
  return D.jadi();
}

// gedung bundar: cincin beratap panel putih miring keluar, kaca di bawahnya, tugu lonjong dari tengah
export async function bundar(K) {
  const D = K.daerah('bundar'),
    { C, R } = K,
    n = 48,
    y0 = LANTAI,
    P3 = (f, t, y, k = 0) => {
      const p = f(t),
        a = Math.atan2(p[1] - PB[1], p[0] - PB[0]);
      return [p[0] + Math.cos(a) * k, y, p[1] + Math.sin(a) * k];
    },
    ub = i => (i / n) * 2 * PI,
    tepi = t => y0 + 5.5 + 0.2 * Math.cos(t);
  await K.jeda();
  for (let i = 0; i < n; i++) {
    await K.jeda();
    const a = ub(i),
      b = ub(i + 1),
      m = (a + b) / 2,
      N = [Math.cos(m + 0.3), 0, Math.sin(m + 0.3)],
      k = R(0.93, 1.05);
    D.bidang(
      'kaca',
      [P3(LUAR, a, y0, -1.5), P3(LUAR, b, y0, -1.5), P3(LUAR, b, y0 + 3.9, -1.5), P3(LUAR, a, y0 + 3.9, -1.5)],
      N,
      C('#1d2326'),
    );
    if (i % 2 === 0) {
      const q = P3(LUAR, a, 0, -0.7);
      D.tabung(q[0], q[2], 0.12, y0 - 0.1, y0 + 3.9, '#c6c8c8', { n: 6, tutup: false });
      const w = P3(LUAR, a, 0, -1.45);
      D.kotak(w[0], w[2], 0.12, 0.12, y0, y0 + 3.9, a, '#d2d3d2', { atap: false });
    }
    D.bidang(
      'tembok',
      [P3(LUAR, a, y0 + 3.9, -2), P3(LUAR, b, y0 + 3.9, -2), P3(LUAR, b, y0 + 3.9, 0), P3(LUAR, a, y0 + 3.9, 0)],
      [0, -1, 0],
      C('#8f918f'),
    );
    const A = P3(LUAR, a, y0 + 3.9, 0),
      B = P3(LUAR, b, y0 + 3.9, 0),
      E = P3(LUAR, b, tepi(b), 0.5),
      F = P3(LUAR, a, tepi(a), 0.5);
    D.bidang('bilah', [A, B, E, F], N, C('#565c60', k), {
      uv: [
        [i, 0],
        [i + 1, 0],
        [i + 1, 1.7],
        [i, 1.7],
      ],
    });
    // atap dari tepi luar ke bukaan tengah, berpanel
    for (let j = 0; j < 4; j++) {
      const f = (t, u) => {
        const p = P3(LUAR, t, 0, 0.5),
          q = P3(DALAM, t, 0, 0);
        return [p[0] + (q[0] - p[0]) * u, tepi(t) - 0.9 * u, p[2] + (q[2] - p[2]) * u];
      };
      D.bidang(
        'granit',
        [f(a, j / 4), f(b, j / 4), f(b, (j + 1) / 4), f(a, (j + 1) / 4)],
        [0, 1, 0],
        C('#e9ebe9', R(0.94, 1.03)),
        {
          uv: [
            [i / 2, j / 2],
            [(i + 1) / 2, j / 2],
            [(i + 1) / 2, (j + 1) / 2],
            [i / 2, (j + 1) / 2],
          ],
        },
      );
    }
    const q = (t, y) => {
      const p = DALAM(t);
      return [p[0], y, p[1]];
    };
    D.bidang('kaca', [q(a, y0), q(b, y0), q(b, tepi(b) - 0.9), q(a, tepi(a) - 0.9)], [-N[0], 0, -N[2]], C('#2a3236'));
  }
  // tugu: penampang lonjong, mengecil ke atas; sirip setengah tinggi di sisi utara
  await K.jeda();
  const tugu = (c, a, b, y1, k, m) => {
    const s = 20,
      e = (t, y) => {
        const f = 1 - ((1 - k) * (y - y0)) / (y1 - y0);
        return [c[0] + Math.cos(t) * a * f, y, c[1] + Math.sin(t) * b * f];
      },
      lap = Math.round((y1 - y0) / 1.9);
    for (let j = 0; j < lap; j++) {
      const u = y0 + ((y1 - y0) * j) / lap,
        v = y0 + ((y1 - y0) * (j + 1)) / lap,
        w = R(0.94, 1.03);
      for (let i = 0; i < s; i++) {
        const A = (i / s) * 2 * PI,
          B = ((i + 1) / s) * 2 * PI,
          N = [Math.cos((A + B) / 2) / a, 0, Math.sin((A + B) / 2) / b],
          l = Math.hypot(N[0], N[2]);
        D.bidang(
          'tembok',
          [e(A, u), e(B, u), e(B, v - 0.07), e(A, v - 0.07)],
          N.map(q => q / l),
          C('#dde0e0', w),
        );
        D.bidang(
          'tembok',
          [e(A, v - 0.07), e(B, v - 0.07), e(B, v), e(A, v)],
          N.map(q => q / l),
          C('#7f8585'),
        );
      }
    }
    D.plat(
      Array.from({ length: s }, (_, i) => {
        const p = e((i / s) * 2 * PI, y1);
        return [p[0], p[2]];
      }),
      y1,
      '#9da1a1',
    );
  };
  await K.jeda();
  tugu([-106.8, 181.9], 1.75, 3.1, y0 + 31, 0.52);
  tugu([-105.6, 184.5], 1.5, 2.3, y0 + 13.5, 0.8);
  D.tabung(-106.8, 181.9, 0.05, y0 + 31, y0 + 34.5, '#8a8d8e', { n: 5 });
  // tepi pelataran, dinding penahan, dan lereng rumput
  await K.jeda();
  const ring = (r0, y, r1, yy, a, b, bh, w) => {
    const A = lingkar(PT, r0, a, b, 30),
      B = lingkar(PT, r1, a, b, 30);
    for (let i = 0; i < 30; i++)
      D.bidang(
        bh,
        [
          [A[i][0], y, A[i][1]],
          [A[i + 1][0], y, A[i + 1][1]],
          [B[i + 1][0], yy, B[i + 1][1]],
          [B[i][0], yy, B[i][1]],
        ],
        [B[i][0] - A[i][0], 6, B[i][1] - A[i][1]],
        C(w),
      );
  };
  await K.jeda();
  for (const [r0, y, r1, yy, w] of [
    [21.4, LANTAI, 24.6, 3.9, '#64833a'],
    [24.6, 3.9, 28, 1.9, '#5a7a34'],
    [28, 1.9, 31.8, -0.08, '#54702f'],
  ]) {
    ring(r0, y, r1, yy, TG + 28, TG + 295, 'rumput', w);
    const k = r => 21.4 + (r - 21.4) * 0.48;
    ring(k(r0), y, k(r1), yy, TG - 65, TG - 28, 'rumput', w);
  } // di belakang naungan sepeda lerengnya lebih curam
  {
    const q = (r, y) => {
        const p = lingkar(PT, r, TG - 65, TG - 65, 1)[0];
        return [p[0], y, p[1]];
      },
      a = ((TG - 65) * PI) / 180;
    for (const e of [-1, 1])
      D.bidang(
        'tembok',
        [q(21.4, LANTAI + 0.3), q(32, 0.3), q(32, -0.3), q(21.4, -0.3)],
        [-Math.sin(a) * e, 0, Math.cos(a) * e],
        C('#cfcec7'),
      );
  }
  await K.jeda();
  const bibir = (r, a, b, h, w, wr) => {
    const A = lingkar(PT, r, a, b, 26),
      B = lingkar(PT, r + w, a, b, 26);
    for (let i = 0; i < 26; i++) {
      const y1 = LANTAI + h,
        q = (p, y) => [p[0], y, p[1]],
        o = [A[i][0] - PT[0], 0, A[i][1] - PT[1]];
      D.bidang('tembok', [q(A[i], y1), q(A[i + 1], y1), q(B[i + 1], y1), q(B[i], y1)], [0, 1, 0], C(wr));
      D.bidang(
        'tembok',
        [q(A[i], LANTAI), q(A[i + 1], LANTAI), q(A[i + 1], y1), q(A[i], y1)],
        o.map(v => -v),
        C(wr, 0.86),
      );
      D.bidang(
        'tembok',
        [q(B[i], LANTAI - 0.4), q(B[i + 1], LANTAI - 0.4), q(B[i + 1], y1), q(B[i], y1)],
        o,
        C(wr, 0.8),
      );
    }
  };
  await K.jeda();
  bibir(20.8, TG + 28, TG + 95, 0.45, 0.7, '#d9d9d3', [0.36, 0.055, 0.03]);
  bibir(20.8, TG - 95, TG - 28, 0.45, 0.7, '#d9d9d3', [0.36, 0.055, 0.03]);
  // tangga beton lebar: anak tangganya rata dari pipi ke pipi, pipinya tembok putih miring bertepi merah
  {
    const n = K.ringkas ? 12 : 24,
      [m0, m1] = TGa,
      U = [Math.cos(TGr), 0, Math.sin(TGr)],
      q = (m, e, y) => {
        const p = keTangga(m, e);
        return [p[0], y, p[1]];
      };
    for (let i = 0; i < n; i++) {
      const a = m0 + ((m1 - m0) * i) / n,
        b = m0 + ((m1 - m0) * (i + 1)) / n,
        y = LANTAI * (1 - i / n),
        z = LANTAI * (1 - (i + 1) / n),
        k = 0.94 + 0.1 * undi(i, 3);
      D.bidang('tembok', [q(a, -TGw, y), q(a, TGw, y), q(a, TGw, z), q(a, -TGw, z)], U, C('#5c5a54', k));
      D.bidang('tembok', [q(a, -TGw, z), q(a, TGw, z), q(b, TGw, z), q(b, -TGw, z)], [0, 1, 0], C('#a9a79e', k));
    }
    await K.jeda();
    for (const e of [-1, 1]) {
      const S = [-Math.sin(TGr) * e, 0, Math.cos(TGr) * e],
        a = e * TGw,
        b = e * (TGw + 0.9),
        t = [
          [m0 - 0.6, LANTAI + 0.95],
          [m0 + 1, LANTAI + 0.95],
          [m1 + 0.6, 0.95],
        ];
      for (let i = 0; i < 2; i++) {
        const [m, h] = t[i],
          [o, g] = t[i + 1];
        for (const [d, N] of [
          [a, S.map(v => -v)],
          [b, S],
        ])
          D.bidang('tembok', [q(m, d, -0.2), q(o, d, -0.2), q(o, d, g), q(m, d, h)], N, C('#dfdfda'));
        D.bidang(
          'tembok',
          [q(m, a - e * 0.08, h), q(o, a - e * 0.08, g), q(o, b + e * 0.08, g), q(m, b + e * 0.08, h)],
          [0, 1, 0],
          C([0.36, 0.055, 0.03]),
        );
      }
      D.bidang(
        'tembok',
        [q(m1 + 0.6, a, -0.2), q(m1 + 0.6, b, -0.2), q(m1 + 0.6, b, 0.95), q(m1 + 0.6, a, 0.95)],
        U,
        C('#dfdfda'),
      );
      // rumput mengisi sela pipi tangga dan lereng bukit
      const l = lingkar(PT, e > 0 ? 31.8 : 26.4, TG + e * 28, TG + e * 28, 1)[0],
        o = lingkar(PT, 21.4, TG + e * 28, TG + e * 28, 1)[0];
      D.bidang(
        'rumput',
        [[o[0], LANTAI, o[1]], q(m0, b, LANTAI), q(m1 + 0.4, b, 0.1), [l[0], -0.08, l[1]]],
        [0, 1, 0],
        C('#5a7a34'),
      );
    }
  }
  // pot tanaman besar dan papan merah kecil di pelataran
  await K.jeda();
  for (const a of [180, 198, 216, 236]) {
    await K.jeda();
    const p = lingkar(PT, 17.6, a, a, 1)[0];
    D.tabung(...p, 0.75, LANTAI, LANTAI + 0.7, '#8b8d8a', { n: 12, r1: 1 });
  }
  {
    const p = keTangga(17.6, -7);
    D.kotak(...p, 0.12, 2.6, LANTAI + 0.3, LANTAI + 1.5, TGr, '#b3282c');
  }
  return D.jadi();
}
