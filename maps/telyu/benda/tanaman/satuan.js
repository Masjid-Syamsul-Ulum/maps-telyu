// Tanaman satuan yang digabung ke satu mesh: glodokan, pisang, palem, hanjuang, juntai, agave.
// Rentang titiknya dicatat di userData.ganti supaya bisa diganti pohon utuh (tampilan/jarak/impor.js).
export function tanamanSatuan(bekal) {
  const {
    rig,
    tempel,
    menjariBesar,
    SOIL,
    PI,
    glodokan,
    R,
    kolomRimbun,
    pelepah,
    perduUngu,
    manggaan,
    menjariRig,
    V,
    cos,
    sin,
    pipa,
    kartu,
    pada,
    jepit,
    arah,
    tajukN,
    acak,
    derau,
    semak,
    jaring,
    G,
  } = bekal;
  // tanaman satuan
  const lain = rig(),
    ganti = { titik: [], daftar: [] },
    catat = f => {
      const a = lain.p.length / 3;
      f();
      ganti.titik.push([a, lain.p.length / 3]);
    }; // bagian yang nanti diganti tampilan/impostor.js: rentang titiknya, dan gantinya [jenis, x, y, z, lebar, tinggi, putaran, undian]
  catat(() => tempel(lain, menjariBesar, 13.05, SOIL, 8.85, 1, -PI / 6));
  ganti.daftar.push(['jari', 13.05, SOIL, 8.85, 1.42, 1.5, -PI / 6, 0.4]);
  for (const [x, z, h, n] of [
    [-4, 25.8, 3.3],
    [-7.5, 26.8, 3.6],
    [-10.9, 27.6, 5.1],
    [-11.8, 25.3, 3.6],
    [-15.1, 26.4, 5.5, 14],
    [-12.6, 32, 4.2],
    [6.6, 35.6, 5.2],
  ])
    tempel(lain, glodokan(h, n || 8), x, 0, z, 1, R(0, 6));
  tempel(lain, kolomRimbun(6.5, 0.34, 2.4), 1, 0, 37.8);
  const pisang = pelepah('pisang', 11, 1.75, 0.28, 0.8, 0.5, 1.25),
    palem = pelepah('palem', 15, 1.9, 0.36, 1.5, 0.1, 1.15),
    hanjuang = perduUngu(1.5, 6);
  for (const [x, z, s] of [
    [22.7, 33.5, 1.4],
    [31.5, 36, 1.4],
    [33.2, 38, 1.2],
    [-61, 27, 2.1],
    [-63, 28.2, 1.9],
    [-60.4, 29, 1.7],
    [-63.8, 26.4, 1.6],
  ])
    tempel(lain, pisang, x, 0, z, s, R(0, 6), x < 0 ? [0.2, 0.2, 0.15] : [0.42, 0.4, 0.32]);
  for (const [x, z, s] of [
    [5.8, 38.6, 1.1],
    [3.2, 41.5, 1.25],
    [-1, 40, 1],
    [7.4, 42, [0.85, 2.15, 0.85]],
  ])
    tempel(lain, palem, x, 0, z, s, R(0, 6), [0.25, 0.22, 0.37]);
  for (const [x, z, s] of [
    [-18.4, 24.6, 1.25],
    [-1.6, 24, 1.3],
    [-18.6, 26.7, 1.3],
    [-18.3, 28.4, 1.4],
    [-12.6, 32.1, 0.8],
    [-7.2, 31.7, 0.8],
    [-16.5, 31.9, 0.8],
    [-20.8, 30, 1.3],
    [-17, 29.6, 1.1],
    [-10.3, 29.4, 0.62],
    [-11.3, 29.1, 0.74],
  ])
    tempel(lain, hanjuang, x, 0, z, s, R(0, 6));
  tempel(lain, manggaan(), 3.9, 0, 26, 1, 0, [0.5, 0.5, 0.5]);
  // anakan pohon berdaun panjang di ujung pulau kiri, dan tanaman berduri berbunga merah di pulau dekat mobil
  tempel(
    lain,
    menjariRig(
      [
        [
          [
            [0, -0.05, 0],
            [0.03, 0.8, 0],
            [-0.02, 1.5, 0.02],
            [0.04, 2.3, 0],
          ],
          0.022,
          0.01,
        ],
      ],
      [
        [-0.22, 1.72, 0.05, 0.45],
        [0.06, 2.42, 0, 0.4],
      ],
      13,
    ),
    -9.95,
    0.1,
    14.5,
    1,
    2.3,
  );
  const juntai = (yaw, k, P, dari, bunga) => {
    const X = 14.17,
      Z = 8.45,
      J = P.map(([s, y]) => V(X + cos(yaw) * s * k, 0.1 + y * k, Z + sin(yaw) * s * k)),
      n = (P.at(-1)[0] * k * 12 + 2) | 0;
    pipa(lain, J, 0.008, 0.0025, 4, 'kulit1', [0.8, 0.66, 0.6], 0.02);
    for (let i = 0; i < n; i++) {
      const t = dari + ((1 - dari) * (i + R(-0.3, 0.3))) / n,
        a = R(0, 6.3),
        L = R(0.09, 0.14),
        c = R(0.55, 0.82),
        q = R(1, 1.35);
      kartu(
        lain,
        pada(J, jepit(t, 0, 0.999)),
        arah(a, R(-1.5, -0.6)).multiplyScalar(L),
        V(-sin(a), R(-0.3, 0.3), cos(a)).multiplyScalar(L * 0.5),
        'tunas',
        tajukN(X, -0.2, Z, 1, 0.4),
        [c * q, c * (1 + (q - 1) * 0.7), c],
        { sisi: 'T', goyang: 0.03 },
      );
    }
    for (let i = 0; i < bunga; i++) {
      const a = R(0, 6.3),
        L = R(0.07, 0.1);
      kartu(
        lain,
        J.at(-1)
          .clone()
          .add(V(R(-0.05, 0.05), R(-0.02, 0.06), R(-0.05, 0.05))),
        arah(a, R(-0.9, -0.2)).multiplyScalar(L),
        V(-sin(a), R(-0.4, 0.4), cos(a)).multiplyScalar(L * 0.5),
        'bunga',
        tajukN(X, 0.2, Z, 0.8, 0.3),
        [1, 1, 1],
        { sisi: 'T', goyang: 0.03 },
      );
    }
  };
  const lengkung = [
    [0, 0],
    [0.1, 0.29],
    [0.18, 0.54],
    [0.25, 0.65],
    [0.37, 0.78],
    [0.54, 0.88],
    [0.78, 1.0],
    [1.01, 1.04],
    [1.37, 0.98],
    [1.6, 0.86],
  ];
  juntai(0.52, 1, lengkung, 0.22, 0);
  juntai(3.3, 0.72, lengkung, 0.2, 1);
  juntai(-1.2, 0.85, lengkung, 0.25, 0);
  for (const [a, k] of [
    [3.7, 0.8],
    [3.3, 0.66],
    [0.5, 0.85],
    [1.9, 0.6],
    [-0.6, 0.7],
    [5.2, 0.9],
  ])
    juntai(
      a,
      k,
      [
        [0, 0],
        [0.03, 0.3],
        [0.12, 0.55],
        [0.3, 0.7],
      ],
      0.3,
      2,
    );
  tempel(
    lain,
    menjariRig(
      [
        [
          [
            [0, -0.05, 0],
            [0.05, 0.35, 0],
            [0.02, 0.8, 0.04],
          ],
          0.02,
          0.012,
        ],
        [
          [
            [0.05, 0, 0.05],
            [0.2, 0.4, 0.1],
            [0.32, 0.75, 0.12],
          ],
          0.016,
          0.01,
        ],
        [
          [
            [-0.05, 0, 0],
            [-0.22, 0.38, -0.06],
            [-0.3, 0.62, -0.1],
          ],
          0.016,
          0.01,
        ],
      ],
      [
        [0.02, 1.02, 0.04, 0.4],
        [0.38, 0.95, 0.14, 0.36],
        [-0.36, 0.84, -0.12, 0.34],
      ],
      14,
    ),
    17.3,
    0.1,
    -24,
    1.1,
    1,
  );
  // dua jalur tanaman di sepanjang selokan asrama: daun pita gelap, lalu pacing kuning-hijau
  catat(() => {
    for (let z = -84; z < 10; z += 0.58) {
      const x = -21.3 + R(-0.16, 0.16),
        a = R(0, 6.3),
        k = R(0.72, 1.1),
        H = R(0.62, 0.95);
      for (let i = 0; i < 2; i++) {
        const b = a + i * 1.5;
        kartu(
          lain,
          V(x, -0.05, z),
          V(R(-0.12, 0.12), H, R(-0.12, 0.12)),
          V(cos(b) * 0.46, 0, sin(b) * 0.46),
          'pita',
          tajukN(x, -0.6, z, 0.9, 0.3),
          [k, k, k],
          { sisi: 'B', goyang: 0.02, kb: 0.4 },
        );
      }
      ganti.daftar.push(['selokan', x, 0, z, 0.62 * k + 0.18, H * 1.05, a, acak((z * 37) | 0, 3)]);
    }
    for (let z = -84; z < 5; z += R(0.6, 1.5)) {
      if (derau(z * 0.23, 5) < 0.4) continue;
      const x = -20.15 + R(-0.14, 0.14),
        Z = z + R(-0.25, 0.25),
        k = R(0.62, 0.95),
        H = R(0.95, 1.5),
        a = R(0, 6.3);
      for (let i = 0; i < 3; i++) {
        const b = a + i * 1.05;
        kartu(
          lain,
          V(x, -0.05, Z),
          V(R(-0.2, 0.2), H, R(-0.2, 0.2)),
          V(cos(b) * 0.62, 0, sin(b) * 0.62),
          'heli',
          tajukN(x, -0.4, Z, 1, 0.3),
          [k * 0.74, k * 0.7, k * 0.8],
          { sisi: 'B', goyang: 0.025, kb: 0.42 },
        );
      }
      ganti.daftar.push(['selokan', x, 0, Z, 0.7 * k + 0.3, H * 1.15, a, acak((z * 41) | 0, 7)]);
    }
  });
  // gulma dan perdu ungu di kaki pagar hitam
  const WR = [
      [28.78, -22.75],
      [28, -19.94],
      [27.06, -13.69],
      [25.81, -3.69],
      [24.25, 6],
      [23, 15.06],
      [21.75, 22.9],
    ],
    ungu = perduUngu(3.6, 8);
  for (let i = 0; i < WR.length - 1; i++) {
    const [a, b] = [WR[i], WR[i + 1]],
      L = Math.hypot(b[0] - a[0], b[1] - a[1]),
      dx = (b[0] - a[0]) / L,
      dz = (b[1] - a[1]) / L;
    for (let s = 0; s < L; s += R(0.22, 0.6)) {
      const o = R(0.1, 0.42),
        x = a[0] + dx * s - dz * o,
        z = a[1] + dz * s + dx * o,
        H = R(0.14, 0.42),
        t = R(0, 3),
        k = R(0.8, 1.15);
      kartu(
        lain,
        V(x, 0.1, z),
        V(R(-0.05, 0.05), H, R(-0.05, 0.05)),
        V(cos(t) * H * 0.55, 0, sin(t) * H * 0.55),
        'gulma',
        tajukN(x, -0.5, z, 1, 0.3),
        [k * 1.02, k, k],
        { sisi: 'B', goyang: 0.01, kb: 0.5 },
      );
    }
  }
  for (const [x, z, s] of [
    [27.5, -17, 0.9],
    [27.2, -15.4, 1.05],
    [26.8, -13.8, 1.12],
    [26.55, -12.2, 1.0],
    [26.3, -10.4, 1.1],
    [26.1, -8.8, 0.85],
  ])
    tempel(lain, ungu, x, 0.1, z, s, R(0, 6), [0.95, 0.95, 1]);
  // runcing (agave) di median, palem kecil di ujung pulau, tanaman berduri berbunga merah di pulau dekat mobil
  const agave = semak('runcing', 5, 0.62, 0.03, [1, 1, 1], 0.7),
    kecil = pelepah('palem', 9, 0.85, 0.16, 0.35, 0.3, 1.2, 0.03);
  tempel(lain, agave, 16.75, 0.1, -55.7, 1.2, 0);
  tempel(lain, agave, 23.6, 0.1, -44.9, 0.65, 1);
  tempel(lain, kecil, 10.9, 0.1, -44.2, 1.2, 0);
  tempel(lain, kecil, 23.2, 0.1, -39.4, 1.1, 2);
  jaring('lain', lain, true);
  G.userData.ganti = ganti;
}
