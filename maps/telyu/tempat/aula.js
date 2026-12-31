// Convention Hall dan gedung di sekitarnya: tenda besar berusuk rangka baja, halaman grass-block di depannya,
// Fakultas Industri Kreatif, blok D Fakultas Ekonomi dan Bisnis, dan jalan yang melewatinya. Tapak dari OpenStreetMap (© kontributor OpenStreetMap, ODbL),
// bentuk dan warna dari foto 360 atap mobil (30 Desember 2026) dan rekaman drone 17 Agustus, 23 dan 30 Juli 2026. Tinggi dan muka belakang
// yang tertutup pohon masih perkiraan.
import { undi } from '../perkakas/fasad.js';
import { motorParkir } from '../benda/motor.js';
import { bangunFeb, pohonFeb, tanahFeb, diFeb } from './feb.js';
import { ds, pt, petak, BAK, TAMAN_FIK, SEGITIGA, FIK, EKONOMI, BLOKC, ALAT, STUDIO, TEDUH } from './aula-denah.js';
import { gedung } from './aula-fakultas.js';
import { JALAN } from './kampus.js';
import { jalanDaerah, luarJalan, geserGaris, diJalan } from '../perkakas/simpang.js';
import { susurPagar } from '../benda/tanaman/index.js';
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
// pelataran parkir di depan pintu Convention Hall (letaknya dari OpenStreetMap): jalur bata di tepi, grass-block di tengah
const PELATARAN = [
    [-173, 281],
    [-145, 299.3],
    [-158.3, 320],
    [-186, 303],
  ],
  RUMPUT = [
    [-172.4, 283.6],
    [-147.8, 299.8],
    [-159, 317.2],
    [-183.2, 302.4],
  ];

export async function bangun({ T, K, lantai, tanam, jeda }) {
  const G = await lantai(tanah);
  await jeda();
  G.add(...(await tenda(K)).children);
  await jeda();
  G.add(...(await gedung(K, T)).children);
  await jeda();
  G.add(...(await bangunFeb(K, T)).children);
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
  G.add(
    K.tulisan('BANDUNG TECHNO PARK', {
      w: 12,
      h: 1,
      x: -131.8,
      y: 1,
      z: 266.6,
      arah: Math.atan2(-0.54, 0.84),
      warna: '#8d9295',
    }),
  );
  G.add(...(await pohon(K, tanam)), ...(await pohonFeb(K, tanam)));
  if (!K.ringkas)
    G.add(
      motorParkir(
        K,
        T,
        Array.from({ length: 17 }, (_, i) => [
          ...pt(17.2 + 0.3 * undi(i, 1), 27.5 + i * 1.32),
          Math.atan2(ds[0], ds[1]) + 0.16 * (undi(i, 2) - 0.5),
        ]).filter((_, i) => undi(i, 5) < 0.72),
      ),
    );
  return G;
}

async function tanah({ datar, garis, kanstin, smooth, jeda }) {
  await tanahFeb({ datar, garis, kanstin, jeda });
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
  datar(0, 3, [di(-1, 33), di(-12.4, 30), di(-13.4, 0), di(-12.4, -30), di(-1, -33), di(6, -30), di(6, 30)], 0.0155, {
    sd: 3,
  });
  await jeda();
  datar(3, 2, PELATARAN, 0.03, { sd: 1 });
  datar(5, 1, RUMPUT, 0.045, { sd: 5 });
  for (const g of luarJalan(PELATARAN, smooth, { tutup: true })) kanstin(g, false, { sisi: 1, sd: 23 });
  // kebun gelap di segitiga pohon dan di sela gedung, rabat beton di kaki gedung, bedeng di depan gedung kreatif, taman tengah, dan petak parkir bergaris putih
  await jeda();
  datar(4, 3, SEGITIGA, 0.012, { sd: 41 });
  datar(4, 3, [pt(-2, -1), pt(97, -1), pt(100, -9), pt(84, -14), pt(40, -9), pt(0, -6)], 0.02, { sd: 43 });
  datar(4, 3, [pt(126, -7), pt(168, -9), pt(170, -2), pt(125, -2)], 0.02, { sd: 42 });
  datar(8, 3, petak(-1.5, 98.5, -1, 22.6), 0.03, { sd: 1 });
  datar(8, 3, [pt(98.5, -3), pt(105.9, -3), pt(103.9, 14.6), pt(102.9, 25), pt(98.5, 25)], 0.031, { sd: 1 });
  datar(4, 3, petak(20, 38.4, 22.6, 26.5), 0.034, { sd: 52 });
  datar(4, 3, petak(59.2, 99, 22.6, 26.5), 0.034, { sd: 52 });
  // trotoar beton di kedua sisi jalan sambung, dan tanah teduh di antara trotoar itu dan tenda
  {
    const S = JALAN.sambung[0].slice(0, 6);
    datar(4, 3, [...geserGaris(S, 3.3).slice(0, 5), ...geserGaris(S, 9.6).slice(0, 5).reverse()], 0.014, { sd: 44 });
    garis(7, 3, geserGaris(S, 5.4).slice(0, 5), 1.7, 0.022, { sd: 2 });
    garis(7, 3, geserGaris(S, -5.6), 1.9, 0.022, { sd: 2 });
  }
  datar(0, 3, [pt(113, -5.6), pt(125, -5.6), pt(125, 21.4), pt(110.6, 21.4), pt(111.2, 6)], 0.03, { sd: 2 });
  datar(8, 3, petak(124, 167, -2.4, 23), 0.029, { sd: 1 });
  datar(8, 3, TAMAN_FIK, 0.032, { sd: 3 });
  for (const p of BAK) datar(4, 3, p, 0.4, { sd: 52 });
  datar(7, 3, petak(43.4, 53.8, 25.2, 35.4), 0.036, { sd: 1 });
  datar(0, 3, [pt(14, 26), pt(20.6, 26), pt(20.6, 52), pt(14, 52)], 0.024, { sd: 3 });
  await jeda();
  for (const [a, b, m0, m1, n] of [
    [62, 98, 26.9, 29.1, 7],
    [31, 41, 26.9, 29.1, 2],
    [56.5, 74, 33.2, 35.3, 3],
  ]) {
    const dalam = m0 < 30 ? m1 : m0,
      luar = m0 < 30 ? m0 : m1;
    garis(11, 1, [pt(a, dalam), pt(b, dalam)], 0.1, 0.037);
    for (let i = 0; i <= n; i++) {
      const s = a + ((b - a) * i) / n;
      garis(11, 1, [pt(s, dalam), pt(s + 1.4, luar)], 0.1, 0.037);
    }
  }
}

async function tenda(K) {
  const D = K.daerah('tenda'),
    { C, R } = K,
    BAJA = '#94503f',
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
        !K.ringkas && Math.abs(a + 1) > 22 ? 'bilah' : 'tembok',
        [
          [P[0][0], -0.2, P[0][1]],
          [P[1][0], -0.2, P[1][1]],
          [P[1][0], Math.max(0.1, atas(b)), P[1][1]],
          [P[0][0], Math.max(0.1, atas(a)), P[0][1]],
        ],
        [-d[0], 0, -d[1]],
        C(Math.abs(a + 1) > 22 ? '#777d80' : '#60666a', 0.97 + 0.05 * (i % 2)),
      );
    }
    await K.jeda();
    for (let k = 0; k < 5; k++) {
      await K.jeda();
      const a = 30 - 22 + k * 8.8,
        t = Math.min(11.6, Math.min(atas(a - 30), atas(a + 8.8 - 30)) - 0.3);
      luar(a + 0.45, a + 8.35, 4.6, t, '#0f1214', { b: 'kaca' });
      for (let i = 1; i < 6; i++)
        luar(a + 0.45 + i * 1.317 - 0.03, a + 0.45 + i * 1.317 + 0.03, 4.6, t, '#6d7377', { maju: 0.07 });
      for (let y = 6; y < t; y += 1.5) luar(a + 0.45, a + 8.35, y, y + 0.06, '#6d7377', { maju: 0.07 });
    }
    await K.jeda();
    for (let k = 0; k <= 5; k++) {
      await K.jeda();
      const a = 8 + k * 8.8;
      luar.kotak(a - 0.45, a + 0.45, 0, Math.max(5, atas(a - 30) - 0.2), 0.5, '#8f9597');
    }
    await K.jeda();
    luar(9, 51, 0.3, 3.4, '#1b2023', { b: 'kaca' });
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
  await K.jeda();
  luar.kotak(0, 8.2, -0.2, 1.15, 0.22, '#3f4447');
  luar.kotak(51.8, 60, -0.2, 1.15, 0.22, '#3f4447');
  for (let u = 1.6; u < 8; u += 1.5)
    for (const v of [u, 60 - u]) luar(v - 0.03, v + 0.03, 1.15, Math.max(1.3, atas(v - 30)), '#b9bdbd', { maju: 0.06 });
  for (const [a, b] of [
    [8.4, 10.6],
    [49.4, 51.6],
  ]) {
    luar.kotak(a, b, 0, 4.4, 0.16, '#c9c9c2');
    luar(a + 0.3, b - 0.3, 2.2, 4.3, '#b5432f', { maju: 0.2 });
  }
  // kaki busur: empat batang baja jingga yang menguncup ke umpak beton di kedua ujung
  for (const e of [-1, 1]) {
    const [x, z] = di(-0.6, e * 31.8),
      w = '#c4583a';
    D.kotak(x, z, 2.6, 2.2, 0, 0.8, Math.atan2(d[1], d[0]), '#5d6163');
    for (const [u, h, t] of [
      [0.98, 1.5, 0.3],
      [0.9, 1.5, 0.24],
      [0.9, 0.2, 0.24],
      [0.84, 0.2, 0.2],
    ])
      D.balok([x, 0.7, z], lengkung(mj(0, e * u) * (h > 1 ? 1.12 : 1), e * u * (h > 1 ? 1.04 : 1), h), t, w);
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

async function pohon(K, tanam) {
  const { ringkas: hp, keGaris, dalam } = K,
    G = [...FIK, STUDIO, EKONOMI, BLOKC, ALAT, TEDUH, PELATARAN, petak(38, 60, 19, 38), petak(98, 126, 10, 16)],
    dekat = (x, z, r = 2.6) => G.some(q => dalam(q, x, z) || keGaris([...q, q[0]], x, z) < r),
    tenda = (x, z) => {
      const a = x - M[0],
        b = z - M[1],
        s = a * d[0] + b * d[1],
        l = Math.abs(a * p[0] + b * p[1]);
      return s > -14 && s < PJ + 3 && l < lebar(s) + 2.6;
    };
  await K.jeda();
  const no = (x, z, r = 2.6) =>
      diFeb(x, z) ||
      diJalan(x, z, 1.5) ||
      dekat(x, z, r) ||
      tenda(x, z) ||
      Math.hypot(x + 341, z - 246) < 11 ||
      Math.hypot(x + 167.7, z - 241.2) < 3,
    W = (L, a, b, k0, k1) =>
      L.map(([x, z, s]) => {
        const u = undi(x, z),
          k = k0 + (k1 - k0) * undi(z, x);
        return [
          x,
          z,
          s || a + (b - a) * u,
          undi(x, z, 3) * 6.28,
          [k * (0.95 + 0.2 * undi(z, 1, x)), k, k * (0.72 + 0.2 * u)],
          0,
        ];
      });
  const baris = (g, jarak, geser = 0.8) => {
    const o = [];
    let s = jarak / 2;
    for (let i = 1; i < g.length; i++) {
      const [a, b] = [g[i - 1], g[i]],
        L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      for (; s < L; s += jarak * (0.8 + 0.4 * undi(s, i, a[0])))
        o.push([
          a[0] + ((b[0] - a[0]) * s) / L + (undi(s, i) - 0.5) * geser,
          a[1] + ((b[1] - a[1]) * s) / L + (undi(i, s) - 0.5) * geser,
        ]);
      s -= L;
    }
    return o;
  };
  // segitiga pohon di seberang aula: batang ramping rapat; dua baris di tepi jalannya
  await K.jeda();
  const hutan = await K.tebarAlon(SEGITIGA, 6.4, (x, z) => no(x, z, 1.4)),
    timur = JALAN.timur[0];
  const ramping = [
    ...hutan,
    ...baris(
      [...geserGaris(timur, -5.6).slice(0, 5), ...geserGaris([...JALAN.belakang[0]].reverse(), -4.2).slice(1, 3)],
      5.2,
    ),
    ...baris(geserGaris(timur, 6.1), 6),
    ...baris(geserGaris(JALAN.sambung[0].slice(0, 5), 4.3), 6),
    ...baris(geserGaris(JALAN.sambung[0].slice(5, 10), 5.4), 6),
    ...baris(geserGaris(JALAN.sambung[0].slice(0, 9), -4.4), 7),
  ].filter(([x, z]) => !no(x, z, 1));
  // rimbun di sela aula dan kedua fakultas, di selatan, dan di sepanjang pagar blok D
  await K.jeda();
  const sela = await K.tebarAlon(
      [pt(-34, -4), pt(98, -3), pt(103.5, -7), pt(104, -26), pt(20, -34), pt(-30, -40)],
      8,
      no,
    ),
    selatan = await K.tebarAlon([pt(-40, 20), pt(13, 24), pt(13, 52), pt(30, 62), pt(22, 96), pt(-30, 90)], 9.5, no),
    luar = await K.tebarAlon(
      [
        [-206, 233],
        [-240, 222],
        [-300, 230],
        [-300, 246],
        [-268, 240],
        [-262, 228],
        [-206, 240],
      ],
      9,
      no,
    ),
    rimbun = [
      ...sela,
      ...selatan,
      ...luar,
      ...[113.6, 118.2, 122.8].map(s => pt(s, -7)),
      ...baris([pt(126, -4.4), pt(147, -5.6), pt(168, -6)], 5, 0.5),
      ...baris(geserGaris(JALAN.sambung[0].slice(0, 5), -8), 8),
    ].filter(([x, z]) => !diFeb(x, z) && !diJalan(x, z, 1.2));
  // pohon di taman tengah dan peneduh parkiran
  const taman = [
      [35.2, 40],
      [38.4, 47.4],
      [59, 40.4],
      [63.4, 41],
      [59, 47.6],
      [66.4, 47],
      [71.6, 40.4],
      [39.6, 40.6],
      [43.4, 48.4],
      [71.4, 47.6],
      [29, 40.6],
      [29.4, 46],
      [78, 40.4],
      [78.4, 46.4],
      [81, 38.4],
      [85.4, 37.4],
      [90, 36.8],
    ].map(q => pt(...q)),
    depan = [di(-15, 13), di(-15.5, 7), di(-15, -10), di(-14, -17), di(-13, 19), di(-12, 25), di(-12, -24)].filter(
      ([x, z]) => keGaris(JALAN.aula[0][0], x, z) > 4.4,
    ),
    kecil = [
      [22, 24.6],
      [27.5, 24.9],
      [32, 24.4],
      [36.6, 25],
      [62.5, 24.7],
      [69, 24.5],
      [76, 24.9],
      [83, 24.4],
      [89.6, 24.9],
      [97.4, 25],
    ].map(q => pt(...q)),
    pucuk = Array.from({ length: 12 }, (_, i) => pt(21 + i * 2.9 + undi(i, 1), 63.3 + undi(i, 2))).filter(
      q => !no(...q, 1),
    );
  await K.jeda();
  const bed = (s0, s1, m, o) => susurPagar([pt(s0, m), pt(s1, m)], o),
    semak = [
      ...bed(20.4, 37.8, 25.7, { tinggi: 0.5 }),
      ...bed(60, 98, 25.7, { tinggi: 0.45 }),
      ...bed(20, 56, 61.9, { tinggi: 0.6, warna: [0.17, 0.24, 0.12] }),
      ...bed(58, 70, 46.8, { tinggi: 0.9, tebal: 1.2, warna: [0.2, 0.15, 0.13], y: 0.4 }),
      ...[
        [33.6, 41, 37.8],
        [57, 65, 37.9],
        [68, 74.4, 37.8],
        [34.4, 44.6, 49.4],
        [56.6, 72.4, 48.7],
      ].flatMap(([a, b, m]) => bed(a, b, m, { tinggi: 0.55, tebal: 0.9, warna: [0.2, 0.3, 0.13], y: 0.4 })),
      ...bed(37, 41, 42.2, { tinggi: 0.8, tebal: 1, warna: [0.2, 0.15, 0.13], y: 0.4 }),
      ...susurPagar([pt(21, 30), pt(21, 48)], { tinggi: 0.55 }),
      ...susurPagar([di(-13.6, 26), di(-15, 14)], { tinggi: 0.6 }),
      ...susurPagar([di(-15, -8), di(-13.6, -26)], { tinggi: 0.6 }),
    ].filter(([x, z]) => !diJalan(x, z, 0.35));
  // bedeng di depan gedung kreatif: semak rendah rapat, belukar di samping dinding merah, dan palem kecil; semak juga mengisi bak taman
  const gelap = [
      [37.2, 25.4],
      [34.6, 24],
      [60.6, 25.2],
      [66, 23.8],
      [73, 24],
      [86, 23.8],
      [94, 24.2],
      [25, 23.8],
      [39.6, 42],
      [57.6, 47],
      [70, 47.6],
    ].map(q => pt(...q)),
    palem = [
      [30, 24.2],
      [64.4, 24.8],
      [79.6, 24.2],
      [91.6, 24],
    ].map(q => pt(...q)),
    rendah = [];
  for (const [a, b, m0, m1] of [
    [20.6, 38, 23.2, 25.3],
    [59.8, 98, 23.2, 25.3],
    [33.6, 41, 38.6, 42.6],
    [34.4, 45, 45.8, 48.8],
    [57, 65, 38.8, 42.4],
    [68.2, 74.4, 38.8, 42.4],
    [57, 72.6, 46, 48.4],
  ])
    for (let s = a; s < b; s += hp ? 2.6 : 1.5)
      for (let m = m0; m <= m1; m += 1.4)
        if (undi(s, m) < 0.8) {
          const [x, z] = pt(s + undi(m, s) - 0.5, m + 0.5 * undi(s, m, 2));
          rendah.push([x, z, , m > 30]);
        }
  return [
    await tanam(
      'peneduhaula',
      'peneduhtinggi',
      W(
        [...rimbun, ...taman.slice(0, 7), ...taman.slice(10).filter(q => !diJalan(...q, 1.2) && !diFeb(...q))],
        0.74,
        1.08,
        0.18,
        0.3,
      ),
    ),
    await tanam(
      'peneduhrampingaula',
      'peneduhtinggi',
      W(ramping, 0.72, 1, 0.19, 0.32).map(t => [t[0], t[1], [t[2] * 1.05, t[2], t[2] * 1.05], ...t.slice(3)]),
    ),
    await tanam('pohonaula', 'pohonhalaman', W([...depan, ...taman.slice(7, 10)], 0.9, 1.15, 0.4, 0.6)),
    await tanam('kecilaula', 'pohonhalaman', W(kecil, 0.72, 0.98, 0.3, 0.46)),
    await tanam('pucukaula', 'pohonhalaman', W(pucuk, 0.5, 0.66, 0.36, 0.5)),
    await tanam('perdupagaraula', 'pagartanaman', semak),
    await tanam('perdubelukaraula', 'belukar', W(gelap, 0.5, 0.95, 0.2, 0.34)),
    await tanam('palemaula', 'palempendek', W(palem, 0.75, 1.1, 0.4, 0.52)),
    await tanam(
      'semakaula',
      'semakrendah',
      W(rendah, 0.9, 1.6, 0.42, 0.7).map((t, i) => (rendah[i][3] ? [...t.slice(0, 5), 0.4] : t)),
    ),
  ];
}
