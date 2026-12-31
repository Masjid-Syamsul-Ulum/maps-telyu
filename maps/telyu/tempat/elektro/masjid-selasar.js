// Isi selasar Masjid Syamsul Ulum untuk Tinggi dan Ultra: muka kantor berkaca hitam di ujung barat selasar selatan, loker pelat putih
// yang sebagian pintunya terbuka, serta papan pengumuman dan lemari kayu di selasar timur. HP dan Ringan memakai yang sederhana.
//   selasar({ F, S, undi, LT })   S = alat gambar dari salat(…) di masjid-salat.js
// Bentuknya dari foto 930, 940, 966, dan 968. Isi kertas pengumuman tidak ditiru.
export function selasar({ F, S, undi, LT }) {
  const cat = F.cat,
    HITAM = cat('#16191a'),
    PUTIH = cat('#e4e6e1'),
    LOKER = cat('#cfd6d6'),
    { kotak, bidang } = S;

  // loker di dinding yang sejajar sumbu t: punggung di u, muka ke arah s (+1 = +u). Pintu terbuka berengsel di sisi t kecil
  function loker(u, s, t0, t1, n, m, benih) {
    const d = 0.36,
      Y = LT + 0.02,
      l = (t1 - t0) / n,
      h = 0.31,
      x = (a, b) => [Math.min(u + s * a, u + s * b), Math.max(u + s * a, u + s * b)],
      muka = s > 0 ? 'U' : 'u';
    kotak(...x(0, 0.02), t0, t1, Y, Y + m * h, LOKER);
    // rangka: tegak, datar, dan kaki
    for (let i = 0; i <= n; i++) kotak(...x(0, d), t0 + i * l - 0.012, t0 + i * l + 0.012, Y, Y + m * h, LOKER);
    for (let j = 0; j <= m; j++) kotak(...x(0, d), t0, t1, Y + j * h - 0.012, Y + j * h + 0.012, LOKER);
    for (let i = 0; i < n; i++)
      for (let j = 0; j < m; j++) {
        const a = t0 + i * l + 0.018,
          b = t0 + (i + 1) * l - 0.018,
          y0 = Y + j * h + 0.018,
          y1 = Y + (j + 1) * h - 0.018,
          k = 0.92 + 0.14 * undi(i, j, benih),
          w = LOKER.map(v => v * k),
          q = undi(j, i, benih + 1);
        if (q < 0.78) {
          kotak(...x(d - 0.01, d + 0.004), a, b, y0, y1, w, { muka: muka + 'tTyY' });
          // lubang nama dan kunci
          kotak(...x(d + 0.004, d + 0.007), a + 0.07, a + 0.16, y1 - 0.08, y1 - 0.05, cat('#8d9392'), { muka });
          kotak(...x(d + 0.004, d + 0.018), b - 0.05, b - 0.025, (y0 + y1) / 2 - 0.045, (y0 + y1) / 2 + 0.015, HITAM);
          continue;
        }
        // terbuka: daunnya miring keluar, atau lepas sama sekali
        if (q > 0.93) continue;
        const e = 0.5 + 1.2 * undi(i, j, benih + 2),
          [c, r] = [Math.cos(e) * (b - a), Math.sin(e) * (b - a)],
          p = [u + s * d, a],
          z = [u + s * (d + r), a + c];
        for (const g of [-1, 1])
          bidang([[...p, y0], [...z, y0], [...z, y1], [...p, y1]], [s * Math.cos(e) * g, 0, -Math.sin(e) * g], w); // prettier-ignore
      }
  }

  // muka kantor: menghadap timur di t -11, dari dinding luar (u -16,75) sampai sekat (u -13,6)
  function kantor() {
    const t = -10.98,
      Y = LT + 0.02,
      A = 3.12,
      palang = (a, b, y0, y1, maju = 0.05) => kotak(a, b, t, t + maju, y0, y1, HITAM, { b: 'besidalam' }),
      kaca = (a, b, y0, y1, w) =>
        bidang([[a, t + 0.012, y0], [b, t + 0.012, y0], [b, t + 0.012, y1], [a, t + 0.012, y1]], [0, 0, 1], cat(w), 'kacahitam'); // prettier-ignore
    // jendela pendek berpalang, daun pintu kaca, lalu kaca gelap berpalang tengah
    kaca(-16.7, -16.02, Y, A, '#1c2623');
    kaca(-15.98, -15.2, Y, A, '#39433f');
    kaca(-15.16, -14.62, Y, A, '#0d1112');
    for (const u of [-16.72, -16.02, -15.18, -14.6]) palang(u - 0.03, u + 0.03, Y, A, 0.07);
    for (const [a, b, y] of [
      [-16.7, -16.02, 1.95],
      [-15.16, -14.62, 2.05],
      [-16.7, -14.6, Y + 0.05],
      [-16.7, -14.6, A - 0.04],
    ])
      palang(a, b, y - 0.03, y + 0.03);
    for (const u of [-15.95, -15.24]) palang(u - 0.035, u + 0.035, Y, A, 0.06);
    S.batang([-15.3, t + 0.12, 1.75], [-15.3, t + 0.12, 2.3], 0.03, HITAM);
    kotak(-15.56, -15.36, t + 0.02, t + 0.028, 2.28, 2.34, PUTIH, { muka: 'T' });
    kotak(-16.5, -16.27, t + 0.02, t + 0.026, 2.2, 2.52, PUTIH, { muka: 'T' });
    // dinding krem sempit, lalu lorong gelap berpintu kayu yang tidak sampai dimasuki
    kotak(-14.57, -14.28, t - 0.02, t + 0.03, Y, A, cat('#d8d2c2'));
    // di depan muka dinding ujung selasar (masjid-salat.js), yang ada di t -10,97
    kotak(-14.28, -13.62, t, t + 0.018, Y, A, cat('#0b0d0d'), { muka: 'T' });
    kotak(-13.86, -13.68, t + 0.018, t + 0.03, Y, 2.95, [0.5, 0.36, 0.34], { b: 'kayudalam' });
    palang(-14.28, -14.2, Y, A);
    palang(-14.28, -13.6, A - 0.09, A);
    // papan putih selebar selasar: lambang bersusun di kanan dan nama lembaga di kiri
    kotak(-16.75, -13.6, t, t + 0.05, A, 4.05, PUTIH);
    const N = [0, 0, 1],
      z = t + 0.053,
      tulis = (teks, a, b, y0, y1, warna, tebal = 700) =>
        F.tulis(
          null,
          0,
          b - a,
          0,
          y1 - y0,
          { teks: [teks], warna, tebal },
          { titik: 120, P: [[a, z, y0], [b, z, y0], [b, z, y1], [a, z, y1]].map(p => S.titik(...p)), N: S.arah(...N) }, // prettier-ignore
        );
    tulis('LAZIS', -16.2, -15.45, 3.3, 3.5, '#77806a');
    tulis('SYAMSUL ULUM', -14.75, -13.9, 3.3, 3.44, '#5d6864', 600);
    for (let i = 0; i < 5; i++) {
      const l = 0.31 - 0.062 * i;
      kotak(-14.325 - l, -14.325 + l, t + 0.05, t + 0.056, 3.5 + i * 0.09, 3.572 + i * 0.09, cat('#2c9a55'), { muka: 'T' }); // prettier-ignore
    }
    // kamera kecil di atas papan
    kotak(-15.2, -15.05, t + 0.05, t + 0.2, 3.9, 4.0, HITAM);
    // dinding abu kehijauan di samping lorong
    kotak(-13.7, -13.6, t, -10.3, Y, 4.05, cat('#4c5a5a'));
  }

  // papan gelap berkertas dan lemari kayu terang di depan sekat, selasar timur
  function papan(u, t) {
    kotak(u - 0.42, u + 0.42, t, t + 0.05, LT + 0.98, LT + 2.35, cat('#22262a'));
    kotak(u - 0.45, u + 0.45, t - 0.01, t + 0.04, LT + 0.95, LT + 2.38, [0.6, 0.46, 0.42], { b: 'kayudalam' });
    for (const [a, y, l, h] of [
      [-0.02, 1.75, 0.34, 0.62],
      [-0.29, 1.95, 0.17, 0.24],
      [0.29, 1.5, 0.15, 0.21],
      [-0.28, 1.25, 0.16, 0.22],
    ]) {
      const v = 0.92 + 0.1 * undi(a * 90, 11);
      kotak(u + a - l / 2, u + a + l / 2, t + 0.05, t + 0.053, LT + y - h / 2, LT + y + h / 2, PUTIH.map(x => x * v), { muka: 'T' }); // prettier-ignore
      // baris tulisan samar saja, isinya tidak ditiru
      for (let i = 0; i < 5; i++) {
        const v0 = LT + y + h * (0.32 - i * 0.14);
        kotak(
          u + a - l * 0.38,
          u + a + l * (0.1 + 0.28 * undi(i, a * 50)),
          t + 0.053,
          t + 0.054,
          v0,
          v0 + h * 0.03,
          cat('#7d8482'),
          { muka: 'T' },
        );
      }
    }
    const K = [1.45, 2.25, 4.8]; // gambar kayunya sangat merah, sedangkan lemarinya cokelat muda
    kotak(u - 0.5, u + 0.5, t + 0.02, t + 0.44, LT + 0.1, LT + 0.86, K, { b: 'kayudalam', serat: 'u' });
    kotak(u - 0.53, u + 0.53, t, t + 0.47, LT + 0.86, LT + 0.9, K, { b: 'kayudalam', serat: 'u' });
    for (const s of [-1, 1]) {
      kotak(u + s * 0.45 - 0.03, u + s * 0.45 + 0.03, t + 0.36, t + 0.42, LT + 0.02, LT + 0.1, K, { b: 'kayudalam' });
      kotak(u + s * 0.24 - 0.225, u + s * 0.24 + 0.225, t + 0.44, t + 0.452, LT + 0.14, LT + 0.82, K.map(v => v * 1.08), { b: 'kayudalam' }); // prettier-ignore
      kotak(u + s * 0.05 - 0.012, u + s * 0.05 + 0.012, t + 0.452, t + 0.475, LT + 0.45, LT + 0.55, HITAM);
    }
  }

  // meja cokelat menempel tembok selasar selatan, di sebelah tiang (foto 966)
  function meja(u, t) {
    const K = [0.8, 0.9, 1.1],
      o = { b: 'kayudalam', serat: 't' };
    kotak(u, u + 0.55, t, t + 1.25, LT + 0.72, LT + 0.76, K, o);
    for (const q of [t + 0.02, t + 1.2])
      kotak(u + 0.02, u + 0.53, q, q + 0.03, LT + 0.02, LT + 0.72, K, { b: 'kayudalam' });
    kotak(u + 0.04, u + 0.06, t + 0.05, t + 1.2, LT + 0.2, LT + 0.72, K, o);
    kotak(u + 0.1, u + 0.5, t + 0.05, t + 1.2, LT + 0.6, LT + 0.72, K, o);
  }

  // rak pendek berisi mushaf bersampul hijau di kaki tiang selasar selatan (foto 952 dan 966)
  function rakMushaf(u, t) {
    const K = [0.32, 0.24, 0.22],
      o = { b: 'kayudalam' };
    for (const q of [t, t + 0.68]) kotak(u - 0.3, u, q, q + 0.02, LT + 0.02, LT + 0.72, K, o);
    kotak(u - 0.02, u, t, t + 0.7, LT + 0.02, LT + 0.72, K, o);
    for (const y of [0.06, 0.38, 0.7]) kotak(u - 0.3, u, t, t + 0.7, LT + y, LT + y + 0.02, K, o);
    for (const y of [0.08, 0.4])
      for (let q = t + 0.03, i = 0; q < t + 0.63; i++) {
        const l = 0.028 + 0.022 * undi(i, y * 100, 71),
          h = 0.2 + 0.04 * undi(i, y * 100, 72),
          w =
            undi(i, y * 100, 73) > 0.18
              ? cat('#2f7a4a').map(v => v * (0.7 + 0.6 * undi(i, y * 100, 74)))
              : cat('#8a2f2a');
        if (undi(i, y * 100, 75) > 0.08)
          kotak(u - 0.27 + 0.04 * undi(i, 76), u - 0.03, q, q + l, LT + y, LT + y + h, w);
        q += l + 0.004;
      }
  }

  kantor();
  rakMushaf(-13.72, -5.15);
  meja(-16.52, -7.1);
  loker(-13.68, -1, -10.25, -8.6, 5, 5, 401);
  loker(16.62, -1, 5.6, 7.4, 5, 5, 402);
  papan(4.0, 13.7);
}
