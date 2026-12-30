// Podium menara: pita jendela, gelang, teras, lantai dasar, tangga samping, dan kanopi cakram.
// Cara pakai: bangunPodium(bersama), dipanggil berurutan oleh ../buildings.js.
// Memakai fungsi busur dari menara.js.

export function bangunPodium(bersama) {
  const {
    C,
    muka,
    KA,
    oW,
    RB,
    wall,
    B,
    arc,
    geser,
    teduh,
    oU,
    ringUbin,
    abu,
    P,
    GR,
    ringFlat,
    cBawah,
    RK,
    KB,
    birai,
    pol,
    cyl,
    cMerah,
    face,
    box,
    PI,
    poly,
    R,
    beam,
  } = bersama;

  // ---- podium (tinggi garis dan jarak dari poros dihitung bersama dari tiga rekaman; selisih rata-rata 2-3 piksel)
  const E0 = 171.5,
    E1 = 186.5,
    sA0 = -180 + (E1 - 180),
    sB0 = E0,
    cUbin = C('#cdc3b4'),
    cUbin2 = C('#b9ad9b'); // bukaan pintu di ujung tangga (sudut)
  // sisi timur dan barat: tembok putih mundur, jendela, teras berubin, pagar atap
  muka(-KA, KA, oW, 11.5, 15.6, RB, { st: 3, kb: 0.7 });
  for (const [a, b] of [
    [108.2, 98.6],
    [96.9, 89.6],
    [88, 85.2],
    [79.8, 67.7],
    [65, 52],
    [49, 30],
    [27, 6],
  ])
    for (const m of [1, -1])
      wall(B.pita, m > 0 ? arc(b, a, geser(oW, 0.06), 1.6) : arc(-a, -b, geser(oW, 0.06), 1.6), 11.72, 14.35, {
        tu: 5.8,
        ...teduh(11.72, 14.35, 0.9, 0.3, 0.55, 0.5),
      });
  muka(-KA + 0.8, KA - 0.8, oU, 15.43, 18.18, RB, { tu: 10, st: 3 });
  ringUbin(-KA + 0.8, KA - 0.8, geser(oU, -0.4), oU, 18.18, abu(1.04), { tu: 10, st: 3 });
  wall(P, arc(-KA + 0.8, KA - 0.8, geser(oU, -0.4), 3), 15.6, 18.18, {
    inv: -1,
    tv: GR,
    c: abu(0.98),
    ...teduh(15.6, 18.18, 0.6, 0.6),
  });
  ringFlat(
    -KA + 0.8,
    KA - 0.8,
    geser(oW, -0.05),
    oU,
    15.43,
    cBawah.map(v => v * 0.42),
    -1,
    3,
    cBawah.map(v => v * 0.8),
  );
  ringUbin(
    -KA,
    KA,
    oW,
    0.72,
    11.55,
    cUbin2.map(v => v * 0.8),
    { st: 3, tu: 4.6, c2: cUbin },
  );
  wall(P, arc(-KA, KA, 0.72, 3), 11.55, 11.86, { inv: -1, tv: GR, c: abu(0.8) });
  ringUbin(-KA, KA, 0.72, 1.05, 11.86, abu(1.04), { st: 3 });
  muka(-KA, KA, 1.05, 10.1, 11.86, RK);
  // sisi parkiran: teras berubin krem langsung di kaki jendela, rata dengan bibir gelang kedua
  ringUbin(
    KA,
    KB,
    0.07,
    1.05,
    11.58,
    cUbin.map(v => v * 0.92),
    { c2: cUbin },
  );
  muka(KA, KB, 1.05, 10.1, 11.58, RK);
  birai(-180, 180, 1.05, 1.52, 9.86, 10.1);
  ringFlat(
    -180,
    180,
    0.98,
    1.52,
    9.86,
    cBawah.map(v => v * 0.4),
    -1,
    2.5,
    cBawah.map(v => v * 0.8),
  );
  wall(B.kisi, arc(sA0, sB0, 1.0, 1.5), 6.92, 9.86, { tu: 4.6, ...teduh(6.92, 9.86, 0.82, 0.35, 0.5, 0.7) }); // melingkar lewat timur
  // gelang terbawah: rak datar, muka licin, garis sambungan, muka berpanel
  ringUbin(sA0, sB0, 1.0, 2.0, 6.92, abu(0.8), { c2: abu(1.02) });
  wall(P, arc(sA0, sB0, 2.0, 2), 6.0, 6.92, { tv: GR, c: abu(1.02), ...teduh(6.0, 6.92, 0.92, 0.2) });
  wall(P, arc(sA0, sB0, 1.97, 2), 5.94, 6.01, { tv: GR, c: C('#55575a') });
  muka(sA0, sB0, 2.02, 4.74, 5.95, RK);
  ringFlat(
    sA0,
    sB0,
    -0.2,
    2.02,
    4.74,
    cBawah.map(v => v * 0.45),
    -1,
    2.5,
    cBawah.map(v => v * 0.85),
  );
  ringFlat(
    sA0,
    sB0,
    -6,
    -0.2,
    4.74,
    cBawah.map(v => v * 0.26),
    -1,
    3,
    cBawah.map(v => v * 0.45),
  );
  wall(P, arc(E0, E1, -2.5, 3), 5.5, 9.9, { tv: GR, c: C('#3a3631'), ...teduh(5.5, 9.9, 0.8, 1, 0.4, 1) });
  ringFlat(E0 - 3, E1 + 3, -2.6, 2.02, 5.6, C('#c2bfb8'));
  ringFlat(
    E0 - 3,
    E1 + 3,
    -2.6,
    2.02,
    5.3,
    cBawah.map(v => v * 0.5),
    -1,
  );
  for (const t of [E0, E1]) {
    const a = pol(t, -2.6),
      b = pol(t, 1.5);
    for (const w of [
      [a, b],
      [b, a],
    ])
      wall(P, w, 5.5, 9.9, { tv: GR, c: abu(0.95), smooth: false, ...teduh(5.5, 9.9, 0.8, 1, 0.55, 0.9) });
  }
  // lantai dasar: teras rendah bertingkat putih, kaca gelap mundur, ambang kelabu di atasnya
  wall(B.pita, arc(-180, 180, -2.4, 3), 0.95, 3.6, {
    tu: 6.72,
    c: [0.8, 0.8, 0.8],
    ...teduh(0.95, 3.6, 0.8, 0.5, 0.6, 0.6),
  });
  wall(P, arc(-180, 180, -2.36, 3), 3.6, 4.74, { tv: GR, c: abu(0.72), ...teduh(3.6, 4.74, 1, 1, 0.5, 0.8) });
  wall(P, arc(-180, 180, 0.05, 3), 0, 0.13, { tv: GR, c: C('#4b4e52') });
  wall(P, arc(-180, 180, 0.07, 3), 0.13, 0.52, { tv: GR, c: abu(0.98), ...teduh(0.13, 0.52, 0.7, 0.12) });
  ringFlat(-180, 180, -0.3, 0.07, 0.52, abu(0.6), 1, 3, abu(0.95));
  wall(P, arc(-180, 180, -0.24, 3), 0.52, 0.6, { tv: GR, c: C('#3c3e40') });
  wall(P, arc(-180, 180, -0.2, 3), 0.6, 0.95, { tv: GR, c: abu(1.0) });
  ringFlat(-180, 180, -0.55, -0.2, 0.95, abu(1.0), 1, 3);
  ringFlat(-180, 180, -2.4, -0.55, 0.94, C('#55524e'), 1, 3, C('#8d8983'));
  for (const [a, b] of [
    [109.3, 126.8],
    [-126.8, -109.3],
  ]) {
    const td = teduh(0, 4.74, 0.62, 0.5, 0.55, 0.7);
    wall(B.gelang, arc(a, b, -0.08, 2), 0, 4.74, { tu: 9.1, ...RB, ...td });
    wall(P, arc(a, b, -0.03, 2), 0, 0.34, { tv: GR, c: C('#5b5f64') });
    for (const t of [a, b]) {
      const p = pol(t, -0.08),
        q = pol(t, -4);
      wall(B.gelang, t === b ? [p, q] : [q, p], 0, 4.74, { tu: 9.1, ...RB, smooth: false, ...td });
    }
  }
  for (const [x, z] of [100.5, 88, 141.5, 157, 172, -100.5, -88, -141.5, -157, -172, 68, 45, 22, 0, -22, -45, -68].map(
    t => pol(t, 0),
  )) {
    cyl(P, x, 0, 1.35, z, 0.56, C('#d4d4d0'), 16, true, teduh(0, 1.35, 0.6, 0.35));
    cyl(P, x, 1.35, 4.74, z, 0.62, cMerah, 18, false, teduh(1.35, 4.74, 1, 1, 0.5, 0.7));
  }
  // tangga samping kecil ke teras lantai dasar + dinding rendah putih
  {
    const A = [23.7, -60.0],
      D2 = [24.8, -54.3],
      u = [0.965, 0.26];
    for (let i = 0; i < 5; i++) {
      const y = i * 0.19,
        p = k => [
          [A[0] + u[0] * 0.33 * k, A[1] + u[1] * 0.33 * k],
          [D2[0] + u[0] * 0.33 * k, D2[1] + u[1] * 0.33 * k],
        ],
        [a, b] = p(i),
        [c, d] = p(i === 4 ? 9 : i + 1);
      face(
        P,
        [
          [a[0], y, a[1]],
          [b[0], y, b[1]],
          [b[0], y + 0.19, b[1]],
          [a[0], y + 0.19, a[1]],
        ],
        C('#8f897f'),
        [-1, 0, 0],
      );
      face(
        P,
        [
          [a[0], y + 0.19, a[1]],
          [b[0], y + 0.19, b[1]],
          [d[0], y + 0.19, d[1]],
          [c[0], y + 0.19, c[1]],
        ],
        C('#c9c2b6'),
        [0, 1, 0],
      );
    }
    const r = Math.atan2(0.7, 3.1);
    box(P, 25.1, 0, -53.55, 3.3, 1.25, 0.3, r, abu(1.02), 'b', 0.75);
    box(P, 23.55, 0, -53.25, 0.5, 1.3, 0.9, r, abu(1.0), 'b', 0.75);
  }
  // kanopi cakram: beton krem berpelat, tepi lebih terang, garis jari-jari dari pangkal; tiga batang penahan
  {
    const n = 40,
      c = [22.4, -62.9],
      rr = (i, k) => [c[0] + 6.1 * k * Math.cos((i / n) * 2 * PI), c[1] + 6.4 * k * Math.sin((i / n) * 2 * PI)],
      q = Array.from({ length: n + 1 }, (_, i) => rr(i, 1)),
      ck = C('#777267'),
      cl = C('#8c867a');
    wall(P, q, 9.3, 9.65, { tv: GR, c: C('#a8a399') });
    poly(P, q.slice(0, n), 9.3, C('#b4b3ab'), -1);
    for (let i = 0; i < n; i++) {
      const [a, b] = [rr(i, 1), rr(i + 1, 1)],
        [d, e] = [rr(i, 0.925), rr(i + 1, 0.925)],
        k = R(0.95, 1.05);
      face(
        P,
        [
          [a[0], 9.65, a[1]],
          [b[0], 9.65, b[1]],
          [e[0], 9.65, e[1]],
          [d[0], 9.65, d[1]],
        ],
        cl,
        [0, 1, 0],
      );
      face(
        P,
        [
          [d[0], 9.65, d[1]],
          [e[0], 9.65, e[1]],
          [c[0], 9.65, c[1]],
          [c[0], 9.65, c[1]],
        ],
        ck.map(v => v * k),
        [0, 1, 0],
      );
    }
    for (let i = 0; i < 12; i++) {
      const t = PI * (0.52 + (0.96 * i) / 11),
        a = [c[0] + 4.5, c[1]],
        b = [c[0] + 5.6 * Math.cos(t), c[1] + 5.9 * Math.sin(t)],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]),
        x = (-(b[1] - a[1]) / l) * 0.035,
        z = ((b[0] - a[0]) / l) * 0.035;
      face(
        P,
        [
          [a[0] + x, 9.665, a[1] + z],
          [b[0] + x, 9.665, b[1] + z],
          [b[0] - x, 9.665, b[1] - z],
          [a[0] - x, 9.665, a[1] - z],
        ],
        C('#99938a'),
        [0, 1, 0],
      );
    }
    for (const [a, b] of [
      [
        [19, -59],
        [22.9, -59.2],
      ],
      [
        [18.4, -62.6],
        [22.2, -62.9],
      ],
      [
        [18.2, -66.2],
        [22.1, -66.7],
      ],
    ])
      beam(P, [a[0], 9.72, a[1]], [b[0], 11.1, b[1]], 0.2, abu(1.05));
  }

  // tangga lengkung, nama fakultas, dan rangka kanopi: lihat tempat/plaza.js
}
