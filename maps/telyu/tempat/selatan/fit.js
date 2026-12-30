// Badan gedung FIT: pita kaca, panel kelabu, garis merah, dan lis hijau. Dipakai gedung.js: await badanFit({ D, K, ... })
import { FIT } from './denah.js';

export async function badanFit({ ABU, D, H, HIJAU, K, TL }) {
  // FIT: pita kaca menerus di antara panel kelabu, garis merah, lis hijau di atap
  await K.jeda();
  D.dinding(K.ringkas ? FIT : D.geser(FIT, -0.4), 0, H, ABU);
  D.plat(FIT, H, '#8a8d8d');
  if (K.ringkas)
    for (let i = 0; i < FIT.length; i++) {
      const f = D.mukaKe(FIT, i),
        L = f.L,
        lengkung = i < 5 || i > 10,
        polos = i === 9 || i === 8;
      for (let j = 0; j < 5; j++) {
        if (polos && j < 4) continue;
        f(lengkung ? 0 : 0.8, lengkung ? L : L - 0.8, j * TL + 1, j * TL + 2.9, '#1f262b', { b: 'kaca' });
        if (lengkung && j > 1)
          f(0, L * (0.45 + (0.4 * ((i * 7 + j * 3) % 5)) / 5), j * TL + 1.05, j * TL + 2.85, '#2f6f98', { maju: 0.12 });
        if (j) {
          f.kotak(0, L, j * TL + 0.72, j * TL + 0.98, 0.3, '#98262e');
          f.kotak(0, L, j * TL + 2.9, j * TL + 3.02, 0.16, '#5d6266');
        }
        f(lengkung ? 0 : 0.8, lengkung ? L : L - 0.8, j * TL + 1.9, j * TL + 1.96, '#6d7478', { maju: 0.14 });
        for (let u = 1.6; u < L - 0.5; u += 1.6)
          f(u - 0.04, u + 0.04, j * TL + 1, j * TL + 2.9, '#8e9599', { maju: 0.06 });
      }
      for (let u = 0; u < L; u += 2.4) f(u, u + 0.05, 0, H, '#5f6569', { maju: 0.035 });
      for (let y = TL; y < H + 0.1; y += polos ? 1.95 : TL) f(0, L, y - 0.03, y + 0.03, '#62686c', { maju: 0.034 });
      f.kotak(-0.03, L + 0.03, H, H + 1.3, 0.14, (i > 6 && i < 11) || i === 5 ? HIJAU : '#8f9497', { mulai: -0.12 });
    }
  // rekaman 18 Agustus: pita beton menonjol di atas kaca yang mundur, lembar kaca satu-satu (sebagian berlapis film
  // biru), rel merah, lantai atas terbuka beratap seng karatan
  else
    for (let i = 0; i < FIT.length; i++) {
      await K.jeda();
      const f = D.mukaKe(FIT, i),
        L = f.L,
        lengkung = i < 5 || i > 10,
        polos = i === 9 || i === 8,
        h1 = (...q) => {
          const v = Math.sin(q.reduce((t, a, k) => t + a * (12.99 + 47.1 * k), i * 7.7 + 1)) * 43758.5;
          return v - Math.floor(v);
        },
        D0 = 0.34,
        DK = -0.32,
        BT = j => [0.172, 0.181, 0.196].map(v => v * (0.95 + 0.1 * h1(j, 3))),
        // di sudut luar, bidang yang menonjol dipanjangkan sampai bertemu bidang sebelahnya; tanpa itu rel dan pita putus di udara
        P0 = f.titik(0),
        P1 = f.titik(1),
        sudut = (k, s) => {
          const N = D.mukaKe(FIT, (k + FIT.length) % FIT.length).N,
            q = s * ((P1[0] - P0[0]) * N[0] + (P1[1] - P0[1]) * N[2]);
          return Math.min(1, Math.max(0, q / (1 + f.N[0] * N[0] + f.N[2] * N[2])));
        },
        kA = sudut(i - 1, -1),
        kB = sudut(i + 1, 1),
        uA = -(D0 - 0.006) * kA,
        uB = L + (D0 - 0.006) * kB;
      for (let j = 0; j < 5; j++) {
        const y = j * TL,
          a = lengkung ? 0 : 0.8,
          b = lengkung ? L : L - 0.8;
        if (polos && j < 4) continue;
        const n = Math.max(2, Math.round((b - a) / 0.82)),
          w = (b - a) / n;
        let film = h1(j, 1) < 0.5;
        for (let k = 0; k < n; k++) {
          if (h1(j, k, 2) < 0.1) film = !film;
          const biru = (film && lengkung && j > 0 && j < 4) || (film && !lengkung && j === 2),
            h = h1(j, k, 5),
            c = biru
              ? [0.012 + 0.014 * h, 0.048 + 0.04 * h, 0.09 + 0.055 * h]
              : h < 0.05
                ? [0.045, 0.044, 0.04]
                : h < 0.14
                  ? [0.028, 0.031, 0.032]
                  : [0.01 + 0.012 * h, 0.014 + 0.012 * h, 0.017 + 0.014 * h];
          f(a + k * w, a + (k + 1) * w, y + 1, y + 2.9, c, { b: 'kacarata', maju: DK + 0.02 * h1(k, j, 8) });
          if (!biru && h1(k, j, 9) < 0.11)
            f(
              a + k * w + 0.05,
              a + (k + 1) * w - 0.05,
              y + 2.9 - 0.4 - 1.4 * h1(j, k, 12),
              y + 2.86,
              [0.105, 0.102, 0.092].map(v => v * (0.4 + 0.8 * h)),
              { b: 'tembok', maju: DK + 0.04 },
            );
          f.kotak(a + k * w - 0.022, a + k * w + 0.022, y + 1, y + 2.9, 0.13, '#33383b', { mulai: DK });
          if (h1(k, j, 14) < 0.03) {
            const [p, q, r2, s2] = [
                f.titik(a + k * w + 0.03, DK + 0.1),
                f.titik(a + (k + 1) * w - 0.03, DK + 0.1),
                f.titik(a + (k + 1) * w - 0.03, 0.42),
                f.titik(a + k * w + 0.03, 0.42),
              ],
              P = [
                [p[0], y + 2.86, p[1]],
                [q[0], y + 2.86, q[1]],
                [r2[0], y + 2.32, r2[1]],
                [s2[0], y + 2.32, s2[1]],
              ];
            D.bidang('kacarata', P, [f.N[0], 0.8, f.N[2]], [0.05, 0.075, 0.09]);
            D.bidang('tembok', P, [-f.N[0], -0.8, -f.N[2]], [0.03, 0.035, 0.04]);
          } // daun atas terbuka
        }
        f.kotak(a, b, y + 2.22, y + 2.27, 0.12, '#33383b', { mulai: DK });
        f(a, b, y + 2.6, y + 2.9, [0.006, 0.007, 0.008], { maju: DK + 0.05 });
        f.kotak(a, b, y + 1, y + 1.07, 0.09, '#4b5053', { mulai: DK });
        if (j) {
          f.kotak(uA - 0.11 * kA, uB + 0.11 * kB, y + 1.24, y + 1.46, 0.13, [0.36, 0.036, 0.062], { mulai: D0 - 0.02 });
          for (let u = 0.6; u < L; u += 2.4)
            f.kotak(u, u + 0.05, y + 0.95, y + 1.3, 0.05, [0.24, 0.04, 0.045], { mulai: D0 });
        }
      }
      // pita beton di antara lantai, dengan sambungan panel dan bekas rembesan
      if (polos) {
        f(uA, uB, 0, 4 * TL + 1, BT(0), { b: 'tembok', maju: D0 });
        for (const u of [uA, uB]) f.kotak(Math.max(uA, u - 0.02), Math.min(uB, u + 0.02), 0, 4 * TL + 1, D0, BT(0));
        f.kotak(uA, uB, 4 * TL + 0.98, 4 * TL + 1.04, 0.04, BT(1), { mulai: D0 });
        f.kotak(uA, uB, H - 1, H, D0 + 0.42, BT(2), { mulai: -0.42 });
        for (const [a, b] of [
          [0, 0.8],
          [L - 0.8, L],
        ])
          f(a, b, 4 * TL + 1, H - 1, ABU, { b: 'tembok', maju: 0 });
      } else {
        for (let j = 0; j <= 5; j++)
          f.kotak(uA, uB, j ? j * TL - 1 : 0, j < 5 ? j * TL + 1 : H, D0 + 0.42, BT(j), { mulai: -0.42 });
        if (!lengkung)
          for (const [a, b] of [
            [uA, 0.8],
            [L - 0.8, uB],
          ])
            f.kotak(a, b, 0, H, D0 + 0.01, BT(9));
      }
      // sambungan cor: siar mendatar gelap dan tidak sama tebal, siar tegak tipis yang hilang timbul; di pita antarlantai cuma siar tegak samar
      const garis = (u0, u1, v0, v1, k = 0.1) => f(u0, u1, v0, v1, [k, k * 1.04, k * 1.09], { maju: D0 + 0.016 }),
        mundur = (u, y0, y1, w, t, g) => {
          const a = f.titik(u, D0 + 0.012),
            b = f.titik(u + w, D0 + 0.012),
            c = f.titik(u + w * 0.62, D0 + 0.012),
            d = f.titik(u + w * 0.3, D0 + 0.012),
            m = y1 - t * 0.55,
            ya = f.titik(u + w * 0.04, D0 + 0.012),
            yb = f.titik(u + w * 0.93, D0 + 0.012),
            q = [g, g * 1.02, g * 1.04];
          D.bidang(
            'hias',
            [
              [ya[0], m, ya[1]],
              [yb[0], m, yb[1]],
              [b[0], y1, b[1]],
              [a[0], y1, a[1]],
            ],
            f.N,
            q,
          );
          D.bidang(
            'hias',
            [
              [d[0], y1 - t, d[1]],
              [c[0], y1 - t * 0.93, c[1]],
              [yb[0], m, yb[1]],
              [ya[0], m, ya[1]],
            ],
            f.N,
            q.map(v => v * 1.13),
          );
        };
      for (let u = 2.4, k = 0; u < L; u += 2.4, k++)
        for (let j = 0; j <= 5; j++) {
          const s0 = polos ? j * TL : j ? j * TL - 1 : 0,
            s1 = polos ? Math.min(j * TL + TL, 4 * TL + 1) : j < 5 ? j * TL + 1 : H;
          if ((polos && j > 4) || h1(k, j, 31) < (polos ? 0.12 : 0.35)) continue;
          const p = h1(k, j, 32) < 0.3 ? 0.4 + 0.5 * h1(k, j, 33) : 1;
          garis(
            u + 0.02 * h1(j, k, 34),
            u + 0.02 + 0.01 * h1(j, k, 35),
            s1 - (s1 - s0) * p,
            s1,
            polos ? 0.105 + 0.035 * h1(k, j, 36) : 0.125 + 0.03 * h1(k, j, 36),
          );
        }
      if (polos)
        for (let y = 1.95, k = 0; y < 4 * TL + 0.9; y += 1.95, k++)
          for (let u = uA, m = 0; u < uB; u += 2.4, m++) {
            const e = Math.min(uB, u + 2.4),
              g = 0.05 + 0.035 * h1(k, m, 37),
              d = 0.016 + 0.02 * h1(k, m, 38);
            garis(u, e, y - d, y + d, g);
            if (h1(k, m, 39) < 0.45) {
              const w = 0.25 + 1.1 * h1(m, k, 40);
              garis(u + 0.1, Math.min(e, u + 0.1 + w), y - d - 0.05 - 0.09 * h1(m, k, 41), y - d, 0.135);
            }
          }
      // rembesan hanya turun dari ambang jendela, bibir atap, dan siar yang bocor: melebar di atas, habis di bawah
      for (let k = 0, u = 0.5; u < L - 0.6; u += 0.7 + 4.6 * h1(k, 4) ** 1.6, k++) {
        const j = polos ? 5 : 1 + Math.floor(h1(k, 6) * 5),
          y = j < 5 ? j * TL + 1 : H,
          t = Math.min(0.35 + 1.5 * h1(k, 7), polos ? 0.95 : 1.8),
          g = 0.118 + 0.03 * h1(k, 11);
        mundur(u, 0, y, 0.05 + 0.2 * h1(k, 10), t, g);
      }
      if (polos && L > 8)
        for (let k = 0; k < 7; k++) {
          const u = 1.4 + (L - 3) * h1(k, 51),
            y = 1.95 * (2 + Math.floor(h1(k, 52) * 6));
          mundur(u, 0, y - 0.02, 0.06 + 0.16 * h1(k, 53), 0.5 + 1.3 * h1(k, 54), 0.112 + 0.03 * h1(k, 55));
        }
      // kabel, kotak sambung, dan pipa buang AC di muka FIT
      if (L > 5)
        for (let k = 0; k < Math.ceil(L / 9); k++) {
          const u = 0.8 + ((L - 1.8) * (k + h1(k, 61))) / Math.ceil(L / 9),
            j = 1 + Math.floor(h1(k, 62) * 4),
            y0 = polos ? 0.3 : j * TL - 0.98,
            y1 = polos ? H + 0.7 : j * TL + 0.98;
          f.kotak(u, u + 0.04 + 0.05 * h1(k, 63), y0, y1, 0.06, h1(k, 64) < 0.5 ? '#a9aba7' : '#4a4d4e', { mulai: D0 });
          if (h1(k, 65) < 0.6) {
            const y = y0 + (y1 - y0) * (0.35 + 0.3 * h1(k, 66));
            f.kotak(u - 0.1, u + 0.22, y, y + 0.34, 0.12, '#8f9290', { mulai: D0 });
            mundur(u - 0.06, 0, y, 0.22, 0.5, 0.115);
          }
        }
      f.kotak(uA - 0.03, uB + 0.03, H, H + 1.3, 0.14, (i > 6 && i < 11) || i === 5 ? [0.06, 0.205, 0.042] : '#8f9497', {
        mulai: D0 - 0.12,
      });
      f.kotak(uA - 0.03 - 0.07 * kA, uB + 0.03 + 0.07 * kB, H + 1.3, H + 1.36, 0.3, '#7f8486', { mulai: D0 - 0.2 });
      if (polos)
        for (const [u, w, y0, y1] of [
          [1.2, 0.42, 5, H - 0.3],
          [1.75, 0.1, 0.2, H + 0.8],
          [L - 1.1, 0.1, 0.2, H + 0.6],
        ])
          if (L > 8) {
            f.kotak(u, u + w, y0, y1, w * 0.8, '#8d9294', { mulai: D0 });
            for (let y = y0 + 1.5; y < y1; y += 2.4)
              f.kotak(u - 0.05, u + w + 0.05, y, y + 0.06, w * 0.8 + 0.05, '#6d7274', { mulai: D0 });
          }
      if (polos && L > 8) {
        const u = 3.4;
        for (const e of [0, 0.44]) f.kotak(u + e, u + e + 0.05, 6.2, H + 1.7, 0.05, '#777c7d', { mulai: D0 + 0.16 });
        for (let y = 6.35; y < H + 1.6; y += 0.31)
          f.kotak(u + 0.05, u + 0.44, y, y + 0.035, 0.035, '#777c7d', { mulai: D0 + 0.165 });
        for (let y = 6.6; y < H; y += 2.3)
          for (const e of [0, 0.44]) f.kotak(u + e, u + e + 0.05, y, y + 0.05, 0.17, '#5d6162', { mulai: D0 });
      }
      if (lengkung) {
        const A = f.titik(0, 2.3),
          B = f.titik(L, 2.3),
          E = f.titik(L),
          F = f.titik(0),
          n = Math.max(2, Math.round(L / 1.1));
        for (let k = 0; k < n; k++) {
          const m = (P, Q, t) => [P[0] + (Q[0] - P[0]) * t, P[1] + (Q[1] - P[1]) * t],
            a = m(A, B, k / n),
            b = m(A, B, (k + 1) / n),
            c = m(F, E, (k + 1) / n),
            e = m(F, E, k / n),
            h = h1(k, 13),
            w = h < 0.3 ? [0.3, 0.29, 0.27] : h < 0.65 ? [0.2, 0.12, 0.095] : [0.15, 0.075, 0.058],
            P = [
              [a[0], H - 0.75, a[1]],
              [b[0], H - 0.75, b[1]],
              [c[0], H - 0.18, c[1]],
              [e[0], H - 0.18, e[1]],
            ];
          D.bidang('seng', P, [0, 1, 0], w);
          D.bidang(
            'tembok',
            P.map(v => [v[0], v[1] - 0.05, v[2]]),
            [0, -1, 0],
            w.map(v => v * 0.5),
          );
          if (k % 3 === 0) D.balok([a[0], H - 0.78, a[1]], [e[0], H - 1.7, e[1]], 0.05, '#6d4a40');
        }
      }
    }
}
