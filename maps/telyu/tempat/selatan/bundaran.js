// Bundaran: tugu dua bilah, tembok nama kampus, pagar keliling, dan kios seng di utaranya.
// Dipakai depan.js berurutan: tuguBundaran(), tembokNama(), kiosBundaran()
import { TUGU, PI, BUNDAR } from './denah.js';
import { rinci } from '../../perkakas/rinci.js';
import { diJalan } from '../../perkakas/simpang.js';
import { JALAN } from '../kampus.js';

export async function tuguBundaran({ C, D, K }) {
  // tugu dua bilah: satu kelabu, satu cokelat, di atas alas merah putih
  await K.jeda();
  {
    const [x, z] = TUGU;
    D.tabung(x, z, 1.5, 0, 1.1, '#b23a42', { n: 18 });
    D.tabung(x, z, 1.35, 1.1, 2.2, '#e8e8e4', { n: 18 });
    D.tabung(x, z, 2.6, 0, 0.35, '#8d8f90', { n: 22 });
    const bil = (s, w, h) => {
      const n = 12,
        f = i => {
          const t = i / n;
          return [s * (0.15 + 1.35 * Math.sin(PI * t) ** 0.8), 2.2 + t * h];
        };
      for (const e of [-0.22, 0.22])
        for (let i = 0; i < n; i++) {
          const [a, ya] = f(i),
            [b, yb] = f(i + 1);
          D.bidang(
            'logam',
            [
              [x + s * 0.12, ya, z + e],
              [x + a, ya, z + e * 0.4],
              [x + b, yb, z + e * 0.4],
              [x + s * 0.12, yb, z + e],
            ],
            [0, 0, e],
            C(w),
          );
        }
      for (let i = 0; i < n; i++) {
        const [a, ya] = f(i),
          [b, yb] = f(i + 1);
        D.bidang(
          'logam',
          [
            [x + a, ya, z - 0.09],
            [x + a, ya, z + 0.09],
            [x + b, yb, z + 0.09],
            [x + b, yb, z - 0.09],
          ],
          [s, 0, 0],
          C(w, 0.85),
        );
        D.bidang(
          'logam',
          [
            [x + s * 0.12, ya, z - 0.22],
            [x + s * 0.12, ya, z + 0.22],
            [x + s * 0.12, yb, z + 0.22],
            [x + s * 0.12, yb, z - 0.22],
          ],
          [-s, 0, 0],
          C(w, 0.7),
        );
      }
    };
    bil(-1, '#84716a', 9.6);
    bil(1, '#aab1b6', 8.4);
    D.tabung(x, z, 0.5, 6.2, 7.2, '#cfd2d4', { n: 10 });
    // sambungan pelat di kedua bilah, alas berlapis granit, lampu sorot, dan semen melingkar di kakinya
    for (const [s, h, w] of [
      [-1, 9.6, '#4d403b'],
      [1, 8.4, '#6d7378'],
    ])
      for (let k = 1; k < 9; k++) {
        const t = k / 9,
          r = 0.15 + 1.35 * Math.sin(PI * t) ** 0.8,
          y = 2.2 + t * h;
        for (const e of [-1, 1])
          D.balok([x + s * 0.12, y, z + e * 0.212], [x + s * (r - 0.02), y, z + e * 0.095], 0.022, w);
      }
    for (const e of [-1, 1]) D.balok([x, 2.1, z + e * 0.2], [x, 11.6, z + e * 0.12], 0.16, '#b9bcbe');
    for (const [r, a, b, w] of [
      [1.53, 0.36, 0.5, '#7d2b30'],
      [1.55, 1.02, 1.12, '#c8c8c4'],
      [1.4, 2.12, 2.24, '#bcbdba'],
      [2.64, 0.24, 0.36, '#aaa89f'],
      [3.5, -0.05, 0.12, '#a19d93'],
    ])
      D.tabung(x, z, r, a, b, w, { n: 28, b: r > 2 ? 'granit' : 'tembok' });
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * 2 * PI;
      D.kotak(x + Math.cos(a) * 1.51, z + Math.sin(a) * 1.51, 0.03, 0.03, 0.5, 1.03, a, '#7a2a2f');
      D.kotak(x + Math.cos(a) * 1.36, z + Math.sin(a) * 1.36, 0.025, 0.025, 1.12, 2.12, a, '#aaaba7');
    }
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * 2 * PI + 0.3;
      D.kotak(x + Math.cos(a) * 3.1, z + Math.sin(a) * 3.1, 0.3, 0.22, 0.12, 0.36, a, '#303335');
      D.kotak(x + Math.cos(a) * 2.98, z + Math.sin(a) * 2.98, 0.03, 0.18, 0.16, 0.33, a, '#dfe3e2');
    }
  }
}

export async function tembokNama({ D, K }) {
  // tembok nama kampus melengkung dan pagar keliling bundaran
  await K.jeda();
  {
    const m = 16;
    for (let i = 0; i < m; i++) {
      const f = k => {
          const a = -0.42 + (0.84 * k) / m;
          return [TUGU[0] + Math.sin(a) * 25, TUGU[1] + Math.cos(a) * 25 - 1.9];
        },
        A = f(i),
        B = f(i + 1);
      D.kotak(
        (A[0] + B[0]) / 2,
        (A[1] + B[1]) / 2,
        Math.hypot(B[0] - A[0], B[1] - A[1]) + 0.05,
        0.6,
        0,
        1.45,
        Math.atan2(B[1] - A[1], B[0] - A[0]),
        '#77797a',
      );
    }
    for (let i = 1; i < BUNDAR.length; i++) {
      const [A, B] = [BUNDAR[i], BUNDAR[(i + 1) % BUNDAR.length]],
        L = Math.hypot(B[0] - A[0], B[1] - A[1]),
        n = Math.round(L / 2.8);
      for (let k = 0; k < n; k++) {
        const p = t => [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t],
          a = p(k / n),
          b = p((k + 1) / n);
        D.kotak(...a, 0.22, 0.22, 0, 1.5, 0, k % 2 ? '#e2e2de' : '#c9c7c0');
        for (const y of [0.6, 1.25]) D.balok([a[0], y, a[1]], [b[0], y, b[1]], 0.06, '#a6605a');
      }
    }
  }
}

export async function kiosBundaran({ C, D, K, R }) {
  // kios seng di utara bundaran
  await K.jeda();
  const A2 = rinci(D, K);
  for (let i = 0; i < 23; i++) {
    await K.jeda();
    const x = -368 + i * 3.7,
      h = R(2.4, 2.9);
    if (i === 13 || diJalan(x, 558, 2.2)) continue;
    D.kotak(x, 555.4, 3.4, 3.2, 0, h, 0, ['#b9b4a8', '#8d9aa0', '#a3473f', '#c4bfb4', '#6f7f74'][(i * 7) % 5]);
    D.bidang(
      'seng',
      [
        [x - 1.9, h + 0.55, 553.4],
        [x + 1.9, h + 0.55, 553.4],
        [x + 1.9, h - 0.15, 558.6],
        [x - 1.9, h - 0.15, 558.6],
      ],
      [0, 1, 0],
      C(['#8c5a4c', '#a9a7a0', '#7a5a50', '#b5b2aa'][(i * 5) % 4]),
    );
    D.kotak(x, 557.1, 2.8, 0.16, 0.9, 2.1, 0, '#2a2624');
    // kerai kain, meja dagangan, rak, dan tiang bambu di mulut kios
    const v = (i * 11) % 6,
      W = ['#8d3c38', '#4f6d82', '#b0924c', '#5f7a56', '#9b958a', '#7c4d3d'][v],
      f = D.muka([x - 1.7, 557], [x + 1.7, 557], 0, -1);
    if (v === 4) {
      f(0.25, 3.15, 0.05, 2.15, '#8f9597', { b: 'bilah', maju: 0.2 });
    } else {
      f.kotak(0.3, 3.1, 0, 0.92, 0.5, W, { mulai: 0.15 });
      f.kotak(0.25, 3.15, 0.92, 0.98, 0.6, '#b9b2a3', { mulai: 0.12 });
      if (!K.hp)
        for (let j = 0; j < 2; j++) {
          f(0.4, 3, 1.3 + j * 0.4, 1.33 + j * 0.4, '#8d8476', { maju: 0.25 });
          for (let k = 0; k < 9; k++)
            f(
              0.45 + k * 0.28,
              0.65 + k * 0.28,
              1.33 + j * 0.4,
              1.5 + j * 0.4 + (0.1 * ((k * 5 + i) % 3)) / 2,
              ['#8b3a34', '#c2a24e', '#4d6d86', '#d9d4c8', '#5c7a50'][(k * 3 + i + j) % 5],
              { maju: 0.26 },
            );
        }
    }
    D.bidang(
      'seng',
      [
        [x - 1.75, h - 0.2, 558.5],
        [x + 1.75, h - 0.2, 558.5],
        [x + 1.75, h - 0.62, 559.9],
        [x - 1.75, h - 0.62, 559.9],
      ],
      [0, 1, 0],
      C(W),
    );
    for (const e of [-1.6, 1.6]) D.tabung(x + e, 559.7, 0.035, 0, h - 0.58, '#7d6a4e', { n: 5, tutup: false });
    if (i % 4 === 1) A2.meja(x, 561, 0);
    else if (i % 4 === 3) A2.barang(x + 0.8, 559.2, 0, 4);
    if (i % 9 === 2) A2.tong(x - 1.7, 560.4, 0);
  }
  A2.sepanjang(...JALAN.masuk);
  A2.sepanjang(...JALAN.belakang, { geser: 0.5 });
  if (!K.hp) {
    for (const [x, z, r] of [[-392, 512, -0.7]]) A2.bangku(x, z, r);
    for (const [x, z] of [
      [-346, 461.5],
      [-360, 466],
      [-343, 465],
    ])
      A2.pot(x, z);
  }
}
