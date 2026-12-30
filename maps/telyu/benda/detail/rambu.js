// Rambu jalan, papan larangan, dan kerucut.
export function rambuKerucut(bekal) {
  const { HTM, dalam, letak, pipa, cakram, lingkar, selatan, balok, PI, PTH, lempeng, T, putar, R } = bekal;
  // ---------- rambu tetap: cakram pada tiang, menghadap arah ry (0 = selatan)
  const rambu = (x, z, ry, jenis, h = 2.35, tiang = HTM, r = 0.3) =>
    dalam(letak(x, 0, z, ry), () => {
      pipa(
        [
          [0, 0, -0.03],
          [0, h - 0.02, -0.03],
        ],
        0.024,
        7,
        { c: tiang, g: 0.45, l: 0.2 },
      );
      dalam(letak(0, h - r, 0), () => cakram(r, { uv: jenis, g: 0.45 }, 26, { c: [0.33, 0.34, 0.35], g: 0.5, l: 0.5 }));
      pipa(lingkar(0, h - r, r, 26), 0.006, 4, { ulang: true, c: [0.5, 0.5, 0.5], g: 0.5, l: 0.4 });
    });
  rambu(24.7, -36.6, 0.12, 'biru', 2.3, [0.62, 0.62, 0.6]);
  selatan ? rambu(18.85, 17.15, 2.9, 'biru', 2.2) : rambu(20.35, 18.3, 2.9, 'biru', 2.2);
  rambu(32.2, -36.1, 0.42, 'masuk', 2.33);
  rambu(38.4, -24.2, 2.6, 'biru', 2.0);
  const GS = selatan ? [6.75, 38.7] : [7.95, 34.3];
  rambu(...GS, 2.62, 'biru', 2.15);
  dalam(letak(GS[0], 1.3, GS[1], 2.62), () => {
    balok(0, 0, 0, 0.4, 0.46, 0.012, { c: [0.035, 0.17, 0.42], g: 0.45 });
    dalam(letak(0, 0.05, 0.008), () => cakram(0.09, { c: [0.75, 0.8, 0.82], g: 0.5 }, 10));
    balok(0, -0.1, 0.008, 0.22, 0.05, 0.002, { c: [0.7, 0.76, 0.8], g: 0.5 });
  });
  // papan larangan bergambar di depan gedung listrik, bangku kayu pos jaga
  dalam(letak(-11.4, 0, 23.25, PI + 0.1), () => {
    for (const s of [-1, 1])
      pipa(
        [
          [s * 0.86, 0, -0.03],
          [s * 0.86, 2.65, -0.03],
        ],
        0.028,
        7,
        { ...PTH, tutup: true },
      );
    for (const s of [1, -1])
      dalam(letak(0, 1.98, 0), () =>
        lempeng(1.66, 1.25, s > 0 ? { uv: 'papan', g: 0.55 } : { c: [0.45, 0.44, 0.42], g: 0.6 }, 0.006 * s, s),
      );
  });
  // ---------- kerucut (pembatas airnya di tempat/basemen/pembatas-air.js)
  const kerucut = (x, z, r = 0, h = 0.68) =>
    dalam(letak(x, 0, z, r).scale(new T.Vector3(h / 0.72, h / 0.72, h / 0.72)), () => {
      const w = [0.56, 0.052, 0.022],
        q = { g: 0.55 },
        P = [0.7, 0.62, 0.56],
        kk = [0.1, 0.035, 0.022];
      balok(0, 0.016, 0, 0.36, 0.032, 0.36, { c: kk, g: 0.8 });
      for (const [a, b, k] of [
        [[0.128, 0.03], [0.072, 0.45], w],
        [[0.0715, 0.45], [0.054, 0.55], P],
        [[0.0535, 0.55], [0.026, 0.71], w],
      ])
        putar([a, b], 12, { ...q, c: k });
      putar(
        [
          [0.026, 0.71],
          [0.0, 0.706],
        ],
        12,
        { ...q, c: [0.05, 0.012, 0.01] },
      );
    });
  [
    [28.2, -36.35, 0.3, 0.62],
    [26.75, -33.6, 0.9, 0.56],
    [11.9, -52.2, 0.2, 0.62],
    ...(selatan
      ? [
          [6.95, 33.1, 0.5],
          [7.15, 34.5, 1.1],
          [7.3, 36.6, 0.2],
        ]
      : [
          [8.05, 30.3, 0.5],
          [8.75, 32.4, 1.1],
          [8.95, 33.4, 0.2],
        ]),
  ].forEach(q => kerucut(...q));
  // sembilan pembatas lama di jalan masuk basemen sudah tidak ada; angka acaknya tetap diambil supaya benda
  // sesudahnya tidak berubah
  for (let i = 0; i < 9; i++) R(0.86, 1.1);
}
