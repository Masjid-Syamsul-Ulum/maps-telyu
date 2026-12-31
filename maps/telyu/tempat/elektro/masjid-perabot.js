// Barang di ruang salat Masjid Syamsul Ulum: kipas, lampu bola, papan berjalan, kaligrafi, pengeras suara, rak mushaf, dan sekat saf.
//   perabot({ D, F, LT, R, B, kotak, batang, bidang, … })   dipanggil masjid-salat.js dengan alat gambarnya
// Semuanya ada di foto 360. Letaknya kira-kira, dan sengaja tidak dibuat lurus benar. Tulisan yang tidak terbaca tidak dikarang.
export function perabot({ D, LT, R, B, kotak, batang, bidang, titik3, undi, cat, rona }) {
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
  for (const s of [-1, 1]) for (const t of [-5.25, 5.25]) bola(s * (R - 0.47), t, 3.7);
  for (const u of [-5.25, 5.25]) bola(u, R - 0.47, 3.7);

  // kipas langit-langit: daunnya sedikit miring, dan tiap kipas berhenti di sudut yang berbeda
  for (const [u, t, w0] of [
    [-0.4, -8.6, 0.3],
    [0.2, 3.6, 1.1],
  ]) {
    tabung(u, t, 0.02, 6.95, 8.72, PUTIH, { n: 8, tutup: false });
    tabung(u, t, 0.09, 8.6, 8.72, PUTIH);
    tabung(u, t, 0.17, 6.78, 6.95, PUTIH, { r1: 0.12 });
    tabung(u, t, 0.12, 6.7, 6.78, PUTIH, { r1: 0.17 });
    for (let i = 0; i < 4; i++) {
      const a = w0 + (Math.PI * i) / 2,
        [c, s] = [Math.cos(a), Math.sin(a)],
        p = (r, e, y) => [u + c * r - s * e, t + s * r + c * e, y];
      batang(p(0.12, 0, 6.85), p(0.34, 0, 6.84), 0.05, PUTIH, 'besidalam', 0.012);
      for (const [y, n] of [
        [0, 1],
        [-0.008, -1],
      ])
        bidang(
          [p(0.3, -0.07, 6.83 + y), p(1.32, -0.09, 6.8 + y), p(1.32, 0.09, 6.85 + y), p(0.3, 0.07, 6.86 + y)],
          [0, n, 0],
          PUTIH,
        );
    }
  }
  // kipas dinding hitam di balok balkon
  for (const [u, t, n] of [
    [0.4, R - 0.32, [0, -1]],
    [-R + 0.32, 2.7, [1, 0]],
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

  // kaligrafi bundar dari besi di panel cembung. Lafaznya tidak terbaca di foto, jadi hanya cincin dan jalinannya
  for (const s of [-1, 1]) {
    const u = s * 4.3,
      t = B + 0.76,
      y = 6.2,
      P = (a, q) => [u + q * Math.cos(a), t, y + q * Math.sin(a)];
    for (const [q, w] of [
      [0.5, 0.05],
      [0.41, 0.022],
    ])
      for (let i = 0; i < 28; i++)
        batang(P((2 * Math.PI * i) / 28, q), P((2 * Math.PI * (i + 1)) / 28, q), w, cat('#4d4d49'), 'besidalam', 0.03);
    for (let i = 0; i < 9; i++) {
      const a = 6.28 * undi(i, s, 12),
        b = a + 1.6 + 2 * undi(i, s, 13);
      batang(P(a, 0.38 * undi(i, s, 14)), P(b, 0.36), 0.05, cat('#53534f'), 'besidalam', 0.025);
    }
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
    [6.45, 0.5],
    [-6.45, 0.5],
    [10.4, 0.62],
    [-10.4, 0.62],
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
  // sekat saf: panel kayu lipat setinggi dada, tersusun menyiku di sudut tenggara
  const lipat = (a, b, n) => {
    for (let i = 0; i < n; i++) {
      const p = q => a.map((v, k) => v + (b[k] - v) * q),
        z = i % 2 ? 0.07 : -0.05,
        [c, d] = [p(i / n), p((i + 1) / n)],
        L = Math.hypot(d[0] - c[0], d[1] - c[1]),
        e = [(-(d[1] - c[1]) / L) * z, ((d[0] - c[0]) / L) * z],
        g = [c[0] - e[0], c[1] - e[1]],
        h = [d[0] + e[0] - (d[0] - c[0]) * 0.02, d[1] + e[1] - (d[1] - c[1]) * 0.02],
        w = rona(i, a[0], 4, 0.62),
        N = [-(h[1] - g[1]), 0, h[0] - g[0]];
      for (const s of [-1, 1])
        bidang(
          [
            [...g, LT + 0.1],
            [...h, LT + 0.1],
            [...h, LT + 1.3],
            [...g, LT + 1.3],
          ],
          N.map(v => v * s),
          w,
          'kayudalam',
          [[i * 0.37, 0], [i * 0.37 + L / 2.4, 0], [i * 0.37 + L / 2.4, 0.5], [i * 0.37, 0.5]], // prettier-ignore
        );
      for (const y of [0.1, 0.7, 1.3]) batang([...g, LT + y], [...h, LT + y], 0.045, [0.5, 0.4, 0.4], 'kayudalam');
      for (const q of [g, h]) batang([...q, LT + 0.012], [...q, LT + 1.32], 0.045, [0.5, 0.4, 0.4], 'kayudalam');
    }
  };
  lipat([-10.4, 5.75], [-3.1, 6.0], 5);
  lipat([-3.05, 6.1], [-3.2, 10.6], 3);
  // mimbar kecil hitam dan pengeras suara berdiri dekat pintu selatan
  kotak(-10.3, -9.75, 1.95, 2.45, LT + 0.012, LT + 1.12, cat('#22262a'));
  kotak(-10.35, -9.7, 1.9, 2.5, LT + 1.12, LT + 1.16, cat('#2c3135'));
  kotak(-10.25, -9.85, -3.3, -2.95, LT + 0.012, LT + 0.95, HITAM);
  // papan berjalan merah di balok balkon selatan: titik-titik menyala, isinya tidak terbaca di foto
  kotak(-R + 0.06, -R + 0.13, -1.25, 1.25, 4.1, 4.42, HITAM);
  for (let i = 0; i < 74; i++)
    for (let j = 0; j < 7; j++) {
      const huruf = Math.floor(i / 6),
        tepi = i % 6;
      if (tepi === 5 || undi(huruf, 3) < 0.12 || undi(huruf, tepi, j) < 0.42) continue;
      const t = 1.18 - i * 0.032,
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
