// Ruang salat Masjid Syamsul Ulum, dilihat dari dalam: lantai kayu, dinding kiblat putih dengan mihrab hijau, dan balkon
// lantai dua. Dari foto 360 di dalam masjid. Dipanggil masjid.js dengan alat gambarnya: ruangSalat({ D, F, msu, … }).
export function ruangSalat({ hp, D, F, LT, C, rinci, msu, petak, kotak, titik3, runcing, undi }) {
  const R = 13.6,
    B = -11.3,
    PL = 9,
    dari = (u0, t0, u1, t1) => F.depan(msu(u0, t0), msu(u1, t1)),
    ABU = '#7d8990',
    PUTIH = '#d3d6d4';
  D.plat(petak(-R, R, B, R), LT + 0.012, '#a3521a', { b: 'parket' });
  D.plat(petak(-R, R, B, R), PL, '#74392a', { turun: true });
  if (!hp) {
    for (let u = -12; u <= 12; u += 2) D.balok(titik3(u, B, PL - 0.1), titik3(u, R, PL - 0.1), 0.16, '#5c2b20');
    for (let t = -10; t <= 12; t += 2) D.balok(titik3(-R, t, PL - 0.12), titik3(R, t, PL - 0.12), 0.16, '#5c2b20');
  }
  for (const u of [-8.2, 0, 8.2])
    for (const t of [-8, 0, 8])
      kotak(u - 0.25, u + 0.25, t - 0.25, t + 0.25, PL - 0.24, PL - 0.2, '#fffdf2', { bawah: true });
  const q = dari(-R, B, R, B),
    c = q.L / 2,
    polos = (f, a, b, v0, v1, w, maju = 0) => f(a, b, v0, v1, w, { b: 'tembok', maju });
  polos(q, 0, c - 2, LT, 8.3, PUTIH);
  polos(q, c + 2, q.L, LT, 8.3, PUTIH);
  polos(q, c - 2, c + 2, 7.6, 8.3, PUTIH);
  q.kotak(c - 2.3, c + 2.3, 3.5, 7.7, 0.3, '#dfe1de');
  polos(q, c - 2, c + 2, LT, 3.5, '#2f5a2a', -0.2);
  if (!hp)
    for (let i = 0; i < 60; i++) {
      const a = c - 1.9 + 3.6 * undi(i, 1),
        v = LT + 2.6 * undi(i, 2),
        k = 0.5 + undi(i, 3);
      q(a, a + 0.24, v, v + 0.2, [0.05 * k, 0.16 * k, 0.035 * k], { maju: -0.17 + 0.0015 * i });
    }
  // sisi dalam dua menara sudut
  polos(dari(R - 0.04, B, R - 0.04, -11), 0, -11 - B, LT, 8.3, '#c9bfad');
  polos(dari(0.04 - R, -11, 0.04 - R, B), 0, -11 - B, LT, 8.3, '#c9bfad');
  polos(dari(R - 0.04, 11, R - 0.04, R), 0, R - 11, LT, 8.3, '#c9bfad');
  polos(dari(0.04 - R, R, 0.04 - R, 11), 0, R - 11, LT, 8.3, '#c9bfad');
  polos(dari(R, R - 0.04, 11, R - 0.04), 0, R - 11, LT, 8.3, '#c9bfad');
  polos(dari(-11, R - 0.04, -R, R - 0.04), 0, R - 11, LT, 8.3, '#c9bfad');
  // panel putih melengkung ke dalam ruang, bertiang abu
  for (const [a, b] of [
    [0.35, 5.1],
    [5.8, 11.1],
    [q.L - 11.1, q.L - 5.8],
    [q.L - 5.1, q.L - 0.35],
  ]) {
    const n = hp ? 3 : 8,
      e = i => 0.12 + 0.5 * Math.sin((Math.PI * i) / n),
      u = i => a + ((b - a) * i) / n;
    for (let i = 0; i < n; i++)
      D.bidang(
        'tembok',
        [
          F.L3(q, u(i), e(i), LT),
          F.L3(q, u(i + 1), e(i + 1), LT),
          F.L3(q, u(i + 1), e(i + 1), 7.5),
          F.L3(q, u(i), e(i), 7.5),
        ],
        q.N,
        C(PUTIH, 0.94 + 0.06 * Math.sin((Math.PI * (i + 0.5)) / n)),
      );
    D.plat(
      Array.from({ length: n + 1 }, (_, i) => q.titik(u(i), e(i))),
      7.5,
      PUTIH,
    );
  }
  F.kolom(q, [0.15, 5.45, 11.35, q.L - 11.35, q.L - 5.45, q.L - 0.15], LT, 8.3, {
    lebar: 0.42,
    tonjol: 0.4,
    warna: ABU,
  });
  // balkon tiga sisi. Kebanyakan terbuka: selatan berpagar besi tipis, timur berpagar kayu berkain kuning; hanya ujung utara
  // dekat dinding kiblat yang disekat bingkai kayu berkaca
  const W = 16.45;
  for (const [sisi, f, g] of [
    ['U', dari(R, -11, R, 11), dari(W, -11, W, 11)],
    ['S', dari(-R, 11, -R, -11), dari(-W, 11, -W, -11)],
    ['T', dari(11, R, -11, R), dari(W, W, -W, W)],
  ]) {
    const L = f.L,
      m = g.L / 2;
    // dinding belakang balkon dengan jendela runcing yang sama seperti dari luar
    polos(g, 0, g.L, 4.8, 8.9, '#cfcdc3');
    for (let i = 0; i < 4; i++) {
      const u = m - 8.25 + i * 5.5;
      runcing(g, u, 1.35, 5.1, 6.6, 7.6, { kaca: '#aebfba' });
      if (!hp) for (const e of [-1.45, 1.45]) runcing(g, u + e, 0.8, 5.1, 6.1, 6.8, { kaca: '#aebfba' });
    }
    polos(f, 0, L, 4.05, 4.8, '#d9d4c6', 0.05);
    polos(f, 0, L, 7.45, 8.3, '#dcd8cb', 0.05);
    // pagar dari a sampai b
    const sekat = sisi === 'U' ? 7.2 : 0;
    if (sekat) rinci.sekatKayu(f, 0.1, sekat, 4.8, 7.45);
    if (sisi === 'T') {
      f.kotak(0, L, 4.8, 5.3, 0.08, '#5c3324', { mulai: -0.1 });
      // kain kuning berlipit
      if (hp) polos(f, 0.2, L - 0.2, 5.3, 5.75, '#b8932f');
      else
        for (let u = 0.2; u < L - 0.3; u += 0.16)
          polos(f, u, u + 0.16, 5.3, 5.75, undi(u, 3) > 0.5 ? '#c49c34' : '#a07c25');
      f.kotak(0, L, 5.75, 5.8, 0.08, '#5c3324', { mulai: -0.1 });
    } else {
      for (const v of hp ? [5.75] : [5.05, 5.3, 5.55, 5.8])
        D.balok(F.L3(f, sekat, -0.05, v), F.L3(f, L, -0.05, v), 0.045, '#4a4d4c');
      for (let u = sekat; u <= L; u += hp ? 3.6 : 1.8)
        D.balok(F.L3(f, u, -0.05, 4.8), F.L3(f, u, -0.05, 5.8), 0.05, '#4a4d4c');
    }
    // f.kotak tidak bermuka belakang, padahal tiang ini terlihat juga dari bawah balkon
    const blk = F.depan(f.titik(L), f.titik(0));
    for (const u of [0.25, L * 0.27, L * 0.73, L - 0.25]) {
      f.kotak(u - 0.21, u + 0.21, LT, 8.4, 0.42, ABU, { mulai: -0.12 });
      polos(blk, L - u - 0.21, L - u + 0.21, LT, 8.4, ABU, 0.12);
    }
  }
  // lantai dan langit-langit balkon
  for (const q of [
    [R, W, -11, 11],
    [-W, -R, -11, 11],
    [-W, W, R, W],
  ]) {
    D.plat(petak(...q), 4.8, '#a3521a', { b: 'parket' });
    D.plat(petak(...q), 7.9, '#74392a', { turun: true });
  }
  // jendela atas tepat di bawah langit-langit: garis terang keliling
  for (const f of [q, dari(R, B, R, R), dari(-R, R, -R, B), dari(R, R, -R, R)]) {
    f(0, f.L, 8.3, PL, '#f3f1e8', { maju: 0.02 });
    if (!hp) for (let u = 0.6; u < f.L; u += 0.9) f(u - 0.05, u + 0.05, 8.3, PL, '#8c8b84', { maju: 0.03 });
  }
  rinci.ruang(q);
  rinci.balkon();
  // pembatas kayu saf wanita di sudut tenggara
  kotak(-13.3, -5.7, 5.9, 6, LT, LT + 1.25, '#5c3324');
  kotak(-5.8, -5.7, 6, 13.2, LT, LT + 1.25, '#5c3324');
}

// Untuk game: halamannya tidak pernah masuk ke masjid, jadi yang dibuat hanya yang kelihatan lewat pintu dan sekat kacanya dari halaman:
// lantai, dinding kiblat dengan mihrabnya, muka balkon, dan bidang gelap di belakangnya. Bahannya sama dengan ruangSalat
export function ruangTampak({ D, F, LT, msu, petak }) {
  const R = 11.05,
    W = 16.45,
    B = -16.55,
    PL = 9,
    ABU = '#7d8990',
    PUTIH = '#d3d6d4',
    dari = (u0, t0, u1, t1) => F.depan(msu(u0, t0), msu(u1, t1)),
    polos = (f, a, b, v0, v1, w, maju = 0) => f(a, b, v0, v1, w, { b: 'tembok', maju });
  for (const q of [
    [-R, R, B, R],
    [R, 13.6, -11, 11],
    [-13.6, -R, -11, 11],
    [-R, R, R, 13.6],
  ])
    D.plat(petak(...q), LT + 0.012, '#a3521a', { b: 'parket' });
  D.plat(petak(-W, W, B, W), PL, '#74392a', { turun: true });
  const q = dari(-R, B, R, B),
    c = q.L / 2;
  polos(q, 0, c - 2, LT, PL, PUTIH);
  polos(q, c + 2, q.L, LT, PL, PUTIH);
  polos(q, c - 2, c + 2, 3.5, PL, PUTIH);
  polos(q, c - 2, c + 2, LT, 3.5, '#2f5a2a', -0.2);
  F.kolom(q, [0.15, 4.6, 8.9, q.L - 8.9, q.L - 4.6, q.L - 0.15], LT, 8.3, { lebar: 0.42, tonjol: 0.4, warna: ABU });
  polos(dari(R - 0.04, B, R - 0.04, -11), 0, -11 - B, LT, PL, '#c9bfad');
  polos(dari(0.04 - R, -11, 0.04 - R, B), 0, -11 - B, LT, PL, '#c9bfad');
  for (const [f, g] of [
    [dari(R, -11, R, R), dari(W, -11, W, 11)],
    [dari(-R, R, -R, -11), dari(-W, 11, -W, -11)],
    [dari(R, R, -R, R), dari(W, W, -W, W)],
  ]) {
    polos(g, 0, g.L, 4.8, PL, '#cfcdc3');
    polos(f, 0, f.L, 4.05, 5.8, '#d9d4c6', 0.05);
    const L = f.L,
      blk = F.depan(f.titik(L), f.titik(0));
    for (const u of [0.25, L * 0.27, L * 0.73, L - 0.25]) {
      f.kotak(u - 0.21, u + 0.21, LT, 8.4, 0.42, ABU, { mulai: -0.12 });
      polos(blk, L - u - 0.21, L - u + 0.21, LT, 8.4, ABU, 0.12);
    }
  }
}
