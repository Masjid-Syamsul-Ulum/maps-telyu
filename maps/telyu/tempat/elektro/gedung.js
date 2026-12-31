// Bangunan lingkar Fakultas Elektro: gedung C sampai G, N, O, P, Student Center, kantin, los, dan masjid. Dipanggil index.js.
import { GEDUNG, PI, kot, S, LORONG, LOS, MASJID, PENDOPO, PUSAT, PARKIR, PMOTOR, TOKO } from './denah.js';
import { rinci } from '../../perkakas/rinci.js';
import { fasad, undi } from '../../perkakas/fasad.js';
import { JALAN } from '../kampus.js';
import { diJalan } from '../../perkakas/simpang.js';
import { gedungH, belakangH } from '../gsg/index.js';
import { tua } from '../gsg/bahan.js';
const TAPAK = Object.fromEntries(GEDUNG.filter(q => q.n).map(q => [q.n, q.p]));

export async function bangunan(K, T) {
  const D = K.daerah('elektro'),
    A = rinci(D, K),
    F = fasad(T, D, K),
    TL = 3.7,
    hp = K.ringkas;
  // atap genteng yang mengikuti bentuk tapaknya: miring di tepi, rata di tengah
  const atap = (p, y, { w = F.GT, lebih = 1.2, masuk = 4.4, naik = 2.7, b = 'genteng', lis = F.LM } = {}) => {
    const o = D.geser(p, lebih),
      r = D.geser(p, -masuk),
      c = K.C(w);
    p.forEach((_, i) => {
      const j = (i + 1) % p.length,
        a = o[i],
        e = o[j],
        N = D.mukaKe(p, i).N;
      D.bidang(
        b,
        [
          [a[0], y, a[1]],
          [e[0], y, e[1]],
          [r[j][0], y + naik, r[j][1]],
          [r[i][0], y + naik, r[i][1]],
        ],
        [N[0], 1.4, N[2]],
        c.map(v => v * (i % 2 ? 0.95 : 1)),
      );
    });
    D.plat(r, y + naik, w, { b });
    D.plat(o, y - 0.2, '#8d877a', { turun: true });
    D.dinding(o, y - 0.2, y + 0.02, lis);
  };
  // atap datar dengan tembok bibir berwarna
  const datar = (p, H, bibir, tinggi = 1, tonjol = 0.12) => {
    D.plat(p, H - 0.05, '#8f8c86');
    D.dinding(p, H - 0.05, H + tinggi, '#c3bfb5', { dalam: true, kaki: 1 });
    const o = D.geser(p, tonjol);
    D.dinding(o, H, H + tinggi, bibir);
    D.bibir(o, H + tinggi - 0.02, H + tinggi, tonjol + 0.2, bibir);
  };
  const besar = ['Fakultas Teknik Elektro', 'School of Electrical Engineering', 'Telkom University'],
    papan = (b, warna = '#2b3f7a') => ({ teks: b, ukuran: [1.05, 0.8, 0.8], rata: 'left', latar: '#e9e8e3', warna });

  // ---------- gedung bata C, E, F, G: ujung bata hampir polos, sisi panjang berteras putih, pilar merah, dan tritisan genteng ----------
  const bata = (p, huruf, muka) => {
    const H = 3 * TL;
    D.dinding(p, 0, H, F.WB, { b: F.BATA });
    F.sisi(p).forEach((f, i) => {
      if (f.L < 9) return f.L > 5 && F.jendela(f, f.L / 2 - 0.6, f.L / 2 + 0.6, 5, 7.2, { bagi: 2 });
      f.L < 21 ? F.ujungbata(f, 3, { huruf: i === muka && huruf }) : F.teras(f, 2.8, f.L - 2.8, 3);
    });
    atap(p, H);
  };
  await K.jeda();
  bata(TAPAK.E, 'E', 0);
  await K.jeda();
  bata(TAPAK.F, 'F', 6);
  await K.jeda();
  bata(TAPAK.G);
  await K.jeda();
  {
    // gedung C: muka timurnya berurut menara bata, teras, blok abu, teras, menara bergaris putih, lalu serambi Pascasarjana di sudut
    const p = TAPAK.C,
      H = 3 * TL,
      S = F.sisi(p),
      f = S[6];
    D.dinding(p, 0, H, F.WB, { b: F.BATA });
    atap(p, H);
    for (const i of [1, 2, 3, 4, 5]) F.teras(S[i], i === 1 ? 6 : 3, S[i].L - 3, 3);
    F.teras(f, 7.4, 29, 3, { ac: 0.8 });
    F.teras(f, 35.4, 56.6, 3, { ac: 0.8 });
    for (const u of [1.4, 5.8]) f(u - 0.15, u + 0.15, 0.3, H - 0.3, '#4c2a20');
    f.kotak(29.4, 35, 0, H + 0.5, 1.3, '#878d99');
    {
      const g = F.depan(f.titik(29.4, 1.3), f.titik(35, 1.3));
      for (let j = 0; j < 3; j++)
        F.jendela(g, 0.3, g.L - 0.3, j * TL + 1.3, j * TL + 2.9, { bagi: 5, baris: [1, 3], tirai: 0.1 });
    }
    for (const [u, w] of [
      [57.3, 0.5],
      [64.6, 0.5],
    ]) {
      f(u, u + w, 0, H, '#e2ded4', { maju: 0.05 });
      for (let j = 0; j < 3; j++)
        F.jendela(f, u + w + 0.1, u + w + 0.85, j * TL + 0.9, j * TL + 3, { bagi: 1, baris: [1, 2] });
    }
    if (!hp) F.tulis(f, 60, 62.4, 8.2, 10.6, { teks: ['C'], warna: '#27408c' });
    const V = [
        [-655.6, 329.6],
        [-648.3, 329.4],
        [-648.3, 333.2],
        [-652.6, 338.8],
        [-655.6, 338.8],
      ],
      G = F.sisi(V),
      kan = D.geser(V, 2.6);
    D.dinding(V, 0, H - 0.4, F.MR);
    D.plat(V, H - 0.4, '#8f8c86');
    for (const i of [1, 2, 3]) {
      const g = G[i],
        n = Math.max(3, Math.round(g.L / 0.95));
      if (i === 2) {
        F.dindingkaca(g, 1.1, g.L - 1.1, 0.15, 3, { kolom: 4, baris: 2, kaca: '#54716c', rangka: '#c3c7c4' });
        for (const u of [0.75, g.L - 0.75]) g.kotak(u - 0.22, u + 0.22, 0, 3.3, 0.3, '#cfcdc6');
      } else F.jendela(g, g.L * 0.2, g.L * 0.8, 1, 2.7, { bagi: 3 });
      for (const [y0, y1, a, b] of [
        [3.9, 4.8, 4.85, 6.9],
        [6.95, 8.55, 8.6, 10.4],
      ]) {
        g.kotak(0, g.L, y0, y1, 0.5, '#e3e0d7');
        g(0, g.L, a, b, '#23292c', { maju: 0.06 });
        F.jendela(g, 0.1, g.L - 0.1, a, b, { bagi: n, lebar: 0, maju: 0.06, tirai: 0.2 });
        F.kolom(g, F.petak(0.12, g.L - 0.12, n), a, b, { lebar: 0.14, tonjol: 0.42, warna: F.MR });
      }
    }
    D.dinding(kan, 3.3, 3.62, '#cfd0cc', { kaki: 1 });
    D.plat(kan, 3.62, '#b9b9b4');
    D.plat(kan, 3.3, '#aeb4b6', { turun: true });
    const g = F.sisi(kan)[2];
    F.tulis(
      g,
      0.4,
      g.L - 0.2,
      3.62,
      4.25,
      { teks: ['PASCASARJANA'], warna: '#24459b', tebal: 800 },
      { maju: 0.01, titik: 110 },
    );
    for (const [x, z] of [
      [-647.6, 337.2],
      [-651.4, 340.6],
      [-646.6, 331],
    ])
      D.tabung(x, z, 0.16, 0, 3.3, '#8f9596', { n: hp ? 5 : 10, tutup: false });
  }

  // ---------- gedung D: krem, jendela pita, tiga gapura bata, atap genteng coklat ----------
  await K.jeda();
  {
    const p = TAPAK.D,
      H = 3 * TL;
    D.dinding(p, 0, H, '#ddd6c5');
    F.sisi(p).forEach((f, i) => {
      const depan = i === 3,
        n = depan ? 2 : 1,
        tepi =
          f.L > 30
            ? [
                [0, 5.4],
                [f.L / 2 - 2.9, f.L / 2 + 2.9],
                [f.L - 5.4, f.L],
              ]
            : [
                [0, 5],
                [f.L - 5, f.L],
              ];
      for (let j = 0; j < 3; j++) {
        const y = j * TL;
        for (let k = 0; k < tepi.length - 1; k++) {
          const a = tepi[k][1],
            b = tepi[k + 1][0],
            m = Math.max(2, Math.round((b - a) / 3));
          F.jajar(f, m, (b - a) / m - 0.5, y + 1.05, y + 2.8, {
            a,
            z: b,
            bagi: 4,
            baris: [3, 1],
            kusen: '#262a2c',
            tirai: 0.2,
          });
          f.kotak(a, b, y + 0.2, y + 0.95, 0.3, '#e6e1d4');
          if (j < 2) F.tritis(f, a, b, y + 3.1, { dalam: 1.25, naik: 0.66, warna: '#a5623f', lis: F.MR });
          if (!hp && depan)
            for (let q = 0; q < 2; q++) F.ac(f, a + 1 + (b - a - 2) * undi(j, k, q), y + 0.3, { maju: 0.32 });
        }
        for (const [a, b] of tepi) {
          if (depan && a > 0 && b < f.L) {
            F.jendela(f, a + 1.2, b - 1.2, y + 1.05, y + 2.9, { bagi: 4, baris: [3, 1], kusen: '#262a2c' });
            f.kotak(a + 0.9, b - 0.9, y - 0.1, y + 0.9, 0.5, '#ddd6c5');
          } else {
            F.jendela(f, a + 1.1, b - 1.1, y + 2.35, y + 3.2, { bagi: 4, kusen: '#262a2c', tirai: 0 });
            f.kotak(a + 0.95, b - 0.95, y + (j ? -0.35 : 0), y + 2.2, 1.15, '#e2dccd');
          }
        }
      }
      if (depan)
        for (let k = 0; k < tepi.length - 1; k++) {
          const m = (tepi[k][1] + tepi[k + 1][0]) / 2;
          f.kotak(m - 0.2, m + 0.2, 0, H - 0.1, 1.2, F.MR);
        }
      for (const [a, b] of tepi) {
        for (const [u, v] of [
          [a, a + 0.95],
          [b - 0.95, b],
        ])
          f.kotak(u, v, 0, H, 1.5, F.cat('#965238'), { b: F.BATA });
        f.kotak(a, b, H - 0.75, H - 0.1, 1.45, F.cat('#965238'), { b: F.BATA });
      }
      if (depan) {
        const c = f.L / 2;
        f.kotak(c - 2.6, c + 2.6, 2.7, 3.1, 3.4, '#cf9a3c');
        for (const e of [-2.3, 2.3]) {
          const [x, z] = f.titik(c + e, 3.1);
          D.tabung(x, z, 0.17, 0, 2.7, '#cf9a3c', { n: hp ? 5 : 8, tutup: false });
        }
        F.papan(
          f,
          c - 1.85,
          c + 1.85,
          3.25,
          4.4,
          papan(['Fakultas Informatika', 'School of Computing', 'Telkom University']),
          { mulai: 1.5 },
        );
        F.pintu(f, c);
      }
    });
    atap(p, H, { w: '#84523f', lebih: 1.9, masuk: 2.2, naik: 2, lis: F.MR });
    D.dinding(D.geser(p, 1.92), H - 0.5, H + 0.04, F.MR);
    const r = D.sudut(-698.9, 252.4, 27, 17, -0.075);
    D.dinding(r, H + 0.8, H + 3.6, '#7a4a38', { b: 'genteng' });
    D.limas(r, H + 3.6, 2.4, '#7d4c3a', { lebih: 0.35, bawah: '#5d3a2f' });
  } // bubungan tengahnya lebih tinggi (foto 158)

  // ---------- gedung N (Fakultas Kedokteran): putih, pita dan mahkota jingga, kolom abu, jendela kembar, menara tangga kaca ----------
  await K.jeda();
  {
    const p = TAPAK.N,
      H = 3 * 3.9,
      JG = F.JG,
      AB = '#8a8e95',
      S = F.sisi(p),
      kaca = (f, a, b) => {
        f(a, b, 0, H + 0.4, JG, { maju: 0.04 });
        const n = Math.max(1, Math.round((b - a) / 3.6)),
          w = (b - a) / n;
        for (let i = 0; i < n; i++)
          F.dindingkaca(f, a + i * w + 0.35, a + (i + 1) * w - 0.1, 0.3, H + 0.1, {
            kolom: 5,
            baris: 9,
            kaca: '#5b6e73',
            rangka: '#c6cccb',
            tonjol: 0,
            maju: 0.05,
          });
        F.kolom(f, F.petak(a + 0.2, b - 0.2, n), 0, H + 0.5, { lebar: 0.5, tonjol: 0.5, warna: JG });
      };
    D.dinding(p, 0, H, '#e7e7e4');
    S.forEach((f, i) => {
      if (f.L < 9) return;
      let a = 0,
        b = f.L;
      if (i === 1) {
        kaca(f, 0, 8.6);
        f.kotak(9, 15.4, 0, H, 0.8, '#dfe0de');
        for (const y of [2.6, 6.4, 6.4])
          f.kotak(11 + (y % 2), 11.8 + (y % 2), y, y + 0.4, 0.06, '#9aa0a2', { mulai: 0.8 });
        kaca(f, b - 8, b - 0.6);
        a = 15.8;
        b -= 8.4;
      }
      if (i === 2) {
        kaca(f, b - 10.4, b);
        b -= 10.8;
      }
      f(a, b, 0, 0.5, AB);
      const n = Math.max(1, Math.round((b - a) / 7.4)),
        w = (b - a) / n;
      for (let j = 0; j < 3; j++) {
        const y = j * 3.9;
        for (let k = 0; k < n; k++)
          for (const e of [0.29, 0.71])
            F.jendela(f, a + w * (k + e) - 1.25, a + w * (k + e) + 1.25, y + 1.1, y + 2.85, {
              bagi: 4,
              baris: [3, 1],
              kusen: '#eceded',
              sela: 0.1,
              lebar: 0.09,
              kaca: '#3c4b52',
              tirai: 0.35,
            });
        if (!j) for (let k = 0; k < n; k++) if (undi(k, i) < 0.7) F.ac(f, a + w * (k + 0.15 + 0.7 * undi(i, k)), 0.3);
      }
      F.kolom(f, F.petak(a + 0.25, b - 0.25, n), 0, H, { lebar: 0.5, tonjol: 0.3, warna: AB });
      F.balok(f, [3.75, 7.65], a, b, { tinggi: 0.42, tonjol: 0.36, warna: JG });
    });
    datar(p, H, JG, 1.35, 0.45);
    {
      const f = S[1],
        c = 27;
      f.kotak(c - 4, c + 4, 3.7, 4.05, 6.5, '#4a4d50');
      for (const [u, d, w] of [
        [-2.6, 3, 0.9],
        [2.6, 3, 0.9],
        [-3.6, 6.2, 0.16],
        [3.6, 6.2, 0.16],
      ]) {
        const [x, z] = f.titik(c + u, d);
        D.kotak(x, z, w, w, 0, 3.7, 0, '#55585b', { atap: false });
      }
      f(c - 2.4, c + 2.4, 0.2, 3.4, '#a9bcc2', { maju: 0.06 });
      F.pintu(f, c, { kaca: '#33302c', maju: 0.07 });
    }
    {
      const f = S[2];
      F.kanopi(f, 4, 55, 3.55, 5.4, { tebal: 0.5, warna: '#d6d9d7', n: 8, lubang: true, bawah: '#7a6250' });
      const c = 27;
      for (const e of [-2.2, 2.2]) f.kotak(c + e - 0.35, c + e + 0.35, 0, 3.4, 0.5, JG);
      F.pintu(f, c, { lebar: 2.6 });
      f.kotak(c - 2.6, c + 2.6, 5.6, 9.6, 0.42, '#a9b0b2');
      F.papan(
        f,
        c - 1.5,
        c + 5.4,
        4.25,
        5.85,
        papan(['Fakultas Kedokteran', 'School of Medicine', 'Telkom University'], '#3a3d42'),
        { mulai: 0.5 },
      );
    }
  }
  // bangunan alat putih berlis abu di dekatnya, dan bilik jaga kaca di tepi jalan selatan
  await K.jeda();
  const alat = (p, tinggi = 3.2) => {
    D.dinding(p, 0, tinggi, '#e4e5e3');
    const o = D.geser(p, 0.7);
    D.dinding(o, tinggi - 0.1, tinggi + 0.55, '#7e858c');
    D.plat(o, tinggi + 0.55, '#83868a');
    D.plat(o, tinggi - 0.1, '#9a9d9e', { turun: true });
    F.sisi(p).forEach((f, i) => {
      F.kolom(f, f.L > 9 ? [0.3, f.L * 0.28, f.L * 0.62, f.L - 0.3] : [0.3, f.L - 0.3], 0, tinggi, {
        lebar: 0.32,
        tonjol: 0.1,
        warna: '#5f6b80',
      });
      for (let u = 2; u < f.L - 1; u += 3)
        F.jendela(f, u - 0.45, u + 0.45, tinggi - 0.85, tinggi - 0.3, { bagi: 1, kusen: '#4a4340', kaca: '#3a302b' });
      if (i % 2) {
        f(f.L * 0.33, f.L * 0.33 + 1.6, 0.1, 2.4, '#3a3d40', { b: 'tembok', maju: 0.04 });
      }
    });
  };
  alat(TAPAK.alat);
  alat([
    [-833.2, 101.6],
    [-828.2, 101.4],
    [-828.4, 110.8],
    [-833.4, 111],
  ]);
  {
    const [x, z] = [-835.4, 119],
      p = D.sudut(x, z, 3.2, 3.8, 0);
    D.dinding(p, 0, 0.5, '#7e858c');
    D.dinding(p, 0.5, 2.6, '#d9dcdb');
    F.sisi(p).forEach((f, i) => {
      F.dindingkaca(f, 0.12, f.L - 0.12, 0.55, 2.5, {
        kolom: 3,
        baris: 2,
        kaca: '#5d6a6b',
        rangka: '#e6e8e7',
        tonjol: 0,
      });
      if (i === 2) f(f.L - 1.1, f.L - 0.15, 0.5, 2.55, F.MR, { maju: 0.09 });
    });
    D.kotak(x, z, 4.4, 5, 2.6, 2.95, 0, '#878d92', { bawah: true });
    F.tong(-837.6, 122.2);
  }

  // ---------- gedung Deli (P) dan O: krem berusuk merah, sudutnya miring melebar ke bawah, mahkota jingga; sayap utaranya berangka kotak merah ----------
  const kisi = (f, a, b, L) => {
    const n = Math.max(2, Math.round((b - a) / 3.3)),
      w = (b - a) / n,
      M = F.MR,
      H = L * TL;
    f(a, b, 0, 0.95, '#7d8389', { maju: 0.05 });
    for (let j = 0; j < L; j++) {
      const y = 0.95 + (j * (H - 1)) / L,
        t = (H - 1) / L;
      for (let i = 0; i < n; i++) {
        const u = a + i * w;
        F.jendela(f, u + 0.22, u + w - 0.22, y + 0.38, y + 1.32, {
          bagi: 5,
          kusen: '#d8d2c0',
          sela: 0.1,
          kaca: '#4a524f',
          tirai: 0.45,
        });
        F.jendela(f, u + 0.22, u + w - 0.22, y + 1.6, y + t - 0.16, {
          bagi: 5,
          baris: [1, 4, 1.1],
          kusen: '#cfd3ce',
          kaca: '#2f3a39',
          tirai: 0.3,
        });
        if (undi(i, j, f.L) < 0.35) F.ac(f, u + w * 0.5, y + 1.65, { maju: 0.1 });
      }
      F.balok(f, [y + 0.08, y + 1.46], a, b, { tinggi: 0.24, tonjol: 0.6, warna: M });
    }
    F.kolom(f, F.petak(a + 0.17, b - 0.17, n), 0.3, H, { lebar: 0.34, tonjol: 0.72, warna: M });
  };
  const deli = (p, L, muka = {}) => {
    const H = L * TL;
    D.dinding(p, 0, H, '#d9d0b9');
    F.sisi(p).forEach((f, i) => {
      if (muka[i]) return muka[i](f, H);
      if (f.L < 3.6) return;
      if (f.L < 9) return F.miring(f, 0.2, f.L - 0.2, H - 0.4, { rusuk: [f.L * 0.28, f.L * 0.5, f.L * 0.72] });
      const m = f.L > 15 ? 5 : 0;
      if (m) {
        F.miring(f, 0.2, m, H - 0.4, { rusuk: [1.2, 2.4, 3.6] });
        F.miring(f, f.L - m, f.L - 0.2, H - 0.4, { rusuk: [f.L - 3.8, f.L - 2.6, f.L - 1.4] });
      }
      const a = m + 0.3,
        b = f.L - m - 0.3,
        n = Math.max(1, Math.round((b - a) / 4.2)),
        w = (b - a) / n;
      for (let j = 0; j < L; j++) {
        const y = j * TL;
        for (let k = 0; k < n; k++) {
          F.jendela(f, a + w * k + 0.3, a + w * (k + 1) - 0.3, y + 1.15, y + 2.9, {
            bagi: 4,
            baris: [3, 1.2],
            kusen: F.MR,
            sela: 0.08,
            lebar: 0.1,
            kaca: '#39403d',
            tirai: 0.3,
          });
          if (undi(k, j, i) < 0.25) F.ac(f, a + w * (k + 0.5), y + 0.35);
        }
        f.kotak(a - 0.3, b + 0.3, y + 3.15, y + 3.75, 0.5, j ? '#c9c1ab' : '#7f8586');
      }
      F.kolom(f, F.petak(a, b, n), 0, H, { lebar: 0.34, tonjol: 0.4, warna: '#a9a698' });
    });
    datar(p, H, F.JG, 1.1, 0.3);
  };
  const tepiJingga = (f, H, u) => f.kotak(u, u + 1.5, 0, H, 0.8, '#d9973f');
  await K.jeda();
  deli(TAPAK.P1, 4, {
    11: (f, H) => {
      tepiJingga(f, H, 0);
      kisi(f, 1.6, f.L - 0.1, 4);
    },
  });
  await K.jeda();
  deli(TAPAK.P3, 4, {
    13: (f, H) => {
      tepiJingga(f, H, f.L - 1.5);
      kisi(f, 0.1, f.L - 1.6, 4);
    },
  });
  await K.jeda();
  deli(TAPAK.P2, 4, {
    4: (f, H) => {
      // gerbang masuk: lorong terbuka di bawah gedung, papan fakultas di atasnya
      f(0, f.L, 0, H, '#ddd6c4', { maju: 0.02 });
      f(10.5, 20.5, 0, 3.5, '#2b2a27', { maju: 0.04 });
      f(12.4, 18.4, 0.5, 3, '#7f936a', { maju: 0.05 });
      f(12.4, 18.4, 0.02, 0.5, '#8f8c84', { maju: 0.05 });
      for (const u of [12.2, 15.4, 18.6]) f.kotak(u - 0.22, u + 0.22, 0, 3.5, 0.1, '#4a4844', { mulai: 0.05 });
      f.kotak(2.4, 10.4, 3.3, 5, 2.6, F.MR);
      f(2.4, 10.4, 0.1, 3.2, '#23282a', { maju: 0.05 });
      F.papan(f, 13, 18.8, 4.1, 5.5, papan(besar));
      for (const y of [6.4, 10.2])
        for (let k = 0; k < 7; k++)
          for (const e of [0, 1.45])
            F.jendela(f, 3 + k * 3.1, 5 + k * 3.1, y + e, y + e + 1.15, {
              bagi: 2,
              kusen: '#dcdad2',
              kaca: '#39424a',
              tirai: 0.4,
              lebar: 0.08,
              sela: 0.08,
            });
      for (const [u, v] of [
        [8.7, 6],
        [14.9, 7.6],
        [21.1, 6],
      ])
        f.kotak(u - 0.18, u + 0.18, v, H, 0.25, F.MR);
      F.dindingkaca(f, 25.4, 33, 0.5, 9.6, { kolom: 7, baris: 8, rangka: '#dfe0da', kaca: '#45504d' });
      f.kotak(0, 1.6, 0, H, 0.8, '#d9973f');
      const s = F.depan(f.titik(20.8, 5.2), f.titik(27, 5.2));
      D.bidang(
        'seng',
        [F.L3(f, 20.6, 1.2, 3.7), F.L3(f, 27.2, 1.2, 3.7), F.L3(f, 27.2, 5.4, 3.2), F.L3(f, 20.6, 5.4, 3.2)],
        [f.N[0], 4, f.N[2]],
        K.C('#8f979a'),
      );
      s.kotak(0, s.L, 2.95, 3.2, 0.08, F.MR);
      for (const y of [0.3, 0.85, 1.4, 1.95, 2.5]) s.kotak(0, s.L, y, y + 0.07, 0.06, '#c3c8c8');
      for (const u of [0, 2, 4, 6]) s.kotak(u, u + 0.09, 0, 3, 0.07, '#c3c8c8');
    },
  });
  await K.jeda();
  deli(TAPAK.O, 3);

  // ---------- Gedung Serba Guna (H) dan Student Affairs di selatannya: ../gsg/ ----------
  const TUA = tua(T, D, K);
  await K.jeda();
  TUA.pakai();
  gedungH(D, F, K);
  await K.jeda();
  belakangH(D, F, K, T);
  TUA.selesai();

  // ---------- gedung bersekat kaca di sebelah gedung E ----------
  await K.jeda();
  {
    const p = TAPAK.kisi,
      H = 7.2;
    D.dinding(p, 0, H, '#b06a55');
    F.sisi(p).forEach((f, i) => {
      if (i !== 2) {
        for (let u = 3; u < f.L - 2; u += 3.4) F.jendela(f, u - 1.2, u + 1.2, 2.5, 3.1, { bagi: 3 });
        f(0, f.L, 3.5, 3.65, '#8f4f3e');
        return;
      }
      const c = f.L - 5.6;
      f.kotak(0, c, 0, 2.5, 0.5, '#777b84');
      F.jendela(f, 0.3, c - 0.3, 2.6, 3.35, { bagi: 6 });
      f.kotak(0, f.L - 1.9, 3.4, 3.65, 0.55, '#6b6f73'); // kaca atasnya bersekat acak, kusen putih
      f(0, f.L - 1.9, 3.7, 6.9, '#dfe2df', { maju: 0.05 });
      for (let u = 0.12, k = 0; u < f.L - 2.6; k++) {
        const w = [1.1, 0.55, 1.4, 0.8][k % 4],
          v = 4.2 + 1.9 * undi(k, 5);
        for (const [a, b] of [
          [3.82, v - 0.06],
          [v + 0.06, 6.8],
        ])
          f(u, Math.min(f.L - 2, u + w - 0.12), a, b, '#27323a', { b: 'kaca', maju: 0.07, k: 0.7 + 0.8 * undi(k, a) });
        u += w;
      }
      f(c + 0.1, f.L - 2, 0, 3.4, '#4c4f52', { maju: 0.06 });
      F.dindingkaca(f, c + 0.3, f.L - 2.2, 0.15, 2.9, {
        kolom: 7,
        baris: 3,
        kaca: '#262a2b',
        rangka: '#e4e5e1',
        maju: 0.08,
      });
      f.kotak(c - 0.1, f.L - 1.8, 3, 3.3, 1.5, '#5d6165');
      f.kotak(f.L - 1.8, f.L, 0, H - 0.4, 1.2, F.cat('#b9541f'));
      f.kotak(0.8, 1.9, 0.1, 1.5, 0.5, F.MR, { mulai: 0.5 });
    });
    D.limas(p, H, 1.1, '#5a5d60', { b: 'seng', pelana: true, ujung: '#5f6366', lebih: 1.1, bawah: '#4a4c4e' });
  }

  // ---------- deret kantor dan klinik di selatan jalan ----------
  await K.jeda();
  {
    const p = TAPAK.bank,
      f = F.sisi(p)[7],
      KC = { kaca: '#33504c', rangka: '#b9c0bd', tonjol: 0 };
    D.dinding(p, 0, 3.9, '#d5d4cf');
    D.plat(p, 3.9, '#8f8c86');
    D.limas(
      [
        [-855.6, 230],
        [-854, 276],
        [-868, 276],
        [-869, 230],
      ],
      3.9,
      3.4,
      F.GT,
      { lebih: 1 },
    );
    F.sisi(p).forEach((g, i) => {
      if (i !== 7 && g.L > 7) F.jajar(g, Math.round(g.L / 4.5), 2.4, 1, 2.8, { bagi: 3 });
    });
    F.jendela(f, 0.8, 6.4, 0.9, 2.6, { bagi: 4, kusen: F.MR });
    F.tritis(f, 0, 7, 3.3, { dalam: 1.6, naik: 0.7, lis: '#c9c7c0' });
    F.dindingkaca(f, 7.4, 31, 0.3, 2.9, { kolom: 18, baris: 2, ...KC });
    F.dindingkaca(f, 31.4, 46, 0.3, 2.9, { kolom: 11, baris: 2, ...KC, kaca: '#26403f' });
    F.pintu(f, 23.2, { bingkai: '#dfe2e0', maju: 0.1 });
    for (const [u, d] of [
      [7.2, 2.6],
      [15.4, 2.6],
    ])
      f.kotak(u, u + 0.7, 0, 5.4, d, '#b9bbb9');
    f.kotak(7.2, 16.1, 5, 5.4, 2.6, '#c5c7c5');
    {
      const g = F.depan(f.titik(7.9, 2.2), f.titik(15.4, 2.2));
      F.bilah(g, 0, g.L, 3.1, 4.6, { warna: '#a3a8aa', dasar: '#64696c' });
    }
    {
      const g = F.depan(f.titik(16.1, 1.2), f.titik(31.5, 1.2));
      F.bilah(g, 0, g.L, 3, 4.7, {});
      D.dinding([f.titik(16.1, 0), f.titik(16.1, 1.2), f.titik(31.5, 1.2), f.titik(31.5, 0)], 4.7, 4.9, '#c9cbc9');
      F.tulis(g, 1.4, 11.4, 3.5, 4.2, { teks: ['BUSINESS CENTER'], warna: '#31100e' }, { maju: 0.12 });
      f.kotak(16.1, 31.5, 2.86, 3, 1.4, '#c9cbc9');
    }
    f.kotak(31.5, 38.5, 3.55, 4.1, 6, '#d5d6d2');
    D.bidang(
      'tembok',
      [F.L3(f, 31.5, 0.1, 3.53), F.L3(f, 38.5, 0.1, 3.53), F.L3(f, 38.5, 6, 3.53), F.L3(f, 31.5, 6, 3.53)],
      [0, -1, 0],
      K.C('#5d6266'),
    );
    for (const e of [-1, 1]) {
      D.balok(F.L3(f, 35 + e * 0.2, 4.2, 0), F.L3(f, 35 + e * 2.9, 5.2, 3.55), 0.2, F.MR);
    }
    f.kotak(38.5, 46, 3, 4.6, 1, '#d2d2cc');
    D.balok(F.L3(f, 39.4, 1.3, 4.5), F.L3(f, 45.6, 2.2, 0.1), 0.45, '#cfcfc9', { h: 0.5 });
    f.kotak(46, 52.4, 0, 4.9, 1.2, '#dcdcd8');
    {
      const g = F.depan(f.titik(46, 1.2), f.titik(52.4, 1.2));
      F.dindingkaca(g, 0.4, g.L - 0.4, 0.2, 2.8, { kolom: 5, baris: 2, ...KC, kaca: '#4d6664' });
      F.pintu(g, 2.4, { bingkai: '#e3e4e1' });
      F.tulis(g, 0.3, g.L - 0.3, 3.1, 3.55, { teks: ['KLINIK PRATAMA'], latar: '#3f9cc4', warna: '#eef1f1' });
      F.tulis(g, 1, g.L - 1, 3.75, 4.5, { teks: ['TelkoMedika'], warna: '#c0453a' });
    }
  }
  // Green Zone: petak krem berpintu merah di bawah tritisan merah; sisanya kios dan gudang sederhana
  await K.jeda();
  {
    const p = TAPAK.hijau,
      f = F.sisi(p)[3];
    D.dinding(p, 0, 3.7, '#ddd3ac');
    D.plat(D.geser(p, 0.9), 4.3, '#3a3d40');
    D.dinding(D.geser(p, 0.9), 3.95, 4.3, '#33363a');
    D.plat(D.geser(p, 0.9), 3.95, '#6d2a27', { turun: true });
    f.kotak(0, f.L, 3.35, 3.95, 0.5, F.MR);
    f.kotak(0, f.L, -0.1, 0.35, 1.6, '#96938a');
    F.kolom(f, F.petak(0.3, f.L - 0.3, 6), 0, 3.4, { lebar: 0.42, tonjol: 0.3, warna: F.MR });
    for (let i = 0; i < 6; i++) {
      const w = f.L / 6,
        u = (i + 0.5) * w;
      f(u - 0.62, u + 0.62, 0.35, 2.6, F.MR, { maju: 0.05 });
      f(u - 0.2, u + 0.2, 1.9, 2.15, '#dcd9d0', { maju: 0.07 });
      F.jendela(f, u - 1.1, u + 1.1, 2.8, 3.25, { bagi: 2, kusen: '#5a2b28' });
    }
    F.sisi(p).forEach((g, i) => {
      if (i < 3) F.jajar(g, 5, 1.6, 1.2, 2.6, { bagi: 2, kusen: F.MR });
    });
  }
  for (const q of GEDUNG)
    if (q.g === 'toko' && !q.n) {
      await K.jeda();
      const H = q.L * 3.8;
      D.dinding(q.p, 0, H, '#dfdbd0');
      F.sisi(q.p).forEach((f, i) => {
        if (f.L < 7) return;
        const n = Math.round(f.L / 5);
        for (let j = 0; j < q.L; j++)
          F.jajar(f, n, f.L / n - 1.2, j * 3.8 + (j ? 1 : 0.2), j * 3.8 + 2.8, {
            bagi: 4,
            baris: j ? [1] : [3, 1],
            kusen: '#cfd1cd',
          });
        f.kotak(0, f.L, H - 0.8, H + 0.5, 0.6, i % 2 ? '#8e9293' : F.LM);
      });
      D.plat(q.p, H, '#7f7d78');
      D.dinding(q.p, H, H + 0.5, '#c3bfb5', { dalam: true, kaki: 1 });
    }

  // ---------- Student Center: badan pelat perak, muka merah melengkung, pita kaca, kanopi baja, atap melayang ----------
  await K.jeda();
  {
    const H = 9.8,
      M = F.MR,
      PR = '#cdd3d7',
      n = hp ? 5 : 10;
    D.dinding(PUSAT, 0, H, PR);
    D.plat(PUSAT, H - 0.1, '#85837d');
    F.sisi(PUSAT).forEach(f => {
      if (f.L > 4) F.panel(f, 0, f.L, 0, H, { w: 1.5, h: 1.2, warna: PR });
    });
    const f0 = F.sisi(PUSAT)[5],
      a = 5.6,
      b = f0.L - 4.2,
      bus = d =>
        Array.from({ length: n + 1 }, (_, i) => {
          const t = i / n;
          return f0.titik(a + (b - a) * t, 0.9 + d + 2.3 * Math.sin(PI * (0.12 + 0.76 * t)));
        }),
      Q = bus(0),
      up = (p, q, d0, y0, y1, w, k) => {
        for (let i = 0; i < n; i++)
          F.depan(p[i], p[i + 1])(0, Math.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]), y0, y1, w, {
            b: 'tembok',
            maju: d0,
            k,
          });
      };
    for (const [u, i] of [
      [a, 0],
      [b, n],
    ]) {
      const g = i ? F.depan(Q[n], f0.titik(b, 0)) : F.depan(f0.titik(a, 0), Q[0]);
      g(0, g.L, 0, H + 0.5, M, { b: 'tembok', maju: 0 });
    }
    for (let i = 0; i < n; i++) {
      const g = F.depan(Q[i], Q[i + 1]),
        tepi = i < n * 0.2 || i >= n * 0.8,
        w = Math.round(g.L / 0.62);
      g(0, g.L, 0, H + 0.5, M, { b: 'tembok', maju: 0 });
      F.dindingkaca(g, i ? 0 : 0.5, i < n - 1 ? g.L : g.L - 0.5, 5.9, 8.5, {
        kolom: Math.max(2, w),
        baris: 2,
        kaca: '#5a676e',
        rangka: '#ccd0cf',
        tonjol: 0,
        lebar: 0,
      });
      if (tepi)
        F.dindingkaca(
          g,
          i % (n - 1) ? 0 : 0.45,
          g.L - (i === Math.ceil(n * 0.2) - 1 ? 0.5 : i === n - 1 ? 0.45 : 0),
          0.3,
          4,
          { kolom: 3, baris: 7, kaca: '#4a3f3f', tonjol: 0 },
        );
      else {
        if (i === Math.ceil(n * 0.2)) g.kotak(0, 1.1, 0, 4.4, 0.5, M);
        if (i === n - 1 - Math.ceil(n * 0.2)) g.kotak(g.L - 1.1, g.L, 0, 4.4, 0.5, M);
        F.dindingkaca(
          g,
          i === Math.ceil(n * 0.2) ? 1.1 : 0,
          i === n - 1 - Math.ceil(n * 0.2) ? g.L - 1.1 : g.L,
          0.45,
          3.5,
          { kolom: Math.max(2, w), baris: 4, kaca: '#1f2628', tonjol: 0 },
        );
      }
    }
    const c = F.depan(Q[n / 2 - (hp ? 0.5 : 1)], Q[n / 2 + (hp ? 0.5 : 1)]);
    c.kotak(c.L / 2 - 1.5, c.L / 2 + 1.5, 0.4, 3.2, 0.3, '#c9cccb');
    F.pintu(c, c.L / 2, { lebar: 2, tinggi: 2.35, v: 0.42, maju: 0.32 });
    F.tulis(
      c,
      c.L / 2 - 2.4,
      c.L / 2 + 2.4,
      3.5,
      4.35,
      { teks: ['TABLE TENNIS OPEN'], latar: '#ece9e4', warna: '#b2282a' },
      { maju: 0.35 },
    );
    // huruf besar mengikuti lengkungnya
    if (!hp) {
      const s = 'STUDENT CENTER',
        L = (b - a) * 0.44;
      [...s].forEach((h, k) => {
        if (h === ' ') return;
        const t = 0.5 + ((k / (s.length - 1) - 0.5) * L) / (b - a),
          i = Math.min(n - 1, Math.floor(t * n)),
          g = F.depan(Q[i], Q[i + 1]),
          u = (t * n - i) * g.L;
        F.tulis(
          g,
          u - 0.42,
          u + 0.42,
          8.95,
          9.95,
          { teks: [h], warna: '#e4e3dc', huruf: 'Georgia, serif' },
          { maju: 0.12, titik: 60 },
        );
      });
    }
    {
      const L = bus(0.05),
        J = bus(3.7),
        y = 5;
      for (let i = 0; i < n; i++) {
        D.bidang(
          'kaca',
          [
            [L[i][0], y, L[i][1]],
            [L[i + 1][0], y, L[i + 1][1]],
            [J[i + 1][0], y, J[i + 1][1]],
            [J[i][0], y, J[i][1]],
          ],
          [0, -1, 0],
          K.C('#9aa6a8'),
        );
        D.bidang(
          'tembok',
          [
            [L[i][0], y + 0.1, L[i][1]],
            [L[i + 1][0], y + 0.1, L[i + 1][1]],
            [J[i + 1][0], y + 0.1, J[i + 1][1]],
            [J[i][0], y + 0.1, J[i][1]],
          ],
          [0, 1, 0],
          K.C('#8d9496'),
        );
        D.balok([J[i][0], y, J[i][1]], [J[i + 1][0], y, J[i + 1][1]], 0.3, '#aab0b0', { h: 0.45 });
      }
      for (let i = 0; i <= n; i++)
        D.balok([L[i][0], y - 0.45, L[i][1]], [J[i][0], y - 0.1, J[i][1]], 0.14, '#8b9294', { h: 0.4 });
    }
    {
      const L = bus(-4.5),
        J = bus(1.5);
      for (let i = 0; i < n; i++) {
        const P = [
          [L[i], H + 1.5],
          [L[i + 1], H + 1.5],
          [J[i + 1], H + 1.9],
          [J[i], H + 1.9],
        ].map(([q, y]) => [q[0], y, q[1]]);
        D.bidang('tembok', P, [0, 1, 0], K.C('#7d868b'));
        D.bidang(
          'tembok',
          P.map(v => [v[0], v[1] - 0.16, v[2]]),
          [0, -1, 0],
          K.C('#5c666c'),
        );
        D.balok(P[3], P[2], 0.1, '#6f7a81', { h: 0.34 });
        D.balok([Q[i][0], H + 0.4, Q[i][1]], P[3], 0.1, '#c9cdcc');
      }
    }
    const pl = [
      ...bus(3).slice(Math.floor(n * 0.1), n),
      ...bus(-0.2)
        .slice(Math.floor(n * 0.1), n)
        .reverse(),
    ];
    D.dinding(pl, 0, 0.38, '#55585a', { kaki: 1 });
    D.plat(pl, 0.38, '#a5a298');
    D.kotak(...f0.titik(a + 0.1, 3), 0.7, 0.7, 0, 1.1, 0, F.MR);
  }

  // ---------- parkiran motor beratap genteng dan pool kendaraan ----------
  await K.jeda();
  LOS.forEach((p, i) => {
    const g = i < 6;
    D.limas(p, 2.5, g ? 1.25 : 2.1, g ? F.GT : '#a9a69d', {
      b: g ? 'genteng' : 'seng',
      lebih: 0.7,
      pelana: true,
      ujung: g ? '#7a4632' : '#a9a69d',
    });
    p.forEach((a, k) => {
      const b = p[(k + 1) % 4],
        L = Math.hypot(b[0] - a[0], b[1] - a[1]),
        n = Math.max(1, Math.round(L / 4));
      if (L < 9 && k % 2) return D.balok([a[0], 0, a[1]], [a[0], 2.5, a[1]], 0.24, '#5d392c');
      for (let j = 0; j < n; j++) {
        const x = a[0] + ((b[0] - a[0]) * j) / n,
          z = a[1] + ((b[1] - a[1]) * j) / n;
        D.balok([x, 0, z], [x, 2.5, z], 0.2, '#5d392c');
        if (!hp) D.balok([x, 0, z], [x, 0.5, z], 0.32, '#8c5340');
      }
    });
  });
  F.pagarpipa([
    [-724.2, 363.4],
    [-742.4, 364],
  ]);
  F.pagarpipa([
    [-749.6, 364.2],
    [-776.6, 365],
  ]);
  {
    const p = D.sudut(-746, 368.2, 2.6, 2.6, 0);
    D.dinding(p, 0, 2.5, '#2f63a8');
    F.sisi(p).forEach(f => F.jendela(f, 0.4, f.L - 0.4, 1, 2, { bagi: 2, kusen: '#e3e5e2' }));
    D.limas(p, 2.5, 0.9, '#c9c8c1', { b: 'seng', lebih: 0.8 });
  }
  // masjid: dinding berkisi, serambi keliling, atap limas bertingkat
  await K.jeda();
  {
    const H = 9.6,
      d = D.geser(MASJID, -4);
    D.dinding(d, 0, H, '#dcd8cc');
    F.sisi(d).forEach(f => {
      for (const y of [0.6, 5.2]) F.jajar(f, 7, 2.3, y, y + 3.3, { bagi: 3, baris: [3, 1], kusen: '#8a6b4a' });
    });
    F.sisi(MASJID).forEach(g => {
      for (let k = 0; k <= 7; k++) {
        const u = Math.min(g.L - 0.3, Math.max(0.3, (k * g.L) / 7));
        g.kotak(u - 0.3, u + 0.3, 0, 4.6, 0.3, '#c9c3b4', { mulai: -0.4 });
      }
    });
    atap(MASJID, 4.6, { masuk: 4, naik: 1.6, lebih: 1.4, w: '#8c4a35', lis: '#d6d2c6' });
    D.limas(d, H, 9.5, '#8c4a35', { lebih: 1.6 });
    const c = [-675.8, 409.5];
    D.tabung(...c, 0.16, 18.4, 21.6, '#c9b26a', { n: 7, r1: 0.03 });
    D.kotak(-706, 398, 3, 3, 0, 23, 0.37, '#dcd8cc');
    D.kotak(-706, 398, 3.8, 3.8, 18, 18.6, 0.37, '#c9c3b4', { bawah: true });
    D.limas(D.sudut(-706, 398, 3, 3, 0.37), 23, 4.2, '#8c4a35', { lebih: 0.4 });
  }
  // pendopo joglo dan pagar batu bergaya candi di depannya
  await K.jeda();
  D.kotak(-866.7, 206, 18, 16, 0, 0.75, 0.02, '#d8c48c');
  D.kotak(-857, 206, 1.4, 5, 0, 0.5, 0.02, '#b8743c');
  {
    const p = PENDOPO,
      i = D.geser(p, -5.6);
    atap(p, 3.3, { masuk: 5.6, naik: 1.7, lebih: 1.1, w: F.GT, lis: '#5d3f2e' });
    D.limas(i, 4.95, 3.6, F.GT, { lebih: 0.2 });
    for (const q of [D.geser(p, -0.6), i])
      q.forEach((a, k) => {
        const b = q[(k + 1) % 4];
        for (const t of [0, 0.33, 0.67]) {
          const x = a[0] + (b[0] - a[0]) * t,
            z = a[1] + (b[1] - a[1]) * t;
          D.kotak(x, z, 0.5, 0.5, 0.7, 1.2, 0, '#c9a23f');
          D.kotak(x, z, 0.3, 0.3, 1.2, q === i ? 4.95 : 3.3, 0, '#8a5c3c', { atap: false });
        }
      });
  }
  const candi = (x, z) => {
    D.kotak(x, z, 0.8, 0.8, 0, 1.25, 0, '#484c4e');
    D.kotak(x, z, 0.98, 0.98, 1.25, 1.36, 0, '#5b5f61');
    if (!hp) {
      D.kotak(x, z, 0.5, 0.5, 1.36, 1.9, 0, '#505456');
      D.kotak(x, z, 0.74, 0.74, 1.9, 2.02, 0, '#5b5f61');
      D.kotak(x, z, 0.36, 0.36, 2.02, 2.5, 0, '#83868a');
      D.kotak(x, z, 0.56, 0.56, 2.5, 2.62, 0, '#505456');
    }
  };
  for (const [a, b] of [
    [196.6, 203.6],
    [208.4, 214.6],
  ]) {
    D.kotak(-850.6, (a + b) / 2, 0.3, b - a, 0, 0.72, 0, '#4d5153');
    D.kotak(-850.6, (a + b) / 2, 0.42, b - a, 0.72, 0.8, 0, '#6b6f71');
    candi(-850.6, a);
    candi(-850.6, b);
  }

  // ---------- lapangan beratap membran putih berjaring gelap, dan rumah kecil di sampingnya ----------
  await K.jeda();
  {
    const [x0, x1, z0, z1] = [-900, -858, 155, 190],
      n = 8,
      P = (i, z) => {
        const t = i / n;
        return [x0 + (x1 - x0) * t, 6 + 4.6 * Math.sin(PI * t), z];
      };
    for (let i = 0; i < n; i++) {
      const a = (PI * (i + 0.5)) / n,
        N = [-Math.cos(a) * 0.5, 1, 0];
      D.bidang('tenda', [P(i, z0), P(i + 1, z0), P(i + 1, z1), P(i, z1)], N, K.C('#e9e9e4'));
      for (let z = z0; z <= z1 + 0.1; z += 8.75) {
        D.balok(P(i, z), P(i + 1, z), 0.16, '#c5c8c8');
        if (!hp && i % 2) {
          const q = P(i, z),
            r = P(i + 1, z);
          D.balok([q[0], q[1] - 1, z], r, 0.09, '#c5c8c8');
        }
      }
    }
    F.pagarkawat(
      [
        [x0, z0],
        [x1, z0],
        [x1, z1],
        [x0, z1],
      ],
      5.6,
      { jarak: 4.4, jaring: 3.1, warna: '#aeb4b3', kawat: '#8d8f90', palang: [0.02, 0.56, 1], t: 0.1 },
    );
  }
  {
    const p = D.sudut(-867, 148.6, 9, 7.6, 0);
    D.dinding(p, 0, 2.7, '#a35a3f', { b: F.BATA });
    D.limas(p, 2.7, 2.1, F.GT, { pelana: true, sejajar: 0, lebih: 0.6, ujung: '#ddd8cb' });
    const f = F.sisi(p)[1];
    f(1.9, f.L - 1.9, 0, 2.7, '#ddd8cb', { maju: 0.05 });
    f(f.L / 2 - 1.1, f.L / 2 + 1.1, 0.1, 2.3, '#33383a', { maju: 0.07 });
    F.jendela(f, f.L / 2 - 0.8, f.L / 2 + 0.8, 3, 3.7, { bagi: 2, maju: 0.68 });
  }
  // lapangan basket berpagar kawat, papan EXIT, dan pot palem di tepinya
  {
    F.pagarkawat(
      [
        [-866, 74.6],
        [-850.4, 74.6],
        [-850.4, 95.2],
        [-863, 95.2],
      ],
      4.4,
      { jarak: 3.1, warna: '#7d9a92', kawat: '#8fb0a4', tapak: 0.2 },
    );
    const f = F.depan([-848.6, 97], [-846.7, 96.3]);
    F.papan(
      f,
      0,
      2,
      0.55,
      1.15,
      { teks: ['EXIT  ➜'], latar: '#1f7a4c', warna: '#eef0ec' },
      { warna: '#e2e4e0', titik: 110 },
    );
    for (const u of [0, 1.92]) f.kotak(u, u + 0.08, 0, 1.25, 0.1, '#e2e4e0');
    for (const [x, z] of [
      [-849.4, 93],
      [-849.3, 88.6],
      [-849.3, 83.6],
      [-853.6, 96.2],
    ])
      F.potpalem(x, z);
  }

  // ---------- lorong beratap genteng, gapura, dan kanopi di sepanjang jalan ----------
  await K.jeda();
  LORONG.forEach((p, i) => {
    if (i > 2) TUA.pakai(false);
    F.lorong(
      i === 3 ? [p[0], [-735, 214.3]] : i === 4 ? [[-735.1, 223.4], p[1]] : p,
      i > 1
        ? { warna: '#5d4035', kayu: '#33241f', jarak: i > 2 ? 3.9 : 3.4, ...(i > 2 ? { h: 2.15, naik: 1.27 } : {}) }
        : {},
    );
    if (i > 2) TUA.selesai();
  }); // yang di depan gedung H gentengnya sudah tua, atapnya tinggi dan teritisnya rendah
  F.portal(-840.3, 250.5, PI / 2, { lebar: 8.4 });
  F.lengkung(-716.2, 358.6, 0, { panjang: 11, dalam: 3.4, h: 3.7, n: 2, warna: '#6f6d69', umpak: false });
  F.lengkung(-710.6, 349, PI / 2, { panjang: 10, dalam: 3.6, h: 2.6, n: 3, warna: '#77746e' });
  if (!hp) {
    for (const x of [-707.6, -713.4]) A.meja(x, 349, 0, '#6d4a34');
    for (const [x, w] of [
      [-698.6, '#c98f86'],
      [-694, '#b9786f'],
      [-690.6, '#d6d0bb'],
    ])
      F.payung(x, 348.6, { warna: w, r: 1.3, kursi: false });
    for (const x of [-698.6, -691.6]) A.meja(x, 348.4, 0, '#5d4a3c');
  }
  {
    const p = D.sudut(-664.6, 347.6, 3, 3, 0);
    D.limas(p, 2.3, 0.9, '#b9b0a0', { b: 'seng', lebih: 0.5 });
    for (const [x, z] of p) D.balok([x, 0, z], [x, 2.3, z], 0.08, '#d7d8d4');
    for (const i of [1, 2, 3]) {
      const a = p[i],
        b = p[(i + 1) % 4];
      for (const y of [0.5, 1.1]) D.balok([a[0], y, a[1]], [b[0], y, b[1]], 0.05, '#d7d8d4');
    }
  }
  F.tenda(-782, 347.6, PI / 2, { n: 3, w: 4.4, dalam: 5.6 });
  D.plat(kot(-788.5, 344.6, -775.4, 350.8), 0.034, '#3f7fb5', { b: 'hias' });
  for (let i = 0; i <= 5; i++)
    D.plat(kot(-788.5 + i * 2.6, 344.6, -788.4 + i * 2.6, 350.8), 0.04, '#dcdcd6', { b: 'hias' });
  F.kerucut(-774.8, 351.6);
  F.kerucut(-789.2, 351.4);
  // peneduh merah tua: tempat motor di samping gedung E, dan tempat duduk di taman gedung F
  for (const [x, z, w, d] of [
    [-771.6, 349.2, 3, 3.6],
    [-826.4, 299, 4.2, 5.6],
  ]) {
    D.kotak(x, z, w, d, 2.35, 2.5, 0, '#4a2a27', { bawah: true });
    for (const e of [-1, 1])
      for (const a of [-1, 1])
        D.balok(
          [x + a * (w / 2 - 0.2), 0, z + e * (d / 2 - 0.2)],
          [x + a * (w / 2 - 0.2), 2.35, z + e * (d / 2 - 0.2)],
          0.1,
          '#7a2f2a',
        );
  }
  if (!hp) {
    for (const z of [297.4, 300.8]) A.meja(-826.4, z, PI / 2, '#8e3a34');
    const f = F.depan([-828.6, 296.4], [-828.6, 300]);
    F.papan(
      f,
      0,
      3.6,
      1.9,
      2.5,
      { teks: ['Fakultas Rekayasa Industri', 'Telkom University'], latar: '#e9e7e1', warna: '#a93a32' },
      { tebal: 0.04 },
    );
  }

  // ---------- papan, rambu, dan perabot jalan ----------
  await K.jeda();
  const aman = (x, z) => !diJalan(x, z, 0.3);
  F.penunjuk(
    -646.6,
    359.4,
    0.12,
    [['Masjid Syamsul Ulum'], ['Parkir Motor'], ['Pintu Keluar', '#1f7f63']],
    ['Fakultas Teknik Elektro', 'Fakultas Rekayasa Industri', 'Student Center'],
  );
  F.rambu(-648.4, 359.2, 0.1, 'lurus', { h: 2.4, s: 0.85 });
  F.cermin(-640.8, 360.4, 0.5);
  {
    const f = F.depan([-644.6, 368.8], [-641, 362.6]);
    F.papan(
      f,
      0.1,
      f.L - 0.1,
      1.7,
      4.6,
      (g, w, h) => {
        const l = g.createLinearGradient(0, 0, w, h);
        l.addColorStop(0, '#d8dfe4');
        l.addColorStop(0.35, '#1f6b42');
        l.addColorStop(1, '#2f7f49');
        g.fillStyle = l;
        g.fillRect(0, 0, w, h);
        g.fillStyle = '#f0f2ee';
        g.font = `800 ${(h * 0.15) | 0}px Arial`;
        ['TELKOM UNIVERSITY', 'KAMPUS SWASTA', 'TERBAIK'].forEach((s, i) =>
          g.fillText(s, w * 0.36, h * (0.34 + i * 0.18), w * 0.6),
        );
      },
      { warna: '#e2e3df' },
    );
    for (const u of [0.4, f.L / 2, f.L - 0.5]) f.kotak(u, u + 0.1, 0, 4.7, 0.1, '#dcddd8', { mulai: -0.1 });
  }
  {
    const f = F.depan([-782.6, 366.4], [-785.4, 366.8]);
    F.papan(f, 0, 2.5, 1.5, 2.7, { teks: ['LAPANGAN', 'PANAHAN'], latar: '#e6e5de', warna: '#3a3d40' });
    for (const u of [0.15, 2.25]) f.kotak(u, u + 0.08, 0, 1.5, 0.08, '#e0e1dc');
  }
  {
    const f = F.depan([-855.8, 147.6], [-855.8, 145.2]);
    F.papan(f, 0, 2, 1.6, 2.7, { teks: ['LAPANGAN', 'TENIS'], latar: '#2f7fb8', warna: ['#e9e6da', '#d9c24a'] });
    for (const u of [0.1, 1.8]) f.kotak(u, u + 0.08, 0, 1.6, 0.08, '#d0d1cc');
  }
  {
    const f = F.depan([-649.6, 141.6], [-649.6, 138.4]),
      g = F.depan([-649.8, 138.4], [-649.8, 141.6]);
    for (const q of [f, g]) {
      F.tulis(q, 0, 3.2, 0.3, 1.15, {
        teks: ['Gd. Deli', 'Fak. Teknik Elektro'],
        ukuran: [1.1, 0.75],
        rata: 'left',
        latar: '#e8e7e2',
        warna: ['#b5372b', '#33488a'],
      });
    }
    D.kotak(-649.7, 140, 0.2, 3.2, 0, 1.2, 0, '#e8e7e2');
    D.kotak(-649.7, 140, 0.22, 3.22, 1.02, 1.2, 0, F.MR);
  }
  if (aman(-847.6, 214)) F.rambu(-847.6, 193, 0, 'masuk');
  for (const [x, z, h, j] of [
    [-857, 168.4, 0, 'parkir'],
    [-839, 336, 1.2, 'larangparkir'],
    [-700, 361.4, 0, 'larangparkir'],
  ])
    if (aman(x, z)) F.rambu(x, z, h, j);
  F.bendera(-701.6, 232);
  for (const [x, z] of [[-698.6, 232.9]]) F.kerucut(x, z);
  F.jeruji(-847.4, 253, PI / 2, 52, 0.34, { y: 0.032, jarak: 0.11 });
  F.jeruji(-680, 350.6, 0, 3.4, 0.5);
  F.jeruji(-835, 299, PI / 2, 2.4, 0.5);
  F.jeruji(-637.2, 196.6, 0.1, 1.8, 1);
  for (const [x, z] of [
    [-649.8, 158],
    [-649.6, 170],
    [-650.8, 122],
    [-651.4, 108],
    [-651.8, 98],
    [-795, 88.4],
    [-790, 89.6],
    [-781, 91.4],
    [-771, 88],
    [-812, 92.6],
    [-832, 112],
    [-832.4, 133],
    [-832, 148],
    [-832, 160],
  ])
    if (aman(x, z)) F.bola(x, z, x > -660 ? 2.3 : 0.9);
  D.kotak(-650.4, 172.6, 0.5, 1, 0, 1.3, 0, F.MR);
  F.tong(-722.6, 80.2, '#7d868a');
  F.tong(-721.6, 80.3, '#7d868a');
  if (!hp) {
    F.menara(-716, 128, { h: 46, a: 5.5 });
    D.tabung(-742, 262, 0.22, 0, 46, '#b0a8a2', { n: 4, r1: 0.1, tutup: false });
  }
  // tembok panel di batas barat, pagar besi di antara jalan lingkar dan jalur motor, lampu di sepanjang jalan
  await K.jeda();
  D.pagar(
    [
      [-650, 61.5],
      [-706, 65.4],
      [-815, 71.6],
      [-849, 74],
    ],
    2.5,
    '#a9a69c',
    '#94918a',
  );
  D.pagar(
    [
      [-849, 74],
      [-868, 75.4],
      [-910, 78],
    ],
    2.5,
    '#a9a69c',
    '#94918a',
  );
  F.pagarkawat(
    [
      [-806.8, 77.7],
      [-778.5, 75.2],
      [-735.9, 72.9],
      [-703.3, 71.3],
      [-668.7, 69.5],
      [-658, 69.4],
    ],
    1.35,
    { jarak: 3.4, warna: '#5d5048', kawat: '#54483f', palang: [0.1, 0.96], t: 0.06 },
  );
  if (!hp)
    A.sepanjang(S, JALAN.lingkar[1], {
      jarak: 30,
      mulai: 14,
      geser: 1.1,
      hindar: (x, z) =>
        (x < -835 && z > 200 && z < 243) /* di depan Student Affairs tidak ada kotak panel (foto 75 sampai 80) */ ||
        [PARKIR, TOKO, PMOTOR].some(p => K.dalam(p, x, z)),
    });
  // rumah warga di selatan dan timurnya
  await K.jeda();
  const RM = K.rumah(67);
  for (const [x, z, w, d, r, h] of [
    [-858, 390.5, 16, 12, 0.08, 6.6],
    [-856.5, 366, 9, 8, -0.64, 3.6],
    [-846, 375.5, 9, 8.6, -0.64, 6.4],
    [-837, 384, 6, 5.6, -0.64, 3.4],
    [-836.6, 356.6, 11.6, 19, 0.75, 3.8],
    [-837, 415, 14, 22, 0.08, 6.2],
    [-799.2, 438.7, 7, 26, -0.76, 3.6],
    [-800.4, 419, 5.4, 18, -0.76, 3.4],
    [-786.3, 429.6, 10, 6.6, 0, 3.4],
    [-871.5, 371, 14, 15, 0.08, 6.4],
    [-885, 357, 9, 9, 0.3, 3.6],
    [-898, 349, 11, 8, 0.1, 6.2],
    [-900.5, 365.5, 11, 9, 0.1, 3.5],
    [-901, 376, 13, 6.4, 0.1, 6],
    [-886.5, 371.4, 8, 8.6, 0, 3.5],
    [-898, 393, 13, 7, 0.15, 3.6],
    [-884, 394.6, 8.6, 8.8, 0.13, 6.1],
    [-876, 408, 13, 12, 0.1, 3.6],
  ])
    RM.rumah({ x, z, w, d, h, r, tb: 1.8 });
  K.benih(2122326911); // angka acak sesudah bagian ini dibuat tetap, jadi mengubah gedung tidak menggeser mobil dan pohon
  await K.jeda();
  const G = F.pasang(await D.jadi());
  await K.jeda();
  G.add(K.jadiRumah(RM));
  return G;
}
