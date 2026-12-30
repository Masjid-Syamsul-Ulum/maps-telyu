// Atap dan tepi gedung FIT. Dipakai gedung.js: atapFit() untuk AC, tandon, dan deretan di atap,
// lalu kanopiFit() untuk kanopi pintu dan teras atap seng merah
import { FIT, kot } from './denah.js';

export async function atapFit({ C, D, H, HIJAU, K }) {
  await K.jeda();
  {
    const p = [
      [-412, 430],
      [-392, 446],
      [-404, 478],
      [-424, 462],
    ];
    D.gedung(p, H, H + 4, '#9fb5a9', { atap: '#a9a69d' });
    D.bibir(p, H + 3.8, H + 4.5, 0.3, HIJAU);
    for (let i = 0; i < 4; i++) {
      const f = D.mukaKe(p, i, H);
      D.deret(f, Math.round(f.L / 3), 2, 1, 1.5, { kaca: '#23292d' });
    }
    D.kotak(-368, 438, 14, 9, H, H + 3.4, 0.7, '#a4a9ab');
  }
  // isi atap FIT: AC luar berderet di belakang bibir, tandon, pipa, dan atap seng tambahan
  await K.jeda();
  {
    const ac = (x, z, r, y = H) => {
      D.kotak(x, z, 0.95, 0.42, y + 0.12, y + 0.92, r, '#c9cac5');
      D.kotak(x - Math.sin(r) * 0.22, z + Math.cos(r) * 0.22, 0.56, 0.03, y + 0.24, y + 0.8, r, '#33373a');
    };
    for (const [i, a, b, d] of [
      [8, 1, 9, -1.4],
      [7, 2, 14, -1.6],
      [4, 3, 12, -1.5],
      [10, 2, 8, -1.5],
    ]) {
      const f = D.mukaKe(FIT, i),
        r = Math.atan2(FIT[(i + 1) % FIT.length][1] - FIT[i][1], FIT[(i + 1) % FIT.length][0] - FIT[i][0]);
      for (let u = a; u < Math.min(b, f.L - 1); u += 1.35) ac(...f.titik(u, d), r);
    }
    D.limas(
      [
        [-392, 452],
        [-380, 460],
        [-388, 472],
        [-400, 464],
      ],
      H + 2.6,
      0.9,
      '#7d5a50',
      { b: 'seng', lebih: 0.5, pelana: true, ujung: '#9aa09e' },
    );
    D.dinding(
      [
        [-391, 453],
        [-381, 460],
        [-388, 471],
        [-399, 464],
      ],
      H,
      H + 2.6,
      '#a9c4b8',
    );
    for (const [x, z] of [
      [-374, 446],
      [-372.2, 447],
      [-371, 444.6],
    ])
      D.tabung(x, z, 0.75, H + 3.4, H + 5.1, '#c4572f', { n: 10 });
    for (const [a, b] of [
      [
        [-376, 452],
        [-392, 449],
      ],
      [
        [-370, 436],
        [-384, 442],
      ],
    ])
      D.balok([a[0], H + 0.25, a[1]], [b[0], H + 0.25, b[1]], 0.11, '#9b9f9f');
  }
  if (!K.ringkas) {
    await K.jeda(); // atap FIT: deretan AC di balik lis hijau, talang kabel, lembar seng karatan, dan noda genangan
    const h = (a, b) => {
      const v = Math.sin(a * 12.99 + b * 78.23 + 5) * 43758.5;
      return v - Math.floor(v);
    };
    for (const [i, a, b, d] of [
      [5, 1, 13, -1.2],
      [6, 2, 26, -1.3],
      [9, 1, 9, -1.2],
    ]) {
      const f = D.mukaKe(FIT, i),
        r = Math.atan2(FIT[(i + 1) % FIT.length][1] - FIT[i][1], FIT[(i + 1) % FIT.length][0] - FIT[i][0]);
      for (let u = a, k = 0; u < Math.min(b, f.L - 1); u += 1.05 + (h(i, k) < 0.2 ? 2.2 : 0), k++) {
        const [x, z] = f.titik(u, d - 0.15 * h(k, i)),
          c = [0.52, 0.52, 0.49].map(v => v * (0.72 + 0.36 * h(k, i + 9))),
          y = H + 0.75;
        D.kotak(x, z, 0.85, 0.34, y, y + 0.62, r, c);
        D.kotak(x + Math.sin(r) * 0.18, z - Math.cos(r) * 0.18, 0.5, 0.03, y + 0.08, y + 0.56, r, '#2f3335');
        D.kotak(x, z, 0.7, 0.1, H, y, r, '#6f7476', { atap: false });
      }
      const P = f.titik(a, d - 0.5),
        Q = f.titik(Math.min(b, f.L - 1), d - 0.5);
      D.balok([P[0], H + 0.18, P[1]], [Q[0], H + 0.18, Q[1]], 0.14, '#83796c');
    }
    for (const [x, z, w, l, r, c] of [
      [-381, 449, 9, 4.2, 0.62, '#6f4a3d'],
      [-374, 455, 6, 3.4, 0.62, '#8b8f8d'],
      [-360, 446, 5, 7, 0.3, '#7a5244'],
      [-399, 484, 6, 5, 0.9, '#6f4a3d'],
    ]) {
      const s = D.sudut(x, z, w, l, r);
      D.bidang(
        'seng',
        s.map((q, k) => [q[0], H + (k < 2 ? 2.0 : 2.45), q[1]]),
        [0, 1, 0],
        C(c),
      );
      for (const q of s) D.kotak(q[0], q[1], 0.09, 0.09, H, H + 2.1, r, '#73787a', { atap: false });
      D.dinding(D.sudut(x, z, w - 0.8, l - 0.8, r), H, H + 1.95, '#a7b3aa');
    }
  }
}

export async function kanopiFit({ C, D, K }) {
  // kanopi putih miring di pintu FIT
  await K.jeda();
  {
    const q = [
      [-362, 459, 7.4],
      [-345, 452.6, 7.8],
      [-341, 463, 6.2],
      [-355, 470, 5.6],
    ];
    if (K.ringkas)
      D.bidang(
        'seng',
        q.map(([x, z, y]) => [x, y, z]),
        [0, 1, 0],
        C('#d9dbd9'),
      );
    else {
      // cat putihnya terkelupas, digantung batang tarik ke dinding
      const m = (u, v) =>
          [0, 1, 2].map(k => (q[0][k] * (1 - u) + q[1][k] * u) * (1 - v) + (q[3][k] * (1 - u) + q[2][k] * u) * v),
        t = (u, v, d = 0) => {
          const a = m(u, v);
          return [a[0], a[2] + d, a[1]];
        },
        nu = 40,
        nv = 14,
        h2 = (a, b) => {
          const v = Math.sin(a * 12.99 + b * 78.23 + 3) * 43758.5;
          return v - Math.floor(v);
        };
      for (let i = 0; i < nu; i++)
        for (let j = 0; j < nv; j++) {
          const h = h2(i, j) * 0.4 + h2((i + (j >> 1)) >> 2, (j >> 1) + 40) * 0.6,
            k = h < 0.3 ? 0.27 + 0.25 * h : 0.4 + 0.14 * h,
            w = [k * 0.985, k, k * 1.01],
            s = (a, b) =>
              t(
                (a + (a && a < nu ? (h2(a, b + 60) - 0.5) * 0.46 : 0)) / nu,
                (b + (b && b < nv ? (h2(b + 70, a) - 0.5) * 0.46 : 0)) / nv,
              );
          D.bidang('tembok', [s(i, j), s(i + 1, j), s(i + 1, j + 1), s(i, j + 1)], [0, 1, 0], w);
        }
      for (let i = 0; i <= 6; i++) D.balok(t(i / 6, 0, 0.03), t(i / 6, 1, 0.03), 0.07, '#8f9390');
      const g = D.mukaKe(FIT, 8),
        A = g.titik(0),
        E = g.titik(1);
      for (const [u, v] of [
        [0.2, 0.75],
        [0.5, 0.85],
        [0.8, 0.75],
      ]) {
        const a = t(u, v, 0.05),
          o = t(u, 0),
          s = (o[0] - A[0]) * (E[0] - A[0]) + (o[2] - A[1]) * (E[1] - A[1]),
          P = g.titik(s, 0.3),
          y = o[1] + 5.2;
        D.balok(a, [P[0], y, P[1]], 0.09, '#b9bcba');
        g.kotak(s - 0.16, s + 0.16, y - 0.2, y + 0.2, 0.05, '#8f9390', { mulai: 0.34 });
      } /* ujung atas batang tertanam di dinding FIT */
    }
    D.bidang(
      'tembok',
      q.map(([x, z, y]) => [x, y - 0.5, z]),
      [0, -1, 0],
      C('#a9acab'),
    );
    for (let i = 0; i < 4; i++) {
      const a = q[i],
        b = q[(i + 1) % 4];
      D.bidang(
        'tembok',
        [
          [a[0], a[2] - 0.5, a[1]],
          [b[0], b[2] - 0.5, b[1]],
          [b[0], b[2], b[1]],
          [a[0], a[2], a[1]],
        ],
        [(a[0] + b[0]) / 2 + 351, 0, (a[1] + b[1]) / 2 - 461],
        C('#c9ccca'),
      );
    }
    for (const [x, z, y] of q.slice(2))
      D.tabung(x + (x < -350 ? 1.2 : -1.2), z - 1.2, 0.3, 0, y - 0.5, '#9da2a4', { n: 8, tutup: false });
    D.dinding(kot(-359, 455.6, -346, 457), 0, 3.2, '#1f262b', { b: 'kaca' });
  }
  // teras atap seng merah tua di sisi luar FIT
  await K.jeda();
  for (let i = 3; i < 6; i++) {
    await K.jeda();
    const f = D.mukaKe(FIT, i),
      a = f.titik(0, 5),
      b = f.titik(f.L, 5),
      c = f.titik(f.L),
      d = f.titik(0);
    D.bidang(
      'seng',
      [
        [a[0], 2.7, a[1]],
        [b[0], 2.7, b[1]],
        [c[0], 3.4, c[1]],
        [d[0], 3.4, d[1]],
      ],
      [0, 1, 0],
      C('#8a5f55'),
    );
    for (let u = 1; u < f.L; u += 4) {
      const p = f.titik(u, 4.7);
      D.kotak(...p, 0.12, 0.12, 0, 2.7, 0, '#8d9092', { atap: false });
    }
  }
}
