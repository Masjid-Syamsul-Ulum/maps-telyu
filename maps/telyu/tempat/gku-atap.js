// Rincian atap GKU untuk mode Tinggi dan Ultra: lumut dan kerak di dak, jendela kecil lantai teratas, sambungan rangka
// beton, deretan AC, dan rumah mesin lift. Bentuk besarnya ada di gku-badan.js; HP dan Ringan tidak memanggil berkas ini.
// Pakai: await rincianAtap(D, K, { G, H, I }) sesudah dak, dinding lantai teratas (I), dan menara liftnya digambar.
// x, z, lebar, dalam
export const LIFT = [
  [-379, 104.5, 6.4, 10],
  [-377, 140, 6.4, 8],
];
export async function rincianAtap(D, K, { G, H, I }) {
  const { x0, x1, z0, z1, z2 } = G,
    // undian dari letaknya sendiri, tidak menarik undian bersama
    undi = (...q) => {
      const v = Math.sin(q.reduce((t, a, i) => t + a * (12.9898 + 31.7 * i), 4.1)) * 43758.5453;
      return v - Math.floor(v);
    };
  {
    await K.jeda(); // lumut dan bekas genangan di dak, kerak hitam yang turun dari bibir
    const h = (a, b) => undi(a + 7, b * 3 + 1, 77),
      Z = [
        [x0 + 1.2, z0 + 1.4, x1 - 1.2, z0 + 3.6],
        [x0 + 1.2, z0 + 4, x0 + 4.1, z1 - 2],
        [x1 - 4.1, z0 + 4, x1 - 1.2, z1 - 2],
      ];
    for (let i = 0; i < 110; i++) {
      const [a0, b0, a1, b1] = Z[i % 3],
        x = a0 + (a1 - a0) * h(i, 1),
        z = b0 + (b1 - b0) * h(i, 2),
        s = 0.25 + 1.1 * h(i, 3) ** 2,
        k = 0.55 + 0.7 * h(i, 4),
        pj = i % 3 ? [0.6, 1.7] : [1.7, 0.6],
        w =
          h(i, 5) < 0.6
            ? [0.085 * k, 0.088 * k, 0.066 * k]
            : h(i, 5) < 0.8
              ? [0.34 * k, 0.33 * k, 0.3 * k]
              : [0.12 * k, 0.125 * k, 0.07 * k];
      D.plat(
        Array.from({ length: 11 }, (_, j) => {
          const t = (j / 11) * 6.2832,
            q = s * (0.55 + 0.65 * h(i, 10 + j));
          return [Math.max(a0 - 1, Math.min(a1 + 1, x + Math.cos(t) * q * pj[0])), z + Math.sin(t) * q * pj[1]];
        }),
        H + 0.006 + i * 0.0002,
        w,
        { b: 'hias' },
      );
    }
    for (const [A, B, s] of [
      [[x0, z0], [x1, z0], 1],
      [[x1, z0], [x1, z2], 1],
      [[x0, z0], [x0, z2], -1],
    ]) {
      const f = D.muka(A, B, 0, s);
      for (let u = 0.2, k = 0; u < f.L - 0.4; u += 0.1 + 2.6 * h(k, 20 + s) ** 2, k++) {
        const sudut = u < 4.5 || u > f.L - (f.L > 65.8 ? 6 : 4.5),
          m = sudut ? 1.312 : 1.672,
          t = 0.15 + 1.1 * h(k, 23) ** 2,
          g = sudut ? 0.36 + 0.1 * h(k, 24) : 0;
        f(
          u,
          u + 0.04 + 0.22 * h(k, 25),
          H + (sudut ? 0.3 : 0.5) - t,
          H + (sudut ? 0.3 : 0.5),
          sudut ? [g, g * 0.99, g * 0.95] : [0.25 + 0.05 * h(k, 24), 0.038, 0.046],
          { maju: m },
        );
      }
    }
  }
  for (let i = 0; i < 4; i++) {
    const f = D.mukaKe(I, i, H);
    // rekaman: tembok krem yang hampir polos, jendela kecil hitam jarang-jarang, kerak air di kakinya
    const n = Math.round(f.L / 7);
    for (let k = 0; k < n; k++) {
      const z = undi(i, k, 41),
        u = (f.L * (k + 0.5)) / n + 1.4 * (z - 0.5);
      if (z < 0.45)
        for (let q = 0; q < 2 + (z < 0.2); q++) {
          f(u + q * 0.62, u + q * 0.62 + 0.52, 1.55, 2.75, '#101315', { b: 'kacafilm', maju: 0.03 });
          f.kotak(u + q * 0.62 - 0.03, u + q * 0.62 + 0.55, 1.48, 1.54, 0.06, '#cfcabd');
        }
      f(u - 2.6 + z, u - 1.2 + 2.6 * z, 0.02, 0.16 + 0.3 * undi(k, i, 43), [0.23, 0.22, 0.19], { maju: 0.012 });
    }

    for (let u = 2.4, k = 0; u < f.L - 2; u += 3.9 + 2.2 * undi(i, k, 7), k++) {
      const y = 0.35 + 0.5 * undi(k, i),
        c = [0.46, 0.46, 0.43].map(v => v * (0.8 + 0.3 * undi(i, k)));
      f.kotak(u, u + 0.8, y, y + 0.56, 0.3, c, { mulai: 0.12 });
      f(u + 0.08, u + 0.56, y + 0.06, y + 0.5, '#34373a', { maju: 0.425 });
      f.kotak(u + 0.7, u + 0.75, y + 0.56, 3.1, 0.05, '#8b8478');
    }
    f.kotak(0.3, f.L - 0.3, 3.05, 3.13, 0.1, '#6d4a40');
  }
  await K.jeda();
  for (const s of [0, 1]) {
    const x = s ? x1 : x0,
      e = s ? -1 : 1;
    for (let k = 0; k < 7; k++) {
      const z = 102.4 + k * 8;
      for (const y of [0.75, 1.5, 2.25]) D.kotak(x + e * 0.7, z, 0.74, 0.84, H + y, H + y + 0.06, 0, '#4a4b4c');
      for (const q of [1.4, 2.6, 3.8]) D.kotak(x + e * q, z, 0.06, 0.74, H + 2.32, H + 3.08, 0, '#4a4b4c');
    }
  }
  for (const [x, z, u, v] of LIFT) {
    await K.jeda();
    const q = D.sudut(x, z, u, v),
      y = H + 4.4;
    for (let i = 0; i < 4; i++) {
      await K.jeda();
      const f = D.mukaKe(q, i, 0),
        L = f.L,
        h = k => undi(i, x, k); // rumah mesin lift: kisi angin, pintu besi, pipa turun, sambungan cor, luntur dari bibir atap
      f(0.02, L - 0.02, y + 1.95, y + 1.99, [0.13, 0.135, 0.14], { maju: 0.012 });
      for (let k = 1; k < L / 2.4; k++) f(k * 2.4, k * 2.4 + 0.025, y, H + 8.4, [0.15, 0.155, 0.16], { maju: 0.012 });
      const a = L * (0.25 + 0.3 * h(1));
      f.kotak(a - 0.06, a + 1.36, y + 2.1, y + 2.95, 0.06, [0.3, 0.3, 0.29]);
      f(a, a + 1.3, y + 2.16, y + 2.89, '#16181a', { maju: 0.065 });
      for (let k = 0; k < 6; k++)
        f.kotak(a, a + 1.3, y + 2.2 + k * 0.12, y + 2.24 + k * 0.12, 0.05, [0.34, 0.34, 0.33], { mulai: 0.06 });
      if (i % 2) f.kotak(L - 1.7, L - 0.8, y - 0.1, y + 1.85, 0.05, [0.17, 0.085, 0.065]);
      f.kotak(0.35, 0.45, 1.3, H + 8.4, 0.1, [0.42, 0.41, 0.38]);
      for (let k = 0; k < L * 2.2; k++) {
        const w = h(k + 9) * (L - 0.3),
          t = 0.25 + 1.6 * h(k + 50) ** 2;
        f(w, w + 0.05 + 0.2 * h(k + 90), H + 8.38 - t, H + 8.38, [0.12, 0.12, 0.115], { maju: 0.014 });
      }
    }
    D.kotak(x + 1.2, z - 1.4, 1.1, 0.8, H + 8.6, H + 9.5, 0, '#b9b8b2');
    D.balok([x - 2, H + 8.6, z + 2], [x - 2, H + 12.4, z + 2], 0.07, '#8d8f90');
    for (const [k, l] of [
      [11.3, 0.7],
      [11.8, 0.55],
      [12.3, 0.4],
    ])
      D.balok([x - 2 - l, H + k, z + 2], [x - 2 + l, H + k, z + 2], 0.035, '#8d8f90');
  }
}
