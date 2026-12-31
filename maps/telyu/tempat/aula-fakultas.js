// Gedung di sekitar Convention Hall: Fakultas Industri Kreatif, studio, dan blok Fakultas Ekonomi dan Bisnis. Dipanggil aula.js.
import { ds, dm, pt, petak, FIK, EKONOMI, ALAT, STUDIO, BAK, KOLAM, segi, utara } from './aula-denah.js';
import { pelengkap } from './pelengkap.js';
import { JALAN } from './kampus.js';
import { geserGaris } from '../perkakas/simpang.js';
import { atapLengkung } from '../perkakas/gedung.js';
import { fasad, undi } from '../perkakas/fasad.js';
const HADAP = Math.atan2(dm[1], dm[0]),
  PUTAR = Math.atan2(ds[1], ds[0]);

// warna kedua fakultas menurut foto: tembok krem, lis dan kolom abu kebiruan, merah menyala di pintu dan pilaster
const KR = '#ebe5d6',
  AB = '#878b96',
  MR = [0.42, 0.02, 0.012],
  PT = '#e6e6e1',
  TL = 3.8;

export async function gedung(K, T) {
  const D = K.daerah('kuliah'),
    { C, ringkas: hp } = K,
    F = fasad(T, D, K),
    L3 = F.L3,
    tegak = (p, y0, y1, t, w) => D.balok([p[0], y0, p[1]], [p[0], y1, p[1]], t, w);
  // lantai atas: ceruk jendela di antara tembok krem, lis abu di bawah, pagar atau kotak tanaman, lis merah di atasnya, dan AC
  const atas = (f, a, b, n, { lantai = 4, pagar = 'besi', wp = MR, isi = 0.58, tebal = 0.55, kepala = true } = {}) => {
    const w = (b - a) / n,
      l = (w * isi) / 2;
    for (let k = 0; k < n; k++) {
      const c = a + w * (k + 0.5);
      for (let j = 1; j < lantai; j++) {
        const y = j * TL + 0.4;
        F.jendela(f, c - l + 0.1, c + l - 0.1, y + 0.7, y + 2.65, {
          bagi: 4,
          baris: [3, 1],
          kusen: '#26292b',
          lebar: 0.1,
          sela: 0.08,
          kaca: '#262e32',
          tirai: 0.2,
        });
        f.kotak(c - l - 0.15, c + l + 0.15, y - 0.3, y + 0.12, tebal + 0.55, AB);
        if (pagar === 'besi') {
          const e = tebal + 0.5;
          if (hp) f(c - l, c + l, y + 0.2, y + 0.9, wp, { maju: e });
          else {
            for (const v of [0.35, 0.6, 0.92])
              D.balok(L3(f, c - l - 0.1, e, y + v), L3(f, c + l + 0.1, e, y + v), v > 0.9 ? 0.08 : 0.045, wp);
            for (let i = 0; i <= 4; i++)
              D.balok(L3(f, c - l + (l * i) / 2, e, y + 0.1), L3(f, c - l + (l * i) / 2, e, y + 0.92), 0.05, wp);
            if (undi(k, j, f.L) < 0.6) F.ac(f, c + l * (undi(j, k) < 0.5 ? -0.55 : 0.55), y + 0.16, { maju: 0.1 });
          }
        } else f.kotak(c - l, c + l, y + 0.12, y + 0.85, tebal + 0.3, '#96543f');
        if (kepala)
          f.kotak(c - l - 0.1, c + l + 0.1, y + 2.72, y + 2.88, tebal + 0.25, pagar === 'besi' ? '#b8422e' : KR);
      }
    }
    for (let k = 0; k <= n; k++) {
      const u = a + w * k,
        l1 = w / 2 - l - 0.05;
      f.kotak(Math.max(a, u - l1), Math.min(b, u + l1), TL + 0.4, lantai * TL + 0.3, tebal, KR);
    }
  };
  // pita jendela di bawah atap: dua baris kecil (kreatif) atau kaca tegak menerus (ekonomi)
  const pita = (f, a, b, y0, y1, dua) => {
    f.kotak(a, b, y0 - 0.45, y0 - 0.15, 0.7, '#b03a30');
    if (dua)
      for (const [v0, v1] of [
        [y0 + 0.3, y0 + 1.35],
        [y0 + 1.75, y1 - 0.3],
      ]) {
        const n = Math.round((b - a) / 3.1);
        for (let k = 0; k < n; k++) {
          const c = a + ((b - a) * (k + 0.5)) / n;
          F.jendela(f, c - 1.15, c + 1.15, v0, v1, { bagi: 3, kusen: '#26292b', lebar: 0.08, tirai: 0.15 });
        }
      }
    else
      F.dindingkaca(f, a + 0.8, b - 0.8, y0 + 0.1, y1 - 0.25, {
        kolom: Math.round((b - a) / 1.3),
        baris: 1,
        rangka: '#4a4f52',
        kaca: '#1c2225',
        tebal: 0.1,
        tonjol: 0.12,
      });
  };
  // lantai dasar gedung kreatif: lis abu lebar menaungi selasar, kolom abu di tepinya, pilaster merah melebar ke bawah, jendela besar bertirai
  const selasar = (f, a, b, n, { jendela = true, dalam = 1.9 } = {}) => {
    const w = (b - a) / n;
    f.kotak(a, b, 3.45, 4.25, dalam, AB);
    f.kotak(a, b, 4.25, 4.33, dalam + 0.1, '#6f737c');
    f(a, b, 0, 0.55, '#9a9ca2', { maju: 0.05 });
    for (let k = 0; k <= n; k++) {
      const u = Math.min(b - 0.3, Math.max(a + 0.3, a + w * k));
      D.balok(L3(f, u, dalam - 0.35, 0), L3(f, u, dalam - 0.35, 3.45), 0.52, AB);
      if (k === n) break;
      const r = u + 0.75,
        W = C(MR);
      D.bidang(
        'tembok',
        [L3(f, r, 0.75, 0), L3(f, r + 0.95, 0.75, 0), L3(f, r + 0.95, 0.3, 3.45), L3(f, r, 0.3, 3.45)],
        f.N,
        W,
      );
      for (const [q, s] of [
        [r, -1],
        [r + 0.95, 1],
      ])
        D.bidang(
          'tembok',
          [L3(f, q, 0, 0), L3(f, q, 0.75, 0), L3(f, q, 0.3, 3.45), L3(f, q, 0, 3.45)],
          [f.N[2] * s, 0, -f.N[0] * s],
          W,
        );
      if (jendela) {
        F.jendela(f, r + 1.3, a + w * (k + 1) - 0.5, 0.75, 2.75, {
          bagi: 6,
          baris: [3, 1],
          kusen: '#1f2224',
          lebar: 0.1,
          kaca: '#20282b',
          tirai: 0.75,
          kain: '#c4cfca',
        });
        if (undi(k, f.L) < 0.7) F.ac(f, r + 0.48, 0.3, { maju: 0.76 });
      }
    }
  };
  const badan = (p, H) => {
    D.dinding(p, 0, H, KR);
    D.dinding(D.geser(p, 0.04), 0, 0.5, '#9a9ca2');
  };

  // ---------- Fakultas Industri Kreatif: dua badan beratap lengkung, menara di tengah, dan ujung timur laut beratap datar ----------
  const H = 5 * TL + 0.6;
  for (const [k, n] of [
    [0, 7],
    [2, 5],
  ]) {
    await K.jeda();
    const p = FIK[k],
      S = F.sisi(p);
    badan(p, H);
    atapLengkung(D, K, p, H, k ? 2.6 : 2.2, { tepi: '#2c5490', warna: '#9a9d9d', tebal: 0.9 });
    S.forEach((f, i) => {
      if (i === 1 || (i === 3 && k)) return;
      const m = i === 3 ? 3 : n;
      if (i === 2) selasar(f, 0, f.L, m);
      else
        for (let q = 0; q < m; q++)
          F.jendela(f, (f.L * (q + 0.5)) / m - 1.5, (f.L * (q + 0.5)) / m + 1.5, 1.1, 2.9, {
            bagi: 4,
            baris: [3, 1],
            kusen: '#26292b',
            lebar: 0.1,
          });
      atas(f, 0, f.L, m, i === 2 ? {} : { pagar: 'kotak' });
      pita(f, 0.4, f.L - 0.4, 4 * TL + 0.75, H, true);
    });
  }
  await K.jeda();
  {
    const p = FIK[1],
      S = F.sisi(p),
      h = 23.6;
    badan(p, h);
    D.bibir(p, h, h + 0.6, 0.3, AB);
    D.plat(p, h, '#8f8f8b');
    for (const i of [0, 2]) {
      const f = S[i];
      F.dindingkaca(f, 1.2, f.L - 1.2, i ? 5.4 : 3, 18.6, {
        kolom: 6,
        baris: 9,
        rangka: '#e2e0d6',
        kaca: '#5b6b74',
        tebal: 0.09,
      });
      for (const u of [0.6, f.L / 2, f.L - 0.6]) f.kotak(u - 0.45, u + 0.45, 4, 19, 0.45, KR);
      f.kotak(0, f.L, 19, h + 0.3, 0.3, AB);
    }
  }
  await K.jeda();
  {
    const p = FIK[3],
      S = F.sisi(p),
      h = 5 * TL - 0.6;
    badan(p, h);
    D.dinding(D.geser(p, 0.7), h, h + 0.55, '#b5382c');
    D.plat(D.geser(p, 0.7), h, '#c9c2b2', { turun: true });
    D.plat(D.geser(p, 0.7), h + 0.55, '#77766f');
    if (!hp)
      for (let i = 0; i < 6; i++) D.kotak(...pt(89.4, 4 + i * 1.4), 0.5, 0.95, h + 0.55, h + 1.4, PUTAR, '#d9dad6');
    const kecil = (f, u, v, w = 0.8, t = 1.7) => {
      F.jendela(f, u - w / 2, u + w / 2, v, v + t, {
        bagi: w > 1.4 ? 3 : 1,
        baris: t > 1 ? [1, 1, 1] : [1],
        kusen: '#26292b',
        lebar: 0.09,
      });
      if (t > 1) f.kotak(u - w / 2 - 0.2, u + w / 2 + 0.2, v + t + 0.12, v + t + 0.24, 0.45, '#b03a30');
    };
    // muka ke parkiran: sepasang jendela kecil tiap lantai; ujungnya: balkon abu bertumpuk dan jendela mendatar
    {
      const f = S[2];
      selasar(f, 0, f.L, 2, { jendela: false });
      for (const u of [3, 4.9, 7.6]) kecil(f, u, 0.8, 1.1, 1.8);
      for (let j = 1; j < 5; j++) for (const u of [2.6, 4.2, 7.4]) kecil(f, u, j * TL + 1.1);
    }
    {
      const f = S[1],
        n = 4;
      selasar(f, 0, f.L, n, { jendela: false, dalam: 2.1 });
      f.kotak(7.5, 7.62, 0, 3.45, 0.16, MR);
      for (const u of [2.9, 5.6, 12.6, 17.2])
        F.jendela(f, u - 0.75, u + 0.75, 1.7, 2.5, { bagi: 2, kusen: '#26292b', lebar: 0.07 });
      F.pintu(f, 8.8, { lebar: 1.5, bingkai: '#2a2c2e', tinggi: 2.5 });
      F.ac(f, 15.2, 0.35);
      f.kotak(2.2, 2.42, 4.3, h, 0.14, '#b5382c');
      for (let j = 1; j < 5; j++) {
        const y = j * TL + 0.35;
        f.kotak(2.5, 9.6, y - 0.1, y + 1.15, 1.35, AB);
        f(2.9, 9.2, y + 1.15, y + 3.05, '#5c5a52', { maju: 0.04 });
        F.jendela(f, 5.4, 8.6, y + 1.15, y + 2.7, { bagi: 3, kusen: '#d9d5c8' });
        kecil(f, 12.4, y + 1.35, 2.2, 0.7);
        kecil(f, 16.4, y + 1.35, 2.2, 0.7);
      }
    }
    {
      const f = S[0];
      f(0, f.L, 0.5, 3.2, '#cfc8b4', { maju: 0.02 });
      for (let j = 0; j < 5; j++) for (const u of [2, 6.6]) kecil(f, u, j * TL + 1, 1.5, 1.6);
    }
  }
  // pintu utama: dinding merah di kedua sisi, undakan, dan kanopi beton berlubang kaca yang melintang di atas jalan keluar parkir
  await K.jeda();
  {
    const r = (s0, s1, m0, m1, y0, y1, w, o) =>
        D.kotak(...pt((s0 + s1) / 2, (m0 + m1) / 2), s1 - s0, m1 - m0, y0, y1, PUTAR, w, o),
      f = F.depan(pt(38.6, 24.2), pt(59, 24.2)),
      g = u => u - 38.6;
    for (const [a, b] of [
      [38.6, 43.6],
      [55, 59],
    ]) {
      r(a, b, 19.4, 24.2, 0, 5.9, MR);
      const h = F.sisi(petak(a, b, 19.4, 24.2));
      for (const q of h) {
        for (const y of [2.95, 4.5]) q(0, q.L, y - 0.015, y + 0.015, '#8f2411', { maju: 0.035 });
        q(q.L / 2 - 0.015, q.L / 2 + 0.015, 0, 5.9, '#8f2411', { maju: 0.035 });
      }
    }
    r(43.6, 55, 19.4, 21.6, 3.6, 5.2, '#cfcac0', { bawah: true });
    f(g(43.7), g(54.9), 0.3, 3.6, '#2a2320', { maju: -2.9 });
    F.dindingkaca(f, g(45.4), g(53.2), 0.35, 3.1, {
      kolom: 6,
      baris: 2,
      kaca: '#3a332c',
      rangka: '#1c1c1c',
      maju: -2.85,
      tonjol: 0,
    });
    for (let i = 0; i < 3; i++) r(44 - i * 0.15, 54.6 + i * 0.15, 20, 24.3 + i * 0.55, 0, 0.48 - i * 0.16, '#cfcdc4');
    for (let i = 0; i < 4; i++)
      for (let k = 0; k < 4; k++)
        D.plat(
          petak(43.7 + i * 2.55, 45.5 + i * 2.55 + (k % 2 ? 0.75 : 0), 25.4 + k * 2.5, 26.6 + k * 2.5),
          0.046,
          (i + k) & 1 ? '#2b2b2c' : '#4a4643',
          { b: 'granit' },
        );
    for (const s of [43.6, 54.4]) r(s - 0.55, s + 0.55, 21.2, 37.2, 4.35, 5.55, '#8c8c8a', { bawah: true });
    for (const [m, l] of [
      [23.4, 1],
      [36.7, 1.1],
    ])
      r(44, 54, m - l / 2, m + l / 2, 4.35, 5.55, '#8c8c8a', { bawah: true });
    r(43, 55, 22.7, 37.4, 5.55, 5.68, '#9a9a97');
    D.plat(petak(44, 54, 23.9, 36.2), 5.1, '#c3d0cf', { b: 'kaca', turun: true });
    for (let i = 1; i < 7; i++)
      r(44 + i * 1.43 - 0.1, 44 + i * 1.43 + 0.1, 23.9, 36.2, 4.75, 5.2, '#6d6f6e', { bawah: true });
    for (const s of [43.6, 54.4]) {
      const q = [
        [0.95, 0, 0.45],
        [0.72, 0.45, 4.4],
      ];
      for (const [l, y0, y1] of q) D.kotak(...pt(s, 36.9), l * 1.25, l, y0, y1, PUTAR, y0 ? '#807d79' : '#5d5c5a');
    }
    F.tulis(
      f,
      g(44.6),
      g(54),
      3.85,
      4.6,
      { teks: ['FAKULTAS INDUSTRI KREATIF'], warna: '#c23a20', tebal: 800 },
      { maju: -2.55 },
    );
    {
      const [a, b] = [pt(39.4, 25.6), pt(42.4, 25.6)],
        q = F.depan(a, b);
      q.kotak(0, q.L, 0.35, 1.3, 0.3, '#e4e2da', { mulai: -0.3 });
      q.kotak(0.3, q.L - 0.3, 0, 0.35, 0.2, '#4a4a48', { mulai: -0.25 });
      F.tulis(
        q,
        0.1,
        q.L - 0.1,
        0.45,
        1.2,
        { teks: ['Gd. Sebatik', 'Fak. Industri Kreatif'], warna: '#b5382c', ukuran: [1, 0.72] },
        { maju: 0.02, titik: 100 },
      );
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

  // ---------- Fakultas Ekonomi dan Bisnis ----------
  // lantai dasar: kolom abu, jendela gelap lebar, tritis abu di atasnya
  const dasarFeb = (f, a, b, n) => {
    f.kotak(a - 0.2, b + 0.2, 3.45, 3.95, 0.95, AB);
    F.kolom(f, F.petak(a, b, n), 0, 3.5, { lebar: 0.55, tonjol: 0.6, warna: AB });
    for (let q = 0; q < n; q++) {
      const c = a + ((b - a) * (q + 0.5)) / n;
      F.jendela(f, c - 1.75, c + 1.75, 0.85, 2.6, {
        bagi: 4,
        kusen: '#1f2224',
        lebar: 0.1,
        tirai: 0.1,
        kaca: '#171c1f',
      });
      f.kotak(c - 2, c + 2, 2.72, 2.88, 0.4, '#d2cdbf');
    }
  };
  await K.jeda();
  {
    const p = EKONOMI,
      h = 5 * TL + 1.6,
      S = F.sisi(p);
    badan(p, h);
    atapLengkung(D, K, p, h, 0, { tepi: '#2c5490', warna: '#d9dbd9', tebal: 1.3, miring: 1.2 });
    {
      const f = S[0];
      f.kotak(0, f.L, 3.5, 4, 0.9, AB);
      const n = 6,
        a = 0,
        b = f.L - 11;
      for (let q = 0; q < n; q++)
        F.jendela(f, (b * (q + 0.5)) / n - 1.5, (b * (q + 0.5)) / n + 1.5, 1.1, 2.9, {
          bagi: 4,
          baris: [3, 1],
          kusen: '#26292b',
          lebar: 0.1,
        });
      atas(f, a, b, n, { pagar: 'kotak' });
      pita(f, 0.2, b, 4 * TL + 1.4, h, false); // dua sirip kisi merah bata di dekat ujung
      for (const u of [b + 2, b + 6.3]) {
        f.kotak(u, u + 2.2, 0, 4 * TL + 1.2, 0.35, '#8e3d2c');
        if (!hp)
          for (let y = 0.5; y < 4 * TL + 1; y += 0.42)
            f.kotak(u - 0.06, u + 2.26, y, y + 0.2, 0.16, '#b04a35', { mulai: 0.35 });
      }
    }
    dasarFeb(S[2], 1.8, 16.6, 3);
    atas(S[2], 1.8, 16.6, 3, { isi: 0.62, wp: '#b5472f', kepala: false });
    pita(S[2], 1.8, 16.6, 4 * TL + 1.4, h, false);
    {
      const f = S[1];
      for (let j = 0; j < 5; j++)
        for (const e of [0.25, 0.5, 0.75])
          F.jendela(f, f.L * e - 1.2, f.L * e + 1.2, j * TL + 1.2, j * TL + 2.9, { bagi: 3, kusen: '#26292b' });
    }
    // ujung barat daya: krem polos, balkon beton abu bertumpuk dengan jendela di belakangnya, huruf D biru
    {
      const f = S[3],
        c = 8.2;
      f(0, f.L, 0, 0.6, AB, { maju: 0.06 });
      for (let j = 1; j < 6; j++) {
        const y = j * TL - 0.3;
        f.kotak(c - 3, c + 3, y, y + 1.3, 1.5, '#9b9b9a');
        f.kotak(c - 2.8, c + 2.8, y - 0.16, y, 1.1, '#8a817c');
        if (y + 2.9 < h) F.jendela(f, c - 1.1, c + 1.1, y + 1.4, y + 2.8, { bagi: 3, kusen: '#26292b', lebar: 0.1 });
      }
      F.jendela(f, c - 1.2, c + 1.2, 0.9, 2.6, { bagi: 3, kusen: '#26292b' });
      F.tulis(f, 1.6, 3.2, h - 3.4, h - 1.4, { teks: ['D'], warna: '#41608f' }, { titik: 40 });
      f.kotak(f.L - 1.5, f.L - 0.9, 0, h, 0.12, '#cfd3d8');
    }
  }
  // sudut dalam bertembok kaca gelap, lalu kotak pintu merah berbingkai pelat abu
  await K.jeda();
  {
    const A = [-201.4, 362.7],
      u = [-0.587, 0.81],
      q = (t, e = 0) => [A[0] + u[0] * t - u[1] * e, A[1] + u[1] * t + u[0] * e],
      h = 5 * TL + 1.2,
      kaca = [q(-2), q(7.2), q(7.2, -7), q(-2, -7)];
    D.dinding(kaca, 0, h, '#5d6468');
    D.plat(kaca, h, '#8f8f8b');
    D.dinding(D.geser(kaca, 0.6), h, h + 1.2, '#2c5490');
    D.plat(D.geser(kaca, 0.6), h + 1.2, '#9a9d9d');
    const f = F.depan(q(0), q(7.2));
    F.dindingkaca(f, 0.5, 7, 0.3, h - 0.4, { kolom: 5, baris: 10, rangka: '#3c4448', kaca: '#1d2529', tebal: 0.07 });
    f.kotak(0, 0.5, 0, h, 0.5, AB);
    f.kotak(6.8, 7.2, 0, h, 0.4, AB);
    // pintu: kotak abu menganga berbingkai merah, dindingnya merah bersirip di atas kanopi beton
    const x = 7.4,
      w = 10.9,
      P = [q(x, 0.5), q(x + w, 0.5), q(x + w, -4), q(x, -4)],
      g = F.depan(q(x, 0.5), q(x + w, 0.5)),
      S = '#9a9fa4',
      G = 2.4;
    D.gedung(P, 0, 7.7, '#8d9197', { atap: '#8f9498' });
    g.kotak(0, 0.55, 0, 7.7, G, S);
    g.kotak(w - 0.55, w, 0, 7.7, G, S);
    g.kotak(0, w, 7, 7.7, G, S);
    for (const [a, b, c, e] of [
      [0, 0.16, 0, 7.7],
      [w - 0.16, w, 0, 7.7],
      [0, w, 7.54, 7.7],
    ])
      g(a, b, c, e, MR, { maju: G + 0.02 });
    D.bidang(
      'tembok',
      [L3(g, 0.55, G, 7), L3(g, w - 0.55, G, 7), L3(g, w - 0.55, 0.1, 6.1), L3(g, 0.55, 0.1, 6.1)],
      [g.N[0], -1.5, g.N[2]],
      C(S, 0.8),
    );
    g(0.55, w - 0.55, 0, 3.2, MR, { maju: 0.05 });
    F.bilah(g, 0.55, w - 0.55, 3.6, 6.2, { jarak: 0.24, warna: MR, dasar: [0.2, 0.016, 0.008] });
    g.kotak(0.9, w - 0.2, 3.1, 3.65, G + 0.7, '#a9adb0');
    F.pintu(g, w / 2, { lebar: 3.4, tinggi: 2.6, bingkai: '#241d1b', maju: 0.07 });
    for (let k = 0; k < 3; k++) g.kotak(2 - k * 0.1, w - 2 + k * 0.1, 0, 0.45 - k * 0.15, G - 0.2 + k * 0.4, '#cfcdc4');
    for (const u of [1.75, w - 2.05]) {
      g.kotak(u, u + 0.3, 0, 1.05, G - 0.1, '#e4e2da');
      g.kotak(u, u + 0.3, 0, 0.6, G + 0.7, '#e4e2da');
    }
    F.tulis(
      g,
      2.6,
      w - 1,
      3.5,
      4.15,
      { teks: ['FAKULTAS EKONOMI & BISNIS'], warna: '#3f8fa6', tebal: 800 },
      { maju: G + 0.74 },
    );
  }
  // blok C: badan tinggi beratap biru melengkung naik ke selatan, pita kaca di puncaknya, lalu badan rendah beratap datar sampai menyambung FKS
  await K.jeda();
  {
    const H = 5 * TL + 1.4,
      p = petak(141.5, 160, 28.6, 58),
      r = [
        [141.5, 58],
        [141.5, 64],
        [174.3, 64],
        [174.3, 30.8],
        [160, 30.8],
        [160, 58],
      ].map(q => pt(...q)),
      h = 5 * TL - 0.4,
      f = F.depan(pt(141.5, 28.6), pt(141.5, 58)),
      g = F.depan(pt(141.5, 58), pt(141.5, 64));
    badan(p, H);
    badan(r, h);
    D.plat(r, h, '#8f8f8b');
    D.bibir(r, h, h + 0.5, 0.3, '#a8403a');
    atapLengkung(D, K, [pt(141.5, 28.6), pt(141.5, 58), pt(160, 58), pt(160, 28.6)], H, 0.5, {
      tepi: '#2c5490',
      warna: '#9a9d9d',
      tebal: 1.1,
      miring: 2.2,
    });
    dasarFeb(f, 11, f.L - 0.3, 4);
    atas(f, 0.2, 24.6, 5, { isi: 0.64, wp: '#b5472f', kepala: false });
    f.kotak(24.6, f.L, 3.45, 3.95, 0.95, AB);
    pita(f, 0.2, 24, 4 * TL + 0.9, H, false);
    f.kotak(24, f.L, 4 * TL + 0.45, 4 * TL + 0.75, 0.7, '#b03a30');
    F.tulis(f, 25.6, 27.2, 4 * TL + 2, 4 * TL + 3.9, { teks: ['C'], warna: '#5d6470' }, { titik: 40 });
    g.kotak(0, g.L, 3.45, 3.95, 0.95, AB);
    g.kotak(g.L - 0.5, g.L, 0, 3.5, 0.6, AB);
    for (let j = 0; j < 5; j++)
      for (const u of j ? [0.9, 2.4, 4.6] : [1.2, 2.8, 4.4]) {
        F.jendela(g, u - 0.45, u + 0.45, j * TL + 0.95, j * TL + 2.85, {
          bagi: 1,
          baris: [1, 1, 1],
          kusen: '#26292b',
          lebar: 0.09,
        });
        if (j) g.kotak(u - 0.6, u + 0.6, j * TL + 2.95, j * TL + 3.07, 0.4, '#a8403a');
      }
    // muka belakang ke jalan timur, dan sekretariat satu lantai yang menempel di kakinya
    const e = F.depan(pt(174.3, 64), pt(174.3, 30.8));
    for (let j = 0; j < 5; j++)
      for (let k = 0; k < 7; k++) {
        const c = (e.L * (k + 0.5)) / 7;
        F.jendela(e, c - 1.4, c + 1.4, j * TL + 1.1, j * TL + 2.8, { bagi: 3, kusen: '#26292b' });
      }
    D.gedung(petak(174.3, 177.4, 32, 63), 0, 3.2, '#d9d2bf', { atap: '#8d6a58' });
  }

  // ---------- bangunan utilitas di pojok jalan, tandon, dan rantai kanopi lengkung ke blok D ----------
  await K.jeda();
  {
    const h = 4.15;
    D.dinding(ALAT, 0, h, '#e4dabe');
    D.plat(ALAT, h, '#a59d8d');
    F.sisi(ALAT).forEach((f, i) => {
      const n = Math.max(1, Math.round(f.L / 6));
      for (const u of F.petak(0.3, f.L - 0.3, n)) f.kotak(u - 0.3, u + 0.3, 0, h + 0.12, 0.14, '#c23a22');
      f(0, f.L, 0, 0.25, '#6b675e');
      if (!hp)
        for (let k = 0; k < 6; k++) {
          const u = f.L * undi(k, i, 4);
          f(u, u + 0.1 + 0.15 * undi(i, k), h - 1 - 1.4 * undi(k, i), h, '#8d8370', { maju: 0.035 });
        }
    });
    const atap = petak(115.8, 122, -2.4, 5.2);
    D.dinding(D.geser(atap, 0.5), h + 0.5, h + 1.3, '#a83a30');
    D.plat(D.geser(atap, 0.5), h + 1.3, '#94433a');
    D.dinding(atap, h, h + 0.6, '#d9cfb4');
    if (!hp)
      for (const m of [6.8, 8.4]) {
        const [x, z] = pt(113.2, m);
        D.tabung(x, z, 0.55, 0.3, 1.7, '#a89a63', { n: 12 });
        D.tabung(x, z, 0.55, 1.7, 2, '#a89a63', { n: 12, r1: 0.25 });
        D.tabung(x, z, 0.07, 2, 2.4, '#9a9da0', { n: 6 });
        D.balok(
          [x, 0.9, z],
          [...pt(114, m)].flatMap((v, i) => (i ? [0.9, v] : [v])),
          0.08,
          '#9a9da0',
        );
      }
    for (const [s, l, h1] of [
      [105.7, 12.4, 4.05],
      [115.6, 6.6, 2.95],
      [121.3, 5, 2.75],
    ]) {
      const [x, z] = pt(s, 12.6);
      F.lengkung(x, z, HADAP, {
        panjang: l,
        dalam: 3.2,
        h: h1,
        naik: 0.5,
        n: l > 9 ? 2 : 3,
        warna: '#8f918d',
        rangka: '#2c3247',
      });
    }
  }
  // pagar taman putih berpilar di utara blok D, melengkung di pojok jalan
  await K.jeda();
  {
    const W = '#d3d3cc',
      garis = [pt(125.4, -6.4), pt(148, -8.6), pt(165.4, -9.6)];
    for (let i = 0; i < 2; i++) {
      const a = garis[i],
        b = garis[i + 1],
        f = F.depan(b, a),
        n = Math.round(f.L / 5);
      D.dinding([a, b], -0.2, 0.62, W, { tutup: false, sisi: 1 });
      D.dinding([a, b], -0.2, 0.62, W, { tutup: false, sisi: -1 });
      f.kotak(0, f.L, 0.58, 0.7, 0.12, '#b9b9b2', { mulai: -0.06 });
      for (let k = 0; k <= n; k++) {
        const [x, z] = f.titik((f.L * k) / n),
          r = Math.atan2(b[1] - a[1], b[0] - a[0]);
        D.kotak(x, z, 1.5, 0.34, -0.2, 1.75, r, W);
        D.kotak(x, z, 0.8, 0.37, 1.15, 1.5, r, '#8b8b85');
      }
      for (const y of [0.95, 1.25, 1.55]) D.balok([a[0], y, a[1]], [b[0], y, b[1]], 0.035, '#26282a');
      if (!hp) for (let u = 0.6; u < f.L; u += 0.6) tegak(f.titik(u), 0.7, 1.55, 0.025, '#26282a');
    }
    const L = [pt(165.4, -9.6), pt(168.6, -9.4), pt(171.3, -8), pt(173, -5.6), pt(173.6, -2.6)];
    for (let i = 0; i < 4; i++)
      for (const s of [-1, 1]) D.dinding([L[i], L[i + 1]], -0.2, 1.65, W, { tutup: false, sisi: s });
    for (let i = 0; i < 4; i++) {
      const f = F.depan(L[i + 1], L[i]);
      f.kotak(0, f.L, 1.6, 1.75, 0.26, '#c4c4bd', { mulai: -0.13 });
      for (const u of [0.33, 0.67]) {
        f(f.L * u - 0.14, f.L * u + 0.14, 0.75, 1.4, '#3a3d3c');
      }
    }
  }
  // tembok panel beton kampus di timur jalan, dan selokan batu kali di sisi segitiga pohon
  await K.jeda();
  {
    const g = geserGaris(JALAN.timur[0], -7.2);
    g[0] = [-103, 291.5];
    g.push(...geserGaris([...JALAN.belakang[0]].reverse(), -5.6).slice(1, 3));
    D.pagar(g, 2.55, '#a9a499', '#969186', { jarak: 2.6, t: 0.1 });
    if (!hp)
      for (let i = 0; i < g.length - 1; i++)
        for (const y of [0.52, 1.03, 1.54, 2.05])
          for (const s of [0, 1]) {
            const f = D.muka(g[i], g[i + 1], 0, s ? 1 : -1);
            f(0, f.L, y, y + 0.03, '#6f6a60', { maju: 0.06 });
            if (y === 1.03) D.balok(L3(f, 0, 0.16, 1.42), L3(f, f.L, 0.16, 1.42), 0.05, '#c9c7bf');
          }
    const selokan = (q, e) => {
      const a = geserGaris(q, e),
        b = geserGaris(q, e + 0.95);
      for (let i = 0; i < a.length - 1; i++) {
        D.bidang(
          'tembok',
          [
            [a[i][0], 0.045, a[i][1]],
            [a[i + 1][0], 0.045, a[i + 1][1]],
            [b[i + 1][0], 0.045, b[i + 1][1]],
            [b[i][0], 0.045, b[i][1]],
          ],
          [0, 1, 0],
          C('#23241f'),
        );
        const r = (p, y1, t, w) => {
          const [A, B] = [p[i], p[i + 1]];
          D.kotak(
            (A[0] + B[0]) / 2,
            (A[1] + B[1]) / 2,
            Math.hypot(B[0] - A[0], B[1] - A[1]) + 0.1,
            t,
            -0.1,
            y1,
            Math.atan2(B[1] - A[1], B[0] - A[0]),
            w,
          );
        };
        r(a, 0.13, 0.3, '#a39d8d');
        r(b, 0.5, 0.34, '#5c5a53');
        {
          const [A, B] = [b[i], b[i + 1]];
          D.kotak(
            (A[0] + B[0]) / 2,
            (A[1] + B[1]) / 2,
            Math.hypot(B[0] - A[0], B[1] - A[1]) + 0.1,
            0.42,
            0.5,
            0.58,
            Math.atan2(B[1] - A[1], B[0] - A[0]),
            '#8a8476',
          );
        }
        if (!hp) {
          const f = D.muka(b[i], b[i + 1], 0, 1),
            f2 = D.muka(b[i], b[i + 1], 0, -1);
          for (const h of [f, f2])
            for (let u = 0.2; u < f.L; u += 0.55)
              for (const y of [0.06, 0.27]) {
                const l = 0.32 + 0.16 * undi(u, y, i);
                h(u, u + l, y, y + 0.17, ['#716e65', '#4b4944', '#7f7a6d'][Math.floor(undi(u, i, y) * 3)], {
                  maju: 0.18,
                });
              }
        }
      }
    };
    selokan(geserGaris(JALAN.sambung[0], 3.5).slice(6, 9), 0);
    selokan([segi[0].map((v, i) => v + [-6, 5][i]), ...segi.slice(1, 4)], 0);
    selokan(utara.slice(2, 6), 0);
  }
  await K.jeda();
  {
    const T0 = []; // bak taman tengah: tembok putih rendah, kolam batu, bola lampu, tong, meja kursi
    for (const p of BAK) D.bibir(p, 0, 0.5, 0.2, PT);
    D.dinding(KOLAM, 0, 0.5, PT);
    D.plat(KOLAM, 0.5, '#59625d', { b: 'granit' });
    D.bibir(KOLAM, 0.4, 0.53, 0.14, PT);
    if (!hp)
      for (const [s, m] of [
        [43, 37.2],
        [46.4, 45.6],
        [55, 41.6],
        [66.5, 44.1],
        [75.4, 44.4],
        [32.2, 44.3],
      ])
        F.bola(...pt(s, m));
    for (const [s, m, w] of [
      [46.2, 43.6, '#b8322b'],
      [54.6, 43, '#b8322b'],
      [46.6, 49.2, '#2f62a8'],
      [66.4, 49.4, '#2f62a8'],
    ])
      F.tong(...pt(s, m), w);
    if (!hp) {
      F.payung(...pt(50.5, 40.6), { r: 1.4 });
      for (const s of [64, 71]) F.bola(...pt(s, 25.8));
      for (const s of [24, 33, 82, 92]) F.bola(...pt(s, 25.8));
    }
    // naungan motor di ujung barat daya parkiran
    F.kanopimotor(pt(16.2, 50.6), pt(16.2, 26.4), {
      dalam: 3.2,
      h: 2.35,
      naik: 0.3,
      tiang: '#55585a',
      atap: '#4a4643',
    });
    F.pagarpipa([pt(23.6, 61.6), pt(38, 62.4), pt(57, 62.6)], { h: 0.85, warna: '#cfd0cb' });
  }
  // papan dan rambu
  await K.jeda();
  {
    const larang = {
        teks: ['DILARANG', 'MEROKOK, VAPE, ANJING,', 'DAN MENGOTORI KAMPUS'],
        latar: '#c23a30',
        warna: '#f0ece4',
        ukuran: [1.1, 0.55, 0.55],
      },
      papan = (x, z, h, w, v0, v1, isi, tiang = '#d9dad6') => {
        const e = [-Math.sin(h), Math.cos(h)],
          f = F.depan([x - (e[0] * -w) / 2, z - (e[1] * -w) / 2], [x + (e[0] * -w) / 2, z + (e[1] * -w) / 2]);
        for (const u of [0.15, w - 0.15]) tegak(f.titik(u, -0.06), 0, v1, 0.08, tiang);
        F.papan(f, 0, w, v0, v1, isi, { mulai: -0.04, tebal: 0.08 });
      };
    papan(-197.2, 316.6, -0.35, 2, 1.5, 2.9, larang);
    papan(...pt(40.6, 62), HADAP + Math.PI, 2.2, 1.5, 2.7, larang);
    papan(...pt(31, 62.4), HADAP + Math.PI, 2.2, 1.7, 2.6, {
      teks: ['AREA PARKIR KHUSUS', 'DOSEN DAN KARYAWAN'],
      latar: '#e4e4de',
      warna: '#2b2d2f',
    });
    papan(-159.4, 264.6, 1, 1.9, 1.4, 4.4, { teks: [''], latar: '#e2e2dd' }, '#2b2d2f');
    F.rambu(...pt(123.8, -6.3), Math.atan2(-dm[1], -dm[0]), 'larangparkir');
    F.rambu(...pt(117.4, -6.4), Math.atan2(-dm[1], -dm[0]), 'larangparkir');
    F.rambu(...pt(72, 25.9), HADAP, 'parkir', { s: 0.5 });
    F.cermin(...pt(98.9, 24.6), 0.9);
    F.tong(-159.6, 262.6);
    F.tong(-191.6, 310.4);
    D.tabung(-198.6, 316.4, 0.17, 0, 1.15, '#b8402b', { n: 8 });
    // totem merah Bandung Techno Park, papan putih berangka merah, dan papan penunjuk di mulut jalannya
    {
      const x = -147.6,
        z = 256.6,
        r = 2.55,
        q = D.sudut(x, z, 1.5, 0.34, r);
      D.dinding(q, 0, 2.3, MR);
      const f = F.depan(q[3], q[2]),
        g = F.depan(q[1], q[0]);
      for (const h of [f, g]) {
        D.bidang(
          'tembok',
          [L3(h, 0, 0, 2.3), L3(h, h.L, 0, 2.3), L3(h, h.L, 0, h === f ? 3 : 2.5), L3(h, 0, 0, h === f ? 2.5 : 3)],
          h.N,
          C('#d9dad6'),
        );
        F.tulis(
          h,
          0.1,
          h.L - 0.1,
          1.6,
          2.2,
          { teks: ['Bandung', 'Techno Park'], warna: '#f0ece4', rata: 'left' },
          { maju: 0.03, titik: 110 },
        );
      }
    }
    {
      const [x, z] = [-163.4, 245.2],
        h = Math.atan2(0.59, -0.8),
        e = [-Math.sin(h), Math.cos(h)],
        f = F.depan([x + e[0] * 1.9, z + e[1] * 1.9], [x - e[0] * 1.9, z - e[1] * 1.9]);
      for (const u of [0, 3.8]) tegak(f.titik(u), 0, 3.5, 0.14, '#c8412c');
      f.kotak(0, 3.8, 3.38, 3.52, 0.1, '#c8412c', { mulai: -0.05 });
      f.kotak(0.1, 3.7, 0.95, 3.36, 0.08, '#e2e4e1', { mulai: -0.04 });
      for (let i = 1; i < 5; i++) f(0.1 + i * 0.72, 0.12 + i * 0.72, 0.95, 3.36, '#5c6062', { maju: 0.05 });
      for (let i = 1; i < 4; i++) f(0.1, 3.7, 0.95 + i * 0.6, 0.97 + i * 0.6, '#5c6062', { maju: 0.05 });
      F.penunjuk(
        -160.4,
        248.6,
        h,
        [['Convention Hall'], ['Fakultas Industri Kreatif'], ['Danau Galau', '#2f8f88']],
        [['Bandung Techno Park'], ['Gerbang Utama', '#2f8f88']],
        { h: 2.8, lebar: 1.1, tinggi: 0.32 },
      );
    }
  }
  // bangku pipa putih dan lampu pendek di trotoar utara Convention Hall
  if (!hp) {
    const g = geserGaris(JALAN.sambung[0], 5.4);
    for (let i = 0; i < 4; i++) {
      const f = D.muka(g[i], g[i + 1], 0, -1);
      for (const [u, w] of [[1.2, 1.7]]) {
        for (const e of [0, w]) for (const m of [-0.18, 0.18]) tegak(f.titik(u + e, m), 0, 0.5, 0.05, PT);
        for (const m of [-0.18, 0, 0.18]) D.balok(L3(f, u, m, 0.5), L3(f, u + w, m, 0.5), 0.05, PT);
        const [x, z] = f.titik(u + w + 0.8);
        tegak([x, z], 0, 2.1, 0.07, '#c9cbc8');
        D.kotak(x, z, 0.2, 0.2, 2.1, 2.5, 0, '#e6e6de');
      }
    }
  }
  await pelengkap(D, K, 'aula');
  return F.pasang(await D.jadi());
}
