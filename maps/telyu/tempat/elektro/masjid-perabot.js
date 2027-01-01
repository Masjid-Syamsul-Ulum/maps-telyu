// Barang di ruang salat Masjid Syamsul Ulum: pengeras suara, kipas dinding, lampu bola, papan berjalan,
// lafaz di dinding kiblat, rak mushaf, dan sekat saf.
//   perabot({ T, D, F, LT, R, B, kotak, batang, bidang, … })   dipanggil masjid-salat.js dengan alat gambarnya
// Semuanya ada di foto 360. Letaknya kira-kira, dan sengaja tidak dibuat lurus benar. Tulisan yang tidak terbaca tidak dikarang.
import { gambarLafaz } from './masjid-lafaz.js';
export function perabot({ T, D, LT, R, B, kotak, batang, bidang, titik3, undi, cat, rona, arah }) {
  const HITAM = cat('#17191a'),
    PUTIH = cat('#dfe0dc'),
    tabung = (u, t, r, y0, y1, w, o = {}) => {
      const [x, , z] = titik3(u, t, 0);
      D.tabung(x, z, r, y0, y1, w, { b: 'besidalam', n: 14, ...o });
    };
  // lampu bola di tiang
  const bola = (u, t, y, r = 0.15) => {
    const n = 7;
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (Math.PI * i) / n,
        b = a + Math.PI / n;
      tabung(u, t, r * Math.cos(a) + 0.001, y + r * Math.sin(a), y + r * Math.sin(b), cat('#ecebe4'), {
        b: 'catdalam',
        n: 16,
        r1: r * Math.cos(b) + 0.001,
        tutup: false,
      });
    }
  };
  for (const s of [-1, 1]) for (const t of [-5.5, 5.5]) bola(s * (R - 0.47), t, 3.7);
  for (const u of [-5.5, 5.5]) bola(u, R - 0.47, 3.7);

  // sepasang pengeras suara putih di ujung palang gelap, tergantung pada satu tiang panjang di tengah ruang (foto 960 dan 962);
  // mukanya cembung, menghadap keluar dan agak ke bawah
  function pengerasGantung(u, t, w0) {
    const [c, s] = [Math.cos(w0), Math.sin(w0)],
      Y = 6.5,
      p = (r, e, y) => [u + c * r - s * e, t + s * r + c * e, y],
      GELAP = cat('#2a3138');
    tabung(u, t, 0.032, Y, 8.8, cat('#c9ced1'), { n: 12, tutup: false });
    tabung(u, t, 0.09, 8.72, 8.83, PUTIH);
    batang(p(-0.62, 0, Y), p(0.62, 0, Y), 0.07, GELAP, 'besidalam', 0.05);
    batang(p(-0.5, 0.1, Y + 0.02), p(0.5, 0.1, Y + 0.02), 0.03, GELAP);
    batang(p(-0.5, -0.1, Y + 0.02), p(0.5, -0.1, Y + 0.02), 0.03, GELAP);
    for (const q of [-1, 1]) {
      const n = 8,
        L = 0.3, // setengah lebar
        // penampang dari samping: punggung sempit di dekat palang, muka lebar melengkung ke bawah
        muka = Array.from({ length: n + 1 }, (_, i) => {
          const a = -0.15 + (1.25 * i) / n;
          return [0.52 + 0.42 * Math.cos(a), Y - 0.02 - 0.62 * Math.sin(a)];
        }),
        belakang = [0.5, Y - 0.3];
      for (const g of [-0.045, 0.045]) batang(p(q * 0.55, g, Y), p(q * 0.62, g, Y - 0.1), 0.02, GELAP);
      for (let i = 0; i < n; i++) {
        const [a, b] = [muka[i], muka[i + 1]],
          m = 0.12 * Math.sin((Math.PI * (i + 0.5)) / n);
        const [N, M] = [a[1] - b[1], b[0] - a[0]],
          k = Math.hypot(N, M);
        // muka depan dibagi tiga supaya cembung ke samping juga
        for (const [e0, e1, d0, d1] of [
          [-1, -0.4, 0, 1],
          [-0.4, 0.4, 1, 1],
          [0.4, 1, 1, 0],
        ])
          bidang(
            [
              p(q * (a[0] + 0.05 * d0), e0 * L, a[1]),
              p(q * (a[0] + 0.05 * d1), e1 * L, a[1]),
              p(q * (b[0] + 0.05 * d1), e1 * L, b[1]),
              p(q * (b[0] + 0.05 * d0), e0 * L, b[1]),
            ],
            [(c * q * N) / k - s * (e0 + e1) * 0.25, M / k, (s * q * N) / k + c * (e0 + e1) * 0.25],
            PUTIH.map(v => v * (1 - m * 0.3)),
          );
        for (const e of [-1, 1])
          bidang(
            [p(q * belakang[0], e * L * 0.55, belakang[1]), p(q * a[0], e * L, a[1]), p(q * b[0], e * L, b[1])],
            [-s * e, 0, c * e],
            PUTIH.map(v => v * 0.94),
          );
      }
      for (const [a, y] of [
        [muka[0], 1],
        [muka[n], -1],
      ])
        bidang(
          [
            p(q * belakang[0], -L * 0.55, belakang[1]),
            p(q * belakang[0], L * 0.55, belakang[1]),
            p(q * a[0], L, a[1]),
            p(q * a[0], -L, a[1]),
          ],
          [y > 0 ? -c * q * 0.6 : -c * q * 0.8, y * 0.7, y > 0 ? -s * q * 0.6 : -s * q * 0.8],
          PUTIH.map(v => v * 0.9),
        );
    }
  }
  pengerasGantung(0.1, 0.4, 0.35);
  // kipas dinding hitam di balok balkon
  for (const [u, t, n] of [
    [0.4, R - 0.32, [0, -1]],
    [-R + 0.32, -2.7, [1, 0]],
    [R - 0.32, -2.6, [-1, 0]],
  ]) {
    const y = 4.28,
      m = 18,
      r = 0.3,
      e = [n[1], -n[0]],
      P = (a, q, d) => [
        u + e[0] * Math.cos(a) * q + n[0] * d,
        t + e[1] * Math.cos(a) * q + n[1] * d,
        y + Math.sin(a) * q,
      ];
    batang([u - n[0] * 0.3, t - n[1] * 0.3, y - 0.1], [u, t, y], 0.05, HITAM);
    for (const [q, d] of [
      [r, 0.08],
      [r * 0.66, 0.12],
      [r * 0.3, 0.13],
    ])
      for (let i = 0; i < m; i++)
        batang(P((2 * Math.PI * i) / m, q, d), P((2 * Math.PI * (i + 1)) / m, q, d), 0.012, HITAM);
    for (let i = 0; i < m; i++)
      batang(P((2 * Math.PI * i) / m, 0.03, 0.13), P((2 * Math.PI * i) / m, r, 0.08), 0.006, HITAM);
    for (let i = 0; i < 3; i++) {
      const a = 0.4 + (2 * Math.PI * i) / 3;
      bidang([P(a, 0.04, 0.05), P(a - 0.35, 0.25, 0.03), P(a + 0.35, 0.26, 0.07)], [n[0], 0, n[1]], cat('#2b2f31'));
    }
  }

  // lafaz Allah di kanan mihrab dan Muhammad di kirinya, kuningan timbul di tengah panel cembung
  for (const s of [-1, 1]) {
    const u = s * 5.1,
      KUNINGAN = cat('#c9ab55');
    gambarLafaz(T, {
      nama: s > 0 ? 'allah' : 'muhammad',
      // pangkalnya masuk sedikit ke panel, karena panelnya melengkung
      titik: (x, y, e) => [u + 0.52 * x, B + 0.69 + 0.085 * e, 6.2 + 0.52 * y],
      pasang: (P, [nu, ny, nt], gelap, M) =>
        D.bidang(
          'besidalam',
          P.map(p => titik3(...p)),
          arah(nu, ny, nt),
          KUNINGAN,
          {
            gelap,
            arah: M.map(n => {
              const k = Math.hypot(...n);
              return arah(n[0] / k, n[1] / k, n[2] / k);
            }),
          },
        ),
    });
    // pengeras suara di bawahnya, dan sakelar
    kotak(u - 0.13, u + 0.13, B + 0.7, B + 0.92, 3.55, 3.95, cat('#8e908e'));
    bidang(
      [
        [u - 0.11, B + 0.921, 3.57],
        [u + 0.11, B + 0.921, 3.57],
        [u + 0.11, B + 0.921, 3.93],
        [u - 0.11, B + 0.921, 3.93],
      ],
      [0, 0, 1],
      cat('#5b5d5c'),
    );
  }
  // rak mushaf rendah di kaki tiang kiblat
  for (const [u, l] of [
    [8.15, 0.5],
    [-8.15, 0.5],
    [12.75, 0.62],
    [-12.75, 0.62],
  ]) {
    const t = B + 0.68;
    for (const e of [-l, l - 0.03])
      kotak(u + e, u + e + 0.03, t, t + 0.3, LT + 0.012, LT + 0.82, [0.42, 0.34, 0.34], { b: 'kayudalam' });
    for (const y of [0.05, 0.42, 0.8])
      kotak(u - l, u + l, t, t + 0.3, LT + y, LT + y + 0.025, [0.42, 0.34, 0.34], { b: 'kayudalam', serat: 'u' });
    for (const y of [0.075, 0.445])
      for (let e = -l + 0.05, i = 0; e < l - 0.09; i++) {
        const w = 0.028 + 0.03 * undi(i, u, y);
        if (undi(i, y, u) > 0.14)
          kotak(
            u + e,
            u + e + w,
            t + 0.05,
            t + 0.24,
            LT + y,
            LT + y + 0.2 + 0.07 * undi(i, u, 5),
            [cat('#1f4a34'), cat('#7c1f1c'), cat('#1c2c4d'), cat('#b99a4c'), cat('#d8d2c0')][
              Math.floor(undi(u, i, y) * 5)
            ],
          );
        e += w + 0.004;
      }
  }
  // sekat saf: kain berlipit cokelat emas di rangka besi hitam setinggi dada, menyiku di sudut tenggara (foto 880 dan 960)
  const tirai = (a, b, n) => {
    const p = (q, y, e = 0) => {
        const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
        return [
          a[0] + (b[0] - a[0]) * q - ((b[1] - a[1]) / L) * e,
          a[1] + (b[1] - a[1]) * q + ((b[0] - a[0]) / L) * e,
          LT + y,
        ];
      },
      panjang = Math.hypot(b[0] - a[0], b[1] - a[1]),
      m = Math.round(panjang / 0.055),
      EMAS = [0.4, 0.235, 0.095],
      COKELAT = [0.15, 0.07, 0.034];
    for (let i = 0; i <= n; i++) {
      batang(p(i / n, 0.012), p(i / n, 1.24), 0.036, HITAM, 'besidalam');
      batang(p(i / n, 0.03, -0.22), p(i / n, 0.03, 0.22), 0.036, HITAM, 'besidalam');
    }
    for (const y of [0.1, 1.24]) batang(p(0, y), p(1, y), 0.032, HITAM, 'besidalam');
    for (let i = 0; i < m; i++) {
      // tiap lipit maju mundur bergantian, tepi bawahnya sedikit mekar dan tidak sama panjang
      const e = i % 2 ? 0.02 : -0.02,
        w = (i % 4 < 2 ? EMAS : COKELAT).map(v => v * (0.8 + 0.45 * undi(i, a[0], 9))),
        y = 0.13 + 0.03 * undi(i >> 2, a[1], 8),
        K = [p(i / m, y, e * 1.5), p((i + 1) / m, y, -e * 1.5), p((i + 1) / m, 1.17, -e), p(i / m, 1.17, e)],
        N = [-(K[1][1] - K[0][1]), 0, K[1][0] - K[0][0]];
      for (const s of [-1, 1]) {
        bidang(K, N.map(v => v * s), w); // prettier-ignore
        // kerut di bawah rel atas, warnanya lebih pucat
        bidang(
          [
            p(i / m, 1.16, e * 0.7),
            p((i + 1) / m, 1.16, -e * 0.7),
            p((i + 1) / m, 1.235, -e * 0.3),
            p(i / m, 1.235, e * 0.3),
          ],
          N.map(v => v * s),
          i % 2 ? [0.42, 0.33, 0.22] : [0.26, 0.18, 0.1],
        );
      }
    }
  };
  tirai([-13, 5.75], [-5.7, 6.0], 4);
  tirai([-5.65, 6.1], [-5.8, 13], 4);
  // mimbar kecil hitam dan pengeras suara berdiri dekat pintu selatan
  kotak(-12.7, -12.15, 1.95, 2.45, LT + 0.012, LT + 1.12, cat('#22262a'));
  kotak(-12.75, -12.1, 1.9, 2.5, LT + 1.12, LT + 1.16, cat('#2c3135'));
  kotak(-12.65, -12.25, -3.3, -2.95, LT + 0.012, LT + 0.95, HITAM);
  // papan berjalan merah di balok balkon selatan: titik-titik menyala, isinya tidak terbaca di foto
  kotak(-R + 0.06, -R + 0.13, 1.5, 4, 4.1, 4.42, HITAM);
  for (let i = 0; i < 74; i++)
    for (let j = 0; j < 7; j++) {
      const huruf = Math.floor(i / 6),
        tepi = i % 6;
      if (tepi === 5 || undi(huruf, 3) < 0.12 || undi(huruf, tepi, j) < 0.42) continue;
      const t = 3.93 - i * 0.032,
        y = 4.16 + j * 0.032;
      bidang(
        [
          [-R + 0.135, t, y],
          [-R + 0.135, t - 0.022, y],
          [-R + 0.135, t - 0.022, y + 0.022],
          [-R + 0.135, t, y + 0.022],
        ],
        [1, 0, 0],
        [11, 0.35, 0.3],
        'nyala',
      );
    }
}
