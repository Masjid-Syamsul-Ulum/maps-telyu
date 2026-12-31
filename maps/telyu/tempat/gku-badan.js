// Badan Gedung Kuliah Umum (GKU), dicocokkan dengan foto 360 dari atap mobil (30 Desember 2026: foto 206 sampai 280) dan rekaman drone.
// Lantai dasar 5,2 m lalu sembilan lantai 3,7 m. Tiap muka: selasar menonjol berpagar besi merah, kolom merah, dan bilah putih di bawah pelat;
// keempat sudutnya pelat logam abu muda, di timur silinder kaca biru, di barat silinder pelat putih. Yang masih perkiraan: muka utara lantai
// dasar dan ukuran tiap pelat.
// Koordinat denah: x utara, z timur, meter. u di tiap muka dihitung dari kiri orang yang memandanginya.
import { fasad, undi } from '../perkakas/fasad.js';
import { isiPetak } from './gku-lorong.js';
import { rincianAtap, LIFT } from './gku-atap.js';
export const G = { x0: -411.5, x1: -345, z0: 96, z1: 152.5, z2: 160, a: -401, b: -355, c: 106, d: 140 };
const DASAR = 5.2,
  TL = 3.7,
  NL = 10,
  H = DASAR + (NL - 1) * TL,
  Y = j => (j ? DASAR + (j - 1) * TL : 0);
const kot = (a, b, c, d) => [
  [a, b],
  [c, b],
  [c, d],
  [a, d],
];
// merah kolom di foto terang, bukan marun: warna linear langsung, tidak lewat merahTua() di kit.js
export const MERAH = [0.4, 0.054, 0.05],
  LIS = [0.2, 0.036, 0.034];
const KREM = '#d6cfc1',
  PELAT = '#e0e4ea',
  ALUR = '#9aa0a8',
  ABU = '#9b9ea2',
  BILAH = '#e8e8e2',
  KUSEN = '#cfc7b0',
  KACA = '#20282c';

export async function gku(T, K) {
  const D = K.daerah('gku'),
    F = fasad(T, D, K),
    { C, ringkas: hp } = K,
    { x0, x1, z0, z1, z2, a, b, c, d } = G,
    xs = -402.5,
    xt = -396.5,
    xu = -359.5,
    xv = -353.5,
    zt = 156.6;
  await K.jeda();
  const LUAR = [
      [x0, z0],
      [x1, z0],
      [x1, z2],
      [xv, z2],
      [xv, zt],
      [xu, zt],
      [xu, z1],
      [xt, z1],
      [xt, zt],
      [xs, zt],
      [xs, z2],
      [x0, z2],
    ],
    HAL = kot(a, c, b, d);
  D.dinding(LUAR, 0, H, KREM, { kaki: 0.9 });
  // n petak di antara u0 dan u1, dari lantai 1 ke atas. kaki = kolom ke berapa saja yang turun sampai tanah
  const kisi = async (f, u0, u1, n, { kaki = () => true, bagi = 4 } = {}) => {
    const w = (u1 - u0) / n;
    for (let j = 1; j < NL; j++) {
      if (j % 3 === 0) await K.jeda();
      const y = Y(j);
      f.kotak(u0, u1, y - 0.38, y + 0.04, 1.3, ABU);
      f(u0, u1, y + TL - 1.12, y + TL - 0.48, BILAH, { b: hp ? 'hias' : 'bilah', maju: 1.22 });
      f(u0, u1, y + 0.96, y + 1.05, MERAH, { maju: 1.25 });
      if (!hp) for (const v of [0.32, 0.54, 0.75]) f(u0, u1, y + v, y + v + 0.045, MERAH, { maju: 1.25 });
      for (let k = 0; k < n; k++) {
        const p = u0 + k * w,
          m = Math.min(0.55, w * 0.13);
        F.jendela(f, p + m, p + w - m, y + 1.02, y + 2.62, {
          bagi,
          baris: hp ? [1] : [3, 1],
          kusen: KUSEN,
          kaca: KACA,
          tirai: 0.08,
          sela: 0.055,
          lebar: 0.07,
        });
        if (undi(p, y, f.L) < 0.34) F.ac(f, p + w * (0.25 + 0.5 * undi(y, p)), y + 0.12, { maju: 0.1 });
        if (!hp)
          for (let i = 1; i < 3; i++)
            f(p + (w * i) / 3 - 0.025, p + (w * i) / 3 + 0.025, y + 0.04, y + 1, MERAH, { maju: 1.24 });
        if (!hp) isiPetak(f, p, w, y);
      }
    }
    for (let k = 0; k <= n; k++)
      f.kotak(u0 + k * w - 0.2, u0 + k * w + 0.2, kaki(k) ? 0 : DASAR - 0.4, H - 0.9, 0.62, MERAH, { mulai: 0.95 });
    f.kotak(u0 - 0.2, u1 + 0.2, H - 1.15, H + 0.55, 1.66, MERAH);
    f(u0, u1, H - 0.1, H + 0.5, '#cdbfb6', { maju: 0 });
    if (!hp) for (let u = u0 + 1.4; u < u1 - 1; u += 2.6) f(u, u + 0.34, H - 0.55, H - 0.21, '#d9b7b0', { maju: 1.69 });
  };
  // celah tegak berbilah krem miring di sebelah sudut
  const celah = (f, u0, u1) => {
    f(u0, u1, DASAR, H - 1, '#5b5148', { maju: 0.3 });
    for (let y = DASAR + 0.5; y < H - 1.2; y += hp ? 1.85 : 0.925)
      D.bidang(
        'tembok',
        [F.L3(f, u0, 1.35, y), F.L3(f, u1, 1.35, y), F.L3(f, u1, 0.75, y + 0.5), F.L3(f, u0, 0.75, y + 0.5)],
        [f.N[0], 0.8, f.N[2]],
        C('#c0a987'),
      );
    f.kotak(u0 - 0.2, u1 + 0.2, H - 1.15, H + 0.55, 1.66, MERAH);
  };
  // sudut berpelat: titik kotaknya, kaki = tinggi pelat paling bawah, lewat = sisi yang menempel gedung (indeks titik p, searah sudut())
  const sudut = async (X0, X1, Z0, Z1, sisi, { kaki = 0 } = {}) => {
    const p = kot(X0, Z0, X1, Z1),
      top = H + 1.5;
    D.dinding(p, kaki, top, PELAT, { kaki: 1 });
    D.plat(p, top, '#a29f95');
    if (kaki) D.plat(p, kaki, '#bfc2c4', { turun: true });
    for (const f of F.sisi(p)) {
      const s = f.N[0] < -0.5 ? 'S' : f.N[0] > 0.5 ? 'U' : f.N[2] < 0 ? 'B' : 'T';
      if (!sisi.includes(s)) continue;
      await K.jeda();
      F.panel(f, 0, f.L, kaki, top, { w: 1.55, h: 1.23, warna: PELAT, alur: ALUR, maju: 0.02 });
      for (let j = 0; j < NL; j++) {
        const y = Y(j) + 3.35;
        if (y < kaki) continue;
        f.kotak(-0.4, f.L + 0.4, y, y + 0.24, 0.45, LIS);
        const n = Math.max(2, Math.round((f.L - 2) / 1.5));
        if (f.L > 4)
          for (let i = 0; i < n; i++)
            f(1 + ((f.L - 2) * i) / n + 0.1, 1 + ((f.L - 2) * (i + 1)) / n - 0.1, y - 0.62, y - 0.08, KACA, {
              b: 'kaca',
              maju: 0.05,
            });
      }
    }
  };
  await sudut(x0 - 1.4, -401.4, z0 - 1.3, 100.6, 'SBU');
  await sudut(-355.1, x1 + 1.4, z0 - 1.3, 100.6, 'SBU');
  await sudut(x0 - 1.4, xs, 155, z2 + 1.2, 'STU');
  await sudut(xv, x1 + 1.4, 155, z2 + 1.2, 'STU');
  // lantai dasar kedua sudut timur: pintu kaca di selatan, jendela kecil di utara, dinding krem masuk ke dalam
  await K.jeda();
  for (const [x, s] of [
    [xs, 1],
    [xv, -1],
  ]) {
    const f = s > 0 ? F.depan([x, z2 + 1.2], [x, zt]) : F.depan([x, zt], [x, z2 + 1.2]);
    f(0, f.L, 0, DASAR - 0.6, KREM, { maju: 0.06 });
    if (s > 0) F.dindingkaca(f, 0.6, f.L - 0.5, 0.15, 2.6, { kolom: 5, baris: 2, rangka: '#23282b' });
    else F.jendela(f, 1.7, 2.7, 2.6, 3.2, { bagi: 1 });
  }
  // dua menara krem berlis merah yang mengapit petak tengah
  for (const [p, q] of [
    [xs, xt],
    [xu, xv],
  ]) {
    D.dinding(kot(p, z1 - 1, q, zt), H, H + 1.6, KREM);
    D.plat(kot(p, z1 - 1, q, zt), H + 1.6, '#a29f95');
    const f = F.depan([p, zt], [q, zt]),
      g = p === xs ? F.depan([xt, zt], [xt, z1]) : F.depan([xu, z1], [xu, zt]);
    for (const u of [0.25, f.L - 0.25]) f.kotak(u - 0.25, u + 0.25, 0, H + 1.6, 0.16, MERAH);
    const u = p === xs ? g.L - 0.5 : 0.5;
    g.kotak(u - 0.25, u + 0.25, 0, H + 1.6, 0.12, MERAH);
    f.kotak(0, f.L, 0, 1, 0.2, '#cfc9ba');
  }

  // ---------- muka timur: lobi, silinder kaca biru, kanopi kaca
  {
    const f = F.depan([x0, z1], [x1, z1]),
      L = [15.2, 24.8],
      R = [40.2, 51.8];
    for (const [u, v] of [L, R]) {
      await kisi(f, u, v, 3, { bagi: 5 });
      const w = (v - u) / 3;
      for (let k = 0; k < 3; k++) {
        const p = u + k * w;
        F.jendela(f, p + 0.35, p + w - 0.35, 1.1, 2.5, { bagi: 4, kusen: '#e4e2d8', kaca: KACA, tirai: 0.1 });
        f(p + 0.25, p + w - 0.25, 2.75, 3.4, BILAH, { b: hp ? 'hias' : 'bilah', maju: 0.3 });
        if (k % 2) F.ac(f, p + 1, 0.4);
      }
      f.kotak(u, v, 0, 0.8, 0.9, '#6d6c68');
    }
    await K.jeda();
    const A = L[1],
      B = R[0],
      T0 = H + 4.6,
      fin = 2.1,
      bawah = DASAR + 0.7;
    for (const [u, v] of [
      [A, A + fin],
      [B - fin, B],
    ]) {
      f.kotak(u, v, 0, T0, 2.5, PELAT);
      if (!hp) {
        for (let y = 1.2; y < T0; y += 1.23) f(u, v, y, y + 0.03, ALUR, { maju: 2.51 });
        f((u + v) / 2, (u + v) / 2 + 0.03, 0, T0, ALUR, { maju: 2.51 });
      }
    }
    // busur silinder: titik ke i dari n
    const n = hp ? 6 : 12,
      u0 = A + fin,
      u1 = B - fin,
      P = Array.from({ length: n + 1 }, (_, i) => {
        const t = (i / n) * 2 - 1;
        return f.titik((u0 + u1) / 2 + (t * (u1 - u0)) / 2, 2.1 + 3.3 * (1 - t * t));
      }),
      biru = H - 1.4;
    for (let i = 0; i < n; i++) {
      const g = F.depan(P[i], P[i + 1]),
        k = 0.82 + 0.3 * undi(i, 7);
      D.bidang(
        'tembok',
        [
          [P[i][0], bawah, P[i][1]],
          [P[i + 1][0], bawah, P[i + 1][1]],
          [P[i + 1][0], T0, P[i + 1][1]],
          [P[i][0], T0, P[i][1]],
        ],
        g.N,
        C(PELAT),
      );
      for (let y = bawah + 0.9, j = 0; y < biru - 0.1; j++) {
        const y1 = Math.min(biru, y + (hp ? 7.4 : 2.46));
        g(0, g.L, y, y1 - 0.07, [0.018, 0.075, 0.21], { b: 'kaca', maju: 0.03, k: k * (0.85 + 0.3 * undi(i, j)) });
        y = y1;
      }
      if (!hp) for (let y = biru + 1.2; y < T0; y += 1.2) g(0, g.L, y, y + 0.03, ALUR);
      if (!hp && i) g(-0.015, 0.015, biru, T0, ALUR);
    }
    D.plat([f.titik(A), ...P, f.titik(B)], T0, '#a29f95');
    D.plat([f.titik(u0), ...P, f.titik(u1)], bawah, '#d5d6d4', { turun: true });
    D.dinding([f.titik(A), f.titik(A, 2.5), f.titik(B, 2.5), f.titik(B)], H, T0, '#c9cac8', { tutup: false });
    D.dinding([f.titik(A, 0), f.titik(A, -6), f.titik(B, -6), f.titik(B, 0)], H, T0, '#c9cac8', { tutup: false });
    {
      const g = F.depan(P[n / 2 - 1], P[n / 2 + 1]);
      F.tulis(
        g,
        -0.9,
        g.L + 0.9,
        T0 - 2.6,
        T0 - 1.1,
        { teks: ['Telkom University'], warna: '#3a4550' },
        { maju: 0.45 },
      );
    }
    // lobi gelap di balik tangga, kanopi kaca berangka di atas jalan
    f(A + fin, B - fin, 0, DASAR, '#14181a', { b: 'kaca', maju: 0.05 });
    F.dindingkaca(f, A + fin + 2.6, B - fin - 2.6, 0.5, 3.4, { kolom: 6, baris: 2, rangka: '#4a4d4c' });
    for (let i = 0; i < 3; i++) f.kotak(A + fin, B - fin, i * 0.16, i * 0.16 + 0.16, 1.45 - i * 0.4, '#b8ad98');
    const k0 = A + 0.3,
      k1 = B - 0.3,
      m0 = 2.4,
      m1 = 8.8,
      ky = 4.55;
    for (const [e, t] of [
      [m1, 0.5],
      [m0, 0.3],
    ])
      D.balok(F.L3(f, k0, e, ky), F.L3(f, k1, e, ky), 0.28, '#c9cdd0', { h: t });
    for (let i = 0; i <= 8; i++) {
      const u = k0 + ((k1 - k0) * i) / 8;
      D.balok(F.L3(f, u, m0, ky), F.L3(f, u, m1, ky), i % 8 ? 0.16 : 0.3, '#c9cdd0', { h: i % 8 ? 0.34 : 0.5 });
    }
    for (const e of [4.5, 6.6])
      D.balok(F.L3(f, k0, e, ky + 0.05), F.L3(f, k1, e, ky + 0.05), 0.14, '#c9cdd0', { h: 0.24 });
    for (const s of [1, -1])
      D.bidang(
        'kaca',
        [
          F.L3(f, k0, m0, ky + 0.24),
          F.L3(f, k1, m0, ky + 0.24),
          F.L3(f, k1, m1, ky + 0.24),
          F.L3(f, k0, m1, ky + 0.24),
        ],
        [0, s, 0],
        C('#8fa9b0'),
      );
    for (const u of [k0 + 1, k1 - 1]) D.balok(F.L3(f, u, 2.5, 7), F.L3(f, u, 7.2, ky + 0.3), 0.09, '#d5d8d9');
  }

  // ---------- muka barat: petak kaca tinggi, silinder pelat putih, Tel-U Coffee
  {
    const f = F.depan([x1, z0], [x0, z0]),
      BK = [13.1, 26.4],
      BR = [38.6, 53.2];
    await kisi(f, ...BK, 3, { bagi: 6 });
    await kisi(f, ...BR, 3, { bagi: 6 });
    celah(f, 10.1, 13);
    celah(f, 53.3, 56.4);
    f.kotak(9.9, 10.4, 0, H, 1.55, MERAH);
    f.kotak(56, 56.5, 0, H, 1.55, MERAH);
    const w = (BK[1] - BK[0]) / 3;
    for (let k = 0; k < 3; k++) {
      const u = BK[0] + k * w;
      F.dindingkaca(f, u + 0.5, u + w - 0.5, 0.15, 4.5, { kolom: 5, baris: 2, rangka: '#c3beb0', kaca: '#1d2427' });
      f.kotak(u + 0.24, u + 0.7, 0, DASAR - 0.3, 0.6, '#d8d2c2');
    }
    // silinder: lantai dasarnya toko krem yang masuk ke dalam, di apit dua sirip putih
    await K.jeda();
    const n = hp ? 5 : 10,
      u0 = 27.2,
      u1 = 37.8,
      P = Array.from({ length: n + 1 }, (_, i) => {
        const t = (i / n) * 2 - 1;
        return f.titik((u0 + u1) / 2 + (t * (u1 - u0)) / 2, 1.5 + 2.4 * (1 - t * t));
      }),
      T0 = H + 3.6,
      b0 = 4.7;
    for (let i = 0; i < n; i++) {
      const g = F.depan(P[i], P[i + 1]);
      D.bidang(
        'tembok',
        [
          [P[i][0], b0, P[i][1]],
          [P[i + 1][0], b0, P[i + 1][1]],
          [P[i + 1][0], T0, P[i + 1][1]],
          [P[i][0], T0, P[i][1]],
        ],
        g.N,
        C(PELAT),
      );
      if (!hp) {
        g(-0.015, 0.015, b0, T0, ALUR);
        for (let y = b0 + 1.23; y < T0; y += 1.23) g(0, g.L, y, y + 0.03, ALUR);
      }
      for (let j = 1; j < NL; j++) {
        const y = Y(j) + 2.55;
        g.kotak(-0.05, g.L + 0.05, y, y + 0.22, 0.4, LIS);
        if (i && i < n - 1) g(0.1, g.L - 0.1, y - 0.62, y - 0.1, KACA, { b: 'kaca', maju: 0.04 });
      }
    }
    D.plat([f.titik(u0), ...P, f.titik(u1)], T0, '#a29f95');
    D.plat([f.titik(u0), ...P, f.titik(u1)], b0, '#cfd0cd', { turun: true });
    for (const u of [u0, u1]) f.kotak(u - 0.5, u + 0.5, 0, T0, 1.6, '#d9dbd9');
    D.dinding([f.titik(u0, 1.5), f.titik(u0, -5), f.titik(u1, -5), f.titik(u1, 1.5)], H, T0, '#c9cac8', {
      tutup: false,
    });
    f(u0, u1, 0, b0, '#dcd8cb', { maju: 0.1 });
    f(u0 + 0.5, u1 - 0.5, 0, 0.8, '#8b8d8c', { maju: 0.12 });
    F.jendela(f, 28.6, 30.6, 0.3, 2.7, { maju: 0.13, bagi: 2, kusen: '#1b1f21' });
    F.jendela(f, 34.4, 36.4, 0.3, 2.7, { maju: 0.13, bagi: 2, kusen: '#1b1f21' });
    F.jendela(f, 31.4, 33.6, 0.3, 2.7, { maju: 0.13, bagi: 2, kusen: '#dcdcd8', kaca: '#101416', tirai: 0 });
    f.kotak(30.9, 34.1, 0, 0.3, 1.6, '#b7b4ab');
    // Tel-U Coffee: kanopi dan spanduk panjang di mulutnya, papan melayang di atas
    const c0 = 38.9,
      c1 = 53.6,
      e = 2.6;
    f.kotak(BR[0], BR[1], 4.3, 5, 1.35, MERAH);
    f(c0, 56, 0, 4.2, '#14191a', { b: 'kaca', maju: 0.08 });
    for (let i = 0; i < (hp ? 0 : 9); i++)
      f.kotak(c0 + 0.6 + i * 1.62, c0 + 0.68 + i * 1.62, 0, 3, 0.06, '#3f3b35', { mulai: 0.09 });
    f(45.4, 47.4, 0.2, 2.8, '#2f6f73', { maju: 0.12 });
    D.bidang(
      hp ? 'tembok' : 'seng',
      [F.L3(f, c0, 0.1, 4.6), F.L3(f, c1, 0.1, 4.6), F.L3(f, c1, e, 4.2), F.L3(f, c0, e, 4.2)],
      [0, 1, 0],
      C('#3b3e41'),
    );
    for (const u of [c0 + 0.15, (c0 + c1) / 2, c1 - 0.15])
      D.balok(F.L3(f, u, e - 0.1, 0), F.L3(f, u, e - 0.1, 4.1), 0.1, '#222425');
    f.kotak(c0, c1, 2.75, 4.35, 0.06, '#7a2522', { mulai: e });
    F.tulis(
      f,
      c0 + 0.05,
      c1 - 0.05,
      2.8,
      4.3,
      (g, W, q) => {
        g.fillStyle = '#6d1f1e';
        g.fillRect(0, 0, W, q);
        const k = W * 0.56;
        for (const [a, w] of [
          [0, '#2a7f9b'],
          [0.3, '#1f6f8a'],
          [0.52, '#7fa03a'],
          [0.62, '#c9722f'],
          [0.74, '#3f4a36'],
          [0.9, '#c8b48c'],
        ]) {
          g.fillStyle = w;
          g.beginPath();
          g.moveTo(k * a, 0);
          g.lineTo(k * (a + 0.3), 0);
          g.lineTo(k * (a + 0.22), q);
          g.lineTo(k * (a - 0.08), q);
          g.fill();
        }
        g.fillStyle = '#6d1f1e';
        g.fillRect(k, 0, W - k, q);
        g.fillStyle = '#ecd9b4';
        g.textAlign = 'right';
        g.textBaseline = 'middle';
        g.font = `700 ${(q * 0.42) | 0}px "Trebuchet MS", Arial`;
        g.fillText('Tel-U Coffee', W * 0.985, q * 0.4);
        g.font = `500 ${(q * 0.17) | 0}px Arial`;
        g.fillText('A Cup For Endowment & Conservation', W * 0.985, q * 0.76);
      },
      { maju: e + 0.08 },
    );
    F.tulis(f, 49.6, 56, 5, 5.45, { teks: ['A CUP FOR ENDOWMENT'], warna: '#dcdcd6' }, { maju: 1.6 });
    F.papan(f, 24.2, 26, 3.3, 4.2, { teks: ['TOKO', 'MAHASISWA'], latar: '#7c2430', warna: '#e8e6df' }, { mulai: 1.6 });
  }

  // ---------- muka selatan (jalan samping): lantai dasar servis
  {
    const f = F.depan([x0, z0], [x0, z2]),
      u0 = 4.7,
      u1 = 58.8,
      n = 14,
      w = (u1 - u0) / n,
      U = k => u0 + k * w;
    await kisi(f, u0, u1, n, { kaki: k => k < 2 || k % 2 === 0 || k > 12 });
    f(u0, u0 + w - 0.3, 0.5, 4.2, '#bfb7a3', { maju: 0.04 });
    F.ac(f, u0 + 1, 0.5);
    F.ac(f, u0 + 2.2, 0.5);
    const kisiudara = (a, b, y0, y1) => {
        f(a - 0.06, b + 0.06, y0 - 0.06, y1 + 0.06, '#8c969b', { maju: 0.03 });
        f(a, b, y0, y1, '#6a6458', { b: hp ? 'hias' : 'bilah', maju: 0.05 });
      },
      pintu = (u, l = 1.7) => {
        f(u, u + l, 0.1, 2.35, '#7e919d', { maju: 0.05 });
        f(u + l / 2 - 0.02, u + l / 2 + 0.02, 0.1, 2.35, '#53626b', { maju: 0.06 });
        kisiudara(u, u + l, 2.45, 2.95);
      };
    for (const k of [2, 4, 5, 6]) pintu(U(k) + (k % 2 ? 2 : 0.9));
    for (const k of [1, 2, 3, 4, 5, 6]) kisiudara(U(k) + (k % 2 ? 0.5 : 2.9), U(k) + (k % 2 ? 1.7 : 3.8), 2.45, 2.95);
    kisiudara(U(1) + 0.4, U(1) + 1.9, 2.5, 3.7);
    for (let k = 7; k < 12; k++) {
      f(U(k) + 0.2, U(k + 1) - 0.2, 2.75, 4.4, '#0e1011', { maju: 0.04 });
      f.kotak(U(k), U(k + 1), 2.55, 2.75, 0.25, '#ded6c3');
      for (const e of [0.5, 2.3]) {
        f(U(k) + e, U(k) + e + 1.3, 1.5, 2.4, '#8f8a7e', { maju: 0.05 });
        if (!hp)
          for (let j = 0; j < 5; j++)
            for (let i = 0; i < 3; i++)
              f(U(k) + e + 0.06 + i * 0.42, U(k) + e + 0.4 + i * 0.42, 1.56 + j * 0.17, 1.66 + j * 0.17, '#4f4a42', {
                maju: 0.06,
              });
      }
    }
    f(U(12), U(12) + 0.9, 0.1, 2.3, '#7e919d', { maju: 0.05 });
    f(U(12) + 1.1, U(14) - 0.4, 0, 3.6, '#1c1b19', { maju: 0.04 });
    f.kotak(U(12) + 1.4, U(14) - 0.8, 0, 0.45, 0.7, '#3b3a38');
    f.kotak(0, f.L, -0.2, 0.1, 1.7, '#a7a397');
  }

  // ---------- muka utara (menghadap parkiran, di balik pagar tanaman)
  {
    const f = F.depan([x1, z2], [x1, z0]),
      u0 = 5.2,
      u1 = 59.4,
      n = 14,
      w = (u1 - u0) / n;
    await kisi(f, u0, u1, n);
    for (let k = 0; k < n; k++) {
      const p = u0 + k * w;
      F.jendela(f, p + 0.4, p + w - 0.4, 1.2, 2.9, { bagi: 3, kusen: KUSEN, kaca: KACA });
      f(p + 0.3, p + w - 0.3, 3.2, 3.9, BILAH, { b: hp ? 'hias' : 'bilah', maju: 0.3 });
    }
    f.kotak(0, f.L, -0.2, 0.1, 1.7, '#a7a397');
  }

  // ---------- halaman tengah: koridor bertingkat, panel merah di dua sisi
  await K.jeda();
  D.dinding(HAL, 0, H + 4.2, '#dcdbd5', { dalam: true, kaki: 1 });
  D.plat(HAL, 1.2, '#8b8076');
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 2; j++) D.kotak(-397 + i * 10, 114 + j * 9.4, 1.4, 1.8, 1.2, 1.9, 0, '#54504b');
  for (let i = 0; i < 4; i++) {
    await K.jeda();
    const f = D.muka(HAL[i], HAL[(i + 1) % 4], 0, -1),
      L = f.L,
      n = Math.round(L / 5.2),
      w = L / n;
    for (let j = 1; j <= NL; j++) {
      const y = Y(j);
      f.kotak(0, L, y - 0.3, y + 0.1, 1.1, '#cfccc3');
      if (j < NL) {
        f.kotak(0, L, y + 0.1, y + 1, 0.08, '#9b9c98', { mulai: 1 });
        f(0, L, y + 1.6, y + TL - 0.3, '#3b4043', { maju: 0.04 });
      } else for (let k = 0; k < n; k++) f(k * w + 0.8, (k + 1) * w - 0.8, y + 1.7, y + 3, '#22282c', { b: 'kaca' });
    }
    for (let k = 1; k < n; k++) f.kotak(k * w - 0.1, k * w + 0.1, 1.2, H + 4, 1.2, MERAH);
    if (i % 2)
      for (let j = 1; j <= NL; j++)
        f.kotak(L / 2 - 3, L / 2 + 3, Y(j) + (j === NL ? -0.4 : 0.1), Y(j) + (j === NL ? 4 : 1.6), 0.2, MERAH, {
          mulai: 1.1,
        });
  }
  // dak atap dan lantai teratas yang mundur, dengan rangka beton di terasnya
  await K.jeda();
  const I = kot(x0 + 4.5, z0 + 4, x1 - 4.5, z1 - 4.5);
  for (const q of [
    kot(x0, z0, x1, c),
    kot(x0, d, x1, z1),
    kot(x0, c, a, d),
    kot(b, c, x1, d),
    kot(x0, z1, xs, z2),
    kot(xv, z1, x1, z2),
  ])
    D.plat(q, H, hp ? '#a29f95' : [0.215, 0.21, 0.185]);
  await K.jeda();
  D.dinding(I, H, H + 4.2, hp ? '#d5d4cc' : '#e2dccd', { kaki: 1 });
  for (let i = 0; i < 4; i++) {
    const f = D.mukaKe(I, i, H);
    if (hp) D.deret(f, Math.round(f.L / 7), 3.2, 1.6, 1.3, { kaca: '#252b2f', bagi: 3 });
  }
  for (const s of [0, 1]) {
    await K.jeda();
    const x = s ? x1 : x0,
      e = s ? -1 : 1;
    for (let k = 0; k < 7; k++) {
      const z = 102.4 + k * 8;
      D.kotak(x + e * 0.7, z, 0.7, 0.8, H, H + 3, 0, '#d8d8d2');
      D.balok([x + e * 0.4, H + 2.7, z], [x + e * 4.6, H + 2.7, z], 0.7, '#d8d8d2');
    }
    D.balok([x + e * 2.6, H + 2.4, 99], [x + e * 2.6, H + 2.4, 151], 0.22, '#8e4b46');
  }
  // atap keliling cokelat tua, bubungan di tengah lebarnya
  await K.jeda();
  {
    const ATAP = '#4a3835',
      o = D.geser(I, 1),
      i = kot(a + 0.9, c + 0.9, b - 0.9, d - 0.9),
      y = H + 4.1,
      r = o.map((q, k) => [(q[0] + i[k][0]) / 2, (q[1] + i[k][1]) / 2]);
    for (let k = 0; k < 4; k++) {
      const m = (k + 1) % 4,
        w = k === 1 ? '#7b3f3a' : ATAP,
        N = [
          [0, 2, -1],
          [1, 2, 0],
          [0, 2, 1],
          [-1, 2, 0],
        ][k];
      D.bidang(
        'genteng',
        [
          [o[k][0], y, o[k][1]],
          [o[m][0], y, o[m][1]],
          [r[m][0], y + 1.7, r[m][1]],
          [r[k][0], y + 1.7, r[k][1]],
        ],
        N,
        C(w),
      );
      D.bidang(
        'genteng',
        [
          [i[k][0], y, i[k][1]],
          [i[m][0], y, i[m][1]],
          [r[m][0], y + 1.7, r[m][1]],
          [r[k][0], y + 1.7, r[k][1]],
        ],
        [-N[0], 2, -N[2]],
        C(ATAP, 0.92),
      );
      D.bidang(
        'tembok',
        [
          [o[k][0], y - 0.3, o[k][1]],
          [o[m][0], y - 0.3, o[m][1]],
          [o[m][0], y, o[m][1]],
          [o[k][0], y, o[k][1]],
        ],
        [N[0], 0, N[2]],
        C('#cfcdc5'),
      );
    }
  }
  // menara lift abu-abu, tandon oranye
  for (const [x, z, u, v] of LIFT) {
    await K.jeda();
    D.kotak(x, z, u, v, 1.2, H + 8.4, 0, '#7f8286');
    D.plat(D.sudut(x, z, u + 0.8, v + 0.8), H + 8.6, '#5a4f49', { tepi: 0.3 });
  }
  for (const [x, z] of [
    [-349, 101],
    [-349, 103.4],
    [-351.6, 101],
  ])
    D.tabung(x, z, 0.9, H, H + 2.2, '#c2512f', { n: 10 });
  if (!hp) await rincianAtap(D, K, { G, H, I });
  return F.pasang(await D.jadi());
}
