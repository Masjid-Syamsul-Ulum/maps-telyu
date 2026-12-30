// Convention Hall dan gedung di sekitarnya: tenda besar berusuk rangka baja, halaman grass-block di depannya,
// gedung putih beratap lengkung bertepi biru, dan jalan yang melewatinya. Letak dan ukuran dari foto satelit,
// bentuk dari rekaman drone 17 Agustus, 23 dan 30 Juli 2026. Muka gedung yang tertutup pohon masih perkiraan.
import { rinci } from '../perkakas/rinci.js';
import { JALAN } from './kampus.js';
import { jalanDaerah, luarJalan, diJalan } from '../perkakas/simpang.js';
import { gedungPutih, atapLengkung } from '../perkakas/gedung.js';
// tenda: titik tengah muka depan, arah ke belakang (d), arah ke kiri (p)
const M = [-196.5, 288.7],
  d = [-0.84, -0.5426],
  p = [0.5426, -0.84],
  PJ = 86;
const lebar = s => 31.4 * Math.sqrt(Math.max(0.02, 1 - (Math.max(0, s) / 90) ** 2.3)),
  puncak = s => 19.5 - 9.5 * (Math.max(0, s) / PJ) ** 1.4;
const di = (s, l) => [M[0] + d[0] * s + p[0] * l, M[1] + d[1] * s + p[1] * l];
const lengkung = (s, u, y = 0) => {
  const [x, z] = di(s, u * lebar(s));
  return [x, puncak(s) * (1 - Math.abs(u) ** 2.2) + y, z];
};
const JARI = 26.8;
const RUMPUT = [
  [-168, 282],
  [-146.4, 300.7],
  [-159.3, 319],
  [-183.2, 299.8],
  [-173.6, 285.9],
]; // sudut baratnya dipotong mengikuti tepi jalan
// gedung: denah dari foto satelit
const FIK = [
    [
      [-303.6, 261.4],
      [-274, 283.6],
      [-286, 300],
      [-315, 278],
    ],
    [
      [-268, 291],
      [-257, 300],
      [-267, 313.5],
      [-279, 303.5],
    ],
    [
      [-255, 300],
      [-225, 320.5],
      [-236.5, 336],
      [-265, 315],
    ],
  ],
  STUDIO = [
    [-329, 251],
    [-309, 259],
    [-323, 285],
    [-342, 280],
  ],
  FEB = [
    [-200, 338],
    [-165.7, 362],
    [-178.6, 379.5],
    [-213, 355.5],
  ];

export async function bangun({ T, K, lantai, tanam, jeda }) {
  const G = await lantai(tanah);
  await jeda();
  G.add(...(await tenda(K)).children);
  await jeda();
  G.add(...(await gedung(K)).children);
  await jeda();
  // nama gedung: huruf gelap di papan pucat yang melengkung mengikuti tepi depan kanopi (JARI)
  const r = K.ringkas,
    [x, z] = di(r ? -7.2 : -7.24, 0),
    a = Math.atan2(-d[0], -d[1]);
  G.add(
    K.tulisan('Telkom University Convention Hall', {
      w: 14.5,
      h: 1.15,
      x,
      y: r ? 4.75 : 5.02,
      z,
      arah: a,
      ...(r ? { warna: '#e9e9e6' } : { warna: '#0b0c0d', timbul: 0.07, jari: JARI, kasar: 0.9 }),
    }),
  );
  G.add(...(await pohon(K, tanam)));
  return G;
}

async function tanah({ datar, garis, kanstin, smooth, jeda }) {
  datar(
    5,
    6,
    [
      [-130, 246],
      [-206, 233],
      [-240, 222],
      [-300, 230],
      [-345, 246],
      [-345, 395],
      [-262, 395],
      [-200, 402],
      [-150, 400],
      [-122, 370],
      [-103, 300],
      [-98.5, 283],
      [-101, 262],
      [-124, 258],
    ],
    0,
    { sd: 16 },
  );
  // halaman tenda dan jalan di depannya
  await jeda();
  jalanDaerah('aula', { datar, garis, kanstin, smooth });
  await jeda();
  datar(7, 3, [di(-2, 31), di(-9, 26), di(-10.5, 0), di(-9, -26), di(-2, -31), di(84, -14), di(84, 14)], 0.035, {
    e: () => [3, 3],
    sd: 1,
  });
  await jeda();
  datar(
    3,
    2,
    [
      [-167.6, 279.4],
      [-143.6, 300.6],
      [-158.8, 321.8],
      [-184.8, 301],
      [-171.9, 282.5],
    ],
    0.03,
    { sd: 1 },
  );
  datar(5, 1, RUMPUT, 0.045, { sd: 5 });
  for (const g of luarJalan(
    [
      [-167.6, 279.2],
      [-143.4, 300.6],
      [-158.8, 322],
      [-191.2, 296],
    ],
    smooth,
    { tutup: true },
  ))
    kanstin(g, false, { sisi: 1, sd: 23 });
  await jeda();
  datar(
    6,
    3,
    [
      [-226, 336],
      [-206, 352],
      [-215, 366],
      [-232, 390],
      [-246, 384],
      [-246, 352],
      [-238, 342],
    ],
    0.025,
  );
  for (const q of FIK)
    datar(
      7,
      3,
      q.map(([x, z]) => [x + (x + 268) * 0.06, z + (z - 298) * 0.1]),
      0.03,
      { e: () => [3, 3], sd: 1 },
    );
}

async function tenda(K) {
  const D = K.daerah('tenda'),
    { C, R } = K,
    BAJA = '#7d4a40',
    KAIN = '#ddd2b2',
    nU = 26,
    S = [0, 11, 21, 31, 41, 50.5, 60, 69, 78, PJ];
  // rusuk depan condong ke luar, makin ke tengah makin maju
  await K.jeda();
  const mj = (i, u) => (i ? 0 : -3.2 * (1 - u * u));
  await K.jeda();
  for (let i = 0; i < S.length; i++) {
    await K.jeda();
    const n = i ? 22 : 34,
      w = i ? 0.16 : 0.2,
      h = i ? 1.1 : 1.5,
      a = q => {
        const u = -1 + (2 * q) / n;
        return lengkung(S[i] + mj(i, u), u, 0.3);
      },
      b = q => {
        const u = -1 + (2 * q) / n;
        return lengkung(S[i] + mj(i, u) * 1.12, u * (1 + h / 34), h + 0.3);
      };
    for (let k = 0; k < n; k++) {
      D.balok(a(k), a(k + 1), w, BAJA);
      D.balok(b(k), b(k + 1), w, BAJA);
      D.balok(k % 2 ? a(k) : b(k), k % 2 ? b(k + 1) : a(k + 1), w * 0.6, BAJA);
    }
  }
  await K.jeda();
  for (const u of [-0.5, 0, 0.5])
    for (let i = 0; i < S.length - 1; i++)
      D.balok(lengkung(S[i] + mj(i, u), u, 0.5), lengkung(S[i + 1], u, 0.5), 0.14, BAJA);
  // kain: melendut di antara dua rusuk
  await K.jeda();
  for (let i = 0; i < S.length - 1; i++)
    for (let j = 0; j < 3; j++)
      for (let k = 0; k < nU; k++) {
        await K.jeda();
        const f = (t, q) => {
            const u = -1 + (2 * q) / nU,
              a = S[i] + mj(i, u),
              s = a + (S[i + 1] - a) * t,
              v = lengkung(s, u);
            v[1] = Math.max(0, v[1] - 1.5 * Math.sin(Math.PI * t) * (1 - u ** 6));
            return v;
          },
          P = [f(j / 3, k), f((j + 1) / 3, k), f((j + 1) / 3, k + 1), f(j / 3, k + 1)],
          m = ((k + 0.5) / nU) * 2 - 1;
        D.bidang('tenda', P, [p[0] * m * 1.6, 1, p[1] * m * 1.6], C(KAIN, 0.97 + 0.03 * ((i * 3 + j) % 3)), {
          uv: P.map((_, e) => [(k + (e > 1)) / 4, i + (j + (e === 1 || e === 2)) / 3]),
        });
      }
  // muka: dinding kaca hitam lima bentang, panel kelabu di kiri kanan dan di atasnya
  await K.jeda();
  const s0 = 4.6,
    atas = l => puncak(s0) * (1 - Math.abs(l / lebar(s0)) ** 2.2) - 0.5,
    A = di(s0, -30),
    B = di(s0, 30),
    f = D.muka(A, B, 0, 1),
    luar = f.N[0] * -d[0] + f.N[2] * -d[1] > 0 ? f : D.muka(A, B, 0, -1);
  if (K.ringkas) {
    await K.jeda();
    for (let i = 0; i < 30; i++) {
      await K.jeda();
      const a = -30 + i * 2,
        b = a + 2,
        q = l => di(s0, l),
        P = [[...q(a)], [...q(b)]];
      D.bidang(
        'tembok',
        [
          [P[0][0], -0.2, P[0][1]],
          [P[1][0], -0.2, P[1][1]],
          [P[1][0], Math.max(0.1, atas(b)), P[1][1]],
          [P[0][0], Math.max(0.1, atas(a)), P[0][1]],
        ],
        [-d[0], 0, -d[1]],
        C(Math.abs(a + 1) > 22 ? '#a3a7aa' : '#8b9094', 0.97 + 0.05 * (i % 2)),
      );
    }
    await K.jeda();
    for (let k = 0; k < 5; k++) {
      await K.jeda();
      const a = 30 - 22 + k * 8.8,
        t = Math.min(11.6, Math.min(atas(a - 30), atas(a + 8.8 - 30)) - 0.3);
      luar(a + 0.45, a + 8.35, 4.6, t, '#15191c', { b: 'kaca' });
      for (let i = 1; i < 6; i++)
        luar(a + 0.45 + i * 1.317 - 0.03, a + 0.45 + i * 1.317 + 0.03, 4.6, t, '#6d7377', { maju: 0.07 });
      for (let y = 6; y < t; y += 1.5) luar(a + 0.45, a + 8.35, y, y + 0.06, '#6d7377', { maju: 0.07 });
    }
    await K.jeda();
    for (let k = 0; k <= 5; k++) {
      await K.jeda();
      const a = 8 + k * 8.8;
      luar.kotak(a - 0.45, a + 0.45, 0, Math.max(5, atas(a - 30) - 0.2), 0.5, '#bfc3c5');
    }
    await K.jeda();
    luar(9, 51, 0.3, 3.4, '#1b2023', { b: 'kaca' });
    for (const u of [2.6, 53.4]) luar.kotak(u, u + 4, 0, 3.6, 0.6, '#c9ccca');
  } else {
    // rekaman 30 Juli: enam bentang kaca gelap berkisi rapat, bilah kelabu mendatar di sekelilingnya, tiang berbilah
    const batas = y => {
        let l = 30;
        while (l > 0.5 && atas(l) < y) l -= 0.25;
        return l;
      },
      KE = [0.15, 0.155, 0.16];
    for (let i = 0; i < 60; i++) {
      await K.jeda();
      const a = -30 + i,
        b = a + 1,
        q = l => di(s0 + 0.2, l),
        A1 = q(a),
        B1 = q(b);
      D.bidang(
        'tembok',
        [
          [A1[0], -0.2, A1[1]],
          [B1[0], -0.2, B1[1]],
          [B1[0], Math.max(0.1, atas(b)), B1[1]],
          [A1[0], Math.max(0.1, atas(a)), A1[1]],
        ],
        [-d[0], 0, -d[1]],
        [0.075, 0.078, 0.08],
      );
    }
    const tinggi = [11.2, 12.7, 12.7, 12.7, 12.7, 11.2],
      W6 = 6.9;
    for (let y = 0.1, j = 0; y < 17.6; y += 0.3, j++) {
      await K.jeda();
      const l = batas(y + 0.2),
        warna = KE.map(v => v * (0.92 + (0.16 * ((j * 7) % 5)) / 5));
      if (y > 12.6) luar.kotak(30 - l, 30 + l, y, y + 0.19, 0.1, warna);
      else
        for (const e of [-1, 1]) {
          const m = y > 11.1 ? 13.9 : 20.8;
          if (l > m) luar.kotak(e < 0 ? 30 - l : 30 + m, e < 0 ? 30 - m : 30 + l, y, y + 0.19, 0.1, warna);
        }
    }
    for (let k = 0; k < 6; k++) {
      await K.jeda();
      const a = 30 - 3 * W6 + k * W6 + 0.42,
        b = a + W6 - 0.84,
        t = tinggi[k],
        nv = 8,
        nh = Math.round((t - 5) / 1.25);
      for (let i = 0; i < nv; i++)
        for (let j = 0; j < nh; j++) {
          const h = Math.abs(Math.sin((k * 8 + i) * 12.99 + j * 78.2) * 437.58) % 1,
            u = (b - a) / nv,
            v = (t - 5) / nh;
          luar(
            a + i * u,
            a + (i + 1) * u,
            5 + j * v,
            5 + (j + 1) * v,
            h > 0.93 ? '#20262a' : h > 0.5 ? '#101315' : '#0c0f11',
            { b: 'kacafilm', maju: 0.02 },
          );
        }
      for (let i = 0; i <= nv; i++) {
        const u = a + ((b - a) * i) / nv;
        luar.kotak(u - 0.022, u + 0.022, 5, t, 0.16, '#7d8285');
      }
      for (let j = 0; j <= nh; j++) {
        const v = 5 + ((t - 5) * j) / nh;
        luar.kotak(a, b, v - 0.02, v + 0.02, 0.15, '#7d8285');
      }
      luar(a, b, 0.3, 3.9, '#14181a', { b: 'kacafilm', maju: 0.02 });
      for (let i = 0; i <= 5; i++) {
        const u = a + ((b - a) * i) / 5;
        luar.kotak(u - 0.035, u + 0.035, 0.3, 3.9, 0.16, '#9da1a2');
      }
      luar.kotak(a, b, 2.5, 2.57, 0.15, '#9da1a2');
      luar.kotak(a, b, 0.1, 0.3, 0.18, '#8f9392');
    }
    for (let k = 0; k <= 6; k++) {
      await K.jeda();
      const a = 30 - 3 * W6 + k * W6,
        t = Math.max(5, Math.min(k && k < 6 ? 99 : 11.6, atas(a - 30) - 0.25));
      luar.kotak(a - 0.42, a + 0.42, 0, t, 0.5, [0.13, 0.134, 0.136]);
      for (let y = 0.2; y < t - 0.2; y += 0.3) luar.kotak(a - 0.44, a + 0.44, y, y + 0.24, 0.535, [0.215, 0.22, 0.22]);
    }
    luar.kotak(30 - 20.8, 30 + 20.8, 3.95, 4.95, 0.35, '#6d7173');
    for (const u of [2.6, 53.4]) {
      luar.kotak(u, u + 4, 0, 3.6, 0.6, '#a9adac');
      luar(u + 0.3, u + 3.7, 0.1, 3.2, '#4d5254', { maju: 0.62 });
      for (let y = 0.3; y < 3.1; y += 0.16) luar(u + 0.4, u + 3.6, y, y + 0.05, '#26292b', { maju: 0.63 });
    }
  }
  // kanopi melengkung, tiang putih, undakan
  await K.jeda();
  const nk = K.ringkas ? 14 : 28,
    k = i => {
      const l = -14.5 + (29 * i) / nk;
      return [l, -2.2 - 4.8 * (1 - (l / 14.5) ** 2) ** 0.8];
    };
  if (!K.ringkas) {
    // kanopi kaca tipis: rangka baja putih, papan depan rendah, huruf berdiri di atasnya
    const q = (s, l, y) => {
      const [x, z] = di(s, l);
      return [x, y, z];
    };
    for (let i = 0; i < nk; i++) {
      const [a, sa] = k(i),
        [b, sb] = k(i + 1),
        g = i % 3 ? '#59625f' : '#6a726d';
      D.bidang('kacarata', [q(s0, a, 4.62), q(s0, b, 4.62), q(sb, b, 4.42), q(sa, a, 4.42)], [0, 1, 0], C(g));
      D.bidang('tembok', [q(s0, a, 4.58), q(s0, b, 4.58), q(sb, b, 4.38), q(sa, a, 4.38)], [0, -1, 0], C('#8b9390'));
      D.balok(q(s0, a, 4.6), q(sa, a, 4.4), 0.09, '#c9ccca');
      D.balok(q(sa, a, 4.36), q(sb, b, 4.36), 0.2, '#d6d7d4');
      D.balok(q(sa - 0.02, a, 4.52), q(sb - 0.02, b, 4.52), 0.07, '#9c3a3f');
      if (i % 4 === 0) {
        const [x, z] = di(sa + 0.5, a);
        D.tabung(x, z, 0.13, 0, 4.36, '#dfe0dd', { n: 10, tutup: false });
        D.tabung(x, z, 0.2, 0.45, 0.62, '#8d918f', { n: 10 });
      }
    }
    for (const t of [0.35, 0.7])
      for (let i = 0; i < nk; i++) {
        const [a, sa] = k(i),
          [b, sb] = k(i + 1);
        D.balok(q(s0 + (sa - s0) * t, a, 4.62 - 0.2 * t), q(s0 + (sb - s0) * t, b, 4.62 - 0.2 * t), 0.07, '#c9ccca');
      }
    {
      const m = 16,
        sp = (l, e) => -7.17 + e + JARI - Math.sqrt(JARI * JARI - l * l),
        P = C('#c0c3c0');
      for (let i = 0; i < m; i++) {
        const a = -7.45 + (14.9 * i) / m,
          b = a + 14.9 / m;
        for (const [e, n] of [
          [0, 1],
          [0.07, -1],
        ])
          D.bidang(
            'tembok',
            [q(sp(a, e), a, 4.56), q(sp(b, e), b, 4.56), q(sp(b, e), b, 5.48), q(sp(a, e), a, 5.48)],
            [-d[0] * n, 0, -d[1] * n],
            n > 0 ? P : P.map(v => v * 0.7),
          );
        for (const [y, n] of [
          [4.56, -1],
          [5.48, 1],
        ])
          D.bidang(
            'tembok',
            [q(sp(a, 0), a, y), q(sp(b, 0), b, y), q(sp(b, 0.07), b, y), q(sp(a, 0.07), a, y)],
            [0, n, 0],
            P,
          );
      }
      for (const e of [-7.45, 7.45])
        D.bidang(
          'tembok',
          [q(sp(e, 0), e, 4.56), q(sp(e, 0.07), e, 4.56), q(sp(e, 0.07), e, 5.48), q(sp(e, 0), e, 5.48)],
          [p[0] * e, 0, p[1] * e],
          P,
        );
      for (const l of [-7, -3.5, 0, 3.5, 7]) {
        const s = sp(l, 0.1);
        D.balok(q(s, l, 4.4), q(s, l, 5.44), 0.05, '#5a5e60');
        D.balok(q(s, l, 5.3), q(s + 1.0, l, 4.48), 0.04, '#5a5e60');
      }
    }
  } else
    for (let i = 0; i < nk; i++) {
      const [a, sa] = k(i),
        [b, sb] = k(i + 1),
        q = (s, l, y) => {
          const [x, z] = di(s, l);
          return [x, y, z];
        };
      D.bidang('tembok', [q(s0, a, 5.2), q(s0, b, 5.2), q(sb, b, 5.45), q(sa, a, 5.45)], [0, 1, 0], C('#8f9495'));
      D.bidang('tembok', [q(s0, a, 4), q(s0, b, 4), q(sb, b, 4.1), q(sa, a, 4.1)], [0, -1, 0], C('#cfd1cf'));
      D.bidang(
        'tembok',
        [q(sa, a, 4.1), q(sb, b, 4.1), q(sb, b, 5.45), q(sa, a, 5.45)],
        [-d[0], 0, -d[1]],
        C('#7b8083'),
      );
      D.balok(q(sa, a, 4.05), q(sb, b, 4.05), 0.18, '#c9474a');
      if (i % 2 === 0) {
        const [x, z] = di(sa + 0.5, a);
        D.tabung(x, z, 0.17, 0, 4.1, '#e3e4e2', { n: 8, tutup: false });
      }
    }
  await K.jeda();
  for (let i = 0; i < 3; i++) {
    await K.jeda();
    const q = Array.from({ length: 13 }, (_, j) => {
      const l = -17 + (34 * j) / 12;
      return di(-3.4 - i * 0.45 - 4.6 * (1 - (l / 17) ** 2), l);
    });
    D.plat([...q, di(s0, 17), di(s0, -17)], 0.45 - i * 0.15, '#c4c5c1', { tepi: 0.15 });
  }
  // tiang bendera di tepi halaman
  await K.jeda();
  for (let i = 0; i < 9; i++) {
    await K.jeda();
    const x = -166 + i * 2.6,
      z = 279 + i * 2.3;
    if (K.ringkas) {
      D.tabung(x, z, 0.05, 0, 8, '#d5d7d8', { n: 6, r1: 0.03 });
      continue;
    }
    const h = Math.abs(Math.sin(i * 91.7 + 3) * 43758.5) % 1,
      g = 0.4 + 0.22 * h,
      H = 7.7 + 0.4 * h,
      W = [g, g * 0.985, g * 0.95],
      a = [x, 0, z],
      b = [x + 0.16 * (h - 0.5), H, z + 0.14 * (((h * 7) % 1) - 0.5)],
      P = t => a.map((v, k) => v + (b[k] - v) * t); // pipa bersambung yang miring sedikit, kaki beton, karat, dan tali
    D.tabung(x, z, 0.055, 0, 2.7, W, { n: 8, r1: 0.053, tutup: false });
    D.balok(
      P(0.33),
      P(0.66),
      0.078,
      W.map(v => v * 0.93),
    );
    D.balok(
      P(0.655),
      b,
      0.055,
      W.map(v => v * (0.8 + 0.3 * h)),
    );
    for (const t of [0.33, 0.66]) D.balok(P(t - 0.006), P(t + 0.008), 0.098, [0.23, 0.15, 0.1]);
    D.kotak(x, z, 0.34, 0.34, 0, 0.11 + 0.08 * h, h, [0.27, 0.255, 0.225]);
    D.kotak(x, z, 0.19, 0.19, 0.12, 0.21, h, [0.19, 0.1, 0.06]);
    D.balok([x + 0.06, 1.15, z], [b[0] + 0.05, H - 0.1, b[2]], 0.008, [0.35, 0.34, 0.3]);
    D.balok([x + 0.04, 1.1, z], [x + 0.11, 1.2, z], 0.02, [0.2, 0.2, 0.2]);
  }
  return D.jadi();
}

async function gedung(K) {
  const D = K.daerah('kuliah'),
    { C } = K;
  gedungPutih(D, K, FIK[0], { tinggi: 2.4 });
  gedungPutih(D, K, FIK[2], { tinggi: 2.4 });
  // blok tengah: lebih tinggi, jendela tegak menerus, dua menara gelap berlubang bundar
  await K.jeda();
  const q = FIK[1];
  D.gedung(q, 0, 16, '#d9d8d2', { atap: '#8f8f8b' });
  D.bibir(q, 15.8, 16.8, 0.3, '#cfcec8');
  for (const i of [0, 2]) {
    const f = D.mukaKe(q, i);
    for (let k = 0; k < 4; k++) f(1.6 + k * 2.9, 3.4 + k * 2.9, 1, 14.6, '#20272b', { b: 'kaca' });
    f.kotak(0.6, f.L - 0.6, 14.9, 15.6, 1.2, '#b9b8b2');
  }
  await K.jeda();
  for (const [a, b] of [
    [q[0], q[3]],
    [q[1], q[2]],
  ]) {
    await K.jeda();
    const x = (a[0] + b[0]) / 2,
      z = (a[1] + b[1]) / 2;
    D.kotak(x, z, 3.4, 6.4, 16, 21.5, 0.68, '#3d4650');
    D.kotak(x, z, 3.7, 2.2, 21.5, 24.5, 0.68, '#34404e');
    for (const r of [-1, 1]) {
      const f = [Math.cos(0.68) * r, Math.sin(0.68) * r];
      D.kotak(x + f[0] * 1.72, z + f[1] * 1.72, 0.12, 1.5, 18.6, 20.1, 0.68, '#c9ccd0');
    }
  }
  // sayap rendah dan panggung di barat
  await K.jeda();
  D.gedung(STUDIO, 0, 7.4, '#dcdbd4', { atap: '#a8a59c' });
  D.bibir(STUDIO, 7.2, 8, 0.35, '#e6e5df');
  for (let i = 0; i < 4; i++) {
    const f = D.mukaKe(STUDIO, i);
    D.deret(f, Math.round(f.L / 4.4), 2.6, 1.2, 1.8, { kaca: '#262d31' });
    D.deret(f, Math.round(f.L / 4.4), 2.6, 4.6, 1.5, { kaca: '#262d31' });
  }
  await K.jeda();
  {
    const c = [-341, 246],
      n = 18;
    for (let i = 0; i < 3; i++)
      D.plat(
        Array.from({ length: n }, (_, k) => [
          c[0] + Math.cos((k / n) * 2 * Math.PI) * (8 - i * 1.6),
          c[1] + Math.sin((k / n) * 2 * Math.PI) * (9 - i * 1.8),
        ]),
        0.25 + i * 0.22,
        i % 2 ? '#c9c5b8' : '#b5b0a2',
        { tepi: 0.24 },
      );
  }
  // gedung ekonomi bisnis: atap putih miring bertepi biru, sirip merah bata, huruf D di ujungnya
  await K.jeda();
  gedungPutih(D, K, FEB, { atap: 'miring', tinggi: -1.6, tanam: '#8e3f38' });
  {
    const f = D.mukaKe(FEB, 0);
    for (const u of [f.L - 9, f.L - 6.6]) f.kotak(u, u + 1.4, 3, 12, 0.5, '#8a3a34');
    const g = D.mukaKe(FEB, 3);
    for (const u of [6, 9]) g.kotak(u, u + 1.4, 3, 12, 0.5, '#8a3a34');
  }
  // jembatan penghubung beratap ke gedung ekonomi
  await K.jeda();
  D.kotak(-218.5, 337.5, 27, 4.4, 4.6, 5, 0.6, '#c9c6bc', { bawah: true });
  for (const e of [-12.8, -5.6, 5.6, 12.8])
    for (const s of [-1.8, 1.8])
      D.kotak(
        -218.5 + Math.cos(0.6) * e - Math.sin(0.6) * s,
        337.5 + Math.sin(0.6) * e + Math.cos(0.6) * s,
        0.22,
        0.22,
        0,
        4.6,
        0.6,
        '#d9d8d2',
        { atap: false },
      );
  {
    const A = rinci(D, K);
    for (const j of [...JALAN.aula, JALAN.timur, JALAN.sambung]) A.sepanjang(...j);
  }
  return D.jadi();
}

async function pohon(K, tanam) {
  const { R, keGaris, dalam } = K,
    G = [
      ...FIK,
      STUDIO,
      FEB,
      [
        [-169, 279],
        [-144, 300.7],
        [-158, 321],
        [-190, 297],
      ],
      [
        [-226, 334],
        [-206, 350],
        [-215, 368],
        [-232, 392],
        [-248, 386],
        [-248, 352],
      ],
    ],
    dekat = (x, z) => G.some(q => dalam(q, x, z) || keGaris([...q, q[0]], x, z) < 4),
    tenda = (x, z) => {
      const a = x - M[0],
        b = z - M[1],
        s = a * d[0] + b * d[1],
        l = Math.abs(a * p[0] + b * p[1]);
      return s > -14 && s < PJ + 5 && l < lebar(s) + 4;
    };
  await K.jeda();
  const no = (x, z) =>
      diJalan(x, z, 2) ||
      dekat(x, z) ||
      tenda(x, z) ||
      JALAN.aula.some(([g, w]) => keGaris(g, x, z) < w / 2 + 2.4) ||
      keGaris(JALAN.selatan[0], x, z) < 7 ||
      Math.hypot(x + 341, z - 246) < 11,
    hijau = (a, b) => {
      const k = R(a, b);
      return [k * R(0.92, 1.2), k, k * R(0.72, 0.95)];
    },
    W = (L, a, b, c, e) => L.map(([x, z]) => [x, z, R(a, b), R(0, 6.28), hijau(c, e), 0]);
  await K.jeda();
  const hutan = await K.tebarAlon(
      [
        [-130, 250],
        [-206, 237],
        [-262, 226],
        [-300, 232],
        [-344, 250],
        [-344, 392],
        [-262, 392],
        [-200, 400],
        [-152, 398],
        [-124, 368],
        [-110, 300],
        [-126, 262],
      ],
      9,
      no,
    ),
    depan = [di(-15, 13), di(-15.5, 7), di(-15, -10), di(-14, -17), di(-13, 19), di(-12, 25), di(-12, -24)].filter(
      ([x, z]) => keGaris(JALAN.aula[0][0], x, z) > 4.6,
    );
  await K.jeda();
  return [
    tanam('peneduhaula', 'peneduhjauh', W(hutan, 0.85, 1.45, 0.22, 0.42)),
    tanam('pohonaula', 'pohonhalaman', W(depan, 0.9, 1.15, 0.4, 0.6)),
  ];
}
