// Rincian di sekitar lapangan beton selatan parkiran TULT dan halaman asrama 12 dan 10: pagar kawat, gudang krem, kios, pagar pipa, garis lintasan,
// noda genangan, dan rumah kampung di balik tembok. Letak dan warna dari rekaman 23 Juli dan 17 Agustus 2026. Hanya
// Tinggi dan Ultra (dipanggil timur.js).
const h = (...q) => {
  const v = Math.sin(q.reduce((t, a, i) => t + a * (12.99 + 47.1 * i), 5.1)) * 43758.5;
  return v - Math.floor(v);
};
const potong = (p, d) => {
  const o = [];
  for (let i = 1; i < p.length; i++) {
    const [a, b] = [p[i - 1], p[i]],
      L = Math.hypot(b[0] - a[0], b[1] - a[1]),
      n = Math.max(1, Math.round(L / d));
    for (let k = i > 1 ? 1 : 0; k <= n; k++) o.push([a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]);
  }
  return o;
};
// sumbu gudang krem (tempat/tult/)
const GD = (a, e) => [-19.3 + a * Math.cos(0.04) + e * Math.sin(0.04), 35.6 - a * Math.sin(0.04) + e * Math.cos(0.04)];

export function selatanLot(D) {
  // pagar kawat las di antara tanaman selokan dan setapak asrama
  {
    const p = potong(
        [
          [-19.8, -76],
          [-20.4, -52],
          [-21, -30],
          [-21.3, -20],
          [-21.65, 9.4],
        ],
        2.4,
      ),
      W = '#8d968f';
    p.forEach(([x, z], i) => D.tabung(x, z, 0.03, 0, 1.72 + 0.05 * h(i), W, { n: 5, tutup: false }));
    for (let i = 1; i < p.length; i++)
      for (const y of [0.12, 0.42, 0.72, 1.02, 1.32, 1.62])
        D.balok(
          [p[i - 1][0], y + 0.02 * h(i, y), p[i - 1][1]],
          [p[i][0], y + 0.02 * h(i + 1, y), p[i][1]],
          y > 1.6 ? 0.022 : 0.013,
          W,
        );
  }
  // gudang krem: pintu papan, kipas buang, talang, bibir dak, kanopi seng berkarat
  const f = D.mukaKe([GD(-11.8, 3.72), GD(11.8, 3.72), GD(11.8, -3.72), GD(-11.8, -3.72)], 0);
  for (const u of [13.6, 21.1]) {
    f.kotak(u - 1.05, u + 1.05, 0.05, 2.42, 0.05, '#6f655a', { mulai: 0.14 });
    for (const e of [0, 1]) {
      f.kotak(u - 0.96 + e * 0.98, u - 0.02 + e * 0.98, 0.06, 2.32, 0.05, e ? '#6b3a2a' : '#74402e', { mulai: 0.16 });
      f(u - 0.8 + e * 0.98, u - 0.18 + e * 0.98, 0.3, 1.05, '#5a3024', { maju: 0.216 });
      f(u - 0.8 + e * 0.98, u - 0.18 + e * 0.98, 1.25, 2.1, '#5e3326', { maju: 0.216 });
    }
  }
  for (const u of [10.2, 13.6, 17.4, 21.1]) {
    const [x, z] = f.titik(u, 0.14);
    D.balok([x, 2.78, z], [x, 2.78, z + 0.12], 0.42, '#55514a');
    D.balok([x, 2.78, z + 0.02], [x, 2.78, z + 0.14], 0.28, '#17181a');
  }
  for (const u of [0.3, 9.1, 15.6, 23.2]) {
    f.kotak(u, u + 0.09, 0.1, 3.75, 0.09, '#b9b2a0', { mulai: 0.14 });
    f(u - 0.12, u + 0.3, 0, 0.9, '#8f8873', { maju: 0.135 });
  }
  for (let i = 0; i < 26; i++) {
    const u = 0.6 + 22.6 * h(i, 1),
      t = 0.4 + 1.6 * h(i, 2);
    f(u, u + 0.02 + 0.07 * h(i, 3), 3.75 - t, 3.75, i % 3 ? '#b3ab99' : '#9b9482', { maju: 0.012 });
  }
  {
    const L = [GD(-12.25, -4.15), GD(12.25, -4.15), GD(12.25, 4.15), GD(-12.25, 4.15)];
    for (let i = 0; i < 4; i++)
      D.balok([L[i][0], 4.1, L[i][1]], [L[(i + 1) % 4][0], 4.1, L[(i + 1) % 4][1]], 0.16, '#a49c8c', { h: 0.14 });
  }
  for (const [a, e, w, d, t] of [
    [-6, 1.4, 0.9, 0.7, 0.5],
    [4, -1.8, 1.3, 0.9, 0.35],
    [8.6, 0.6, 0.5, 0.5, 0.8],
  ]) {
    const [x, z] = GD(a, e);
    D.kotak(x, z, w, d, 4.0, 4.05 + t, 0.04, '#8f887b');
  }
  for (const e of [-1.2, 2.1])
    D.balok(
      [...GD(-11, e)].flatMap((v, i) => (i ? [4.12, v] : [v])),
      [...GD(10, e + 0.6)].flatMap((v, i) => (i ? [4.12, v] : [v])),
      0.06,
      '#8a8a84',
    );
  for (let i = 0; i < 11; i++) {
    const a0 = -12.2 + i * 0.82,
      k = ['#7c4334', '#6a372b', '#8a5040', '#74463a'][Math.floor(4 * h(i, 5))],
      y = q => 3.02 - 0.16 * q + 0.03 * h(i, 6),
      P = [GD(a0, 3.9), GD(a0 + 0.87, 3.9), GD(a0 + 0.87, 7.3 + 0.2 * h(i, 7)), GD(a0, 7.3 + 0.2 * h(i, 7))],
      Q = d => [
        [P[0][0], y(0) - d, P[0][1]],
        [P[1][0], y(0) - d, P[1][1]],
        [P[2][0], y(3.4) - d, P[2][1]],
        [P[3][0], y(3.4) - d, P[3][1]],
      ];
    D.bidang('seng', Q(0), [0, 1, 0], DW(k));
    D.bidang('tembok', Q(0.03), [0, -1, 0], [0.05, 0.04, 0.035]);
  }
  for (const a of [-12, -8.2, -3.6]) {
    const [x, z] = GD(a, 7.1);
    D.tabung(x, z, 0.045, 0, 2.5, '#8b8078', { n: 6 });
  }
  {
    const A = GD(-12.2, 7.1),
      B = GD(-3.4, 7.1);
    D.balok([A[0], 2.47, A[1]], [B[0], 2.47, B[1]], 0.07, '#7a5a4e');
  }
  for (let i = 0; i < 6; i++) {
    const [x, z] = GD(-11.4 + i * 1.35, 4.3 + 0.5 * h(i, 9));
    D.kotak(
      x,
      z,
      0.5 + 0.6 * h(i, 8),
      0.5,
      0,
      0.4 + 0.8 * h(i, 11),
      h(i) * 0.6,
      ['#5b4b3d', '#3e4a55', '#8a8578', '#6a3a2c'][i % 4],
    );
  }
  // kios biru di bawah kanopi putih
  {
    const p = D.sudut(-4.7, 37.0, 3.7, 2.4, -0.04);
    D.dinding(p, 0, 2.3, ['#3a6d92', '#2f5f84', '#3a6d92', '#2f5f84']);
    D.plat(p, 2.3, '#6e7a80');
    for (const i of [2]) {
      const g = D.mukaKe(p, i);
      g(0.3, 2.4, 0.95, 1.95, '#14181b');
      g.kotak(0.2, 2.5, 0.86, 0.94, 0.4, '#a9a296');
      g(2.7, 3.4, 0.05, 2.0, '#1f3f58', { maju: 0.03 });
      g(0.35, 2.2, 0.15, 0.75, '#7fa3b5', { maju: 0.03 });
    }
  }
  // pagar pipa berkarat keliling lapangan, dengan celah masuk
  const pipa = (P, W = '#8a5145') => {
    const q = potong(P, 2.2);
    q.forEach(([x, z], i) => D.tabung(x, z, 0.032, 0, 1.06, W, { n: 6 }));
    for (let i = 1; i < q.length; i++)
      for (const y of [0.52, 1.02])
        D.balok([q[i - 1][0], y, q[i - 1][1]], [q[i][0], y + 0.012 * h(i, y), q[i][1]], 0.05, W);
  };
  pipa([
    [5.7, 42.2],
    [5.1, 47.6],
    [3.3, 56.8],
    [1.2, 70.3],
    [0.2, 76],
  ]);
  pipa([
    [-24.2, 41.6],
    [-14.5, 41.7],
  ]);
  pipa([
    [-11.6, 41.75],
    [2.6, 41.9],
  ]);
  pipa([
    [-30.6, 49.6],
    [-30.7, 73],
    [-29.1, 75.6],
    [-26, 76.9],
    [-15, 76.8],
  ]);
  pipa([
    [-11, 76.7],
    [-3, 76.5],
  ]);
  // tiga garis lintasan lari yang pudar di jalur melengkung keliling lapangan
  for (const d of [1.2, 2.5, 3.8]) {
    const P = potong(
      [
        [-30.9 - d, 49],
        [-30.9 - d, 70],
        [-30.6 - d * 0.92, 73.6 + d * 0.3],
        [-28.6 - d * 0.6, 76.6 + d * 0.75],
        [-25.6 - d * 0.1, 77.4 + d],
        [-3, 77.2 + d],
      ],
      1.5,
    );
    for (let i = 1; i < P.length; i++) {
      if (h(i, d) < 0.22) continue;
      const [a, b] = [P[i - 1], P[i]],
        L = Math.hypot(b[0] - a[0], b[1] - a[1]),
        n = [(-(b[1] - a[1]) / L) * 0.035, ((b[0] - a[0]) / L) * 0.035];
      D.plat(
        [
          [a[0] - n[0], a[1] - n[1]],
          [b[0] - n[0], b[1] - n[1]],
          [b[0] + n[0], b[1] + n[1]],
          [a[0] + n[0], a[1] + n[1]],
        ],
        0.034,
        h(i, d, 2) < 0.4 ? '#8f8b82' : '#a9a69c',
        { b: 'hias' },
      );
    }
  }
  // rumah kampung di balik tembok jalan
  const rumah = (x, z, w, d, r, t, dinding, atap1, atap2, naik) => {
    const p = D.sudut(x, z, w, d, r);
    D.dinding(p, -0.3, t, dinding);
    D.dinding(D.geser(p, 0.02), -0.3, 0.35, '#6f695f');
    D.limas(p, t, naik, atap1, { pelana: true, ujung: dinding, lebih: 0.55, b: atap1[1] === 's' ? 'seng' : 'genteng' });
    const c = Math.cos(r),
      s = Math.sin(r),
      q = D.sudut(x - s * -(d / 2 + 1.5), z + c * (d / 2 + 1.5), w * 0.92, 3, r);
    D.dinding(q, -0.3, t - 0.55, dinding);
    D.limas(q, t - 0.55, naik * 0.45, atap2, { pelana: true, ujung: dinding, lebih: 0.4, sejajar: 0 });
    for (const i of [1, 3]) {
      const g = D.mukaKe(p, i),
        L = g.L;
      g(L * 0.3, L * 0.3 + 1.2, 0.9, 2, '#1d2225', { b: 'kaca' });
      g.kotak(L * 0.3 - 0.1, L * 0.3 + 1.3, 2.12, 2.18, 0.5, '#8b8880');
      g(L * 0.72, L * 0.72 + 0.85, -0.1, 1.98, i === 1 ? '#5c4030' : '#3f5560');
      g.kotak(L - 0.4, L - 0.32, 0, t, 0.08, '#9a9a94');
      g.kotak(-0.3, L + 0.3, t - 0.06, t + 0.06, 0.12, '#7d807f', { mulai: 0.5 });
      g.kotak(L * 0.12, L * 0.12 + 0.7, 1.5, 2.0, 0.3, '#c9c8c2');
      for (let k = 0; k < 3; k++)
        g.kotak(0.3 + k * 0.75, 0.85 + k * 0.75, 0, 0.3 + 0.5 * h(k, x), 0.45, ['#4c5a62', '#7a5a44', '#8d8a84'][k]);
      for (let k = 0; k < 5; k++) {
        const u = L * h(k, x, i),
          v = t * (0.3 + 0.6 * h(k, z));
        g(u, Math.min(L, u + 0.3 + 0.9 * h(k, 3)), v - 0.9 * h(k, 4), v, '#8a857a', { maju: 0.012 });
      }
    }
  };
  rumah(17.4, 57.2, 5.8, 6.4, -0.2, 3.1, '#8f8b81', '#8b8780', '#a4573a', 1.5);
  rumah(28.6, 71.4, 7.4, 6, 0.16, 3.0, '#87998f', '#96503a', '#8c867c', 1.7);
  for (const [x, z, y, c] of [[31.2, 69.2, 3, '#b04a2a']]) {
    D.kotak(x, z, 1.2, 1.2, y - 3.2, y + 1.6, 0.1, '#8f8c85');
    D.tabung(x, z, 0.55, y + 1.6, y + 2.8, c, { n: 12, r1: 0.5 });
  }
  // seng gelombang bekas jadi pagar pekarangan, tiangnya miring
  for (let i = 0; i < 17; i++) {
    const x = 16.6 + i * 0.84,
      z = 48.6 + i * 0.1,
      t = 1.5 + 0.35 * h(i, 2),
      k = ['#7d8a88', '#8f9490', '#6c7a78', '#7b4a38'][Math.floor(4 * h(i, 4))],
      m = 0.06 * (h(i, 6) - 0.5);
    for (const n of [1, -1])
      D.bidang(
        'seng',
        [
          [x, -0.2, z],
          [x + 0.86, -0.2, z + 0.1],
          [x + 0.86 + m, t, z + 0.1],
          [x + m, t + 0.04, z],
        ],
        [0, 0, n],
        DW(k),
      );
    if (i % 3 === 0) D.balok([x, -0.2, z + 0.08], [x + m, t + 0.3, z + 0.08], 0.07, '#5f5044');
  }
  // puing, papan, dan lembar plastik di pekarangan
  for (let i = 0; i < 46; i++) {
    const j = i % 3,
      x = [31, 25.5, 36][j] + 3.2 * (h(i, 31) + h(i, 32) - 1),
      z = [43.5, 53.5, 47][j] + 2.4 * (h(i, 33) + h(i, 34) - 1),
      l = 0.3 + 1.7 * h(i, 35) ** 2,
      k = ['#8d8a84', '#6f5c48', '#b9b6ae', '#7a4a38', '#9b958a', '#4c5a62'][Math.floor(6 * h(i, 36))];
    D.kotak(x, z, l, 0.12 + 0.5 * h(i, 37), -0.2, 0.04 + 0.34 * h(i, 38), h(i, 39) * 3, k);
  }
  // lubang tanam berbingkai batako di kaki dua pohon lapangan
  for (const [x, z, r] of [
    [-20.9, 50.7, 0.1],
    [-16.2, 51.9, -0.06],
  ]) {
    D.plat(D.sudut(x, z, 1.5, 1.5, r), 0.075, '#4a3b2b');
    const P = D.sudut(x, z, 1.62, 1.62, r);
    for (let i = 0; i < 4; i++)
      D.balok(
        [P[i][0], 0.07, P[i][1]],
        [P[(i + 1) % 4][0], 0.07, P[(i + 1) % 4][1]],
        0.13,
        ['#8d877c', '#7f796f', '#959085', '#857d72'][i],
        { h: 0.17 },
      );
    for (let i = 0; i < 9; i++)
      D.kotak(
        x + 1.1 * (h(i, x) - 0.5),
        z + 1.1 * (h(i, z) - 0.5),
        0.1 + 0.1 * h(i, 71),
        0.08,
        0.05,
        0.1 + 0.07 * h(i, 72),
        h(i, 73) * 3,
        i % 2 ? '#6a5a44' : '#8d877c',
      );
  }
  // rumpun pisang: pelepah lebar melengkung, robek di tepi
  for (const [X, Z] of [
    [14.7, 51.2],
    [15.6, 52.4],
    [21.4, 50.6],
    [23, 60.8],
    [24.2, 62.2],
    [22.6, 63.4],
    [32.4, 66.4],
    [33.6, 68],
    [12.6, 63.6],
  ]) {
    const t = 1.5 + 1.1 * h(X, Z);
    D.tabung(X, Z, 0.12, -0.2, t, '#7c7a4e', { n: 7, r1: 0.08 });
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4 + h(X, i),
        l = 1.5 + 0.8 * h(Z, i),
        n = 9,
        C = Math.cos(a),
        S = Math.sin(a),
        up = 0.5 + 0.9 * h(i, X),
        w = 0.19 + 0.08 * h(i, Z),
        P = k => {
          const q = k / n;
          return [
            X + C * l * q * (1 - 0.15 * up * q),
            t + up * l * q * 0.9 - l * 1.05 * q * q,
            Z + S * l * q * (1 - 0.15 * up * q),
          ];
        },
        W = k => w * Math.sin(Math.PI * Math.min(0.97, 0.12 + (0.86 * k) / n)),
        tua = h(i, X, Z) < 0.18;
      for (let k = 0; k < n; k++)
        for (const e of [-1, 1]) {
          const A = P(k),
            B = P(k + 1),
            rb = 0.55 + 0.5 * h(k, i, e),
            wa = W(k + 0.25) * e * rb,
            wb = W(k + 1) * e * rb,
            G = (tua ? [0.115, 0.09, 0.045] : [0.04, 0.072, 0.019]).map(
              v => v * (0.7 + 0.6 * h(i, k, Z)) * (e > 0 ? 1.12 : 0.86),
            ),
            q = [
              A,
              B,
              [B[0] - S * wb, B[1] - Math.abs(wb) * 0.35, B[2] + C * wb],
              [A[0] - S * wa, A[1] - Math.abs(wa) * 0.35, A[2] + C * wa],
            ];
          D.bidang('tembok', q, [0, 1, 0], G);
          D.bidang(
            'tembok',
            q.map(v => [v[0], v[1] - 0.008, v[2]]),
            [0, -1, 0],
            G.map(v => v * 0.7),
          );
        }
    }
  }
}
const DW = c => {
  const n = parseInt(c.slice(1), 16),
    f = v => {
      v /= 255;
      return v < 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    };
  return [f(n >> 16), f((n >> 8) & 255), f(n & 255)];
};

// noda lembut di atas beton: genangan, lumpur, kapur. Tepinya larut lewat alfa titik, satu mesh untuk semuanya
export function nodaLot(T, halaman = []) {
  const p = [],
    c = [],
    ix = [];
  const noda = (x, y, z, r, w, a, lonjong = 1, arah = 0) => {
    const n = 22,
      o = p.length / 3,
      C = Math.cos(arah),
      S = Math.sin(arah);
    p.push(x, y, z);
    c.push(...w, a);
    for (const [q, k] of [
      [0.45, 0.95],
      [0.74, 0.62],
      [1, 0],
    ])
      for (let i = 0; i < n; i++) {
        const t = (i / n) * 6.2832,
          m =
            r *
            q *
            (0.72 +
              0.22 * Math.sin(t * 2 + x) +
              0.14 * Math.sin(t * 3 + z * 2) +
              0.1 * Math.sin(t * 5 + x * 3) +
              0.08 * h(i, x, z)),
          u = Math.cos(t) * m,
          v = Math.sin(t) * m * lonjong;
        p.push(x + u * C - v * S, y, z + u * S + v * C);
        c.push(...w, a * k);
      }
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      ix.push(o, o + 1 + j, o + 1 + i);
      for (let k = 0; k < 2; k++) {
        const A = o + 1 + k * n + i,
          B = o + 1 + k * n + j;
        ix.push(A, B, A + n, B, B + n, A + n);
      }
    }
  };
  const GELAP = [0.045, 0.042, 0.038],
    LUMPUR = [0.13, 0.095, 0.062],
    KAPUR = [0.42, 0.41, 0.38];
  for (let i = 0; i < 16; i++)
    noda(
      -25.5 + (i % 4) * 7.6 + h(i, 61),
      0.03,
      47 + Math.floor(i / 4) * 7.6 + h(i, 62),
      5.2 + 1.2 * h(i, 63),
      [0.3, 0.29, 0.265],
      0.34 + 0.16 * h(i, 64),
      0.8,
      h(i, 65) * 3,
    ); // selaput debu semen: gelap kecil di pelatnya jadi samar
  for (let i = 0; i < 34; i++) {
    const x = -28 + 31 * h(i, 1),
      z = 43 + 32 * h(i, 2),
      t = h(i, 3),
      r = 0.9 + 3.4 * h(i, 4) ** 2;
    if (x > 5 - (z - 41) * 0.13 - r * 0.8) continue;
    noda(
      x,
      0.031 + i * 0.0002,
      z,
      r,
      t < 0.55 ? GELAP : t < 0.78 ? LUMPUR : KAPUR,
      t < 0.55 ? 0.22 + 0.3 * h(i, 5) : 0.16 + 0.2 * h(i, 5),
      0.45 + 0.5 * h(i, 6),
      h(i, 7) * 3,
    );
  }
  for (const [x, z, r, l, a] of [
    [-29.3, 54, 5.5, 0.28, 1.57],
    [-29, 66, 5, 0.3, 1.5],
    [-20, 42.4, 3, 0.4, 0],
    [-6, 42.6, 3.4, 0.35, 0],
    [1.5, 44, 2.4, 0.6, 0.4],
  ])
    noda(x, 0.039, z, r, GELAP, 0.42, l, a);
  for (let i = 0; i < 26; i++) {
    const [x, z] = GD(-11 + 22 * h(i, 11), -3.4 + 6.8 * h(i, 12));
    noda(
      x,
      4.052 + i * 0.0003,
      z,
      0.7 + 1.9 * h(i, 13),
      h(i, 14) < 0.7 ? [0.075, 0.055, 0.045] : [0.4, 0.37, 0.33],
      0.25 + 0.35 * h(i, 15),
      0.5 + 0.4 * h(i, 16),
      h(i, 17) * 3,
    );
  }
  halaman.forEach(([x, z, r, l, a, t], i) =>
    noda(
      x,
      0.056 + i * 0.0002,
      z,
      r,
      t < 0.6 ? [0.15, 0.115, 0.075] : t < 0.85 ? [0.075, 0.06, 0.042] : [0.055, 0.07, 0.025],
      0.35 + 0.4 * h(i, 51),
      l,
      a,
    ),
  ); // tanah gundul dan bekas injakan di halaman asrama
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(c, 4));
  g.setAttribute(
    'normal',
    new T.Float32BufferAttribute(
      p.map((_, i) => (i % 3 === 1 ? 1 : 0)),
      3,
    ),
  );
  g.setIndex(ix);
  const m = new T.Mesh(
    g,
    new T.MeshStandardMaterial({
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      roughness: 0.85,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -4,
    }),
  );
  m.name = 'nodalot';
  m.receiveShadow = true;
  m.renderOrder = 1;
  return m;
}

// pohon besar yang rimbun di kebun belakang rumah, seperti di rekaman 17 Agustus
export const pohonLot = () =>
  [
    [31.5, 52, 0.95],
    [38.4, 55.6, 1.15],
    [44.6, 50.4, 1.0],
    [50.8, 57.2, 1.2],
    [35.6, 62.4, 0.8],
    [57.4, 50.6, 0.9],
    [44.8, 63, 0.85],
    [62.6, 58.4, 1.05],
    [27.4, 46.4, 0.55],
    [54.8, 65.4, 0.75],
  ].map(([x, z, s], i) => {
    const k = 0.17 + 0.07 * h(i, 21);
    return [x, z, s, i * 1.9, [k * (i % 4 ? 1 : 1.2), k * (i % 4 ? 1 : 1.1), k * 0.85], -0.1];
  });
