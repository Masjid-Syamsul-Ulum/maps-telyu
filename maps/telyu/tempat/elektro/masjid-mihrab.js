// Ruang imam Masjid Syamsul Ulum untuk Tinggi dan Ultra: relung berumput sintetis dengan dinding daun, kaligrafi, mimbar, dan sajadah.
//   bahanMihrab(T, K, foto)   bahan daun, rumput, dan kain; dipanggil bahanSalat di masjid-salat.js
//   mihrab({ kotak, batang, bidang, lampu, … })   dipanggil masjid-salat.js dengan alat gambarnya
// Susunan dan ukurannya dari enam foto ruang imam. Gambar daun, rumput, dan sajadah dibuat alat/bahan/masjid.py.
import { bahanDalam } from '../../tampilan/grafis/dalam.js';

export function bahanMihrab(T, K, foto) {
  const std = o => bahanDalam(T, new T.MeshStandardMaterial({ vertexColors: true, ...o }));
  K.BAHAN.daundalam = [
    'daundalam',
    std({ map: foto(T, 'rambat.webp', [52, 78, 38]), alphaTest: 0.45, side: T.DoubleSide, roughness: 0.5 }),
    1,
  ];
  K.BAHAN.rumputdalam = ['rumputdalam', std({ map: foto(T, 'rumput.webp', [42, 92, 30]), roughness: 0.95 }), 0.6];
  K.BAHAN.kaindalam = ['kaindalam', std({ map: foto(T, 'sajadah.webp', [82, 40, 38]), roughness: 1 }), 1];
}

// M setengah lebar bukaan, D0 dinding daun, AT tinggi plafon relung
export const RELUNG = { M: 2, L: 2.12, D0: -18.95, AT: 3.98 };

export function mihrab({ D, LT, B: Z, kotak, batang, bidang, lampu, titik3, undi, cat, rona, arah, PUTIH }) {
  const { M, L, D0, AT } = RELUNG,
    ABU = cat('#827f82'),
    KREM = cat('#d9cba6'),
    BIRU = cat('#5b7083'),
    HITAM = cat('#17181a'),
    PERNIS = [0.4, 0.27, 0.26],
    MUKA = Z + 0.62, // muka tiang depan
    BELAKANG = Z - 0.42, // sisi belakang tiang, tempat balok putih
    a = LT + 0.014;
  const tabung = (u, t, r, y0, y1, w, o = {}) => {
    const [x, , z] = titik3(u, t, 0);
    D.tabung(x, z, r, y0, y1, w, { b: 'besidalam', n: 16, ...o });
  };
  const kayu = { b: 'kayudalam' };
  // kotak kayu berpernis yang sudutnya tumpul: garis kilap tipis di tepinya yang membuatnya terlihat padat
  const tumpul = (u0, u1, t0, t1, y0, y1, w, g = 'y', c = 0.006, b = 'kayupernis') => {
    const lo = [u0, t0, y0],
      hi = [u1, t1, y1],
      S = { u: 0, t: 1, y: 2 }[g],
      Q = 5 * undi(u0, t1, y1),
      muka = (P, N) => {
        const l = [0, 1, 2].filter(k => k !== S).sort((x, y) => Math.abs(N[x]) - Math.abs(N[y]))[0];
        bidang(P, [N[0], N[2], N[1]], w, b, P.map(p => [(p[l] + Q) / 1.3, (p[S] + Q) / 1.3])); // prettier-ignore
      };
    for (let k = 0; k < 3; k++) {
      const [i, j] = [(k + 1) % 3, (k + 2) % 3];
      for (const e of [0, 1]) {
        const N = [0, 0, 0],
          x = e ? hi[k] : lo[k];
        N[k] = e ? 1 : -1;
        muka(
          [
            [0, 0],
            [1, 0],
            [1, 1],
            [0, 1],
          ].map(([m, n]) => {
            const p = [0, 0, 0];
            p[k] = x;
            p[i] = m ? hi[i] - c : lo[i] + c;
            p[j] = n ? hi[j] - c : lo[j] + c;
            return p;
          }),
          N,
        );
        // tepi miring antara muka k dan muka i, memanjang di sumbu j
        for (const f of [0, 1]) {
          const M = [0, 0, 0];
          M[k] = e ? 1 : -1;
          M[i] = f ? 1 : -1;
          const titik = (a, n) => {
            const p = [0, 0, 0];
            p[k] = a ? x : x - (e ? c : -c);
            p[i] = (f ? hi[i] : lo[i]) - (a ? (f ? c : -c) : 0);
            p[j] = n ? hi[j] - c : lo[j] + c;
            return p;
          };
          muka([titik(1, 0), titik(1, 1), titik(0, 1), titik(0, 0)], M);
        }
      }
    }
  };

  // ---------- ruangnya ----------
  bidang([[-L, D0, a], [L, D0, a], [L, MUKA - 0.1, a], [-L, MUKA - 0.1, a]], [0, 1, 0], [0.95, 1, 0.9], 'rumputdalam'); // prettier-ignore
  kotak(-L, L, MUKA - 0.115, MUKA - 0.1, LT, a + 0.008, cat('#2c5a24'), { muka: 'TY' });
  for (const s of [-1, 1]) {
    // tiang: muka biru abu, sisi dalamnya abu; kakinya berlis biru
    const [p, q] = s > 0 ? [M, M + 0.4] : [-M - 0.4, -M];
    kotak(p, q, Z - 0.02, MUKA, LT, 8.3, BIRU, { muka: 'uUT' });
    kotak(s > 0 ? M - 0.004 : -M, s > 0 ? M : -M + 0.004, BELAKANG, MUKA - 0.012, LT, AT, ABU, { muka: 'uU' });
    kotak(s > 0 ? M - 0.012 : -L, s > 0 ? L : -M + 0.012, BELAKANG - 0.004, BELAKANG, LT, AT, ABU, { muka: 't' });
    kotak(s > 0 ? M - 0.016 : -M, s > 0 ? M : -M + 0.016, BELAKANG, MUKA + 0.01, LT, LT + 0.11, BIRU);
    // cat terkelupas di sudut tiang
    for (let i = 0; i < 7; i++) {
      const y = LT + 0.08 + (i < 4 ? 0.5 : 2.4) * undi(i, s, 31),
        h = 0.02 + 0.07 * undi(i, s, 32),
        w = 0.012 + 0.03 * undi(i, s, 33),
        t = MUKA + 0.0015,
        u = s * (M + 0.002);
      bidang([[u, t, y], [u + s * w, t, y + h * 0.2], [u + s * w * 0.6, t, y + h], [u, t, y + h * 0.8]], [0, 0, 1], cat('#cfd2cf')); // prettier-ignore
    }
  }
  const dinding = (s, t0, t1, y0, y1, w = KREM) =>
    bidang([[s * L, t0, y0], [s * L, t1, y0], [s * L, t1, y1], [s * L, t0, y1]], [-s, 0, 0], w); // prettier-ignore
  const PT = [BELAKANG - 1.02, BELAKANG - 0.1]; // pintu di dinding kanan (utara)
  dinding(-1, D0, BELAKANG + 0.02, LT, AT);
  dinding(1, D0, PT[0], LT, AT);
  dinding(1, PT[1], BELAKANG + 0.02, LT, AT);
  dinding(1, PT[0], PT[1], LT + 2.52, AT);
  bidang([[-L, D0, LT], [L, D0, LT], [L, D0, AT], [-L, D0, AT]], [0, 0, 1], cat('#1c2a14')); // prettier-ignore
  // plafon lambersering mengilap searah kiblat, dibelah balok putih; tepi depannya melengkung
  const lengkung = u => MUKA + 0.06 + 0.62 * Math.cos((Math.PI / 2) * Math.min(1, Math.abs(u) / 2.62)) ** 0.9;
  for (let i = 0; i < 44; i++) {
    const u0 = -L + (2 * L * i) / 44,
      u1 = u0 + (2 * L) / 44 - 0.007,
      w = rona(i, 2, 41, 0.95);
    kotak(u0, u1, D0, BELAKANG, AT - 0.012, AT, w, { ...kayu, muka: 'y', serat: 't' });
    const g = lengkung(Math.max(Math.abs(u0), Math.abs(u1)));
    // sedikit di bawah AT, karena tepi bawah tembok luar persis di AT
    const [a, b, y] = [u0 - 0.03, u1 + 0.03, AT - 0.006];
    bidang([[a, D0, y], [b, D0, y], [b, g, y], [a, g, y]], [0, -1, 0], [0.008, 0.005, 0.004], 'nyala'); // prettier-ignore
    const P = [[u0, BELAKANG, AT - 0.012], [u1, BELAKANG, AT - 0.012], [u1, lengkung(u1), AT - 0.012], [u0, lengkung(u0), AT - 0.012]]; // prettier-ignore
    bidang(P, [0, -1, 0], w, 'kayudalam', P.map(p => [(p[0] + i * 0.37) / 2.4, p[1] / 2.4])); // prettier-ignore
  }
  kotak(-L, L, BELAKANG - 0.09, BELAKANG + 0.09, AT - 0.17, AT, cat('#d3cbbb'));
  for (const s of [-1, 1]) kotak(s > 0 ? L - 0.05 : -L, s > 0 ? L : -L + 0.05, D0, BELAKANG, AT - 0.06, AT - 0.012, cat('#c9c1ae')); // prettier-ignore
  // muka lengkung putih di atas bukaan, dengan bibir tipis di bawahnya
  const n = 28,
    U = i => -2.55 + (5.1 * i) / n,
    N = i => {
      const [p, q] = [U(Math.max(0, i - 1)), U(Math.min(n, i + 1))],
        k = Math.hypot(q - p, lengkung(q) - lengkung(p));
      return arah(-(lengkung(q) - lengkung(p)) / k, 0, (q - p) / k);
    };
  for (let i = 0; i < n; i++) {
    const [u0, u1] = [U(i), U(i + 1)],
      [t0, t1] = [lengkung(u0) + 0.03, lengkung(u1) + 0.03];
    D.bidang(
      'catdalam',
      [titik3(u0, t0, AT - 0.1), titik3(u1, t1, AT - 0.1), titik3(u1, t1, 7.62), titik3(u0, t0, 7.62)],
      N(i),
      PUTIH,
      { arah: [N(i), N(i + 1), N(i + 1), N(i)] },
    );
    bidang([[u0, t0 - 0.07, AT - 0.1], [u1, t1 - 0.07, AT - 0.1], [u1, t1, AT - 0.1], [u0, t0, AT - 0.1]], [0, -1, 0], cat('#b9b1a4')); // prettier-ignore
    bidang([[u0, t0 - 0.07, AT - 0.1], [u1, t1 - 0.07, AT - 0.1], [u1, t1 - 0.07, AT], [u0, t0 - 0.07, AT]], [0, 0, -1], cat('#b9b1a4')); // prettier-ignore
    bidang([[u0, Z, 7.62], [u1, Z, 7.62], [u1, t1, 7.62], [u0, t0, 7.62]], [0, 1, 0], PUTIH); // prettier-ignore
  }
  for (const s of [-1, 1])
    bidang(
      [
        [s * 2.55, Z, AT - 0.1],
        [s * 2.55, lengkung(2.55) + 0.03, AT - 0.1],
        [s * 2.55, lengkung(2.55) + 0.03, 7.62],
        [s * 2.55, Z, 7.62],
      ],
      [s, 0, 0],
      PUTIH,
    );
  // lima lampu benam mengikuti lengkung, dan dua lampu hangat yang menyapu dinding daun
  for (const u of [-1.66, -0.86, 0.02, 0.88, 1.66]) lampu(u, lengkung(u) - 0.24, AT + 0.026, 0.07, 63);
  for (const s of [-1, 1]) {
    const u = s * (L - 0.24),
      t = D0 + 0.62;
    kotak(u - 0.13, u + 0.13, t - 0.07, t + 0.07, AT - 0.11, AT - 0.012, cat('#dcd8cc'));
    bidang(
      [
        [u - 0.12, t - 0.06, AT - 0.112],
        [u + 0.12, t - 0.06, AT - 0.112],
        [u + 0.12, t + 0.06, AT - 0.112],
        [u - 0.12, t + 0.06, AT - 0.112],
      ],
      [0, -1, 0],
      [63, 51, 31],
      'nyala',
    );
  }
  kotak(-0.02, 0.2, Z - 1.1, Z - 0.9, AT - 0.05, AT - 0.012, cat('#d8d6ce'));
  kotak(-M, -M + 0.07, Z + 0.28, Z + 0.4, LT + 2.38, LT + 2.62, cat('#dddcd6')); // pengharum ruangan di tiang kiri

  // ---------- pintu kanan ke ruang persiapan yang bercat biru muda ----------
  {
    const [t0, t1] = PT,
      KU = [0.6, 0.4, 0.34],
      y1 = LT + 2.52,
      yt = LT + 2.06;
    for (const [p, q, r, s] of [
      [t0, t0 + 0.07, LT, y1],
      [t1 - 0.07, t1, LT, y1],
      [t0, t1, yt - 0.04, yt + 0.03],
      [t0, t1, y1 - 0.07, y1],
    ])
      // prettier-ignore
      kotak(L - 0.03, L + 0.1, p, q, r, s, KU, { ...kayu, serat: r > LT + 1 ? 't' : 'y' });
    for (const g of [-1, 1])
      for (let c = -0.42; c < t1 - t0; c += 0.075) {
        const h = y1 - yt - 0.1,
          p0 = Math.max(0.07, c),
          p1 = Math.min(t1 - t0 - 0.07, c + h);
        if (p1 - p0 < 0.02) continue;
        const y = p => (g > 0 ? yt + 0.03 + p - c : y1 - 0.07 - p + c);
        batang([L + 0.03 + g * 0.004, t0 + p0, y(p0)], [L + 0.03 + g * 0.004, t0 + p1, y(p1)], 0.016, KU, 'kayudalam', 0.01); // prettier-ignore
      }
    const X = 3.62,
      [p, q] = [t0 - 0.7, t1 + 0.05],
      MUDA = cat('#c4d3de');
    bidang([[X, p, LT], [X, q, LT], [X, q, 3.46], [X, p, 3.46]], [-1, 0, 0], MUDA); // prettier-ignore
    bidang([[L, p, LT], [X, p, LT], [X, p, 3.46], [L, p, 3.46]], [0, 0, 1], MUDA); // prettier-ignore
    bidang([[L, q, LT], [X, q, LT], [X, q, 3.46], [L, q, 3.46]], [0, 0, -1], MUDA); // prettier-ignore
    bidang([[L, p, 3.46], [X, p, 3.46], [X, q, 3.46], [L, q, 3.46]], [0, -1, 0], MUDA); // prettier-ignore
    bidang([[L, p, a], [X, p, a], [X, q, a], [L, q, a]], [0, 1, 0], cat('#4d565e')); // prettier-ignore
    bidang([[2.9, p + 0.4, 3.45], [3.2, p + 0.4, 3.45], [3.2, p + 0.7, 3.45], [2.9, p + 0.7, 3.45]], [0, -1, 0], [4.6, 5.4, 6.2], 'nyala'); // prettier-ignore
    // daun pintu terbuka ke dalam, berpanel dua
    kotak(L + 0.1, L + 0.92, t1 - 0.12, t1 - 0.08, LT + 0.02, yt - 0.04, [0.5, 0.33, 0.28], kayu);
    for (const [v0, v1] of [
      [0.2, 0.92],
      [1.08, 1.88],
    ])
      kotak(L + 0.24, L + 0.78, t1 - 0.135, t1 - 0.12, LT + v0, LT + v1, [0.56, 0.37, 0.31], kayu);
  }

  // ---------- dinding daun ----------
  // satu helai: pangkal di p, ujung ke arah r (satuan), lebar searah w. Dilipat di tulang daun dan melengkung ke ujung
  const helai = (p, r, w, l, sel, k, lipat = 0.18) => {
    const c = sel % 4,
      b = 3 - Math.floor(sel / 4),
      m = [r[1] * w[2] - r[2] * w[1], r[2] * w[0] - r[0] * w[2], r[0] * w[1] - r[1] * w[0]],
      s = m[1] < 0 ? -1 : 1,
      q = undi(p[0], p[2], 85), // hijau muda kekuningan sampai hijau kebiruan
      rona2 = [0.82 + 0.4 * q, 1, 1.15 - 0.4 * q],
      keriting = 0.05 + 0.3 * undi(p[2], p[0], 86),
      T3 = (x, y, z) => p.map((v, i) => v + r[i] * y * l + w[i] * x * l + m[i] * s * z * l),
      uv = (x, y) => [(c + 0.5 + x * 0.96) / 4, (b + 0.02 + y * 0.96) / 4];
    for (const e of [-1, 1])
      for (const [y0, y1, z0, z1] of [
        [0, 0.55, 0, 0.09],
        [0.55, 1, 0.09, -keriting],
      ]) {
        const P = [T3(0, y0, z0), T3(e * 0.5, y0, z0 + lipat), T3(e * 0.5, y1, z1 + lipat), T3(0, y1, z1)],
          G = m.map(v => v * s),
          h = [k * (0.42 + 0.58 * y0), k * (0.42 + 0.58 * y1)];
        // pangkalnya gelap karena tertutup daun lain
        D.bidang(
          'daundalam',
          P.map(q => titik3(...q)),
          arah(G[0] - e * lipat * w[0], G[2] - e * lipat * w[2], G[1] - e * lipat * w[1]),
          rona2,
          { uv: [uv(0, y0), uv(e * 0.5, y0), uv(e * 0.5, y1), uv(0, y1)], gelap: [h[0], h[0], h[1], h[1]] },
        );
      }
  };
  const satuan = v => {
    const h = Math.hypot(...v);
    return v.map(q => q / h);
  };
  // daun yang keluar dari dinding: a = putaran ke arah mana ujungnya jatuh (0 = lurus ke bawah), n = seberapa menonjol
  const rebah = (u, y, e, l, sel, k, a, menonjol, lipat) => {
    const r = satuan([Math.sin(a), menonjol, -Math.cos(a)]),
      w = satuan([Math.cos(a), 0.25 * Math.sin(a * 7), Math.sin(a)]);
    helai([u, D0 + e, y], r, w, l, sel, k, lipat);
  };
  // kaligrafi: petak 13 x 13; # = daun kecil rapat, sisanya rumput sintetis
  const KUFI = [
      '#####.#.#####',
      '#...........#',
      '#.###.#.#.#.#',
      '#.#.#.#.#.#.#',
      '#.#.#.#.#.#.#',
      '..#.#.#.#.#..',
      '#.#.#.#.#.#.#',
      '....#.#.#.#..',
      '#.###.#.#.#.#',
      '#.#.#.#.#.#.#',
      '#.#######.#.#',
      '#...........#',
      '#####.#.#####',
    ],
    KU = [-0.55, 0.69],
    KY = [LT + 0.94, LT + 2.18],
    d = 1.24 / 13;
  bidang(
    [
      [KU[0], D0 + 0.13, KY[0]],
      [KU[1], D0 + 0.13, KY[0]],
      [KU[1], D0 + 0.13, KY[1]],
      [KU[0], D0 + 0.13, KY[1]],
    ],
    [0, 0, 1],
    [1.25, 1.4, 1.05],
    'rumputdalam',
  );
  kotak(KU[0], KU[1], D0, D0 + 0.129, KY[0], KY[1], cat('#1d3a17'), { muka: 'uUyY' });
  KUFI.forEach((b, j) =>
    [...b].forEach((c, i) => {
      if (c !== '#') return;
      const u = KU[0] + i * d,
        y = KY[1] - (j + 1) * d;
      kotak(u - 0.004, u + d + 0.004, D0 + 0.13, D0 + 0.165, y - 0.004, y + d + 0.004, cat('#26421f'), {
        muka: 'uUTyY',
      });
      for (let k = 0; k < 30; k++) {
        const x = u + d * (0.02 + 0.96 * undi(i, j, k)),
          v = y + d * (0.02 + 0.96 * undi(j, k, i + 20)),
          r = 0.011 + 0.008 * undi(k, i, j),
          q = 6.28 * undi(k, j, 9),
          g = 0.55 + 0.75 * undi(k, i, 60),
          t = D0 + 0.168 + 0.026 * undi(i, k, j + 3),
          P = [0, 1, 2, 3, 4].map(z => [x + r * Math.cos(q + z * 1.257), t + 0.007 * Math.sin(z * 2 + q), v + r * Math.sin(q + z * 1.257)]); // prettier-ignore
        bidang(P, [0.5 * Math.cos(q), 0.5 * Math.sin(q), 1], [0.5 * g, 0.72 * g, 0.44 * g]);
      }
    }),
  );
  // petak jenis daun mengikuti foto: x dari kiri (0) ke kanan (1), y dari bawah (0) ke atas (1)
  const jenis = (x, y, r) => {
    const g = 0.035 * Math.sin(y * 23 + 4 * x) + 0.03 * Math.sin(x * 31 + y * 9);
    if (y > 0.52 && x + g < 0.735 && x + g > (y > 0.95 ? 0.4 : 0.46 + 0.62 * (0.95 - y))) return 12 + Math.floor(r * 3);
    if (x + g > 0.905) return 8 + Math.floor(r * 4);
    if (x + g < 0.055) return 8 + Math.floor(r * 4);
    if (y < 0.4 && x + g > 0.56 && x + g < 0.68 + 0.05 * y) return 8 + Math.floor(r * 4);
    if (x + g > 0.68) return 4 + Math.floor(r * 2);
    if (y > 0.84 && x + g > 0.22) return 6 + Math.floor(r * 2);
    return Math.floor(r * 4);
  };
  const nx = 62,
    ny = 44;
  for (let j = 0; j < ny; j++)
    for (let i = 0; i < nx; i++) {
      const x = (i + 0.1 + 0.8 * undi(i, j, 71)) / nx,
        y = (j + 0.1 + 0.8 * undi(i, j, 72)) / ny,
        u = -L + 0.04 + (2 * L - 0.08) * x,
        v = LT + 0.1 + (AT - LT - 0.1) * y,
        s = jenis(x, y, undi(i, j, 73));
      // di balik kaligrafi tidak perlu daun; ujungnya boleh menutup tepinya sedikit
      if (u > KU[0] + 0.02 && u < KU[1] - 0.02 && v > KY[0] + 0.02 && v < KY[1] + 0.06) continue;
      const kecil = s >= 4 && s < 6,
        l = (kecil ? 0.115 : s >= 8 ? 0.15 : 0.165) * (0.75 + 0.5 * undi(i, j, 74)),
        t = undi(i, j, 75) - 0.5,
        k = (s < 4 ? 2 : kecil ? 1.7 : 1.75) * (0.6 + 0.6 * undi(i, j, 76)) * (0.45 + 0.75 * undi(i, j, 77));
      rebah(
        u,
        v,
        0.02 + 0.17 * undi(i, j, 77),
        l,
        s,
        k,
        3.4 * t,
        0.25 + 1.3 * undi(i, j, 78),
        0.06 + 0.32 * undi(i, j, 79),
      );
    }
  // tanaman hias yang menonjol: roset berdaun panjang
  for (const [x, y, m, l, w0, w1, naik] of [
    [0.06, 0.83, 20, 0.36, [0.3, 0.52, 0.1], [0.46, 0.68, 0.16], 0.1],
    [0.825, 0.56, 17, 0.3, [0.24, 0.4, 0.14], [0.46, 0.6, 0.3], 0.15],
    [0.33, 0.69, 16, 0.14, [0.3, 0.38, 0.2], [0.52, 0.55, 0.36], 0.1],
    [0.195, 0.58, 13, 0.19, [0.4, 0.2, 0.12], [0.66, 0.2, 0.17], 0.35],
    [0.72, 0.83, 14, 0.19, [0.5, 0.26, 0.2], [0.66, 0.36, 0.3], 0.2],
  ]) {
    const u = -L + 2 * L * x,
      v = LT + (AT - LT) * y;
    for (let i = 0; i < m; i++) {
      const q = (6.28 * (i + 0.6 * undi(i, x, 81))) / m,
        p = l * (0.7 + 0.45 * undi(i, x, 82)),
        t = 0.12 + 0.3 * undi(i, x, 83),
        [c, s] = [Math.cos(q), Math.sin(q)],
        g = 0.055 * l + 0.008;
      let lalu = null;
      for (let j = 0; j <= 5; j++) {
        const e = j / 5,
          r = p * e,
          b = g * (j ? Math.sin(Math.PI * (0.18 + 0.82 * e)) + 0.03 : 0.5),
          pt = [u + c * r, D0 + 0.17 + t * p * Math.sin(2.4 * e) * 1.4, v + s * r + naik * p * e - 0.45 * p * e * e],
          kini = [[pt[0] - s * b, pt[1], pt[2] + c * b], [pt[0] + s * b, pt[1], pt[2] - c * b]]; // prettier-ignore
        if (lalu)
          for (const z of [-1, 1])
            bidang(
              [lalu[0], lalu[1], kini[1], kini[0]],
              [0, 0, z],
              w0.map((h, o) => (h + (w1[o] - h) * e) * (0.7 + 0.5 * undi(i, 3))),
            );
        lalu = kini;
      }
    }
  }

  // ---------- panggung dua tingkat, mimbar, dan bangku khatib ----------
  const panggung = [0.8, 0.95, 1.05];
  const undak = (u0, u1, t0, t1, y0, y1) => {
    const m = 5;
    for (let i = 0; i < m; i++) {
      const [p, q] = [u0 + ((u1 - u0) * i) / m, u0 + ((u1 - u0) * (i + 1)) / m];
      kotak(p, q, t0, t1, y1 - 0.01, y1, rona(i, u0, 51, 1.15).map((v, k) => v * [0.92, 1.2, 1.45][k]), { ...kayu, muka: 'Y', serat: 't' }); // prettier-ignore
    }
    kotak(u0, u1, t0, t1, y0, y1 - 0.0005, panggung, { ...kayu, muka: 'uU', serat: 't' });
    kotak(u0, u1, t0, t1, y0, y1 - 0.0005, panggung, { ...kayu, muka: 'tT', serat: 'u' });
  };
  const [H1, H2] = [LT + 0.165, LT + 0.325];
  undak(0.12, 1.24, -18.25, MUKA - 0.13, LT, H1);
  undak(0.36, 0.98, -18.0, MUKA - 0.42, H1, H2);
  {
    // mimbar: tiang bersegi dengan panel cekung, daunnya miring ke arah khatib
    const u = 0.68,
      t = -16.72,
      y = H2;
    tumpul(u - 0.2, u + 0.2, t - 0.17, t + 0.17, y, y + 0.05, PERNIS);
    tumpul(u - 0.17, u + 0.17, t - 0.14, t + 0.14, y + 0.05, y + 1, PERNIS);
    for (const e of [-1, 1]) {
      tumpul(u + (e > 0 ? 0.13 : -0.18), u + (e > 0 ? 0.18 : -0.13), t + 0.14, t + 0.155, y + 0.05, y + 1, PERNIS);
      tumpul(u + (e > 0 ? 0.17 : -0.185), u + (e > 0 ? 0.185 : -0.17), t - 0.15, t + 0.155, y + 0.05, y + 1, PERNIS); // prettier-ignore
    }
    const [k, l, b, f] = [u - 0.33, u + 0.33, t - 0.24, t + 0.22],
      [r0, y0, y1] = [y + 0.94, y + 1.02, y + 1.14],
      uv = P => P.map(p => [(p[2] + p[1] + 20) / 1.3, (p[0] + 9) / 1.3]),
      papan = (P, N) => bidang(P, N, PERNIS, 'kayupernis', uv(P));
    papan([[k, b, y0], [l, b, y0], [l, f, y1], [k, f, y1]], [0, 1, -0.25]); // prettier-ignore
    papan([[k, f, r0], [l, f, r0], [l, f, y1], [k, f, y1]], [0, 0, 1]); // prettier-ignore
    papan([[k, b, r0], [l, b, r0], [l, b, y0], [k, b, y0]], [0, 0, -1]); // prettier-ignore
    papan([[k, b, r0], [l, b, r0], [l, f, r0], [k, f, r0]], [0, -1, 0]); // prettier-ignore
    for (const s of [k, l]) papan([[s, b, r0], [s, f, r0], [s, f, y1], [s, b, y0]], [s - u, 0, 0]); // prettier-ignore
    // lambang bundar bersinar; isinya lafaz kecil yang tidak terbaca, jadi hanya cincin
    const P = (q, r, e = 0) => [u + r * Math.cos(q), f + 0.012 + e, y + 1.02 + r * Math.sin(q)];
    for (let i = 0; i < 22; i++) {
      const [q, s] = [(6.283 * i) / 22, (6.283 * (i + 1)) / 22];
      bidang([P(q, 0), P(q, 0.078), P(s, 0.078)], [0, 0, 1], [0.34, 0.17, 0.14], 'kayudalam');
      batang(P(q, 0.074, 0.006), P(s, 0.074, 0.006), 0.012, PERNIS, 'kayudalam');
      batang(P(q, 0.084), P(q, 0.104), 0.013, PERNIS, 'kayudalam');
    }
    // mikrofon leher angsa dan kotak kakinya
    kotak(u + 0.1, u + 0.24, t - 0.02, t + 0.12, y1 - 0.05, y1 + 0.025, HITAM);
    leher(
      [
        [u + 0.17, t + 0.06, y1],
        [u + 0.18, t + 0.07, y1 + 0.16],
        [u + 0.12, t - 0.02, y1 + 0.27],
        [u - 0.05, t - 0.16, y1 + 0.33],
      ],
      0.009,
      0.03,
    );
    kabel([
      [u + 0.24, t + 0.05, y1 - 0.02],
      [u + 0.36, t + 0.02, y1 - 0.1],
      [u + 0.3, t - 0.1, y1 - 0.18],
      [u + 0.2, t - 0.18, y + 0.5],
      [u + 0.2, t - 0.25, y + 0.02],
    ]);
    // bangku tinggi kecil di belakangnya
    const v = -17.72;
    tumpul(u - 0.13, u + 0.13, v - 0.12, v + 0.12, y, y + 0.55, PERNIS);
    tumpul(u - 0.21, u + 0.21, v - 0.18, v + 0.18, y + 0.55, y + 0.59, PERNIS, 'u', 0.008);
  }
  function leher(P, r, kepala) {
    let lalu = null;
    const n = 18;
    for (let i = 0; i <= n; i++) {
      const p = titikLengkung(P, i / n);
      if (lalu) batang(lalu, p, r, HITAM);
      lalu = p;
    }
    const s = titikLengkung(P, 0.96),
      h = satuan(lalu.map((v, i) => v - s[i]));
    batang(lalu, lalu.map((v, i) => v + h[i] * 0.045), kepala, HITAM); // prettier-ignore
  }
  // lengkung halus lewat semua titik
  function titikLengkung(P, x) {
    const m = P.length - 1,
      i = Math.min(m - 1, Math.floor(x * m)),
      f = x * m - i,
      [p, q, r, s] = [P[Math.max(0, i - 1)], P[i], P[i + 1], P[Math.min(m, i + 2)]];
    return q.map(
      (v, k) =>
        0.5 *
        (2 * v +
          (r[k] - p[k]) * f +
          (2 * p[k] - 5 * v + 4 * r[k] - s[k]) * f * f +
          (3 * v - p[k] - 3 * r[k] + s[k]) * f ** 3),
    );
  }
  function kabel(P, r = 0.007) {
    let lalu = null;
    const n = P.length * 8;
    for (let i = 0; i <= n; i++) {
      const p = titikLengkung(P, i / n);
      if (lalu) batang(lalu, p, r, HITAM);
      lalu = p;
    }
  }

  // ---------- tempat imam: sajadah di atas kain jingga, sedikit serong, dan barang di sekitarnya ----------
  {
    const [c, s] = [Math.cos(0.1), Math.sin(0.1)],
      p = (x, y, h) => [-0.72 + x * c - y * s, -16.98 + x * s + y * c, a + h],
      lembar = (w, l, h, U, V, tint, m = 6) => {
        for (let i = 0; i < m; i++)
          for (let j = 0; j < 9; j++) {
            const q = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([x, y]) => [x / m, y / 9]); // prettier-ignore
            bidang(
              q.map(([x, y]) => p((x - 0.5) * w, (0.5 - y) * l, h + 0.004 * Math.sin(x * 7 + y * 11) * Math.sin(y * 5 + h * 90))), // prettier-ignore
              [0, 1, 0],
              tint,
              'kaindalam',
              q.map(([x, y]) => [U[0] + (U[1] - U[0]) * x, V[0] + (V[1] - V[0]) * y]),
            );
          }
      };
    lembar(0.86, 1.42, 0.008, [0.8, 0.99], [0.02, 0.72], [1.15, 1.05, 0.95]);
    // ujung lengkungan gambarnya menghadap kiblat
    lembar(0.7, 1.26, 0.018, [0, 0.764], [0, 1], [1.1, 1.1, 1.1]);
    for (const e of [-1, 1])
      for (let i = 0; i < 90; i++) {
        const x = -0.35 + (0.7 * i) / 90,
          g = 0.03 * (undi(i, e, 92) - 0.5),
          l = 0.03 + 0.03 * undi(i, e, 91);
        batang(p(x, e * 0.63, 0.018), p(x + g, e * (0.63 + l), 0.013), 0.003, [0.16, 0.05, 0.05], 'catdalam');
        if (i % 2) batang(p(x * 1.22, e * 0.71, 0.008), p(x * 1.22 + g, e * (0.71 + l), 0.004), 0.003, [0.6, 0.42, 0.26], 'catdalam'); // prettier-ignore
      }
  }
  {
    // tiang mikrofon berkaki bundar warna kuningan
    const [u, t] = [-1.16, -16.42],
      K = cat('#8f7a54');
    tabung(u, t, 0.125, a, a + 0.03, K, { r1: 0.12 });
    tabung(u, t, 0.12, a + 0.03, a + 0.065, K, { r1: 0.03 });
    batang([u, t, a + 0.06], [u + 0.01, t - 0.01, LT + 0.72], 0.022, K);
    batang([u + 0.01, t - 0.01, LT + 0.7], [u - 0.02, t + 0.01, LT + 1.36], 0.014, K);
    kotak(u - 0.05, u + 0.06, t - 0.025, t + 0.005, LT + 0.48, LT + 0.53, K);
    kotak(u - 0.08, u + 0.05, t - 0.02, t + 0.02, LT + 1.34, LT + 1.38, cat('#5f5747'));
    leher(
      [
        [u - 0.02, t, LT + 1.36],
        [u - 0.02, t - 0.02, LT + 1.48],
        [u + 0.08, t - 0.14, LT + 1.52],
        [u + 0.2, t - 0.26, LT + 1.44],
      ],
      0.008,
      0.026,
    );
    leher(
      [
        [u, t - 0.02, LT + 0.5],
        [u + 0.08, t - 0.14, LT + 0.5],
        [u + 0.2, t - 0.3, LT + 0.34],
        [u + 0.32, t - 0.42, LT + 0.12],
      ],
      0.008,
      0.024,
    );
    kabel([
      [u, t, LT + 0.5],
      [u - 0.06, t + 0.03, LT + 0.2],
      [u - 0.2, t + 0.06, a + 0.006],
      [u - 0.55, t + 0.02, a + 0.006],
      [u - 0.8, t - 0.5, a + 0.006],
      [u - 0.6, t - 1.3, a + 0.006],
      [u - 0.75, t - 2.2, a + 0.006],
    ]);
  }
  {
    // penyangga partitur berisi mushaf besar, dekat dinding kiri
    const [u, t] = [-1.62, -17.5],
      y = LT + 0.66;
    for (let i = 0; i < 3; i++) {
      const q = 0.5 + 2.094 * i;
      batang([u, t, LT + 0.3], [u + 0.24 * Math.cos(q), t + 0.24 * Math.sin(q), a + 0.01], 0.016, HITAM);
      batang([u, t, LT + 0.17], [u + 0.14 * Math.cos(q), t + 0.14 * Math.sin(q), LT + 0.14], 0.01, HITAM);
    }
    batang([u, t, LT + 0.14], [u, t, y], 0.02, HITAM);
    const [c, s] = [Math.cos(0.32), Math.sin(0.32)],
      p = (x, v, h = 0) => [u + x * c - 0.42 * v * s - h * s * 0.9, t + x * s - 0.42 * v * c + h * c * 0.9, y - 0.02 + v * 0.9 + h * 0.42], // prettier-ignore
      N = [-0.3, 0.42, 0.85],
      E = N.map(v => -v),
      P = [p(-0.25, 0), p(0.25, 0), p(0.25, 0.36), p(-0.25, 0.36)];
    bidang(P, N, HITAM);
    bidang(P, E, HITAM);
    for (const x of [-0.215, 0.215])
      for (let i = 0; i < 6; i++) {
        const v = 0.05 + i * 0.052;
        bidang(
          [0, 1, 2, 3, 4, 5, 6, 7].map(q => p(x + 0.012 * Math.cos(q * 0.785), v + 0.013 * Math.sin(q * 0.785), 0.003)),
          N,
          cat('#cfc6a8'),
        );
      }
    const [x0, x1, v0, v1] = [-0.165, 0.165, 0.01, 0.47],
      h = 0.045,
      sisi = (A, B2, M2) => bidang([p(...A, 0.004), p(...B2, 0.004), p(...B2, h), p(...A, h)], M2, cat('#c9c0a6'));
    bidang([p(x0, v0, h), p(x1, v0, h), p(x1, v1, h), p(x0, v1, h)], N, [1.1, 1.1, 1.15], 'kaindalam', [
      [0.784, 0.788],
      [0.988, 0.788],
      [0.988, 0.998],
      [0.784, 0.998],
    ]);
    sisi([x0, v0], [x1, v0], [0, -1, 0]);
    sisi([x1, v0], [x1, v1], [1, 0, 0.3]);
    sisi([x0, v0], [x0, v1], [-1, 0, 0]);
    sisi([x0, v1], [x1, v1], [0, 1, 0]);
  }
  {
    // pendingin udara berdiri: badan putih bersudut tumpul, kisi embusan gelap di atas
    const [u, t] = [-1.0, -18.35],
      W = cat('#e6e6e2'),
      y = a + 0.045;
    kotak(u - 0.17, u + 0.17, t - 0.16, t + 0.14, y, y + 0.68, W);
    kotak(u - 0.155, u + 0.155, t - 0.17, t + 0.155, y + 0.01, y + 0.45, W);
    bidang(
      [
        [u - 0.17, t + 0.14, y + 0.68],
        [u + 0.17, t + 0.14, y + 0.68],
        [u + 0.15, t + 0.05, y + 0.76],
        [u - 0.15, t + 0.05, y + 0.76],
      ],
      [0, 0.6, 1],
      W,
    );
    bidang(
      [
        [u - 0.15, t + 0.05, y + 0.76],
        [u + 0.15, t + 0.05, y + 0.76],
        [u + 0.15, t - 0.14, y + 0.76],
        [u - 0.15, t - 0.14, y + 0.76],
      ],
      [0, 1, 0],
      W,
    );
    for (const s of [-1, 1])
      bidang(
        [
          [u + s * 0.17, t + 0.14, y + 0.68],
          [u + s * 0.15, t + 0.05, y + 0.76],
          [u + s * 0.15, t - 0.14, y + 0.76],
          [u + s * 0.17, t - 0.16, y + 0.68],
        ],
        [s, 0.3, 0],
        W,
      );
    kotak(u - 0.13, u + 0.13, t + 0.14, t + 0.143, y + 0.625, y + 0.665, HITAM);
    kotak(u - 0.13, u + 0.13, t + 0.14, t + 0.143, y + 0.49, y + 0.61, cat('#24272a'));
    for (let i = 0; i < 4; i++)
      kotak(u - 0.125, u + 0.125, t + 0.143, t + 0.158, y + 0.5 + i * 0.028, y + 0.508 + i * 0.028, cat('#5e6266'));
    kotak(u - 0.09, u + 0.0, t + 0.158, t + 0.163, y + 0.43, y + 0.53, cat('#c2a23a'));
    for (const e of [-0.13, 0.13]) for (const q of [-0.12, 0.1]) kotak(u + e - 0.02, u + e + 0.02, t + q - 0.02, t + q + 0.02, a, y, HITAM); // prettier-ignore
    kabel([
      [u + 0.17, t, y + 0.12],
      [u + 0.3, t + 0.05, y + 0.02],
      [u + 0.6, t - 0.05, a + 0.006],
      [u + 1.1, t + 0.1, a + 0.006],
      [u + 1.3, t - 0.1, a + 0.006],
      [u + 2.4, t - 0.2, a + 0.006],
      [u + 2.95, t - 0.35, a + 0.006],
    ]);
  }
  // pengeras suara miring di kedua sudut belakang
  for (const s of [-1, 1]) {
    const u = s * 1.76,
      t = D0 + 0.44,
      W = cat('#d2cfc4'),
      p = (x, d, y) => [u + x, t + d - s * x * 0.35, a + y];
    bidang([p(-0.22, 0.14, 0), p(0.22, 0.14, 0), p(0.22, 0.02, 0.28), p(-0.22, 0.02, 0.28)], [s * 0.3, 0.45, 0.9], cat('#bdbab0')); // prettier-ignore
    bidang([p(-0.22, 0.02, 0.28), p(0.22, 0.02, 0.28), p(0.2, -0.16, 0.2), p(-0.2, -0.16, 0.2)], [0, 1, -0.4], W); // prettier-ignore
    for (const e of [-1, 1])
      bidang(
        [p(e * 0.22, 0.14, 0), p(e * 0.22, 0.02, 0.28), p(e * 0.2, -0.16, 0.2), p(e * 0.2, -0.16, 0)],
        [e, 0, 0],
        W,
      );
    kabel([
      [u, t - 0.1, a + 0.05],
      [u + s * 0.16, t + 0.05, a + 0.006],
      [u + s * 0.28, t + 0.35, a + 0.006],
      [u + s * 0.12, t + 0.8, a + 0.006],
    ]);
  }
}
