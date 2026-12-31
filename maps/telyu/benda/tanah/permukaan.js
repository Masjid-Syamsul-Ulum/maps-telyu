// Permukaan lahan parkir: jalan, petak, pulau, kanstin, setapak, tepi barat, dan mulut jalan selatan.
// Dipanggil benda/tanah/ sesudah kumpul.js; urutan isinya menentukan undian dan urutan segitiga, jangan ditukar.
import { a, b, DEPTH, PITCH, ROWS, UK } from './denah.js';
import { smooth } from './alat.js';

// mengembalikan pj (arah pola), sa (arah petak), dan barat (garis tepi barat) untuk bagian berikutnya
export function susunPermukaan({
  DR,
  iris,
  left,
  selatan,
  right,
  datar,
  gt,
  g2,
  garis,
  geser,
  smoothR,
  kanstin,
  med,
  tk,
  SL,
  pita,
}) {
  // ---------- permukaan (beda tinggi beberapa milimeter + geseran kedalaman supaya lapisan tidak berkedip)
  const H = 0.1,
    sa = DR[3].a,
    pj = (a, o = [0, 0]) => ({ a, o, m: 1 }),
    barat = iris(left, -99, 5.0),
    selat = iris(left, 5.0, 14.8);
  // batas batako dan aspal di mulut jalan selatan; aspal hanya di jalan selatan dan jalan barat
  const AS = selatan
      ? [
          [15.6, 26.7],
          [13.97, 26.48],
          [11.16, 26.14],
          [8.15, 25.65],
          [6.1, 25.55],
        ]
      : [
          [19.6, 27.6],
          [6.6, 27.6],
        ],
    jauhS = iris(right, selatan ? 26.8 : 27.8, 102.3),
    S2 = selatan
      ? [
          [-4.55, 102.3],
          [-3.65, 98],
          [-2.5, 92.5],
          [-1.3, 86.5],
          [-0.3, 81.2],
          [0.35, 77.6],
          [1.15, 73.8],
          [2.3, 68.5],
          [4.2, 57],
          [5.95, 47.7],
          [6.9, 42.5],
          [7, 38.9],
          [6.7, 32],
        ]
      : [
          [19.6, 102.3],
          [15.4, 75],
          [10.8, 45],
          [8.1, 34],
          [7.3, 30.4],
        ],
    zg = selatan ? 14.9 : 15.75,
    zs = selatan ? 20.9 : 22.7;
  datar(
    0,
    5,
    [
      [-19.5, -97],
      [46, -97],
      [75, -40],
      [75, -21.4],
      [62, -19.5],
      [54, -19.4],
      [44, -21.5],
      [37, -25.5],
      [32, -25.5],
      [28.5, -22],
      [26, -14],
      [24, -4],
      [22, 9],
      ...(selatan
        ? [
            [19.4, 17],
            [18.2, 23],
          ]
        : [[20.6, 17]]),
      ...AS,
      ...(selatan
        ? [
            [5.6, 22],
            [4.5, 20.9],
            [-19.2, 20.8],
          ]
        : [
            [6.5, 25],
            [5, 22.5],
            [-19.7, 22.6],
          ]),
    ],
    0,
    pj(sa),
  );
  datar(6, 6, [...AS, ...[...S2].reverse(), ...[...jauhS].reverse()], 0, { sd: 1 });
  datar(
    6,
    6,
    selatan
      ? [
          [-78, 14.55],
          [-41.4, 14.72],
          [-33.6, 14.88],
          [-27.88, 14.88],
          [-27.85, zg + 2],
          [-28.05, zs - 2.4],
          [-28.1, zs],
          [-41, zs + 0.2],
          [-78, zs + 0.9],
        ]
      : [
          [-78, zg + 1.2],
          [-41, zg + 0.3],
          [-27.88, zg],
          [-27.85, zg + 2],
          [-28.05, zs - 2.4],
          [-28.1, zs],
          [-41, zs + 0.2],
          [-78, zs + 0.9],
        ],
  );
  if (selatan) {
    datar(6, 6, [
      [-205, 14.55],
      [-78, 14.55],
      [-78, 15],
      [-205, 15],
    ]);
    datar(
      7,
      6,
      [
        [-30, -97],
        [30, -97],
        [30, 30],
        [-30, 30],
      ],
      -0.16,
    );
  } // alas: menutup sela kecil di antara lapisan
  datar(
    7,
    4,
    [
      [-28, zg - 0.1],
      [-19.1, zg - 0.35],
      [-19.1, zs],
      [-28.2, zs + 0.05],
      [-28.05, zs - 2.4],
      [-27.85, zg + 2],
    ],
    0,
    { e: () => [3, 3.6] },
  );
  {
    const g = iris;
    for (const [k, d] of [
      [gt, 0.24],
      [g2, -0.24],
    ])
      garis(
        7,
        3,
        geser(
          k.filter(p => p[0] < -28),
          d,
        ),
        0.26,
        0,
        { sd: 1 },
      );
  }
  {
    const L = (p, i) => datar(1, 4, p, 0, pj(DR[i].a, DR[i].A));
    L([...a(298, 200), DR[4].A, DR[4].B, ...a(1270, 112, 1297, 288), DR[1].B, DR[1].A, ...a(315, 372)], 1);
    L([...a(282, 738), DR[0].A, DR[0].B, ...a(1206, 640, 1235, 862), DR[3].B, DR[3].A, ...a(305, 915)], 3);
    L([...b(238, 1180), DR[6].A, DR[6].B, ...b(1055, 1045, 1165, 1310), DR[5].B, DR[5].A, ...b(245, 1330)], 5);
  }
  datar(7, 3, b(538, 1148, 1000, 1118, 1022, 1250, 556, 1303), 0, pj(DR[6].a));
  // petak: koordinat u sepanjang kanstin, v dari tepi lajur ke kanstin (10 keping), sisa di kaki kanstin = adukan semen
  DR.forEach((d, i) => {
    const P = [d.pt(0, 0), d.pt(d.L, 0), d.pt(d.L, DEPTH), d.pt(0, DEPTH)];
    datar(2, 2, P, 0, {
      a: d.a,
      o: d.pt(0, DEPTH),
      m: -d.s,
      sd: i + 1,
      e: (x, z) => {
        const q = (x - d.A[0]) * d.n[0] + (z - d.A[1]) * d.n[1];
        return [q, DEPTH - q];
      },
    });
    const tot = i === 3 ? 9 : 99;
    for (let k = 1; k <= tot && k * PITCH < d.L - 0.6; k++)
      garis(3, 1, [d.pt(k * PITCH, 0.3), d.pt(k * PITCH, DEPTH)], 0.215, 0, { sd: i * 8 + (k % 8) });
  });
  // nilai z garis pada x tertentu
  const di = (p, x) => {
    for (let i = 1; i < p.length; i++) {
      const A = p[i - 1],
        B = p[i];
      if ((A[0] - x) * (B[0] - x) <= 0 && A[0] !== B[0]) return A[1] + ((B[1] - A[1]) * (x - A[0])) / (B[0] - A[0]);
    }
    return p[0][1];
  };
  // jalur menyeberang: pita lurus yang dipotong tepat di tepi dalam poligon
  const potong = (p, A, B, w) => {
    const L = Math.hypot(B[0] - A[0], B[1] - A[1]),
      u = [(B[0] - A[0]) / L, (B[1] - A[1]) / L],
      n = [-u[1], u[0]],
      M = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2],
      kena = (o, s) => {
        let m = 9;
        for (let i = 0; i < p.length; i++) {
          const C = p[i],
            D = p[(i + 1) % p.length],
            ex = D[0] - C[0],
            ez = D[1] - C[1],
            k = s * (u[0] * ez - u[1] * ex);
          if (Math.abs(k) < 1e-9) continue;
          const cx = C[0] - o[0],
            cz = C[1] - o[1],
            t = (cx * ez - cz * ex) / k,
            q = ((cx * u[1] - cz * u[0]) / (u[0] * ez - u[1] * ex)) * 1;
          if (t > 0 && q >= 0 && q <= 1 && t < m) m = t;
        }
        return [o[0] + u[0] * s * (m - 0.06), o[1] + u[1] * s * (m - 0.06)];
      },
      r = [-1, -0.5, 0, 0.5, 1].map(v => [M[0] + (n[0] * v * w) / 2, M[1] + (n[1] * v * w) / 2]);
    return [...r.map(o => kena(o, 1)), ...r.map(o => kena(o, -1)).reverse()];
  };
  const pulau = { A: 8, B: 5, C: 1, D: 11 };
  for (const k in ROWS) {
    datar(4, 0, smoothR[k], H, { sd: pulau[k] });
    kanstin(smoothR[k], true);
  }
  datar(4, 1, med, H, { sd: 12 });
  datar(8, 0, potong(med, [20.75, -51.62], [17.45, -49.05], 1.05), H + 0.026, { sd: 6 });
  kanstin(med, true);
  kanstin(left, false, { sisi: -1 });
  kanstin(right, false, { sisi: 1 });
  kanstin(gt, false, { sisi: 1 });
  kanstin(g2, false, { sisi: -1 });
  kanstin(tk, false, { sisi: 1 });
  // sisi kanan, penampang dari rekaman: setapak 1,36 m, pelat pucat ,56, selokan terbuka ,25, bibir pucat ,4, lalu tanah sampai pagar hitam
  const sk = q => (selatan ? 1 : 1 - 0.12 * Math.min(1, Math.max(0, (q[1] + 17) / 9))),
    zu = selatan ? 21.6 : 30.6,
    rU = iris(right, -99, zu),
    rS = iris(right, zu, 103),
    sisi = d => [...geser(rU, q => -d * sk(q)), ...(selatan ? geser(UK.talang, 2.045 - d) : [])],
    dekat = p => p.filter(q => q[0] < 38),
    TE = selatan ? smooth(UK.tepi, false) : geser(rS, -2.7),
    PG = [...SL.pagar].reverse().map(p => [p[0] + 0.3, p[1]]);
  datar(8, 0, [...geser(rU, -0.08), ...sisi(1.38).reverse()], 0.12, { sd: 1 });
  datar(
    8,
    0,
    pita(
      right.filter(p => p[0] > 37),
      -1.3,
      -2.25,
    ),
    0.12,
    { sd: 1 },
  );
  datar(7, 0, [...geser(rS, -0.08), ...[...TE].reverse()], 0.12, { e: () => [2.4, 1.2] });
  datar(7, 0, [...dekat(sisi(1.36)), ...dekat(sisi(1.92)).reverse()], 0.128, { sd: 2 });
  garis(13, 0, dekat(sisi(2.045)), 0.3, 0.05);
  kanstin(sisi(2.37), false, { jenis: 1, h: 0.17, w: 0.4, bl: 1.2, sisi: 1 });
  datar(4, 0, [...iris(sisi(2.5), -13.4, 99), ...TE.slice(selatan ? 6 : 0), ...PG.filter(p => p[1] > -14.5)], 0.11, {
    sd: 6,
  });
  datar(
    5,
    0,
    [...sisi(2.5).filter(p => p[1] < -12.4 || p[0] > 38), [27.9, -12.7], [36.9, -14.4], [59.5, -19.2], [63, -19.9]],
    0.11,
    { sd: 4 },
  );
  if (selatan) {
    garis(
      7,
      0,
      [
        [17.72, 21.6],
        [18.95, 21.95],
      ],
      0.12,
      0.127,
      { sd: 2 },
    );
    const k = [
      [15.46, 30.5],
      [16.55, 30.2],
      [17.3, 30.35],
      [17.35, 31.7],
      [16.45, 32.3],
      [15.35, 31.85],
    ];
    kanstin(k, true, { jenis: 1, h: 0.2, w: 0.32, bl: 1.2 });
    datar(13, 0, k, 0.135);
  }
  // kebun pos jaga di selatan: setapak batako, bidang tanam berbingkai beton pucat, pelat beton di mulut gerbang, tembok putih rendah
  {
    const o = selatan
        ? [
            [-19.35, 22.12],
            [2.9, 22],
            [4.1, 22.5],
            [4.8, 23.5],
            [4.95, 25.5],
            [5.2, 26.8],
            [5.5, 30.1],
          ]
        : [...a(60, 1540, 820, 1530, 890, 1560, 905, 1700, 910, 1790)],
      zb = selatan ? 30.1 : 31.1,
      zl = zs + 4.2,
      k = g2.filter(p => p[1] < (selatan ? 39 : 38)),
      ujung = k[k.length - 1];
    datar(
      8,
      0,
      [
        [-19.45, di(k, -19.45)],
        ...k.filter(p => p[0] > -19.45),
        ...(selatan
          ? [
              [6.5, 38.8],
              [6.3, 31.2],
            ]
          : [
              [8.3, 37.9],
              [7.75, 34],
              [6.9, 32],
            ]),
        ...[...o].reverse(),
      ],
      0.11,
      { sd: 2 },
    );
    datar(
      7,
      0,
      [
        [-29.5, di(k, -29.5)],
        [-19.38, di(k, -19.38)],
        [-19.38, zl],
        [-29.5, zl + 0.3],
      ],
      0.11,
      { e: () => [0.8, 9] },
    );
    datar(
      8,
      0,
      [
        [-78, di(k, -77.9)],
        [-29.5, di(k, -29.5)],
        [-29.5, di(k, -29.5) + 1.3],
        [-78, di(k, -77.9) + 1.3],
      ],
      0.11,
      { sd: 2 },
    );
    datar(4, 0, [...o, [o[0][0], zb]], 0.12, { sd: 6 });
    kanstin([...o, [o[0][0], zb]], true, { jenis: 1, h: 0.15, w: 0.11, bl: 1.2 });
    kanstin(
      selatan
        ? [
            [6.25, 30.95],
            [-6, 30.2],
          ]
        : [
            [7.6, 32.2],
            [-5.9, 31.25],
          ],
      false,
      { jenis: 1, h: 0.55, w: 0.22, bl: 2.4, sisi: 1 },
    );
  }
  datar(4, 0, [...tk, [56, -33], [52, -42], [40, -52], [26, -58]], H, { sd: 11 });
  garis(
    13,
    0,
    geser(
      tk.filter(p => p[0] > 39.5 && p[0] < 50),
      -1.05,
    ),
    0.42,
    0.11,
  );
  for (const o of [-0.78, -1.32])
    kanstin(
      geser(
        tk.filter(p => p[0] > 39.5 && p[0] < 50),
        o,
      ),
      false,
      { jenis: 1, h: 0.17, w: 0.12, bl: 1.2, sisi: 1 },
    );
  garis(
    7,
    2,
    [
      [39.95, -31.5],
      [37.95, -27.3],
    ],
    0.24,
    0,
  );
  // sisi asrama: pelat, selokan hitam, tanaman, tembok rendah, setapak, talang, halaman
  datar(7, 0, pita(barat, 0.08, 0.28), 0.13, { sd: 1 });
  garis(13, 0, geser(barat, 0.5), 0.46, 0.05);
  datar(4, 0, pita(barat, 0.72, 1.55), H, { sd: 27 });
  kanstin(geser(barat, 1.68), false, { jenis: 1, h: 0.42, w: 0.32, bl: 2.4, sisi: -1 });
  datar(4, 0, pita(barat, 1.84, 2.6), H, { sd: 29 });
  kanstin(geser(barat, 2.62), false, { jenis: 1, h: 0.15, w: 0.11, bl: 1.2, sisi: -1 });
  datar(8, 0, pita(barat, 2.66, 4.4), 0.06, { sd: 3 });
  kanstin(geser(barat, 4.44), false, { jenis: 1, h: 0.15, w: 0.11, bl: 1.2, sisi: -1 });
  datar(4, 0, pita(barat, 4.48, 5.24), 0.05, { sd: 26 });
  kanstin(geser(barat, 5.3), false, { jenis: 1, h: 0.18, w: 0.14, bl: 1.2, sisi: -1 });
  datar(7, 0, pita(selat, 0.08, 4.5), 0.13, { e: () => [2.4, 2.4] });
  datar(5, 1, [...geser(barat, 5.3), [-23.4, 5], [-23.4, 12], [-120, 11.6], [-120, -97], [-22.6, -97]], 0.04, {
    sd: 16,
  });
  // lantai hijau di tepi jalan barat dan gang antar asrama; tepinya berhenti di kanstin
  const tg = (x, t) => (selatan ? di(gt, x) - 0.05 : zg + t);
  datar(
    10,
    0,
    [
      [-57.1, 10.4],
      [-24.6, 11.1],
      [-24.2, zg - 0.05],
      ...[...gt].filter(p => p[0] < -24.2 && p[0] > -57).reverse(),
      [-57.1, tg(-57.1, 0.3)],
    ],
    0.1,
  );
  datar(
    10,
    0,
    [
      [-71, 10.2],
      [-60, 10.4],
      [-60, tg(-60, 0.4)],
      [-71, tg(-71, 0.75)],
    ],
    0.1,
  );
  datar(
    8,
    0,
    [
      [-60, tg(-60, 0.45)],
      [-57.2, tg(-57.2, 0.35)],
      [-57.1, 10.4],
      [-60, 10.4],
    ],
    0.1,
    { sd: 4 },
  );
  datar(
    7,
    0,
    [
      [-24.25, 13.6],
      [left[left.length - 1][0] - 0.02, 13.6],
      [-19.42, zg - 0.6],
      [-19.5, zg - 0.3],
      [-24.25, zg - 0.06],
    ],
    0.13,
    { e: () => [2.4, 2.4] },
  );
  // halaman upacara dan parkiran kecil di baratnya: lihat tempat/plaza.js
  return { pj, sa, barat };
}
