// Plaza dan tangga depan TULT, lalu parkiran kecil dan gedung utilitas di sisi baratnya.
// Plaza dicocokkan dengan rekaman drone (Juli sampai November 2026) dan foto satelit: 7 x 5 petak yang berselang-seling
// batako tulang ikan dan grass-block, dibatasi pita beton kemerahan. Koordinat denah: x utara, z timur, meter.
import { asramaKecil } from '../perkakas/rinci.js';
import { fasad, undi } from '../perkakas/fasad.js';
import { asramaDepan, HALAMAN, POHON } from './asrama-depan.js';
// ujung selatan plaza dan jalur tanam di baratnya berhenti segaris dengan pulau parkir, supaya jalan selatan tetap sekitar 5 m (diukur dari
// foto 360, 30 Desember 2026)
const PUTIH = '#ecece8',
  MERAH = [0.46, 0.014, 0.02], // merah tiang ditulis langsung (linear) supaya tidak ikut digelapkan perkakas/kit.js
  AGAVE = [[16.9, -55.2]],
  BONSAI = [[19.4, -51.4]];
// kisi petak: u ke utara (0 = tepi petak di sisi tangga), v ke timur
export const KISI = { a: 0.125, o: [2.2, -72] };
const di = (u, v) => {
  const c = Math.cos(KISI.a),
    s = Math.sin(KISI.a);
  return [KISI.o[0] + u * c + v * s, KISI.o[1] - u * s + v * c];
};

// tembok putih rendah: dua ruas, terbuka di sisi jalan barat dan di kaki tangga
const TEMBOK_B = [
  [5, -68],
  [3.2, -68.1],
  [2.2, -72],
  [-7, -71.05],
  [-9.36, -70.6],
  [-10.54, -69.8],
  [-11.24, -68.4],
  [-11.48, -66.5],
  [-12.35, -66.4],
];
const TEMBOK_T = [
  [6.86, -55.29],
  [4.96, -54.2],
  [5.43, -50.36],
  [0.14, -49.93],
  [-7.7, -49.05],
  [-9.5, -48.8],
  [-10.61, -49.8],
  [-11.17, -51.5],
  [-11.38, -54.2],
  [-12.28, -54.25],
];
// kanstin hitam putih di luarnya
const TEPI_B = [
  [9.2, -67.2],
  [9.3, -70],
  [9.2, -73.4],
  [8.6, -74.5],
  [7.6, -74.9],
  [2.3, -73.75],
  [-7, -72.75],
  [-9.71, -72.25],
  [-11.45, -71.1],
  [-12.42, -69],
  [-12.7, -66.4],
];
const TEPI_T = [
  [-12.63, -54.2],
  [-12.49, -51.2],
  [-11.66, -48.9],
  [-9.99, -47.45],
  [-6.64, -47.96],
  [0.14, -48.64],
  [5.14, -49.36],
  [9.79, -49.75],
  [11.04, -50.36],
  [11.57, -52.14],
  [11.04, -53.93],
  [10.32, -55.71],
];
// parkiran kecil di barat: jalur tanam berkepala dua, dan pulau di mulut jalan lingkar
const JALUR = [
  [-10.68, -82.45],
  [-10.61, -76.9],
  [-11.17, -76.3],
  [-12.28, -76.6],
  [-13.19, -78.6],
  [-13.53, -82],
  [-13.46, -86],
  [-12.84, -87.8],
  [-11.59, -88.1],
  [-10.82, -87],
  [-10.72, -83.55],
  [5.1, -84.9],
  [5.9, -88.9],
  [7.6, -89.4],
  [8.8, -88.4],
  [9.4, -86],
  [9.3, -82],
  [8.8, -79.8],
  [7.5, -78.5],
  [5.7, -78.6],
  [5.2, -83.85],
];
const PULAU = [
  [13.9, -71.2],
  [13.6, -76],
  [13.4, -81.4],
  [13.9, -83.4],
  [15.4, -84.4],
  [17.2, -83.9],
  [18.3, -82],
  [18.2, -77.5],
  [17.5, -73],
  [16.9, -70.4],
];

export async function bangun({ T, K, lantai, tanam, hp, jeda }) {
  const G = await lantai(tanah);
  await jeda();
  G.add(...(await tangga(T, K)).children);
  await jeda();
  G.add(...(await pintu(T, K)).children);
  await jeda();
  G.add(...(await gedungUtilitas(T, K)).children);
  await jeda();
  G.add(...(await lobi(T, K)).children);
  await jeda();
  G.add(...(await asramaDepan(T, K)).children);
  await jeda();
  G.add(...(await pohon(tanam)));
  return G;
}

// garis tembok tebal w: muka luar, muka dalam, topi, dan tutup di kedua ujung
function pita(D, C, p, w, y0, y1, warna) {
  const n = p.length,
    c = C(warna),
    kaki = [0.8, 0.8, 1, 1],
    g = p.map((q, i) => {
      const a = p[Math.max(0, i - 1)],
        b = p[Math.min(n - 1, i + 1)],
        s = (u, v) => {
          const l = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1;
          return [-(v[1] - u[1]) / l, (v[0] - u[0]) / l];
        },
        m = i ? s(a, q) : s(q, b),
        k = i < n - 1 ? s(q, b) : m,
        d = 1 + m[0] * k[0] + m[1] * k[1];
      return [(m[0] + k[0]) / Math.max(0.5, d), (m[1] + k[1]) / Math.max(0.5, d)];
    });
  const f = (i, e, y) => [p[i][0] + (g[i][0] * e * w) / 2, y, p[i][1] + (g[i][1] * e * w) / 2];
  for (let i = 0; i < n - 1; i++) {
    for (const e of [-1, 1])
      D.bidang(
        'tembok',
        [f(i, e, y0), f(i + 1, e, y0), f(i + 1, e, y1), f(i, e, y1)],
        [g[i][0] * e, 0, g[i][1] * e],
        c,
        { gelap: kaki },
      );
    D.bidang('tembok', [f(i, -1, y1), f(i + 1, -1, y1), f(i + 1, 1, y1), f(i, 1, y1)], [0, 1, 0], c);
  }
  for (const [i, j] of [
    [0, 1],
    [n - 1, n - 2],
  ])
    D.bidang(
      'tembok',
      [f(i, -1, y0), f(i, 1, y0), f(i, 1, y1), f(i, -1, y1)],
      [p[i][0] - p[j][0], 0, p[i][1] - p[j][1]],
      c,
    );
}

async function tanah({ datar, garis, kanstin, smooth, jeda }) {
  const P = [...TEMBOK_B]
      .reverse()
      .slice(1)
      .concat(
        Array.from({ length: 9 }, (_, i) => {
          const t = 1 - i / 8;
          return [7.05 - 1.13 * t - 7.6 * t * (1 - t), -56 - 12.04 * t];
        }),
        TEMBOK_T.slice(0, -1),
      ),
    H = 0.1,
    licin = p => smooth(p, false);
  await jeda();
  datar(9, 0, P, 0.13, { a: -KISI.a, o: KISI.o });
  await jeda();
  datar(5, 0, [...licin(TEPI_B), ...[...TEMBOK_B].reverse(), [8.4, -67.2]], H, { sd: 11 });
  datar(
    5,
    0,
    [...licin(TEPI_T), [9.4, -56.6], ...TEMBOK_T].map(q => q),
    H,
    { sd: 11 },
  );
  await jeda();
  kanstin(licin(TEPI_B), false, { sisi: -1, sd: 31 });
  kanstin(licin(TEPI_T), false, { sisi: 1, sd: 32 });
  // undakan landai di mulut plaza
  await jeda();
  datar(
    7,
    0,
    [
      [-12.28, -66.3],
      [-11.45, -66.4],
      [-11.34, -54.2],
      [-12.21, -54.25],
    ],
    0.075,
    { e: () => [1.2, 0.6], sd: 1 },
  );
  kanstin(
    [
      [-12.28, -66.2],
      [-12.21, -54.35],
    ],
    false,
    { jenis: 1, h: 0.08, w: 0.12, bl: 1.2, sisi: 1 },
  );
  // tutup lubang periksa
  await jeda();
  const kotak = (x, z, w) => {
    const c = Math.cos(KISI.a),
      s = -Math.sin(KISI.a);
    return [
      [-w, -w],
      [w, -w],
      [w, w],
      [-w, w],
    ].map(([p, q]) => [x + (p * c - q * s) / 2, z + (p * s + q * c) / 2]);
  };
  await jeda();
  for (const [u, v] of [
    [-0.72, 5.55],
    [-0.72, 14.9],
  ]) {
    await jeda();
    const [x, z] = di(u, v);
    datar(7, 0, kotak(x, z, 1), 0.136, { sd: 3 });
    datar(14, 0, kotak(x, z, 0.78), 0.142, { a: -KISI.a, o: [x, z] });
  }
  // parkiran barat
  await jeda();
  for (const p of [JALUR, PULAU]) {
    await jeda();
    const q = smooth(p, true);
    datar(5, 0, q, H, { sd: 11 });
    kanstin(q, true);
  }
  await jeda();
  for (let i = 1; i < 7; i++) {
    await jeda();
    const x = -10.9 + i * 2.6,
      z = -82.6 - (x + 12.3) * 0.08;
    if (x < 5)
      garis(
        11,
        0,
        [
          [x, z + 0.1],
          [x + 0.42, z + 4.6],
        ],
        0.1,
        0,
        { sd: 1 },
      );
    if (x < 4)
      garis(
        11,
        0,
        [
          [x, z - 1.3],
          [x - 0.42, z - 5.6],
        ],
        0.1,
        0,
        { sd: 1 },
      );
  }
  // mulut halaman Dormitory Hall di ujung jalan asrama
  await jeda();
  datar(6, 0, HALAMAN, 0.115, { sd: 1 });
  // tepi barat: trotoar beton di kaki gedung, lalu kanstin yang menyambung ke jalan lingkar
  await jeda();
  const kaki = [
      [-19.4, -91],
      [6.4, -94.1],
      [11.4, -94.6],
    ],
    sambung = smooth(
      [
        [11.4, -94.6],
        [15.4, -95],
        [18.6, -96.3],
        [22, -98.7],
        [27.5, -104.2],
        [34.9, -110.3],
      ],
      false,
    );
  await jeda();
  datar(7, 0, [...kaki, [11.4, -96.4], [6.4, -96.4], [-19.4, -93]], 0.11, { e: () => [2.4, 2.4], sd: 1 });
  kanstin(kaki, false, { sisi: 1, h: 0.12, jenis: 1, sd: 33 });
  await jeda();
  datar(5, 0, [...sambung, [30, -113], [18, -112], [11.6, -104], [11.4, -96.4]], H, { sd: 14 });
  kanstin(sambung, false, { sisi: 1, sd: 34 });
}

// tangga lengkung dari plaza: tiga lintasan, sebelas anak tangga tiap lintasan (titik sudut pagarnya hasil triangulasi)
async function tangga(T, K) {
  const D = K.daerah('tangga'),
    { C, R } = K,
    S = [
      [7, 0, -56],
      [10.56, 1.75, -57.46],
      [11.66, 1.75, -57.61],
      [15.09, 3.7, -57.97],
      [17.3, 3.7, -58.19],
      [20.5, 5.6, -58.35],
    ],
    N = [
      [5.87, 0, -68.04],
      [9.57, 1.75, -66.48],
      [10.6, 1.75, -66.44],
      [14.01, 3.7, -66.7],
      [16.38, 3.7, -67.04],
      [20.06, 5.6, -67.33],
    ];
  await K.jeda();
  const tepi = (E, s) => {
      const f = s * 5,
        i = Math.min(4, f | 0),
        t = f - i;
      return [0, 1, 2].map(k => E[i][k] + (E[i + 1][k] - E[i][k]) * t);
    },
    cembung = s => Math.max(0, 1 - (s * 5) / 1.7) ** 0.8 * 1.9,
    NB = 12,
    granit = K.BAHAN.granit ? 'granit' : 'tembok';
  await K.jeda();
  const baris = (s, maju = 0) =>
    Array.from({ length: NB + 1 }, (_, k) => {
      const t = k / NB,
        a = tepi(S, s),
        b = tepi(N, s);
      return [a[0] + (b[0] - a[0]) * t - cembung(s) * 4 * t * (1 - t) + maju, a[2] + (b[2] - a[2]) * t];
    });
  await K.jeda();
  const anak = [];
  for (let f = 0; f < 5; f++) {
    const n = f % 2 ? 1 : 11;
    for (let i = 0; i < n; i++)
      anak.push([(f + i / n) / 5, (f + (i + 1) / n) / 5, f % 2 ? 0 : [1.75, 0, 1.95, 0, 1.9][f] / 11]);
  }
  await K.jeda();
  let y = 0;
  const injak = C('#d9dcdd'),
    tegak = C('#cfd2d3'),
    alur = C('#6f706d');
  await K.jeda();
  for (const [a, b, h] of anak) {
    await K.jeda();
    const A = baris(a),
      E = baris(b),
      y1 = y + h,
      v = R(0.96, 1.03),
      w = injak.map(q => q * v);
    for (let k = 0; k < NB; k++) {
      const j = k + 1;
      if (h)
        D.bidang(
          granit,
          [
            [A[k][0], y, A[k][1]],
            [A[j][0], y, A[j][1]],
            [A[j][0], y1, A[j][1]],
            [A[k][0], y1, A[k][1]],
          ],
          [-1, 0, 0],
          tegak,
        );
      D.bidang(
        granit,
        [
          [A[k][0], y1, A[k][1]],
          [A[j][0], y1, A[j][1]],
          [E[j][0], y1, E[j][1]],
          [E[k][0], y1, E[k][1]],
        ],
        [0, 1, 0],
        w,
        {
          uv: [
            [A[k][1] / 1.2, A[k][0] / 1.2],
            [A[j][1] / 1.2, A[j][0] / 1.2],
            [E[j][1] / 1.2, E[j][0] / 1.2],
            [E[k][1] / 1.2, E[k][0] / 1.2],
          ],
        },
      );
      if (h)
        for (const [u, v] of K.ringkas
          ? [[0.035, 0.065]]
          : [
              [0.04, 0.047],
              [0.062, 0.069],
              [0.084, 0.091],
            ])
          D.bidang(
            'hias',
            [
              [A[k][0] + u, y1, A[k][1]],
              [A[j][0] + u, y1, A[j][1]],
              [A[j][0] + v, y1, A[j][1]],
              [A[k][0] + v, y1, A[k][1]],
            ],
            [0, 1, 0],
            alur,
          );
    } // tiga alur antiselip di bibir anak tangga
    y = y1;
  }
  await K.jeda();
  {
    const a = tepi(S, 1),
      b = tepi(N, 1);
    D.bidang(
      granit,
      [
        [a[0], 5.6, a[2]],
        [b[0], 5.6, b[2]],
        [26, 5.61, -67.6],
        [26, 5.61, -59.6],
      ],
      [0, 1, 0],
      injak,
    );
  } // pelataran atas
  await K.jeda();
  const bawah = p => Math.max(0, p[1] - 0.35),
    tb = 0.32,
    c1 = C(PUTIH),
    c2 = C(PUTIH, 0.84);
  await K.jeda();
  for (const [E, sg] of [
    [S, 1],
    [N, -1],
  ]) {
    await K.jeda();
    const e = [...E, [E[5][0] + 2.2, 5.6, E[5][2]]],
      f = (p, o, yy) => [p[0], yy, p[2] + sg * o],
      t = p => p[1] + 0.8;
    for (let i = 0; i < e.length - 1; i++) {
      const a = e[i],
        b = e[i + 1];
      D.bidang('tembok', [f(a, tb, bawah(a)), f(b, tb, bawah(b)), f(b, tb, t(b)), f(a, tb, t(a))], [0, 0, sg], c1, {
        gelap: [0.82, 0.82, 1, 1],
      });
      D.bidang('tembok', [f(a, 0, a[1] - 0.1), f(b, 0, b[1] - 0.1), f(b, 0, t(b)), f(a, 0, t(a))], [0, 0, -sg], c1, {
        gelap: [0.8, 0.8, 1, 1],
      });
      D.bidang('tembok', [f(a, 0, t(a)), f(b, 0, t(b)), f(b, tb, t(b)), f(a, tb, t(a))], [0, 1, 0], c1);
      if (!i) D.bidang('tembok', [f(a, 0, 0), f(a, tb, 0), f(a, tb, t(a)), f(a, 0, t(a))], [-1, 0, 0], c1);
    }
    // pegangan pipa nirkarat di atas tembok
    const r = e.map(p => [p[0], p[1] + (K.ringkas ? 1.06 : 1.0), p[2] + (sg * tb) / 2]);
    r[0][0] += 0.15;
    if (K.ringkas) pipa(D, C, r, 0.04, '#d3d7d8');
    else {
      // pipa disambung las tiap beberapa meter: agak bengkok, kusam di tempat yang sering dipegang, tiangnya tidak sejarak, kaki berpelat baut
      const hr = (a, b) => {
          const v = Math.sin(a * 12.99 + b * 78.23 + sg) * 43758.5;
          return v - Math.floor(v);
        },
        L = [];
      r.slice(0, -1).forEach((a, i) => {
        const b = r[i + 1],
          n = Math.max(2, Math.round(Math.hypot(b[0] - a[0], b[2] - a[2]) / 0.62));
        for (let k = i ? 1 : 0; k <= n; k++) {
          const q = k / n,
            ujung = k === 0 || k === n ? 0.3 : 1;
          L.push([0, 1, 2].map(j => a[j] + (b[j] - a[j]) * q + (j ? (hr(i * 20 + k, j) - 0.5) * 0.02 * ujung : 0)));
        }
      });
      const nada = ['#e2e5e5', '#d2d5d5', '#dcdfdf', '#c9cccc'];
      for (let i = 0, k = 0; i < L.length - 1; k++) {
        const m = Math.min(L.length - 1, i + 2 + Math.floor(3 * hr(k, 7)));
        pipa(D, C, L.slice(i, m + 1), 0.03 + 0.002 * hr(k, 8), nada[Math.floor(4 * hr(k, 9))], 9, 'tembok');
        if (m < L.length - 1) {
          const a = L[m],
            b = L[m + 1],
            g = q => a.map((v, j) => v + (b[j] - v) * q);
          pipa(D, C, [g(-0.022), g(0.03)], 0.034, '#8b8882', 9, 'tembok');
        }
        i = m;
      }
    }
    for (let i = 0; i < r.length - 1; i++) {
      const a = r[i],
        b = r[i + 1],
        n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[2] - a[2]) / 1.7));
      for (let k = 0; k <= n; k++) {
        const v = Math.sin(i * 12.99 + k * 78.23 + sg) * 43758.5,
          h = v - Math.floor(v),
          q = k / n + (K.ringkas || !k || k === n ? 0 : ((h - 0.5) * 0.16) / n),
          p = [0, 1, 2].map(j => a[j] + (b[j] - a[j]) * (i || k ? q : 0.04));
        if (!K.ringkas) {
          const y = p[1] - 0.2;
          D.tabung(p[0], p[2], 0.055, y, y + 0.012, '#8e8c86', { n: 10 });
          D.tabung(p[0], p[2], 0.03, y + 0.012, y + 0.024, '#75706a', { n: 8, r1: 0.02 });
          for (let e = 0; e < 3; e++)
            D.tabung(
              p[0] + 0.04 * Math.cos(e * 2.1 + h * 6),
              p[2] + 0.04 * Math.sin(e * 2.1 + h * 6),
              0.008,
              y + 0.012,
              y + 0.022,
              '#5e4a3c',
              { n: 5 },
            );
          D.tabung(p[0], p[2], 0.024, p[1] - 0.062, p[1] - 0.03, '#8a867e', { n: 8, r1: 0.034, tutup: false });
        }
        D.tabung(p[0], p[2], 0.014, p[1] - (K.ringkas ? 0.28 : 0.22), p[1], '#c9cdce', { n: 5, tutup: false });
      }
    }
  }
  await K.jeda();
  for (let i = 0; i < 5; i++)
    D.bidang(
      'tembok',
      [
        [S[i][0], bawah(S[i]), S[i][2] + 0.3],
        [S[i + 1][0], bawah(S[i + 1]), S[i + 1][2] + 0.3],
        [N[i + 1][0], bawah(N[i + 1]), N[i + 1][2] - 0.3],
        [N[i][0], bawah(N[i]), N[i][2] - 0.3],
      ],
      [0, -1, 0],
      c2.map(q => q * 0.7),
    );
  await K.jeda();
  for (const [x, z, h] of [
    [10.8, -57.9, 1.2],
    [18.6, -58.2, 4.2],
    [10.4, -65.8, 1.2],
    [18.2, -66.6, 4.2],
  ])
    D.tabung(x, z, 0.62, -0.2, h, K.ringkas ? '#a01f26' : MERAH, { n: 18, tutup: false });
  // tembok plaza, dan tiang bendera yang tapaknya di petak kedua dari barat
  await K.jeda();
  pita(D, C, TEMBOK_B, 0.22, 0, 0.5, PUTIH);
  pita(D, C, TEMBOK_T, 0.22, 0, 0.5, PUTIH);
  return D.jadi();
}

// pipa menyusuri titik-titik, sambungan dipotong menurut garis bagi
function pipa(D, C, p, r, warna, n = 7, b = 'logam') {
  const c = C(warna),
    kur = (a, e) => a.map((v, i) => v - e[i]),
    sat = v => {
      const l = Math.hypot(...v) || 1;
      return v.map(q => q / l);
    },
    sil = (a, e) => [a[1] * e[2] - a[2] * e[1], a[2] * e[0] - a[0] * e[2], a[0] * e[1] - a[1] * e[0]];
  const cc = p.map((q, i) => {
    const d = sat(kur(p[Math.min(p.length - 1, i + 1)], p[Math.max(0, i - 1)])),
      s = sat(sil(d, Math.abs(d[1]) > 0.97 ? [1, 0, 0] : [0, 1, 0])),
      u = sil(s, d);
    return Array.from({ length: n }, (_, k) => {
      const t = (k / n) * Math.PI * 2,
        x = Math.cos(t) * r,
        y = Math.sin(t) * r;
      return [[0, 1, 2].map(j => q[j] + s[j] * x + u[j] * y), [0, 1, 2].map(j => s[j] * x + u[j] * y)];
    });
  });
  for (let i = 0; i < p.length - 1; i++)
    for (let k = 0; k < n; k++) {
      const m = (k + 1) % n,
        a = cc[i][k],
        e = cc[i][m],
        f = cc[i + 1][m],
        g = cc[i + 1][k];
      D.bidang(
        b,
        [a[0], e[0], f[0], g[0]],
        [0, 1, 2].map(j => a[1][j] + e[1][j]),
        c,
        { arah: [a, e, f, g].map(q => sat(q[1])) },
      );
    }
}

// mulut gedung di ujung tangga: tiang merah, nama tiga fakultas, dan rangka pipa putih di bawah kanopi
async function pintu(T, K) {
  const D = K.daerah('pintu'),
    { C } = K,
    c = [22.4, -62.9],
    y = 9.24;
  await K.jeda();
  for (const [x, z] of [
    [24.7, -64.5],
    [24.6, -59.7],
    [24.4, -68.6],
  ])
    D.tabung(x, z, 0.44, 5.6, 9.3, K.ringkas ? '#a01f26' : MERAH, { n: 18, tutup: false });
  await K.jeda();
  const titik = (t, k, h = y) => [c[0] + 6.1 * k * Math.cos(t), h, c[1] + 6.4 * k * Math.sin(t)],
    PI = Math.PI,
    W = '#e2e2de',
    s1 = K.ringkas ? 26 : 84,
    s2 = K.ringkas ? 16 : 56; // kanopinya persis di atas kepala: tepinya harus bundar
  await K.jeda();
  pipa(
    D,
    C,
    Array.from({ length: s1 + 1 }, (_, i) => titik(PI * (0.42 + (1.16 * i) / s1), 1.012, 9.42)),
    0.2,
    W,
    K.ringkas ? 8 : 10,
    'tembok',
  );
  await K.jeda();
  for (const k of [0.72, 0.42])
    pipa(
      D,
      C,
      Array.from({ length: s2 + 1 }, (_, i) => titik(PI * (0.42 + (1.16 * i) / s2), k, y - 0.16)),
      0.06,
      W,
      K.ringkas ? 5 : 8,
      K.ringkas ? 'tembok' : 'hias',
    );
  await K.jeda();
  for (let i = 0; i < 9; i++) {
    await K.jeda();
    const t = PI * (0.5 + i / 8);
    pipa(
      D,
      C,
      [
        titik(t, 0.99, 9.3),
        titik(t, 0.72, y - 0.16),
        titik(t, 0.42, y - 0.3),
        [c[0] + 1.6, y - 0.5, c[1] + 1.9 * Math.sin(t)],
      ],
      0.065,
      W,
      K.ringkas ? 5 : 8,
      K.ringkas ? 'tembok' : 'hias',
    );
  }
  if (!K.ringkas) {
    // sisi bawah kanopi: lembar kaca susu bersambung yang tembus cahaya, sedikit debu di tepi, pelat buhul pipa berbaut, lampu tanam, dan pipa kabel
    const h = (a, b) => {
        const v = Math.sin(a * 12.99 + b * 78.23 + 2) * 43758.5;
        return v - Math.floor(v);
      },
      yb = 9.292,
      bw = (P, w, d = 0) =>
        D.bidang(
          'hias',
          P.map(([x, z]) => [x, yb - d, z]),
          [0, -1, 0],
          w,
        ),
      P2 = (t, k) => {
        const q = titik(t, k);
        return [q[0], q[2]];
      };
    for (let i = 0; i < 28; i++)
      for (const [j, k0, k1] of [
        [0, 0.02, 0.42],
        [1, 0.42, 0.72],
        [2, 0.72, 0.995],
      ]) {
        const a = (i / 28) * 2 * PI,
          b = ((i + 1) / 28) * 2 * PI,
          k = 0.74 + 0.12 * h(i, j + 9),
          e = 0.004 / k1;
        bw(
          [
            P2(a + e, k0 + 0.002),
            P2(b - e, k0 + 0.002),
            P2(b - e, k1 - 0.002),
            P2((a + b) / 2, k1 - 0.002),
            P2(a + e, k1 - 0.002),
          ],
          [k * 0.97, k, k * 0.97],
        );
      }
    for (const k of [0.87, 0.57])
      pipa(
        D,
        C,
        Array.from({ length: s2 + 1 }, (_, i) => titik(PI * (0.42 + (1.16 * i) / s2), k, y - 0.02)),
        0.045,
        W,
        6,
        'hias',
      ); // gording melengkung di antara rangka pipa
    for (let i = 0; i < 9; i++)
      for (const k of [0.72, 0.42]) {
        const q = titik(Math.PI * (0.5 + i / 8), k, k > 0.5 ? y - 0.16 : y - 0.3);
        D.kotak(q[0], q[2], 0.26, 0.26, q[1] + 0.055, q[1] + 0.075, (Math.PI * i) / 8, '#a9a7a0', { bawah: true });
        D.tabung(q[0], q[2], 0.014, q[1] + 0.06, yb, '#8c8a84', { n: 5, tutup: false });
        for (const [u, v] of [
          [-0.09, -0.09],
          [0.09, -0.09],
          [0.09, 0.09],
          [-0.09, 0.09],
        ])
          D.tabung(q[0] + u, q[2] + v, 0.014, q[1] + 0.035, q[1] + 0.056, '#6b4a38', { n: 5 });
      }
    for (const [t, k] of [
      [1.9, 0.57],
      [2.7, 0.57],
      [3.6, 0.57],
      [4.4, 0.57],
    ]) {
      const q = titik(t, k);
      D.tabung(q[0], q[2], 0.13, yb - 0.05, yb, '#c9c8c2', { n: 14, tutup: false });
      bw(
        Array.from({ length: 4 }, (_, i) => [q[0] + 0.1 * Math.cos(i * 1.571), q[2] + 0.1 * Math.sin(i * 1.571)]),
        [0.62, 0.6, 0.54],
        0.03,
      );
    }
    pipa(
      D,
      C,
      Array.from({ length: 26 }, (_, i) => titik(1.7 + i * 0.115, 0.57 + 0.004 * Math.sin(i * 2.3), yb - 0.022)),
      0.016,
      '#b9b6ab',
      6,
      'hias',
    );
  }
  // papan nama: huruf logam di dinding gelap
  await K.jeda();
  const tulis = (baris, kanan) => {
    const w = 1024,
      h = 512,
      k = document.createElement('canvas');
    k.width = w;
    k.height = h;
    const g = k.getContext('2d');
    g.fillStyle = '#d6d8d8';
    g.textBaseline = 'alphabetic';
    g.textAlign = kanan ? 'right' : 'left';
    let yy = 0;
    for (const [s, u] of baris) {
      g.font = `700 ${u}px "Trebuchet MS", "Segoe UI", Roboto, Arial, sans-serif`;
      yy += u * 1.02;
      g.fillText(s, kanan ? w - 8 : 8, yy, w - 16);
    }
    const t = new T.CanvasTexture(k);
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  };
  await K.jeda();
  const G = await D.jadi();
  for (const [b, kanan, z] of [
    [
      [
        ['Fakultas', 66],
        ['Teknik Elektro', 118],
        ['Fakultas', 66],
        ['Rekayasa Industri', 118],
      ],
      true,
      -66.72,
    ],
    [
      [
        ['Fakultas', 66],
        ['Informatika', 118],
      ],
      false,
      -62.35,
    ],
  ]) {
    const m = new T.Mesh(
      new T.PlaneGeometry(2.66, 1.33),
      new T.MeshStandardMaterial({
        map: tulis(b, kanan),
        alphaTest: 0.45,
        roughness: 0.5,
        metalness: 0.2,
        side: T.DoubleSide,
      }),
    );
    m.position.set(kanan ? 25.42 : 25.62, 8.05, z);
    m.rotation.y = -Math.PI / 2;
    m.name = 'tulisan';
    G.add(m);
  }
  await K.jeda();
  return G;
}

// gedung utilitas menurut foto 360 (foto 350-354): badan kelabu muda, kisi gelap berbingkai di bawah tritisan datar, pintu besi ganda
// berkanopi seng, dan serambi tangki di ujung utara
async function gedungUtilitas(T, K) {
  const D = K.daerah('utilitas'),
    F = fasad(T, D, K),
    a = -0.112,
    p = D.sudut(-6.2, -99.4, 25.6, 10.4, a),
    H = 4.7,
    CAT = '#d3d7d8',
    BESI = '#7f8d98';
  D.dinding(p, 0, H, CAT);
  D.dinding(D.geser(p, 0.02), 0, 0.3, '#96979a');
  await K.jeda();
  const at = D.geser(p, 0.7);
  D.dinding(at, H - 0.1, H + 0.5, '#dfe1e0');
  D.plat(at, H - 0.1, '#a9aaa8', { turun: true });
  D.plat(at, H + 0.5, '#a3a3a4', { b: 'seng' });
  D.bibir(at, H + 0.45, H + 0.6, 0.22, '#d4d4cf');
  const kisi = (f, u0, u1, v0, v1) => {
    f(u0 - 0.08, u1 + 0.08, v0 - 0.08, v1 + 0.08, '#8f9698');
    f(u0, u1, v0, v1, '#2b2e30', { maju: 0.045 });
    if (K.ringkas) return;
    const n = Math.max(2, Math.round((u1 - u0) / 0.85));
    for (let i = 1; i < n; i++) {
      const u = u0 + ((u1 - u0) * i) / n;
      f(u - 0.03, u + 0.03, v0, v1, '#8f9698', { maju: 0.07 });
    }
    for (let v = v0 + 0.12; v < v1 - 0.05; v += 0.16) f(u0, u1, v, v + 0.05, '#5d6365', { maju: 0.06 });
  };
  await K.jeda();
  const f = D.mukaKe(p, 2); // muka ke parkiran; u dari utara ke selatan
  F.kolom(f, [0.15, 6.6, 11.1, 14.7, 18.2, 25.45], 0, H - 0.1, { lebar: 0.3, tonjol: 0.1, warna: '#dcdfdf' });
  for (const [u0, u1] of [
    [2.6, 5.8],
    [7.2, 10.6],
    [11.7, 13.5],
    [15.4, 17.8],
    [18.9, 20.2],
    [21.5, 23.2],
  ]) {
    await K.jeda();
    kisi(f, u0, u1, 3.3, 4.45);
  }
  // pintu besi: dua daun, jendela kecil gelap, tanda bahaya
  for (const u of [9.3, 19.4, 22.7]) {
    await K.jeda();
    f.kotak(u - 0.98, u + 0.98, 0, 2.34, 0.06, '#66727b');
    for (const e of [-1, 1]) {
      const m = u + e * 0.46;
      f(m - 0.43, m + 0.43, 0.04, 2.25, BESI, { maju: 0.075 });
      f(m - 0.16, m + 0.16, 1.5, 1.85, '#22282b', { b: 'kaca', maju: 0.09 });
      f(m - 0.11, m + 0.11, 1.1, 1.32, e > 0 ? '#c8a63a' : '#b5372b', { maju: 0.09 });
    }
  }
  // kanopi seng di atas siku putih
  const kanopi = (u0, u1) => {
    const q = (u, d, y) => {
      const [x, z] = f.titik(u, d);
      return [x, y, z];
    };
    for (const s of [1, -1])
      D.bidang(
        'seng',
        [
          q(u0, 0.05, 2.95 + s * 0.015),
          q(u1, 0.05, 2.95 + s * 0.015),
          q(u1, 1.3, 2.6 + s * 0.015),
          q(u0, 1.3, 2.6 + s * 0.015),
        ],
        [0, s, 0],
        K.C('#a9adac', s > 0 ? 1 : 0.7),
      );
    for (let i = 0, n = Math.round((u1 - u0) / 1.6); i <= n; i++) {
      const u = u0 + 0.1 + ((u1 - u0 - 0.2) * i) / n;
      D.balok(q(u, 0.05, 2.9), q(u, 1.25, 2.56), 0.06, '#e6e7e4');
      D.balok(q(u, 0.05, 2.2), q(u, 1.05, 2.6), 0.05, '#e6e7e4');
    }
  };
  kanopi(8, 10.6);
  kanopi(18, 24.1);
  // kotak meteran berkaki di antara dua pintu selatan, payung merah yang dilipat di depannya
  f.kotak(20.65, 21.45, 0.75, 1.75, 0.35, '#c3c8c8', { mulai: 0.1 });
  for (const u of [20.7, 21.4]) f.kotak(u - 0.03, u + 0.03, 0, 0.75, 0.06, '#7f8587', { mulai: 0.2 });
  {
    const [x, z] = f.titik(15.3, 1);
    D.tabung(x, z, 0.24, 0, 0.42, '#e4e4df', { n: K.ringkas ? 6 : 12 });
    D.tabung(x, z, 0.025, 0.42, 2.3, '#c9cccb', { n: 5 });
    D.tabung(x, z, 0.16, 0.95, 2.2, '#b5332a', { n: K.ringkas ? 5 : 8, r1: 0.04 });
  }
  await K.jeda();
  {
    const b = D.mukaKe(p, 0);
    for (let i = 0; i < 6; i++) kisi(b, 1.4 + i * 4, 3.4 + i * 4, 3.3, 4.45);
  }
  // serambi: atap lebih rendah berlisplang putih, dua tangki bulat di balik pegangan nirkarat
  await K.jeda();
  const s = D.sudut(8.9, -101.1, 4.7, 9.4, a),
    hs = 3.05;
  for (const i of [1, 2]) D.kotak(...D.geser(s, -0.2)[i], 0.28, 0.28, 0, hs, a, '#e1e1dd', { atap: false });
  D.dinding(s, hs, hs + 0.62, '#e4e4e0');
  D.plat(s, hs, '#8f8d88', { turun: true });
  D.plat(D.geser(s, -0.2), hs + 0.5, '#7c4a42', { b: 'seng' });
  D.bibir(s, hs + 0.3, hs + 0.62, 0.2, '#dcdcd7');
  D.plat(s, 0.12, '#8a8883');
  await K.jeda();
  const t = D.mukaKe(s, 2);
  const bulat = (u, y, r) => {
    const [x, z] = t.titik(u, -1.1),
      [x1, z1] = t.titik(u, -4.2),
      n = 18;
    for (let i = 0; i < n; i++) {
      const A = (i / n) * 2 * Math.PI,
        B = ((i + 1) / n) * 2 * Math.PI,
        q = (x0, z0, w, rr) => [x0 + Math.cos(w) * rr, y + Math.sin(w) * rr, z0];
      D.bidang(
        'tembok',
        [q(x, z, A, r), q(x, z, B, r), q(x1, z1, B, r), q(x1, z1, A, r)],
        [Math.cos((A + B) / 2), Math.sin((A + B) / 2), 0],
        K.C('#d9d9d4'),
      );
      D.bidang('tembok', [[x, y, z + 0.16], q(x, z, A, r), q(x, z, B, r)], [0, 0, 1], K.C('#e6e5df'));
    }
  };
  await K.jeda();
  bulat(1.6, 1.35, 0.95);
  bulat(3.45, 1.85, 0.62);
  for (let i = 0; i <= 4; i++) {
    const [x, z] = t.titik(0.25 + i * 1.05, 0);
    D.tabung(x, z, 0.025, 0.1, 1.1, '#c3c8c9', { n: 5, tutup: false });
  }
  for (const y of [0.4, 0.75, 1.08]) t.kotak(0.2, 4.5, y, y + 0.04, 0.04, '#c3c8c9');
  // tembok rendah, pipa air putih, hidran merah, dan rambu dilarang masuk di mulut jalan lingkar
  await K.jeda();
  D.kotak(13.6, -96.6, 3.4, 0.14, 0, 0.5, -0.05, '#d8d7d1');
  for (let i = 0; i < 4; i++) {
    const x = 12.4 + i * 0.75;
    D.tabung(x, -97.5, 0.07, 0, 1.15, '#e3e4e0', { n: 6 });
  }
  D.balok([12.2, 1.1, -97.5], [15, 1.1, -97.5], 0.14, '#e3e4e0');
  D.kotak(16.4, -98.2, 0.8, 0.5, 0, 1.2, -0.05, '#c4956c');
  for (const [x, z] of [[19.6, -99.6]]) {
    D.tabung(x, z, 0.12, 0, 0.75, '#b3201f', { n: 8 });
    D.kotak(x, z, 0.5, 0.16, 0.42, 0.56, 0, '#b3201f');
  }
  await K.jeda();
  {
    const [x, z] = [21.4, -100.2];
    D.tabung(x, z, 0.035, 0, 2.3, '#6f2024', { n: 6 });
    const q = (w, r, e) => [x + e, 2.05 + Math.sin(w) * r, z + Math.cos(w) * r];
    for (let i = 0; i < 16; i++) {
      const A = (i / 16) * 2 * Math.PI,
        B = ((i + 1) / 16) * 2 * Math.PI;
      for (const e of [0.05, -0.05])
        D.bidang('hias', [[x + e, 2.05, z], q(A, 0.32, e), q(B, 0.32, e)], [e, 0, 0], K.C('#c01d22'));
    }
    for (const e of [0.07, -0.07])
      D.bidang(
        'hias',
        [
          [x + e, 1.98, z - 0.22],
          [x + e, 1.98, z + 0.22],
          [x + e, 2.12, z + 0.22],
          [x + e, 2.12, z - 0.22],
        ],
        [e, 0, 0],
        K.C('#efefec'),
      );
  }
  return asramaKecil(D, K, 'asrama');
}

// lobi di lantai dasar TULT, menghadap jalan turun-naik di bawah tangga (foto 345-349): pita putih bertulisan merah, pintu kaca gelap, undakan batu krem,
// alas putih di kaki tiang, dan tanjakan berpegangan. Badan menaranya (tempat/tult/) memakai cahaya panggang dan tidak diubah: semua ini
// berdiri beberapa senti di depannya.
async function lobi(T, K) {
  const D = K.daerah('lobi'),
    F = fasad(T, D, K),
    hp = K.ringkas,
    KEY = [
      [152, 31.6],
      [165, 31],
      [180, 30.7],
    ],
    KREM = '#d8cfbd',
    PT = '#e4e4e0',
    BAJA = '#b9bfc1';
  // titik pada sudut t dan jarak o dari poros dinding, sama dengan pol() di tempat/tult/. t mengecil ke timur
  const pol = (t, o) => {
    const s = t > 180 ? 360 - t : t,
      i = s < 165 ? 0 : 1,
      [a, b] = [KEY[i], KEY[i + 1]],
      r = b[1] + ((a[1] - b[1]) * (b[0] - s)) / (b[0] - a[0]) + o,
      w = (t * Math.PI) / 180,
      c = r * Math.cos(w),
      n = r * Math.sin(w);
    return [53.9 + c * 0.9965 + n * 0.083, -67.4 - c * 0.083 + n * 0.9965];
  };
  const A = 186.5,
    B = 158.5,
    muka = (a, b, o) => F.depan(pol(a, o), pol(b, o)),
    tiap = (a, b, n, buat) => {
      for (let i = 0; i < n; i++) buat(muka(a + ((b - a) * i) / n, a + ((b - a) * (i + 1)) / n, buat.o), i);
    };
  const dinding = (f, i) => {
    f(0, f.L, 3.05, 4.7, PT, { b: 'tembok', maju: 0 });
    f(0, f.L, 0.96, 3.05, i % 9 === 0 || i % 9 === 8 ? PT : '#8f9698', { b: 'tembok', maju: 0 });
    if (i % 9 === 0 || i % 9 === 8) return;
    F.jendela(f, 0.05, f.L - 0.05, 1, 2.98, {
      bagi: 2,
      kusen: BAJA,
      kaca: '#1c2326',
      tirai: 0,
      lebar: 0.04,
      sela: 0.05,
    });
    f(0.05, f.L - 0.05, 2.42, 2.5, BAJA, { maju: 0.06 });
  };
  dinding.o = -2.12;
  tiap(A, B, 9, dinding);
  await K.jeda();
  // huruf merah: tiap kata di mukanya sendiri supaya mengikuti lengkung dinding
  for (const [t, a, b] of [
    ['Telkom', 184.4, 180.1],
    ['University', 179.4, 173.6],
    ['Landmark', 172.9, 167.3],
    ['Tower', 166.6, 162.8],
  ]) {
    const f = muka(a, b, -2.02);
    F.tulis(f, 0, f.L, 3.45, 4.2, { teks: [t], warna: '#b3261f', tebal: 800 }, { maju: 0.04, titik: 130 });
  }
  // undakan batu krem dari teras ke jalan; semuanya berhenti 80 cm dari dinding supaya lajur di bawah tangga tetap lega
  await K.jeda();
  const NS = 5,
    h = 0.98 / NS,
    n = hp ? 4 : 9,
    TS = 163,
    sel = i => A - 2 + ((TS - A + 2) * i) / n;
  for (let i = 0; i < n; i++) {
    const [a, b] = [sel(i), sel(i + 1)],
      rata = (o0, o1, y, w) => {
        const q = [pol(a, o0), pol(b, o0), pol(b, o1), pol(a, o1)];
        D.bidang(
          'tembok',
          q.map(v => [v[0], y, v[1]]),
          [0, 1, 0],
          K.C(w),
        );
      };
    rata(-2.1, -1, 0.98, KREM);
    for (let k = 0; k < NS; k++) {
      const o = -1 + k * 0.3,
        y = 0.98 - k * h;
      muka(a, b, o)(0, muka(a, b, o).L, y - h, y, '#c3b9a6', { b: 'tembok', maju: 0 });
      if (k < NS - 1) rata(o, o + 0.3, y - h, KREM);
    }
  }
  for (const t of [A - 2, TS]) {
    const p = pol(t, -2),
      q = pol(t, 0.25);
    D.balok([p[0], 0.5, p[1]], [q[0], 0.5, q[1]], 0.16, PT, { h: 1 });
  }
  // alas putih setengah bundar di kaki tiang merah
  await K.jeda();
  for (const t of [157, 172, 188]) {
    const [x, z] = pol(t, -0.2);
    D.tabung(x, z, 0.72, 0, 1.08, PT, { n: hp ? 8 : 18 });
  }
  // tanjakan berpegangan nirkarat di barat undakan
  {
    const L = hp ? 3 : 6,
      t = i => 189.5 + (9 * i) / L,
      y = i => 0.95 * (1 - i / L);
    for (let i = 0; i < L; i++) {
      const a = pol(t(i + 1), 0.35),
        b = pol(t(i), 0.35),
        c = pol(t(i), -0.7),
        d = pol(t(i + 1), -0.7);
      D.bidang(
        'tembok',
        [
          [a[0], y(i + 1), a[1]],
          [b[0], y(i), b[1]],
          [c[0], y(i), c[1]],
          [d[0], y(i + 1), d[1]],
        ],
        [0, 1, 0],
        K.C('#a9a7a0'),
      );
      D.bidang(
        'tembok',
        [
          [a[0], 0, a[1]],
          [b[0], 0, b[1]],
          [b[0], y(i) + 0.12, b[1]],
          [a[0], y(i + 1) + 0.12, a[1]],
        ],
        F.depan(a, b).N,
        K.C(PT),
      );
      for (const e of [0.55, 0.95]) D.balok([a[0], y(i + 1) + e, a[1]], [b[0], y(i) + e, b[1]], 0.045, BAJA);
      D.balok([b[0], y(i), b[1]], [b[0], y(i) + 0.95, b[1]], 0.045, BAJA);
    }
  }
  // tong terpilah di kaki undakan
  {
    const w = ['#b5372b', '#c8a63a', '#3d7a4a'];
    for (let i = 0; i < 3; i++) {
      const [x, z] = pol(161.6 - i * 1.1, 0.35);
      D.kotak(x, z, 0.4, 0.4, 0, 0.85, 0, w[i]);
    }
  }
  // bilik di bawah bordes tangga: tembok putih berjendela, lantai beton, dan dua tanda jalan keluar
  await K.jeda();
  {
    const f = F.depan([10.9, -60.4], [10.9, -65]),
      g = F.depan([10.9, -65], [10.9, -60.4]),
      m = f.N[0] > 0 ? f : g;
    m(0, m.L, 0, 1.42, '#d9d9d4', { b: 'tembok', maju: 0 });
    F.jendela(m, 2.3, 4.1, 0.55, 1.2, { bagi: 2, kusen: '#e9e9e5' });
    for (const z of [-60.4, -65])
      D.bidang(
        'tembok',
        [
          [10.9, 0, z],
          [8.6, 0, z],
          [8.6, 0.75, z],
          [10.9, 1.42, z],
        ],
        [0, 0, z < -62 ? -1 : 1],
        K.C('#cfcfca'),
      );
    for (const u of [0.2, 4])
      F.papan(
        m,
        u,
        u + 0.5,
        1.24,
        1.4,
        { teks: ['KELUAR'], warna: '#dfe9e2', latar: '#2c4a3c' },
        { tebal: 0.05, mulai: 0.03, warna: '#26282a' },
      );
  }
  D.kotak(9.4, -61.9, 4.2, 7.4, 0, 0.13, 0, '#b3aea2');
  // agave besar di ujung pulau taman
  for (const [x, z] of AGAVE)
    for (let i = 0; i < (hp ? 7 : 16); i++) {
      const a = i * 2.4 + undi(x, z) * 6,
        r = 0.5 + 0.35 * undi(x, i),
        y = 0.35 + 0.55 * undi(i, z),
        c = Math.cos(a),
        s = Math.sin(a),
        w = ['#5d7350', '#6d8159', '#4f6546'][i % 3],
        m = [x + c * r * 0.55, y, z + s * r * 0.55];
      D.balok([x, 0.1, z], m, 0.17, w, { h: 0.03 });
      D.balok(m, [x + c * r * 1.15, y + 0.08 - 0.2 * undi(i, x), z + s * r * 1.15], 0.11, w, { h: 0.02 });
    }
  for (const [x, z] of BONSAI) D.balok([x, 0, z], [x + 0.15, 1.1, z + 0.1], 0.2, '#7a6a55');
  return F.pasang(await D.jadi());
}

async function pohon(tanam) {
  return [
    await tanam(
      'ketapangbarat',
      'ketapang4',
      [
        [-7.8, -83.6, 1.35, 1],
        [-3.6, -83.9, 1.3, 2.2],
        [0.4, -84.2, 1.4, 0.4],
        [7.2, -86.4, 1.35, 3],
      ].map(([x, z, s, r]) => [x, z, s, r, [0.95, 0.97, 0.9], 0.08]),
    ),
    await tanam('ketapangbaratbesar', 'ketapang3', [[-12.07, -81.6, 1.05, 0.7, [0.62, 0.68, 0.6], 0.08]]),
    await tanam(
      'pohonlingkarbarat',
      'pohonhalaman',
      [
        [-20.2, -111.6, 0.5],
        [-10.8, -110.9, 0.45],
        [7.6, -114, 0.48],
        [56.4, -129.6, 0.75],
        [58, -133.6, 0.85],
        [56, -142.6, 0.95],
        [47, -120.2, 0.32],
        [60, -119.4, 0.3],
        [72.4, -121, 0.3],
        [86, -121.6, 0.36],
        [98, -120.8, 0.32],
        [113, -98.6, 0.55],
        [119, -95, 0.7],
        [119, -84.6, 0.7],
        [122, -72.6, 0.75],
      ].map(([x, z, s], i) => [x, z, s, i * 1.7, [0.42 + 0.05 * (i % 4), 0.44 + 0.03 * (i % 3), 0.34], 0]),
    ),
    await tanam(
      'bonsai',
      'perdu',
      BONSAI.map(([x, z]) => [x + 0.15, z + 0.1, [1, 0.95, 1], 0.6, [0.62, 0.7, 0.5], 0.9]),
    ),
    // taman Dormitory Hall dan tepi pagar asrama (foto 298-315)
    await tanam(
      'teduhasrama',
      'peneduhtinggi',
      POHON.teduh.map(([x, z, s], i) => [x, z, s, i * 2.1, [0.3, 0.34, 0.22], 0]),
    ),
    await tanam(
      'teduhpagarasrama',
      'peneduhtinggi',
      POHON.lebar.map(([x, z, s], i) => [
        x,
        z,
        [s * 1.25, s, s * 1.25],
        i * 1.3,
        [0.19 + 0.02 * (i % 4), 0.25 + 0.02 * (i % 3), 0.16],
        0,
      ]),
    ),
    await tanam(
      'halamanasrama',
      'pohonhalaman',
      POHON.kecil.map(([x, z, s], i) => [x, z, s, i * 1.9, [0.38, 0.42, 0.28], 0]),
    ),
    await tanam(
      'menjaribarat',
      'menjari3',
      [
        [15.6, -78.2, 1.5, 0.4],
        [4.5, -71.2, 1.55, 1.8],
        [8.2, -53.4, 1.5, 2.6],
      ].map(([x, z, s, r]) => [x, z, s, r, [1, 1, 0.95], 0.08]),
    ),
  ];
}
